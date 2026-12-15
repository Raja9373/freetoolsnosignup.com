import React, { useEffect, useMemo, useState } from 'react';
import { CalendarPlus, Check, Copy, Download } from 'lucide-react';
import {
  addDaysUTC,
  copyTextToClipboard,
  downloadTextFile,
  formatIsoDateUTC,
  formatReadableDateUTC,
  getWeekdayUTC,
  parseIsoDateUTC,
} from './date36Export';

type Operation = 'add' | 'subtract';
type Unit = 'days' | 'weeks' | 'months' | 'years';

function addMonthsSafeUTC(date: Date, deltaMonths: number): Date {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth();
  const d = date.getUTCDate();
  const targetFirst = new Date(Date.UTC(y, m + deltaMonths, 1));
  const lastDayOfTarget = new Date(
    Date.UTC(targetFirst.getUTCFullYear(), targetFirst.getUTCMonth() + 1, 0),
  ).getUTCDate();
  return new Date(
    Date.UTC(
      targetFirst.getUTCFullYear(),
      targetFirst.getUTCMonth(),
      Math.min(d, lastDayOfTarget),
    ),
  );
}

export const AddDaysToDateTool: React.FC = () => {
  const [startDate, setStartDate] = useState<string>('2024-01-01');
  const [operation, setOperation] = useState<Operation>('add');
  const [amount, setAmount] = useState<number>(30);
  const [unit, setUnit] = useState<Unit>('days');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const start = parseIsoDateUTC(startDate);
    if (!start) return { valid: false as const };

    const safeN = Math.max(0, Math.min(100000, Math.round(Number.isFinite(amount) ? amount : 0)));
    const signed = operation === 'add' ? safeN : -safeN;

    let resultDate: Date;
    if (unit === 'days') {
      resultDate = addDaysUTC(start, signed);
    } else if (unit === 'weeks') {
      resultDate = addDaysUTC(start, signed * 7);
    } else if (unit === 'months') {
      resultDate = addMonthsSafeUTC(start, signed);
    } else {
      resultDate = addMonthsSafeUTC(start, signed * 12);
    }

    const resultIso = formatIsoDateUTC(resultDate);
    const resultReadable = formatReadableDateUTC(resultDate);
    const resultWeekday = getWeekdayUTC(resultDate);
    const deltaDays = Math.round((resultDate.getTime() - start.getTime()) / 86400000);

    // Calendar preview list for next 7 days starting from Result Date
    const next7Days = [0, 1, 2, 3, 4, 5, 6].map((offset) => {
      const dt = addDaysUTC(resultDate, offset);
      const dow = dt.getUTCDay();
      return {
        offset,
        iso: formatIsoDateUTC(dt),
        readable: formatReadableDateUTC(dt),
        weekday: getWeekdayUTC(dt),
        isWeekend: dow === 0 || dow === 6,
      };
    });

    return {
      valid: true as const,
      start,
      safeN,
      resultDate,
      resultIso,
      resultReadable,
      resultWeekday,
      deltaDays,
      next7Days,
    };
  }, [startDate, operation, amount, unit]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const buildReport = () => {
    if (!calc.valid) return 'Invalid date.';
    return [
      'ADD / SUBTRACT DATE CALCULATION',
      `Start Date: ${startDate} (${formatReadableDateUTC(calc.start)})`,
      `Operation: ${operation === 'add' ? 'Add (+)' : 'Subtract (−)'} ${calc.safeN} ${unit}`,
      `Result Date: ${calc.resultIso} (${calc.resultReadable})`,
      `Day of Week: ${calc.resultWeekday}`,
      `Exact Day Shift: ${calc.deltaDays >= 0 ? '+' : ''}${calc.deltaDays} days`,
      '',
      '7-DAY CALENDAR PREVIEW FROM RESULT DATE:',
      ...calc.next7Days.map(
        (d) => `+${d.offset}d: ${d.iso} — ${d.weekday} (${d.isWeekend ? 'Weekend' : 'Weekday'})`,
      ),
    ].join('\n');
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('add-days-date-result.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <CalendarPlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Add / Subtract Days to Date</h2>
              <p className="text-xs text-slate-500">Add or subtract Days, Weeks, Months, or Years + 7-day calendar preview</p>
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="ad-start" className="mb-1.5 block text-xs font-semibold text-slate-700">Start Date</label>
            <input
              id="ad-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="ad-op" className="mb-1.5 block text-xs font-semibold text-slate-700">Operation</label>
            <select
              id="ad-op"
              value={operation}
              onChange={(e) => setOperation(e.target.value as Operation)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0A1633]"
            >
              <option value="add">Add (+)</option>
              <option value="subtract">Subtract (−)</option>
            </select>
          </div>
          <div>
            <label htmlFor="ad-amount" className="mb-1.5 block text-xs font-semibold text-slate-700">Amount (N)</label>
            <input
              id="ad-amount"
              type="number"
              min={0}
              max={100000}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="ad-unit" className="mb-1.5 block text-xs font-semibold text-slate-700">Unit</label>
            <select
              id="ad-unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value as Unit)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0A1633]"
            >
              <option value="days">Days</option>
              <option value="weeks">Weeks</option>
              <option value="months">Months</option>
              <option value="years">Years</option>
            </select>
          </div>
        </div>

        {calc.valid && (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-[#0A1633] p-4 text-white">
              <p className="text-xs text-slate-300">Result Date</p>
              <p data-testid="ad-result-date" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
                {calc.resultIso}
              </p>
              <p className="mt-0.5 text-xs text-slate-300">{calc.resultReadable}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
              <p className="text-xs text-slate-600">Day of Week</p>
              <p data-testid="ad-weekday" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
                {calc.resultWeekday}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
              <p className="text-xs text-slate-600">Total Day Shift</p>
              <p className="mt-1 text-2xl font-extrabold text-[#16A34A]">
                {calc.deltaDays >= 0 ? `+${calc.deltaDays}` : calc.deltaDays} days
              </p>
            </div>
          </div>
        )}
      </div>

      {calc.valid && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-[#0A1633]">7-Day Calendar Preview (From Result Date)</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2 font-semibold">Offset</th>
                  <th className="px-3 py-2 font-semibold">ISO Date</th>
                  <th className="px-3 py-2 font-semibold">Day of Week</th>
                  <th className="px-3 py-2 font-semibold">Formatted</th>
                  <th className="px-3 py-2 text-right font-semibold">Type</th>
                </tr>
              </thead>
              <tbody>
                {calc.next7Days.map((d) => (
                  <tr
                    key={d.iso}
                    className={`border-b border-slate-100 ${d.offset === 0 ? 'bg-emerald-50 font-semibold' : ''}`}
                  >
                    <td className="px-3 py-2 font-mono text-slate-600">
                      {d.offset === 0 ? 'Result' : `+${d.offset}d`}
                    </td>
                    <td className="px-3 py-2 font-mono font-bold text-[#0A1633]">{d.iso}</td>
                    <td className="px-3 py-2 font-semibold text-[#0A1633]">{d.weekday}</td>
                    <td className="px-3 py-2 text-slate-600">{d.readable}</td>
                    <td className="px-3 py-2 text-right">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          d.isWeekend
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {d.isWeekend ? 'Weekend' : 'Weekday'}
                      </span>
                    </td>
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
