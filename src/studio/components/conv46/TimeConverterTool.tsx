import React, { useMemo, useState } from 'react';
import { Check, Clock, Copy, Download } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  formatUnitValue,
} from './conv46Export';

type TimeUnit = 'sec' | 'min' | 'hour' | 'day' | 'week';

const TIME_UNITS: Array<{ id: TimeUnit; label: string; symbol: string; toSec: number }> = [
  { id: 'sec', label: 'Seconds', symbol: 'sec', toSec: 1 },
  { id: 'min', label: 'Minutes', symbol: 'min', toSec: 60 },
  { id: 'hour', label: 'Hours', symbol: 'hr', toSec: 3600 },
  { id: 'day', label: 'Days', symbol: 'day', toSec: 86400 },
  { id: 'week', label: 'Weeks', symbol: 'wk', toSec: 604800 },
];

export const TimeConverterTool: React.FC = () => {
  const [valStr, setValStr] = useState<string>('24');
  const [fromUnit, setFromUnit] = useState<TimeUnit>('hour');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const val = parseFloat(valStr);
    if (!Number.isFinite(val) || val < 0) return { error: 'Enter a non-negative time value.' };
    const src = TIME_UNITS.find((u) => u.id === fromUnit) || TIME_UNITS[2];
    const totalSec = val * src.toSec;
    const rows = TIME_UNITS.map((u) => ({
      ...u,
      converted: totalSec / u.toSec,
    }));

    const wholeSec = Math.floor(totalSec);
    const d = Math.floor(wholeSec / 86400);
    const h = Math.floor((wholeSec % 86400) / 3600);
    const m = Math.floor((wholeSec % 3600) / 60);
    const s = wholeSec % 60;
    const breakdown = `${d}d ${h}h ${m}m ${s}s`;

    return { error: null, val, src, totalSec, rows, breakdown };
  }, [valStr, fromUnit]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Time Unit Conversion',
      '====================',
      `Input: ${valStr} ${calc.src.label}`,
      `Readable Breakdown: ${calc.breakdown}`,
      '',
      ...calc.rows.map((r) => `- ${r.label} (${r.symbol}): ${formatUnitValue(r.converted, 6)} ${r.symbol}`),
    ].join('\n');
  }, [calc, valStr]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('time-conversion.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            Time Unit Converter (Sec, Min, Hour, Day, Week)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Convert durations instantaneously across Seconds, Minutes, Hours, Days, and Weeks with a clean D/H/M/S breakdown.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="tm-val" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Duration Value
            </label>
            <input
              id="tm-val"
              type="number"
              min="0"
              step="any"
              value={valStr}
              onChange={(e) => {
                setValStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">From Unit</span>
            <div className="grid grid-cols-5 gap-1.5">
              {TIME_UNITS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setFromUnit(u.id);
                    setCopied(false);
                  }}
                  className={`rounded-xl py-2.5 text-xs font-bold border transition-colors ${
                    fromUnit === u.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {u.symbol}
                </button>
              ))}
            </div>
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {calc.rows.map((r) => (
                <div
                  key={r.id}
                  className={`rounded-2xl border p-4 ${
                    r.id === fromUnit
                      ? 'border-indigo-300 bg-indigo-50/80 text-indigo-950'
                      : 'border-slate-200 bg-slate-50 text-slate-900'
                  }`}
                >
                  <p className="text-xs font-bold uppercase opacity-75">{r.label}</p>
                  <p className="text-xl font-extrabold font-mono mt-1 break-all">
                    {formatUnitValue(r.converted, 4)}
                  </p>
                  <p className="text-xs opacity-70">{r.symbol}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700">
              Readable Breakdown: <strong className="font-mono text-slate-900">{calc.breakdown}</strong>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Results' : 'Copy Results'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Download className="w-4 h-4" />
                Download .txt
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
