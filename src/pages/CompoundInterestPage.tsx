import { useState, useMemo } from 'react';
import { SeoHead } from '../components/SeoHead';
import { ToolIcon } from '../components/ToolIcon';
import { StepsExplanation } from '../components/StepsExplanation';
import { LearnVerifyBox } from '../components/LearnVerifyBox';
import { NextStepCard } from '../components/NextStepCard';
import { FaqAccordion } from '../components/FaqAccordion';
import {
  calculateCompoundInterest,
  CompoundingFrequency,
  ContributionFrequency,
  CurrencyCode,
  SUPPORTED_CURRENCIES,
  formatMoney,
} from '../lib/finance/compoundInterest';
import { downloadCsvFile } from '../lib/export/reportExport';
import { trackClarityEvent } from '../lib/analytics/clarity';
import { AlertTriangle, RotateCcw, Download } from 'lucide-react';

const COMPOUND_FAQS = [
  {
    question: 'What is the difference between Nominal APR and Effective Annual Yield (APY)?',
    answer:
      'Nominal rate is the stated annual interest percentage before intra-year compounding. APY reflects the true annualized return after compounding (for example, 8% nominal compounded monthly produces 8.300% APY).',
  },
  {
    question: 'Does changing currency perform exchange-rate conversion?',
    answer:
      'No. Selecting USD, EUR, GBP, JPY, INR, or TZS changes currency symbol and decimal formatting only so you can calculate consistently in your local currency without stale FX rates.',
  },
  {
    question: 'How does optional inflation adjustment work?',
    answer:
      'When you provide an expected annual inflation rate, StatMetric discounts each year’s ending nominal balance by (1 + inflation)^t so you can compare future account dollars against today’s real purchasing power.',
  },
];

export function CompoundInterestPage() {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [principalStr, setPrincipalStr] = useState('');
  const [rateStr, setRateStr] = useState('');
  const [yearsStr, setYearsStr] = useState('');
  const [compounding, setCompounding] = useState<CompoundingFrequency>(12);
  const [contribStr, setContribStr] = useState('0');
  const [contribFreq, setContribFreq] = useState<ContributionFrequency>(12);
  const [inflationStr, setInflationStr] = useState('0');

  const hasInputs = principalStr.trim() !== '' && rateStr.trim() !== '' && yearsStr.trim() !== '';

  const computation = useMemo(() => {
    if (!hasInputs) return { data: null, error: null };
    try {
      const res = calculateCompoundInterest({
        principal: Number(principalStr),
        annualRatePercent: Number(rateStr),
        years: Number(yearsStr),
        compoundingPerYear: compounding,
        periodicContribution: contribStr.trim() === '' ? 0 : Number(contribStr),
        contributionFrequency: contribFreq,
        annualInflationPercent: inflationStr.trim() === '' ? 0 : Number(inflationStr),
      });
      trackClarityEvent('calculation_completed');
      return { data: res, error: null };
    } catch (e: unknown) {
      return { data: null, error: e instanceof Error ? e.message : 'Invalid financial parameters.' };
    }
  }, [hasInputs, principalStr, rateStr, yearsStr, compounding, contribStr, contribFreq, inflationStr]);

  const result = computation.data;
  const inputError = computation.error;

  const loadExample = () => {
    setPrincipalStr('10000');
    setRateStr('7.5');
    setYearsStr('20');
    setCompounding(12);
    setContribStr('300');
    setContribFreq(12);
    setInflationStr('2.5');
  };

  const handleExportCsv = () => {
    if (!result) return;
    downloadCsvFile(
      'statmetric-compound-interest-schedule.csv',
      ['Year', 'Starting Balance', 'Annual Contributions', 'Interest Earned', 'Ending Balance', 'Real Balance (Today Power)'],
      result.schedule.map((r) => [
        r.year,
        r.startingBalance.toFixed(2),
        r.yearContributions.toFixed(2),
        r.yearInterest.toFixed(2),
        r.endingBalance.toFixed(2),
        r.realEndingBalance.toFixed(2),
      ])
    );
  };

  // Stacked growth bar data (sample up to 25 bars)
  const chartBars = useMemo(() => {
    if (!result) return [];
    const maxBal = Math.max(1, result.finalBalance);
    return result.schedule.map((row) => ({
      year: row.year,
      principalPct: (row.cumulativePrincipal / maxBal) * 100,
      interestPct: (row.cumulativeInterest / maxBal) * 100,
      total: row.endingBalance,
    }));
  }, [result]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <SeoHead
        title="Compound Interest Calculator — Growth, APY & Schedule"
        description="Free compound interest calculator with recurring contributions, daily/monthly/quarterly/annual compounding, effective APY, optional inflation adjustment, growth chart, and CSV schedule."
        path="/calculators/compound-interest-calculator"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Calculators', path: '/calculators' },
          { name: 'Finance', path: '/calculators/finance' },
          { name: 'Compound Interest Calculator', path: '/calculators/compound-interest-calculator' },
        ]}
        faqItems={COMPOUND_FAQS}
      />

      <nav aria-label="Breadcrumbs" className="mb-4 text-xs text-slate-500 flex items-center gap-1.5 no-print">
        <span>Finance</span>
        <span aria-hidden="true">/</span>
        <span className="text-slate-900 font-medium">Compound Interest Calculator</span>
      </nav>

      {/* Header */}
      <div className="mb-8 flex items-start gap-4">
        <ToolIcon toolId="compound-interest-calculator" size="lg" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2">
            Compound Interest Calculator
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            Model exponential investment or savings growth with recurring deposits, exact compounding schedules, effective APY yield, and optional purchasing-power inflation adjustment.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs no-print">
            <button
              type="button"
              onClick={loadExample}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Load Example ($10k + $300/mo for 20 yrs)
            </button>
            {hasInputs && (
              <button
                type="button"
                onClick={() => {
                  setPrincipalStr('');
                  setRateStr('');
                  setYearsStr('');
                  setContribStr('0');
                  setInflationStr('0');
                }}
                className="px-2.5 py-1 text-slate-500 hover:text-slate-800 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden mb-8">
        <div className="p-5 sm:p-7 border-b border-slate-200 bg-slate-50/50 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Investment Parameters
            </span>
            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="ci-currency" className="font-semibold text-slate-700">
                Display Currency (Formatting Only):
              </label>
              <select
                id="ci-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs text-slate-800"
              >
                {Object.values(SUPPORTED_CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Initial Principal
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={principalStr}
                onChange={(e) => setPrincipalStr(e.target.value)}
                placeholder="e.g. 10000"
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Annual Interest Rate (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="any"
                value={rateStr}
                onChange={(e) => setRateStr(e.target.value)}
                placeholder="e.g. 7.5"
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Time Horizon (Years)
              </label>
              <input
                type="number"
                min="1"
                max="100"
                step="1"
                value={yearsStr}
                onChange={(e) => setYearsStr(e.target.value)}
                placeholder="e.g. 20"
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Compounding Frequency
              </label>
              <select
                value={compounding}
                onChange={(e) => setCompounding(Number(e.target.value) as CompoundingFrequency)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800"
              >
                <option value={1}>Annually (1×/yr)</option>
                <option value={2}>Semiannually (2×/yr)</option>
                <option value={4}>Quarterly (4×/yr)</option>
                <option value={12}>Monthly (12×/yr)</option>
                <option value={365}>Daily (365×/yr)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Regular Contribution
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={contribStr}
                onChange={(e) => setContribStr(e.target.value)}
                placeholder="e.g. 300"
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contribution Frequency
              </label>
              <select
                value={contribFreq}
                onChange={(e) => setContribFreq(Number(e.target.value) as ContributionFrequency)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800"
              >
                <option value={12}>Monthly</option>
                <option value={4}>Quarterly</option>
                <option value={1}>Annually</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Expected Annual Inflation % <span className="font-normal text-slate-500">(Optional purchasing power discount)</span>
              </label>
              <input
                type="number"
                min="0"
                max="50"
                step="any"
                value={inflationStr}
                onChange={(e) => setInflationStr(e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>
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
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Enter principal, interest rate, and investment horizon above or load an example to view year-by-year compounding.
            </p>
          </div>
        )}

        {result && (
          <div className="p-5 sm:p-7 space-y-6">
            <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="sm:col-span-2 bg-slate-900 text-white rounded-xl p-5">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  Ending Future Value ({yearsStr} Years)
                </span>
                <div className="text-3xl font-extrabold font-mono tabular-nums text-emerald-400">
                  {formatMoney(result.finalBalance, currency)}
                </div>
                <div className="text-xs text-slate-300 mt-1 font-mono tabular-nums">
                  Effective APY: {result.effectiveAnnualYieldPercent.toFixed(3)}%
                  {Number(inflationStr) > 0 && ` · Real Power: ${formatMoney(result.realFinalBalance, currency)}`}
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col justify-center">
                <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider block mb-1">
                  Total Invested
                </span>
                <div className="text-xl font-bold text-slate-900 font-mono tabular-nums">
                  {formatMoney(result.totalInvested, currency)}
                </div>
                <span className="text-[11px] text-slate-600 mt-0.5">
                  Principal + deposits
                </span>
              </div>

              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl flex flex-col justify-center">
                <span className="text-[11px] text-emerald-800 font-semibold uppercase tracking-wider block mb-1">
                  Compound Interest Earned
                </span>
                <div className="text-xl font-bold text-emerald-950 font-mono tabular-nums">
                  {formatMoney(result.totalInterestEarned, currency)}
                </div>
                <span className="text-[11px] text-emerald-700 mt-0.5">
                  {result.finalBalance > 0
                    ? `${((result.totalInterestEarned / result.finalBalance) * 100).toFixed(1)}% of final value`
                    : '0%'}
                </span>
              </div>
            </div>

            {/* Growth Chart */}
            <div className="p-4 bg-white border border-slate-200 rounded-xl">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
                  Principal vs. Compound Interest Growth
                </span>
                <div className="flex items-center gap-4 text-[11px] text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-slate-700 inline-block" /> Total Principal
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" /> Compound Interest
                  </span>
                </div>
              </div>
              <div className="h-44 flex items-end gap-1 pt-2 border-b border-slate-200">
                {chartBars.map((b) => (
                  <div
                    key={b.year}
                    className="flex-1 h-full flex flex-col justify-end group relative"
                    title={`Year ${b.year}: ${formatMoney(b.total, currency)}`}
                  >
                    <div
                      className="w-full bg-emerald-500 rounded-t-xs transition-all"
                      style={{ height: `${b.interestPct}%` }}
                    />
                    <div
                      className="w-full bg-slate-700 transition-all"
                      style={{ height: `${b.principalPct}%` }}
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
                <span>Year 1</span>
                <span>Year {Math.ceil(result.schedule.length / 2)}</span>
                <span>Year {result.schedule.length}</span>
              </div>
            </div>

            {/* Annual Schedule Table */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 overflow-x-auto">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
                  Year-by-Year Compounding Schedule
                </span>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-xs font-medium transition-colors"
                >
                  <Download className="w-3.5 h-3.5" /> Export Schedule CSV
                </button>
              </div>
              <table className="w-full text-xs text-left border-collapse font-mono tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-sans">
                    <th className="py-2 px-2">Year</th>
                    <th className="py-2 px-2 text-right">Start Balance</th>
                    <th className="py-2 px-2 text-right">Contributions</th>
                    <th className="py-2 px-2 text-right">Interest Earned</th>
                    <th className="py-2 px-2 text-right">End Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.schedule.slice(0, 15).map((row) => (
                    <tr key={row.year} className="hover:bg-slate-50">
                      <td className="py-1.5 px-2 text-slate-700 font-semibold">{row.year}</td>
                      <td className="py-1.5 px-2 text-right">{formatMoney(row.startingBalance, currency)}</td>
                      <td className="py-1.5 px-2 text-right">{formatMoney(row.yearContributions, currency)}</td>
                      <td className="py-1.5 px-2 text-right text-emerald-700">{formatMoney(row.yearInterest, currency)}</td>
                      <td className="py-1.5 px-2 text-right font-bold text-slate-900">
                        {formatMoney(row.endingBalance, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {result.schedule.length > 15 && (
                <p className="text-[11px] text-slate-500 mt-2">
                  Showing first 15 of {result.schedule.length} years. Export CSV to inspect all years.
                </p>
              )}
            </div>

            <StepsExplanation steps={result.steps} formula={result.formula} title="Compounding Steps & Effective APY" />

            <LearnVerifyBox
              learnNotes={{
                concept:
                  'Compound interest earns returns not only on your initial principal and new deposits, but also on previously accumulated interest.',
                intuition:
                  'Notice how the green interest slice in the chart widens faster in later years—growth accelerates exponentially rather than linearly.',
                formulaBreakdown: 'APY = (1 + r/n)^n − 1. Lump sum future value A = P(1 + r/n)^(nt).',
                commonTrap:
                  'Confusing stated nominal APR with Effective Annual Yield (APY), or forgetting inflation erosion over 20–30 year horizons.',
              }}
              manualCheckSteps={[
                'Divide annual interest rate (decimal) by compounding frequency n.',
                'Raise (1 + r/n) to total compounding periods (n × t) to obtain the lump-sum multiplier.',
                'Compute Effective Annual Rate APY = (1 + r/n)^n − 1 to compare across different compounding terms.',
              ]}
            />

            <NextStepCard
              options={[
                {
                  prompt: 'Need to model fixed debt payments & payoff dates?',
                  toolName: 'Loan & Amortization Calculator',
                  path: '/calculators/loan-calculator',
                  description: 'Monthly payments, interest totals, and extra principal prepayment savings.',
                },
                {
                  prompt: 'Evaluate rate changes or percentage differences?',
                  toolName: 'Percentage Calculator',
                  path: '/calculators/percentage-calculator',
                  description: 'Percentage change, markup/discount, and reverse percentages.',
                },
                {
                  prompt: 'Plot growth functions y = P(1+r)^x visually?',
                  toolName: 'Graphing Calculator',
                  path: '/calculators/graphing-calculator',
                  description: 'Interactive SVG curve plotter for custom mathematical expressions.',
                },
              ]}
            />
          </div>
        )}
      </div>

      <FaqAccordion items={COMPOUND_FAQS} />
    </div>
  );
}
