import React, { useEffect, useMemo, useState } from 'react';
import { CalendarRange, Check, Copy, Download } from 'lucide-react';
import {
  copyTextToClipboard,
  diffCalendarYMD,
  downloadTextFile,
  formatReadableDateUTC,
  parseIsoDateUTC,
} from './date36Export';

export const DateDifferenceWeeksTool: React.FC = () => {
  const [startDate, setStartDate] = useState<string>('2024-01-01');
  const [endDate, setEndDate] = useState<string>('2024-03-31');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const s = parseIsoDateUTC(startDate);
    const e = parseIsoDateUTC(endDate);
    if (!s || !e) return { valid: false as const };

    const from = s.getTime() <= e.getTime() ? s : e;
    const to = s.getTime() <= e.getTime() ? e : s;
    const totalDays = Math.round((to.getTime() - from.getTime()) / 86400000);
    const fullWeeks = Math.floor(totalDays / 7);
    const remainingDays = totalDays % 7;
    const totalWeeksDecimal = totalDays / 7;
    const ymd = diffCalendarYMD(from, to);
    const calendarTotalMonths = ymd.years * 12 + ymd.months;
    const approxMonthsDecimal = totalDays / 30.436875;
    const totalHours = totalDays * 24;

    return {
      valid: true as const,
      from,
      to,
      totalDays,
      fullWeeks,
      remainingDays,
      totalWeeksDecimal,
      ymd,
      calendarTotalMonths,
      approxMonthsDecimal,
      totalHours,
    };
  }, [startDate, endDate]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const buildReport = () => {
    if (!calc.valid) return 'Invalid dates.';
    return [
      'DATE DIFFERENCE IN WEEKS REPORT',
      `Start Date: ${startDate} (${formatReadableDateUTC(calc.from)})`,
      `End Date: ${endDate} (${formatReadableDateUTC(calc.to)})`,
      `Weeks + Remaining Days: ${calc.fullWeeks} weeks, ${calc.remainingDays} days`,
      `Total Weeks (Decimal): ${calc.totalWeeksDecimal.toFixed(2)} weeks`,
      `Months: ${calc.calendarTotalMonths} months, ${calc.ymd.days} days (~${calc.approxMonthsDecimal.toFixed(2)} decimal months)`,
      `Total Days: ${calc.totalDays.toLocaleString()} days (${calc.totalHours.toLocaleString()} hours)`,
    ].join('\n');
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('date-difference-weeks.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <CalendarRange className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Date Difference in Weeks Calculator</h2>
              <p className="text-xs text-slate-500">Exact Weeks + Remaining Days, Total Decimal Weeks &amp; Months between any two dates</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Result'}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .TXT
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="dw-start" className="mb-1.5 block text-xs font-semibold text-slate-700">Start Date</label>
            <input
              id="dw-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="dw-end" className="mb-1.5 block text-xs font-semibold text-slate-700">End Date</label>
            <input
              id="dw-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
        </div>

        {calc.valid && (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-[#0A1633] p-4 text-white">
              <p className="text-xs text-slate-300">Weeks + Remaining Days</p>
              <p data-testid="dw-weeks-rem" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
                {calc.fullWeeks}w {calc.remainingDays}d
              </p>
              <p className="mt-0.5 text-[11px] text-slate-300">
                {calc.fullWeeks} weeks, {calc.remainingDays} days
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
              <p className="text-xs text-slate-600">Total Weeks (Decimal)</p>
              <p data-testid="dw-weeks-dec" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
                {calc.totalWeeksDecimal.toFixed(2)} wks
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">Exact days ÷ 7</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
              <p className="text-xs text-slate-600">Months</p>
              <p data-testid="dw-months" className="mt-1 text-2xl font-extrabold text-[#16A34A]">
                {calc.approxMonthsDecimal.toFixed(2)} mo
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Calendar: {calc.calendarTotalMonths}m {calc.ymd.days}d
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
              <p className="text-xs text-slate-600">Total Days</p>
              <p className="mt-1 text-2xl font-extrabold text-[#0A1633]">
                {calc.totalDays.toLocaleString()} d
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">{calc.totalHours.toLocaleString()} hours</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
