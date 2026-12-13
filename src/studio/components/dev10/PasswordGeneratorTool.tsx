import React, { useCallback, useMemo, useState } from 'react';
import { Check, Copy, RefreshCw, ShieldCheck } from 'lucide-react';

interface GenOptions {
  length: number;
  upper: boolean;
  lower: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

function secureRandomIndex(max: number): number {
  const arr = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let val = 0;
  do {
    crypto.getRandomValues(arr);
    val = arr[0];
  } while (val >= limit);
  return val % max;
}

function generateSecurePassword(opts: GenOptions): string {
  const upperSet = opts.excludeAmbiguous ? 'ABCDEFGHJKLMNPQRSTUVWXYZ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowerSet = opts.excludeAmbiguous ? 'abcdefghijkmnopqrstuvwxyz' : 'abcdefghijklmnopqrstuvwxyz';
  const numSet = opts.excludeAmbiguous ? '23456789' : '0123456789';
  const symSet = '!@#$%^&*()-_=+[]{};:,.?';

  const activePools: string[] = [];
  if (opts.upper) activePools.push(upperSet);
  if (opts.lower) activePools.push(lowerSet);
  if (opts.numbers) activePools.push(numSet);
  if (opts.symbols) activePools.push(symSet);
  if (activePools.length === 0) activePools.push(lowerSet, numSet);

  const combined = activePools.join('');
  const chars: string[] = [];

  // Guarantee at least one char from each selected pool
  for (const pool of activePools) {
    if (chars.length < opts.length) {
      chars.push(pool[secureRandomIndex(pool.length)]);
    }
  }
  while (chars.length < opts.length) {
    chars.push(combined[secureRandomIndex(combined.length)]);
  }

  // Cryptographic Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

function estimateEntropyAndCrack(length: number, opts: GenOptions) {
  let pool = 0;
  if (opts.upper) pool += opts.excludeAmbiguous ? 24 : 26;
  if (opts.lower) pool += opts.excludeAmbiguous ? 25 : 26;
  if (opts.numbers) pool += opts.excludeAmbiguous ? 8 : 10;
  if (opts.symbols) pool += 23;
  pool = Math.max(2, pool);
  const bits = length * Math.log2(pool);
  const secs = Math.pow(2, bits) / 2 / 1e10;
  let crack = 'Centuries+';
  if (secs < 60) crack = `${Math.max(1, Math.round(secs))} seconds`;
  else if (secs < 3600) crack = `${Math.round(secs / 60)} minutes`;
  else if (secs < 86400) crack = `${Math.round(secs / 3600)} hours`;
  else if (secs < 31536000) crack = `${Math.round(secs / 86400)} days`;
  else if (secs < 31536000 * 1000) crack = `${Math.round(secs / 31536000)} years`;

  const rating = bits >= 80 ? 'Very Strong' : bits >= 60 ? 'Strong' : bits >= 45 ? 'Fair' : 'Weak';
  return { bits: Math.round(bits), crack, rating };
}

export const PasswordGeneratorTool: React.FC = () => {
  const [opts, setOpts] = useState<GenOptions>({
    length: 18,
    upper: true,
    lower: true,
    numbers: true,
    symbols: true,
    excludeAmbiguous: true,
  });
  const [count, setCount] = useState<1 | 5>(1);
  const [passwords, setPasswords] = useState<string[]>(() => [
    generateSecurePassword({
      length: 18,
      upper: true,
      lower: true,
      numbers: true,
      symbols: true,
      excludeAmbiguous: true,
    }),
  ]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const regenerate = useCallback((nextOpts: GenOptions, nextCount: 1 | 5) => {
    const list: string[] = [];
    for (let i = 0; i < nextCount; i++) {
      list.push(generateSecurePassword(nextOpts));
    }
    setPasswords(list);
    setCopiedIdx(null);
  }, []);

  const updateOpt = <K extends keyof GenOptions>(key: K, value: GenOptions[K]) => {
    const next = { ...opts, [key]: value };
    // Prevent unchecking all character pools
    if (!next.upper && !next.lower && !next.numbers && !next.symbols) return;
    setOpts(next);
    regenerate(next, count);
  };

  const stats = useMemo(() => estimateEntropyAndCrack(opts.length, opts), [opts]);

  const handleCopy = async (pw: string, idx: number) => {
    await navigator.clipboard.writeText(pw);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-7 space-y-6">
      {/* Primary Password Display */}
      <div className="rounded-xl bg-[#0A1633] text-white p-5 space-y-4">
        {passwords.map((pw, idx) => (
          <div
            key={`${idx}-${pw.slice(0, 6)}`}
            className={`flex flex-wrap items-center justify-between gap-3 ${
              idx > 0 ? 'pt-3 border-t border-white/12' : ''
            }`}
          >
            <div
              data-testid={idx === 0 ? 'generated-password' : undefined}
              className="font-mono text-lg sm:text-xl font-bold tracking-wide text-white break-all select-all"
            >
              {pw}
            </div>
            <button
              type="button"
              onClick={() => handleCopy(pw, idx)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C9A227] hover:bg-[#E5C158] text-[#0A1633] text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedIdx === idx ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedIdx === idx ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
        ))}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/15 text-xs text-white/80">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong className="text-emerald-300">{stats.rating}</strong> ·{' '}
              <span className="font-mono tabular-nums">{stats.bits} bits entropy</span> · Est. crack time:{' '}
              <strong className="text-[#C9A227]">{stats.crack}</strong>
            </span>
          </span>
          <button
            type="button"
            onClick={() => regenerate(opts, count)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C9A227] hover:text-white cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Regenerate</span>
          </button>
        </div>
      </div>

      {/* Length Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="pw-length" className="text-xs font-semibold text-[#0A1633]/75">
            Password Length
          </label>
          <span className="font-mono font-bold text-base tabular-nums text-[#0A1633]">
            {opts.length} characters
          </span>
        </div>
        <input
          id="pw-length"
          type="range"
          min={8}
          max={64}
          value={opts.length}
          onChange={(e) => updateOpt('length', Number(e.target.value))}
          className="w-full accent-[#7C3AED] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] font-mono text-[#0A1633]/50 tabular-nums">
          <span>8</span>
          <span>16</span>
          <span>24</span>
          <span>32</span>
          <span>48</span>
          <span>64</span>
        </div>
      </div>

      {/* Character Set Toggles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {(
          [
            { key: 'upper', label: 'Uppercase Letters (A–Z)' },
            { key: 'lower', label: 'Lowercase Letters (a–z)' },
            { key: 'numbers', label: 'Numbers (0–9)' },
            { key: 'symbols', label: 'Symbols (!@#$%^&*)' },
            { key: 'excludeAmbiguous', label: 'Avoid Ambiguous (0, O, 1, l, I)' },
          ] as const
        ).map((item) => (
          <label
            key={item.key}
            className="flex items-center gap-2.5 p-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] text-xs font-semibold text-[#0A1633] cursor-pointer"
          >
            <input
              type="checkbox"
              checked={opts[item.key]}
              onChange={(e) => updateOpt(item.key, e.target.checked)}
              className="rounded border-[#0A1633]/25 text-[#7C3AED]"
            />
            <span>{item.label}</span>
          </label>
        ))}

        <div className="flex items-center justify-between p-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] text-xs font-semibold text-[#0A1633]">
          <span>Quantity</span>
          <div className="inline-flex gap-1">
            {([1, 5] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  setCount(n);
                  regenerate(opts, n);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                  count === n ? 'bg-[#0A1633] text-white' : 'bg-white text-[#0A1633]/70'
                }`}
              >
                {n}×
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
