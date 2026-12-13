import React, { useState } from 'react';
import { Check, Copy, Dices, RotateCcw, Share2 } from 'lucide-react';
import { cryptoRandomInt } from '../../engines/funBatch9Engine';

const PIP_COORDS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
};

const DieFaceSvg: React.FC<{ value: number; rolling: boolean }> = ({ value, rolling }) => {
  const pips = PIP_COORDS[value] || PIP_COORDS[1];
  return (
    <div
      className={`w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white border-2 border-[#C9A227] shadow-lg flex items-center justify-center transition-transform duration-200 ${
        rolling ? 'scale-105 rotate-12' : 'scale-100 rotate-0'
      }`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full" aria-label={`Die showing ${value}`}>
        {pips.map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={9}
            fill={value === 1 || value === 6 ? '#7C3AED' : '#0A1633'}
          />
        ))}
      </svg>
    </div>
  );
};

export const DiceRollerTool: React.FC = () => {
  const [diceCount, setDiceCount] = useState(1);
  const [values, setValues] = useState<number[]>(() => [cryptoRandomInt(1, 6)]);
  const [rolling, setRolling] = useState(false);
  const [history, setHistory] = useState<Array<{ rolls: number[]; total: number }>>([]);
  const [copied, setCopied] = useState(false);

  const rollDice = (countOverride?: number) => {
    if (rolling) return;
    const qty = countOverride ?? diceCount;
    setRolling(true);

    let ticks = 0;
    const timer = setInterval(() => {
      ticks += 1;
      const temp = Array.from({ length: qty }, () => cryptoRandomInt(1, 6));
      setValues(temp);
      if (ticks >= 6) {
        clearInterval(timer);
        const finalRolls = Array.from({ length: qty }, () => cryptoRandomInt(1, 6));
        const total = finalRolls.reduce((a, b) => a + b, 0);
        setValues(finalRolls);
        setHistory((prev) => [{ rolls: finalRolls, total }, ...prev].slice(0, 15));
        setRolling(false);
      }
    }, 55);
  };

  const totalSum = values.reduce((a, b) => a + b, 0);

  const handleCopy = async () => {
    const text =
      values.length === 1
        ? `Dice Roll: ${values[0]}`
        : `Dice Roll (${values.length} dice): [${values.join(', ')}] — Total: ${totalSum}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const handleShare = async () => {
    const text =
      values.length === 1
        ? `I rolled a ${values[0]}!`
        : `I rolled ${values.join(' + ')} = ${totalSum}!`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Dice Roller Result', text });
        return;
      } catch {
        // Fallback
      }
    }
    await handleCopy();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Dice Count Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0A1633]/70 mr-1">
            Number of Dice (D6):
          </span>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => {
                setDiceCount(n);
                setValues(Array.from({ length: n }, () => cryptoRandomInt(1, 6)));
              }}
              className={`w-9 h-9 rounded-lg text-xs font-bold border cursor-pointer tabular-nums ${
                diceCount === n
                  ? 'bg-[#0A1633] text-white border-[#0A1633]'
                  : 'bg-white text-[#0A1633] border-[#0A1633]/15'
              }`}
            >
              {n}
            </button>
          ))}
        </div>

        <button
          type="button"
          data-testid="dice-roll-btn"
          disabled={rolling}
          onClick={() => rollDice()}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-50 text-white text-sm font-bold cursor-pointer"
        >
          <Dices className="w-4 h-4 text-[#E5C158]" />
          <span>{rolling ? 'Rolling...' : `Roll ${diceCount === 1 ? 'Die' : `${diceCount} Dice`}`}</span>
        </button>
      </div>

      {/* Animated Dice Table */}
      <div className="rounded-2xl bg-[#0A1633] text-white p-6 sm:p-10 text-center space-y-6">
        <div className="text-xs font-bold uppercase tracking-wider text-[#E5C158]">
          CSPRNG 1–6 Fair Dice Roll
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5 py-2">
          {values.map((v, i) => (
            <div key={i} onClick={() => rollDice()} className="cursor-pointer">
              <DieFaceSvg value={v} rolling={rolling} />
            </div>
          ))}
        </div>

        <div className="space-y-1">
          <div className="text-xs uppercase tracking-wider text-white/65 font-semibold">
            {values.length === 1 ? 'Rolled Value' : 'Combined Total'}
          </div>
          <div data-testid="dice-value" className="text-4xl font-extrabold text-[#E5C158] tabular-nums">
            {totalSum}
          </div>
          {values.length > 1 && (
            <div className="text-xs text-purple-200 tabular-nums">
              Individual dice: {values.join(' · ')}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => rollDice()}
            disabled={rolling}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#B8911E] text-[#0A1633] text-xs sm:text-sm font-extrabold cursor-pointer"
          >
            <Dices className="w-4 h-4" />
            <span>Roll Again</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#E5C158]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
        </div>
      </div>

      {/* Roll History */}
      {history.length > 0 && (
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0A1633]/65">
              Recent Rolls ({history.length})
            </span>
            <button
              type="button"
              onClick={() => setHistory([])}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-rose-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {history.map((h, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-lg bg-white border border-[#0A1633]/15 text-xs font-bold text-[#0A1633] tabular-nums"
              >
                {h.rolls.length === 1 ? h.total : `[${h.rolls.join('+')}] = ${h.total}`}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
