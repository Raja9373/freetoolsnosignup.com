import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Gauge } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  formatUnitValue,
} from './conv46Export';

type PressureUnit = 'pa' | 'bar' | 'psi' | 'atm';

const PRESSURE_UNITS: Array<{ id: PressureUnit; label: string; symbol: string; toPa: number }> = [
  { id: 'pa', label: 'Pascal', symbol: 'Pa', toPa: 1 },
  { id: 'bar', label: 'Bar', symbol: 'bar', toPa: 100000 },
  { id: 'psi', label: 'Pounds per Sq Inch', symbol: 'PSI', toPa: 6894.757293168361 },
  { id: 'atm', label: 'Standard Atmosphere', symbol: 'atm', toPa: 101325 },
];

export const PressureConverterTool: React.FC = () => {
  const [valStr, setValStr] = useState<string>('1');
  const [fromUnit, setFromUnit] = useState<PressureUnit>('atm');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const val = parseFloat(valStr);
    if (!Number.isFinite(val)) return { error: 'Enter a valid numeric pressure value.' };
    const src = PRESSURE_UNITS.find((u) => u.id === fromUnit) || PRESSURE_UNITS[0];
    const basePa = val * src.toPa;
    const rows = PRESSURE_UNITS.map((u) => ({
      ...u,
      converted: basePa / u.toPa,
    }));
    return { error: null, val, src, basePa, rows };
  }, [valStr, fromUnit]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Pressure Unit Conversion',
      '========================',
      `Input: ${valStr} ${calc.src.symbol}`,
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
    downloadTextFile('pressure-conversion.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Gauge className="w-5 h-5 text-sky-600" />
            Pressure Converter (Pa, bar, PSI, atm)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Convert pressure readings accurately across Pascals (Pa), Bar, PSI, and standard atmospheres (1 atm = 101,325 Pa).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prs-val" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Pressure Value
            </label>
            <input
              id="prs-val"
              type="number"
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
              {PRESSURE_UNITS.map((u) => (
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
                  <p className="text-xs font-semibold opacity-70">{r.symbol}</p>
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
