/**
 * Date & Time calculation engine.
 * Computes chronological ages, exact UTC day intervals, working/business days (O(1) arithmetic),
 * and 24-hour clock durations across midnight without DST off-by-one drift.
 */

const MS_PER_DAY = 86_400_000;

export type LeapYearBirthdayPolicy = 'march1' | 'feb28';

export interface UtcDateParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  utcMs: number;
  dayOfWeek: number; // 0 (Sun) - 6 (Sat)
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonthUtc(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function parseStrictUtcDate(dateStr: string): UtcDateParts {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) {
    throw new Error('Please enter valid calendar dates in YYYY-MM-DD format.');
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    throw new Error(`Invalid calendar date: ${dateStr}.`);
  }

  const utcMs = Date.UTC(year, month - 1, day);
  const dt = new Date(utcMs);

  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    throw new Error(`Calendar date ${dateStr} does not exist (check month length or leap year).`);
  }

  return {
    year,
    month,
    day,
    utcMs,
    dayOfWeek: dt.getUTCDay(),
  };
}

function resolveBirthdayInYear(
  birthMonth: number,
  birthDay: number,
  targetYear: number,
  policy: LeapYearBirthdayPolicy
): UtcDateParts {
  if (birthMonth === 2 && birthDay === 29 && !isLeapYear(targetYear)) {
    const iso = policy === 'feb28' ? `${String(targetYear).padStart(4, '0')}-02-28` : `${String(targetYear).padStart(4, '0')}-03-01`;
    return parseStrictUtcDate(iso);
  }
  const iso = `${String(targetYear).padStart(4, '0')}-${String(birthMonth).padStart(2, '0')}-${String(birthDay).padStart(2, '0')}`;
  return parseStrictUtcDate(iso);
}

export interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  totalHours: number;
  nextBirthdayDate: string;
  nextBirthdayCountdownDays: number;
  nextBirthdayDayOfWeek: string;
  isLeapDayBirth: boolean;
  leapYearPolicyApplied: LeapYearBirthdayPolicy;
  leapYearPolicyNote: string;
}

export function calculateAge(
  birthDateStr: string,
  asOfDateStr?: string,
  leapYearPolicy: LeapYearBirthdayPolicy = 'march1'
): AgeResult {
  const birth = parseStrictUtcDate(birthDateStr);
  const now = new Date();
  const todayIso = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-${String(now.getUTCDate()).padStart(2, '0')}`;
  const asOf = parseStrictUtcDate(asOfDateStr ? asOfDateStr : todayIso);

  if (birth.utcMs > asOf.utcMs) {
    throw new Error('Date of birth cannot be after the target calculation date.');
  }

  const isLeapDayBirth = birth.month === 2 && birth.day === 29;
  const effectiveBirthDay =
    isLeapDayBirth && !isLeapYear(asOf.year) && leapYearPolicy === 'feb28' ? 28 : birth.day;

  let years = asOf.year - birth.year;
  let months = asOf.month - birth.month;
  let days = asOf.day - effectiveBirthDay;

  if (days < 0) {
    months--;
    const prevMonthYear = asOf.month === 1 ? asOf.year - 1 : asOf.year;
    const prevMonthNum = asOf.month === 1 ? 12 : asOf.month - 1;
    days += daysInMonthUtc(prevMonthYear, prevMonthNum);
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  const totalDays = Math.round((asOf.utcMs - birth.utcMs) / MS_PER_DAY);
  const totalWeeks = Math.floor(totalDays / 7);
  const totalHours = totalDays * 24;

  // Next birthday using explicit leap-year policy
  let nextBirthday = resolveBirthdayInYear(birth.month, birth.day, asOf.year, leapYearPolicy);
  if (nextBirthday.utcMs < asOf.utcMs) {
    nextBirthday = resolveBirthdayInYear(birth.month, birth.day, asOf.year + 1, leapYearPolicy);
  }

  const nextBdayDiff = Math.round((nextBirthday.utcMs - asOf.utcMs) / MS_PER_DAY);
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const nextBirthdayDayOfWeek = dayNames[nextBirthday.dayOfWeek];
  const nextBirthdayDate = `${String(nextBirthday.year).padStart(4, '0')}-${String(nextBirthday.month).padStart(2, '0')}-${String(nextBirthday.day).padStart(2, '0')}`;

  const leapYearPolicyNote = isLeapDayBirth
    ? leapYearPolicy === 'feb28'
      ? 'Feb 29 birthdays are observed on Feb 28 in non-leap years.'
      : 'Feb 29 birthdays are observed on Mar 1 in non-leap years.'
    : 'Standard Gregorian calendar birthday schedule.';

  return {
    years,
    months,
    days,
    totalDays,
    totalWeeks,
    totalHours,
    nextBirthdayDate,
    nextBirthdayCountdownDays: nextBdayDiff,
    nextBirthdayDayOfWeek,
    isLeapDayBirth,
    leapYearPolicyApplied: leapYearPolicy,
    leapYearPolicyNote,
  };
}

export interface DateDifferenceResult {
  totalDays: number;
  businessDays: number;
  weekendDays: number;
  calendarYears: number;
  calendarMonths: number;
  calendarDays: number;
  isReversed: boolean;
}

export function calculateDateDifference(startDateStr: string, endDateStr: string): DateDifferenceResult {
  const start = parseStrictUtcDate(startDateStr);
  const end = parseStrictUtcDate(endDateStr);

  const isReversed = end.utcMs < start.utcMs;
  const d1 = isReversed ? end : start;
  const d2 = isReversed ? start : end;

  const totalDays = Math.round((d2.utcMs - d1.utcMs) / MS_PER_DAY);

  // O(1) business-day & weekend-day calculation across arbitrary multi-century ranges
  // Counts days strictly after d1 through d2 inclusive: (d1, d2]
  const fullWeeks = Math.floor(totalDays / 7);
  const remainingDays = totalDays % 7;

  let businessDays = fullWeeks * 5;
  let weekendDays = fullWeeks * 2;

  for (let i = 1; i <= remainingDays; i++) {
    const dow = (d1.dayOfWeek + i) % 7;
    if (dow === 0 || dow === 6) {
      weekendDays++;
    } else {
      businessDays++;
    }
  }

  // Exact Gregorian calendar breakdown
  let years = d2.year - d1.year;
  let months = d2.month - d1.month;
  let days = d2.day - d1.day;

  if (days < 0) {
    months--;
    const prevMonthYear = d2.month === 1 ? d2.year - 1 : d2.year;
    const prevMonthNum = d2.month === 1 ? 12 : d2.month - 1;
    days += daysInMonthUtc(prevMonthYear, prevMonthNum);
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  return {
    totalDays,
    businessDays,
    weekendDays,
    calendarYears: years,
    calendarMonths: months,
    calendarDays: days,
    isReversed,
  };
}

export interface TimeDurationResult {
  hours: number;
  minutes: number;
  totalMinutes: number;
  decimalHours: number;
  crossedMidnight: boolean;
}

export function calculateTimeDuration(startTime: string, endTime: string): TimeDurationResult {
  const mStart = /^(\d{1,2}):(\d{2})$/.exec(startTime.trim());
  const mEnd = /^(\d{1,2}):(\d{2})$/.exec(endTime.trim());
  if (!mStart || !mEnd) {
    throw new Error('Please provide valid 24-hour time strings (HH:MM).');
  }
  const h1 = Number(mStart[1]);
  const m1 = Number(mStart[2]);
  const h2 = Number(mEnd[1]);
  const m2 = Number(mEnd[2]);

  if (h1 > 23 || m1 > 59 || h2 > 23 || m2 > 59) {
    throw new Error('Hours must be 00–23 and minutes must be 00–59.');
  }

  const startMins = h1 * 60 + m1;
  let endMins = h2 * 60 + m2;
  let crossedMidnight = false;

  if (endMins < startMins) {
    endMins += 24 * 60;
    crossedMidnight = true;
  }

  const diff = endMins - startMins;
  const hours = Math.floor(diff / 60);
  const minutes = diff % 60;
  const decimalHours = diff / 60;

  return {
    hours,
    minutes,
    totalMinutes: diff,
    decimalHours,
    crossedMidnight,
  };
}
