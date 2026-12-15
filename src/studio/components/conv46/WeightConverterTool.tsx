import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Scale } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  formatUnitValue,
} from './conv46Export';

type WeightUnit = 'g' | 'kg' | 'lb' | 'oz' | 'tola';

const WEIGHT_UNITS: Array<{ id: WeightUnit; label: string; symbol: string; toGram: number; note: string }> = [
  { id: 'g', label: 'Grams', symbol: 'g', toGram: 1, note: 'Metric base' },
  { id: 'kg', label: 'Kilograms', symbol: 'kg', toGram: 1000, note: '1 kg = 1,000 g' },
  { id: 'lb', label: 'Pounds', symbol: 'lb', toGram: 453.59237, note: '1 lb = 453.592 g' },
  { id: 'oz', label: 'Ounces', symbol: 'oz', toGram: 28.349523125, note: '16 oz = 1 lb' },
  { id: 'tola', label: 'Tola (India Standard)', symbol: 'tola', toGram: 11.6638038, note: '180 troy grains (11.6638 g)' },
];

export const WeightConverterTool: React.FC = () => {
  const [valStr, setValStr] = useState<string>('1');
  const [fromUnit, setFromUnit] = useState<WeightUnit>('kg');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const val = parseFloat(valStr);
    if (!Number.isFinite(val) || val < 0) return { error: 'Enter a non-negative weight value.' };
    const src = WEIGHT_UNITS.find((u) => u.id === fromUnit) || WEIGHT_UNITS[1];
    const baseGrams = val * src.toGram;
    const rows = WEIGHT_UNITS.map((u) => ({
      ...u,
      converted: baseGrams / u.toGram,
    }));
    return { error: null, val, src, baseGrams, rows };
  }, [valStr, fromUnit]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Weight & Mass Conversion',
      '========================',
      `Input: ${valStr} ${calc.src.label}`,
      '',
      ...calc.rows.map((r) => `- ${r.label} (${r.symbol}): ${formatUnitValue(r.converted, 5)} ${r.symbol}`),
    ].join('\n');
  }, [calc, valStr]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('weight-conversion.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Scale className="w-5 h-5 text-emerald-600" />
            Weight Converter (Gram, Kg, Pound, Ounce, Tola India)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Convert mass measurements across Grams, Kilograms, Pounds, Ounces, and Indian Bullion Tola (11.6638 g).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="wt-val" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Weight Value
            </label>
            <input
              id="wt-val"
              type="number"
              min="0"
              step="any"
              value={valStr}
              onChange={(e) => {
                setValStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">From Unit</span>
            <div className="grid grid-cols-5 gap-1.5">
              {WEIGHT_UNITS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setFromUnit(u.id);
                    setCopied(false);
                  }}
                  className={`rounded-xl py-2.5 text-xs font-bold border transition-colors ${
                    fromUnit === u.id
                      ? 'bg-emerald-600 text-white border-emerald-600'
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
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-2.5 font-bold">Weight Unit</th>
                    <th className="px-4 py-2.5 font-bold">Converted Value</th>
                    <th className="px-4 py-2.5 font-bold">Standard Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {calc.rows.map((r) => (
                    <tr
                      key={r.id}
                      className={r.id === fromUnit ? 'bg-emerald-50 font-bold text-emerald-950' : 'text-slate-700'}
                    >
                      <td className="px-4 py-2.5 font-semibold">{r.label}</td>
                      <td className="px-4 py-2.5 font-mono font-bold text-slate-900">
                        {formatUnitValue(r.converted, 5)} {r.symbol}
                      </td>
                      <td className="px-4 py-2.5 text-slate-500">{r.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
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
