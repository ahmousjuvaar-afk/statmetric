/**
 * Pearson correlation coefficient & Ordinary Least Squares (OLS) regression engine.
 */

import { tCdf, inverseTCdf } from './distributions';

export interface DataPoint {
  x: number;
  y: number;
}

export interface RegressionResidualRow {
  index: number;
  x: number;
  y: number;
  predictedY: number;
  residual: number;
}

export interface CorrelationResult {
  n: number;
  df: number;
  r: number;
  rSquared: number;
  slope: number;       // beta1
  intercept: number;   // beta0
  meanX: number;
  meanY: number;
  sdX: number;
  sdY: number;
  ssXX: number;
  ssYY: number;
  ssXY: number;
  ssResidual: number;
  seRegression: number;// Residual standard error
  seSlope: number;
  slopeCiLower: number;
  slopeCiUpper: number;
  alpha: number;
  tStatistic: number;
  pValue: number;      // Two-tailed test for H0: rho = 0 / beta1 = 0
  isSignificant: boolean;
  regressionEquation: string;
  apaReport: string;
  points: DataPoint[];
  residuals: RegressionResidualRow[];
}

export function parsePairedData(input: string): DataPoint[] {
  const lines = input.trim().split(/[\r\n]+/);
  const points: DataPoint[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    // Match two numbers separated by comma, tab, space, or semicolon
    const parts = trimmed.split(/[\t,;\s]+/).map(Number);
    if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
      points.push({ x: parts[0], y: parts[1] });
    }
  }

  return points;
}

export function calculateCorrelationRegression(points: DataPoint[], alpha = 0.05): CorrelationResult {
  const n = points.length;
  if (n < 3) {
    throw new Error('Correlation & Regression require at least 3 paired data points.');
  }
  if (!Number.isFinite(alpha) || alpha <= 0 || alpha >= 1) {
    throw new Error('Significance level (α) must be strictly between 0 and 1.');
  }
  for (const p of points) {
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) {
      throw new Error('All paired data points (x, y) must be valid finite numbers.');
    }
  }

  let sumX = 0;
  let sumY = 0;
  for (const p of points) {
    sumX += p.x;
    sumY += p.y;
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let ssXX = 0;
  let ssYY = 0;
  let ssXY = 0;

  for (const p of points) {
    const dx = p.x - meanX;
    const dy = p.y - meanY;
    ssXX += dx * dx;
    ssYY += dy * dy;
    ssXY += dx * dy;
  }

  if (ssXX === 0 || ssYY === 0) {
    throw new Error('Variance of X or Y is zero. Cannot compute correlation for constant data.');
  }

  const r = Math.max(-1, Math.min(1, ssXY / Math.sqrt(ssXX * ssYY)));
  const rSquared = r * r;
  const slope = ssXY / ssXX;
  const intercept = meanY - slope * meanX;

  const sdX = Math.sqrt(ssXX / (n - 1));
  const sdY = Math.sqrt(ssYY / (n - 1));

  // Residual sum of squares, residual table & standard error
  let ssRes = 0;
  const residuals: RegressionResidualRow[] = points.map((p, idx) => {
    const predictedY = intercept + slope * p.x;
    const residual = p.y - predictedY;
    ssRes += residual * residual;
    return {
      index: idx + 1,
      x: p.x,
      y: p.y,
      predictedY,
      residual,
    };
  });

  const df = n - 2;
  const seRegression = Math.sqrt(ssRes / df);
  const seSlope = seRegression / Math.sqrt(ssXX);
  const tCrit = inverseTCdf(1 - alpha / 2, df);
  const slopeCiLower = slope - tCrit * seSlope;
  const slopeCiUpper = slope + tCrit * seSlope;

  // t-test for correlation & slope: t = r * sqrt((n - 2) / (1 - r^2))
  const tStat = Math.abs(r) >= 1 ? (r > 0 ? Infinity : -Infinity) : r * Math.sqrt(df / Math.max(1e-12, 1 - rSquared));
  const pValue = isFinite(tStat) ? Math.max(0, 2 * (1 - tCdf(Math.abs(tStat), df))) : 0;

  const sign = intercept >= 0 ? '+' : '-';
  const regressionEquation = `ŷ = ${slope.toFixed(4)}x ${sign} ${Math.abs(intercept).toFixed(4)}`;
  const apaReport = `r(${df}) = ${r.toFixed(3)}, p ${pValue < 0.001 ? '< .001' : `= ${pValue.toFixed(3)}`}, R² = ${rSquared.toFixed(3)}, b = ${slope.toFixed(3)} (${((1 - alpha) * 100).toFixed(0)}% CI [${slopeCiLower.toFixed(3)}, ${slopeCiUpper.toFixed(3)}])`;

  return {
    n,
    df,
    r,
    rSquared,
    slope,
    intercept,
    meanX,
    meanY,
    sdX,
    sdY,
    ssXX,
    ssYY,
    ssXY,
    ssResidual: ssRes,
    seRegression,
    seSlope,
    slopeCiLower,
    slopeCiUpper,
    alpha,
    tStatistic: tStat,
    pValue,
    isSignificant: pValue < alpha,
    regressionEquation,
    apaReport,
    points,
    residuals,
  };
}

export function predictRegressionValue(
  res: CorrelationResult,
  x0: number
): { predictedY: number; seMeanResponse: number; sePrediction: number; isExtrapolation: boolean } {
  if (isNaN(x0) || !isFinite(x0)) {
    throw new Error('Prediction input x must be a valid finite number.');
  }
  const predictedY = res.intercept + res.slope * x0;
  const dx = x0 - res.meanX;
  const leverage = 1 / res.n + (dx * dx) / res.ssXX;
  const seMeanResponse = res.seRegression * Math.sqrt(leverage);
  const sePrediction = res.seRegression * Math.sqrt(1 + leverage);

  let minX = res.points[0].x;
  let maxX = res.points[0].x;
  for (const pt of res.points) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
  }

  return {
    predictedY,
    seMeanResponse,
    sePrediction,
    isExtrapolation: x0 < minX || x0 > maxX,
  };
}
