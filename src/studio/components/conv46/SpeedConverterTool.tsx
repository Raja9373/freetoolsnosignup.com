import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Gauge } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  formatUnitValue,
} from './conv46Export';

type SpeedUnit = 'kmh' | 'mph' | 'ms' | 'knots';

const SPEED_UNITS: Array<{ id: SpeedUnit; label: string; symbol: string; toMs: number }> = [
  { id: 'kmh', label: 'Kilometres per Hour', symbol: 'km/h', toMs: 1000 / 3600 },
  { id: 'mph', label: 'Miles per Hour', symbol: 'mph', toMs: 0.44704 },
  { id: 'ms', label: 'Metres per Second', symbol: 'm/s', toMs: 1 },
  { id: 'knots', label: 'Knots (Nautical mph)', symbol: 'knots', toMs: 1852 / 3600 },
];

export const SpeedConverterTool: React.FC = () => {
  const [valStr, setValStr] = useState<string>('100');
  const [fromUnit, setFromUnit] = useState<SpeedUnit>('kmh');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const val = parseFloat(valStr);
    if (!Number.isFinite(val)) return { error: 'Enter a valid numeric speed value.' };
    const src = SPEED_UNITS.find((u) => u.id === fromUnit) || SPEED_UNITS[0];
    const baseMs = val * src.toMs;

    const rows = SPEED_UNITS.map((u) => ({
      ...u,
      converted: baseMs / u.toMs,
    }));

    return { error: null, val, src, baseMs, rows };
  }, [valStr, fromUnit]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Speed Unit Conversion',
      '=====================',
      `Input: ${valStr} ${calc.src.symbol}`,
      '',
      ...calc.rows.map((r) => `- ${r.label} (${r.symbol}): ${formatUnitValue(r.converted, 4)} ${r.symbol}`),
    ].join('\n');
  }, [calc, valStr]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('speed-conversion.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Gauge className="w-5 h-5 text-indigo-600" />
            Speed Converter (km/h, mph, m/s, knots)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Convert velocities instantaneously across kilometres per hour, miles per hour, metres per second, and nautical knots.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="spd-val" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Speed Value
            </label>
            <input
              id="spd-val"
              type="number"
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
            <div className="grid grid-cols-4 gap-2">
              {SPEED_UNITS.map((u) => (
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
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
                  <p className="text-2xl font-extrabold font-mono mt-1">
                    {formatUnitValue(r.converted, 4)}
                  </p>
                  <p className="text-xs font-semibold opacity-70">{r.symbol}</p>
                </div>
              ))}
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
