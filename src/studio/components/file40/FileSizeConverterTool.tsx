import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, HardDrive } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile } from './file40Export';

type SizeUnit = 'B' | 'KB' | 'MB' | 'GB';
type ScaleMode = 'binary' | 'decimal';

const INPUT_UNITS: SizeUnit[] = ['B', 'KB', 'MB', 'GB'];

function formatUnitValue(val: number): string {
  if (!Number.isFinite(val)) return '0';
  if (val === 0) return '0';
  if (val >= 1000) return val.toLocaleString('en-US', { maximumFractionDigits: 4 });
  if (val >= 1) return Number(val.toFixed(6)).toString();
  if (val >= 0.0001) return Number(val.toFixed(8)).toString();
  return val.toExponential(4);
}

export const FileSizeConverterTool: React.FC = () => {
  const [sizeInput, setSizeInput] = useState<string>('1024');
  const [fromUnit, setFromUnit] = useState<SizeUnit>('MB');
  const [scaleMode, setScaleMode] = useState<ScaleMode>('binary');
  const [copied, setCopied] = useState<boolean>(false);

  const baseFactor = scaleMode === 'binary' ? 1024 : 1000;

  const conversion = useMemo(() => {
    const num = parseFloat(sizeInput);
    if (!Number.isFinite(num) || num < 0) return null;

    const powerMap: Record<SizeUnit, number> = { B: 0, KB: 1, MB: 2, GB: 3 };
    const fromPower = powerMap[fromUnit];
    const bytes = num * Math.pow(baseFactor, fromPower);

    const targets: Array<{ unit: string; label: string; power: number; isBits?: boolean }> = [
      { unit: 'b', label: 'Bits (b)', power: 0, isBits: true },
      { unit: 'B', label: 'Bytes (B)', power: 0 },
      { unit: 'KB', label: scaleMode === 'binary' ? 'Kilobytes (KB / KiB)' : 'Kilobytes (KB)', power: 1 },
      { unit: 'MB', label: scaleMode === 'binary' ? 'Megabytes (MB / MiB)' : 'Megabytes (MB)', power: 2 },
      { unit: 'GB', label: scaleMode === 'binary' ? 'Gigabytes (GB / GiB)' : 'Gigabytes (GB)', power: 3 },
      { unit: 'TB', label: scaleMode === 'binary' ? 'Terabytes (TB / TiB)' : 'Terabytes (TB)', power: 4 },
    ];

    const rows = targets.map((t) => {
      if (t.isBits) {
        const value = bytes * 8;
        return {
          unit: t.unit,
          label: t.label,
          value,
          formatted: formatUnitValue(value),
          formula: `${formatUnitValue(bytes)} B × 8`,
        };
      }
      const value = bytes / Math.pow(baseFactor, t.power);
      const diff = t.power - fromPower;
      let formula = `${num} ${fromUnit}`;
      if (diff > 0) {
        formula = `${num} ÷ ${baseFactor}^${diff}`;
      } else if (diff < 0) {
        formula = `${num} × ${baseFactor}^${Math.abs(diff)}`;
      } else {
        formula = `${num} × 1`;
      }
      return {
        unit: t.unit,
        label: t.label,
        value,
        formatted: formatUnitValue(value),
        formula,
      };
    });

    return { num, bytes, rows };
  }, [sizeInput, fromUnit, baseFactor, scaleMode]);

  const handleCopy = async () => {
    if (!conversion) return;
    const lines = [
      `File Size Conversion (${conversion.num} ${fromUnit} | Base ${baseFactor})`,
      '==================================================',
      ...conversion.rows.map((r) => `${r.label}: ${r.formatted}  [Formula: ${r.formula}]`),
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    if (ok) setCopied(true);
  };

  const handleDownloadCsv = () => {
    if (!conversion) return;
    const csvRows: Array<Array<string | number>> = [
      ['Unit', 'Converted Value', 'Formula', 'Scale'],
      ...conversion.rows.map((r) => [
        r.label,
        r.formatted,
        r.formula,
        scaleMode === 'binary' ? 'Binary (1024)' : 'Decimal SI (1000)',
      ]),
    ];
    downloadCsvFile('file-size-conversion.csv', csvRows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <HardDrive className="w-5 h-5 text-indigo-600" />
              File Size Unit Converter (B / KB / MB / GB / TB)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Convert storage and file sizes instantly across all units with exact conversion formulas. All calculations run in your browser.
            </p>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                setScaleMode('binary');
                setCopied(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                scaleMode === 'binary'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Binary (1024)
            </button>
            <button
              type="button"
              onClick={() => {
                setScaleMode('decimal');
                setCopied(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                scaleMode === 'decimal'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Decimal (1000)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="fsc-size" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              File Size Value
            </label>
            <input
              id="fsc-size"
              type="number"
              min={0}
              step="any"
              value={sizeInput}
              onChange={(e) => {
                setSizeInput(e.target.value);
                setCopied(false);
              }}
              placeholder="e.g. 1024"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">From Unit</span>
            <div className="grid grid-cols-4 gap-2">
              {INPUT_UNITS.map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => {
                    setFromUnit(u);
                    setCopied(false);
                  }}
                  className={`rounded-xl py-2.5 text-sm font-bold border transition-colors ${
                    fromUnit === u
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
        </div>

        {!conversion ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            Enter a valid non-negative number to convert.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                    <th className="py-2.5 px-3 font-semibold">Target Unit</th>
                    <th className="py-2.5 px-3 font-semibold">Converted Value</th>
                    <th className="py-2.5 px-3 font-semibold">Formula (Base {baseFactor})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {conversion.rows.map((row) => (
                    <tr
                      key={row.unit}
                      className={row.unit === fromUnit ? 'bg-indigo-50/70 font-semibold' : 'hover:bg-slate-50'}
                    >
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{row.label}</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">
                        {row.formatted} {row.unit}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-xs text-slate-600">{row.formula}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Table' : 'Copy Table'}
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
