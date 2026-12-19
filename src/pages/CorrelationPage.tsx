import { useState, useMemo } from 'react';
import { SeoHead } from '../components/SeoHead';
import { ToolIcon } from '../components/ToolIcon';
import { NextStepCard } from '../components/NextStepCard';
import { ReportBox } from '../components/ReportBox';
import { StepsExplanation } from '../components/StepsExplanation';
import { LearnVerifyBox } from '../components/LearnVerifyBox';
import { FaqAccordion } from '../components/FaqAccordion';
import {
  parsePairedData,
  calculateCorrelationRegression,
  predictRegressionValue,
} from '../lib/statistics/correlation';
import { downloadCsvFile } from '../lib/export/reportExport';
import { RotateCcw, AlertTriangle } from 'lucide-react';

const CORRELATION_FAQS = [
  {
    question: "What is the difference between Pearson's r and R²?",
    answer:
      "Pearson's r (−1 to +1) measures the strength and direction of a linear relationship between X and Y. R² (0 to 1) is the coefficient of determination—the proportion of variance in Y explained by the linear OLS regression on X.",
  },
  {
    question: 'Why does StatMetric warn against extrapolation when predicting ŷ(x₀)?',
    answer:
      'An Ordinary Least Squares regression line is only empirically calibrated inside the observed [min(X), max(X)] domain. Predicting ŷ outside your sample X range assumes linearity holds far beyond observed data, which can produce severe bias.',
  },
  {
    question: 'Does correlation prove that X causes Y?',
    answer:
      'No. Pearson r and OLS regression detect linear co-variation between variables, not causal direction. Confounding variables, reverse causality, or non-linear curves can inflate or mask linear correlation.',
  },
  {
    question: 'How is the confidence interval for the regression slope calculated?',
    answer:
      'StatMetric computes the exact standard error of the slope SE(b) = s_e / √SS_xx and multiplies by the exact inverse Student t critical value t*(df = n − 2, 1 − α/2) to construct the slope confidence interval.',
  },
];

export function CorrelationPage() {
  const [dataInput, setDataInput] = useState('');
  const [alpha, setAlpha] = useState(0.05);
  const [predictXStr, setPredictXStr] = useState('');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const result = useMemo(() => {
    if (!dataInput.trim()) return { data: null, error: null };
    try {
      const points = parsePairedData(dataInput);
      const res = calculateCorrelationRegression(points, alpha);
      return { data: res, error: null };
    } catch (e: unknown) {
      return { data: null, error: e instanceof Error ? e.message : 'Invalid paired data format.' };
    }
  }, [dataInput, alpha]);

  const prediction = useMemo(() => {
    if (!result.data || predictXStr.trim() === '') return null;
    const x0 = Number(predictXStr);
    if (!Number.isFinite(x0)) return null;
    try {
      return predictRegressionValue(result.data, x0);
    } catch {
      return null;
    }
  }, [result.data, predictXStr]);

  // SVG Scatter Plot geometry
  const plotGeometry = useMemo(() => {
    if (!result.data) return null;
    const pts = result.data.points;
    let minX = Math.min(...pts.map((p) => p.x));
    let maxX = Math.max(...pts.map((p) => p.x));
    let minY = Math.min(...pts.map((p) => p.y));
    let maxY = Math.max(...pts.map((p) => p.y));

    // Include regression line endpoints at minX/maxX
    const lineY1 = result.data.intercept + result.data.slope * minX;
    const lineY2 = result.data.intercept + result.data.slope * maxX;
    minY = Math.min(minY, lineY1, lineY2);
    maxY = Math.max(maxY, lineY1, lineY2);

    const padX = (maxX - minX || 1) * 0.1;
    const padY = (maxY - minY || 1) * 0.12;
    const domMinX = minX - padX;
    const domMaxX = maxX + padX;
    const domMinY = minY - padY;
    const domMaxY = maxY + padY;

    const width = 520;
    const height = 270;
    const m = { top: 18, right: 20, bottom: 34, left: 48 };
    const innerW = width - m.left - m.right;
    const innerH = height - m.top - m.bottom;

    const scaleX = (x: number) => m.left + ((x - domMinX) / (domMaxX - domMinX)) * innerW;
    const scaleY = (y: number) => m.top + innerH - ((y - domMinY) / (domMaxY - domMinY)) * innerH;

    return {
      width,
      height,
      m,
      innerW,
      innerH,
      scaleX,
      scaleY,
      domMinX,
      domMaxX,
      domMinY,
      domMaxY,
      lineStart: { x: scaleX(minX), y: scaleY(lineY1) },
      lineEnd: { x: scaleX(maxX), y: scaleY(lineY2) },
    };
  }, [result.data]);

  const handleExportCsv = () => {
    if (!result.data) return;
    downloadCsvFile(
      'statmetric-regression-residuals.csv',
      ['Obs', 'X', 'Y Observed', 'Predicted Y_hat', 'Residual (Y - Y_hat)'],
      result.data.residuals.map((row) => [
        row.index,
        row.x,
        row.y,
        row.predictedY.toFixed(6),
        row.residual.toFixed(6),
      ])
    );
  };

  const sampleData = '1.5, 2.3\n2.0, 3.1\n2.8, 3.9\n3.5, 4.4\n4.2, 5.8\n5.0, 6.2\n5.8, 7.5\n6.5, 8.1';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <SeoHead
        title="Pearson Correlation & Linear Regression Calculator"
        description="Calculate Pearson r, R², OLS regression slope CI, predicted values ŷ(x₀), residual tables, and interactive scatter plots with APA 7 reporting."
        path="/calculators/correlation-regression"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Calculators', path: '/calculators' },
          { name: 'Statistics', path: '/calculators/statistics' },
          { name: 'Correlation & Linear Regression', path: '/calculators/correlation-regression' },
        ]}
        faqItems={CORRELATION_FAQS}
      />

      <nav aria-label="Breadcrumbs" className="mb-4 text-xs text-slate-500 flex items-center gap-1.5 no-print">
        <span>Statistics</span>
        <span aria-hidden="true">/</span>
        <span className="text-slate-900 font-medium">Correlation &amp; Linear Regression</span>
      </nav>

      {/* Hero Header with ToolIcon */}
      <div className="mb-6 flex items-start gap-4">
        <ToolIcon toolId="correlation-regression" size="lg" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Pearson Correlation &amp; Linear Regression
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Quantify linear association between two variables, plot paired observations with the OLS regression line, predict new ŷ(x₀) values, and inspect observation residuals.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        {/* Data Input Card */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
                Paired (X, Y) Observations
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setDataInput(sampleData);
                    setPredictXStr('4.5');
                  }}
                  className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Load Example
                </button>
                {dataInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setDataInput('');
                      setPredictXStr('');
                    }}
                    className="text-xs text-slate-500 hover:text-slate-800 transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
            <p className="text-xs text-slate-500 mb-2">
              Enter one paired observation (x, y) per line separated by comma, tab, or space:
            </p>
            <textarea
              data-clarity-mask="true"
              rows={9}
              value={dataInput}
              onChange={(e) => setDataInput(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500"
              placeholder="e.g.&#10;10, 20&#10;12, 24&#10;15, 28"
            />
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-100 text-xs">
            <div className="flex items-center justify-between">
              <label className="font-medium text-slate-700">Significance Level (α):</label>
              <select
                value={alpha}
                onChange={(e) => setAlpha(parseFloat(e.target.value))}
                className="px-2 py-1 bg-white border border-slate-200 rounded text-xs text-slate-800"
              >
                <option value="0.05">α = 0.05 (95% CI)</option>
                <option value="0.01">α = 0.01 (99% CI)</option>
                <option value="0.10">α = 0.10 (90% CI)</option>
              </select>
            </div>

            {result.data && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <label className="block font-semibold text-slate-800">
                  Predict Value ŷ for new X₀:
                </label>
                <input
                  type="number"
                  step="any"
                  value={predictXStr}
                  onChange={(e) => setPredictXStr(e.target.value)}
                  placeholder="Enter an X value to predict ŷ"
                  className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
                {prediction && (
                  <div className="text-xs font-mono tabular-nums space-y-1 pt-1">
                    <div className="font-bold text-slate-900">
                      ŷ = {prediction.predictedY.toFixed(4)}
                    </div>
                    <div className="text-[11px] text-slate-600">
                      SE(Mean) = {prediction.seMeanResponse.toFixed(3)} · SE(Pred) = {prediction.sePrediction.toFixed(3)}
                    </div>
                    {prediction.isExtrapolation && (
                      <div className="flex items-start gap-1.5 text-[11px] font-sans text-amber-800 bg-amber-50 border border-amber-200 rounded p-2 mt-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span>Extrapolation warning: X₀ lies outside the observed X range.</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Results Card & Scatter Plot */}
        <div className="lg:col-span-7 space-y-4">
          {!dataInput.trim() ? (
            <div className="p-8 bg-white border border-slate-200 rounded-xl text-center space-y-2">
              <p className="text-sm font-semibold text-slate-800">Ready when you are</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mb-3">
                Enter paired (X, Y) observations on the left or load a worked dataset to render the scatter plot, regression line, slope confidence interval, and residuals table.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDataInput(sampleData);
                  setPredictXStr('4.5');
                }}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>Load Worked Example Dataset</span>
              </button>
            </div>
          ) : result.error ? (
            <div role="alert" className="p-6 bg-white border border-slate-200 rounded-xl text-center">
              <span className="text-xs text-rose-600 font-medium">{result.error}</span>
            </div>
          ) : result.data ? (
            <>
              {/* Primary Metrics Grid */}
              <div data-clarity-mask="true" className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
                <div className="p-2.5 bg-blue-50/70 border border-blue-100 rounded-lg text-center">
                  <span className="text-[11px] text-blue-700 font-medium block">Pearson r</span>
                  <div className="text-2xl font-black text-blue-900 mt-0.5 font-mono tabular-nums">
                    {result.data.r.toFixed(3)}
                  </div>
                  <span className="text-[10px] text-blue-600">
                    {result.data.r > 0 ? 'Positive' : 'Negative'} linear fit
                  </span>
                </div>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-center">
                  <span className="text-[11px] text-slate-500 font-medium block">R² (Explained)</span>
                  <div className="text-xl font-bold text-slate-800 mt-0.5 font-mono tabular-nums">
                    {(result.data.rSquared * 100).toFixed(1)}%
                  </div>
                  <span className="text-[10px] text-slate-600">R² = {result.data.rSquared.toFixed(3)}</span>
                </div>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-center">
                  <span className="text-[11px] text-slate-500 font-medium block">P-Value</span>
                  <div className="text-xl font-bold text-slate-800 mt-0.5 font-mono tabular-nums">
                    {result.data.pValue < 0.001 ? '< .001' : result.data.pValue.toFixed(3)}
                  </div>
                  <span className={`text-[10px] font-semibold ${result.data.isSignificant ? 'text-emerald-700' : 'text-slate-600'}`}>
                    {result.data.isSignificant ? 'Significant' : 'Not Significant'}
                  </span>
                </div>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-center">
                  <span className="text-[11px] text-slate-500 font-medium block">Residual SE (sₑ)</span>
                  <div className="text-xl font-bold text-slate-800 mt-0.5 font-mono tabular-nums">
                    {result.data.seRegression.toFixed(3)}
                  </div>
                  <span className="text-[10px] text-slate-600">n = {result.data.n}, df = {result.data.df}</span>
                </div>
              </div>

              {/* Regression Equation & Slope CI */}
              <div className="bg-slate-900 text-white rounded-xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs text-slate-400 block mb-0.5">Fitted OLS Regression Line</span>
                  <div className="text-lg font-bold font-mono text-emerald-400 tabular-nums">
                    {result.data.regressionEquation}
                  </div>
                </div>
                <div className="sm:text-right text-xs text-slate-300 font-mono tabular-nums space-y-0.5">
                  <div>Slope b = {result.data.slope.toFixed(4)} (SE = {result.data.seSlope.toFixed(4)})</div>
                  <div>
                    {((1 - alpha) * 100).toFixed(0)}% CI(b): [{result.data.slopeCiLower.toFixed(3)}, {result.data.slopeCiUpper.toFixed(3)}]
                  </div>
                </div>
              </div>

              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg text-xs text-amber-950 leading-relaxed">
                <strong>Interpretation note:</strong> Linear correlation (r = {result.data.r.toFixed(3)}) measures association only and does not prove causation. Check the scatter plot for non-linearity, outliers, and possible confounding variables. Statistical significance alone does not imply practical importance.
              </div>

              {/* Interactive SVG Scatter Plot */}
              {plotGeometry && (
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-800 uppercase tracking-wider">
                      Scatter Plot &amp; OLS Fit
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                      {hoveredIdx !== null && result.data.residuals[hoveredIdx]
                        ? `Obs #${hoveredIdx + 1}: X=${result.data.residuals[hoveredIdx].x}, Y=${result.data.residuals[hoveredIdx].y}, Resid=${result.data.residuals[hoveredIdx].residual.toFixed(3)}`
                        : 'Hover points to inspect coordinates & residuals'}
                    </span>
                  </div>
                  <svg
                    viewBox={`0 0 ${plotGeometry.width} ${plotGeometry.height}`}
                    className="w-full h-auto bg-slate-50/50 rounded-lg border border-slate-100"
                    role="img"
                    aria-label="Scatter plot with Ordinary Least Squares regression line"
                  >
                    {/* Subtle Grid Lines */}
                    {[0.25, 0.5, 0.75].map((t) => {
                      const gy = plotGeometry.m.top + plotGeometry.innerH * t;
                      const valY =
                        plotGeometry.domMaxY -
                        (plotGeometry.domMaxY - plotGeometry.domMinY) * t;
                      return (
                        <g key={t}>
                          <line
                            x1={plotGeometry.m.left}
                            y1={gy}
                            x2={plotGeometry.width - plotGeometry.m.right}
                            y2={gy}
                            stroke="#e2e8f0"
                            strokeDasharray="3 3"
                          />
                          <text
                            x={plotGeometry.m.left - 6}
                            y={gy + 3}
                            textAnchor="end"
                            className="fill-slate-400 text-[10px] font-mono"
                          >
                            {valY.toFixed(1)}
                          </text>
                        </g>
                      );
                    })}

                    {/* Axes */}
                    <line
                      x1={plotGeometry.m.left}
                      y1={plotGeometry.height - plotGeometry.m.bottom}
                      x2={plotGeometry.width - plotGeometry.m.right}
                      y2={plotGeometry.height - plotGeometry.m.bottom}
                      stroke="#94a3b8"
                      strokeWidth="1.2"
                    />
                    <line
                      x1={plotGeometry.m.left}
                      y1={plotGeometry.m.top}
                      x2={plotGeometry.m.left}
                      y2={plotGeometry.height - plotGeometry.m.bottom}
                      stroke="#94a3b8"
                      strokeWidth="1.2"
                    />

                    {/* X axis min/max labels */}
                    <text
                      x={plotGeometry.m.left}
                      y={plotGeometry.height - 10}
                      textAnchor="start"
                      className="fill-slate-500 text-[10px] font-mono"
                    >
                      {plotGeometry.domMinX.toFixed(1)}
                    </text>
                    <text
                      x={plotGeometry.width - plotGeometry.m.right}
                      y={plotGeometry.height - 10}
                      textAnchor="end"
                      className="fill-slate-500 text-[10px] font-mono"
                    >
                      {plotGeometry.domMaxX.toFixed(1)}
                    </text>

                    {/* OLS Line */}
                    <line
                      x1={plotGeometry.lineStart.x}
                      y1={plotGeometry.lineStart.y}
                      x2={plotGeometry.lineEnd.x}
                      y2={plotGeometry.lineEnd.y}
                      stroke="#0f766e"
                      strokeWidth="2.2"
                    />

                    {/* Data Points & Residual Connectors */}
                    {result.data.residuals.map((row, idx) => {
                      const cx = plotGeometry.scaleX(row.x);
                      const cy = plotGeometry.scaleY(row.y);
                      const cyHat = plotGeometry.scaleY(row.predictedY);
                      const isHovered = hoveredIdx === idx;
                      return (
                        <g
                          key={idx}
                          onMouseEnter={() => setHoveredIdx(idx)}
                          onMouseLeave={() => setHoveredIdx(null)}
                          className="cursor-pointer"
                        >
                          <line
                            x1={cx}
                            y1={cy}
                            x2={cx}
                            y2={cyHat}
                            stroke={isHovered ? '#0284c7' : '#cbd5e1'}
                            strokeWidth={isHovered ? '1.5' : '1'}
                            strokeDasharray="2 2"
                          />
                          <circle
                            cx={cx}
                            cy={cy}
                            r={isHovered ? 6 : 4.2}
                            fill={isHovered ? '#0369a1' : '#0f172a'}
                            stroke="#ffffff"
                            strokeWidth="1.5"
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>
              )}

              {/* Residuals Diagnostic Table */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs overflow-x-auto">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
                    Fitted Values &amp; Residuals Table
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                    SS_res = {result.data.ssResidual.toFixed(4)}
                  </span>
                </div>
                <table className="w-full text-xs text-left border-collapse font-mono tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-sans">
                      <th className="py-1.5 px-2">#</th>
                      <th className="py-1.5 px-2 text-right">X</th>
                      <th className="py-1.5 px-2 text-right">Observed Y</th>
                      <th className="py-1.5 px-2 text-right">Predicted ŷ</th>
                      <th className="py-1.5 px-2 text-right">Residual (y − ŷ)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {result.data.residuals.slice(0, 12).map((row) => (
                      <tr key={row.index} className="hover:bg-slate-50">
                        <td className="py-1.5 px-2 text-slate-500">{row.index}</td>
                        <td className="py-1.5 px-2 text-right">{row.x}</td>
                        <td className="py-1.5 px-2 text-right">{row.y}</td>
                        <td className="py-1.5 px-2 text-right text-slate-700">{row.predictedY.toFixed(3)}</td>
                        <td
                          className={`py-1.5 px-2 text-right font-semibold ${
                            row.residual >= 0 ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {row.residual >= 0 ? '+' : ''}
                          {row.residual.toFixed(3)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {result.data.residuals.length > 12 && (
                  <p className="text-[11px] text-slate-500 mt-2">
                    Showing first 12 of {result.data.residuals.length} rows. Download CSV for all rows.
                  </p>
                )}
              </div>

              <ReportBox
                apaString={result.data.apaReport}
                contextNote="Formatted according to APA 7th Edition reporting standards with exact slope confidence interval."
                onDownloadCsv={handleExportCsv}
                csvLabel="Export Residuals CSV"
              />
            </>
          ) : null}
        </div>
      </div>

      {/* Steps & Learn/Verify */}
      <div className="space-y-6">
        <StepsExplanation
          title="Formulas & Derivation"
          formula="r = Σ(x − x̄)(y − ȳ) / √[Σ(x − x̄)² · Σ(y − ȳ)²],   SE(b) = sₑ / √SS_xx"
          steps={[
            {
              title: '1. Pearson Correlation Coefficient (r)',
              content: 'Measures linear association from −1.0 to +1.0. Significance is tested using t = r · √[(n − 2)/(1 − r²)] with df = n − 2.',
            },
            {
              title: '2. Coefficient of Determination (R²)',
              content: 'R² equals the proportion of total variance in Y explained by linear regression on X.',
            },
            {
              title: '3. OLS Slope Confidence Interval & Residuals',
              content: 'Slope b = SS_xy / SS_xx and intercept b₀ = ȳ − b·x̄. Residuals e_i = y_i − ŷ_i verify linearity and homoscedasticity.',
            },
          ]}
        />

        <LearnVerifyBox
          learnNotes={{
            concept:
              'Simple linear regression fits the straight line ŷ = b₀ + bx that minimizes the sum of squared vertical residuals Σ(y − ŷ)².',
            intuition:
              'Notice the dashed vertical residual lines on the scatter plot above: OLS finds the unique line balancing positive and negative residuals while minimizing total squared distance.',
            formulaBreakdown:
              'b = SS_xy / SS_xx, SE(b) = s_e / √SS_xx, where Residual SE s_e = √[SS_res / (n − 2)].',
            commonTrap:
              'Never extrapolate predictions ŷ(x₀) beyond your observed sample domain without external validation, and always inspect residuals for outliers or curvature.',
          }}
          manualCheckSteps={[
            'Compute means x̄ and ȳ along with sums of squares SS_xx, SS_yy, and SS_xy.',
            'Compute r = SS_xy / √(SS_xx · SS_yy) and slope b = SS_xy / SS_xx.',
            'Obtain intercept b₀ = ȳ − b·x̄ and compute each residual y_i − (b₀ + b·x_i).',
            'Divide residual sum of squares by (n − 2) and take the square root to get Residual Standard Error s_e.',
          ]}
        />

        <NextStepCard
          options={[
            {
              prompt: 'Compare means between 3 or more groups?',
              toolName: 'One-Way ANOVA Calculator',
              path: '/calculators/anova',
              description: 'Omnibus test for differences in treatment group means.',
            },
            {
              prompt: 'Measure internal consistency across survey items?',
              toolName: "Cronbach's Alpha Calculator",
              path: '/calculators/cronbach-alpha-calculator',
              description: 'Compute scale reliability α and item-deleted diagnostics from item matrices.',
            },
            {
              prompt: 'Determine study sample size?',
              toolName: 'Sample Size & Power',
              path: '/calculators/sample-size',
              description: 'Calculate minimum required sample size for target statistical power.',
            },
          ]}
        />
      </div>

      <FaqAccordion items={CORRELATION_FAQS} />
    </div>
  );
}
