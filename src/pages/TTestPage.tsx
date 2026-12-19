import { useState, useMemo } from 'react';
import { SeoHead } from '../components/SeoHead';
import { ToolIcon } from '../components/ToolIcon';
import { ReportBox } from '../components/ReportBox';
import { StepsExplanation } from '../components/StepsExplanation';
import { NextStepCard, NextStepOption } from '../components/NextStepCard';
import { LearnVerifyBox } from '../components/LearnVerifyBox';
import { FaqAccordion } from '../components/FaqAccordion';
import { calculateTTest, TTestType, TTestTail, PairedObservation } from '../lib/statistics/ttest';
import { downloadCsvFile } from '../lib/export/reportExport';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

const T_TEST_FAQS = [
  {
    question: "When should I use Welch's t-test instead of Student's t-test?",
    answer:
      "Use Welch's unequal-variances t-test as your default for independent two-group comparisons. It retains Type I error control when group standard deviations or sample sizes differ, without assuming homoscedasticity.",
  },
  {
    question: 'What is the difference between an independent t-test and a paired t-test?',
    answer:
      'An independent t-test compares two separate, unrelated groups (e.g., Treatment vs. Control). A paired t-test compares repeated or matched measurements from the same subjects (e.g., Pre-test vs. Post-test), analyzing the difference score D = Before − After.',
  },
  {
    question: 'Can I compute a paired t-test using only separate group standard deviations s₁ and s₂?',
    answer:
      'No. A valid paired t-test requires either the matched raw observation pairs (so StatMetric computes D = X₁ − X₂ and its standard deviation s_D directly) or the explicit mean difference D̄ and standard deviation of differences s_D.',
  },
  {
    question: 'How does significance threshold α affect the confidence interval?',
    answer:
      'StatMetric synchronizes the two-sided confidence interval with your chosen significance threshold α using the exact inverse Student t quantile t*(df, 1 − α/2). Thus α = 0.05 produces a 95% CI, α = 0.01 produces a 99% CI, and α = 0.10 produces a 90% CI.',
  },
];

function parsePairedLines(raw: string): { pairs: PairedObservation[]; parseError: string | null } {
  const lines = raw
    .split(/[\r\n]+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const pairs: PairedObservation[] = [];
  for (let i = 0; i < lines.length; i++) {
    const parts = lines[i].split(/[\t,;\s]+/).filter(Boolean);
    if (parts.length !== 2) {
      return {
        pairs: [],
        parseError: `Line ${i + 1} ("${lines[i]}") must contain exactly two numeric values: Before, After.`,
      };
    }
    const before = Number(parts[0]);
    const after = Number(parts[1]);
    if (!Number.isFinite(before) || !Number.isFinite(after)) {
      return {
        pairs: [],
        parseError: `Line ${i + 1} contains non-numeric values.`,
      };
    }
    pairs.push({ before, after });
  }
  return { pairs, parseError: null };
}

export function TTestPage() {
  const [testType, setTestType] = useState<TTestType>('independent_welch');
  const [tail, setTail] = useState<TTestTail>('two_tailed');
  const [alpha, setAlpha] = useState<number>(0.05);

  // Independent summary inputs
  const [m1Str, setM1Str] = useState<string>('');
  const [sd1Str, setSd1Str] = useState<string>('');
  const [n1Str, setN1Str] = useState<string>('');
  const [m2Str, setM2Str] = useState<string>('');
  const [sd2Str, setSd2Str] = useState<string>('');
  const [n2Str, setN2Str] = useState<string>('');

  // Paired mode state
  const [pairedMode, setPairedMode] = useState<'raw' | 'summary'>('raw');
  const [pairedRawStr, setPairedRawStr] = useState<string>('');
  const [meanDiffStr, setMeanDiffStr] = useState<string>('');
  const [sdDiffStr, setSdDiffStr] = useState<string>('');
  const [nPairedStr, setNPairedStr] = useState<string>('');

  const parsedPaired = useMemo(() => {
    if (testType !== 'paired' || pairedMode !== 'raw' || !pairedRawStr.trim()) {
      return { pairs: [] as PairedObservation[], parseError: null };
    }
    return parsePairedLines(pairedRawStr);
  }, [testType, pairedMode, pairedRawStr]);

  const hasInputs =
    testType === 'paired'
      ? pairedMode === 'raw'
        ? pairedRawStr.trim() !== ''
        : meanDiffStr.trim() !== '' && sdDiffStr.trim() !== '' && nPairedStr.trim() !== ''
      : m1Str.trim() !== '' &&
        sd1Str.trim() !== '' &&
        n1Str.trim() !== '' &&
        m2Str.trim() !== '' &&
        sd2Str.trim() !== '' &&
        n2Str.trim() !== '';

  const computation = useMemo(() => {
    if (!hasInputs) return { data: null, error: null };

    if (testType === 'paired') {
      if (pairedMode === 'raw') {
        if (parsedPaired.parseError) return { data: null, error: parsedPaired.parseError };
        if (parsedPaired.pairs.length < 2) {
          return { data: null, error: 'Enter at least 2 matched (Before, After) pairs to compute a paired t-test.' };
        }
        try {
          const res = calculateTTest({
            type: 'paired',
            tail,
            alpha,
            pairedObservations: parsedPaired.pairs,
          });
          return { data: res, error: null };
        } catch (err: unknown) {
          return { data: null, error: err instanceof Error ? err.message : 'Invalid paired data.' };
        }
      } else {
        const meanDiff = Number(meanDiffStr);
        const sdDiff = Number(sdDiffStr);
        const nPaired = Number(nPairedStr);
        if (!Number.isFinite(meanDiff)) {
          return { data: null, error: 'Enter a valid numeric mean difference (D̄).' };
        }
        if (!Number.isFinite(sdDiff) || sdDiff <= 0) {
          return { data: null, error: 'Standard deviation of paired differences (s_D) must be strictly greater than 0.' };
        }
        if (!Number.isInteger(nPaired) || nPaired < 2) {
          return { data: null, error: 'Number of matched pairs (n) must be an integer ≥ 2.' };
        }
        try {
          const res = calculateTTest({
            type: 'paired',
            tail,
            alpha,
            meanDiff,
            sdDiff,
            nPaired,
          });
          return { data: res, error: null };
        } catch (err: unknown) {
          return { data: null, error: err instanceof Error ? err.message : 'Invalid summary paired values.' };
        }
      }
    }

    const m1 = Number(m1Str);
    const sd1 = Number(sd1Str);
    const n1 = Number(n1Str);
    const m2 = Number(m2Str);
    const sd2 = Number(sd2Str);
    const n2 = Number(n2Str);

    if (!Number.isFinite(m1) || !Number.isFinite(m2)) {
      return { data: null, error: 'Enter valid numeric mean values for both groups.' };
    }
    if (!Number.isFinite(sd1) || !Number.isFinite(sd2) || sd1 <= 0 || sd2 <= 0) {
      return { data: null, error: 'Standard deviations must be strictly greater than 0.' };
    }
    if (!Number.isFinite(n1) || !Number.isFinite(n2) || n1 < 2 || n2 < 2) {
      return { data: null, error: 'Sample sizes must each be at least 2 observations (n ≥ 2).' };
    }

    try {
      const res = calculateTTest({
        type: testType,
        tail,
        alpha,
        m1,
        sd1,
        n1,
        m2,
        sd2,
        n2,
      });
      return { data: res, error: null };
    } catch (err: unknown) {
      return { data: null, error: err instanceof Error ? err.message : 'Unable to compute t-test.' };
    }
  }, [
    hasInputs,
    testType,
    pairedMode,
    parsedPaired,
    meanDiffStr,
    sdDiffStr,
    nPairedStr,
    m1Str,
    sd1Str,
    n1Str,
    m2Str,
    sd2Str,
    n2Str,
    tail,
    alpha,
  ]);

  const result = computation.data;
  const inputError = computation.error;

  const loadExample = (ex: 'clinical' | 'education' | 'paired') => {
    setAlpha(0.05);
    setTail('two_tailed');
    if (ex === 'clinical') {
      setTestType('independent_welch');
      setM1Str('128.5');
      setSd1Str('14.2');
      setN1Str('30');
      setM2Str('136.2');
      setSd2Str('18.5');
      setN2Str('28');
    } else if (ex === 'education') {
      setTestType('independent_equal');
      setM1Str('84.0');
      setSd1Str('7.5');
      setN1Str('20');
      setM2Str('78.5');
      setSd2Str('7.2');
      setN2Str('20');
    } else {
      setTestType('paired');
      setPairedMode('raw');
      setPairedRawStr('142, 134\n156, 148\n139, 133\n164, 152\n148, 141\n151, 145\n160, 149\n136, 131');
    }
  };

  const handleClear = () => {
    setM1Str('');
    setSd1Str('');
    setN1Str('');
    setM2Str('');
    setSd2Str('');
    setN2Str('');
    setPairedRawStr('');
    setMeanDiffStr('');
    setSdDiffStr('');
    setNPairedStr('');
  };

  const handleExportCsv = () => {
    if (!result) return;
    downloadCsvFile(
      'statmetric-ttest-report.csv',
      ['Metric', 'Value'],
      [
        ['Test Variant', result.type],
        ['Test Direction', tail],
        ['Alpha Threshold', result.alpha],
        ['Mean Difference', result.meanDifference.toFixed(6)],
        ['Standard Error of Difference', result.standardErrorDiff.toFixed(6)],
        ['t-Statistic', result.tStatistic.toFixed(6)],
        ['Degrees of Freedom', result.df.toFixed(4)],
        ['Two-Sided Critical t*', result.tCriticalTwoTailed.toFixed(6)],
        ['P-Value', result.pValue.toFixed(6)],
        ['Statistically Significant', result.isSignificant ? 'Yes' : 'No'],
        [`${result.confidenceLevelPercent}% CI Lower`, result.ciLower.toFixed(6)],
        [`${result.confidenceLevelPercent}% CI Upper`, result.ciUpper.toFixed(6)],
        ["Cohen's d", result.cohensD.toFixed(4)],
        ['APA 7 Summary', result.apaReport],
      ]
    );
  };

  const nextSteps: NextStepOption[] = [
    {
      prompt: 'Need to look up exact critical values and tail probabilities?',
      toolName: 'P-Value Calculator',
      path: '/calculators/p-value',
      description: 'Calculate p-values across Z, t, Chi-Square, and F distributions with shaded tail areas.',
      isAvailable: true,
    },
    {
      prompt: 'Need an interval estimate and Margin of Error for one sample?',
      toolName: 'Confidence Interval Calculator',
      path: '/calculators/confidence-interval',
      description: 'Compute 90%, 95%, and 99% confidence intervals for means and proportions.',
      isAvailable: true,
    },
    {
      prompt: 'Comparing 3 or more independent groups?',
      toolName: 'One-Way ANOVA Calculator',
      path: '/calculators/anova',
      description: 'Run an omnibus F-test with sum of squares partition and eta-squared.',
      isAvailable: true,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <SeoHead
        title="T-Test Calculator — Independent, Welch's & Paired T-Test"
        description="Free t-test calculator for Welch unequal variance, Student pooled variance, and paired before/after tests. Computes exact critical t*, dynamic CI, Cohen's d, and APA 7 text."
        path="/calculators/t-test"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Calculators', path: '/calculators' },
          { name: 'Research', path: '/calculators/research' },
          { name: 'T-Test Calculator', path: '/calculators/t-test' },
        ]}
        faqItems={T_TEST_FAQS}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumbs" className="mb-4 text-xs text-slate-500 flex items-center gap-1.5 no-print">
        <span>Research</span>
        <span aria-hidden="true">/</span>
        <span className="text-slate-900 font-medium">T-Test Calculator</span>
      </nav>

      {/* Header */}
      <div className="mb-8 flex items-start gap-4">
        <ToolIcon toolId="t-test" size="lg" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2">
            T-Test Calculator (Independent, Welch &amp; Paired)
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            Test whether mean differences are statistically significant using Welch&apos;s t-test, Student&apos;s pooled-variance t-test, or matched Paired t-tests—with exact t* confidence intervals, Cohen&apos;s d, and APA 7th reporting.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs no-print">
            <span className="text-slate-500 font-medium">Worked examples:</span>
            <button
              type="button"
              onClick={() => loadExample('education')}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors"
            >
              Teaching Methods (Student Equal σ)
            </button>
            <button
              type="button"
              onClick={() => loadExample('clinical')}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors"
            >
              Clinical Trial (Welch Unequal σ)
            </button>
            <button
              type="button"
              onClick={() => loadExample('paired')}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors"
            >
              Pre/Post Intervention (Paired n=8)
            </button>
            {hasInputs && (
              <button
                type="button"
                onClick={handleClear}
                className="px-2.5 py-1 text-slate-500 hover:text-slate-800 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Calculator Card */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden mb-8">
        <div className="p-5 sm:p-7 border-b border-slate-200 bg-slate-50/50">
          {/* Test Type Selector */}
          <div className="mb-6">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              1. T-Test Variant
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setTestType('independent_welch')}
                className={`p-3 rounded-xl text-left border transition-all ${
                  testType === 'independent_welch'
                    ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="font-semibold text-sm">Welch&apos;s T-Test</div>
                <div
                  className={`text-xs mt-1 leading-relaxed ${
                    testType === 'independent_welch' ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  Unequal variances default for independent groups.
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTestType('independent_equal')}
                className={`p-3 rounded-xl text-left border transition-all ${
                  testType === 'independent_equal'
                    ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="font-semibold text-sm">Student&apos;s T-Test</div>
                <div
                  className={`text-xs mt-1 leading-relaxed ${
                    testType === 'independent_equal' ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  Pooled variance assuming equal σ₁ = σ₂.
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTestType('paired')}
                className={`p-3 rounded-xl text-left border transition-all ${
                  testType === 'paired'
                    ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="font-semibold text-sm">Paired T-Test</div>
                <div
                  className={`text-xs mt-1 leading-relaxed ${
                    testType === 'paired' ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  Matched Pre/Post pairs or difference scores D.
                </div>
              </button>
            </div>
          </div>

          {/* Conditional Inputs */}
          {testType === 'paired' ? (
            <div data-clarity-mask="true" className="mb-6 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Matched Pairs Input Mode
                </span>
                <div className="flex gap-1 p-1 bg-slate-100 rounded-lg text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => setPairedMode('raw')}
                    className={`px-3 py-1 rounded-md transition-colors ${
                      pairedMode === 'raw' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600'
                    }`}
                  >
                    Raw Pairs (Before, After)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPairedMode('summary')}
                    className={`px-3 py-1 rounded-md transition-colors ${
                      pairedMode === 'summary' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600'
                    }`}
                  >
                    Difference Summary (D̄, s_D, n)
                  </button>
                </div>
              </div>

              {pairedMode === 'raw' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    One matched pair per line: <span className="font-mono">Before, After</span> (difference calculated as D = Before − After)
                  </label>
                  <textarea
                    rows={6}
                    value={pairedRawStr}
                    onChange={(e) => setPairedRawStr(e.target.value)}
                    placeholder="e.g.&#10;142, 134&#10;156, 148&#10;139, 133"
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Mean Difference (D̄)
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={meanDiffStr}
                      onChange={(e) => setMeanDiffStr(e.target.value)}
                      placeholder="e.g. 6.5"
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      SD of Differences (s_D)
                    </label>
                    <input
                      type="number"
                      min="0.0001"
                      step="any"
                      value={sdDiffStr}
                      onChange={(e) => setSdDiffStr(e.target.value)}
                      placeholder="e.g. 3.2"
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Number of Pairs (n)
                    </label>
                    <input
                      type="number"
                      min="2"
                      step="1"
                      value={nPairedStr}
                      onChange={(e) => setNPairedStr(e.target.value)}
                      placeholder="e.g. 20"
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block mb-3">
                  Group 1 (Treatment / Sample A)
                </span>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Sample Mean (x̄₁)
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={m1Str}
                      onChange={(e) => setM1Str(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Standard Deviation (s₁)
                    </label>
                    <input
                      type="number"
                      min="0.0001"
                      step="any"
                      value={sd1Str}
                      onChange={(e) => setSd1Str(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Sample Size (n₁)
                    </label>
                    <input
                      type="number"
                      min="2"
                      step="1"
                      value={n1Str}
                      onChange={(e) => setN1Str(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block mb-3">
                  Group 2 (Control / Sample B)
                </span>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Sample Mean (x̄₂)
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={m2Str}
                      onChange={(e) => setM2Str(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Standard Deviation (s₂)
                    </label>
                    <input
                      type="number"
                      min="0.0001"
                      step="any"
                      value={sd2Str}
                      onChange={(e) => setSd2Str(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Sample Size (n₂)
                    </label>
                    <input
                      type="number"
                      min="2"
                      step="1"
                      value={n2Str}
                      onChange={(e) => setN2Str(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Direction & Alpha */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                2. Test Direction (Alternative Hypothesis)
              </label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-200/60 rounded-lg">
                <button
                  type="button"
                  onClick={() => setTail('two_tailed')}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
                    tail === 'two_tailed' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Two-Tailed (≠)
                </button>
                <button
                  type="button"
                  onClick={() => setTail('greater')}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
                    tail === 'greater' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Right (&gt; 0)
                </button>
                <button
                  type="button"
                  onClick={() => setTail('less')}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
                    tail === 'less' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Left (&lt; 0)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                3. Significance Threshold (α)
              </label>
              <div className="flex items-center gap-2">
                {[0.05, 0.01, 0.1].map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setAlpha(a)}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                      alpha === a
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    α = {a}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Validation Error */}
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
            <p className="text-xs text-slate-500 max-w-md mx-auto mb-3">
              Enter your group summary stats (or matched pairs for a Paired t-test) above, or choose one of the worked examples to compute the t-statistic, exact p-value, and confidence interval.
            </p>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="p-5 sm:p-7 space-y-6">
            <div data-clarity-mask="true" className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  Test Statistic &amp; P-Value
                </span>
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-mono tabular-nums tracking-tight">
                    t = {result.tStatistic.toFixed(3)}
                  </span>
                  <span className="text-lg font-mono tabular-nums text-slate-600">
                    p = {result.pValueFormatted}
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                  Mean Diff: {result.meanDifference.toFixed(3)} · SE: {result.standardErrorDiff.toFixed(3)} · df: {testType === 'independent_welch' ? result.df.toFixed(1) : Math.round(result.df)}
                </div>
              </div>

              <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-slate-200 pt-3 sm:pt-0 sm:pl-6 space-y-1">
                <div className="flex items-center sm:justify-end gap-1.5">
                  {result.isSignificant ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span className="text-sm font-bold text-emerald-700">
                        Statistically Significant
                      </span>
                    </>
                  ) : (
                    <span className="text-sm font-semibold text-slate-600">
                      Not Significant (p ≥ α)
                    </span>
                  )}
                </div>
                <div className="text-xs font-mono tabular-nums text-slate-700">
                  Cohen&apos;s d = {result.cohensD.toFixed(2)} ({result.effectSizeInterpretation})
                </div>
                <div className="text-xs font-mono tabular-nums text-slate-600">
                  {result.confidenceLevelPercent}% CI Diff: [{result.ciLower.toFixed(3)}, {result.ciUpper.toFixed(3)}] (t* = {result.tCriticalTwoTailed.toFixed(3)})
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs sm:text-sm text-slate-800 leading-relaxed">
              <strong className="font-semibold text-blue-900 block mb-1">
                Formal Scientific Interpretation:
              </strong>
              {result.interpretation}
            </div>

            <StepsExplanation
              steps={result.steps}
              formula={result.formula}
              title="Mathematical Derivation & Step-by-Step Arithmetic"
            />

            <LearnVerifyBox
              learnNotes={{
                concept:
                  'Student’s and Welch’s t-tests compare observed sample mean differences (or matched paired differences D̄) against the standard error expected under H₀.',
                intuition:
                  'Think of the t-statistic as a signal-to-noise ratio: the signal is the observed mean difference and the noise is its sampling standard error (SE).',
                formulaBreakdown:
                  testType === 'paired'
                    ? 't = D̄ / (s_D / √n), df = n − 1, and CI = D̄ ± t*(df, 1−α/2) × SE_D.'
                    : 't = (x̄₁ − x̄₂) / SE_diff, and CI = (x̄₁ − x̄₂) ± t*(df, 1−α/2) × SE_diff.',
                commonTrap:
                  testType === 'paired'
                    ? 'Never substitute separate group SDs s₁ and s₂ into a paired t-test; correlation between paired observations alters s_D.'
                    : 'Always match confidence interval width to α (e.g., α = 0.01 corresponds to a 99% CI, not 95%).',
              }}
              manualCheckSteps={result.assumptions}
            />

            <ReportBox
              apaString={result.apaReport}
              contextNote="Standard APA 7th Edition reporting format with exact degrees of freedom and synchronized confidence interval."
              onDownloadCsv={handleExportCsv}
              csvLabel="Export Summary CSV"
            />

            <NextStepCard options={nextSteps} />
          </div>
        )}
      </div>

      <FaqAccordion items={T_TEST_FAQS} />
    </div>
  );
}
