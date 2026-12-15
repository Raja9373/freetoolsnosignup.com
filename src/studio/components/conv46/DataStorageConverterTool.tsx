import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, HardDrive } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  formatUnitValue,
} from './conv46Export';

type StorageUnit = 'B' | 'KB' | 'MB' | 'GB' | 'TB';

const STORAGE_UNITS: Array<{ id: StorageUnit; label: string; factorBytes: number; power: string }> = [
  { id: 'B', label: 'Bytes (B)', factorBytes: 1, power: '1024⁰' },
  { id: 'KB', label: 'Kilobytes (KB)', factorBytes: 1024, power: '1024¹' },
  { id: 'MB', label: 'Megabytes (MB)', factorBytes: 1024 ** 2, power: '1024²' },
  { id: 'GB', label: 'Gigabytes (GB)', factorBytes: 1024 ** 3, power: '1024³' },
  { id: 'TB', label: 'Terabytes (TB)', factorBytes: 1024 ** 4, power: '1024⁴' },
];

export const DataStorageConverterTool: React.FC = () => {
  const [valStr, setValStr] = useState<string>('1');
  const [fromUnit, setFromUnit] = useState<StorageUnit>('GB');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const val = parseFloat(valStr);
    if (!Number.isFinite(val) || val < 0) return { error: 'Enter a non-negative data size.' };
    const src = STORAGE_UNITS.find((u) => u.id === fromUnit) || STORAGE_UNITS[3];
    const baseBytes = val * src.factorBytes;
    const bits = baseBytes * 8;
    const rows = STORAGE_UNITS.map((u) => ({
      ...u,
      converted: baseBytes / u.factorBytes,
    }));
    return { error: null, val, src, baseBytes, bits, rows };
  }, [valStr, fromUnit]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Data Storage Conversion (1024 Binary Base)',
      '==========================================',
      `Input: ${valStr} ${calc.src.id}`,
      '',
      ...calc.rows.map((r) => `- ${r.label}: ${formatUnitValue(r.converted, 6)} ${r.id}`),
      `- Bits (b): ${formatUnitValue(calc.bits, 0)} bits`,
    ].join('\n');
  }, [calc, valStr]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('data-storage-conversion.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-indigo-600" />
            Data Storage Converter (B, KB, MB, GB, TB — Base 1024)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Convert digital storage sizes across Bytes, KB, MB, GB, and TB using binary 1024 multiples (1 GB = 1,024 MB).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="sto-val" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Storage Size
            </label>
            <input
              id="sto-val"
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
              {STORAGE_UNITS.map((u) => (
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
                  {u.id}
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
                    <th className="px-4 py-2.5 font-bold">Unit</th>
                    <th className="px-4 py-2.5 font-bold">Binary Scale</th>
                    <th className="px-4 py-2.5 font-bold">Converted Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {calc.rows.map((r) => (
                    <tr
                      key={r.id}
                      className={r.id === fromUnit ? 'bg-indigo-50 font-bold text-indigo-950' : 'text-slate-700'}
                    >
                      <td className="px-4 py-2.5 font-semibold">{r.label}</td>
                      <td className="px-4 py-2.5 font-mono text-slate-500">{r.power} B</td>
                      <td className="px-4 py-2.5 font-mono font-bold text-slate-900">
                        {formatUnitValue(r.converted, 6)} {r.id}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700">
              Total Bits: <strong className="font-mono text-slate-900">{formatUnitValue(calc.bits, 0)} bits</strong> (1 Byte = 8 bits)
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
