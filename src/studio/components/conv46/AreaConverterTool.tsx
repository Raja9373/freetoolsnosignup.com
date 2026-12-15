import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Maximize2 } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  formatUnitValue,
} from './conv46Export';

type AreaUnit = 'sqm' | 'sqft' | 'acre' | 'hectare' | 'bigha';

const AREA_UNITS: Array<{ id: AreaUnit; label: string; symbol: string; toSqm: number; note: string }> = [
  { id: 'sqm', label: 'Square Metres', symbol: 'sq m', toSqm: 1, note: 'SI area unit' },
  { id: 'sqft', label: 'Square Feet', symbol: 'sq ft', toSqm: 0.09290304, note: '1 sq m ≈ 10.7639 sq ft' },
  { id: 'acre', label: 'Acres', symbol: 'acre', toSqm: 4046.8564224, note: '43,560 sq ft' },
  { id: 'hectare', label: 'Hectares', symbol: 'ha', toSqm: 10000, note: '10,000 sq m' },
  { id: 'bigha', label: 'Bigha (India Pucca)', symbol: 'bigha', toSqm: 2529.285264, note: '27,225 sq ft (standard UP/Raj)' },
];

export const AreaConverterTool: React.FC = () => {
  const [valStr, setValStr] = useState<string>('1');
  const [fromUnit, setFromUnit] = useState<AreaUnit>('acre');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const val = parseFloat(valStr);
    if (!Number.isFinite(val) || val < 0) return { error: 'Enter a non-negative land/area value.' };
    const src = AREA_UNITS.find((u) => u.id === fromUnit) || AREA_UNITS[2];
    const baseSqm = val * src.toSqm;
    const rows = AREA_UNITS.map((u) => ({
      ...u,
      converted: baseSqm / u.toSqm,
    }));
    return { error: null, val, src, baseSqm, rows };
  }, [valStr, fromUnit]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Area & Land Unit Conversion',
      '===========================',
      `Input: ${valStr} ${calc.src.label}`,
      '',
      ...calc.rows.map((r) => `- ${r.label} (${r.symbol}): ${formatUnitValue(r.converted, 4)} ${r.symbol}`),
      '',
      'Note: Bigha uses the widely adopted Pucca Bigha standard (27,225 sq ft = 2,529.29 sq m); local state definitions in India may vary.',
    ].join('\n');
  }, [calc, valStr]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('area-conversion.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Maximize2 className="w-5 h-5 text-emerald-600" />
            Area &amp; Land Converter (Sq m, Sq ft, Acre, Hectare, Bigha India)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Convert land and property measurements across Square Metres, Square Feet, Acres, Hectares, and Indian Pucca Bigha.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="area-val" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Area Value
            </label>
            <input
              id="area-val"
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
              {AREA_UNITS.map((u) => (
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
                    <th className="px-4 py-2.5 font-bold">Area Unit</th>
                    <th className="px-4 py-2.5 font-bold">Converted Value</th>
                    <th className="px-4 py-2.5 font-bold">Reference</th>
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
                        {formatUnitValue(r.converted, 4)} {r.symbol}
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
