import React, { useState } from 'react';
import { Check, Coins, Copy, RotateCcw, Share2 } from 'lucide-react';
import { cryptoRandomInt } from '../../engines/funBatch9Engine';

type CoinSide = 'Heads' | 'Tails';

export const CoinFlipTool: React.FC = () => {
  const [side, setSide] = useState<CoinSide>('Heads');
  const [flipping, setFlipping] = useState(false);
  const [headsCount, setHeadsCount] = useState(0);
  const [tailsCount, setTailsCount] = useState(0);
  const [history, setHistory] = useState<CoinSide[]>([]);
  const [copied, setCopied] = useState(false);

  const flipCoin = (times = 1) => {
    if (flipping) return;
    setFlipping(true);

    let ticks = 0;
    const timer = setInterval(() => {
      ticks += 1;
      setSide(ticks % 2 === 0 ? 'Heads' : 'Tails');
      if (ticks >= 6) {
        clearInterval(timer);
        const batch: CoinSide[] = Array.from({ length: times }, () =>
          cryptoRandomInt(0, 1) === 0 ? 'Heads' : 'Tails',
        );
        const last = batch[batch.length - 1];
        const hAdded = batch.filter((s) => s === 'Heads').length;
        const tAdded = batch.length - hAdded;
        setSide(last);
        setHeadsCount((c) => c + hAdded);
        setTailsCount((c) => c + tAdded);
        setHistory((prev) => [...batch.reverse(), ...prev].slice(0, 24));
        setFlipping(false);
      }
    }, 55);
  };

  const totalFlips = headsCount + tailsCount;
  const headsPct = totalFlips > 0 ? Math.round((headsCount / totalFlips) * 100) : 50;
  const tailsPct = totalFlips > 0 ? 100 - headsPct : 50;

  const handleCopy = async () => {
    const text = `Coin Flip Result: ${side} (Session Tally — Heads: ${headsCount}, Tails: ${tailsCount})`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const handleShare = async () => {
    const text = `Coin Flip landed on ${side}!`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Coin Flip Result', text });
        return;
      } catch {
        // Fallback
      }
    }
    await handleCopy();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Coin Stage */}
      <div className="rounded-2xl bg-[#0A1633] text-white p-6 sm:p-10 text-center space-y-6">
        <div className="text-xs font-bold uppercase tracking-wider text-[#E5C158]">
          CSPRNG 50 / 50 Fair Coin Toss
        </div>

        <div className="flex justify-center py-2">
          <button
            type="button"
            onClick={() => flipCoin(1)}
            aria-label="Flip coin"
            className={`w-36 h-36 sm:w-40 sm:h-40 rounded-full border-4 flex flex-col items-center justify-center shadow-xl cursor-pointer transition-all duration-200 ${
              flipping ? 'scale-y-50 rotate-180' : 'scale-y-100 rotate-0'
            } ${
              side === 'Heads'
                ? 'bg-gradient-to-br from-[#E5C158] to-[#B8911E] border-white text-[#0A1633]'
                : 'bg-gradient-to-br from-[#7C3AED] to-[#5B21B6] border-[#E5C158] text-white'
            }`}
          >
            <Coins className="w-8 h-8 mb-1" />
            <span data-testid="coin-result" className="font-display text-2xl sm:text-3xl font-extrabold tracking-wide">
              {side}
            </span>
          </button>
        </div>

        {/* Flip Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            data-testid="coin-flip-btn"
            disabled={flipping}
            onClick={() => flipCoin(1)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C9A227] hover:bg-[#B8911E] disabled:opacity-50 text-[#0A1633] text-sm font-extrabold cursor-pointer"
          >
            <Coins className="w-4 h-4" />
            <span>{flipping ? 'Flipping...' : 'Flip Coin'}</span>
          </button>
          <button
            type="button"
            disabled={flipping}
            onClick={() => flipCoin(5)}
            className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
          >
            Flip 5x
          </button>
          <button
            type="button"
            disabled={flipping}
            onClick={() => flipCoin(10)}
            className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
          >
            Flip 10x
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#E5C158]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
        </div>
      </div>

      {/* Live Tally */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4 text-center">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">Heads</div>
          <div className="mt-1 text-2xl font-extrabold text-[#9A7812] tabular-nums">
            {headsCount} <span className="text-xs font-semibold text-[#0A1633]/55">({headsPct}%)</span>
          </div>
        </div>
        <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4 text-center">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">Tails</div>
          <div className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {tailsCount} <span className="text-xs font-semibold text-[#0A1633]/55">({tailsPct}%)</span>
          </div>
        </div>
        <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4 text-center">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">Total Flips</div>
          <div data-testid="coin-total" className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {totalFlips}
          </div>
        </div>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0A1633]/65">
              Recent Tosses
            </span>
            <button
              type="button"
              onClick={() => {
                setHeadsCount(0);
                setTailsCount(0);
                setHistory([]);
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-rose-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Tally
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {history.map((h, i) => (
              <span
                key={i}
                className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                  h === 'Heads'
                    ? 'bg-[#C9A227]/20 text-[#9A7812]'
                    : 'bg-[#7C3AED]/15 text-[#6D28D9]'
                }`}
              >
                {h}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
