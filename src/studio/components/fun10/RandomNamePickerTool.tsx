import React, { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw, Share2, Shuffle, Trophy } from 'lucide-react';
import { cryptoShuffle } from '../../engines/funBatch9Engine';

const DEFAULT_NAMES = [
  'Aarav',
  'Priya',
  'Liam',
  'Sofia',
  'Noah',
  'Zara',
  'Kabir',
  'Maya',
  'Lucas',
  'Chloe',
].join('\n');

export const RandomNamePickerTool: React.FC = () => {
  const [rawInput, setRawInput] = useState(DEFAULT_NAMES);
  const [winnerCount, setWinnerCount] = useState(1);
  const [removeAfterPick, setRemoveAfterPick] = useState(false);
  const [isPicking, setIsPicking] = useState(false);
  const [rollingPreview, setRollingPreview] = useState<string | null>(null);
  const [winners, setWinners] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const parsedNames = useMemo(
    () =>
      rawInput
        .split(/[\n,;]+/)
        .map((s) => s.trim())
        .filter(Boolean),
    [rawInput],
  );

  const handlePick = () => {
    if (parsedNames.length === 0 || isPicking) return;
    const countToDraw = Math.max(1, Math.min(winnerCount, parsedNames.length));
    setIsPicking(true);

    // Quick suspense animation followed by genuine CSPRNG shuffle draw
    let ticks = 0;
    const interval = setInterval(() => {
      ticks += 1;
      const preview = cryptoShuffle(parsedNames)[0];
      setRollingPreview(preview);
      if (ticks >= 7) {
        clearInterval(interval);
        const shuffled = cryptoShuffle(parsedNames);
        const picked = shuffled.slice(0, countToDraw);
        setWinners(picked);
        setRollingPreview(null);
        setHistory((prev) => [...picked, ...prev].slice(0, 20));
        if (removeAfterPick) {
          const pickedSet = new Set(picked);
          let removedCount = 0;
          const remaining = parsedNames.filter((n) => {
            if (pickedSet.has(n) && removedCount < picked.length) {
              pickedSet.delete(n);
              removedCount += 1;
              return false;
            }
            return true;
          });
          setRawInput(remaining.join('\n'));
        }
        setIsPicking(false);
      }
    }, 55);
  };

  const handleCopy = async () => {
    if (winners.length === 0) return;
    await navigator.clipboard.writeText(winners.join(', '));
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const handleShare = async () => {
    if (winners.length === 0) return;
    const msg = `Random Name Picker Winner${winners.length > 1 ? 's' : ''}: ${winners.join(', ')}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Random Winner', text: msg });
        return;
      } catch {
        // Fallback
      }
    }
    await handleCopy();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Names Pool */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="name-picker-input" className="font-bold uppercase tracking-wider text-[#0A1633]">
              Enter Names (One Per Line or Comma-Separated)
            </label>
            <span className="font-bold text-[#7C3AED] tabular-nums">{parsedNames.length} entries</span>
          </div>
          <textarea
            id="name-picker-input"
            rows={9}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder="Paste participant names here..."
            className="w-full rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/60 p-4 text-sm leading-relaxed text-[#0A1633] focus:bg-white focus:border-[#7C3AED] focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF8F3] p-3.5 rounded-xl border border-[#0A1633]/10">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0A1633]">
              <span>Winners to draw:</span>
              <input
                type="number"
                min={1}
                max={Math.max(1, parsedNames.length)}
                value={winnerCount}
                onChange={(e) => setWinnerCount(Math.max(1, Number(e.target.value) || 1))}
                className="w-16 h-9 px-2 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-bold text-center tabular-nums"
              />
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0A1633] cursor-pointer">
              <input
                type="checkbox"
                checked={removeAfterPick}
                onChange={(e) => setRemoveAfterPick(e.target.checked)}
                className="accent-[#7C3AED] w-4 h-4"
              />
              <span>Remove winner after draw</span>
            </label>
          </div>
        </div>

        {/* Right: Winner Stage */}
        <div className="flex flex-col justify-between rounded-2xl bg-[#0A1633] text-white p-6 space-y-5">
          <div className="space-y-2 text-center py-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E5C158]">
              <Trophy className="w-4 h-4" />
              <span>CSPRNG Fair Draw Result</span>
            </div>

            {isPicking && rollingPreview ? (
              <div className="py-6 text-3xl sm:text-4xl font-extrabold text-[#E5C158] animate-pulse">
                {rollingPreview}
              </div>
            ) : winners.length > 0 ? (
              <div data-testid="picked-winners" className="py-4 flex flex-wrap items-center justify-center gap-2.5">
                {winners.map((w, i) => (
                  <span
                    key={`${w}-${i}`}
                    className="px-4 py-2 rounded-xl bg-[#7C3AED] border border-[#E5C158] text-xl sm:text-2xl font-extrabold text-white"
                  >
                    {w}
                  </span>
                ))}
              </div>
            ) : (
              <div className="py-6 text-sm text-white/70">
                Click &ldquo;Pick Random Name&rdquo; to draw a cryptographically fair winner.
              </div>
            )}
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={handlePick}
              disabled={parsedNames.length === 0 || isPicking}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#C9A227] hover:bg-[#B8911E] disabled:opacity-45 text-[#0A1633] font-extrabold text-sm cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
              <span>{isPicking ? 'Drawing...' : 'Pick Random Name'}</span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                disabled={winners.length === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-semibold text-white cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#E5C158]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Winner'}</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                disabled={winners.length === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-semibold text-white cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setWinners([]);
                  setHistory([]);
                }}
                disabled={history.length === 0 && winners.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-semibold text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Log</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Draw History */}
      {history.length > 0 && (
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[#0A1633]/65">
            Recent Draw History ({history.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {history.map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="px-2.5 py-1 rounded-lg bg-white border border-[#0A1633]/15 text-xs font-semibold text-[#0A1633]"
              >
                #{history.length - idx}: {item}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
