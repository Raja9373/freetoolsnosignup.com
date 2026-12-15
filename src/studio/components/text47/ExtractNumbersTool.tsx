import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Hash } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile } from './text47Export';

type SortOrder = 'asc' | 'desc' | 'original';

const SAMPLE_TEXT = `Invoice #1042: Web Design 1250.50, Hosting 99.95, Discount -150, Tax 180.25.
Previous balance: 420.00. Total items: 4.`;

function fmtNum(n: number): string {
  if (!Number.isFinite(n)) return '0';
  return Number.isInteger(n) ? String(n) : Number(n.toFixed(4)).toString();
}

export const ExtractNumbersTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_TEXT);
  const [includeNegatives, setIncludeNegatives] = useState<boolean>(true);
  const [uniqueOnly, setUniqueOnly] = useState<boolean>(false);
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const regex = includeNegatives ? /-?\d+(?:\.\d+)?/g : /\d+(?:\.\d+)?/g;
    const rawMatches = input.match(regex) || [];
    let numbers = rawMatches.map((m) => Number(m)).filter((n) => Number.isFinite(n));

    if (uniqueOnly) {
      numbers = Array.from(new Set(numbers));
    }

    const sorted =
      sortOrder === 'asc'
        ? [...numbers].sort((a, b) => a - b)
        : sortOrder === 'desc'
          ? [...numbers].sort((a, b) => b - a)
          : numbers;

    const count = sorted.length;
    const sum = sorted.reduce((acc, v) => acc + v, 0);
    const avg = count > 0 ? sum / count : 0;
    const min = count > 0 ? Math.min(...sorted) : 0;
    const max = count > 0 ? Math.max(...sorted) : 0;
    const outputText = sorted.map(fmtNum).join('\n');

    return { sorted, count, sum, avg, min, max, outputText };
  }, [input, includeNegatives, uniqueOnly, sortOrder]);

  const handleCopy = async () => {
    if (!calc.outputText) return;
    const summary = [
      `Count: ${calc.count}`,
      `Sum: ${fmtNum(calc.sum)}`,
      `Average: ${fmtNum(calc.avg)}`,
      `Min: ${fmtNum(calc.min)} | Max: ${fmtNum(calc.max)}`,
      '---',
      calc.outputText,
    ].join('\n');
    if (await copyTextToClipboard(summary)) setCopied(true);
  };

  const handleDownloadCsv = () => {
    if (calc.sorted.length === 0) return;
    const rows: Array<Array<string | number>> = [
      ['Index', 'Number'],
      ...calc.sorted.map((n, i) => [i + 1, fmtNum(n)]),
      ['', ''],
      ['Count', calc.count],
      ['Sum', fmtNum(calc.sum)],
      ['Average', fmtNum(calc.avg)],
      ['Min', fmtNum(calc.min)],
      ['Max', fmtNum(calc.max)],
    ];
    downloadCsvFile('extracted-numbers.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Hash className="w-5 h-5 text-indigo-600" />
            Extract Numbers from Text
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Extract all integers, decimals, and negative values from text with instant Sum, Average, Count, Min/Max, and CSV export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            {([
              { id: 'asc' as const, label: 'Sort Ascending' },
              { id: 'desc' as const, label: 'Sort Descending' },
              { id: 'original' as const, label: 'Original Order' },
            ]).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setSortOrder(opt.id);
                  setCopied(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  sortOrder === opt.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={includeNegatives}
              onChange={(e) => {
                setIncludeNegatives(e.target.checked);
                setCopied(false);
              }}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Include negative signs (-)
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={uniqueOnly}
              onChange={(e) => {
                setUniqueOnly(e.target.checked);
                setCopied(false);
              }}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Unique numbers only
          </label>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Count</p>
            <p className="text-xl font-black text-slate-900" data-testid="en-count">
              {calc.count}
            </p>
          </div>
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3">
            <p className="text-[11px] font-semibold uppercase text-indigo-700">Sum</p>
            <p className="text-xl font-black text-indigo-900" data-testid="en-sum">
              {fmtNum(calc.sum)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Average</p>
            <p className="text-xl font-black text-slate-900" data-testid="en-avg">
              {fmtNum(calc.avg)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Min / Max</p>
            <p className="text-base font-black text-slate-900">
              {fmtNum(calc.min)} / {fmtNum(calc.max)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label htmlFor="en-in" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Source Text
            </label>
            <textarea
              id="en-in"
              rows={7}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 font-mono focus:border-indigo-500 focus:outline-none"
              placeholder="Paste text containing numbers..."
            />
          </div>
          <div>
            <label htmlFor="en-out" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Extracted Numbers ({calc.count})
            </label>
            <textarea
              id="en-out"
              rows={7}
              readOnly
              value={calc.outputText}
              data-testid="en-output"
              className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 text-sm text-slate-900 font-mono focus:outline-none"
              placeholder="No numbers found."
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={calc.count === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Results' : 'Copy Results'}
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={calc.count === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Download CSV
          </button>
        </div>
      </div>
    </div>
  );
};
