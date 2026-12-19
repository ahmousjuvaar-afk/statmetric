import { useState, useMemo } from 'react';
import { SeoHead } from '../components/SeoHead';
import { ToolIcon } from '../components/ToolIcon';
import { ReportBox } from '../components/ReportBox';
import { StepsExplanation } from '../components/StepsExplanation';
import { NextStepCard, NextStepOption } from '../components/NextStepCard';
import { LearnVerifyBox } from '../components/LearnVerifyBox';
import { FaqAccordion } from '../components/FaqAccordion';
import { calculateConfidenceInterval, CiType } from '../lib/statistics/confidenceInterval';
import { downloadCsvFile } from '../lib/export/reportExport';
import { AlertTriangle, RotateCcw } from 'lucide-react';

const CI_FAQS = [
  {
    question: 'How is Margin of Error (ME) calculated inside a confidence interval?',
    answer:
      'Margin of Error equals Critical Value × Standard Error (ME = t* × s/√n for unknown σ, z* × σ/√n for known σ, or z* × √[p̂(1−p̂)/n] for proportions). The confidence interval spans [Estimate − ME, Estimate + ME].',
  },
  {
    question: 'When should I use Student’s t vs. Normal Z for a mean confidence interval?',
    answer:
      'Use Student’s t (mean_t) whenever the population standard deviation σ is unknown and you estimate it using sample standard deviation s. StatMetric computes exact inverse Student t quantiles t*(df = n − 1) rather than normal approximations.',
  },
  {
    question: 'Does a 95% confidence interval mean there is a 95% chance the true mean is inside it?',
    answer:
      'Technically, the true population parameter is a fixed number, so any specific calculated interval either contains it or does not. A 95% confidence level means that 95% of intervals built using this procedure across repeated random samples would capture the true parameter.',
  },
  {
    question: 'How can I narrow a wide Margin of Error?',
    answer:
      'To cut Margin of Error in half while keeping the confidence level fixed, you must quadruple your sample size (because Standard Error scales inversely with √n). Alternatively, lowering confidence from 99% to 95% reduces critical values z* or t*.',
  },
];

export function ConfidenceIntervalPage() {
  const [ciType, setCiType] = useState<CiType>('mean_t');
  const [confidenceLevel, setConfidenceLevel] = useState<number>(0.95);

  // Mean inputs
  const [meanStr, setMeanStr] = useState<string>('');
  const [sdStr, setSdStr] = useState<string>('');
  const [nStr, setNStr] = useState<string>('');

  // Proportion inputs
  const [kStr, setKStr] = useState<string>('');
  const [sampleSizeStr, setSampleSizeStr] = useState<string>('');

  const hasInputs =
    ciType === 'mean_t' || ciType === 'mean_z'
      ? meanStr.trim() !== '' && sdStr.trim() !== '' && nStr.trim() !== ''
      : kStr.trim() !== '' && sampleSizeStr.trim() !== '';

  const computation = useMemo(() => {
    if (!hasInputs) return { data: null, error: null };

    if (ciType === 'mean_t' || ciType === 'mean_z') {
      const mean = Number(meanStr);
      const sd = Number(sdStr);
      const n = Number(nStr);
      if (!Number.isFinite(mean)) return { data: null, error: 'Sample mean must be a valid number.' };
      if (!Number.isFinite(sd) || sd <= 0) return { data: null, error: 'Standard deviation must be strictly greater than 0.' };
      if (!Number.isFinite(n) || n < 2) return { data: null, error: 'Sample size n must be at least 2.' };
      try {
        return {
          data: calculateConfidenceInterval({ type: ciType, confidenceLevel, mean, sd, n }),
          error: null,
        };
      } catch (err: unknown) {
        return { data: null, error: err instanceof Error ? err.message : 'Invalid inputs.' };
      }
    }

    const k = Number(kStr);
    const sampleSize = Number(sampleSizeStr);
    if (!Number.isFinite(sampleSize) || sampleSize <= 0) {
      return { data: null, error: 'Sample size must be greater than 0.' };
    }
    if (!Number.isFinite(k) || k < 0 || k > sampleSize) {
      return { data: null, error: 'Success count must be between 0 and total sample size.' };
    }
    try {
      return {
        data: calculateConfidenceInterval({
          type: 'proportion',
          confidenceLevel,
          successes: k,
          sampleSize,
        }),
        error: null,
      };
    } catch (err: unknown) {
      return { data: null, error: err instanceof Error ? err.message : 'Invalid proportion inputs.' };
    }
  }, [hasInputs, ciType, confidenceLevel, meanStr, sdStr, nStr, kStr, sampleSizeStr]);

  const result = computation.data;
  const inputError = computation.error;

  const loadExample = (ex: 'mean' | 'proportion') => {
    setConfidenceLevel(0.95);
    if (ex === 'mean') {
      setCiType('mean_t');
      setMeanStr('74.2');
      setSdStr('9.8');
      setNStr('18');
    } else {
      setCiType('proportion');
      setKStr('312');
      setSampleSizeStr('500');
    }
  };

  const handleExportCsv = () => {
    if (!result) return;
    downloadCsvFile(
      'statmetric-confidence-interval.csv',
      ['Parameter', 'Value'],
      [
        ['Method', result.type],
        ['Confidence Level', result.confidencePercent],
        ['Point Estimate', result.pointEstimate.toFixed(6)],
        ['Standard Error (SE)', result.standardError.toFixed(6)],
        ['Critical Value Name', result.criticalValueName],
        ['Critical Value', result.criticalValue.toFixed(6)],
        ['Margin of Error (ME)', result.marginOfError.toFixed(6)],
        ['Lower Bound', result.lowerBound.toFixed(6)],
        ['Upper Bound', result.upperBound.toFixed(6)],
        ['APA 7 Report', result.apaReport],
      ]
    );
  };

  const nextSteps: NextStepOption[] = [
    {
      prompt: 'Planning survey sample size to hit a target Margin of Error?',
      toolName: 'Sample Size & Power Calculator',
      path: '/calculators/sample-size',
      description: 'Solve for minimum required sample size given your target Margin of Error and confidence level.',
      isAvailable: true,
    },
    {
      prompt: 'Testing whether a sample mean differs from a target null value?',
      toolName: 'P-Value Calculator',
      path: '/calculators/p-value',
      description: 'Calculate exact p-values across Z, t, Chi-Square, and F distributions.',
      isAvailable: true,
    },
    {
      prompt: 'Comparing two sample means directly?',
      toolName: 'T-Test Calculator',
      path: '/calculators/t-test',
      description: 'Run Welch, Student, or Paired t-tests with confidence interval of the difference.',
      isAvailable: true,
    },
  ];

  // Dynamic visual bar positioning relative to point estimate & error bar width
  const spanWidthPercent = useMemo(() => {
    if (!result) return 60;
    const relHalf = result.confidenceLevel === 0.99 ? 36 : result.confidenceLevel === 0.95 ? 28 : 22;
    return relHalf;
  }, [result]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <SeoHead
        title="Confidence Interval & Margin of Error Calculator"
        description="Calculate exact confidence intervals and Margins of Error (ME) for sample means using exact Student's t quantiles or Z, and sample proportions with APA 7 text."
        path="/calculators/confidence-interval"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Calculators', path: '/calculators' },
          { name: 'Research', path: '/calculators/research' },
          { name: 'Confidence Interval & Margin of Error', path: '/calculators/confidence-interval' },
        ]}
        faqItems={CI_FAQS}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumbs" className="mb-4 text-xs text-slate-500 flex items-center gap-1.5 no-print">
        <span>Research</span>
        <span aria-hidden="true">/</span>
        <span className="text-slate-900 font-medium">Confidence Interval &amp; Margin of Error</span>
      </nav>

      {/* Header */}
      <div className="mb-8 flex items-start gap-4">
        <ToolIcon toolId="confidence-interval" size="lg" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2">
            Confidence Interval &amp; Margin of Error Calculator
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            Compute exact interval estimates, Standard Error (SE), and Margin of Error (ME) for population means using Student&apos;s t or Normal Z, and for survey proportions.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs no-print">
            <span className="text-slate-500 font-medium">Worked examples:</span>
            <button
              type="button"
              onClick={() => loadExample('mean')}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Small-Sample Mean (n=18, Student t*)
            </button>
            <button
              type="button"
              onClick={() => loadExample('proportion')}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors"
            >
              Survey Proportion (312 / 500)
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden mb-8">
        <div className="p-5 sm:p-7 border-b border-slate-200 bg-slate-50/50">
          {/* Target Parameter Type */}
          <div className="mb-6">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              1. Parameter Being Estimated
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setCiType('mean_t')}
                className={`p-3 rounded-lg text-left border transition-all ${
                  ciType === 'mean_t'
                    ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="font-semibold text-sm">Mean (Sample s, exact t*)</div>
                <div className={`text-xs mt-0.5 ${ciType === 'mean_t' ? 'text-slate-300' : 'text-slate-500'}`}>
                  Recommended when σ is unknown
                </div>
              </button>

              <button
                type="button"
                onClick={() => setCiType('mean_z')}
                className={`p-3 rounded-lg text-left border transition-all ${
                  ciType === 'mean_z'
                    ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="font-semibold text-sm">Mean (Known σ, Z*)</div>
                <div className={`text-xs mt-0.5 ${ciType === 'mean_z' ? 'text-slate-300' : 'text-slate-500'}`}>
                  Known population σ
                </div>
              </button>

              <button
                type="button"
                onClick={() => setCiType('proportion')}
                className={`p-3 rounded-lg text-left border transition-all ${
                  ciType === 'proportion'
                    ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="font-semibold text-sm">Proportion (p̂)</div>
                <div className={`text-xs mt-0.5 ${ciType === 'proportion' ? 'text-slate-300' : 'text-slate-500'}`}>
                  Survey rates &amp; poll margins
                </div>
              </button>
            </div>
          </div>

          {/* Numeric Parameters */}
          {ciType !== 'proportion' ? (
            <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div>
                <label htmlFor="ci-sample-mean" className="block text-xs font-semibold text-slate-700 mb-1">
                  Sample Mean (x̄)
                </label>
                <input
                  id="ci-sample-mean"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  value={meanStr}
                  onChange={(e) => setMeanStr(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
              <div>
                <label htmlFor="ci-sd" className="block text-xs font-semibold text-slate-700 mb-1">
                  Standard Deviation ({ciType === 'mean_t' ? 's' : 'σ'})
                </label>
                <input
                  id="ci-sd"
                  type="number"
                  inputMode="decimal"
                  min="0.0001"
                  step="any"
                  value={sdStr}
                  onChange={(e) => setSdStr(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
              <div>
                <label htmlFor="ci-sample-n" className="block text-xs font-semibold text-slate-700 mb-1">
                  Sample Size (n)
                </label>
                <input
                  id="ci-sample-n"
                  type="number"
                  inputMode="numeric"
                  min="2"
                  step="1"
                  value={nStr}
                  onChange={(e) => setNStr(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>
          ) : (
            <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div>
                <label htmlFor="ci-success-k" className="block text-xs font-semibold text-slate-700 mb-1">
                  Success Count (x)
                </label>
                <input
                  id="ci-success-k"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  value={kStr}
                  onChange={(e) => setKStr(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
              <div>
                <label htmlFor="ci-total-n" className="block text-xs font-semibold text-slate-700 mb-1">
                  Total Sample Size (n)
                </label>
                <input
                  id="ci-total-n"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="1"
                  value={sampleSizeStr}
                  onChange={(e) => setSampleSizeStr(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>
          )}

          {/* Confidence Level */}
          <div className="pt-4 border-t border-slate-200">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              2. Confidence Level
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[0.8, 0.9, 0.95, 0.98, 0.99].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setConfidenceLevel(lvl)}
                  className={`py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                    confidenceLevel === lvl
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {(lvl * 100).toFixed(0)}% CI
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Input Error */}
        {inputError && (
          <div role="alert" className="p-4 bg-amber-50 border-b border-amber-200 flex items-start gap-2 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{inputError}</span>
          </div>
        )}

        {/* Empty State */}
        {!hasInputs && !inputError && (
          <div className="p-8 text-center text-slate-500 bg-white">
            <p className="text-sm font-semibold text-slate-800 mb-1">
              Ready when you are
            </p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-3">
              Enter your sample summary statistics above or load a worked example to construct the confidence interval and Margin of Error.
            </p>
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="p-5 sm:p-7 space-y-6">
            <div data-clarity-mask="true" className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 bg-slate-50 border border-slate-200 rounded-xl p-5">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  {result.confidencePercent} Confidence Interval
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono tabular-nums tracking-tight">
                  [{result.lowerBound.toFixed(4)}, {result.upperBound.toFixed(4)}]
                </div>
                <div className="mt-2 text-xs text-slate-600 font-mono tabular-nums">
                  Point Estimate = {result.pointEstimate.toFixed(4)} · Critical {result.criticalValueName} = {result.criticalValue.toFixed(4)}
                </div>
              </div>

              <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-5 flex flex-col justify-center">
                <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider block mb-1">
                  Margin of Error (ME)
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-emerald-950 font-mono tabular-nums">
                  ±{result.marginOfError.toFixed(4)}
                </div>
                <div className="mt-1 text-xs text-emerald-700 font-mono tabular-nums">
                  Standard Error (SE) = {result.standardError.toFixed(4)}
                </div>
              </div>
            </div>

            {/* Proportional Error Bar Visualizer */}
            <div className="p-4 bg-white border border-slate-200 rounded-xl">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-3">
                <span>Visual Interval &amp; Margin of Error Span ({result.confidencePercent})</span>
                <span className="font-mono text-slate-500 tabular-nums">
                  Width = {(result.upperBound - result.lowerBound).toFixed(4)}
                </span>
              </div>
              <div className="relative h-14 flex items-center justify-center">
                <div className="w-full bg-slate-100 h-1.5 rounded-full relative">
                  <div
                    className="absolute bg-blue-600 h-1.5 rounded-full transition-all"
                    style={{ left: `${50 - spanWidthPercent}%`, right: `${50 - spanWidthPercent}%` }}
                  />
                  <div
                    className="absolute top-[-8px] bottom-[-8px] w-0.5 bg-blue-700"
                    style={{ left: `${50 - spanWidthPercent}%` }}
                  />
                  <span
                    className="absolute top-4 -translate-x-1/2 text-[11px] font-mono tabular-nums font-medium text-slate-600"
                    style={{ left: `${50 - spanWidthPercent}%` }}
                  >
                    {result.lowerBound.toFixed(3)}
                  </span>

                  <div className="absolute left-[50%] top-[-6px] -translate-x-1/2 w-3 h-3 bg-slate-900 rounded-full border-2 border-white shadow-xs" />
                  <span className="absolute left-[50%] top-4 -translate-x-1/2 text-[11px] font-mono tabular-nums font-bold text-slate-900">
                    {result.pointEstimate.toFixed(3)}
                  </span>

                  <div
                    className="absolute top-[-8px] bottom-[-8px] w-0.5 bg-blue-700"
                    style={{ left: `${50 + spanWidthPercent}%` }}
                  />
                  <span
                    className="absolute top-4 -translate-x-1/2 text-[11px] font-mono tabular-nums font-medium text-slate-600"
                    style={{ left: `${50 + spanWidthPercent}%` }}
                  >
                    {result.upperBound.toFixed(3)}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs sm:text-sm text-slate-800 leading-relaxed">
              <strong className="font-semibold text-blue-900 block mb-1">
                Statistical Interpretation:
              </strong>
              {result.interpretation}
            </div>

            <StepsExplanation
              steps={result.steps}
              formula={result.formula}
              title="Step-by-Step Margin of Error Calculation"
            />

            <LearnVerifyBox
              learnNotes={{
                concept:
                  'A confidence interval gives a plausible range for an unknown population parameter equal to Point Estimate ± Margin of Error.',
                intuition:
                  'Margin of Error quantifies sampling precision. Dividing your sample standard deviation by √n yields the Standard Error, which is multiplied by t* or z* for your chosen confidence level.',
                formulaBreakdown:
                  'CI = Estimate ± (Critical Value × Standard Error). For sample means with unknown σ, Critical Value uses exact Student’s t(df = n − 1).',
                commonTrap:
                  'Never interpret a 95% CI as "95% of raw individual observations fall in this range." Confidence intervals quantify uncertainty of the population mean/proportion, not individual spread.',
              }}
              manualCheckSteps={[
                'Find standard error: SE = s / √n for means, or √[p̂(1−p̂)/n] for proportions.',
                'Look up exact critical value (t* for df = n−1, or z*) matching your confidence level.',
                'Multiply critical value by SE to obtain Margin of Error (ME).',
                'Subtract and add ME to your point estimate to produce the lower and upper bounds.',
              ]}
            />

            <ReportBox
              apaString={result.apaReport}
              contextNote="Standard APA 7th Edition bracket notation including Margin of Error (ME)."
              onDownloadCsv={handleExportCsv}
              csvLabel="Export CI CSV"
            />

            <NextStepCard options={nextSteps} />
          </div>
        )}
      </div>

      <FaqAccordion items={CI_FAQS} />
    </div>
  );
}
