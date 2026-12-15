import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Zap } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  formatUnitValue,
} from './conv46Export';

type EnergyUnit = 'joule' | 'calorie' | 'kwh' | 'btu';

const ENERGY_UNITS: Array<{ id: EnergyUnit; label: string; symbol: string; toJoule: number; note: string }> = [
  { id: 'joule', label: 'Joule', symbol: 'J', toJoule: 1, note: 'SI base unit' },
  { id: 'calorie', label: 'Calorie (small cal)', symbol: 'cal', toJoule: 4.184, note: '1 kcal = 1,000 cal' },
  { id: 'kwh', label: 'Kilowatt-hour', symbol: 'kWh', toJoule: 3600000, note: '3.6 × 10⁶ J' },
  { id: 'btu', label: 'British Thermal Unit', symbol: 'BTU', toJoule: 1055.05585262, note: 'IT standard BTU' },
];

export const EnergyConverterTool: React.FC = () => {
  const [valStr, setValStr] = useState<string>('1');
  const [fromUnit, setFromUnit] = useState<EnergyUnit>('kwh');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const val = parseFloat(valStr);
    if (!Number.isFinite(val)) return { error: 'Enter a valid numeric energy value.' };
    const src = ENERGY_UNITS.find((u) => u.id === fromUnit) || ENERGY_UNITS[0];
    const baseJoules = val * src.toJoule;
    const rows = ENERGY_UNITS.map((u) => ({
      ...u,
      converted: baseJoules / u.toJoule,
    }));
    const kcal = baseJoules / 4184;
    return { error: null, val, src, baseJoules, rows, kcal };
  }, [valStr, fromUnit]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Energy Unit Conversion',
      '======================',
      `Input: ${valStr} ${calc.src.symbol}`,
      '',
      ...calc.rows.map((r) => `- ${r.label} (${r.symbol}): ${formatUnitValue(r.converted, 5)} ${r.symbol}`),
      `- Food Kilocalories (kcal): ${formatUnitValue(calc.kcal, 5)} kcal`,
    ].join('\n');
  }, [calc, valStr]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('energy-conversion.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            Energy Converter (Joule, Calorie, kWh, BTU)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Convert work, heat, and electrical energy between Joules, Calories (plus food kcal), Kilowatt-hours, and BTUs.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="eng-val" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Energy Value
            </label>
            <input
              id="eng-val"
              type="number"
              step="any"
              value={valStr}
              onChange={(e) => {
                setValStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-amber-500 focus:outline-none"
            />
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">From Unit</span>
            <div className="grid grid-cols-4 gap-2">
              {ENERGY_UNITS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setFromUnit(u.id);
                    setCopied(false);
                  }}
                  className={`rounded-xl py-2.5 text-xs font-bold border transition-colors ${
                    fromUnit === u.id
                      ? 'bg-amber-600 text-white border-amber-600'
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
                      ? 'border-amber-300 bg-amber-50/80 text-amber-950'
                      : 'border-slate-200 bg-slate-50 text-slate-900'
                  }`}
                >
                  <p className="text-xs font-bold uppercase opacity-75">{r.label}</p>
                  <p className="text-2xl font-extrabold font-mono mt-1 break-all">
                    {formatUnitValue(r.converted, 4)}
                  </p>
                  <p className="text-xs opacity-70">{r.symbol} &middot; {r.note}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700">
              Food Energy Equivalent: <strong className="font-mono text-slate-900">{formatUnitValue(calc.kcal, 4)} kcal</strong> (1 kcal = 1,000 cal = 4,184 J)
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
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
