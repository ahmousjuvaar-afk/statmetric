import { useState, useMemo } from 'react';
import { SeoHead } from '../components/SeoHead';
import { ToolIcon } from '../components/ToolIcon';
import { StepsExplanation } from '../components/StepsExplanation';
import { LearnVerifyBox } from '../components/LearnVerifyBox';
import { ReportBox } from '../components/ReportBox';
import { NextStepCard } from '../components/NextStepCard';
import { FaqAccordion } from '../components/FaqAccordion';
import { parseItemResponseMatrix, calculateCronbachAlpha } from '../lib/statistics/cronbachAlpha';
import { buildSafeCsv, downloadCsvFile } from '../lib/export/reportExport';
import { AlertTriangle, RotateCcw, Upload, Info } from 'lucide-react';

const CRONBACH_FAQS = [
  {
    question: 'What is considered an acceptable Cronbach’s alpha (α)?',
    answer:
      'In psychometric and social science research (following Nunnally and George & Mallery conventions), α ≥ 0.70 is generally considered acceptable for exploratory instruments, α ≥ 0.80 is good, and α ≥ 0.90 is excellent (though values above 0.95 may indicate redundant items).',
  },
  {
    question: 'Why must negatively worded survey items be reverse-scored?',
    answer:
      'Cronbach’s alpha measures positive internal covariance across items measuring a shared construct. If one item is phrased negatively (e.g., "I feel anxious" among confidence questions), leaving it unreversed creates negative covariances that sharply depress α. Toggle that item’s checkbox to reverse-code it automatically.',
  },
  {
    question: 'What is the difference between raw α and standardized α?',
    answer:
      'Raw α is computed from item variances and covariances, assuming items share the same measurement scale (e.g., all 1–5 Likert). Standardized α is computed from pairwise Pearson correlations r̄ and effectively equalizes item variances—useful when combining items measured on different scales.',
  },
  {
    question: 'How should I interpret "Alpha if Item Deleted"?',
    answer:
      'If removing a single item causes "α if item deleted" to rise noticeably above the overall scale α—or if an item shows a low or negative corrected item-total correlation—that item may be poorly worded, off-construct, or in need of reverse scoring.',
  },
];

const EXAMPLE_MATRIX = `Q1,Q2,Q3_neg,Q4,Q5
5,4,1,5,5
4,4,2,4,4
2,2,4,2,3
5,5,1,5,4
3,3,3,3,3
1,2,5,2,1
4,5,2,4,4
3,4,3,3,4`;

export function CronbachAlphaPage() {
  const [rawText, setRawText] = useState('');
  const [hasHeaderRow, setHasHeaderRow] = useState(true);
  const [reversedIndices, setReversedIndices] = useState<number[]>([]);
  const [scaleMinStr, setScaleMinStr] = useState('');
  const [scaleMaxStr, setScaleMaxStr] = useState('');

  const parsed = useMemo(() => {
    if (rawText.trim() === '') return { data: null, error: null };
    try {
      const p = parseItemResponseMatrix(rawText, hasHeaderRow);
      return { data: p, error: null };
    } catch (e: unknown) {
      return { data: null, error: e instanceof Error ? e.message : 'Unable to parse item matrix.' };
    }
  }, [rawText, hasHeaderRow]);

  const computation = useMemo(() => {
    if (!parsed.data) return { data: null, error: parsed.error };
    try {
      const minNum = scaleMinStr.trim() !== '' ? Number(scaleMinStr) : undefined;
      const maxNum = scaleMaxStr.trim() !== '' ? Number(scaleMaxStr) : undefined;
      if (minNum !== undefined && !Number.isFinite(minNum)) {
        throw new Error('Explicit scale minimum must be a valid number.');
      }
      if (maxNum !== undefined && !Number.isFinite(maxNum)) {
        throw new Error('Explicit scale maximum must be a valid number.');
      }
      if (minNum !== undefined && maxNum !== undefined && minNum >= maxNum) {
        throw new Error('Scale minimum must be strictly smaller than scale maximum.');
      }
      const validReversed = reversedIndices.filter((idx) => idx < parsed.data!.kCols);
      const res = calculateCronbachAlpha({
        headers: parsed.data.headers,
        rows: parsed.data.rows,
        reversedItemIndices: validReversed,
        reverseScaleMin: minNum,
        reverseScaleMax: maxNum,
      });
      return { data: res, error: null };
    } catch (e: unknown) {
      return { data: null, error: e instanceof Error ? e.message : 'Calculation failed.' };
    }
  }, [parsed, reversedIndices, scaleMinStr, scaleMaxStr]);

  const result = computation.data;
  const inputError = computation.error;

  const toggleReversedItem = (idx: number) => {
    setReversedIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawText(reader.result);
        setReversedIndices([]);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const loadExample = () => {
    setHasHeaderRow(true);
    setRawText(EXAMPLE_MATRIX);
    setReversedIndices([2]); // Q3_neg is reverse-worded
    setScaleMinStr('1');
    setScaleMaxStr('5');
  };

  const handleExportCsv = () => {
    if (!result) return;
    const csv = buildSafeCsv(
      ['Item', 'Reverse Coded', 'Mean', 'SD', 'Variance', 'Corrected Item-Total r', 'Alpha if Item Deleted'],
      [
        ...result.itemDiagnostics.map((d) => [
          d.label,
          d.isReversed ? 'Yes' : 'No',
          d.mean.toFixed(3),
          d.sd.toFixed(3),
          d.variance.toFixed(3),
          d.correctedItemTotalCorrelation.toFixed(4),
          Number.isFinite(d.alphaIfDeleted) ? d.alphaIfDeleted.toFixed(4) : 'N/A',
        ]),
        [],
        ['Overall Raw Cronbach Alpha', result.rawAlpha.toFixed(4), '', '', '', '', ''],
        [
          'Standardized Alpha',
          Number.isFinite(result.standardizedAlpha) ? result.standardizedAlpha.toFixed(4) : 'N/A',
          '',
          '',
          '',
          '',
          '',
        ],
        ['Complete Respondents', result.nValidRespondents, '', '', '', '', ''],
      ]
    );
    downloadCsvFile('statmetric-cronbach-alpha-diagnostics', csv);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <SeoHead
        title="Cronbach's Alpha Calculator — Internal Consistency & Item Diagnostics"
        description="Free Cronbach's alpha reliability calculator supporting CSV/TSV survey matrices, reverse-scored item toggles, standardized alpha, corrected item-total correlations, and alpha-if-item-deleted tables."
        path="/calculators/cronbach-alpha-calculator"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Calculators', path: '/calculators' },
          { name: 'Research', path: '/calculators/research' },
          { name: "Cronbach's Alpha", path: '/calculators/cronbach-alpha-calculator' },
        ]}
        faqItems={CRONBACH_FAQS}
      />

      <nav aria-label="Breadcrumbs" className="mb-4 text-xs text-slate-500 flex items-center gap-1.5 no-print">
        <span>Research</span>
        <span aria-hidden="true">/</span>
        <span className="text-slate-900 font-medium">Cronbach&apos;s Alpha</span>
      </nav>

      {/* Header */}
      <div className="mb-8 flex items-start gap-4">
        <ToolIcon toolId="cronbach-alpha-calculator" size="lg" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2">
            Cronbach&apos;s Alpha (α) Reliability Calculator
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            Evaluate survey scale internal consistency from pasted or uploaded CSV matrices with reverse-coding support and full item-deleted diagnostics.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs no-print">
            <button
              type="button"
              onClick={loadExample}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Load 5-Item Likert Example
            </button>
            <label className="px-2.5 py-1 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-md transition-colors inline-flex items-center gap-1 cursor-pointer">
              <Upload className="w-3 h-3" /> Upload CSV / TSV
              <input
                type="file"
                accept=".csv,.tsv,.txt"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
            {rawText.trim() !== '' && (
              <button
                type="button"
                onClick={() => {
                  setRawText('');
                  setReversedIndices([]);
                }}
                className="px-2.5 py-1 text-slate-500 hover:text-slate-800 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden mb-8">
        <div className="p-5 sm:p-7 border-b border-slate-200 bg-slate-50/50 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="cronbach-matrix" className="text-xs font-semibold text-slate-700">
              Item-Response Matrix (Rows = Respondents, Columns = Survey Items)
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={hasHeaderRow}
                onChange={(e) => setHasHeaderRow(e.target.checked)}
                className="rounded border-slate-300 text-slate-900 focus:ring-slate-900"
              />
              <span>First row contains item labels</span>
            </label>
          </div>

          <textarea
            id="cronbach-matrix"
            data-clarity-mask="true"
            rows={7}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={`Paste comma, tab, or space-separated survey responses (e.g.\nQ1,Q2,Q3,Q4\n5,4,5,4\n3,3,4,3\n...)`}
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
          />

          {/* Reverse Coding Controls once columns are parsed */}
          {parsed.data && (
            <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-800">
                  Reverse-Score Negatively Worded Items (Optional)
                </span>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-500">Scale Bounds:</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    aria-label="Minimum item scale value"
                    value={scaleMinStr}
                    onChange={(e) => setScaleMinStr(e.target.value)}
                    placeholder="Auto min"
                    className="w-20 px-2 py-1 text-xs font-mono border border-slate-200 rounded-md"
                  />
                  <span className="text-slate-500">to</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    aria-label="Maximum item scale value"
                    value={scaleMaxStr}
                    onChange={(e) => setScaleMaxStr(e.target.value)}
                    placeholder="Auto max"
                    className="w-20 px-2 py-1 text-xs font-mono border border-slate-200 rounded-md"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {parsed.data.headers.map((header, idx) => {
                  const checked = reversedIndices.includes(idx);
                  return (
                    <label
                      key={`${header}-${idx}`}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs cursor-pointer transition-colors ${
                        checked
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleReversedItem(idx)}
                        className="sr-only"
                      />
                      <span>{header}</span>
                      {checked && <span className="text-[10px] opacity-80">(Reversed)</span>}
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {inputError && (
          <div role="alert" className="p-4 bg-amber-50 border-b border-amber-200 flex items-start gap-2 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{inputError}</span>
          </div>
        )}

        {rawText.trim() === '' && !inputError && (
          <div className="p-8 text-center text-slate-500 bg-white">
            <p className="text-sm font-semibold text-slate-800 mb-1">Ready when you are</p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Paste CSV/TSV survey rows or upload a spreadsheet matrix to evaluate Cronbach&apos;s α and per-item deletion impact.
            </p>
          </div>
        )}

        {result && (
          <div className="p-5 sm:p-7 space-y-6">
            {result.nExcludedMissingRows > 0 && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-950">
                <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  Listwise deletion applied: {result.nExcludedMissingRows} row(s) with missing or blank cells were excluded, leaving n = {result.nValidRespondents} complete respondents.
                </span>
              </div>
            )}

            {/* Headline Cards */}
            <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-2 bg-slate-50 border border-slate-200 rounded-xl p-5">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  Cronbach&apos;s Alpha (Raw α)
                </span>
                <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-mono tabular-nums">
                  {result.rawAlpha.toFixed(3)}
                </div>
                <p className="text-xs font-medium text-slate-700 mt-1">{result.reliabilityInterpretation}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <span className="text-[11px] text-slate-500 font-medium block">Standardized α</span>
                <div className="text-xl font-bold text-slate-900 font-mono tabular-nums mt-1">
                  {Number.isFinite(result.standardizedAlpha) ? result.standardizedAlpha.toFixed(3) : 'N/A'}
                </div>
                <span className="text-[11px] text-slate-500 font-mono">Mean r = {result.averageInterItemCorrelation.toFixed(3)}</span>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <span className="text-[11px] text-slate-500 font-medium block">Scale Summary</span>
                <div className="text-base font-bold text-slate-900 font-mono tabular-nums mt-1">
                  k = {result.kItems} items, n = {result.nValidRespondents}
                </div>
                <span className="text-[11px] text-slate-500 font-mono">
                  Total μ = {result.scaleMean.toFixed(2)}, SD = {result.scaleSd.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Item-Level Diagnostic Table */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-3">
                Item-Total Statistics &amp; Alpha If Item Deleted
              </h3>
              <div data-clarity-mask="true" className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3 font-semibold">Item</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Mean</th>
                      <th className="py-2.5 px-3 font-semibold text-right">SD</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Corrected Item-Total r</th>
                      <th className="py-2.5 px-3 font-semibold text-right">α If Deleted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                    {result.itemDiagnostics.map((item) => {
                      const improvesAlpha =
                        Number.isFinite(item.alphaIfDeleted) && item.alphaIfDeleted > result.rawAlpha + 0.005;
                      return (
                        <tr key={item.itemIndex} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-3 font-sans font-semibold text-slate-900">
                            {item.label}{' '}
                            {item.isReversed && (
                              <span className="text-[10px] font-mono text-slate-500 ml-1">[Rev]</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-right text-slate-700">{item.mean.toFixed(2)}</td>
                          <td className="py-2.5 px-3 text-right text-slate-700">{item.sd.toFixed(2)}</td>
                          <td
                            className={`py-2.5 px-3 text-right ${
                              item.correctedItemTotalCorrelation < 0.2 ? 'text-amber-700 font-bold' : 'text-slate-700'
                            }`}
                          >
                            {item.correctedItemTotalCorrelation.toFixed(3)}
                          </td>
                          <td
                            className={`py-2.5 px-3 text-right ${
                              improvesAlpha ? 'text-emerald-700 font-bold' : 'text-slate-700'
                            }`}
                          >
                            {Number.isFinite(item.alphaIfDeleted)
                              ? `${item.alphaIfDeleted.toFixed(3)}${improvesAlpha ? ' ↑' : ''}`
                              : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                Items highlighted with ↑ would increase overall scale α if removed; items with Corrected Item-Total r &lt; 0.20 correlate weakly with the rest of the construct.
              </p>
            </div>

            <ReportBox
              apaString={result.apaReport}
              onDownloadCsv={handleExportCsv}
              csvLabel="Export Item Diagnostics CSV"
              contextNote="Includes raw α, standardized α, listwise respondent count, and per-item diagnostics."
            />

            <StepsExplanation steps={result.steps} formula={result.formula} />

            <LearnVerifyBox
              learnNotes={{
                concept:
                  'Cronbach’s alpha quantifies the proportion of total test-score variance attributable to shared covariance across k survey items.',
                intuition:
                  'If every item captures unrelated noise, the sum of individual item variances equals total test variance, giving α = 0. As items move together consistently, total variance grows faster than the sum of individual item variances, pushing α toward 1.0.',
                formulaBreakdown:
                  'α = [k / (k − 1)] × [1 − (Σ s_i² / s_total²)];   Standardized α = (k · r̄) / [1 + (k − 1) · r̄].',
                commonTrap:
                  'Assuming high α (> 0.90) automatically proves a scale is unidimensional; adding redundant near-duplicate items inflates α even if multiple constructs exist.',
              }}
              manualCheckSteps={[
                'Reverse-score negatively phrased items first via (min + max − score).',
                'Compute sample variance s_i² (divisor n − 1) for each item column and sum them: Σs_i².',
                'Compute each respondent’s summed total score and find its sample variance s_total².',
                'Plug k, Σs_i², and s_total² into [k/(k − 1)] × (1 − Σs_i² / s_total²).',
              ]}
            />

            <NextStepCard
              options={[
                {
                  prompt: 'Explore item means, skewness, and quartiles?',
                  toolName: 'Descriptive Statistics',
                  path: '/calculators/descriptive-statistics',
                  description: 'Full summary statistics, normality skewness/kurtosis, and outliers.',
                },
                {
                  prompt: 'Correlate scale totals against another construct?',
                  toolName: 'Correlation & Regression',
                  path: '/calculators/correlation-regression',
                  description: 'Pearson r, OLS regression line, slope CI, and residual diagnostics.',
                },
                {
                  prompt: 'Compare composite scale means across groups?',
                  toolName: 'One-Way ANOVA',
                  path: '/calculators/anova',
                  description: 'Compare 3+ experimental or demographic groups with η² effect size.',
                },
              ]}
            />
          </div>
        )}
      </div>

      <FaqAccordion items={CRONBACH_FAQS} />
    </div>
  );
}
