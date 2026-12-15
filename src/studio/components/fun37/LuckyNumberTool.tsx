import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Sparkles } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './fun37Export';

interface LuckyProfile {
  color: string;
  colorClass: string;
  day: string;
  theme: string;
  explanation: string;
}

const NUMBER_TABLE: Record<number, LuckyProfile> = {
  1: {
    color: 'Royal Gold',
    colorClass: 'bg-amber-100 text-amber-900 border-amber-300',
    day: 'Sunday',
    theme: 'Initiative & Leadership',
    explanation: 'Number 1 represents fresh starts, independent thinking, and bold decision-making.',
  },
  2: {
    color: 'Pearl White',
    colorClass: 'bg-slate-100 text-slate-900 border-slate-300',
    day: 'Monday',
    theme: 'Harmony & Cooperation',
    explanation: 'Number 2 symbolizes diplomacy, empathy, balance, and thoughtful teamwork.',
  },
  3: {
    color: 'Sunny Yellow',
    colorClass: 'bg-yellow-100 text-yellow-900 border-yellow-300',
    day: 'Thursday',
    theme: 'Creativity & Expression',
    explanation: 'Number 3 highlights optimism, communication, storytelling, and joyful energy.',
  },
  4: {
    color: 'Electric Blue',
    colorClass: 'bg-blue-100 text-blue-900 border-blue-300',
    day: 'Saturday',
    theme: 'Structure & Reliability',
    explanation: 'Number 4 reflects discipline, practical planning, consistency, and strong foundations.',
  },
  5: {
    color: 'Emerald Green',
    colorClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    day: 'Wednesday',
    theme: 'Curiosity & Adaptability',
    explanation: 'Number 5 celebrates versatility, travel, quick learning, and lively exploration.',
  },
  6: {
    color: 'Rose Pink',
    colorClass: 'bg-pink-100 text-pink-900 border-pink-300',
    day: 'Friday',
    theme: 'Care & Aesthetics',
    explanation: 'Number 6 embodies warmth, responsibility, artistic taste, and supportive community.',
  },
  7: {
    color: 'Deep Violet',
    colorClass: 'bg-violet-100 text-violet-900 border-violet-300',
    day: 'Monday',
    theme: 'Insight & Analysis',
    explanation: 'Number 7 is associated with research, reflection, curiosity, and quiet wisdom.',
  },
  8: {
    color: 'Midnight Navy',
    colorClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    day: 'Saturday',
    theme: 'Ambition & Execution',
    explanation: 'Number 8 reflects perseverance, strategic thinking, and long-term achievement.',
  },
  9: {
    color: 'Crimson Red',
    colorClass: 'bg-red-100 text-red-900 border-red-300',
    day: 'Tuesday',
    theme: 'Compassion & Big Vision',
    explanation: 'Number 9 stands for generosity, broad perspective, and completing meaningful goals.',
  },
};

function reduceToSingleDigit(digits: number[]): { finalDigit: number; steps: string[] } {
  if (digits.length === 0) return { finalDigit: 1, steps: [] };
  const steps: string[] = [];
  let sum = digits.reduce((acc, d) => acc + d, 0);
  steps.push(`${digits.join(' + ')} = ${sum}`);
  while (sum > 9) {
    const parts = String(sum).split('').map(Number);
    const next = parts.reduce((acc, d) => acc + d, 0);
    steps.push(`${parts.join(' + ')} = ${next}`);
    sum = next;
  }
  return { finalDigit: sum === 0 ? 9 : sum, steps };
}

function computeNameDigit(name: string): number | null {
  const letters = name.toUpperCase().replace(/[^A-Z]/g, '');
  if (!letters) return null;
  const vals = [...letters].map((ch) => ((ch.charCodeAt(0) - 65) % 9) + 1);
  return reduceToSingleDigit(vals).finalDigit;
}

export const LuckyNumberTool: React.FC = () => {
  const [name, setName] = useState<string>('Maya Sharma');
  const [dob, setDob] = useState<string>('1996-08-14');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const dobDigits = dob.replace(/\D/g, '').split('').map(Number);
    if (dobDigits.length < 8) return { valid: false as const };
    const { finalDigit, steps } = reduceToSingleDigit(dobDigits);
    const profile = NUMBER_TABLE[finalDigit] || NUMBER_TABLE[1];
    const nameNumber = computeNameDigit(name);
    return {
      valid: true as const,
      luckyNumber: finalDigit,
      steps,
      profile,
      nameNumber,
    };
  }, [name, dob]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const buildReport = () => {
    if (!calc.valid) return 'Please enter a valid Date of Birth.';
    return [
      'LUCKY NUMBER REPORT (For Fun & Entertainment Only)',
      `Name: ${name.trim() || 'Guest'}`,
      `Date of Birth: ${dob}`,
      `DOB Lucky Number (1–9): ${calc.luckyNumber}`,
      `Digit Sum Reduction: ${calc.steps.join('  →  ')}`,
      `Lucky Color: ${calc.profile.color}`,
      `Lucky Day: ${calc.profile.day}`,
      `Theme: ${calc.profile.theme}`,
      `Explanation: ${calc.profile.explanation}`,
      ...(calc.nameNumber !== null ? [`Bonus Name Digit (A–Z mod 9): ${calc.nameNumber}`] : []),
      '',
      'Note: For fun and entertainment only.',
    ].join('\n');
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('lucky-number-report.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-semibold text-indigo-950">
        For fun and entertainment only — uses real mathematical digit-sum reduction of your date of birth (1–9).
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Lucky Number Calculator (Fun Only)</h2>
              <p className="text-xs text-slate-500">DOB digit-sum reduction to 1–9 • Lucky Color, Lucky Day &amp; step-by-step math</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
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
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .TXT
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ln-name" className="mb-1.5 block text-xs font-semibold text-slate-700">Your Name</label>
            <input
              id="ln-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="ln-dob" className="mb-1.5 block text-xs font-semibold text-slate-700">Date of Birth</label>
            <input
              id="ln-dob"
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-[#0A1633]"
            />
          </div>
        </div>

        {calc.valid && (
          <>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-[#0A1633] p-4 text-white">
                <p className="text-xs text-slate-300">DOB Lucky Number (1–9)</p>
                <p data-testid="ln-number" className="mt-1 text-4xl font-extrabold text-[#E5C158]">
                  {calc.luckyNumber}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-300">{calc.profile.theme}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">Lucky Color</p>
                <span
                  data-testid="ln-color"
                  className={`mt-2 inline-block rounded-lg border px-3 py-1 text-base font-extrabold ${calc.profile.colorClass}`}
                >
                  {calc.profile.color}
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">Lucky Day</p>
                <p data-testid="ln-day" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
                  {calc.profile.day}
                </p>
                {calc.nameNumber !== null && (
                  <p className="mt-0.5 text-[11px] text-slate-500">Name Digit: {calc.nameNumber}</p>
                )}
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-slate-200 bg-[#FAF8F3] p-4 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Digit-Sum Math &amp; Explanation
              </h3>
              <p data-testid="ln-steps" className="font-mono text-xs font-bold text-[#0A1633]">
                {calc.steps.join('  →  ')}
              </p>
              <p className="text-sm text-slate-700">{calc.profile.explanation}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
