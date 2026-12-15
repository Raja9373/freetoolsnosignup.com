import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Check, Copy, Download } from 'lucide-react';
import {
  addDaysUTC,
  copyTextToClipboard,
  diffCalendarYMD,
  downloadTextFile,
  formatReadableDateUTC,
  parseIsoDateUTC,
} from './date36Export';

export const DateCalculatorTool: React.FC = () => {
  const [startDate, setStartDate] = useState<string>('2024-01-01');
  const [endDate, setEndDate] = useState<string>('2024-01-31');
  const [includeEndDate, setIncludeEndDate] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const s = parseIsoDateUTC(startDate);
    const e = parseIsoDateUTC(endDate);
    if (!s || !e) return { valid: false as const };

    const reversed = s.getTime() > e.getTime();
    const from = reversed ? e : s;
    const to = reversed ? s : e;
    const adjustedTo = includeEndDate ? addDaysUTC(to, 1) : to;

    const msDiff = adjustedTo.getTime() - from.getTime();
    const totalDays = Math.round(msDiff / 86400000);
    const fullWeeks = Math.floor(totalDays / 7);
    const remDaysAfterWeeks = totalDays % 7;
    const weeksDecimal = totalDays / 7;
    const approxMonths = totalDays / 30.436875;
    const approxYears = totalDays / 365.2425;
    const totalHours = totalDays * 24;
    const totalMinutes = totalHours * 60;
    const ymd = diffCalendarYMD(from, adjustedTo);

    // Business days (Mon-Fri) across [from, adjustedTo)
    let businessDays = 0;
    let weekendDays = 0;
    for (let i = 0; i < totalDays; i += 1) {
      const dow = addDaysUTC(from, i).getUTCDay();
      if (dow === 0 || dow === 6) {
        weekendDays += 1;
      } else {
        businessDays += 1;
      }
    }

    return {
      valid: true as const,
      reversed,
      from,
      to,
      totalDays,
      fullWeeks,
      remDaysAfterWeeks,
      weeksDecimal,
      approxMonths,
      approxYears,
      totalHours,
      totalMinutes,
      ymd,
      businessDays,
      weekendDays,
    };
  }, [startDate, endDate, includeEndDate]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const buildReport = () => {
    if (!calc.valid) return 'Invalid date range.';
    return [
      'DATE DIFFERENCE REPORT',
      `Start Date: ${startDate} (${formatReadableDateUTC(calc.from)})`,
      `End Date: ${endDate} (${formatReadableDateUTC(calc.to)})`,
      `End Date Included: ${includeEndDate ? 'Yes (+1 day)' : 'No (Standard Difference)'}`,
      '',
      `Total Days: ${calc.totalDays.toLocaleString()} days`,
      `Calendar Breakdown: ${calc.ymd.years} years, ${calc.ymd.months} months, ${calc.ymd.days} days`,
      `Weeks: ${calc.fullWeeks} weeks, ${calc.remDaysAfterWeeks} days (${calc.weeksDecimal.toFixed(2)} weeks)`,
      `Approximate Months: ${calc.approxMonths.toFixed(2)} months`,
      `Approximate Years: ${calc.approxYears.toFixed(4)} years`,
      `Total Hours: ${calc.totalHours.toLocaleString()} hours`,
      `Total Minutes: ${calc.totalMinutes.toLocaleString()} minutes`,
      `Business Days (Mon–Fri): ${calc.businessDays.toLocaleString()} days (Weekends: ${calc.weekendDays.toLocaleString()})`,
    ].join('\n');
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('date-difference-report.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <CalendarDays className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Date Difference Calculator</h2>
              <p className="text-xs text-slate-500">Exact Days, Weeks, Months, Years, Hours, Minutes &amp; Mon–Fri Business Days</p>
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
            <label htmlFor="dc-start" className="mb-1.5 block text-xs font-semibold text-slate-700">Start Date</label>
            <input
              id="dc-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="dc-end" className="mb-1.5 block text-xs font-semibold text-slate-700">End Date</label>
            <input
              id="dc-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
        </div>

        <label className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={includeEndDate}
            onChange={(e) => setIncludeEndDate(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 accent-[#0A1633]"
          />
          Include end date (+1 day)
        </label>

        {calc.valid && (
          <>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl bg-[#0A1633] p-4 text-white">
                <p className="text-xs text-slate-300">Difference in Days</p>
                <p data-testid="dc-days" className="mt-1 text-3xl font-extrabold text-[#E5C158]">
                  {calc.totalDays.toLocaleString()} days
                </p>
                <p className="mt-0.5 text-[11px] text-slate-300">
                  {calc.ymd.years}y {calc.ymd.months}m {calc.ymd.days}d
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">Weeks</p>
                <p data-testid="dc-weeks" className="mt-1 text-xl font-extrabold text-[#0A1633]">
                  {calc.fullWeeks}w {calc.remDaysAfterWeeks}d
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">{calc.weeksDecimal.toFixed(2)} total weeks</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">Business Days (Mon–Fri)</p>
                <p data-testid="dc-business" className="mt-1 text-2xl font-extrabold text-[#16A34A]">
                  {calc.businessDays.toLocaleString()}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">{calc.weekendDays.toLocaleString()} weekend days</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">Months / Years</p>
                <p className="mt-1 text-xl font-extrabold text-[#0A1633]">
                  {calc.approxMonths.toFixed(2)} mo
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">{calc.approxYears.toFixed(3)} years</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Total Hours</p>
                <p data-testid="dc-hours" className="text-lg font-extrabold text-[#0A1633]">
                  {calc.totalHours.toLocaleString()} hrs
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Total Minutes</p>
                <p data-testid="dc-minutes" className="text-lg font-extrabold text-[#0A1633]">
                  {calc.totalMinutes.toLocaleString()} min
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Calendar Breakdown</p>
                <p className="text-lg font-extrabold text-[#0A1633]">
                  {calc.ymd.years} yrs · {calc.ymd.months} mos · {calc.ymd.days} days
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
