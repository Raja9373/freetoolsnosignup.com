import React, { useMemo, useState } from 'react';
import { Beaker, Check, Copy, Download } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  formatUnitValue,
} from './conv46Export';

type VolumeUnit = 'litre' | 'ml' | 'gallon' | 'm3';

const VOLUME_UNITS: Array<{ id: VolumeUnit; label: string; symbol: string; toLitre: number; note: string }> = [
  { id: 'litre', label: 'Litres', symbol: 'L', toLitre: 1, note: 'Metric base' },
  { id: 'ml', label: 'Millilitres', symbol: 'ml', toLitre: 0.001, note: '1 L = 1,000 ml' },
  { id: 'gallon', label: 'US Liquid Gallons', symbol: 'gal', toLitre: 3.785411784, note: '1 US gal = 3.7854 L' },
  { id: 'm3', label: 'Cubic Metres', symbol: 'm³', toLitre: 1000, note: '1 m³ = 1,000 L' },
];

export const VolumeConverterTool: React.FC = () => {
  const [valStr, setValStr] = useState<string>('10');
  const [fromUnit, setFromUnit] = useState<VolumeUnit>('litre');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const val = parseFloat(valStr);
    if (!Number.isFinite(val) || val < 0) return { error: 'Enter a non-negative volume value.' };
    const src = VOLUME_UNITS.find((u) => u.id === fromUnit) || VOLUME_UNITS[0];
    const baseLitres = val * src.toLitre;
    const rows = VOLUME_UNITS.map((u) => ({
      ...u,
      converted: baseLitres / u.toLitre,
    }));
    return { error: null, val, src, baseLitres, rows };
  }, [valStr, fromUnit]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Volume Unit Conversion',
      '======================',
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
    downloadTextFile('volume-conversion.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Beaker className="w-5 h-5 text-sky-600" />
            Volume Converter (Litre, ml, Gallon, Cubic m)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Convert liquid and tank volumes instantaneously between Litres, Millilitres, US Gallons, and Cubic Metres (m³).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="vol-val" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Volume Value
            </label>
            <input
              id="vol-val"
              type="number"
              min="0"
              step="any"
              value={valStr}
              onChange={(e) => {
                setValStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">From Unit</span>
            <div className="grid grid-cols-4 gap-2">
              {VOLUME_UNITS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setFromUnit(u.id);
                    setCopied(false);
                  }}
                  className={`rounded-xl py-2.5 text-xs font-bold border transition-colors ${
                    fromUnit === u.id
                      ? 'bg-sky-600 text-white border-sky-600'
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
                      ? 'border-sky-300 bg-sky-50/80 text-sky-950'
                      : 'border-slate-200 bg-slate-50 text-slate-900'
                  }`}
                >
                  <p className="text-xs font-bold uppercase opacity-75">{r.label}</p>
                  <p className="text-2xl font-extrabold font-mono mt-1">
                    {formatUnitValue(r.converted, 5)}
                  </p>
                  <p className="text-xs opacity-70">{r.symbol} &middot; {r.note}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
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
