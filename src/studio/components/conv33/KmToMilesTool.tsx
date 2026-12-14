import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRightLeft, Check, Copy, FileSpreadsheet, Ruler } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile } from './conv33Export';

const MILES_PER_KM = 0.621371;
const FEET_PER_METER = 3.28084;

export const KmToMilesTool: React.FC = () => {
  const [value, setValue] = useState<string>('10');
  const [reverse, setReverse] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    const num = Number(value);
    const valid = value.trim() !== '' && Number.isFinite(num) && num >= 0;
    const safeVal = valid ? num : 0;

    const km = reverse ? safeVal / MILES_PER_KM : safeVal;
    const miles = reverse ? safeVal : safeVal * MILES_PER_KM;
    const meters = km * 1000;
    const feet = meters * FEET_PER_METER;

    return { valid, inputNum: safeVal, km, miles, meters, feet };
  }, [value, reverse]);

  const tableRows = useMemo(() => {
    return Array.from({ length: 100 }, (_, i) => {
      const k = i + 1;
      const mi = k * MILES_PER_KM;
      return {
        km: k,
        miles: Number(mi.toFixed(4)),
        meters: k * 1000,
        feet: Number((k * 1000 * FEET_PER_METER).toFixed(1)),
      };
    });
  }, []);

  useEffect(() => {
    setCopied(false);
  }, [value, reverse]);

  const handleCopy = async () => {
    const summary = reverse
      ? `${result.miles.toFixed(4)} Miles = ${result.km.toFixed(4)} KM (${result.meters.toFixed(1)} m, ${result.feet.toFixed(1)} ft)`
      : `${result.km} KM = ${result.miles.toFixed(6)} Miles (${result.meters.toFixed(1)} m, ${result.feet.toFixed(1)} ft)`;
    const ok = await copyTextToClipboard(summary);
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Kilometers (KM)', 'Miles (mi)', 'Meters (m)', 'Feet (ft)'],
      ...tableRows.map((row) => [row.km, row.miles, row.meters, row.feet]),
    ];
    downloadCsvFile('km-to-miles-table-1-100.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Ruler className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">
                {reverse ? 'Miles to Kilometers (KM)' : 'Kilometers (KM) to Miles'} Converter
              </h2>
              <p className="text-xs text-slate-500">Exact factor: 1 KM = 0.621371 Miles • Includes Meters, Feet &amp; 1–100 KM reference table</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setReverse((r) => !r)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-amber-50 px-3 py-2 text-xs font-bold text-[#0A1633] hover:bg-amber-100"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
              {reverse ? 'Switch to KM → Miles' : 'Reverse: Miles → KM'}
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

        <label htmlFor="km-miles-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
          {reverse ? 'Distance in Miles (mi)' : 'Distance in Kilometers (KM)'}
        </label>
        <input
          id="km-miles-input"
          type="number"
          min={0}
          step="any"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-lg font-bold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
        />

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">{reverse ? 'Kilometers (KM)' : 'Miles (mi)'}</p>
            <p data-testid="km-primary-out" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {reverse ? `${result.km.toFixed(4)} km` : `${result.miles.toFixed(4)} mi`}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Meters (m)</p>
            <p data-testid="km-meters" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {result.meters.toLocaleString(undefined, { maximumFractionDigits: 2 })} m
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Feet (ft)</p>
            <p data-testid="km-feet" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {result.feet.toLocaleString(undefined, { maximumFractionDigits: 2 })} ft
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">KM to Miles Conversion Table (1–100 KM)</h3>
        <div className="max-h-80 overflow-y-auto rounded-xl border border-slate-200">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 text-slate-600">
              <tr className="border-b border-slate-200">
                <th className="px-3 py-2.5 font-semibold">KM</th>
                <th className="px-3 py-2.5 font-semibold">Miles</th>
                <th className="px-3 py-2.5 font-semibold">Meters</th>
                <th className="px-3 py-2.5 font-semibold">Feet</th>
              </tr>
            </thead>
            <tbody data-testid="km-table-body">
              {tableRows.map((row) => (
                <tr key={row.km} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-2 font-bold text-[#0A1633]">{row.km} km</td>
                  <td className="px-3 py-2 font-semibold text-[#16A34A]">{row.miles.toFixed(4)} mi</td>
                  <td className="px-3 py-2 text-slate-700">{row.meters.toLocaleString()} m</td>
                  <td className="px-3 py-2 text-slate-700">{row.feet.toLocaleString()} ft</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
