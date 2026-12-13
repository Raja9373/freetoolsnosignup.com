import React, { useState } from 'react';
import { Check, Copy, Hash, RotateCcw, Share2 } from 'lucide-react';
import { cryptoRandomInt } from '../../engines/funBatch9Engine';

export const RandomNumberGeneratorTool: React.FC = () => {
  const [minVal, setMinVal] = useState(1);
  const [maxVal, setMaxVal] = useState(100);
  const [count, setCount] = useState(1);
  const [uniqueOnly, setUniqueOnly] = useState(true);
  const [results, setResults] = useState<number[]>(() => [cryptoRandomInt(1, 100)]);
  const [history, setHistory] = useState<number[][]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    setError(null);
    const lo = Math.min(minVal, maxVal);
    const hi = Math.max(minVal, maxVal);
    const span = hi - lo + 1;
    const qty = Math.max(1, Math.min(50, count));

    if (uniqueOnly && qty > span) {
      setError(`Cannot draw ${qty} unique numbers from a range of only ${span} integers.`);
      return;
    }

    const drawn: number[] = [];
    if (uniqueOnly) {
      const used = new Set<number>();
      while (drawn.length < qty) {
        const n = cryptoRandomInt(lo, hi);
        if (!used.has(n)) {
          used.add(n);
          drawn.push(n);
        }
      }
    } else {
      for (let i = 0; i < qty; i++) {
        drawn.push(cryptoRandomInt(lo, hi));
      }
    }

    setResults(drawn);
    setHistory((prev) => [drawn, ...prev].slice(0, 12));
  };

  const handleCopy = async () => {
    if (results.length === 0) return;
    await navigator.clipboard.writeText(results.join(', '));
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const handleShare = async () => {
    const msg = `Random Number (${Math.min(minVal, maxVal)}–${Math.max(minVal, maxVal)}): ${results.join(', ')}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Random Number Result', text: msg });
        return;
      } catch {
        // Fallback
      }
    }
    await handleCopy();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Minimum Value</span>
          <input
            type="number"
            data-testid="rng-min"
            value={minVal}
            onChange={(e) => setMinVal(Number(e.target.value))}
            className="mt-1 w-full h-11 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-bold text-[#0A1633] tabular-nums"
          />
        </label>
        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Maximum Value</span>
          <input
            type="number"
            data-testid="rng-max"
            value={maxVal}
            onChange={(e) => setMaxVal(Number(e.target.value))}
            className="mt-1 w-full h-11 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-bold text-[#0A1633] tabular-nums"
          />
        </label>
        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">How Many Numbers (1–50)</span>
          <input
            type="number"
            min={1}
            max={50}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
            className="mt-1 w-full h-11 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-bold text-[#0A1633] tabular-nums"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0A1633] cursor-pointer">
          <input
            type="checkbox"
            checked={uniqueOnly}
            onChange={(e) => setUniqueOnly(e.target.checked)}
            className="accent-[#7C3AED] w-4 h-4"
          />
          <span>No duplicates (unique numbers only)</span>
        </label>

        <button
          type="button"
          data-testid="rng-generate-btn"
          onClick={handleGenerate}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-sm font-bold cursor-pointer"
        >
          <Hash className="w-4 h-4 text-[#E5C158]" />
          <span>Generate Random Number</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-800">
          {error}
        </div>
      )}

      {/* Result Showcase */}
      <div className="rounded-2xl bg-[#0A1633] text-white p-6 sm:p-8 text-center space-y-4">
        <div className="text-xs font-bold uppercase tracking-wider text-[#E5C158]">
          Unbiased CSPRNG Output ({Math.min(minVal, maxVal)} – {Math.max(minVal, maxVal)})
        </div>
        <div data-testid="rng-output" className="flex flex-wrap items-center justify-center gap-3">
          {results.map((num, idx) => (
            <span
              key={`${num}-${idx}`}
              className="min-w-[84px] px-5 py-3 rounded-2xl bg-[#7C3AED] border border-[#E5C158] text-3xl sm:text-4xl font-extrabold text-white tabular-nums"
            >
              {num}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#E5C158]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy Result'}</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C9A227] hover:bg-[#B8911E] text-xs font-bold text-[#0A1633] cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setHistory([])}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>
      </div>

      {history.length > 0 && (
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[#0A1633]/65">
            Previous Draws
          </div>
          <div className="flex flex-wrap gap-2">
            {history.map((row, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-lg bg-white border border-[#0A1633]/15 text-xs font-bold text-[#0A1633] tabular-nums"
              >
                {row.join(', ')}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
