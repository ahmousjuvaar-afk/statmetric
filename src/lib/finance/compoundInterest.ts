/**
 * Compound Interest & Recurring Contributions engine.
 * Currency code controls formatting symbols only (never cross-currency FX conversion).
 */

export type CompoundingFrequency = 1 | 2 | 4 | 12 | 365;
export type ContributionFrequency = 12 | 4 | 1;
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'INR' | 'TZS';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  decimals: number;
  name: string;
}

export const SUPPORTED_CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', decimals: 2, name: 'US Dollar ($)' },
  EUR: { code: 'EUR', symbol: '€', decimals: 2, name: 'Euro (€)' },
  GBP: { code: 'GBP', symbol: '£', decimals: 2, name: 'British Pound (£)' },
  JPY: { code: 'JPY', symbol: '¥', decimals: 0, name: 'Japanese Yen (¥)' },
  INR: { code: 'INR', symbol: '₹', decimals: 2, name: 'Indian Rupee (₹)' },
  TZS: { code: 'TZS', symbol: 'TSh ', decimals: 0, name: 'Tanzanian Shilling (TSh)' },
};

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const cfg = SUPPORTED_CURRENCIES[currency];
  return `${cfg.symbol}${amount.toLocaleString('en-US', {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals,
  })}`;
}

export interface CompoundInterestInput {
  principal: number;
  annualRatePercent: number;
  years: number;
  compoundingPerYear: CompoundingFrequency;
  periodicContribution: number;
  contributionFrequency: ContributionFrequency;
  contributionTiming?: 'end' | 'beginning';
  annualInflationPercent?: number;
}

export interface CompoundYearRow {
  year: number;
  startingBalance: number;
  yearContributions: number;
  yearInterest: number;
  endingBalance: number;
  realEndingBalance: number;
  cumulativePrincipal: number;
  cumulativeInterest: number;
}

export interface CompoundInterestResult {
  finalBalance: number;
  realFinalBalance: number;
  initialPrincipal: number;
  totalPeriodicContributions: number;
  totalInvested: number;
  totalInterestEarned: number;
  effectiveAnnualYieldPercent: number;
  schedule: CompoundYearRow[];
  formula: string;
  steps: { title: string; content: string }[];
}

export function calculateCompoundInterest(input: CompoundInterestInput): CompoundInterestResult {
  const {
    principal,
    annualRatePercent,
    years,
    compoundingPerYear,
    periodicContribution,
    contributionFrequency,
    contributionTiming = 'end',
    annualInflationPercent = 0,
  } = input;

  if (!Number.isFinite(principal) || principal < 0) {
    throw new Error('Initial principal must be 0 or greater.');
  }
  if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0 || annualRatePercent > 100) {
    throw new Error('Annual interest rate must be between 0% and 100%.');
  }
  if (!Number.isFinite(years) || years < 1 || years > 100 || !Number.isInteger(years)) {
    throw new Error('Investment horizon must be a whole number between 1 and 100 years.');
  }
  if (!Number.isFinite(periodicContribution) || periodicContribution < 0) {
    throw new Error('Regular contribution must be 0 or greater.');
  }
  if (!Number.isFinite(annualInflationPercent) || annualInflationPercent < 0 || annualInflationPercent > 50) {
    throw new Error('Annual inflation adjustment must be between 0% and 50%.');
  }

  const r = annualRatePercent / 100;
  const inf = annualInflationPercent / 100;
  const effectiveAnnualRate = Math.pow(1 + r / compoundingPerYear, compoundingPerYear) - 1;

  // Simulate year-by-year with sub-year monthly/compounding granularity for exact contribution/compounding mixing
  // Determine common sub-steps per year so compounding and contribution ticks align accurately.
  const subStepsPerYear = Math.max(compoundingPerYear, contributionFrequency);
  // If compounding is daily (365) and contribution is monthly (12), simulate 365 days/year and deposit at month boundaries;
  // otherwise use exact 12 or 365 grid.
  const schedule: CompoundYearRow[] = [];
  let balance = principal;
  let cumulativeContributions = 0;
  let cumulativeInterest = 0;

  for (let y = 1; y <= years; y++) {
    const startBal = balance;
    let yearContrib = 0;
    let yearInterest = 0;

    if (compoundingPerYear === 365) {
      // Exact 365-day year simulation with exact contribution schedule
      const dailyRate = r / 365;
      const contribDays = new Set<number>();
      for (let k = 0; k < contributionFrequency; k++) {
        const dayIndex =
          contributionTiming === 'beginning'
            ? Math.round((k * 365) / contributionFrequency)
            : Math.min(364, Math.round(((k + 1) * 365) / contributionFrequency) - 1);
        contribDays.add(dayIndex);
      }

      for (let d = 0; d < 365; d++) {
        if (contributionTiming === 'beginning' && contribDays.has(d) && periodicContribution > 0) {
          balance += periodicContribution;
          yearContrib += periodicContribution;
        }
        const intToday = balance * dailyRate;
        balance += intToday;
        yearInterest += intToday;
        if (contributionTiming === 'end' && contribDays.has(d) && periodicContribution > 0) {
          balance += periodicContribution;
          yearContrib += periodicContribution;
        }
      }
    } else {
      // Month-aligned (12 months/year; compounding happens at exact period intervals)
      const ticksPerYear = Math.max(12, subStepsPerYear);
      // Effective rate per tick using continuous equivalence within compounding period
      // Exact nominal compound formula when contributions align with months
      const effMonthlyRate = Math.pow(1 + r / compoundingPerYear, compoundingPerYear / ticksPerYear) - 1;
      const ticksBetweenContribs = Math.round(ticksPerYear / contributionFrequency);

      for (let t = 0; t < ticksPerYear; t++) {
        const isContribTick =
          contributionTiming === 'beginning'
            ? t % ticksBetweenContribs === 0
            : (t + 1) % ticksBetweenContribs === 0;

        if (contributionTiming === 'beginning' && isContribTick && periodicContribution > 0) {
          balance += periodicContribution;
          yearContrib += periodicContribution;
        }
        const intTick = balance * effMonthlyRate;
        balance += intTick;
        yearInterest += intTick;
        if (contributionTiming === 'end' && isContribTick && periodicContribution > 0) {
          balance += periodicContribution;
          yearContrib += periodicContribution;
        }
      }
    }

    cumulativeContributions += yearContrib;
    cumulativeInterest += yearInterest;
    const realBalance = inf > 0 ? balance / Math.pow(1 + inf, y) : balance;

    schedule.push({
      year: y,
      startingBalance: startBal,
      yearContributions: yearContrib,
      yearInterest,
      endingBalance: balance,
      realEndingBalance: realBalance,
      cumulativePrincipal: principal + cumulativeContributions,
      cumulativeInterest,
    });
  }

  const totalInvested = principal + cumulativeContributions;
  const realFinalBalance = schedule[schedule.length - 1]?.realEndingBalance ?? balance;

  const steps = [
    {
      title: 'Effective Annual Yield (APY)',
      content: `With nominal rate ${(annualRatePercent).toFixed(2)}% compounded ${compoundingPerYear}× per year, effective annual rate APY = (1 + ${r.toFixed(4)}/${compoundingPerYear})^${compoundingPerYear} − 1 = ${(effectiveAnnualRate * 100).toFixed(3)}%.`,
    },
    {
      title: 'Total Principal vs. Compounding Growth',
      content: `Over ${years} years, you contribute ${totalInvested.toLocaleString('en-US', { maximumFractionDigits: 2 })} total (${principal.toLocaleString('en-US', { maximumFractionDigits: 2 })} initial + ${cumulativeContributions.toLocaleString('en-US', { maximumFractionDigits: 2 })} recurring) and earn ${cumulativeInterest.toLocaleString('en-US', { maximumFractionDigits: 2 })} in compound interest.`,
    },
  ];

  if (annualInflationPercent > 0) {
    steps.push({
      title: 'Inflation-Adjusted Purchasing Power',
      content: `Discounted at ${annualInflationPercent.toFixed(2)}%/yr inflation over ${years} years, the ending balance has real purchasing power of ${realFinalBalance.toLocaleString('en-US', { maximumFractionDigits: 2 })} in today's terms.`,
    });
  }

  return {
    finalBalance: balance,
    realFinalBalance,
    initialPrincipal: principal,
    totalPeriodicContributions: cumulativeContributions,
    totalInvested,
    totalInterestEarned: cumulativeInterest,
    effectiveAnnualYieldPercent: effectiveAnnualRate * 100,
    schedule,
    formula: 'A = P\\left(1 + \\frac{r}{n}\\right)^{nt} + PMT \\cdot \\sum \\text{compounded periods}',
    steps,
  };
}
