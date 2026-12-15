import React, { useMemo, useState } from 'react';
import { Check, Compass, Copy, Download } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  formatUnitValue,
} from './conv46Export';

type AngleUnit = 'deg' | 'rad' | 'grad';

const ANGLE_UNITS: Array<{ id: AngleUnit; label: string; symbol: string; toDeg: number }> = [
  { id: 'deg', label: 'Degrees', symbol: '°', toDeg: 1 },
  { id: 'rad', label: 'Radians', symbol: 'rad', toDeg: 180 / Math.PI },
  { id: 'grad', label: 'Gradians', symbol: 'grad', toDeg: 0.9 },
];

export const AngleConverterTool: React.FC = () => {
  const [valStr, setValStr] = useState<string>('180');
  const [fromUnit, setFromUnit] = useState<AngleUnit>('deg');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const val = parseFloat(valStr);
    if (!Number.isFinite(val)) return { error: 'Enter a valid numeric angle value.' };
    const src = ANGLE_UNITS.find((u) => u.id === fromUnit) || ANGLE_UNITS[0];
    const deg = val * src.toDeg;
    const rad = (deg * Math.PI) / 180;
    const grad = deg / 0.9;
    const piMultiples = rad / Math.PI;

    const rows = [
      { id: 'deg' as const, label: 'Degrees', symbol: '°', converted: deg },
      { id: 'rad' as const, label: 'Radians', symbol: 'rad', converted: rad },
      { id: 'grad' as const, label: 'Gradians (Gon)', symbol: 'grad', converted: grad },
    ];

    return {
      error: null,
      val,
      src,
      deg,
      rad,
      grad,
      piMultiples,
      sinVal: Math.sin(rad),
      cosVal: Math.cos(rad),
      rows,
    };
  }, [valStr, fromUnit]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Angle Unit Conversion',
      '=====================',
      `Input: ${valStr} ${calc.src.label}`,
      `Degrees: ${formatUnitValue(calc.deg, 6)}°`,
      `Radians: ${formatUnitValue(calc.rad, 6)} rad (${formatUnitValue(calc.piMultiples, 4)}π rad)`,
      `Gradians: ${formatUnitValue(calc.grad, 6)} grad`,
      `Trigonometry: sin = ${formatUnitValue(calc.sinVal, 6)} | cos = ${formatUnitValue(calc.cosVal, 6)}`,
    ].join('\n');
  }, [calc, valStr]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('angle-conversion.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-600" />
            Angle Converter (Degree, Radian, Gradian)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Convert plane angles between Degrees (°), Radians (rad &amp; π multiples), and Gradians (200 grad = 180°) with sin/cos values.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ang-val" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Angle Value
            </label>
            <input
              id="ang-val"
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
            <div className="grid grid-cols-3 gap-2">
              {ANGLE_UNITS.map((u) => (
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
                  {u.label}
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
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                    {formatUnitValue(r.converted, 6)}
                  </p>
                  <p className="text-xs opacity-70">
                    {r.id === 'rad' ? `${formatUnitValue(calc.piMultiples, 4)}π rad` : r.symbol}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700 font-mono">
              sin(θ) = <strong>{formatUnitValue(calc.sinVal, 6)}</strong> &nbsp;|&nbsp; cos(θ) ={' '}
              <strong>{formatUnitValue(calc.cosVal, 6)}</strong>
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
