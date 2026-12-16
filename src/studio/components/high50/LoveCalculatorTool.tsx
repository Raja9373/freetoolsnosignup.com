import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Heart, Sparkles } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high50Export';

function computeDeterministicScore(a: string, b: string): number {
  const pair = [a.trim().toLowerCase(), b.trim().toLowerCase()].sort().join('|');
  if (!a.trim() || !b.trim()) return 0;

  // Deterministic FNV-1a 32-bit hash — identical names always yield the exact same result
  let hash = 2166136261;
  for (let i = 0; i < pair.length; i++) {
    hash ^= pair.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const unsigned = hash >>> 0;
  return 45 + (unsigned % 55); // Deterministic 45%..99%
}

function getFunMessage(score: number): string {
  if (score >= 90) return 'Unstoppable Duo! Pure sparks, endless laughs, and effortless chemistry.';
  if (score >= 80) return 'Super Match! Great wavelength, mutual understanding, and warm energy.';
  if (score >= 70) return 'Sweet Connection! Balanced personalities that complement each other well.';
  if (score >= 60) return 'Fun Spark! Plenty of shared curiosity—just keep communicating openly.';
  return 'Playful Contrast! Different styles can make the most interesting friendships.';
}

export const LoveCalculatorTool: React.FC = () => {
  const [name1, setName1] = useState<string>('Aarav');
  const [name2, setName2] = useState<string>('Meera');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const clean1 = name1.trim();
    const clean2 = name2.trim();
    const ready = clean1.length > 0 && clean2.length > 0;
    const score = ready ? computeDeterministicScore(clean1, clean2) : 0;
    const message = ready ? getFunMessage(score) : 'Enter both names above to reveal your fun match score.';
    const shareText = ready
      ? `${clean1} + ${clean2} = ${score}% Fun Match! "${message}" (Just for fun!)`
      : '';
    return { ready, clean1, clean2, score, message, shareText };
  }, [name1, name2]);

  const handleCopy = async () => {
    if (!calc.shareText) return;
    if (await copyTextToClipboard(calc.shareText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!calc.ready) return;
    const content = [
      'Love Compatibility Result (Just for fun!)',
      `Name 1: ${calc.clean1}`,
      `Name 2: ${calc.clean2}`,
      `Deterministic Match Score: ${calc.score}%`,
      `Message: ${calc.message}`,
    ].join('\n');
    downloadTextFile('love-calculator-result.txt', content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-500" />
            Love Calculator (Deterministic Name Match)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter two names to calculate a consistent compatibility percentage using a deterministic hash (same names always give the exact same score).
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800">
          <Sparkles className="w-3.5 h-3.5" />
          Just for fun — entertainment only!
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="lc-n1" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              First Name
            </label>
            <input
              id="lc-n1"
              type="text"
              value={name1}
              onChange={(e) => {
                setName1(e.target.value);
                setCopied(false);
              }}
              placeholder="Enter first name..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-rose-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="lc-n2" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Second Name
            </label>
            <input
              id="lc-n2"
              type="text"
              value={name2}
              onChange={(e) => {
                setName2(e.target.value);
                setCopied(false);
              }}
              placeholder="Enter second name..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-rose-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-5 text-center space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
            {calc.ready ? `${calc.clean1} + ${calc.clean2}` : 'Ready'}
          </p>
          <p className="text-5xl font-black font-mono text-rose-600" data-testid="lc-score">
            {calc.ready ? `${calc.score}%` : '—'}
          </p>
          <div className="max-w-md mx-auto">
            <progress
              value={calc.score}
              max={100}
              aria-label="Love compatibility meter"
              className="w-full h-3 rounded-full overflow-hidden accent-rose-500"
            />
          </div>
          <p className="text-sm font-medium text-slate-800 max-w-lg mx-auto" data-testid="lc-message">
            {calc.message}
          </p>
        </div>

        {calc.shareText && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-mono text-slate-700">
            <strong>Share Text:</strong> {calc.shareText}
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!calc.ready}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Share Text' : 'Copy Share Text'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!calc.ready}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>
      </div>
    </div>
  );
};
