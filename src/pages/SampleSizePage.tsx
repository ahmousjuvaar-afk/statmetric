import { useState, useMemo } from 'react';
import { SeoHead } from '../components/SeoHead';
import { ToolIcon } from '../components/ToolIcon';
import { NextStepCard } from '../components/NextStepCard';
import { StepsExplanation } from '../components/StepsExplanation';
import { LearnVerifyBox } from '../components/LearnVerifyBox';
import { ReportBox } from '../components/ReportBox';
import { FaqAccordion } from '../components/FaqAccordion';
import { calculateSampleSizeTwoMeans, calculateSurveySampleSize } from '../lib/statistics/samplesize';
import { inverseNormalCdf } from '../lib/statistics/distributions';
import { downloadCsvFile } from '../lib/export/reportExport';

const SAMPLE_SIZE_FAQS = [
  {
    question: "How does Cohen's d affect required sample size?",
    answer:
      "Required sample size scales inversely with the square of effect size (1 / d²). Halving your expected Cohen's d quadruples the number of participants needed per group to maintain the same statistical power.",
  },
  {
    question: 'Why does StatMetric compute z_{α/2} dynamically instead of hardcoding 1.96?',
    answer:
      'While 1.96 applies strictly to α = 0.05 (two-tailed), changing α to 0.01 shifts z_{α/2} to 2.5758 and α = 0.10 shifts z_{α/2} to 1.6449. StatMetric uses exact inverse normal quantiles for every α and power choice.',
  },
  {
    question: 'Why use p = 0.50 in survey sample size calculations?',
    answer:
      'In Cochran’s formula, p(1 − p) reaches its maximum value of 0.25 when p = 0.50. If you have no reliable prior estimate of the population proportion, p = 0.50 yields the safest conservative sample size.',
  },
  {
    question: 'When should I enter a finite Population Size?',
    answer:
      'When surveying a specific bounded organization, school, or registry where your sample may exceed ~5% of the total population N, the Finite Population Correction reduces unnecessary over-sampling.',
  },
];

export function SampleSizePage() {
  const [mode, setMode] = useState<'means' | 'survey'>('means');

  // Means state
  const [effectSizeD, setEffectSizeD] = useState('');
  const [alphaMeans, setAlphaMeans] = useState('0.05');
  const [powerMeans, setPowerMeans] = useState('0.80');

  // Survey state
  const [confidenceLevel, setConfidenceLevel] = useState('0.95');
  const [marginOfError, setMarginOfError] = useState('');
  const [popProportion, setPopProportion] = useState('0.50');
  const [populationSize, setPopulationSize] = useState('');

  const hasMeansInputs = effectSizeD.trim() !== '';
  const hasSurveyInputs = marginOfError.trim() !== '';

  const parsedAlphaMeans = parseFloat(alphaMeans);
  const parsedPowerMeans = parseFloat(powerMeans);
  const zAlphaHalf = inverseNormalCdf(1 - parsedAlphaMeans / 2);
  const zBeta = inverseNormalCdf(parsedPowerMeans);

  const meansResult = useMemo(() => {
    if (!hasMeansInputs) return { data: null, error: null };
    const d = parseFloat(effectSizeD);
    const a = parseFloat(alphaMeans);
    const p = parseFloat(powerMeans);
    if (isNaN(d) || isNaN(a) || isNaN(p) || d <= 0) {
      return { data: null, error: 'Please enter a valid positive effect size (Cohen’s d > 0).' };
    }
    try {
      const res = calculateSampleSizeTwoMeans(d, a, p);
      return { data: res, error: null };
    } catch (e: unknown) {
      return { data: null, error: e instanceof Error ? e.message : 'Invalid parameters.' };
    }
  }, [effectSizeD, alphaMeans, powerMeans, hasMeansInputs]);

  const surveyResult = useMemo(() => {
    if (!hasSurveyInputs) return { data: null, error: null };
    const c = parseFloat(confidenceLevel);
    const e = parseFloat(marginOfError);
    const p = parseFloat(popProportion);
    const pop = populationSize.trim() ? parseInt(populationSize, 10) : undefined;
    if (isNaN(c) || isNaN(e) || isNaN(p) || e <= 0 || e >= 1) {
      return { data: null, error: 'Please enter a valid margin of error between 0.01 and 0.50.' };
    }
    try {
      const res = calculateSurveySampleSize(c, e, p, pop);
      return { data: res, error: null };
    } catch (err: unknown) {
      return { data: null, error: err instanceof Error ? err.message : 'Invalid parameters.' };
    }
  }, [confidenceLevel, marginOfError, popProportion, populationSize, hasSurveyInputs]);

  const handleExportCsv = () => {
    if (mode === 'means' && meansResult.data) {
      downloadCsvFile(
        'statmetric-power-sample-size.csv',
        ['Parameter', 'Value'],
        [
          ['Design', 'Two-Sample Independent Means (Two-Tailed)'],
          ["Target Effect Size (Cohen's d)", effectSizeD],
          ['Alpha (α)', alphaMeans],
          ['Statistical Power (1 - β)', powerMeans],
          ['Critical z_(alpha/2)', zAlphaHalf.toFixed(4)],
          ['Critical z_beta', zBeta.toFixed(4)],
          ['Required n Per Group', meansResult.data.nPerGroup],
          ['Total Study N', meansResult.data.totalN],
        ]
      );
    } else if (mode === 'survey' && surveyResult.data) {
      downloadCsvFile(
        'statmetric-survey-sample-size.csv',
        ['Parameter', 'Value'],
        [
          ['Design', 'Survey Proportion (Cochran + Optional FPC)'],
          ['Confidence Level', `${(surveyResult.data.confidenceLevel * 100).toFixed(0)}%`],
          ['Margin of Error (±)', `${(surveyResult.data.marginOfError * 100).toFixed(2)}%`],
          ['Expected Proportion (p)', popProportion],
          ['Population Size (N)', populationSize || 'Infinite'],
          ['Required Completed Responses', surveyResult.data.requiredSample],
        ]
      );
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <SeoHead
        title="Sample Size & Power Calculator — Studies & Survey Margins"
        description="Calculate minimum required sample size for two-sample t-tests with statistical power (1 - β) and survey sampling with target Margin of Error and finite population correction."
        path="/calculators/sample-size"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Calculators', path: '/calculators' },
          { name: 'Research', path: '/calculators/research' },
          { name: 'Sample Size & Power Calculator', path: '/calculators/sample-size' },
        ]}
        faqItems={SAMPLE_SIZE_FAQS}
      />

      <nav aria-label="Breadcrumbs" className="mb-4 text-xs text-slate-500 flex items-center gap-1.5 no-print">
        <span>Research</span>
        <span aria-hidden="true">/</span>
        <span className="text-slate-900 font-medium">Sample Size &amp; Power Calculator</span>
      </nav>

      {/* Hero Header with ToolIcon */}
      <div className="mb-6 flex items-start gap-4">
        <ToolIcon toolId="sample-size" size="lg" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Sample Size &amp; Power Calculator
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Determine minimum sample size for experimental two-group studies at your target statistical power (1 − β) or compute survey respondents for a target Margin of Error.
          </p>
        </div>
      </div>

      {/* Mode Selection */}
      <div className="flex flex-wrap gap-2 p-1 bg-slate-100 rounded-lg mb-6 w-fit">
        <button
          type="button"
          onClick={() => setMode('means')}
          className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
            mode === 'means' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Two-Sample Means (T-Test Power)
        </button>
        <button
          type="button"
          onClick={() => setMode('survey')}
          className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
            mode === 'survey' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Survey Proportion &amp; Margin of Error
        </button>
      </div>

      {/* Mode 1: Means Sample Size */}
      {mode === 'means' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs">
            <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Effect Size (Cohen’s d)
                </label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 0.5"
                  value={effectSizeD}
                  onChange={(e) => setEffectSizeD(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 font-mono"
                />
                <span className="text-[10px] text-slate-600 mt-1 block">
                  Small: 0.2, Medium: 0.5, Large: 0.8
                </span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Significance Level (α)
                </label>
                <select
                  value={alphaMeans}
                  onChange={(e) => setAlphaMeans(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                >
                  <option value="0.05">α = 0.05 (Standard)</option>
                  <option value="0.01">α = 0.01 (Strict)</option>
                  <option value="0.10">α = 0.10 (Exploratory)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Statistical Power (1 − β)
                </label>
                <select
                  value={powerMeans}
                  onChange={(e) => setPowerMeans(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                >
                  <option value="0.80">0.80 (80% Standard)</option>
                  <option value="0.90">0.90 (90% High Power)</option>
                  <option value="0.95">0.95 (95% Very High Power)</option>
                </select>
              </div>
            </div>

            {/* Benchmark toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-slate-600">
                <span>Cohen’s Benchmarks:</span>
                <button
                  type="button"
                  onClick={() => setEffectSizeD('0.2')}
                  className="text-blue-600 hover:underline"
                >
                  Small (0.2)
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => setEffectSizeD('0.5')}
                  className="text-blue-600 hover:underline"
                >
                  Medium (0.5)
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => setEffectSizeD('0.8')}
                  className="text-blue-600 hover:underline"
                >
                  Large (0.8)
                </button>
              </div>
              <button
                type="button"
                onClick={() => setEffectSizeD('')}
                className="text-slate-500 hover:text-slate-800 transition-colors"
              >
                Clear
              </button>
            </div>

            {meansResult.error ? (
              <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded p-2 mt-4">
                {meansResult.error}
              </div>
            ) : meansResult.data ? (
              <div className="space-y-4 mt-4 pt-4 border-t border-slate-100">
                <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl text-center">
                    <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider block">
                      Required Sample Size Per Group
                    </span>
                    <div className="text-3xl font-black text-emerald-950 mt-1 font-mono tabular-nums">
                      n = {meansResult.data.nPerGroup}
                    </div>
                    <span className="text-xs text-emerald-700 mt-1 block">
                      Participants per treatment arm
                    </span>
                  </div>
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center">
                    <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider block">
                      Total Study Sample Size (N)
                    </span>
                    <div className="text-3xl font-black text-slate-900 mt-1 font-mono tabular-nums">
                      N = {meansResult.data.totalN}
                    </div>
                    <span className="text-xs text-slate-500 mt-1 block">
                      Combined across both equal arms
                    </span>
                  </div>
                </div>

                <ReportBox
                  title="Study Power Justification Statement"
                  apaString={`An a priori power analysis indicated that n = ${meansResult.data.nPerGroup} participants per group (total N = ${meansResult.data.totalN}) are required to detect an effect size of d = ${effectSizeD} with ${(parsedPowerMeans * 100).toFixed(0)}% power at two-tailed α = ${alphaMeans}.`}
                  contextNote="Ready to adapt into IRB protocols or grant methodology sections."
                  onDownloadCsv={handleExportCsv}
                  csvLabel="Export Plan CSV"
                />
              </div>
            ) : (
              <div className="p-5 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-slate-500 space-y-1 mt-4">
                <p className="text-xs font-semibold text-slate-700">Sample size requirement will appear here</p>
                <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                  Enter target effect size (Cohen’s d) above or choose a benchmark (small, medium, or large).
                </p>
              </div>
            )}
          </div>

          <StepsExplanation
            title="Sample Size Formula for Two Independent Means"
            formula="n = \\frac{2(z_{\\alpha/2} + z_{\\beta})^2}{d^2}"
            steps={[
              {
                title: 'Exact Critical Z Quantiles',
                content: `At two-tailed α = ${alphaMeans}, z_(α/2) = ${zAlphaHalf.toFixed(4)}. At statistical power 1 − β = ${powerMeans}, z_β = ${zBeta.toFixed(4)}.`,
              },
              {
                title: 'Effect Size Sensitivity',
                content: 'Sample size scales inversely with d². Halving the minimum detectable effect size quadruples the required sample size.',
              },
            ]}
          />
        </div>
      )}

      {/* Mode 2: Survey Sample Size */}
      {mode === 'survey' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs">
            <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confidence Level
                </label>
                <select
                  value={confidenceLevel}
                  onChange={(e) => setConfidenceLevel(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                >
                  <option value="0.95">95% (Standard)</option>
                  <option value="0.99">99% (High Precision)</option>
                  <option value="0.90">90% (Exploratory)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Margin of Error (decimal)
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="e.g. 0.05"
                  value={marginOfError}
                  onChange={(e) => setMarginOfError(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 font-mono"
                />
                <span className="text-[10px] text-slate-600 mt-1 block">e.g. 0.05 for ±5%</span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Expected Proportion (p)
                </label>
                <input
                  type="number"
                  step="0.05"
                  value={popProportion}
                  onChange={(e) => setPopProportion(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 font-mono"
                />
                <span className="text-[10px] text-slate-600 mt-1 block">0.50 gives conservative max</span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Population Size <span className="text-slate-600 font-normal">(Optional)</span>
                </label>
                <input
                  type="number"
                  value={populationSize}
                  onChange={(e) => setPopulationSize(e.target.value)}
                  placeholder="Infinite / Blank"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 font-mono"
                />
                <span className="text-[10px] text-slate-600 mt-1 block">Finite population correction</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-slate-600">
                <span>Standard Margins:</span>
                <button
                  type="button"
                  onClick={() => setMarginOfError('0.05')}
                  className="text-blue-600 hover:underline"
                >
                  ±5% (0.05 Standard)
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => setMarginOfError('0.03')}
                  className="text-blue-600 hover:underline"
                >
                  ±3% (0.03 Strict)
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => setMarginOfError('0.01')}
                  className="text-blue-600 hover:underline"
                >
                  ±1% (0.01 High Precision)
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMarginOfError('');
                  setPopulationSize('');
                }}
                className="text-slate-500 hover:text-slate-800 transition-colors"
              >
                Clear
              </button>
            </div>

            {surveyResult.error ? (
              <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded p-2 mt-4">
                {surveyResult.error}
              </div>
            ) : surveyResult.data ? (
              <div className="space-y-4 mt-4 pt-4 border-t border-slate-100">
                <div data-clarity-mask="true" className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl text-center">
                  <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider block">
                    Required Completed Survey Responses
                  </span>
                  <div className="text-3xl font-black text-emerald-950 mt-1 font-mono tabular-nums">
                    n = {surveyResult.data.requiredSample.toLocaleString()}
                  </div>
                  <span className="text-xs text-emerald-700 mt-1 block">
                    For {(surveyResult.data.confidenceLevel * 100).toFixed(0)}% confidence at ±{(surveyResult.data.marginOfError * 100).toFixed(1)}% margin of error
                  </span>
                </div>

                <ReportBox
                  title="Survey Sampling Justification"
                  apaString={`At a ${(surveyResult.data.confidenceLevel * 100).toFixed(0)}% confidence level with ±${(surveyResult.data.marginOfError * 100).toFixed(1)}% margin of error (p = ${popProportion}${populationSize ? `, N = ${populationSize}` : ''}), at least n = ${surveyResult.data.requiredSample.toLocaleString()} completed responses are required.`}
                  contextNote="Increase target invitations if non-response or incomplete surveys are expected."
                  onDownloadCsv={handleExportCsv}
                  csvLabel="Export Plan CSV"
                />
              </div>
            ) : (
              <div className="p-5 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-slate-500 space-y-1 mt-4">
                <p className="text-xs font-semibold text-slate-700">Survey sample size will appear here</p>
                <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                  Enter your desired margin of error above (e.g. 0.05 for ±5%) or choose a standard benchmark.
                </p>
              </div>
            )}
          </div>

          <StepsExplanation
            title="Survey Sampling Formula"
            formula="n_0 = \\frac{z^2 p (1 - p)}{E^2}, \\quad n_{\\text{FPC}} = \\frac{n_0}{1 + (n_0 - 1)/N}"
            steps={[
              {
                title: "Cochran's Infinite-Population Sample Size",
                content: 'Calculates baseline completed responses n₀ assuming normal approximation of binomial proportions.',
              },
              {
                title: 'Finite Population Correction (Optional)',
                content: 'When total population N is provided, FPC adjusts sample size downward to reflect reduced sampling-without-replacement variance.',
              },
            ]}
          />
        </div>
      )}

      <div className="mt-6">
        <LearnVerifyBox
          learnNotes={{
            concept:
              'A priori sample size planning determines how many participants or observations you need BEFORE collecting data so your study is neither underpowered nor wasteful.',
            intuition:
              'Smaller differences (d = 0.2) or tighter margins of error (±1%) require dramatically larger samples because uncertainty shrinks slowly with 1/√n.',
            formulaBreakdown:
              'For equal two-arm means: n = 2(z_{α/2} + z_β)² / d². For survey proportions: n₀ = z²p(1−p) / E².',
            commonTrap:
              'Collecting convenience samples first and calculating "post-hoc power" afterward—power planning should occur before recruitment, with dropout attrition added on top.',
          }}
          manualCheckSteps={[
            'Choose significance α (commonly 0.05) and desired power 1−β (commonly 0.80 or 0.90).',
            'Look up standard normal quantiles z_{α/2} and z_β.',
            'Square (z_{α/2} + z_β), multiply by 2, divide by d², and always round UP to the next whole integer.',
            'Adjust upward by your anticipated attrition rate before launching recruitment.',
          ]}
        />
      </div>

      {/* Next Steps */}
      <div className="mt-8">
        <NextStepCard
          options={[
            {
              prompt: 'Run an independent or paired t-test on gathered data?',
              toolName: 'T-Test Calculator',
              path: '/calculators/t-test',
              description: 'Welch robust t-test, Student t-test, and Paired t-test with Cohen’s d.',
            },
            {
              prompt: 'Construct confidence interval with Margin of Error?',
              toolName: 'Confidence Interval Calculator',
              path: '/calculators/confidence-interval',
              description: 'Interval estimates and Margin of Error for means and proportions.',
            },
            {
              prompt: 'Not sure which test to choose?',
              toolName: 'Statistical Test Selector',
              path: '/calculators/test-selector',
              description: 'Guided research wizard matching design variables to proper tests.',
            },
          ]}
        />
      </div>

      <FaqAccordion items={SAMPLE_SIZE_FAQS} />
    </div>
  );
}
