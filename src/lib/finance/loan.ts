/**
 * Loan & Amortization Schedule Engine.
 * Supports fixed-rate mortgages, auto, personal, and student loans with exact 0% APR support
 * and optional extra monthly principal payments.
 */

import { CurrencyCode } from './compoundInterest';

export type PaymentFrequency = 'monthly' | 'biweekly';

export interface LoanInput {
  principal: number;
  annualInterestRatePercent: number;
  termYears: number;
  extraMonthlyPayment?: number;
  paymentFrequency?: PaymentFrequency;
  currency?: CurrencyCode;
}

export interface AmortizationRow {
  period: number;
  payment: number;
  principalPaid: number;
  interestPaid: number;
  extraPaid: number;
  remainingBalance: number;
  cumulativeInterest: number;
}

export interface LoanResult {
  scheduledPayment: number;
  totalPeriodsBaseline: number;
  actualPeriods: number;
  monthsSaved: number;
  totalPaidBaseline: number;
  totalInterestBaseline: number;
  totalPaidActual: number;
  totalInterestActual: number;
  interestSaved: number;
  principal: number;
  annualInterestRatePercent: number;
  schedule: AmortizationRow[];
  formula: string;
  steps: { title: string; content: string }[];
}

export function calculateLoanAmortization(input: LoanInput): LoanResult {
  const {
    principal,
    annualInterestRatePercent,
    termYears,
    extraMonthlyPayment = 0,
    paymentFrequency = 'monthly',
  } = input;

  if (!Number.isFinite(principal) || principal <= 0) {
    throw new Error('Loan principal must be strictly greater than 0.');
  }
  if (!Number.isFinite(annualInterestRatePercent) || annualInterestRatePercent < 0 || annualInterestRatePercent > 100) {
    throw new Error('Annual interest rate (APR) must be between 0% and 100%.');
  }
  if (!Number.isFinite(termYears) || termYears <= 0 || termYears > 50) {
    throw new Error('Loan term must be greater than 0 and up to 50 years.');
  }
  if (!Number.isFinite(extraMonthlyPayment) || extraMonthlyPayment < 0) {
    throw new Error('Extra payment per period must be 0 or greater.');
  }

  const periodsPerYear = paymentFrequency === 'biweekly' ? 26 : 12;
  const totalPeriodsBaseline = Math.max(1, Math.round(termYears * periodsPerYear));
  const periodicRate = annualInterestRatePercent / 100 / periodsPerYear;
  const extraPerPeriod =
    paymentFrequency === 'biweekly' ? (extraMonthlyPayment * 12) / 26 : extraMonthlyPayment;

  // Compute baseline scheduled payment (exact 0% handling)
  const scheduledPayment =
    periodicRate === 0
      ? principal / totalPeriodsBaseline
      : (() => {
          const growthMinusOne = Math.expm1(totalPeriodsBaseline * Math.log1p(periodicRate));
          return (principal * periodicRate * (1 + growthMinusOne)) / growthMinusOne;
        })();

  const totalPaidBaseline = scheduledPayment * totalPeriodsBaseline;
  const totalInterestBaseline = Math.max(0, totalPaidBaseline - principal);

  // Build actual amortization schedule with optional extra payments
  const schedule: AmortizationRow[] = [];
  let balance = principal;
  let cumulativeInterest = 0;
  let totalPaidActual = 0;
  let period = 0;

  while (balance > 1e-6 && period < totalPeriodsBaseline * 2 + 12) {
    period++;
    const interestPaid = balance * periodicRate;
    const basePrincipal = Math.min(balance, scheduledPayment - interestPaid);
    const remainingAfterBase = balance - basePrincipal;
    const actualExtra = Math.min(remainingAfterBase, extraPerPeriod);
    const principalPaid = basePrincipal + actualExtra;
    const actualPayment = principalPaid + interestPaid;

    balance = Math.max(0, balance - principalPaid);
    cumulativeInterest += interestPaid;
    totalPaidActual += actualPayment;

    schedule.push({
      period,
      payment: actualPayment,
      principalPaid: basePrincipal,
      interestPaid,
      extraPaid: actualExtra,
      remainingBalance: balance,
      cumulativeInterest,
    });

    if (balance <= 1e-6) break;
  }

  const actualPeriods = schedule.length;
  const periodsSaved = Math.max(0, totalPeriodsBaseline - actualPeriods);
  const monthsSaved =
    paymentFrequency === 'biweekly' ? Math.round((periodsSaved * 12) / 26) : periodsSaved;
  const interestSaved = Math.max(0, totalInterestBaseline - cumulativeInterest);

  const formula =
    periodicRate === 0
      ? 'M = P / N   (r = 0%)'
      : 'M = P · [r(1 + r)ᴺ] / [(1 + r)ᴺ − 1]';

  const steps = [
    {
      title: 'Step 1: Determine Periodic Rate & Payment Count',
      content: `Term = ${termYears} yrs (${totalPeriodsBaseline} ${paymentFrequency} periods). Periodic interest rate r = ${(annualInterestRatePercent).toFixed(2)}% / ${periodsPerYear} = ${(periodicRate * 100).toFixed(4)}%.`,
    },
    {
      title: 'Step 2: Calculate Baseline Fixed Payment',
      content: `Scheduled ${paymentFrequency} payment = ${scheduledPayment.toFixed(2)}. Over the baseline term, total interest equals ${totalInterestBaseline.toFixed(2)}.`,
    },
    ...(extraPerPeriod > 0
      ? [
          {
            title: 'Step 3: Extra Principal Prepayment Impact',
            content: `Adding ${extraPerPeriod.toFixed(2)} extra per period pays the loan off in ${actualPeriods} periods instead of ${totalPeriodsBaseline}, saving ${interestSaved.toFixed(2)} in total interest.`,
          },
        ]
      : []),
  ];

  return {
    scheduledPayment,
    totalPeriodsBaseline,
    actualPeriods,
    monthsSaved,
    totalPaidBaseline,
    totalInterestBaseline,
    totalPaidActual,
    totalInterestActual: cumulativeInterest,
    interestSaved,
    principal,
    annualInterestRatePercent,
    schedule,
    formula,
    steps,
  };
}
