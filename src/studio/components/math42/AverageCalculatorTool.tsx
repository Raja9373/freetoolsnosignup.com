import React, { useMemo, useState } from 'react';
import { BarChart3, Check, Copy, Download } from 'lucide-react';
import { cleanNum, copyTextToClipboard, downloadCsvFile } from './math42Export';

export const AverageCalculatorTool: React.FC = () => {
  const [rawInput, setRawInput] = useState<string>('12, 18, 25, 18, 30, 42, 18, 37');
  const [copied, setCopied] = useState<boolean>(false);

  const stats = useMemo(() => {
    const tokens = rawInput
      .split(/[,\s;\n]+/)
      .map((t) => t.trim())
      .filter(Boolean);

    if (tokens.length === 0) {
      return { error: 'Paste at least one number separated by commas, spaces, or new lines.' };
    }

    const nums: number[] = [];
    for (const tok of tokens) {
      const val = Number(tok);
      if (!Number.isFinite(val)) {
        return { error: `Invalid numeric entry: "${tok}".` };
      }
      nums.push(val);
    }

    const count = nums.length;
    const sum = nums.reduce((acc, v) => acc + v, 0);
    const mean = sum / count;
    const sorted = [...nums].sort((a, b) => a - b);
    const min = sorted[0];
    const max = sorted[count - 1];
    const range = max - min;

    const mid = Math.floor(count / 2);
    const median = count % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;

    const freq = new Map<number, number>();
    let maxFreq = 0;
    for (const n of sorted) {
      const c = (freq.get(n) || 0) + 1;
      freq.set(n, c);
      if (c > maxFreq) maxFreq = c;
    }
    const modes =
      maxFreq <= 1
        ? []
        : Array.from(freq.entries())
            .filter(([, c]) => c === maxFreq)
            .map(([val]) => val);

    const modeLabel =
      modes.length === 0
        ? 'No Mode (all unique)'
        : `${modes.map((m) => cleanNum(m, 4)).join(', ')} (${maxFreq}×)`;

    return {
      error: null,
      count,
      sum,
      mean,
      median,
      modeLabel,
      range,
      min,
      max,
      sorted,
    };
  }, [rawInput]);

  const handleCopy = async () => {
    if (stats.error) return;
    const lines = [
      'Average & Descriptive Statistics Report',
      '=======================================',
      `Count: ${stats.count}`,
      `Sum: ${cleanNum(stats.sum!, 6)}`,
      `Mean (Average): ${cleanNum(stats.mean!, 6)}`,
      `Median: ${cleanNum(stats.median!, 6)}`,
      `Mode: ${stats.modeLabel}`,
      `Range: ${cleanNum(stats.range!, 6)} (Min: ${cleanNum(stats.min!, 6)}, Max: ${cleanNum(stats.max!, 6)})`,
      `Sorted List: ${stats.sorted!.map((n) => cleanNum(n, 6)).join(', ')}`,
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    if (ok) setCopied(true);
  };

  const handleDownloadCsv = () => {
    if (stats.error) return;
    const rows: Array<Array<string | number>> = [
      ['Metric', 'Value'],
      ['Count', stats.count!],
      ['Sum', cleanNum(stats.sum!, 6)],
      ['Mean (Average)', cleanNum(stats.mean!, 6)],
      ['Median', cleanNum(stats.median!, 6)],
      ['Mode', stats.modeLabel!],
      ['Range', cleanNum(stats.range!, 6)],
      ['Minimum', cleanNum(stats.min!, 6)],
      ['Maximum', cleanNum(stats.max!, 6)],
      ['Sorted List', stats.sorted!.map((n) => cleanNum(n, 6)).join(' ')],
    ];
    downloadCsvFile('average-statistics.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            Average Calculator (Mean, Median, Mode, Range & Sum)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Paste any list of numbers separated by commas, spaces, or lines for instant Mean, Median, Mode, Range, Sum, Count, and Sorted values.
          </p>
        </div>

        <div>
          <label htmlFor="avg-input" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Numbers Dataset
          </label>
          <textarea
            id="avg-input"
            rows={4}
            value={rawInput}
            onChange={(e) => {
              setRawInput(e.target.value);
              setCopied(false);
            }}
            placeholder="e.g. 10, 20, 30, 40"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {stats.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {stats.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-semibold uppercase text-indigo-700">Mean (Average)</p>
                <p className="text-2xl sm:text-3xl font-extrabold font-mono text-indigo-950 mt-1" data-testid="mean-value">
                  {cleanNum(stats.mean!, 6)}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-semibold uppercase text-emerald-700">Median</p>
                <p className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-950 mt-1">
                  {cleanNum(stats.median!, 6)}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-600">Mode</p>
                <p className="text-lg font-extrabold font-mono text-slate-900 mt-1.5">{stats.modeLabel}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-semibold uppercase text-slate-500">Range (Max − Min)</p>
                <p className="text-xl font-extrabold font-mono text-slate-900 mt-1">{cleanNum(stats.range!, 6)}</p>
                <p className="text-[11px] text-slate-500">Min: {cleanNum(stats.min!)} | Max: {cleanNum(stats.max!)}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-semibold uppercase text-slate-500">Sum</p>
                <p className="text-xl font-extrabold font-mono text-slate-900 mt-1">{cleanNum(stats.sum!, 6)}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-semibold uppercase text-slate-500">Count</p>
                <p className="text-xl font-extrabold font-mono text-slate-900 mt-1">{stats.count}</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
              <p className="text-xs font-bold uppercase text-slate-600">Sorted List (Ascending)</p>
              <p className="font-mono text-xs sm:text-sm text-slate-800 break-words bg-white border border-slate-200 rounded-lg p-3">
                {stats.sorted!.map((n) => cleanNum(n, 6)).join(', ')}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Stats' : 'Copy Stats'}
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
