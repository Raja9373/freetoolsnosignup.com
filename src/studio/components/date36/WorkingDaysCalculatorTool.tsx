import React, { useEffect, useMemo, useState } from 'react';
import { Briefcase, Check, Copy, FileSpreadsheet } from 'lucide-react';
import {
  addDaysUTC,
  copyTextToClipboard,
  downloadCsvFile,
  formatIsoDateUTC,
  formatReadableDateUTC,
  getWeekdayUTC,
  parseIsoDateUTC,
} from './date36Export';

const MAX_RANGE_DAYS = 3660;

export const WorkingDaysCalculatorTool: React.FC = () => {
  const [startDate, setStartDate] = useState<string>('2024-01-01');
  const [endDate, setEndDate] = useState<string>('2024-01-31');
  const [excludeWeekends, setExcludeWeekends] = useState<boolean>(true);
  const [holidaysText, setHolidaysText] = useState<string>(
    "2024-01-01, New Year's Day\n2024-01-26, Republic Day",
  );
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const s = parseIsoDateUTC(startDate);
    const e = parseIsoDateUTC(endDate);
    if (!s || !e) return { valid: false as const, error: 'Enter valid start and end dates.' };

    const from = s.getTime() <= e.getTime() ? s : e;
    const to = s.getTime() <= e.getTime() ? e : s;
    const totalDays = Math.round((to.getTime() - from.getTime()) / 86400000) + 1;

    if (totalDays > MAX_RANGE_DAYS) {
      return { valid: false as const, error: `Please keep range within ${MAX_RANGE_DAYS} days (~10 years).` };
    }

    const holidayMap = new Map<string, string>();
    holidaysText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .forEach((line) => {
        const match = line.match(/^(\d{4}-\d{2}-\d{2})(?:[\s,:-]+(.*))?$/);
        if (match && parseIsoDateUTC(match[1])) {
          holidayMap.set(match[1], (match[2] || 'Holiday').trim());
        }
      });

    let weekendDays = 0;
    let holidayDays = 0;
    const workingDates: Array<{ iso: string; readable: string; weekday: string }> = [];

    for (let i = 0; i < totalDays; i += 1) {
      const cur = addDaysUTC(from, i);
      const iso = formatIsoDateUTC(cur);
      const dow = cur.getUTCDay();
      const isWeekend = dow === 0 || dow === 6;

      if (excludeWeekends && isWeekend) {
        weekendDays += 1;
        continue;
      }
      if (holidayMap.has(iso)) {
        holidayDays += 1;
        continue;
      }
      workingDates.push({
        iso,
        readable: formatReadableDateUTC(cur),
        weekday: getWeekdayUTC(cur),
      });
    }

    return {
      valid: true as const,
      from,
      to,
      totalDays,
      weekendDays,
      holidayDays,
      workingDaysCount: workingDates.length,
      workingDates,
    };
  }, [startDate, endDate, excludeWeekends, holidaysText]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const handleCopy = async () => {
    if (!calc.valid) return;
    const lines = [
      'WORKING DAYS REPORT',
      `Range: ${formatIsoDateUTC(calc.from)} to ${formatIsoDateUTC(calc.to)} (Inclusive)`,
      `Total Calendar Days: ${calc.totalDays}`,
      `Weekends Excluded: ${calc.weekendDays}`,
      `Holidays Excluded: ${calc.holidayDays}`,
      `Working Days: ${calc.workingDaysCount}`,
      '',
      'WORKING DATES:',
      ...calc.workingDates.map((d) => `${d.iso} (${d.weekday})`),
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    if (!calc.valid) return;
    const rows: Array<Array<string | number>> = [
      ['#', 'Working Date (ISO)', 'Day of Week', 'Formatted Date'],
      ...calc.workingDates.map((d, idx) => [idx + 1, d.iso, d.weekday, d.readable]),
    ];
    downloadCsvFile('working-days-list.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Working Days Calculator</h2>
              <p className="text-xs text-slate-500">Count exact working days excluding weekends &amp; custom holidays + CSV export</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy List'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#E5C158]" />
              Download CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="wd-start" className="mb-1.5 block text-xs font-semibold text-slate-700">Start Date (Inclusive)</label>
            <input
              id="wd-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="wd-end" className="mb-1.5 block text-xs font-semibold text-slate-700">End Date (Inclusive)</label>
            <input
              id="wd-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={excludeWeekends}
              onChange={(e) => setExcludeWeekends(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-[#0A1633]"
            />
            Exclude Weekends (Saturday &amp; Sunday)
          </label>

          <div>
            <label htmlFor="wd-holidays" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Custom Holidays (one YYYY-MM-DD per line, optional label)
            </label>
            <textarea
              id="wd-holidays"
              rows={3}
              value={holidaysText}
              onChange={(e) => setHolidaysText(e.target.value)}
              placeholder="2024-01-01, New Year's Day"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-xs text-[#0A1633]"
            />
          </div>
        </div>

        {!calc.valid && (
          <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {calc.error}
          </p>
        )}

        {calc.valid && (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl bg-[#0A1633] p-4 text-white">
              <p className="text-xs text-slate-300">Working Days</p>
              <p data-testid="wd-working" className="mt-1 text-3xl font-extrabold text-[#E5C158]">
                {calc.workingDaysCount.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
              <p className="text-xs text-slate-600">Total Days</p>
              <p data-testid="wd-total" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
                {calc.totalDays.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
              <p className="text-xs text-slate-600">Weekends</p>
              <p data-testid="wd-weekends" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
                {calc.weekendDays.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
              <p className="text-xs text-slate-600">Holidays</p>
              <p data-testid="wd-holidays-count" className="mt-1 text-2xl font-extrabold text-amber-700">
                {calc.holidayDays.toLocaleString()}
              </p>
            </div>
          </div>
        )}
      </div>

      {calc.valid && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0A1633]">
              Working Dates List ({calc.workingDates.length.toLocaleString()} dates)
            </h3>
            {calc.workingDates.length > 100 && (
              <span className="text-[11px] text-slate-500">Showing first 100 rows (Download CSV for all)</span>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2 font-semibold">#</th>
                  <th className="px-3 py-2 font-semibold">Date (ISO)</th>
                  <th className="px-3 py-2 font-semibold">Day</th>
                  <th className="px-3 py-2 text-right font-semibold">Formatted</th>
                </tr>
              </thead>
              <tbody>
                {calc.workingDates.slice(0, 100).map((d, idx) => (
                  <tr key={d.iso} className="border-b border-slate-100">
                    <td className="px-3 py-2 text-slate-500">{idx + 1}</td>
                    <td className="px-3 py-2 font-mono font-bold text-[#0A1633]">{d.iso}</td>
                    <td className="px-3 py-2 text-slate-700">{d.weekday}</td>
                    <td className="px-3 py-2 text-right text-slate-600">{d.readable}</td>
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
