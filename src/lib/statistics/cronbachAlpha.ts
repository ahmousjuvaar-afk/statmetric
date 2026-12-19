/**
 * Cronbach's Alpha (α) Internal Consistency Reliability Engine.
 * Supports pasted CSV/tab/space item-response matrices, missing-data handling,
 * optional reverse-scoring per item, item-total correlations, and "alpha if item deleted".
 */

export interface CronbachItemDiagnostic {
  itemIndex: number;
  label: string;
  isReversed: boolean;
  mean: number;
  sd: number;
  variance: number;
  correctedItemTotalCorrelation: number;
  alphaIfDeleted: number;
}

export interface CronbachAlphaResult {
  rawAlpha: number;
  standardizedAlpha: number;
  kItems: number;
  nValidRespondents: number;
  nTotalRowsInput: number;
  nExcludedMissingRows: number;
  sumItemVariances: number;
  totalScoreVariance: number;
  scaleMean: number;
  scaleSd: number;
  averageInterItemCorrelation: number;
  reliabilityInterpretation: string;
  itemDiagnostics: CronbachItemDiagnostic[];
  apaReport: string;
  formula: string;
  steps: { title: string; content: string }[];
}

export function parseItemResponseMatrix(
  rawText: string,
  hasHeaderRow = false
): {
  headers: string[];
  rows: (number | null)[][];
  kCols: number;
} {
  const lines = rawText
    .split(/[\r\n]+/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    throw new Error('Paste at least 3 respondent rows and 2 item columns to compute Cronbach’s alpha.');
  }

  let headers: string[] = [];
  let dataStartIdx = 0;

  const firstTokens = lines[0].split(/[\t,;]+|\s+/).filter(Boolean);
  const firstRowHasText = firstTokens.some((t) => {
    const cleaned = t.trim();
    return cleaned !== '' && cleaned.toLowerCase() !== 'na' && cleaned !== '.' && isNaN(Number(cleaned));
  });

  if (hasHeaderRow || firstRowHasText) {
    headers = firstTokens.map((t, i) => t.trim() || `Item ${i + 1}`);
    dataStartIdx = 1;
  }

  const dataLines = lines.slice(dataStartIdx);
  if (dataLines.length < 3) {
    throw new Error('Cronbach’s alpha requires at least 3 respondent rows.');
  }

  const rows: (number | null)[][] = [];
  let expectedCols = headers.length;

  for (let r = 0; r < dataLines.length; r++) {
    // Support comma/tab/semicolon CSV or whitespace-delimited columns
    const usesDelim = /[\t,;]/.test(dataLines[r]);
    const rawTokens = usesDelim
      ? dataLines[r].split(/[\t,;]/)
      : dataLines[r].trim().split(/\s+/);

    if (expectedCols === 0) {
      expectedCols = rawTokens.length;
    } else if (rawTokens.length !== expectedCols) {
      throw new Error(
        `Row ${r + 1 + dataStartIdx} has ${rawTokens.length} columns, expected ${expectedCols}. Check delimiters or incomplete rows.`
      );
    }

    const parsedRow: (number | null)[] = rawTokens.map((tok, c) => {
      const s = tok.trim();
      if (s === '' || s.toLowerCase() === 'na' || s.toLowerCase() === 'nan' || s === '.') {
        return null;
      }
      const val = Number(s);
      if (!Number.isFinite(val)) {
        throw new Error(
          `Row ${r + 1 + dataStartIdx}, Column ${c + 1} contains non-numeric entry "${s}". Enable "First row is header" if row 1 has item names.`
        );
      }
      return val;
    });
    rows.push(parsedRow);
  }

  if (expectedCols < 2) {
    throw new Error('Scale reliability requires at least 2 items (columns).');
  }

  if (headers.length === 0) {
    headers = Array.from({ length: expectedCols }, (_, i) => `Item ${i + 1}`);
  }

  return { headers, rows, kCols: expectedCols };
}

function computeCronbachRawAndStd(matrix: number[][]): {
  rawAlpha: number;
  standardizedAlpha: number;
  sumItemVars: number;
  totalVar: number;
  avgR: number;
  scaleMean: number;
  scaleSd: number;
} {
  const n = matrix.length;
  const k = matrix[0].length;
  const itemMeans: number[] = [];
  const itemVars: number[] = [];

  for (let j = 0; j < k; j++) {
    let s = 0;
    for (let i = 0; i < n; i++) s += matrix[i][j];
    const mean = s / n;
    itemMeans.push(mean);
    let ss = 0;
    for (let i = 0; i < n; i++) {
      const d = matrix[i][j] - mean;
      ss += d * d;
    }
    itemVars.push(ss / (n - 1));
  }

  const totalScores = matrix.map((row) => row.reduce((a, b) => a + b, 0));
  const scaleMean = totalScores.reduce((a, b) => a + b, 0) / n;
  let ssTotal = 0;
  for (const sc of totalScores) {
    const d = sc - scaleMean;
    ssTotal += d * d;
  }
  const totalVar = ssTotal / (n - 1);
  if (totalVar <= 0) {
    throw new Error('Total scale variance is zero (all respondents gave identical summed scores).');
  }

  const sumItemVars = itemVars.reduce((a, b) => a + b, 0);
  const rawAlpha = (k / (k - 1)) * (1 - sumItemVars / totalVar);

  // Compute pairwise Pearson correlation matrix for average inter-item correlation & standardized alpha
  let corrSum = 0;
  let pairCount = 0;
  for (let a = 0; a < k; a++) {
    for (let b = a + 1; b < k; b++) {
      let num = 0;
      for (let i = 0; i < n; i++) {
        num += (matrix[i][a] - itemMeans[a]) * (matrix[i][b] - itemMeans[b]);
      }
      const denom = (n - 1) * Math.sqrt(itemVars[a] * itemVars[b]);
      const r = denom > 0 ? num / denom : 0;
      corrSum += r;
      pairCount++;
    }
  }
  const avgR = pairCount > 0 ? corrSum / pairCount : 0;
  const stdDenom = 1 + (k - 1) * avgR;
  const standardizedAlpha = stdDenom > 0 ? (k * avgR) / stdDenom : NaN;

  return {
    rawAlpha,
    standardizedAlpha,
    sumItemVars,
    totalVar,
    avgR,
    scaleMean,
    scaleSd: Math.sqrt(totalVar),
  };
}

export function calculateCronbachAlpha(options: {
  headers: string[];
  rows: (number | null)[][];
  reversedItemIndices?: number[];
  reverseScaleMin?: number;
  reverseScaleMax?: number;
}): CronbachAlphaResult {
  const { headers, rows, reversedItemIndices = [], reverseScaleMin, reverseScaleMax } = options;

  const completeRows = rows.filter((row) => row.every((v) => v !== null)) as number[][];
  const nValidRespondents = completeRows.length;
  const nExcludedMissingRows = rows.length - nValidRespondents;

  if (nValidRespondents < 3) {
    throw new Error(
      `Only ${nValidRespondents} complete respondents remain after listwise exclusion of missing values (minimum 3 required).`
    );
  }

  const kItems = headers.length;
  const reversedSet = new Set(reversedItemIndices);

  // Determine reverse formula bounds from data if explicit min/max omitted
  const colMin: number[] = [];
  const colMax: number[] = [];
  for (let j = 0; j < kItems; j++) {
    let mn = completeRows[0][j];
    let mx = completeRows[0][j];
    for (let i = 1; i < nValidRespondents; i++) {
      if (completeRows[i][j] < mn) mn = completeRows[i][j];
      if (completeRows[i][j] > mx) mx = completeRows[i][j];
    }
    colMin.push(reverseScaleMin ?? mn);
    colMax.push(reverseScaleMax ?? mx);
  }

  const workingMatrix: number[][] = completeRows.map((row) =>
    row.map((val, j) => (reversedSet.has(j) ? colMin[j] + colMax[j] - val : val))
  );

  const overall = computeCronbachRawAndStd(workingMatrix);

  const totalScores = workingMatrix.map((row) => row.reduce((a, b) => a + b, 0));

  const itemDiagnostics: CronbachItemDiagnostic[] = headers.map((label, j) => {
    const col = workingMatrix.map((row) => row[j]);
    const mean = col.reduce((a, b) => a + b, 0) / nValidRespondents;
    const ss = col.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0);
    const variance = ss / (nValidRespondents - 1);
    const sd = Math.sqrt(variance);

    // Corrected item-total correlation: r between item j and sum of OTHER items
    const restScores = workingMatrix.map((row, idx) => totalScores[idx] - row[j]);
    const restMean = restScores.reduce((a, b) => a + b, 0) / nValidRespondents;
    let num = 0;
    let ssRest = 0;
    for (let i = 0; i < nValidRespondents; i++) {
      const dx = col[i] - mean;
      const dy = restScores[i] - restMean;
      num += dx * dy;
      ssRest += dy * dy;
    }
    const denom = Math.sqrt(ss * ssRest);
    const correctedItemTotalCorrelation = denom > 0 ? num / denom : 0;

    let alphaIfDeleted = NaN;
    if (kItems > 2) {
      const reducedMatrix = workingMatrix.map((row) => row.filter((_, cIdx) => cIdx !== j));
      try {
        alphaIfDeleted = computeCronbachRawAndStd(reducedMatrix).rawAlpha;
      } catch {
        alphaIfDeleted = NaN;
      }
    }

    return {
      itemIndex: j,
      label,
      isReversed: reversedSet.has(j),
      mean,
      sd,
      variance,
      correctedItemTotalCorrelation,
      alphaIfDeleted,
    };
  });

  let reliabilityInterpretation = 'Unacceptable internal consistency (α < 0.50)';
  if (overall.rawAlpha >= 0.9) reliabilityInterpretation = 'Excellent internal consistency (α ≥ 0.90)';
  else if (overall.rawAlpha >= 0.8) reliabilityInterpretation = 'Good internal consistency (0.80 ≤ α < 0.90)';
  else if (overall.rawAlpha >= 0.7) reliabilityInterpretation = 'Acceptable internal consistency (0.70 ≤ α < 0.80)';
  else if (overall.rawAlpha >= 0.6) reliabilityInterpretation = 'Questionable internal consistency (0.60 ≤ α < 0.70)';
  else if (overall.rawAlpha >= 0.5) reliabilityInterpretation = 'Poor internal consistency (0.50 ≤ α < 0.60)';

  const zeroVarItems = itemDiagnostics.filter((d) => d.variance === 0).map((d) => d.label);
  const stdAlphaText = Number.isFinite(overall.standardizedAlpha)
    ? overall.standardizedAlpha.toFixed(3)
    : 'undefined (average inter-item correlation ≤ −1/(k−1))';

  const apaReport = `The ${kItems}-item scale demonstrated ${reliabilityInterpretation.split(' (')[0].toLowerCase()} (Cronbach's α = ${overall.rawAlpha.toFixed(3)}, standardized α = ${Number.isFinite(overall.standardizedAlpha) ? overall.standardizedAlpha.toFixed(3) : 'N/A'}, n = ${nValidRespondents}).`;

  const steps = [
    {
      title: 'Step 1: Listwise Cleaning & Sample Item Variance Summation',
      content: `Analyzed ${nValidRespondents} complete respondents (${nExcludedMissingRows} row(s) excluded for missing cells) across k = ${kItems} items. Sum of individual sample item variances Σs_i² = ${overall.sumItemVars.toFixed(4)}.${zeroVarItems.length > 0 ? ` Note: ${zeroVarItems.join(', ')} had zero variance across respondents and contributed 0 correlation to standardized α.` : ''}`,
    },
    {
      title: 'Step 2: Total Scale Sample Variance',
      content: `Across respondent sum scores (Mean = ${overall.scaleMean.toFixed(2)}, SD = ${overall.scaleSd.toFixed(2)}), total test sample variance s_total² = ${overall.totalVar.toFixed(4)}.`,
    },
    {
      title: "Step 3: Cronbach's α & Standardized α",
      content: `α = (${kItems} / ${kItems - 1}) × (1 − ${overall.sumItemVars.toFixed(4)} / ${overall.totalVar.toFixed(4)}) = ${overall.rawAlpha.toFixed(4)}. Average inter-item correlation r̄ = ${overall.avgR.toFixed(4)} → Standardized α = ${stdAlphaText}.`,
    },
  ];

  return {
    rawAlpha: overall.rawAlpha,
    standardizedAlpha: overall.standardizedAlpha,
    kItems,
    nValidRespondents,
    nTotalRowsInput: rows.length,
    nExcludedMissingRows,
    sumItemVariances: overall.sumItemVars,
    totalScoreVariance: overall.totalVar,
    scaleMean: overall.scaleMean,
    scaleSd: overall.scaleSd,
    averageInterItemCorrelation: overall.avgR,
    reliabilityInterpretation,
    itemDiagnostics,
    apaReport,
    formula: 'α = [k / (k − 1)] × (1 − Σsᵢ² / s_total²)',
    steps,
  };
}
