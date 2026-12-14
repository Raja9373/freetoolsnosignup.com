import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, RefreshCw } from 'lucide-react';
import { downloadCsvFile } from './seo25Export';

function cryptoRandomInt(min: number, max: number): number {
  const span = max - min + 1;
  if (span <= 1) return min;
  const maxUint32 = 0xffffffff;
  const limit = maxUint32 - ((maxUint32 + 1) % span);
  const buf = new Uint32Array(1);
  let val = 0;
  do {
    window.crypto.getRandomValues(buf);
    val = buf[0];
  } while (val > limit);
  return min + (val % span);
}

function generateCryptoNumbers(
  min: number,
  max: number,
  count: number,
  allowDuplicates: boolean,
  sortAsc: boolean,
): { error: string | null; numbers: number[] } {
  if (!Number.isInteger(min) || !Number.isInteger(max)) {
    return { error: 'Min and Max must be whole integers.', numbers: [] };
  }
  if (min > max) {
    return { error: 'Min cannot be greater than Max.', numbers: [] };
  }
  const clampedCount = Math.max(1, Math.min(100, Math.floor(count)));
  const rangeSize = max - min + 1;
  if (!allowDuplicates && clampedCount > rangeSize) {
    return {
      error: `Cannot generate ${clampedCount} unique numbers in range ${min}–${max} (only ${rangeSize} available).`,
      numbers: [],
    };
  }

  let list: number[] = [];
  if (allowDuplicates) {
    for (let i = 0; i < clampedCount; i += 1) {
      list.push(cryptoRandomInt(min, max));
    }
  } else if (rangeSize <= 2000) {
    // Fisher-Yates partial shuffle with crypto.getRandomValues
    const pool: number[] = [];
    for (let v = min; v <= max; v += 1) pool.push(v);
    for (let i = 0; i < clampedCount; i += 1) {
      const j = cryptoRandomInt(i, pool.length - 1);
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    list = pool.slice(0, clampedCount);
  } else {
    const picked = new Set<number>();
    while (picked.size < clampedCount) {
      picked.add(cryptoRandomInt(min, max));
    }
    list = Array.from(picked);
  }

  if (sortAsc) {
    list.sort((a, b) => a - b);
  }
  return { error: null, numbers: list };
}

export const RandomNumberGeneratorTool: React.FC = () => {
  const [minVal, setMinVal] = useState(1);
  const [maxVal, setMaxVal] = useState(100);
  const [count, setCount] = useState(10);
  const [allowDuplicates, setAllowDuplicates] = useState(true);
  const [sortAsc, setSortAsc] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [copied, setCopied] = useState(false);

  const generated = useMemo(
    () => generateCryptoNumbers(minVal, maxVal, count, allowDuplicates, sortAsc),
    [minVal, maxVal, count, allowDuplicates, sortAsc, nonce],
  );

  const stats = useMemo(() => {
    const nums = generated.numbers;
    if (nums.length === 0) {
      return { sum: 0, avg: 0, min: 0, max: 0 };
    }
    let sum = 0;
    let lo = nums[0];
    let hi = nums[0];
    for (const n of nums) {
      sum += n;
      if (n < lo) lo = n;
      if (n > hi) hi = n;
    }
    return { sum, avg: sum / nums.length, min: lo, max: hi };
  }, [generated.numbers]);

  useEffect(() => {
    setCopied(false);
  }, [generated.numbers]);

  const handleCopy = async () => {
    if (generated.numbers.length === 0) return;
    try {
      await navigator.clipboard.writeText(generated.numbers.join(', '));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadCsv = () => {
    if (generated.numbers.length === 0) return;
    const rows: Array<Array<string | number>> = [
      ['Index', 'Random Number'],
      ...generated.numbers.map((n, idx) => [idx + 1, n]),
    ];
    downloadCsvFile('random-numbers.csv', rows);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Sum</p>
          <p data-testid="rng-sum" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {stats.sum}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Average</p>
          <p data-testid="rng-avg" className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {generated.numbers.length > 0 ? stats.avg.toFixed(2) : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Min Rolled</p>
          <p data-testid="rng-min" className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {generated.numbers.length > 0 ? stats.min : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Max Rolled</p>
          <p data-testid="rng-max" className="mt-1 text-2xl font-extrabold text-[#16A34A] tabular-nums">
            {generated.numbers.length > 0 ? stats.max : '—'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="block space-y-1.5">
          <span className="text-xs font-bold text-[#0A1633]">Minimum Value</span>
          <input
            type="number"
            aria-label="Minimum Value"
            value={minVal}
            onChange={(e) => setMinVal(Number(e.target.value))}
            className="w-full h-11 px-3.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-sm text-[#0A1633]"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-bold text-[#0A1633]">Maximum Value</span>
          <input
            type="number"
            aria-label="Maximum Value"
            value={maxVal}
            onChange={(e) => setMaxVal(Number(e.target.value))}
            className="w-full h-11 px-3.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-sm text-[#0A1633]"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-bold text-[#0A1633]">Count (1–100)</span>
          <input
            type="number"
            min={1}
            max={100}
            aria-label="Number Count"
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
            className="w-full h-11 px-3.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-sm text-[#0A1633]"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
        <div className="flex flex-wrap items-center gap-5">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A1633] cursor-pointer">
            <input
              type="checkbox"
              checked={allowDuplicates}
              onChange={(e) => setAllowDuplicates(e.target.checked)}
              className="w-4 h-4 accent-[#7C3AED]"
            />
            <span>Allow Duplicates</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A1633] cursor-pointer">
            <input
              type="checkbox"
              checked={sortAsc}
              onChange={(e) => setSortAsc(e.target.checked)}
              className="w-4 h-4 accent-[#7C3AED]"
            />
            <span>Sort Ascending</span>
          </label>
        </div>

        <button
          type="button"
          onClick={() => setNonce((n) => n + 1)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Generate Numbers</span>
        </button>
      </div>

      {generated.error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900">
          {generated.error}
        </div>
      )}

      {/* Results List */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
        <p className="text-xs font-bold text-[#0A1633]/70 uppercase tracking-wide">
          Cryptographically Random Results (crypto.getRandomValues)
        </p>
        <div data-testid="rng-list" className="flex flex-wrap gap-2">
          {generated.numbers.map((num, idx) => (
            <span
              key={`${idx}-${num}`}
              className="px-3 py-1.5 rounded-lg bg-white border border-[#0A1633]/15 font-mono text-sm font-bold text-[#0A1633] tabular-nums"
            >
              {num}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={generated.numbers.length === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Numbers Copied' : 'Copy List'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadCsv}
          disabled={generated.numbers.length === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download CSV</span>
        </button>
      </div>
    </div>
  );
};
