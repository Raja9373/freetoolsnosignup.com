import React, { useMemo, useState } from 'react';
import { Calendar, Check, Copy } from 'lucide-react';
import {
  addOrSubtractDate,
  calculateDateDifference,
} from '../../engines/converter10Engine';

function getTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export const DateCalculatorTool: React.FC = () => {
  const [mode, setMode] = useState<'diff' | 'add'>('diff');

  // Mode 1: Days between two dates
  const [startDate, setStartDate] = useState<string>('2026-01-01');
  const [endDate, setEndDate] = useState<string>('2026-12-31');
  const [includeEndDate, setIncludeEndDate] = useState<boolean>(false);

  // Mode 2: Add / Subtract duration
  const [baseDate, setBaseDate] = useState<string>(() => getTodayIso());
  const [operation, setOperation] = useState<'add' | 'subtract'>('add');
  const [addYears, setAddYears] = useState<number>(0);
  const [addMonths, setAddMonths] = useState<number>(0);
  const [addWeeks, setAddWeeks] = useState<number>(0);
  const [addDays, setAddDays] = useState<number>(90);
  const [copied, setCopied] = useState(false);

  const diffResult = useMemo(
    () => calculateDateDifference(startDate, endDate, includeEndDate),
    [startDate, endDate, includeEndDate],
  );

  const addResult = useMemo(
    () => addOrSubtractDate(baseDate, operation, addYears, addMonths, addWeeks, addDays),
    [baseDate, operation, addYears, addMonths, addWeeks, addDays],
  );

  const handleCopy = async () => {
    const text =
      mode === 'diff' && diffResult
        ? `${diffResult.totalDays.toLocaleString('en-US')} days (${diffResult.years} years, ${diffResult.months} months, ${diffResult.days} days) between ${startDate} and ${endDate}`
        : mode === 'add' && addResult
          ? `${addResult.formatted} (${addResult.weekday})`
          : '';
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-7 space-y-6">
      {/* Mode Switch Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Date calculation mode"
          className="inline-flex p-1 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'diff'}
            onClick={() => setMode('diff')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'diff' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/75 hover:text-[#0A1633]'
            }`}
          >
            Days Between 2 Dates
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'add'}
            onClick={() => setMode('add')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'add' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/75 hover:text-[#0A1633]'
            }`}
          >
            Add / Subtract Duration
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7C3AED] hover:text-[#6D28D9] cursor-pointer whitespace-nowrap shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy Result'}</span>
        </button>
      </div>

      {mode === 'diff' ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="date-start" className="block text-xs font-semibold text-[#0A1633]/70">
                Start Date
              </label>
              <input
                id="date-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm font-mono font-semibold text-[#0A1633] focus:outline-none focus:border-[#7C3AED] focus:bg-white"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="date-end" className="block text-xs font-semibold text-[#0A1633]/70">
                End Date
              </label>
              <input
                id="date-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm font-mono font-semibold text-[#0A1633] focus:outline-none focus:border-[#7C3AED] focus:bg-white"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0A1633]/80 cursor-pointer">
            <input
              type="checkbox"
              checked={includeEndDate}
              onChange={(e) => setIncludeEndDate(e.target.checked)}
              className="rounded border-[#0A1633]/25 text-[#7C3AED] focus:ring-[#7C3AED]"
            />
            <span>Include end date in count (+1 day)</span>
          </label>

          {diffResult && (
            <>
              <div className="rounded-xl bg-[#0A1633] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-[#C9A227]">Total Duration</div>
                  <div
                    data-testid="date-diff-days"
                    className="mt-1 text-3xl sm:text-4xl font-mono font-bold tabular-nums"
                  >
                    {diffResult.totalDays.toLocaleString('en-US')}{' '}
                    <span className="text-lg font-sans font-semibold text-white/80">
                      {diffResult.totalDays === 1 ? 'day' : 'days'}
                    </span>
                  </div>
                </div>
                <div className="sm:text-right">
                  <div className="text-xs text-white/65">Exact Calendar Span</div>
                  <div className="mt-1 text-base sm:text-lg font-semibold text-white tabular-nums">
                    {diffResult.years} yr · {diffResult.months} mo · {diffResult.days} d
                  </div>
                  <div className="text-xs text-white/70 mt-0.5 tabular-nums">
                    {diffResult.weeks.toLocaleString('en-US')} weeks &amp; {diffResult.remainingDaysAfterWeeks} days
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl border border-[#0A1633]/10 bg-[#FAF8F3]">
                  <div className="text-xs font-semibold text-[#0A1633]/60">Business Days</div>
                  <div className="mt-1 text-lg font-mono font-bold tabular-nums text-[#0A1633]">
                    {diffResult.businessDays.toLocaleString('en-US')}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border border-[#0A1633]/10 bg-[#FAF8F3]">
                  <div className="text-xs font-semibold text-[#0A1633]/60">Weekend Days</div>
                  <div className="mt-1 text-lg font-mono font-bold tabular-nums text-[#0A1633]">
                    {diffResult.weekendDays.toLocaleString('en-US')}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border border-[#0A1633]/10 bg-[#FAF8F3]">
                  <div className="text-xs font-semibold text-[#0A1633]/60">Total Hours</div>
                  <div className="mt-1 text-lg font-mono font-bold tabular-nums text-[#0A1633]">
                    {diffResult.totalHours.toLocaleString('en-US')}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border border-[#0A1633]/10 bg-[#FAF8F3]">
                  <div className="text-xs font-semibold text-[#0A1633]/60">Total Minutes</div>
                  <div className="mt-1 text-lg font-mono font-bold tabular-nums text-[#0A1633]">
                    {diffResult.totalMinutes.toLocaleString('en-US')}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="date-base" className="block text-xs font-semibold text-[#0A1633]/70">
                Starting Date
              </label>
              <input
                id="date-base"
                type="date"
                value={baseDate}
                onChange={(e) => setBaseDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm font-mono font-semibold text-[#0A1633] focus:outline-none focus:border-[#7C3AED] focus:bg-white"
              />
            </div>
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#0A1633]/70">Operation</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOperation('add')}
                  className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    operation === 'add'
                      ? 'bg-[#0A1633] text-white border-[#C9A227]'
                      : 'bg-[#FAF8F3] text-[#0A1633]/75 border-[#0A1633]/12'
                  }`}
                >
                  + Add Time
                </button>
                <button
                  type="button"
                  onClick={() => setOperation('subtract')}
                  className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    operation === 'subtract'
                      ? 'bg-[#0A1633] text-white border-[#C9A227]'
                      : 'bg-[#FAF8F3] text-[#0A1633]/75 border-[#0A1633]/12'
                  }`}
                >
                  − Subtract Time
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { id: 'add-y', label: 'Years', val: addYears, set: setAddYears },
              { id: 'add-m', label: 'Months', val: addMonths, set: setAddMonths },
              { id: 'add-w', label: 'Weeks', val: addWeeks, set: setAddWeeks },
              { id: 'add-d', label: 'Days', val: addDays, set: setAddDays },
            ].map((field) => (
              <div key={field.id} className="space-y-1.5">
                <label htmlFor={field.id} className="block text-xs font-semibold text-[#0A1633]/70">
                  {field.label}
                </label>
                <input
                  id={field.id}
                  type="number"
                  min={0}
                  value={field.val}
                  onChange={(e) => field.set(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm font-mono font-bold tabular-nums text-[#0A1633] focus:outline-none focus:border-[#7C3AED] focus:bg-white"
                />
              </div>
            ))}
          </div>

          {addResult && (
            <div className="rounded-xl bg-[#0A1633] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C9A227]">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Resulting Calendar Date</span>
                </div>
                <div className="mt-1 text-2xl sm:text-3xl font-bold text-white">
                  {addResult.formatted}
                </div>
              </div>
              <div className="sm:text-right text-xs text-white/80 space-y-0.5">
                <div className="text-sm font-semibold text-white">{addResult.weekday}</div>
                <div className="font-mono tabular-nums">ISO: {addResult.isoDate} · Day #{addResult.dayOfYear} of year</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
