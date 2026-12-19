/**
 * Odds Ratio (OR), Risk Ratio (RR), Risk Difference, Pearson Chi-Square & Two-Sided Fisher Exact Test.
 * Uses Woolf's log-odds/log-risk confidence intervals and explicitly discloses Haldane-Anscombe
 * +0.5 continuity correction when any 2x2 cell count equals 0.
 */

import { chiSquareCdf, inverseNormalCdf, logGamma } from './distributions';

export interface TwoByTwoInput {
  a: number; // Exposed + Outcome Positive (Case / Event)
  b: number; // Exposed + Outcome Negative (Control / Non-event)
  c: number; // Unexposed + Outcome Positive
  d: number; // Unexposed + Outcome Negative
  alpha?: number;
}

export interface OddsRatioResult {
  a: number;
  b: number;
  c: number;
  d: number;
  totalN: number;
  exposedTotal: number;
  unexposedTotal: number;
  riskExposed: number;
  riskUnexposed: number;
  riskDifference: number;
  numberNeededText: string;
  oddsRatio: number;
  orCiLower: number;
  orCiUpper: number;
  riskRatio: number;
  rrCiLower: number;
  rrCiUpper: number;
  haldaneAnscombeApplied: boolean;
  continuityNote: string | null;
  chiSquare: number;
  chiSquarePValue: number;
  fisherExactPValue: number;
  isSignificant: boolean;
  alpha: number;
  confidencePercent: number;
  apaReport: string;
  formula: string;
  steps: { title: string; content: string }[];
}

function logChoose(n: number, k: number): number {
  if (k < 0 || k > n) return -Infinity;
  return logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1);
}

export function fisherExactTwoSided(a: number, b: number, c: number, d: number): number {
  const row1 = a + b;
  const row2 = c + d;
  const col1 = a + c;
  const n = row1 + row2;
  if (n <= 0) return 1;

  const logDenom = logChoose(n, col1);
  const probAt = (x: number) => Math.exp(logChoose(row1, x) + logChoose(row2, col1 - x) - logDenom);

  const pObs = probAt(a);
  const minX = Math.max(0, col1 - row2);
  const maxX = Math.min(row1, col1);

  let pTotal = 0;
  for (let x = minX; x <= maxX; x++) {
    const px = probAt(x);
    if (px <= pObs + 1e-12) {
      pTotal += px;
    }
  }
  return Math.max(0, Math.min(1, pTotal));
}

export function calculateOddsAndRiskRatio(input: TwoByTwoInput): OddsRatioResult {
  const { a, b, c, d, alpha = 0.05 } = input;

  const cells = [a, b, c, d];
  for (const val of cells) {
    if (!Number.isFinite(val) || val < 0 || !Number.isInteger(val)) {
      throw new Error('All four 2×2 contingency cell counts (a, b, c, d) must be non-negative whole integers.');
    }
  }
  if (!Number.isFinite(alpha) || alpha <= 0 || alpha >= 1) {
    throw new Error('Significance threshold α must be strictly between 0 and 1.');
  }

  const exposedTotal = a + b;
  const unexposedTotal = c + d;
  const outcomePosTotal = a + c;
  const outcomeNegTotal = b + d;
  const totalN = exposedTotal + unexposedTotal;

  if (exposedTotal === 0 || unexposedTotal === 0 || outcomePosTotal === 0 || outcomeNegTotal === 0) {
    throw new Error(
      'Each row and column marginal total (a+b, c+d, a+c, b+d) must be greater than 0 to evaluate a 2×2 association.'
    );
  }

  const hasZeroCell = a === 0 || b === 0 || c === 0 || d === 0;
  const adj = hasZeroCell ? 0.5 : 0;
  const aa = a + adj;
  const bb = b + adj;
  const cc = c + adj;
  const dd = d + adj;

  const zCrit = inverseNormalCdf(1 - alpha / 2);
  const confidencePercent = Number(((1 - alpha) * 100).toFixed(1));

  // Odds Ratio & Woolf CI
  const oddsRatio = (aa * dd) / (bb * cc);
  const seLnOr = Math.sqrt(1 / aa + 1 / bb + 1 / cc + 1 / dd);
  const lnOr = Math.log(oddsRatio);
  const orCiLower = Math.exp(lnOr - zCrit * seLnOr);
  const orCiUpper = Math.exp(lnOr + zCrit * seLnOr);

  // Risk & Risk Ratio (Cumulative Incidence Ratio)
  // Keep observed risks unadjusted, but apply Haldane-Anscombe consistently to RR when any cell is 0
  // so RR and its Woolf log-risk confidence interval remain centered on the same estimator.
  const riskExposed = a / exposedTotal;
  const riskUnexposed = c / unexposedTotal;
  const riskRatio = hasZeroCell
    ? (aa / (aa + bb)) / (cc / (cc + dd))
    : riskExposed / riskUnexposed;

  const seLnRr = Math.sqrt(1 / aa - 1 / (aa + bb) + 1 / cc - 1 / (cc + dd));
  const lnRr = Math.log(riskRatio);
  const rrCiLower = Math.exp(lnRr - zCrit * seLnRr);
  const rrCiUpper = Math.exp(lnRr + zCrit * seLnRr);

  const riskDifference = riskExposed - riskUnexposed;
  const absRd = Math.abs(riskDifference);
  const numberNeededText =
    absRd > 1e-9
      ? riskDifference < 0
        ? `NNT = ${(1 / absRd).toFixed(1)} (benefit)`
        : `NNH = ${(1 / absRd).toFixed(1)} (excess risk)`
      : 'No risk difference';

  // Pearson Chi-Square (df = 1) on unadjusted counts
  const numerator = Math.pow(a * d - b * c, 2) * totalN;
  const denom = exposedTotal * unexposedTotal * outcomePosTotal * outcomeNegTotal;
  const chiSquare = denom > 0 ? numerator / denom : 0;
  const chiSquarePValue = Math.max(0, Math.min(1, 1 - chiSquareCdf(chiSquare, 1)));
  const fisherExactPValue = fisherExactTwoSided(a, b, c, d);

  const minExpected = Math.min(
    (exposedTotal * outcomePosTotal) / totalN,
    (exposedTotal * outcomeNegTotal) / totalN,
    (unexposedTotal * outcomePosTotal) / totalN,
    (unexposedTotal * outcomeNegTotal) / totalN
  );

  // When minimum expected cell count < 5, prefer Fisher's exact p-value for significance
  const referenceP = minExpected < 5 ? fisherExactPValue : chiSquarePValue;
  const isSignificant = referenceP < alpha;

  const continuityNote = hasZeroCell
    ? 'Zero-cell continuity correction applied: Haldane-Anscombe (+0.5 added to all four cells a, b, c, d) so Odds Ratio and Woolf log standard errors remain finite and defined.'
    : null;

  const chiPApa = chiSquarePValue < 0.001 ? '< .001' : `= ${chiSquarePValue.toFixed(3)}`;
  const fisherPApa = fisherExactPValue < 0.001 ? '< .001' : `= ${fisherExactPValue.toFixed(3)}`;
  const sigTestLabel = minExpected < 5 ? `Fisher exact p ${fisherPApa}` : `Pearson χ² p ${chiPApa} (Fisher exact p ${fisherPApa})`;
  const apaReport = `OR = ${oddsRatio.toFixed(2)} (${confidencePercent}% CI [${orCiLower.toFixed(2)}, ${orCiUpper.toFixed(2)}]), RR = ${riskRatio.toFixed(2)} (${confidencePercent}% CI [${rrCiLower.toFixed(2)}, ${rrCiUpper.toFixed(2)}]), χ²(1, N = ${totalN}) = ${chiSquare.toFixed(2)}, ${sigTestLabel}`;

  const steps = [
    {
      title: 'Step 1: Group Incidence Risks & Absolute Difference',
      content: `Exposed Risk = ${a}/${exposedTotal} = ${(riskExposed * 100).toFixed(2)}%; Unexposed Risk = ${c}/${unexposedTotal} = ${(riskUnexposed * 100).toFixed(2)}%. Risk Difference = ${(riskDifference * 100).toFixed(2)} percentage points.`,
    },
    {
      title: 'Step 2: Odds Ratio (OR) & Woolf Confidence Interval',
      content: `${hasZeroCell ? 'After Haldane-Anscombe +0.5 adjustment: ' : ''}OR = (${aa} × ${dd}) / (${bb} × ${cc}) = ${oddsRatio.toFixed(4)}. SE(ln OR) = ${seLnOr.toFixed(4)} → ${confidencePercent}% CI [${orCiLower.toFixed(3)}, ${orCiUpper.toFixed(3)}].`,
    },
    {
      title: 'Step 3: Risk Ratio (RR) & Exact Association Tests',
      content: `RR = ${riskRatio.toFixed(4)} (${confidencePercent}% CI [${rrCiLower.toFixed(3)}, ${rrCiUpper.toFixed(3)}]). Pearson χ²(1) = ${chiSquare.toFixed(3)} (p = ${chiSquarePValue.toFixed(4)}); Two-sided Fisher's exact p = ${fisherExactPValue.toFixed(4)}.`,
    },
  ];

  return {
    a,
    b,
    c,
    d,
    totalN,
    exposedTotal,
    unexposedTotal,
    riskExposed,
    riskUnexposed,
    riskDifference,
    numberNeededText,
    oddsRatio,
    orCiLower,
    orCiUpper,
    riskRatio,
    rrCiLower,
    rrCiUpper,
    haldaneAnscombeApplied: hasZeroCell,
    continuityNote,
    chiSquare,
    chiSquarePValue,
    fisherExactPValue,
    isSignificant,
    alpha,
    confidencePercent,
    apaReport,
    formula: 'OR = (a · d) / (b · c),   RR = [a / (a + b)] / [c / (c + d)]',
    steps,
  };
}
