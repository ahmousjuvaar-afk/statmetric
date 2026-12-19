/**
 * Chi-Square test of independence (contingency table) & goodness-of-fit engine.
 */

import { chiSquareCdf } from './distributions';

export interface ChiSquareResult {
  chiSquare: number;
  df: number;
  pValue: number;
  cramersV: number;
  isSignificant: boolean;
  totalN: number;
  rows: number;
  cols: number;
  expectedMatrix: number[][];
  observedMatrix: number[][];
  contributions: number[][];
  minExpected: number;
  cellsBelow5: number;
  pctCellsBelow5: number;
  assumptionWarning: string | null;
  apaReport: string;
}

export function calculateChiSquareIndependence(
  observed: number[][],
  alpha = 0.05
): ChiSquareResult {
  const rows = observed.length;
  if (rows < 2) throw new Error('Contingency table must have at least 2 rows.');
  const cols = observed[0].length;
  if (cols < 2) throw new Error('Contingency table must have at least 2 columns.');

  if (!Number.isFinite(alpha) || alpha <= 0 || alpha >= 1) {
    throw new Error('Significance threshold (α) must be strictly between 0 and 1.');
  }

  // Verify non-negative finite counts and consistent row lengths
  for (let r = 0; r < rows; r++) {
    if (observed[r].length !== cols) {
      throw new Error('All rows in contingency table must have the same number of columns.');
    }
    for (let c = 0; c < cols; c++) {
      if (!Number.isFinite(observed[r][c]) || observed[r][c] < 0) {
        throw new Error('Cell counts must be finite non-negative numbers.');
      }
    }
  }

  // Row and column sums
  const rowTotals = new Array(rows).fill(0);
  const colTotals = new Array(cols).fill(0);
  let totalN = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      rowTotals[r] += observed[r][c];
      colTotals[c] += observed[r][c];
      totalN += observed[r][c];
    }
  }

  if (totalN <= 0) {
    throw new Error('Total observations in contingency table must be greater than zero.');
  }
  if (rowTotals.some((t) => t <= 0) || colTotals.some((t) => t <= 0)) {
    throw new Error('Every row and column in the contingency table must have a total count greater than zero.');
  }

  // Expected matrix & Chi-Square sum
  const expectedMatrix: number[][] = [];
  const contributions: number[][] = [];
  let chiSquare = 0;

  for (let r = 0; r < rows; r++) {
    expectedMatrix[r] = [];
    contributions[r] = [];
    for (let c = 0; c < cols; c++) {
      const exp = (rowTotals[r] * colTotals[c]) / totalN;
      expectedMatrix[r][c] = exp;
      if (exp > 0) {
        const diff = observed[r][c] - exp;
        const contrib = (diff * diff) / exp;
        contributions[r][c] = contrib;
        chiSquare += contrib;
      } else {
        contributions[r][c] = 0;
      }
    }
  }

  const df = (rows - 1) * (cols - 1);
  const pValue = Math.max(0, 1 - chiSquareCdf(chiSquare, df));

  // Cramér's V = sqrt(chi^2 / (N * min(r-1, c-1)))
  const kMin = Math.min(rows - 1, cols - 1);
  const cramersV = kMin > 0 ? Math.sqrt(chiSquare / (totalN * kMin)) : 0;
  const isSignificant = pValue < alpha;

  const apaReport = `χ²(${df}, N = ${totalN}) = ${chiSquare.toFixed(2)}, p ${
    pValue < 0.001 ? '< .001' : `= ${pValue.toFixed(3)}`
  }, V = ${cramersV.toFixed(2)}`;

  const totalCells = rows * cols;
  let minExpected = Infinity;
  let cellsBelow5 = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const e = expectedMatrix[r][c];
      if (e < minExpected) minExpected = e;
      if (e < 5) cellsBelow5++;
    }
  }
  const pctCellsBelow5 = (cellsBelow5 / totalCells) * 100;
  let assumptionWarning: string | null = null;
  if (minExpected < 1) {
    assumptionWarning = `Cochran's assumption violated: at least one expected cell frequency is below 1 (minimum E = ${minExpected.toFixed(2)}). The Pearson χ² approximation may be unreliable; consider Fisher's exact test (for 2×2 tables) or pooling sparse categories.`;
  } else if (pctCellsBelow5 > 20) {
    assumptionWarning = `Cochran's assumption caution: ${cellsBelow5} of ${totalCells} cells (${pctCellsBelow5.toFixed(0)}%) have expected frequencies below 5 (minimum E = ${minExpected.toFixed(2)}). Standard practice expects at least 80% of cells to have E ≥ 5.`;
  }

  return {
    chiSquare,
    df,
    pValue,
    cramersV,
    isSignificant,
    totalN,
    rows,
    cols,
    expectedMatrix,
    observedMatrix: observed,
    contributions,
    minExpected,
    cellsBelow5,
    pctCellsBelow5,
    assumptionWarning,
    apaReport,
  };
}
