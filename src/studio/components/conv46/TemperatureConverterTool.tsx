import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Thermometer } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadCsvFile,
  formatUnitValue,
} from './conv46Export';

type TempUnit = 'C' | 'F' | 'K';

const REF_CELSIUS_STEPS = [-40, -30, -20, -10, 0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

export const TemperatureConverterTool: React.FC = () => {
  const [valStr, setValStr] = useState<string>('25');
  const [fromUnit, setFromUnit] = useState<TempUnit>('C');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const v = parseFloat(valStr);
    if (!Number.isFinite(v)) {
      return { error: 'Enter a valid numeric temperature value.' };
    }

    let celsius: number;
    let fahrenheit: number;
    let kelvin: number;
    let formulas: string[];

    if (fromUnit === 'C') {
      celsius = v;
      fahrenheit = (v * 9) / 5 + 32;
      kelvin = v + 273.15;
      formulas = [
        `°F = (${formatUnitValue(v, 4)} × 9/5) + 32 = ${formatUnitValue(fahrenheit, 4)} °F`,
        `K = ${formatUnitValue(v, 4)} + 273.15 = ${formatUnitValue(kelvin, 4)} K`,
      ];
    } else if (fromUnit === 'F') {
      fahrenheit = v;
      celsius = ((v - 32) * 5) / 9;
      kelvin = celsius + 273.15;
      formulas = [
        `°C = (${formatUnitValue(v, 4)} − 32) × 5/9 = ${formatUnitValue(celsius, 4)} °C`,
        `K = ${formatUnitValue(celsius, 4)} + 273.15 = ${formatUnitValue(kelvin, 4)} K`,
      ];
    } else {
      kelvin = v;
      celsius = v - 273.15;
      fahrenheit = (celsius * 9) / 5 + 32;
      formulas = [
        `°C = ${formatUnitValue(v, 4)} − 273.15 = ${formatUnitValue(celsius, 4)} °C`,
        `°F = (${formatUnitValue(celsius, 4)} × 9/5) + 32 = ${formatUnitValue(fahrenheit, 4)} °F`,
      ];
    }

    const belowAbsoluteZero = kelvin < 0;

    return {
      error: null,
      celsius,
      fahrenheit,
      kelvin,
      formulas,
      belowAbsoluteZero,
    };
  }, [valStr, fromUnit]);

  const refTable = useMemo(() => {
    return REF_CELSIUS_STEPS.map((c) => ({
      c,
      f: (c * 9) / 5 + 32,
      k: c + 273.15,
      note:
        c === -40
          ? 'Celsius = Fahrenheit'
          : c === 0
            ? 'Water Freezing Point'
            : c === 20
              ? 'Room Temperature'
              : c === 37
                ? 'Body Temp'
                : c === 100
                  ? 'Water Boiling Point'
                  : '',
    }));
  }, []);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Temperature Conversion Result',
      '=============================',
      `Input: ${valStr} ${fromUnit === 'K' ? 'K' : `°${fromUnit}`}`,
      `Celsius (°C): ${formatUnitValue(calc.celsius, 4)} °C`,
      `Fahrenheit (°F): ${formatUnitValue(calc.fahrenheit, 4)} °F`,
      `Kelvin (K): ${formatUnitValue(calc.kelvin, 4)} K`,
      '',
      'Formulas:',
      ...calc.formulas.map((f) => `- ${f}`),
    ].join('\n');
  }, [calc, valStr, fromUnit]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownloadCsv = () => {
    if (calc.error) return;
    const rows: Array<Array<string | number>> = [
      ['Section', 'Celsius (°C)', 'Fahrenheit (°F)', 'Kelvin (K)'],
      ['Converted Value', calc.celsius.toFixed(4), calc.fahrenheit.toFixed(4), calc.kelvin.toFixed(4)],
      [],
      ['Reference Table (-40°C to 100°C)', 'Celsius (°C)', 'Fahrenheit (°F)', 'Kelvin (K)'],
      ...refTable.map((r) => [r.note || 'Step', r.c, r.f.toFixed(2), r.k.toFixed(2)]),
    ];
    downloadCsvFile('temperature-conversion-table.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Thermometer className="w-5 h-5 text-rose-600" />
            Temperature Converter (°C / °F / K)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Convert Celsius, Fahrenheit, and Kelvin with exact mathematical formulas and a −40°C to 100°C reference table.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="temp-val" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Temperature Value
            </label>
            <input
              id="temp-val"
              type="number"
              step="any"
              value={valStr}
              onChange={(e) => {
                setValStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">From Unit</span>
            <div className="grid grid-cols-3 gap-2">
              {([
                { id: 'C' as const, label: 'Celsius (°C)' },
                { id: 'F' as const, label: 'Fahrenheit (°F)' },
                { id: 'K' as const, label: 'Kelvin (K)' },
              ]).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setFromUnit(u.id);
                    setCopied(false);
                  }}
                  className={`rounded-xl py-2.5 text-xs font-bold border transition-colors ${
                    fromUnit === u.id
                      ? 'bg-rose-600 text-white border-rose-600'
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
            {calc.belowAbsoluteZero && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
                Note: This value is below physical Absolute Zero (0 K / −273.15 °C).
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
                <p className="text-xs font-bold uppercase text-rose-700">Celsius (°C)</p>
                <p className="text-3xl font-extrabold text-rose-950" data-testid="temp-c">
                  {formatUnitValue(calc.celsius, 2)} °C
                </p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                <p className="text-xs font-bold uppercase text-amber-800">Fahrenheit (°F)</p>
                <p className="text-3xl font-extrabold text-amber-950" data-testid="temp-f">
                  {formatUnitValue(calc.fahrenheit, 2)} °F
                </p>
              </div>
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4">
                <p className="text-xs font-bold uppercase text-indigo-700">Kelvin (K)</p>
                <p className="text-3xl font-extrabold text-indigo-950" data-testid="temp-k">
                  {formatUnitValue(calc.kelvin, 2)} K
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1 text-xs">
              <p className="font-bold uppercase text-slate-600">Formulas Shown</p>
              {calc.formulas.map((f, idx) => (
                <p key={idx} className="font-mono font-semibold text-slate-900">
                  {f}
                </p>
              ))}
            </div>

            <div className="overflow-x-auto max-h-72 overflow-y-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase sticky top-0">
                  <tr>
                    <th className="px-4 py-2.5 font-bold">Celsius (°C)</th>
                    <th className="px-4 py-2.5 font-bold">Fahrenheit (°F)</th>
                    <th className="px-4 py-2.5 font-bold">Kelvin (K)</th>
                    <th className="px-4 py-2.5 font-bold">Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white font-mono">
                  {refTable.map((row) => (
                    <tr key={row.c} className={row.note ? 'bg-rose-50/40 font-bold text-slate-900' : 'text-slate-700'}>
                      <td className="px-4 py-2">{row.c} °C</td>
                      <td className="px-4 py-2">{row.f.toFixed(1)} °F</td>
                      <td className="px-4 py-2">{row.k.toFixed(2)} K</td>
                      <td className="px-4 py-2 font-sans text-slate-500">{row.note || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Result' : 'Copy Result'}
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Download className="w-4 h-4" />
                Download CSV
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
