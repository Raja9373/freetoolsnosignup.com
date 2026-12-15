import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, KeyRound, RefreshCw } from 'lucide-react';
import {
  copyTextToClipboard,
  cryptoShuffle,
  downloadTextFile,
  getCryptoRandomInt,
} from './fun37Export';

const UPPER_ALL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER_ALL = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS_ALL = '0123456789';
const SYMBOLS_ALL = '!@#$%^&*()-_=+[]{};:,.?';
const AMBIGUOUS_SET = new Set(['0', 'O', 'o', 'l', '1', 'I']);

function filterAmbiguous(chars: string, exclude: boolean): string {
  if (!exclude) return chars;
  return [...chars].filter((c) => !AMBIGUOUS_SET.has(c)).join('');
}

interface GeneratedPassword {
  value: string;
  entropyBits: number;
  strengthLabel: 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  strengthPct: number;
  badgeClass: string;
}

function evaluateStrength(length: number, poolSize: number): Omit<GeneratedPassword, 'value'> {
  const entropyBits = poolSize > 1 ? length * Math.log2(poolSize) : 0;
  if (entropyBits >= 90) {
    return {
      entropyBits,
      strengthLabel: 'Very Strong',
      strengthPct: 100,
      badgeClass: 'bg-emerald-100 text-emerald-800',
    };
  }
  if (entropyBits >= 65) {
    return {
      entropyBits,
      strengthLabel: 'Strong',
      strengthPct: 78,
      badgeClass: 'bg-blue-100 text-blue-800',
    };
  }
  if (entropyBits >= 45) {
    return {
      entropyBits,
      strengthLabel: 'Fair',
      strengthPct: 52,
      badgeClass: 'bg-amber-100 text-amber-800',
    };
  }
  return {
    entropyBits,
    strengthLabel: 'Weak',
    strengthPct: 26,
    badgeClass: 'bg-red-100 text-red-800',
  };
}

export const RandomPasswordAdvancedTool: React.FC = () => {
  const [length, setLength] = useState<number>(16);
  const [useUpper, setUseUpper] = useState<boolean>(true);
  const [useLower, setUseLower] = useState<boolean>(true);
  const [useDigits, setUseDigits] = useState<boolean>(true);
  const [useSymbols, setUseSymbols] = useState<boolean>(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState<boolean>(true);
  const [count, setCount] = useState<number>(5);
  const [seedTick, setSeedTick] = useState<number>(1);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const passwords = useMemo<GeneratedPassword[]>(() => {
    void seedTick;
    const classes: string[] = [];
    if (useUpper) classes.push(filterAmbiguous(UPPER_ALL, excludeAmbiguous));
    if (useLower) classes.push(filterAmbiguous(LOWER_ALL, excludeAmbiguous));
    if (useDigits) classes.push(filterAmbiguous(DIGITS_ALL, excludeAmbiguous));
    if (useSymbols) classes.push(filterAmbiguous(SYMBOLS_ALL, excludeAmbiguous));

    const activeClasses = classes.filter((c) => c.length > 0);
    if (activeClasses.length === 0) return [];

    const combinedPool = activeClasses.join('');
    const safeLen = Math.max(8, Math.min(64, length));
    const safeCount = Math.max(1, Math.min(20, count));
    const strength = evaluateStrength(safeLen, combinedPool.length);

    const list: GeneratedPassword[] = [];
    for (let i = 0; i < safeCount; i += 1) {
      const chars: string[] = [];
      // Guarantee at least one character from each active character set
      for (const cls of activeClasses) {
        if (chars.length < safeLen) {
          chars.push(cls[getCryptoRandomInt(cls.length)]);
        }
      }
      while (chars.length < safeLen) {
        chars.push(combinedPool[getCryptoRandomInt(combinedPool.length)]);
      }
      const value = cryptoShuffle(chars).join('');
      list.push({ value, ...strength });
    }
    return list;
  }, [length, useUpper, useLower, useDigits, useSymbols, excludeAmbiguous, count, seedTick]);

  const handleCopyOne = async (pwd: string, idx: number) => {
    const ok = await copyTextToClipboard(pwd);
    if (ok) {
      setCopiedIdx(idx);
      setCopiedAll(false);
    }
  };

  const handleCopyAll = async () => {
    const ok = await copyTextToClipboard(passwords.map((p) => p.value).join('\n'));
    setCopiedAll(ok);
    setCopiedIdx(null);
  };

  const handleDownloadTxt = () => {
    const content = [
      'CRYPTO-RANDOM PASSWORD LIST',
      `Length: ${length} | Count: ${passwords.length} | Exclude Ambiguous: ${excludeAmbiguous ? 'Yes' : 'No'}`,
      '',
      ...passwords.map((p, idx) => `${idx + 1}. ${p.value}  [${p.strengthLabel} · ${Math.round(p.entropyBits)} bits]`),
    ].join('\n');
    downloadTextFile('random-passwords.txt', content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Advanced Crypto Password Generator</h2>
              <p className="text-xs text-slate-500">Length 8–64, 1–20 batch count, ambiguous exclusion &amp; entropy strength meter</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSeedTick((t) => t + 1);
                setCopiedAll(false);
                setCopiedIdx(null);
              }}
              data-testid="pwd-regenerate"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5C158] px-3.5 py-2 text-xs font-extrabold text-[#0A1633] hover:bg-[#d8b347]"
            >
              <RefreshCw className="h-4 w-4" />
              Generate New
            </button>
            <button
              type="button"
              onClick={handleCopyAll}
              disabled={passwords.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100 disabled:opacity-40"
            >
              {copiedAll ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copiedAll ? 'Copied All' : 'Copy All'}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              disabled={passwords.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550] disabled:opacity-40"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .TXT
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-slate-700">
              <label htmlFor="pwd-length">Password Length (8–64)</label>
              <span className="rounded-md bg-[#0A1633] px-2 py-0.5 text-[#E5C158]">{length} chars</span>
            </div>
            <input
              id="pwd-length"
              type="range"
              min={8}
              max={64}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              className="w-full accent-[#0A1633]"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-slate-700">
              <label htmlFor="pwd-count">Number of Passwords (1–20)</label>
              <span className="rounded-md bg-[#0A1633] px-2 py-0.5 text-[#E5C158]">{count}</span>
            </div>
            <input
              id="pwd-count"
              type="range"
              min={1}
              max={20}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-full accent-[#0A1633]"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-700">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={useUpper} onChange={(e) => setUseUpper(e.target.checked)} className="h-4 w-4 accent-[#0A1633]" />
            Uppercase (A–Z)
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={useLower} onChange={(e) => setUseLower(e.target.checked)} className="h-4 w-4 accent-[#0A1633]" />
            Lowercase (a–z)
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={useDigits} onChange={(e) => setUseDigits(e.target.checked)} className="h-4 w-4 accent-[#0A1633]" />
            Digits (0–9)
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={useSymbols} onChange={(e) => setUseSymbols(e.target.checked)} className="h-4 w-4 accent-[#0A1633]" />
            Symbols (!@#$...)
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={excludeAmbiguous} onChange={(e) => setExcludeAmbiguous(e.target.checked)} className="h-4 w-4 accent-[#0A1633]" />
            Exclude Ambiguous (0/O/l/1/I)
          </label>
        </div>

        {passwords.length === 0 ? (
          <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700">
            Enable at least one character set (Upper, Lower, Digits, or Symbols) to generate passwords.
          </p>
        ) : (
          <div className="mt-5 space-y-2.5">
            {passwords.map((item, idx) => (
              <div
                key={`${item.value}-${idx}`}
                data-testid={`pwd-item-${idx}`}
                className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <code className="break-all font-mono text-sm font-extrabold text-[#0A1633]">
                    {item.value}
                  </code>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${item.badgeClass}`}>
                      {item.strengthLabel} ({Math.round(item.entropyBits)} bits)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyOne(item.value, idx)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-[#0A1633] hover:bg-slate-50"
                    >
                      {copiedIdx === idx ? <Check className="h-3.5 w-3.5 text-[#16A34A]" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedIdx === idx ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
                <progress
                  aria-label={`Password ${idx + 1} strength`}
                  value={item.strengthPct}
                  max={100}
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full accent-[#16A34A] [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-[#16A34A]"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
