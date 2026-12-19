import { useState, useMemo } from 'react';
import { SeoHead } from '../components/SeoHead';
import { ToolIcon } from '../components/ToolIcon';
import { StepsExplanation } from '../components/StepsExplanation';
import { LearnVerifyBox } from '../components/LearnVerifyBox';
import { ReportBox } from '../components/ReportBox';
import { NextStepCard } from '../components/NextStepCard';
import { FaqAccordion } from '../components/FaqAccordion';
import { calculateOddsAndRiskRatio } from '../lib/statistics/oddsRatio';
import { buildSafeCsv, downloadCsvFile } from '../lib/export/reportExport';
import { AlertTriangle, RotateCcw, Info } from 'lucide-react';

const OR_FAQS = [
  {
    question: 'When should I report Odds Ratio (OR) vs. Risk Ratio (RR)?',
    answer:
      'Use Risk Ratio (Relative Risk) in prospective cohort studies or randomized trials where group incidence is directly measured. Use Odds Ratio in retrospective case-control studies where baseline population risk cannot be estimated directly. When an outcome is rare (<10%), OR closely approximates RR; for common outcomes, OR exaggerates effect magnitude relative to RR.',
  },
  {
    question: 'What is the Haldane-Anscombe (+0.5) continuity correction?',
    answer:
      'If any cell (a, b, c, or d) in a 2×2 table equals zero, the unadjusted Odds Ratio or Woolf log standard error divides by zero or takes log(0). Adding 0.5 to all four cells stabilizes point estimates and confidence intervals—and StatMetric explicitly flags whenever this adjustment is triggered.',
  },
  {
    question: 'Why does StatMetric compute both Pearson Chi-Square and Fisher Exact p-values?',
    answer:
      'Pearson Chi-Square relies on a large-sample asymptotic approximation that degrades when any expected cell count falls below 5. Two-sided Fisher Exact Probability uses hypergeometric combinatorics and remains exact even for small clinical or lab cohorts.',
  },
  {
    question: 'How do you interpret a 95% confidence interval for OR or RR?',
    answer:
      'An OR or RR of 1.0 represents no difference in odds or risk between exposed and unexposed groups. If the 95% confidence interval excludes 1.0 (either entirely above 1.0 or entirely below 1.0), the association is statistically significant at α = 0.05.',
  },
];

export function OddsRatioPage() {
  const [aStr, setAStr] = useState('');
  const [bStr, setBStr] = useState('');
  const [cStr, setCStr] = useState('');
  const [dStr, setDStr] = useState('');
  const [alphaStr, setAlphaStr] = useState('0.05');

  const hasInputs =
    aStr.trim() !== '' && bStr.trim() !== '' && cStr.trim() !== '' && dStr.trim() !== '';

  const computation = useMemo(() => {
    if (!hasInputs) return { data: null, error: null };
    try {
      const res = calculateOddsAndRiskRatio({
        a: Number(aStr),
        b: Number(bStr),
        c: Number(cStr),
        d: Number(dStr),
        alpha: Number(alphaStr),
      });
      return { data: res, error: null };
    } catch (e: unknown) {
      return { data: null, error: e instanceof Error ? e.message : 'Invalid 2×2 contingency counts.' };
    }
  }, [hasInputs, aStr, bStr, cStr, dStr, alphaStr]);

  const result = computation.data;
  const inputError = computation.error;

  const loadExample = () => {
    setAStr('34');
    setBStr('66');
    setCStr('14');
    setDStr('86');
    setAlphaStr('0.05');
  };

  const handleExportCsv = () => {
    if (!result) return;
    const csv = buildSafeCsv(
      ['Metric', 'Estimate', 'CI Lower', 'CI Upper', 'Notes'],
      [
        ['Cell a (Exposed + Event)', result.a, '', '', ''],
        ['Cell b (Exposed + Non-event)', result.b, '', '', ''],
        ['Cell c (Unexposed + Event)', result.c, '', '', ''],
        ['Cell d (Unexposed + Non-event)', result.d, '', '', ''],
        ['Exposed Risk', `${(result.riskExposed * 100).toFixed(2)}%`, '', '', `${result.a}/${result.exposedTotal}`],
        ['Unexposed Risk', `${(result.riskUnexposed * 100).toFixed(2)}%`, '', '', `${result.c}/${result.unexposedTotal}`],
        ['Risk Difference', `${(result.riskDifference * 100).toFixed(2)}%`, '', '', result.numberNeededText],
        ['Odds Ratio (OR)', result.oddsRatio.toFixed(4), result.orCiLower.toFixed(4), result.orCiUpper.toFixed(4), `${result.confidencePercent}% Woolf CI`],
        ['Risk Ratio (RR)', result.riskRatio.toFixed(4), result.rrCiLower.toFixed(4), result.rrCiUpper.toFixed(4), `${result.confidencePercent}% Log CI`],
        ['Pearson Chi-Square (df=1)', result.chiSquare.toFixed(4), '', '', `p = ${result.chiSquarePValue.toFixed(6)}`],
        ['Two-Sided Fisher Exact', result.fisherExactPValue.toFixed(6), '', '', result.haldaneAnscombeApplied ? 'Haldane-Anscombe +0.5 used for OR/RR' : 'Exact hypergeometric'],
      ]
    );
    downloadCsvFile('statmetric-odds-risk-ratio', csv);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <SeoHead
        title="Odds Ratio & Risk Ratio Calculator (2×2 Table + Woolf CI & Fisher Exact)"
        description="Compute Odds Ratio (OR), Risk Ratio (RR), Woolf confidence intervals, Risk Difference, NNT/NNH, Pearson Chi-Square, and exact two-sided Fisher p-value from any 2×2 contingency table."
        path="/calculators/odds-ratio-calculator"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Calculators', path: '/calculators' },
          { name: 'Research', path: '/calculators/research' },
          { name: 'Odds Ratio & Risk Ratio', path: '/calculators/odds-ratio-calculator' },
        ]}
        faqItems={OR_FAQS}
      />

      <nav aria-label="Breadcrumbs" className="mb-4 text-xs text-slate-500 flex items-center gap-1.5 no-print">
        <span>Research</span>
        <span aria-hidden="true">/</span>
        <span className="text-slate-900 font-medium">Odds Ratio &amp; Risk Ratio</span>
      </nav>

      {/* Header */}
      <div className="mb-8 flex items-start gap-4">
        <ToolIcon toolId="odds-ratio-calculator" size="lg" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2">
            Odds Ratio &amp; Risk Ratio Calculator
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            Evaluate 2×2 epidemiological or clinical trial tables for Odds Ratio, Relative Risk, Woolf confidence intervals, NNT/NNH, and Fisher&apos;s Exact test.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs no-print">
            <button
              type="button"
              onClick={loadExample}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Load Clinical Example
            </button>
            {hasInputs && (
              <button
                type="button"
                onClick={() => {
                  setAStr('');
                  setBStr('');
                  setCStr('');
                  setDStr('');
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
        <div className="p-5 sm:p-7 border-b border-slate-200 bg-slate-50/50 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
              2×2 Contingency Matrix (Whole Counts)
            </span>
            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="or-alpha" className="font-semibold text-slate-700">
                Confidence / α:
              </label>
              <select
                id="or-alpha"
                value={alphaStr}
                onChange={(e) => setAlphaStr(e.target.value)}
                className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 font-mono"
              >
                <option value="0.10">90% CI (α = 0.10)</option>
                <option value="0.05">95% CI (α = 0.05)</option>
                <option value="0.01">99% CI (α = 0.01)</option>
              </select>
            </div>
          </div>

          <div data-clarity-mask="true" className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="text-slate-500">
                  <th className="p-2 text-left font-medium w-44">Group / Exposure</th>
                  <th className="p-2 text-left font-semibold text-slate-800">Outcome Positive (+)</th>
                  <th className="p-2 text-left font-semibold text-slate-800">Outcome Negative (−)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="p-2 font-semibold text-slate-800">Exposed / Treatment</td>
                  <td className="p-2">
                    <label htmlFor="or-cell-a" className="block text-[10px] font-mono text-slate-600 mb-1">Cell a</label>
                    <input
                      id="or-cell-a"
                      type="number"
                      inputMode="numeric"
                      min="0"
                      step="1"
                      value={aStr}
                      onChange={(e) => setAStr(e.target.value)}
                      placeholder="e.g. 34"
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </td>
                  <td className="p-2">
                    <label htmlFor="or-cell-b" className="block text-[10px] font-mono text-slate-600 mb-1">Cell b</label>
                    <input
                      id="or-cell-b"
                      type="number"
                      inputMode="numeric"
                      min="0"
                      step="1"
                      value={bStr}
                      onChange={(e) => setBStr(e.target.value)}
                      placeholder="e.g. 66"
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </td>
                </tr>
                <tr>
                  <td className="p-2 font-semibold text-slate-800">Unexposed / Control</td>
                  <td className="p-2">
                    <label htmlFor="or-cell-c" className="block text-[10px] font-mono text-slate-600 mb-1">Cell c</label>
                    <input
                      id="or-cell-c"
                      type="number"
                      inputMode="numeric"
                      min="0"
                      step="1"
                      value={cStr}
                      onChange={(e) => setCStr(e.target.value)}
                      placeholder="e.g. 14"
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </td>
                  <td className="p-2">
                    <label htmlFor="or-cell-d" className="block text-[10px] font-mono text-slate-600 mb-1">Cell d</label>
                    <input
                      id="or-cell-d"
                      type="number"
                      inputMode="numeric"
                      min="0"
                      step="1"
                      value={dStr}
                      onChange={(e) => setDStr(e.target.value)}
                      placeholder="e.g. 86"
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {inputError && (
          <div role="alert" className="p-4 bg-amber-50 border-b border-amber-200 flex items-start gap-2 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{inputError}</span>
          </div>
        )}

        {!hasInputs && !inputError && (
          <div className="p-8 text-center text-slate-500 bg-white">
            <p className="text-sm font-semibold text-slate-800 mb-1">Ready when you are</p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Fill all four non-negative integer cells (a, b, c, d) above or load the clinical example to calculate Odds Ratio, Risk Ratio, and Fisher exact test.
            </p>
          </div>
        )}

        {result && (
          <div className="p-5 sm:p-7 space-y-6">
            {result.continuityNote && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-950">
                <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>{result.continuityNote}</span>
              </div>
            )}

            <div data-clarity-mask="true" className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  Odds Ratio (OR)
                </span>
                <div className="text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
                  {result.oddsRatio.toFixed(3)}
                </div>
                <div className="text-xs font-mono text-slate-600 mt-1 tabular-nums">
                  {result.confidencePercent}% Woolf CI: [{result.orCiLower.toFixed(3)}, {result.orCiUpper.toFixed(3)}]
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  Risk Ratio (Relative Risk, RR)
                </span>
                <div className="text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
                  {result.riskRatio.toFixed(3)}
                </div>
                <div className="text-xs font-mono text-slate-600 mt-1 tabular-nums">
                  {result.confidencePercent}% CI: [{result.rrCiLower.toFixed(3)}, {result.rrCiUpper.toFixed(3)}]
                </div>
              </div>
            </div>

            {/* Secondary Metrics Grid */}
            <div data-clarity-mask="true" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 bg-white border border-slate-200 rounded-xl">
                <span className="text-[11px] text-slate-500 font-medium block">Exposed Risk</span>
                <div className="text-base font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                  {(result.riskExposed * 100).toFixed(2)}%
                </div>
                <span className="text-[11px] font-mono text-slate-500">
                  {result.a} / {result.exposedTotal}
                </span>
              </div>
              <div className="p-3.5 bg-white border border-slate-200 rounded-xl">
                <span className="text-[11px] text-slate-500 font-medium block">Unexposed Risk</span>
                <div className="text-base font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                  {(result.riskUnexposed * 100).toFixed(2)}%
                </div>
                <span className="text-[11px] font-mono text-slate-500">
                  {result.c} / {result.unexposedTotal}
                </span>
              </div>
              <div className="p-3.5 bg-white border border-slate-200 rounded-xl">
                <span className="text-[11px] text-slate-500 font-medium block">Risk Difference</span>
                <div className="text-base font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                  {(result.riskDifference * 100).toFixed(2)} pp
                </div>
                <span className="text-[11px] font-mono text-slate-500">{result.numberNeededText}</span>
              </div>
              <div className="p-3.5 bg-white border border-slate-200 rounded-xl">
                <span className="text-[11px] text-slate-500 font-medium block">Fisher Exact p</span>
                <div className="text-base font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                  {result.fisherExactPValue < 0.0001 ? '< 0.0001' : result.fisherExactPValue.toFixed(4)}
                </div>
                <span className="text-[11px] font-mono text-slate-500">
                  χ²(1) = {result.chiSquare.toFixed(2)} (p = {result.chiSquarePValue.toFixed(4)})
                </span>
              </div>
            </div>

            <ReportBox
              apaString={result.apaReport}
              onDownloadCsv={handleExportCsv}
              csvLabel="Export 2×2 CSV"
              contextNote="Includes Odds Ratio, Risk Ratio, confidence intervals, and exact association statistics."
            />

            <StepsExplanation steps={result.steps} formula={result.formula} />

            <LearnVerifyBox
              learnNotes={{
                concept:
                  'Odds Ratio compares the odds of an outcome in an exposed group (a/b) to the odds in an unexposed group (c/d), whereas Risk Ratio compares direct cumulative incidence probabilities a/(a+b) vs c/(c+d).',
                intuition:
                  'When an event occurs rarely (<10% baseline), (a/b) is nearly equal to a/(a+b), so OR and RR agree closely. When outcomes are frequent, OR diverges further away from 1.0 than RR.',
                formulaBreakdown:
                  'OR = (ad)/(bc);  SE(ln OR) = √(1/a + 1/b + 1/c + 1/d);  RR = [a/(a+b)] / [c/(c+d)].',
                commonTrap:
                  'Interpreting an Odds Ratio of 3.0 as "3 times as likely" when baseline incidence is high (e.g., 40%), which overstates the true Relative Risk.',
              }}
              manualCheckSteps={[
                'Verify marginal totals: Exposed = a+b, Unexposed = c+d, Total N = a+b+c+d.',
                'If any cell equals 0, add 0.5 to every cell before computing OR and log SE.',
                'Take natural log ln(OR), add/subtract z* × SE(ln OR), then exponentiate e^(bound) to recover CI.',
                'Prefer Fisher Exact p over asymptotic Chi-Square when any expected cell count is below 5.',
              ]}
            />

            <NextStepCard
              options={[
                {
                  prompt: 'Analyze larger multi-category tables (r × c)?',
                  toolName: 'Chi-Square Test',
                  path: '/calculators/chi-square',
                  description: 'Goodness-of-fit and multi-row contingency independence with Cramér’s V.',
                },
                {
                  prompt: 'Need to plan cohort sample sizes beforehand?',
                  toolName: 'Sample Size & Power',
                  path: '/calculators/sample-size',
                  description: 'Calculate required group N for target power and effect magnitude.',
                },
                {
                  prompt: 'Look up critical P-values for other tests?',
                  toolName: 'P-Value Calculator',
                  path: '/calculators/p-value',
                  description: 'Exact two-tailed and one-tailed P-values from Z, t, χ², and F.',
                },
              ]}
            />
          </div>
        )}
      </div>

      <FaqAccordion items={OR_FAQS} />
    </div>
  );
}
