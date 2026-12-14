import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRightLeft, Check, Copy, FileSpreadsheet, Scale } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile } from './conv33Export';

const LBS_PER_KG = 2.20462;
const LBS_PER_STONE = 14;

export const KgToPoundsTool: React.FC = () => {
  const [value, setValue] = useState<string>('10');
  const [reverse, setReverse] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    const num = Number(value);
    const valid = value.trim() !== '' && Number.isFinite(num) && num >= 0;
    const safeVal = valid ? num : 0;

    const kg = reverse ? safeVal / LBS_PER_KG : safeVal;
    const pounds = reverse ? safeVal : safeVal * LBS_PER_KG;
    const grams = kg * 1000;
    const ounces = pounds * 16;
    const stones = pounds / LBS_PER_STONE;

    return { valid, kg, pounds, grams, ounces, stones };
  }, [value, reverse]);

  const tableRows = useMemo(() => {
    return Array.from({ length: 100 }, (_, i) => {
      const k = i + 1;
      const lbs = k * LBS_PER_KG;
      return {
        kg: k,
        pounds: Number(lbs.toFixed(3)),
        grams: k * 1000,
        ounces: Number((lbs * 16).toFixed(2)),
        stones: Number((lbs / LBS_PER_STONE).toFixed(3)),
      };
    });
  }, []);

  useEffect(() => {
    setCopied(false);
  }, [value, reverse]);

  const handleCopy = async () => {
    const summary = reverse
      ? `${result.pounds.toFixed(3)} lbs = ${result.kg.toFixed(4)} kg (${result.grams.toFixed(0)} g, ${result.ounces.toFixed(2)} oz, ${result.stones.toFixed(3)} st)`
      : `${result.kg} kg = ${result.pounds.toFixed(4)} lbs (${result.grams.toFixed(0)} g, ${result.ounces.toFixed(2)} oz, ${result.stones.toFixed(3)} st)`;
    const ok = await copyTextToClipboard(summary);
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Kilograms (KG)', 'Pounds (lbs)', 'Grams (g)', 'Ounces (oz)', 'Stones (st)'],
      ...tableRows.map((row) => [row.kg, row.pounds, row.grams, row.ounces, row.stones]),
    ];
    downloadCsvFile('kg-to-pounds-table-1-100.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">
                {reverse ? 'Pounds (lbs) to Kilograms (KG)' : 'Kilograms (KG) to Pounds (lbs)'} Converter
              </h2>
              <p className="text-xs text-slate-500">Exact factor: 1 KG = 2.20462 lbs • Grams, Ounces, Stones &amp; 1–100 KG table</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setReverse((r) => !r)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-amber-50 px-3 py-2 text-xs font-bold text-[#0A1633] hover:bg-amber-100"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
              {reverse ? 'Switch to KG → Pounds' : 'Reverse: Pounds → KG'}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Result'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#E5C158]" />
              Download CSV (1–100)
            </button>
          </div>
        </div>

        <label htmlFor="kg-lbs-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
          {reverse ? 'Weight in Pounds (lbs)' : 'Weight in Kilograms (KG)'}
        </label>
        <input
          id="kg-lbs-input"
          type="number"
          min={0}
          step="any"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-lg font-bold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
        />

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">{reverse ? 'Kilograms (kg)' : 'Pounds (lbs)'}</p>
            <p data-testid="kg-primary-out" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {reverse ? `${result.kg.toFixed(3)} kg` : `${result.pounds.toFixed(3)} lbs`}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Grams (g)</p>
            <p data-testid="kg-grams" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {result.grams.toLocaleString(undefined, { maximumFractionDigits: 1 })} g
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Ounces (oz)</p>
            <p data-testid="kg-ounces" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {result.ounces.toLocaleString(undefined, { maximumFractionDigits: 2 })} oz
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Stones (st)</p>
            <p data-testid="kg-stones" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {result.stones.toFixed(3)} st
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">KG to Pounds Conversion Table (1–100 KG)</h3>
        <div className="max-h-80 overflow-y-auto rounded-xl border border-slate-200">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 text-slate-600">
              <tr className="border-b border-slate-200">
                <th className="px-3 py-2.5 font-semibold">KG</th>
                <th className="px-3 py-2.5 font-semibold">Pounds (lbs)</th>
                <th className="px-3 py-2.5 font-semibold">Grams (g)</th>
                <th className="px-3 py-2.5 font-semibold">Ounces (oz)</th>
                <th className="px-3 py-2.5 font-semibold">Stones (st)</th>
              </tr>
            </thead>
            <tbody data-testid="kg-table-body">
              {tableRows.map((row) => (
                <tr key={row.kg} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-2 font-bold text-[#0A1633]">{row.kg} kg</td>
                  <td className="px-3 py-2 font-semibold text-[#16A34A]">{row.pounds.toFixed(3)} lbs</td>
                  <td className="px-3 py-2 text-slate-700">{row.grams.toLocaleString()} g</td>
                  <td className="px-3 py-2 text-slate-700">{row.ounces.toLocaleString()} oz</td>
                  <td className="px-3 py-2 text-slate-700">{row.stones.toFixed(3)} st</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
