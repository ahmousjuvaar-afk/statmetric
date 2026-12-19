import { tCdf, inverseTCdf } from './distributions';

export type TTestType = 'independent_welch' | 'independent_equal' | 'paired';
export type TTestTail = 'two_tailed' | 'greater' | 'less';

export interface PairedObservation {
  before: number;
  after: number;
}

export interface TTestInput {
  type: TTestType;
  tail: TTestTail;
  alpha: number;
  // Independent two-sample summary stats mode
  m1?: number;
  sd1?: number;
  n1?: number;
  m2?: number;
  sd2?: number;
  n2?: number;
  // Paired t-test mode: raw paired observations OR explicit difference summary
  pairedObservations?: PairedObservation[];
  meanDiff?: number;
  sdDiff?: number;
  nPaired?: number;
}

export interface TTestResult {
  type: TTestType;
  tStatistic: number;
  df: number;
  pValue: number;
  pValueFormatted: string;
  isSignificant: boolean;
  meanDifference: number;
  standardErrorDiff: number;
  cohensD: number;
  effectSizeInterpretation: string;
  ciLower: number;
  ciUpper: number;
  confidenceLevelPercent: number;
  tCriticalTwoTailed: number;
  alpha: number;
  apaReport: string;
  interpretation: string;
  formula: string;
  steps: { title: string; content: string }[];
  assumptions: string[];
  commonMistakes: string[];
}

export function calculateTTest(input: TTestInput): TTestResult {
  const { type, tail, alpha } = input;

  if (!Number.isFinite(alpha) || alpha <= 0 || alpha >= 1) {
    throw new Error('Significance threshold (α) must be strictly between 0 and 1.');
  }

  let meanDiff = 0;
  let df = 0;
  let seDiff = 0;
  let cohensD = 0;
  let formula = '';
  const steps: { title: string; content: string }[] = [];

  if (type === 'paired') {
    let n = 0;
    let sDiff = 0;

    if (input.pairedObservations && input.pairedObservations.length > 0) {
      const pairs = input.pairedObservations;
      if (pairs.length < 2) {
        throw new Error('Paired t-test requires at least 2 matched observation pairs.');
      }
      const diffs = pairs.map((p) => {
        if (!Number.isFinite(p.before) || !Number.isFinite(p.after)) {
          throw new Error('All paired observations must contain valid finite numbers.');
        }
        return p.before - p.after;
      });
      n = diffs.length;
      meanDiff = diffs.reduce((acc, d) => acc + d, 0) / n;
      const ssDiff = diffs.reduce((acc, d) => acc + Math.pow(d - meanDiff, 2), 0);
      sDiff = Math.sqrt(ssDiff / (n - 1));
    } else if (
      input.meanDiff !== undefined &&
      input.sdDiff !== undefined &&
      input.nPaired !== undefined
    ) {
      meanDiff = input.meanDiff;
      sDiff = input.sdDiff;
      n = input.nPaired;
    } else {
      throw new Error(
        'Paired t-test requires either raw paired observations or the mean difference, SD of differences (s_D), and pair count (n).'
      );
    }

    if (!Number.isFinite(n) || n < 2) {
      throw new Error('Number of matched pairs (n) must be at least 2.');
    }
    if (!Number.isFinite(meanDiff)) {
      throw new Error('Mean paired difference must be a valid finite number.');
    }
    if (!Number.isFinite(sDiff) || sDiff <= 0) {
      throw new Error('Standard deviation of paired differences (s_D) must be strictly positive.');
    }

    df = n - 1;
    seDiff = sDiff / Math.sqrt(n);
    cohensD = Math.abs(meanDiff) / sDiff;
    formula = 't = D̄ / (s_D / √n),   df = n − 1';

    steps.push({
      title: 'Calculate Paired Difference Standard Error',
      content: `Using n = ${n} matched pairs, mean difference D̄ = ${meanDiff.toFixed(4)}, and SD of differences s_D = ${sDiff.toFixed(4)}: SE_D = ${sDiff.toFixed(4)} / √${n} = ${seDiff.toFixed(4)} (df = ${df}).`,
    });
  } else {
    const m1 = input.m1;
    const sd1 = input.sd1;
    const n1 = input.n1;
    const m2 = input.m2;
    const sd2 = input.sd2;
    const n2 = input.n2;

    if (
      m1 === undefined ||
      sd1 === undefined ||
      n1 === undefined ||
      m2 === undefined ||
      sd2 === undefined ||
      n2 === undefined ||
      !Number.isFinite(m1) ||
      !Number.isFinite(m2)
    ) {
      throw new Error('Enter valid finite means, standard deviations, and sample sizes for both groups.');
    }
    if (!Number.isFinite(n1) || !Number.isFinite(n2) || n1 < 2 || n2 < 2) {
      throw new Error('Sample sizes must each be at least 2 (n ≥ 2).');
    }
    if (!Number.isFinite(sd1) || !Number.isFinite(sd2) || sd1 <= 0 || sd2 <= 0) {
      throw new Error('Standard deviations must be strictly positive.');
    }

    meanDiff = m1 - m2;
    const var1 = sd1 * sd1;
    const var2 = sd2 * sd2;

    if (type === 'independent_equal') {
      df = n1 + n2 - 2;
      const pooledVariance = ((n1 - 1) * var1 + (n2 - 1) * var2) / df;
      const pooledSd = Math.sqrt(pooledVariance);
      seDiff = pooledSd * Math.sqrt(1 / n1 + 1 / n2);
      cohensD = Math.abs(meanDiff) / pooledSd;
      formula =
        't = (x̄₁ − x̄₂) / (sₚ · √(1/n₁ + 1/n₂)),   sₚ = √([(n₁ − 1)s₁² + (n₂ − 1)s₂²] / (n₁ + n₂ − 2))';

      steps.push({
        title: 'Compute Pooled Variance & Standard Error',
        content: `Pooled Variance s_p² = [(${n1}-1)(${var1.toFixed(3)}) + (${n2}-1)(${var2.toFixed(3)})] / ${df} = ${pooledVariance.toFixed(4)} (Pooled SD = ${pooledSd.toFixed(3)}). SE_diff = ${seDiff.toFixed(4)}.`,
      });
    } else {
      // independent_welch
      seDiff = Math.sqrt(var1 / n1 + var2 / n2);
      const num = Math.pow(var1 / n1 + var2 / n2, 2);
      const den = Math.pow(var1 / n1, 2) / (n1 - 1) + Math.pow(var2 / n2, 2) / (n2 - 1);
      df = num / den;
      const avgSd = Math.sqrt((var1 + var2) / 2);
      cohensD = Math.abs(meanDiff) / avgSd;
      formula =
        't = (x̄₁ − x̄₂) / √(s₁²/n₁ + s₂²/n₂),   df = (s₁²/n₁ + s₂²/n₂)² / [(s₁²/n₁)²/(n₁−1) + (s₂²/n₂)²/(n₂−1)]';

      steps.push({
        title: "Calculate Welch's Standard Error & Degrees of Freedom",
        content: `Unpooled SE_diff = √[(${var1.toFixed(3)}/${n1}) + (${var2.toFixed(3)}/${n2})] = ${seDiff.toFixed(4)}. Welch-Satterthwaite df = ${df.toFixed(2)}. Effect size uses average-variance Cohen's d_av (SD_av = ${avgSd.toFixed(3)}).`,
      });
    }
  }

  const tStat = meanDiff / seDiff;

  steps.push({
    title: 'Calculate t-Statistic',
    content: `t = (${meanDiff.toFixed(4)}) / (${seDiff.toFixed(4)}) = ${tStat.toFixed(4)}.`,
  });

  // Calculate p-value
  let p = 0;
  const cdfVal = tCdf(tStat, df);

  if (tail === 'less') {
    p = cdfVal;
    steps.push({
      title: 'Determine One-Tailed p-value (Left)',
      content: `p = P(T ≤ ${tStat.toFixed(4)}) = ${p.toFixed(5)}.`,
    });
  } else if (tail === 'greater') {
    p = 1 - cdfVal;
    steps.push({
      title: 'Determine One-Tailed p-value (Right)',
      content: `p = P(T ≥ ${tStat.toFixed(4)}) = 1 - ${cdfVal.toFixed(5)} = ${p.toFixed(5)}.`,
    });
  } else {
    p = 2 * (1 - tCdf(Math.abs(tStat), df));
    steps.push({
      title: 'Determine Two-Tailed p-value',
      content: `p = 2 × (1 - P(T ≤ |${tStat.toFixed(4)}|)) = ${p.toFixed(5)}.`,
    });
  }

  p = Math.max(0, Math.min(1, p));
  const isSignificant = p < alpha;
  const pFormatted = p < 0.001 ? '< .001' : p.toFixed(4);

  // Exact (1 - alpha) two-sided confidence interval for mean difference
  const tCrit = inverseTCdf(1 - alpha / 2, df);
  const marginOfError = tCrit * seDiff;
  const ciLower = meanDiff - marginOfError;
  const ciUpper = meanDiff + marginOfError;
  const confidenceLevelPercent = Number(((1 - alpha) * 100).toFixed(2));

  // Cohen's d interpretation
  let effectSizeInterpretation = 'Negligible effect';
  if (cohensD >= 0.8) effectSizeInterpretation = 'Large effect magnitude (d ≥ 0.8)';
  else if (cohensD >= 0.5) effectSizeInterpretation = 'Medium effect magnitude (d ≈ 0.5)';
  else if (cohensD >= 0.2) effectSizeInterpretation = 'Small effect magnitude (d ≈ 0.2)';

  // APA 7 Report string
  const pApa = p < 0.001 ? '< .001' : `= ${p.toFixed(3).replace(/^0\./, '.')}`;
  const dfStr = type === 'independent_welch' ? df.toFixed(1) : `${Math.round(df)}`;
  const apaReport = `t(${dfStr}) = ${tStat.toFixed(2)}, p ${pApa}, ${confidenceLevelPercent}% CI [${ciLower.toFixed(2)}, ${ciUpper.toFixed(2)}], d = ${cohensD.toFixed(2)}`;

  const pText = pFormatted.startsWith('<') ? `p ${pFormatted}` : `p = ${pFormatted}`;
  const dLabel = type === 'independent_welch' ? "Cohen's d_av" : "Cohen's d";
  const comparisonLabel = type === 'paired' ? 'paired difference' : 'difference between group means';
  const interpretation = isSignificant
    ? `The ${comparisonLabel} (${meanDiff.toFixed(3)}, ${confidenceLevelPercent}% CI [${ciLower.toFixed(3)}, ${ciUpper.toFixed(3)}]) is statistically significant at α = ${alpha} (t(${dfStr}) = ${tStat.toFixed(3)}, ${pText}). Assuming test assumptions hold, we reject the null hypothesis of zero mean difference. The estimated ${dLabel} is ${cohensD.toFixed(2)} (${effectSizeInterpretation}). Evaluate whether the mean difference and CI represent a practically meaningful difference in your context.`
    : `The ${comparisonLabel} (${meanDiff.toFixed(3)}, ${confidenceLevelPercent}% CI [${ciLower.toFixed(3)}, ${ciUpper.toFixed(3)}]) is not statistically significant at α = ${alpha} (t(${dfStr}) = ${tStat.toFixed(3)}, ${pText}). This result does not provide sufficient evidence to reject zero mean difference, nor does it prove that the population means are equal. Inspect the CI width and ${dLabel} (${cohensD.toFixed(2)}) for compatibility with meaningful effects.`;

  const assumptions =
    type === 'paired'
      ? [
          'Observations are naturally paired or matched (e.g., pre-test vs. post-test on the same subjects).',
          'The paired differences (D = X₁ − X₂) are approximately normally distributed (or pair count n ≥ 30).',
          'Pairs are randomly and independently sampled from the target population.',
        ]
      : [
          'The continuous dependent variable is approximately normally distributed in each comparison group.',
          type === 'independent_equal'
            ? 'Homogeneity of variance (homoscedasticity): both populations share equal variance σ₁² = σ₂² (use Welch’s test if violated).'
            : 'Welch’s t-test robustly relaxes the assumption of equal variances.',
          'Observations are mutually independent between and within groups.',
        ];

  const commonMistakes =
    type === 'paired'
      ? [
          'Using separate group standard deviations s₁ and s₂ directly without computing the standard deviation of paired differences s_D.',
          'Applying a paired test to unrelated independent samples.',
          'Ignoring outliers in difference scores that distort both mean difference and s_D.',
        ]
      : [
          'Using an independent t-test on before/after or matched pairs (use the Paired t-test mode instead).',
          'Assuming statistical significance implies a large real-world difference without inspecting Cohen’s d effect size.',
          'Failing to use Welch’s t-test when group sample sizes are unequal and variances differ.',
        ];

  return {
    type,
    tStatistic: tStat,
    df,
    pValue: p,
    pValueFormatted: pFormatted,
    isSignificant,
    meanDifference: meanDiff,
    standardErrorDiff: seDiff,
    cohensD,
    effectSizeInterpretation,
    ciLower,
    ciUpper,
    confidenceLevelPercent,
    tCriticalTwoTailed: tCrit,
    alpha,
    apaReport,
    interpretation,
    formula,
    steps,
    assumptions,
    commonMistakes,
  };
}
