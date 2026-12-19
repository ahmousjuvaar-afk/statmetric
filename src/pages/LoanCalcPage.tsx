import { useState, useMemo } from 'react';
import { SeoHead } from '../components/SeoHead';
import { ToolIcon } from '../components/ToolIcon';
import { StepsExplanation } from '../components/StepsExplanation';
import { LearnVerifyBox } from '../components/LearnVerifyBox';
import { NextStepCard } from '../components/NextStepCard';
import { FaqAccordion } from '../components/FaqAccordion';
import { calculateLoanAmortization, PaymentFrequency } from '../lib/finance/loan';
import { CurrencyCode, SUPPORTED_CURRENCIES, formatMoney } from '../lib/finance/compoundInterest';
import { downloadCsvFile } from '../lib/export/reportExport';
import { trackClarityEvent } from '../lib/analytics/clarity';
import { AlertTriangle, RotateCcw, Download } from 'lucide-react';

const LOAN_FAQS = [
  {
    question: 'How does making extra principal payments affect a fixed-rate loan?',
    answer:
      'Every dollar applied directly to principal immediately shrinks the remaining balance used to calculate future interest. Extra monthly principal shortens the loan payoff timeline and reduces total lifetime interest paid.',
  },
  {
    question: 'Does this calculator handle 0% APR financing loans accurately?',
    answer:
      'Yes. When interest rate equals 0%, StatMetric bypasses the interest annuity denominator and divides principal cleanly by total payment periods without producing NaN or division-by-zero errors.',
  },
  {
    question: 'Why is early-loan interest much higher than later-loan interest?',
    answer:
      'Amortizing payments apply interest first against the current outstanding balance. Early in the loan when the balance is largest, interest absorbs most of the fixed payment; toward maturity, almost the entire payment retires principal.',
  },
];

export function LoanCalcPage() {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [principalStr, setPrincipalStr] = useState('');
  const [aprStr, setAprStr] = useState('');
  const [termYearsStr, setTermYearsStr] = useState('');
  const [extraPaymentStr, setExtraPaymentStr] = useState('0');
  const [frequency, setFrequency] = useState<PaymentFrequency>('monthly');

  const hasInputs = principalStr.trim() !== '' && aprStr.trim() !== '' && termYearsStr.trim() !== '';

  const computation = useMemo(() => {
    if (!hasInputs) return { data: null, error: null };
    try {
      const res = calculateLoanAmortization({
        principal: Number(principalStr),
        annualInterestRatePercent: Number(aprStr),
        termYears: Number(termYearsStr),
        extraMonthlyPayment: extraPaymentStr.trim() === '' ? 0 : Number(extraPaymentStr),
        paymentFrequency: frequency,
        currency,
      });
      trackClarityEvent('calculation_completed');
      return { data: res, error: null };
    } catch (e: unknown) {
      return { data: null, error: e instanceof Error ? e.message : 'Invalid loan parameters.' };
    }
  }, [hasInputs, principalStr, aprStr, termYearsStr, extraPaymentStr, frequency, currency]);

  const result = computation.data;
  const inputError = computation.error;

  const loadExample = () => {
    setPrincipalStr('250000');
    setAprStr('6.25');
    setTermYearsStr('30');
    setExtraPaymentStr('200');
    setFrequency('monthly');
  };

  const handleExportCsv = () => {
    if (!result) return;
    downloadCsvFile(
      'statmetric-loan-amortization.csv',
      ['Period', 'Total Payment', 'Principal Paid', 'Interest Paid', 'Extra Principal', 'Remaining Balance', 'Cumulative Interest'],
      result.schedule.map((row) => [
        row.period,
        row.payment.toFixed(2),
        row.principalPaid.toFixed(2),
        row.interestPaid.toFixed(2),
        row.extraPaid.toFixed(2),
        row.remainingBalance.toFixed(2),
        row.cumulativeInterest.toFixed(2),
      ])
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <SeoHead
        title="Loan & Amortization Calculator — Payment, Extra Principal & Schedule"
        description="Free loan and mortgage amortization calculator. Compute fixed monthly or biweekly payments, total interest, extra principal prepayment savings, and downloadable CSV schedules."
        path="/calculators/loan-calculator"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Calculators', path: '/calculators' },
          { name: 'Finance', path: '/calculators/finance' },
          { name: 'Loan & Amortization Calculator', path: '/calculators/loan-calculator' },
        ]}
        faqItems={LOAN_FAQS}
      />

      <nav aria-label="Breadcrumbs" className="mb-4 text-xs text-slate-500 flex items-center gap-1.5 no-print">
        <span>Finance</span>
        <span aria-hidden="true">/</span>
        <span className="text-slate-900 font-medium">Loan &amp; Amortization Calculator</span>
      </nav>

      {/* Header */}
      <div className="mb-8 flex items-start gap-4">
        <ToolIcon toolId="loan-calculator" size="lg" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2">
            Loan &amp; Amortization Calculator
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            Calculate scheduled monthly or biweekly loan payments, principal vs. interest split over time, and interest saved by extra principal payments—with exact 0% APR handling.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs no-print">
            <button
              type="button"
              onClick={loadExample}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Load Example ($250k @ 6.25%, +$200/mo extra)
            </button>
            {hasInputs && (
              <button
                type="button"
                onClick={() => {
                  setPrincipalStr('');
                  setAprStr('');
                  setTermYearsStr('');
                  setExtraPaymentStr('0');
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
              Loan Terms
            </span>
            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="loan-currency" className="font-semibold text-slate-700">
                Display Currency (Formatting Only):
              </label>
              <select
                id="loan-currency"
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

          <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Loan Amount (Principal)</label>
              <input
                type="number"
                min="1"
                step="any"
                value={principalStr}
                onChange={(e) => setPrincipalStr(e.target.value)}
                placeholder="e.g. 250000"
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Annual Rate (APR %)</label>
              <input
                type="number"
                min="0"
                max="100"
                step="any"
                value={aprStr}
                onChange={(e) => setAprStr(e.target.value)}
                placeholder="e.g. 6.25"
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Term (Years)</label>
              <input
                type="number"
                min="0.5"
                max="50"
                step="any"
                value={termYearsStr}
                onChange={(e) => setTermYearsStr(e.target.value)}
                placeholder="e.g. 30"
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Frequency</label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as PaymentFrequency)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800"
              >
                <option value="monthly">Monthly (12/yr)</option>
                <option value="biweekly">Biweekly (26/yr)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Extra Monthly Principal</label>
              <input
                type="number"
                min="0"
                step="any"
                value={extraPaymentStr}
                onChange={(e) => setExtraPaymentStr(e.target.value)}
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
              Enter your loan principal, APR %, and term above or load an example to generate the full amortization table.
            </p>
          </div>
        )}

        {result && (
          <div className="p-5 sm:p-7 space-y-6">
            <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="sm:col-span-2 bg-slate-900 text-white rounded-xl p-5">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  Scheduled {frequency === 'biweekly' ? 'Biweekly' : 'Monthly'} Payment
                </span>
                <div className="text-3xl font-extrabold font-mono tabular-nums text-emerald-400">
                  {formatMoney(result.scheduledPayment, currency)}
                </div>
                <div className="text-xs text-slate-300 mt-1 font-mono tabular-nums">
                  Payoff in {result.actualPeriods} periods ({(result.actualPeriods / (frequency === 'biweekly' ? 26 : 12)).toFixed(1)} yrs)
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col justify-center">
                <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider block mb-1">
                  Total Interest Paid
                </span>
                <div className="text-xl font-bold text-slate-900 font-mono tabular-nums">
                  {formatMoney(result.totalInterestActual, currency)}
                </div>
                <span className="text-[11px] text-slate-600 mt-0.5">
                  Total cost: {formatMoney(result.totalPaidActual, currency)}
                </span>
              </div>

              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl flex flex-col justify-center">
                <span className="text-[11px] text-emerald-800 font-semibold uppercase tracking-wider block mb-1">
                  Prepayment Savings
                </span>
                <div className="text-xl font-bold text-emerald-950 font-mono tabular-nums">
                  {formatMoney(result.interestSaved, currency)}
                </div>
                <span className="text-[11px] text-emerald-700 mt-0.5">
                  {result.monthsSaved > 0 ? `${result.monthsSaved} months shaved off` : 'No extra payment applied'}
                </span>
              </div>
            </div>

            {/* Principal vs Interest Bar */}
            <div className="p-4 bg-white border border-slate-200 rounded-xl">
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-2">
                <span>Lifetime Cost Breakdown</span>
                <span className="font-mono tabular-nums text-slate-600">
                  Principal {( (result.principal / Math.max(1, result.totalPaidActual)) * 100 ).toFixed(1)}% · Interest {( (result.totalInterestActual / Math.max(1, result.totalPaidActual)) * 100 ).toFixed(1)}%
                </span>
              </div>
              <div className="h-3 rounded-full overflow-hidden flex bg-slate-100">
                <div
                  className="bg-slate-800 h-full"
                  style={{ width: `${(result.principal / Math.max(1, result.totalPaidActual)) * 100}%` }}
                />
                <div
                  className="bg-amber-500 h-full"
                  style={{ width: `${(result.totalInterestActual / Math.max(1, result.totalPaidActual)) * 100}%` }}
                />
              </div>
            </div>

            {/* Amortization Table */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 overflow-x-auto">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
                  Amortization Schedule ({result.schedule.length} periods)
                </span>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-xs font-medium transition-colors"
                >
                  <Download className="w-3.5 h-3.5" /> Export Full CSV
                </button>
              </div>
              <table className="w-full text-xs text-left border-collapse font-mono tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-sans">
                    <th className="py-2 px-2">#</th>
                    <th className="py-2 px-2 text-right">Payment</th>
                    <th className="py-2 px-2 text-right">Principal</th>
                    <th className="py-2 px-2 text-right">Interest</th>
                    {Number(extraPaymentStr) > 0 && <th className="py-2 px-2 text-right">Extra</th>}
                    <th className="py-2 px-2 text-right">Remaining Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.schedule.slice(0, 18).map((row) => (
                    <tr key={row.period} className="hover:bg-slate-50">
                      <td className="py-1.5 px-2 text-slate-600">{row.period}</td>
                      <td className="py-1.5 px-2 text-right font-semibold">{formatMoney(row.payment, currency)}</td>
                      <td className="py-1.5 px-2 text-right">{formatMoney(row.principalPaid, currency)}</td>
                      <td className="py-1.5 px-2 text-right text-amber-700">{formatMoney(row.interestPaid, currency)}</td>
                      {Number(extraPaymentStr) > 0 && (
                        <td className="py-1.5 px-2 text-right text-emerald-700">{formatMoney(row.extraPaid, currency)}</td>
                      )}
                      <td className="py-1.5 px-2 text-right font-bold text-slate-900">
                        {formatMoney(row.remainingBalance, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {result.schedule.length > 18 && (
                <p className="text-[11px] text-slate-500 mt-2">
                  Showing first 18 of {result.schedule.length} periods. Export Full CSV for the complete payment schedule.
                </p>
              )}
            </div>

            <StepsExplanation steps={result.steps} formula={result.formula} title="Amortization & Payoff Derivation" />

            <LearnVerifyBox
              learnNotes={{
                concept:
                  'An amortized loan retires debt via equal periodic payments where early payments mostly cover interest and late payments mostly retire principal.',
                intuition:
                  'Adding even small extra principal early reduces the compounding base for every subsequent month, eliminating years of interest at the tail end.',
                formulaBreakdown: 'M = P · [r(1+r)^N] / [(1+r)^N − 1], where r = APR / periods per year.',
                commonTrap:
                  'Comparing interest rates across different loan terms without inspecting cumulative lifetime interest.',
              }}
              manualCheckSteps={[
                'Divide APR percentage by 100 and by periods per year (12 monthly, 26 biweekly) to get periodic rate r.',
                'Compute period 1 interest = Principal × r.',
                'Subtract period 1 interest from scheduled payment M to find principal reduction.',
                'Subtract principal reduction (+ extra payment) from principal to get the next period balance.',
              ]}
            />

            <NextStepCard
              options={[
                {
                  prompt: 'Model investment compounding on savings instead?',
                  toolName: 'Compound Interest Calculator',
                  path: '/calculators/compound-interest-calculator',
                  description: 'Compare debt payoff return against long-term compound investing.',
                },
                {
                  prompt: 'Compute exact payoff target date?',
                  toolName: 'Date & Time Calculator',
                  path: '/calculators/date-calculator',
                  description: 'Calculate date spans, business days, and chronological milestones.',
                },
                {
                  prompt: 'Check percentage difference between loan quotes?',
                  toolName: 'Percentage Calculator',
                  path: '/calculators/percentage-calculator',
                  description: 'Evaluate percentage differences and rate changes.',
                },
              ]}
            />
          </div>
        )}
      </div>

      <FaqAccordion items={LOAN_FAQS} />
    </div>
  );
}
