import React, { useEffect, useMemo, useState } from 'react';
import { Check, Clock, Copy, Download } from 'lucide-react';
import { downloadTxtFile } from './dev23Export';

function toLocalDateTimeInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export const TimestampConverterTool: React.FC = () => {
  const [unixInput, setUnixInput] = useState('1700000000');
  const [unit, setUnit] = useState<'auto' | 'seconds' | 'ms'>('auto');
  const [datePickerVal, setDatePickerVal] = useState('2023-11-14T22:13');
  const [copied, setCopied] = useState(false);

  const parsedUnix = useMemo(() => {
    const trimmed = unixInput.trim();
    if (!trimmed) return { valid: false, error: 'Enter a Unix timestamp.', date: null as Date | null, sec: 0, ms: 0 };
    const num = Number(trimmed);
    if (!Number.isFinite(num)) {
      return { valid: false, error: 'Timestamp must be a valid numeric epoch value.', date: null as Date | null, sec: 0, ms: 0 };
    }
    const isMs = unit === 'ms' || (unit === 'auto' && Math.abs(num) >= 1e12);
    const ms = isMs ? Math.trunc(num) : Math.trunc(num * 1000);
    const sec = Math.trunc(ms / 1000);
    const date = new Date(ms);
    if (Number.isNaN(date.getTime())) {
      return { valid: false, error: 'Timestamp is out of valid JavaScript Date range.', date: null as Date | null, sec: 0, ms: 0 };
    }
    return { valid: true, error: '', date, sec, ms };
  }, [unixInput, unit]);

  const pickerUnix = useMemo(() => {
    if (!datePickerVal) return null;
    const d = new Date(datePickerVal);
    if (Number.isNaN(d.getTime())) return null;
    const ms = d.getTime();
    return { sec: Math.floor(ms / 1000), ms, utc: d.toISOString(), local: d.toLocaleString() };
  }, [datePickerVal]);

  useEffect(() => {
    setCopied(false);
  }, [unixInput, unit, datePickerVal]);

  const handleSetNow = () => {
    const now = new Date();
    const sec = Math.floor(now.getTime() / 1000);
    setUnixInput(String(sec));
    setDatePickerVal(toLocalDateTimeInputValue(now));
  };

  const utcDisplay = parsedUnix.date ? parsedUnix.date.toISOString() : '—';
  const localDisplay = parsedUnix.date ? parsedUnix.date.toLocaleString() : '—';
  const utcDateOnly = parsedUnix.date ? parsedUnix.date.toISOString().slice(0, 10) : '—';

  const buildReport = () =>
    [
      '=== UNIX TIMESTAMP CONVERTER REPORT ===',
      `Input Timestamp: ${unixInput} (mode: ${unit})`,
      `Unix Seconds: ${parsedUnix.valid ? parsedUnix.sec : 'Invalid'}`,
      `Unix Milliseconds: ${parsedUnix.valid ? parsedUnix.ms : 'Invalid'}`,
      `UTC ISO 8601: ${utcDisplay}`,
      `Local Time: ${localDisplay}`,
      '',
      'Date Picker -> Unix:',
      pickerUnix
        ? `Selected: ${datePickerVal} -> ${pickerUnix.sec} s (${pickerUnix.ms} ms | UTC: ${pickerUnix.utc})`
        : 'Not selected',
    ].join('\n');

  const handleCopy = async () => {
    if (!parsedUnix.valid) return;
    try {
      await navigator.clipboard.writeText(`${parsedUnix.sec} | ${utcDisplay} | ${localDisplay}`);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    downloadTxtFile('timestamp-conversion.txt', buildReport());
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Live Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-4">
          <p className="text-xs text-white/75 font-semibold">UTC (ISO 8601)</p>
          <p data-testid="ts-utc" className="mt-1 text-base sm:text-lg font-extrabold text-[#E5C158] font-mono break-all">
            {utcDisplay}
          </p>
          <p className="text-[11px] text-white/65 mt-0.5">Date: {utcDateOnly}</p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Local Date &amp; Time</p>
          <p data-testid="ts-local" className="mt-1 text-base font-extrabold text-[#0A1633]">
            {localDisplay}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Seconds / Milliseconds</p>
          <p data-testid="ts-sec" className="mt-1 text-sm font-extrabold text-[#7C3AED] font-mono tabular-nums">
            {parsedUnix.valid ? `${parsedUnix.sec} s` : '—'}
          </p>
          <p data-testid="ts-ms" className="text-xs text-[#0A1633]/75 font-mono tabular-nums">
            {parsedUnix.valid ? `${parsedUnix.ms} ms` : '—'}
          </p>
        </div>
      </div>

      {/* Unix -> Human */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-[#0A1633]">Unix Timestamp → Human Date</span>
          <button
            type="button"
            onClick={handleSetNow}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A1633] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Now</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            aria-label="Unix Timestamp Input"
            value={unixInput}
            onChange={(e) => setUnixInput(e.target.value)}
            placeholder="1700000000"
            className="md:col-span-2 px-4 py-3 rounded-xl border border-[#0A1633]/20 bg-white font-mono text-sm font-bold text-[#0A1633] tabular-nums"
          />
          <select
            aria-label="Timestamp Unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value as 'auto' | 'seconds' | 'ms')}
            className="px-4 py-3 rounded-xl border border-[#0A1633]/20 bg-white text-sm font-bold text-[#0A1633]"
          >
            <option value="auto">Auto-detect (s / ms)</option>
            <option value="seconds">Seconds (10-digit)</option>
            <option value="ms">Milliseconds (13-digit)</option>
          </select>
        </div>

        {!parsedUnix.valid && (
          <p role="alert" className="text-xs font-semibold text-red-700">
            {parsedUnix.error}
          </p>
        )}
      </div>

      {/* Date Picker -> Unix */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
        <p className="text-sm font-bold text-[#0A1633]">Human Date Picker → Unix Timestamp</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
          <input
            type="datetime-local"
            aria-label="Human Date Picker"
            value={datePickerVal}
            onChange={(e) => setDatePickerVal(e.target.value)}
            className="px-4 py-3 rounded-xl border border-[#0A1633]/20 bg-white font-mono text-sm text-[#0A1633]"
          />
          <div className="rounded-xl border border-[#0A1633]/12 bg-white px-4 py-3 font-mono text-xs text-[#0A1633] space-y-1 tabular-nums">
            <p>
              Seconds: <strong data-testid="picker-unix-sec" className="text-[#7C3AED]">{pickerUnix ? pickerUnix.sec : '—'}</strong>
            </p>
            <p>
              Milliseconds: <strong>{pickerUnix ? pickerUnix.ms : '—'}</strong>
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={!parsedUnix.valid}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Conversion Copied' : 'Copy Result'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .txt</span>
        </button>
      </div>
    </div>
  );
};
