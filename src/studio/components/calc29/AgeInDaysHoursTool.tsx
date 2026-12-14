import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Check, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, formatNum } from './calc29Export';

interface YearDaysRow {
  year: number;
  isLeap: boolean;
  daysLived: number;
  cumulativeDays: number;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoDateUtc(iso: string): { y: number; m: number; d: number; ms: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const ms = Date.UTC(y, m - 1, d);
  const check = new Date(ms);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
    return null;
  }
  return { y, m, d, ms };
}

function daysInMonthUtc(year: number, month1Based: number): number {
  return new Date(Date.UTC(year, month1Based, 0)).getUTCDate();
}

export const AgeInDaysHoursTool: React.FC = () => {
  const [dob, setDob] = useState<string>('1995-06-15');
  const [targetDate, setTargetDate] = useState<string>(getTodayIso);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    const start = parseIsoDateUtc(dob);
    const end = parseIsoDateUtc(targetDate);
    if (!start || !end || start.ms > end.ms) {
      return null;
    }

    // Exact calendar age: years, months, days
    let years = end.y - start.y;
    let months = end.m - start.m;
    let days = end.d - start.d;

    if (days < 0) {
      months -= 1;
      const prevMonthYear = end.m === 1 ? end.y - 1 : end.y;
      const prevMonth = end.m === 1 ? 12 : end.m - 1;
      days += daysInMonthUtc(prevMonthYear, prevMonth);
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const MS_PER_DAY = 86400000;
    const totalDays = Math.round((end.ms - start.ms) / MS_PER_DAY);
    const totalWeeks = Math.floor(totalDays / 7);
    const remDays = totalDays % 7;
    const totalHours = totalDays * 24;
    const totalMinutes = totalHours * 60;
    const totalSeconds = totalMinutes * 60;
    const totalMonthsApprox = years * 12 + months;

    // Next birthday countdown from targetDate
    const makeBirthdayMs = (yr: number) => {
      const bDay = start.m === 2 && start.d === 29 && !isLeapYear(yr) ? 28 : start.d;
      return Date.UTC(yr, start.m - 1, bDay);
    };

    let nextBdayYear = end.y;
    let nextBdayMs = makeBirthdayMs(nextBdayYear);
    if (nextBdayMs <= end.ms) {
      nextBdayYear += 1;
      nextBdayMs = makeBirthdayMs(nextBdayYear);
    }
    const daysToNextBirthday = Math.round((nextBdayMs - end.ms) / MS_PER_DAY);
    const isBirthdayToday = start.m === end.m && start.d === end.d;
    const bornWeekday = WEEKDAYS[new Date(start.ms).getUTCDay()];
    const nextBdayWeekday = WEEKDAYS[new Date(nextBdayMs).getUTCDay()];
    const turningAge = nextBdayYear - start.y;

    // Days lived per calendar year
    const yearlyRows: YearDaysRow[] = [];
    let cumulative = 0;
    for (let yr = start.y; yr <= end.y; yr++) {
      const yearStart = yr === start.y ? start.ms : Date.UTC(yr, 0, 1);
      const yearEnd = yr === end.y ? end.ms : Date.UTC(yr + 1, 0, 1);
      const lived = Math.max(0, Math.round((yearEnd - yearStart) / MS_PER_DAY));
      cumulative += lived;
      yearlyRows.push({
        year: yr,
        isLeap: isLeapYear(yr),
        daysLived: lived,
        cumulativeDays: cumulative,
      });
    }

    return {
      years,
      months,
      days,
      totalDays,
      totalWeeks,
      remDays,
      totalHours,
      totalMinutes,
      totalSeconds,
      totalMonthsApprox,
      daysToNextBirthday,
      isBirthdayToday,
      bornWeekday,
      nextBdayWeekday,
      turningAge,
      yearlyRows,
    };
  }, [dob, targetDate]);

  useEffect(() => {
    setCopied(false);
  }, [dob, targetDate]);

  const buildReportText = () => {
    if (!result) return 'Invalid date range. Ensure Date of Birth is on or before the Target Date.';
    return [
      'EXACT AGE IN DAYS, HOURS & MINUTES REPORT',
      `Date of Birth: ${dob} (${result.bornWeekday})`,
      `Target Date: ${targetDate}`,
      `Exact Age: ${result.years} years, ${result.months} months, ${result.days} days`,
      `Total Months: ${formatNum(result.totalMonthsApprox)} months + ${result.days} days`,
      `Total Weeks: ${formatNum(result.totalWeeks)} weeks + ${result.remDays} days`,
      `Total Days Lived: ${formatNum(result.totalDays)} days`,
      `Total Hours Lived: ${formatNum(result.totalHours)} hours`,
      `Total Minutes Lived: ${formatNum(result.totalMinutes)} minutes`,
      `Total Seconds Lived: ${formatNum(result.totalSeconds)} seconds`,
      `Next Birthday: ${result.isBirthdayToday ? 'Today!' : `In ${result.daysToNextBirthday} days (${result.nextBdayWeekday}, turning ${result.turningAge})`}`,
    ].join('\n');
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReportText());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('exact-age-in-days-hours.txt', buildReportText());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Exact Age in Days, Hours &amp; Minutes</h2>
              <p className="text-xs text-slate-500">Leap-year accurate calendar math • Next birthday countdown &amp; year-by-year table</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!result}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100 disabled:opacity-50"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Result'}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              disabled={!result}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550] disabled:opacity-50"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download TXT
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="age-dob" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Date of Birth
            </label>
            <input
              id="age-dob"
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="age-target" className="text-xs font-semibold text-slate-700">
                Calculate Age As Of Date
              </label>
              <button
                type="button"
                onClick={() => setTargetDate(getTodayIso())}
                className="text-xs font-semibold text-[#7C3AED] hover:underline"
              >
                Reset to Today
              </button>
            </div>
            <input
              id="age-target"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
        </div>

        {!result ? (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700">
            Please ensure Date of Birth is a valid date on or before the target date.
          </div>
        ) : (
          <>
            <div className="mt-6 rounded-xl border border-[#0A1633]/15 bg-[#0A1633] p-5 text-white">
              <p className="text-xs font-medium text-slate-300">Exact Age</p>
              <p data-testid="age-exact" className="mt-1 text-2xl font-extrabold text-[#E5C158] sm:text-3xl">
                {result.years} Years, {result.months} Months, {result.days} Days
              </p>
              <p className="mt-1.5 text-xs text-slate-300">
                Born on a <strong>{result.bornWeekday}</strong> • Next Birthday:{' '}
                <strong data-testid="age-next-bday">
                  {result.isBirthdayToday
                    ? 'Happy Birthday Today!'
                    : `${result.daysToNextBirthday} days away (${result.nextBdayWeekday}, turning ${result.turningAge})`}
                </strong>
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs font-medium text-slate-600">Total Days</p>
                <p data-testid="age-days" className="mt-1 text-xl font-extrabold text-[#0A1633]">
                  {formatNum(result.totalDays)}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">Exact UTC days lived</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs font-medium text-slate-600">Total Weeks</p>
                <p className="mt-1 text-xl font-extrabold text-[#0A1633]">
                  {formatNum(result.totalWeeks)}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">+ {result.remDays} extra days</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs font-medium text-slate-600">Total Hours</p>
                <p data-testid="age-hours" className="mt-1 text-xl font-extrabold text-[#16A34A]">
                  {formatNum(result.totalHours)}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">24 hours per day</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs font-medium text-slate-600">Total Minutes</p>
                <p className="mt-1 text-xl font-extrabold text-[#7C3AED]">
                  {formatNum(result.totalMinutes)}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">{formatNum(result.totalSeconds)} sec</p>
              </div>
            </div>
          </>
        )}
      </div>

      {result && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-[#0A1633]">
            Days Lived by Calendar Year ({result.yearlyRows.length} years spanned)
          </h3>
          <div className="max-h-96 overflow-y-auto">
            <table className="w-full min-w-[440px] border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-slate-50">
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="px-3 py-2.5 font-semibold">Calendar Year</th>
                  <th className="px-3 py-2.5 font-semibold">Type</th>
                  <th className="px-3 py-2.5 font-semibold">Days Lived</th>
                  <th className="px-3 py-2.5 font-semibold">Cumulative Days</th>
                </tr>
              </thead>
              <tbody>
                {result.yearlyRows.map((row) => (
                  <tr key={row.year} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2 font-semibold text-[#0A1633]">{row.year}</td>
                    <td className="px-3 py-2 text-slate-600">
                      {row.isLeap ? 'Leap Year (366)' : 'Standard (365)'}
                    </td>
                    <td className="px-3 py-2 font-semibold text-[#16A34A]">{formatNum(row.daysLived)}</td>
                    <td className="px-3 py-2 font-medium text-slate-700">{formatNum(row.cumulativeDays)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
