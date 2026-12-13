import React, { useMemo, useState } from 'react';
import { Check, Copy, Heart, Share2, Sparkles } from 'lucide-react';
import { calculateLoveCompatibility } from '../../engines/funBatch9Engine';

export const LoveCalculatorTool: React.FC = () => {
  const [name1, setName1] = useState('Aarav');
  const [name2, setName2] = useState('Meera');
  const [submitted, setSubmitted] = useState<{ a: string; b: string }>({ a: 'Aarav', b: 'Meera' });
  const [copied, setCopied] = useState(false);
  const [sharedNote, setSharedNote] = useState(false);

  const result = useMemo(
    () => calculateLoveCompatibility(submitted.a, submitted.b),
    [submitted],
  );

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted({ a: name1.trim(), b: name2.trim() });
  };

  const shareMessage =
    result.score > 0
      ? `Love Compatibility: ${submitted.a} + ${submitted.b} = ${result.score}% (${result.tier})! ${result.message}`
      : '';

  const handleCopy = async () => {
    if (!shareMessage) return;
    await navigator.clipboard.writeText(shareMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleShare = async () => {
    if (!shareMessage) return;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Love Compatibility Result',
          text: shareMessage,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(shareMessage);
    setSharedNote(true);
    setTimeout(() => setSharedNote(false), 1600);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <form
        onSubmit={handleCalculate}
        className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-4 items-end bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10"
      >
        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">First Name</span>
          <input
            type="text"
            data-testid="love-name-1"
            value={name1}
            onChange={(e) => {
              setName1(e.target.value);
              setSubmitted({ a: e.target.value.trim(), b: name2.trim() });
            }}
            placeholder="e.g. Romeo"
            className="mt-1 w-full h-11 px-3.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-medium text-[#0A1633]"
          />
        </label>

        <div className="hidden sm:flex h-11 w-11 items-center justify-center rounded-full bg-[#7C3AED]/10 text-[#7C3AED] mx-auto">
          <Heart className="w-5 h-5 fill-current" />
        </div>

        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Second Name</span>
          <input
            type="text"
            data-testid="love-name-2"
            value={name2}
            onChange={(e) => {
              setName2(e.target.value);
              setSubmitted({ a: name1.trim(), b: e.target.value.trim() });
            }}
            placeholder="e.g. Juliet"
            className="mt-1 w-full h-11 px-3.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-medium text-[#0A1633]"
          />
        </label>

        <div className="sm:col-span-3 flex justify-start">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-sm font-semibold cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#E5C158]" />
            <span>Calculate Love Score</span>
          </button>
        </div>
      </form>

      {/* Result Card */}
      <div className="rounded-2xl bg-[#0A1633] text-white p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-[#E5C158]">
              Deterministic Name-Letter Compatibility
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold">
              {submitted.a || 'Name 1'} &amp; {submitted.b || 'Name 2'}
            </h3>
            <p className="text-sm font-semibold text-purple-200">{result.tier}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-24 h-24 rounded-2xl bg-[#7C3AED] flex flex-col items-center justify-center border-2 border-[#E5C158]">
              <span data-testid="love-score" className="text-3xl font-extrabold tabular-nums">
                {result.score}%
              </span>
              <span className="text-[10px] uppercase tracking-wider text-purple-100 font-bold">
                Match
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="h-3 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#C9A227] via-[#E5C158] to-[#7C3AED] transition-all duration-500"
              style={{ width: `${result.score}%` }}
            />
          </div>
          <p data-testid="love-message" className="text-sm text-white/90 leading-relaxed pt-1">
            {result.message}
          </p>
        </div>

        {/* Trait Breakdown */}
        {result.score > 0 && (
          <div className="grid grid-cols-3 gap-3 pt-2">
            {(
              [
                ['Chemistry', result.traits.chemistry],
                ['Trust', result.traits.trust],
                ['Fun & Vibes', result.traits.fun],
              ] as const
            ).map(([label, val]) => (
              <div key={label} className="rounded-xl bg-white/8 border border-white/12 p-3 text-center">
                <div className="text-[11px] uppercase tracking-wider text-white/65 font-bold">{label}</div>
                <div className="mt-1 text-lg font-extrabold text-[#E5C158] tabular-nums">{val}%</div>
              </div>
            ))}
          </div>
        )}

        {result.sharedLetters.length > 0 && (
          <div className="text-xs text-white/75">
            Shared letters in both names:{' '}
            <strong className="text-[#E5C158] uppercase tracking-widest">
              {result.sharedLetters.join(', ')}
            </strong>
          </div>
        )}
      </div>

      {/* Copy & Share Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopy}
          disabled={!shareMessage}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white text-xs sm:text-sm font-semibold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#E5C158]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied Result!' : 'Copy Result'}</span>
        </button>
        <button
          type="button"
          onClick={handleShare}
          disabled={!shareMessage}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#B8911E] disabled:opacity-45 text-[#0A1633] text-xs sm:text-sm font-bold cursor-pointer"
        >
          <Share2 className="w-4 h-4" />
          <span>{sharedNote ? 'Copied to Share!' : 'Share Score'}</span>
        </button>
      </div>
    </div>
  );
};
