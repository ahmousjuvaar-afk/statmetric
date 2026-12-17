import { useState, useMemo, useEffect } from 'react';
import { SeoHead } from '../components/SeoHead';
import { ToolIcon } from '../components/ToolIcon';
import { NextStepCard } from '../components/NextStepCard';
import { StepsExplanation } from '../components/StepsExplanation';
import { LearnVerifyBox } from '../components/LearnVerifyBox';
import { FaqAccordion } from '../components/FaqAccordion';
import {
  calculateAge,
  calculateDateDifference,
  calculateTimeDuration,
  LeapYearBirthdayPolicy,
} from '../lib/datetime/dateEngine';
import { useRouter } from '../lib/router';
import { Clock, Briefcase, Gift } from 'lucide-react';

const DATE_FAQS = [
  {
    question: 'How does the Age Calculator handle February 29 leap-year birthdays?',
    answer:
      'In common (non-leap) years, StatMetric lets you explicitly choose whether a February 29 birthday is observed on March 1 (default civil standard) or February 28. Both next-birthday countdowns and completed-years age reflect your selected policy.',
  },
  {
    question: 'Why does StatMetric parse dates strictly in UTC calendar arithmetic?',
    answer:
      'Local browser timezones and Daylight Saving Time shifts can change midnight timestamps to 23-hour or 25-hour days, causing off-by-one errors. StatMetric computes exact Gregorian calendar arithmetic strictly in UTC.',
  },
  {
    question: 'How are business days counted between two dates?',
    answer:
      'StatMetric counts Monday through Friday weekdays in O(1) arithmetic using exact full weeks plus remainder boundary days, excluding Saturdays and Sundays.',
  },
  {
    question: 'How does Time Duration handle overnight shifts crossing midnight?',
    answer:
      'When the end clock time is earlier than the start clock time (e.g., 22:30 to 02:00), StatMetric automatically treats the end time as occurring the following day and outputs both HH:MM duration and decimal payroll hours.',
  },
];

export function DateCalcPage() {
  const { currentPath } = useRouter();
  const [tab, setTab] = useState<'age' | 'difference' | 'duration'>('age');

  // Age state
  const [birthDate, setBirthDate] = useState('');
  const [asOfDate, setAsOfDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [leapPolicy, setLeapPolicy] = useState<LeapYearBirthdayPolicy>('march1');

  // Difference state
  const [diffStart, setDiffStart] = useState('');
  const [diffEnd, setDiffEnd] = useState('');

  // Duration state
  const [timeStart, setTimeStart] = useState('');
  const [timeEnd, setTimeEnd] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const queryStr = currentPath.includes('?')
      ? currentPath.substring(currentPath.indexOf('?'))
      : window.location.search;
    const mode = new URLSearchParams(queryStr).get('mode');
    if (mode === 'age' || mode === 'difference' || mode === 'duration') {
      setTab(mode);
    }
  }, [currentPath]);

  const hasAgeInputs = birthDate.trim() !== '' && asOfDate.trim() !== '';
  const hasDiffInputs = diffStart.trim() !== '' && diffEnd.trim() !== '';
  const hasDurationInputs = timeStart.trim() !== '' && timeEnd.trim() !== '';

  const ageResult = useMemo(() => {
    if (!hasAgeInputs) return { data: null, error: null };
    try {
      const res = calculateAge(birthDate, asOfDate, leapPolicy);
      return { data: res, error: null };
    } catch (e: unknown) {
      return { data: null, error: e instanceof Error ? e.message : 'Invalid date calculation.' };
    }
  }, [birthDate, asOfDate, leapPolicy, hasAgeInputs]);

  const diffResult = useMemo(() => {
    if (!hasDiffInputs) return { data: null, error: null };
    try {
      const res = calculateDateDifference(diffStart, diffEnd);
      return { data: res, error: null };
    } catch (e: unknown) {
      return { data: null, error: e instanceof Error ? e.message : 'Invalid date interval.' };
    }
  }, [diffStart, diffEnd, hasDiffInputs]);

  const durationResult = useMemo(() => {
    if (!hasDurationInputs) return { data: null, error: null };
    try {
      const res = calculateTimeDuration(timeStart, timeEnd);
      return { data: res, error: null };
    } catch (e: unknown) {
      return { data: null, error: e instanceof Error ? e.message : 'Invalid time string.' };
    }
  }, [timeStart, timeEnd, hasDurationInputs]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <SeoHead
        title="Date, Age & Business Days Calculator"
        description="Free exact age, date difference, business days, and clock time duration calculator. Handles Gregorian leap years, Feb 29 birthday policies, UTC calendar precision, and midnight shifts."
        path="/calculators/date-calculator"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Calculators', path: '/calculators' },
          { name: 'Date & Time Calculator', path: '/calculators/date-calculator' },
        ]}
        faqItems={DATE_FAQS}
      />

      <nav aria-label="Breadcrumbs" className="mb-4 text-xs text-slate-500 flex items-center gap-1.5 no-print">
        <span>Date &amp; Time</span>
        <span aria-hidden="true">/</span>
        <span className="text-slate-900 font-medium">Date, Age &amp; Business Days Calculator</span>
      </nav>

      {/* Hero Header with ToolIcon */}
      <div className="mb-6 flex items-start gap-4">
        <ToolIcon toolId="date-calculator" size="lg" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Date, Age &amp; Time Calculator
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Calculate exact chronological age (years, months, weeks, days), business days excluding weekends, and 24-hour durations across midnight using timezone-safe UTC calendar math.
          </p>
        </div>
      </div>

      {/* Tab Selector */}
      <div className="flex flex-wrap gap-2 p-1 bg-slate-100 rounded-lg mb-6 w-fit">
        <button
          type="button"
          onClick={() => setTab('age')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
            tab === 'age' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Gift className="w-3.5 h-3.5 text-violet-600" />
          <span>Exact Age Calculator</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('difference')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
            tab === 'difference' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5 text-blue-600" />
          <span>Date &amp; Business Days</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('duration')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
            tab === 'duration' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-amber-600" />
          <span>Time Duration (Hours/Mins)</span>
        </button>
      </div>

      {/* Tab 1: Age Calculator */}
      {tab === 'age' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs">
            <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Calculate Age As Of</label>
                <input
                  type="date"
                  value={asOfDate}
                  onChange={(e) => setAsOfDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Feb 29 Non-Leap Policy
                </label>
                <select
                  value={leapPolicy}
                  onChange={(e) => setLeapPolicy(e.target.value as LeapYearBirthdayPolicy)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 font-medium"
                >
                  <option value="march1">Observe on March 1 (Default)</option>
                  <option value="feb28">Observe on February 28</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
              <span className="text-slate-500">Exact chronological age, total weeks, and birthday countdown</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setBirthDate('2000-02-29');
                    setAsOfDate('2025-03-01');
                  }}
                  className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                >
                  Example: Leap Day (Feb 29, 2000)
                </button>
                <button
                  type="button"
                  onClick={() => setBirthDate('')}
                  className="text-slate-500 hover:text-slate-800 transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>

            {ageResult.error ? (
              <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-md p-3 mt-4">
                {ageResult.error}
              </div>
            ) : ageResult.data ? (
              <div className="space-y-3 mt-4 pt-4 border-t border-slate-100">
                <div data-clarity-mask="true" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-violet-50/60 border border-violet-100 rounded-lg text-center">
                    <span className="text-[11px] text-violet-700 font-medium block">Exact Age</span>
                    <div className="text-2xl font-black text-violet-900 mt-0.5 font-mono tabular-nums">
                      {ageResult.data.years}
                    </div>
                    <span className="text-[10px] text-violet-600 font-medium">years completed</span>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-center">
                    <span className="text-[11px] text-slate-500 font-medium block">Months &amp; Days</span>
                    <div className="text-base font-bold text-slate-800 mt-1 font-mono tabular-nums">
                      {ageResult.data.months}m, {ageResult.data.days}d
                    </div>
                    <span className="text-[10px] text-slate-600">
                      {ageResult.data.totalWeeks.toLocaleString()} weeks total
                    </span>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-center">
                    <span className="text-[11px] text-slate-500 font-medium block">Total Days Lived</span>
                    <div className="text-base font-bold text-slate-800 mt-1 font-mono tabular-nums">
                      {ageResult.data.totalDays.toLocaleString()}
                    </div>
                    <span className="text-[10px] text-slate-600">
                      {ageResult.data.totalHours.toLocaleString()} hours
                    </span>
                  </div>
                  <div className="p-3 bg-amber-50/60 border border-amber-100 rounded-lg text-center">
                    <span className="text-[11px] text-amber-700 font-medium block">Next Birthday</span>
                    <div className="text-base font-bold text-amber-900 mt-1 font-mono tabular-nums">
                      {ageResult.data.nextBirthdayCountdownDays} days
                    </div>
                    <span className="text-[10px] text-amber-700">
                      {ageResult.data.nextBirthdayDayOfWeek} ({ageResult.data.nextBirthdayDate})
                    </span>
                  </div>
                </div>
                {ageResult.data.leapYearPolicyNote && (
                  <div className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3">
                    <strong className="text-slate-900">Leap-Day Rule Applied:</strong> {ageResult.data.leapYearPolicyNote}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-5 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-slate-500 space-y-1 mt-4">
                <p className="text-xs font-semibold text-slate-700">Chronological age will appear here</p>
                <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                  Select a birth date above to compute exact age, weeks and days lived, and next birthday date.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Date Difference & Business Days */}
      {tab === 'difference' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs">
            <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={diffStart}
                  onChange={(e) => setDiffStart(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={diffEnd}
                  onChange={(e) => setDiffEnd(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 font-medium"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
              <span className="text-slate-500">Business days (Mon–Fri) and exact Gregorian calendar span</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setDiffStart('2025-01-01');
                    setDiffEnd('2025-06-30');
                  }}
                  className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                >
                  Load Example (Jan 1 to June 30)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDiffStart('');
                    setDiffEnd('');
                  }}
                  className="text-slate-500 hover:text-slate-800 transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>

            {diffResult.error ? (
              <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-md p-3 mt-4">
                {diffResult.error}
              </div>
            ) : diffResult.data ? (
              <div data-clarity-mask="true" className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 mt-4">
                <div className="p-3 bg-blue-50/60 border border-blue-100 rounded-lg text-center">
                  <span className="text-[11px] text-blue-700 font-medium block">Total Days</span>
                  <div className="text-2xl font-black text-blue-900 mt-0.5 font-mono tabular-nums">
                    {diffResult.data.totalDays.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-blue-600">calendar days</span>
                </div>
                <div className="p-3 bg-emerald-50/60 border border-emerald-100 rounded-lg text-center">
                  <span className="text-[11px] text-emerald-700 font-medium block">Business Days</span>
                  <div className="text-2xl font-black text-emerald-900 mt-0.5 font-mono tabular-nums">
                    {diffResult.data.businessDays.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-emerald-600">Mon − Fri (no weekends)</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-center">
                  <span className="text-[11px] text-slate-500 font-medium block">Weekend Days</span>
                  <div className="text-base font-bold text-slate-800 mt-1 font-mono tabular-nums">
                    {diffResult.data.weekendDays.toLocaleString()} days
                  </div>
                  <span className="text-[10px] text-slate-600">Sat &amp; Sun</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-center">
                  <span className="text-[11px] text-slate-500 font-medium block">Calendar Breakdown</span>
                  <div className="text-sm font-bold text-slate-800 mt-1 font-mono tabular-nums">
                    {diffResult.data.calendarMonths}m, {diffResult.data.calendarDays}d
                  </div>
                  <span className="text-[10px] text-slate-600">{diffResult.data.calendarYears} years</span>
                </div>
              </div>
            ) : (
              <div className="p-5 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-slate-500 space-y-1 mt-4">
                <p className="text-xs font-semibold text-slate-700">Date difference will appear here</p>
                <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                  Select start and end dates above to calculate calendar elapsed time and working business days.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Time Duration */}
      {tab === 'duration' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs">
            <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Start Time (HH:MM)</label>
                <input
                  type="time"
                  value={timeStart}
                  onChange={(e) => setTimeStart(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 font-mono font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">End Time (HH:MM)</label>
                <input
                  type="time"
                  value={timeEnd}
                  onChange={(e) => setTimeEnd(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 font-mono font-medium"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
              <span className="text-slate-500">Duration across daytime or midnight</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setTimeStart('09:15');
                    setTimeEnd('17:45');
                  }}
                  className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                >
                  Load Example (09:15 to 17:45)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimeStart('');
                    setTimeEnd('');
                  }}
                  className="text-slate-500 hover:text-slate-800 transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>

            {durationResult.error ? (
              <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-md p-3 mt-4">
                {durationResult.error}
              </div>
            ) : durationResult.data ? (
              <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 mt-4">
                <div className="p-3 bg-amber-50/60 border border-amber-100 rounded-lg text-center">
                  <span className="text-[11px] text-amber-700 font-medium block">Total Duration</span>
                  <div className="text-2xl font-black text-amber-900 mt-0.5 font-mono tabular-nums">
                    {durationResult.data.hours}h {durationResult.data.minutes}m
                  </div>
                  <span className="text-[10px] text-amber-600">
                    {durationResult.data.crossedMidnight ? 'Crossed midnight (+1 day)' : 'Same day'}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-center">
                  <span className="text-[11px] text-slate-500 font-medium block">Decimal Hours</span>
                  <div className="text-xl font-bold text-slate-800 mt-1 font-mono tabular-nums">
                    {durationResult.data.decimalHours.toFixed(2)} hrs
                  </div>
                  <span className="text-[10px] text-slate-600">For timesheets &amp; payroll</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-center">
                  <span className="text-[11px] text-slate-500 font-medium block">Total Minutes</span>
                  <div className="text-xl font-bold text-slate-800 mt-1 font-mono tabular-nums">
                    {durationResult.data.totalMinutes} mins
                  </div>
                  <span className="text-[10px] text-slate-600">
                    ({(durationResult.data.totalMinutes * 60).toLocaleString()} secs)
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-5 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-slate-500 space-y-1 mt-4">
                <p className="text-xs font-semibold text-slate-700">Duration will appear here</p>
                <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                  Select start and end clock times above to calculate total elapsed hours, minutes, and decimal hours.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="mt-8 space-y-6">
        <StepsExplanation
          title="Calendar & Chronometry Rules"
          formula="\\Delta_{\\text{days}} = \\frac{\\text{Date.UTC}(Y_2, M_2, D_2) - \\text{Date.UTC}(Y_1, M_1, D_1)}{86{,}400{,}000}"
          steps={[
            {
              title: '1. Timezone-Invariant UTC Parsing',
              content: 'Every calendar date is validated for real Gregorian month lengths (including February 29 only in leap years) and converted strictly in UTC so Daylight Saving transitions never shift day counts.',
            },
            {
              title: '2. O(1) Business Day Arithmetic',
              content: 'Full 7-day blocks contribute exactly 5 business days each, and only the ≤ 6 remainder days are checked for Saturday/Sunday.',
            },
            {
              title: '3. Explicit Leap-Year Observance',
              content: 'For people born on February 29, non-leap year age milestones honor your chosen March 1 or February 28 policy.',
            },
          ]}
        />

        <LearnVerifyBox
          learnNotes={{
            concept:
              'Gregorian calendar age accounts for unequal month lengths (28–31 days) and leap years every 4 years (except centuries not divisible by 400).',
            intuition:
              'Total days lived uses exact 86,400-second UTC days, whereas completed years/months/days count full calendar boundaries first.',
            formulaBreakdown:
              'Age = (Year₂ − Year₁) adjusted downward if (Month₂, Day₂) precedes (Month₁, Day₁) under your selected leap-day policy.',
            commonTrap:
              'Using JavaScript local Date(str) or Date.now() arithmetic crosses Daylight Saving Time boundaries and drops or adds 1 day on multi-month intervals.',
          }}
          manualCheckSteps={[
            'Check whether birth year or target year is a leap year (divisible by 4, excluding non-400 centuries).',
            'Count full completed years up to the birth anniversary in the target year.',
            'Count completed months from the last birthday anniversary, then remaining days.',
            'For business days, multiply full weeks between start and end by 5 and add weekday remainders.',
          ]}
        />

        <NextStepCard
          options={[
            {
              prompt: 'Convert time units or intervals?',
              toolName: 'Unit Converter Suite',
              path: '/calculators/unit-converter',
              description: 'Convert seconds, minutes, hours, days, weeks, and calendar years.',
            },
            {
              prompt: 'Calculate compound savings over months or years?',
              toolName: 'Compound Interest Calculator',
              path: '/calculators/compound-interest-calculator',
              description: 'Model investment growth across compounding intervals.',
            },
            {
              prompt: 'Plan loan payoff dates and monthly schedules?',
              toolName: 'Loan & Amortization Calculator',
              path: '/calculators/loan-calculator',
              description: 'Compute monthly payments, extra-payment payoff savings, and schedules.',
            },
          ]}
        />
      </div>

      <FaqAccordion items={DATE_FAQS} />
    </div>
  );
}
