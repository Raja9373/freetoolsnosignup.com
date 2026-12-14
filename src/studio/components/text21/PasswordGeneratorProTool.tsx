import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import { cryptoRandomInt, downloadTxtFile } from './textExportHelper';

const UPPER_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER_CHARS = 'abcdefghijklmnopqrstuvwxyz';
const DIGIT_CHARS = '0123456789';
const SYMBOL_CHARS = '!@#$%^&*()-_=+[]{}|;:,.<>?';
const AMBIGUOUS = /[0O1lI]/g;

function generateCryptoPassword(opts: {
  length: number;
  upper: boolean;
  lower: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}): { password: string; poolSize: number } {
  const pools: string[] = [];
  const clean = (s: string) => (opts.excludeAmbiguous ? s.replace(AMBIGUOUS, '') : s);
  if (opts.upper) pools.push(clean(UPPER_CHARS));
  if (opts.lower) pools.push(clean(LOWER_CHARS));
  if (opts.numbers) pools.push(clean(DIGIT_CHARS));
  if (opts.symbols) pools.push(clean(SYMBOL_CHARS));
  if (pools.length === 0) pools.push(clean(LOWER_CHARS));

  const combined = pools.join('');
  const len = Math.max(4, Math.min(128, opts.length));
  const chars: string[] = [];

  // Guarantee at least one character from every selected pool
  for (const pool of pools) {
    if (chars.length < len && pool.length > 0) {
      chars.push(pool[cryptoRandomInt(pool.length)]);
    }
  }
  while (chars.length < len) {
    chars.push(combined[cryptoRandomInt(combined.length)]);
  }

  // Cryptographic Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = cryptoRandomInt(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }

  return { password: chars.join(''), poolSize: combined.length };
}

export const PasswordGeneratorProTool: React.FC = () => {
  const [length, setLength] = useState(16);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);

  const [current, setCurrent] = useState(() =>
    generateCryptoPassword({
      length: 16,
      upper: true,
      lower: true,
      numbers: true,
      symbols: true,
      excludeAmbiguous: false,
    }),
  );
  const [history, setHistory] = useState<string[]>(() => [current.password]);
  const [copied, setCopied] = useState(false);
  const [copiedHistoryIdx, setCopiedHistoryIdx] = useState<number | null>(null);

  const regenerate = useCallback(
    (overrides?: Partial<{ length: number; upper: boolean; lower: boolean; numbers: boolean; symbols: boolean; excludeAmbiguous: boolean }>) => {
      const nextOpts = {
        length,
        upper,
        lower,
        numbers,
        symbols,
        excludeAmbiguous,
        ...overrides,
      };
      // Ensure at least one pool remains active
      if (!nextOpts.upper && !nextOpts.lower && !nextOpts.numbers && !nextOpts.symbols) {
        nextOpts.lower = true;
        setLower(true);
      }
      const next = generateCryptoPassword(nextOpts);
      setCurrent(next);
      setHistory((prev) => [next.password, ...prev.filter((p) => p !== next.password)].slice(0, 12));
    },
    [length, upper, lower, numbers, symbols, excludeAmbiguous],
  );

  useEffect(() => {
    setCopied(false);
    setCopiedHistoryIdx(null);
  }, [current.password]);

  const strength = useMemo(() => {
    const entropy = current.password.length * Math.log2(Math.max(2, current.poolSize));
    if (entropy >= 90) return { label: 'Very Strong', color: '#16A34A', pct: 100, entropy };
    if (entropy >= 65) return { label: 'Strong', color: '#7C3AED', pct: 78, entropy };
    if (entropy >= 45) return { label: 'Fair', color: '#C9A227', pct: 52, entropy };
    return { label: 'Weak', color: '#DC2626', pct: 26, entropy };
  }, [current]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.password);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleCopyHistory = async (pwd: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(pwd);
      setCopiedHistoryIdx(idx);
    } catch {
      setCopiedHistoryIdx(null);
    }
  };

  const handleDownload = () => {
    const content = [
      '=== SECURE PASSWORDS (GENERATED LOCALLY VIA CRYPTO.GETRANDOMVALUES) ===',
      `Active Password: ${current.password}`,
      `Length: ${current.password.length} | Entropy: ${strength.entropy.toFixed(1)} bits (${strength.label})`,
      '',
      'Session History:',
      ...history.map((p, i) => `${i + 1}. ${p}`),
    ].join('\n');
    downloadTxtFile('generated-passwords.txt', content);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Live Generated Password Display */}
      <div className="rounded-xl bg-[#0A1633] text-white p-5 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 text-white/75 font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-[#E5C158]" />
            Cryptographic Password (crypto.getRandomValues)
          </span>
          <span data-testid="pwd-strength" className="font-extrabold px-2.5 py-0.5 rounded-md bg-white/10" style={{ color: strength.color === '#16A34A' ? '#4ADE80' : '#E5C158' }}>
            {strength.label} • {strength.entropy.toFixed(0)} bits
          </span>
        </div>

        <input
          type="text"
          readOnly
          data-testid="pwd-output"
          aria-label="Generated Password Output"
          value={current.password}
          className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/15 font-mono text-lg sm:text-xl font-bold text-[#E5C158] tracking-wide"
        />

        <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
          <div className="h-full transition-all" style={{ width: `${strength.pct}%`, backgroundColor: strength.color }} />
        </div>
      </div>

      {/* Controls */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
        <label className="block text-sm">
          <div className="flex justify-between font-bold text-[#0A1633]">
            <span>Password Length</span>
            <span data-testid="pwd-length-label" className="tabular-nums text-[#7C3AED]">{length} characters</span>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <input
              type="range"
              min={8}
              max={64}
              aria-label="Password Length Slider"
              value={length}
              onChange={(e) => {
                const next = Number(e.target.value);
                setLength(next);
                regenerate({ length: next });
              }}
              className="flex-1 accent-[#7C3AED]"
            />
            <input
              type="number"
              min={8}
              max={64}
              aria-label="Password Length"
              value={length}
              onChange={(e) => {
                const next = Math.max(8, Math.min(64, Number(e.target.value) || 8));
                setLength(next);
                regenerate({ length: next });
              }}
              className="w-20 h-9 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-bold tabular-nums"
            />
          </div>
        </label>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-semibold text-[#0A1633]">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={upper}
              onChange={(e) => {
                setUpper(e.target.checked);
                regenerate({ upper: e.target.checked });
              }}
              className="w-4 h-4 accent-[#7C3AED]"
            />
            <span>Uppercase (A–Z)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={lower}
              onChange={(e) => {
                setLower(e.target.checked);
                regenerate({ lower: e.target.checked });
              }}
              className="w-4 h-4 accent-[#7C3AED]"
            />
            <span>Lowercase (a–z)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={numbers}
              onChange={(e) => {
                setNumbers(e.target.checked);
                regenerate({ numbers: e.target.checked });
              }}
              className="w-4 h-4 accent-[#7C3AED]"
            />
            <span>Numbers (0–9)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={symbols}
              onChange={(e) => {
                setSymbols(e.target.checked);
                regenerate({ symbols: e.target.checked });
              }}
              className="w-4 h-4 accent-[#7C3AED]"
            />
            <span>Symbols (!@#$)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={excludeAmbiguous}
              onChange={(e) => {
                setExcludeAmbiguous(e.target.checked);
                regenerate({ excludeAmbiguous: e.target.checked });
              }}
              className="w-4 h-4 accent-[#7C3AED]"
            />
            <span>No 0O1lI</span>
          </label>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => regenerate()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Generate New Password</span>
        </button>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 bg-white hover:bg-gray-50 text-[#0A1633] text-xs font-bold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Password Copied' : 'Copy Password'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download .txt</span>
        </button>
      </div>

      {/* Password History */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-[#0A1633]">Session Password History ({history.length})</p>
          {history.length > 1 && (
            <button
              type="button"
              onClick={() => setHistory([current.password])}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 divide-y divide-[#0A1633]/10 overflow-hidden">
          {history.map((pwd, idx) => (
            <div key={`${pwd}-${idx}`} className="flex items-center justify-between px-3.5 py-2 odd:bg-white even:bg-[#FAF8F3] gap-3">
              <span className="font-mono text-xs text-[#0A1633] truncate">{pwd}</span>
              <button
                type="button"
                onClick={() => void handleCopyHistory(pwd, idx)}
                className="shrink-0 text-xs font-bold text-[#7C3AED] hover:underline cursor-pointer"
              >
                {copiedHistoryIdx === idx ? 'Copied' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
