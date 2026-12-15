import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Hash } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, formatPrimeFactorization } from './math42Export';

function isPrimeInt(n: number): boolean {
  if (n < 2) return false;
  if (n === 2 || n === 3) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

function getNextPrime(n: number): number {
  let candidate = Math.max(2, n + 1);
  if (candidate > 2 && candidate % 2 === 0) candidate += 1;
  while (!isPrimeInt(candidate)) {
    candidate += candidate === 2 ? 1 : 2;
  }
  return candidate;
}

function getAllDivisors(n: number): number[] {
  if (n <= 0) return [];
  const small: number[] = [];
  const large: number[] = [];
  const limit = Math.floor(Math.sqrt(n));
  for (let i = 1; i <= limit; i += 1) {
    if (n % i === 0) {
      small.push(i);
      if (i !== n / i) large.push(n / i);
    }
  }
  return [...small, ...large.reverse()];
}

function sievePrimesUpTo(limit: number): number[] {
  const cap = Math.min(10000, Math.floor(limit));
  if (cap < 2) return [];
  const isComposite = new Uint8Array(cap + 1);
  const primes: number[] = [];
  for (let p = 2; p <= cap; p += 1) {
    if (!isComposite[p]) {
      primes.push(p);
      for (let m = p * p; m <= cap; m += p) {
        isComposite[m] = 1;
      }
    }
  }
  return primes;
}

export const PrimeNumberCheckerTool: React.FC = () => {
  const [inputVal, setInputVal] = useState<string>('97');
  const [copied, setCopied] = useState<boolean>(false);

  const info = useMemo(() => {
    const n = Number(inputVal);
    if (!Number.isInteger(n) || Math.abs(n) > 1e12) {
      return { error: 'Enter a whole integer (up to 1,000,000,000,000).' };
    }
    const prime = isPrimeInt(n);
    const nextPrime = getNextPrime(n);
    const factors = n > 0 && n <= 1e8 ? getAllDivisors(n) : [];
    const primeFactorStr = n >= 2 ? formatPrimeFactorization(n) : 'N/A';
    const sieveCap = Math.min(Math.max(0, n), 10000);
    const primesUpTo = sievePrimesUpTo(sieveCap);

    return {
      error: null,
      n,
      prime,
      statusLabel:
        n < 2 ? 'Neither Prime nor Composite' : prime ? 'Prime Number' : 'Not Prime (Composite)',
      nextPrime,
      factors,
      factorsCapped: n > 1e8,
      primeFactorStr,
      sieveCap,
      primesUpTo,
    };
  }, [inputVal]);

  const reportText = useMemo(() => {
    if (info.error) return '';
    return [
      `Prime Number Check Report for ${info.n}`,
      '======================================',
      `Verdict: ${info.statusLabel}`,
      `Prime Factorization: ${info.primeFactorStr}`,
      `Next Prime Greater Than ${info.n}: ${info.nextPrime}`,
      info.factors.length > 0
        ? `All Factors (${info.factors.length}): ${info.factors.join(', ')}`
        : 'Factors: Omitted for numbers > 100,000,000 or <= 0',
      `Primes up to ${info.sieveCap} (${info.primesUpTo!.length} primes): ${info.primesUpTo!.join(', ')}`,
    ].join('\n');
  }, [info]);

  const handleCopy = async () => {
    if (!reportText) return;
    const ok = await copyTextToClipboard(reportText);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('prime-number-report.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Hash className="w-5 h-5 text-indigo-600" />
            Prime Number Checker, Factors & Sieve (Up to 10,000)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Check primality, inspect all factors and prime factorization, find the next prime, and list primes up to N (max 10,000).
          </p>
        </div>

        <div className="max-w-sm">
          <label htmlFor="prime-input" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Enter an Integer (N)
          </label>
          <input
            id="prime-input"
            type="number"
            step="1"
            value={inputVal}
            onChange={(e) => {
              setInputVal(e.target.value);
              setCopied(false);
            }}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {info.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {info.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div
                className={`rounded-2xl border p-4 ${
                  info.prime
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}
              >
                <p className="text-xs font-semibold uppercase">Status</p>
                <p className="text-2xl font-extrabold mt-1" data-testid="prime-status">
                  {info.statusLabel}
                </p>
                <p className="text-xs font-mono mt-1">Factorization: {info.primeFactorStr}</p>
              </div>

              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-semibold uppercase text-indigo-700">Next Prime</p>
                <p className="text-3xl font-extrabold font-mono text-indigo-950 mt-1">{info.nextPrime}</p>
                <p className="text-xs text-indigo-700 mt-1">Smallest prime &gt; {info.n}</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-600">Primes ≤ {info.sieveCap}</p>
                <p className="text-3xl font-extrabold font-mono text-slate-900 mt-1">
                  {info.primesUpTo!.length}
                </p>
                <p className="text-xs text-slate-500 mt-1">Sieve capped at 10,000</p>
              </div>
            </div>

            {!info.factorsCapped && info.factors!.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                <p className="text-xs font-bold uppercase text-slate-600">
                  All Factors of {info.n} ({info.factors!.length})
                </p>
                <p className="font-mono text-xs sm:text-sm text-slate-900 break-words">
                  {info.factors!.join(', ')}
                </p>
              </div>
            )}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
              <p className="text-xs font-bold uppercase text-slate-600">
                Primes Up to {info.sieveCap} ({info.primesUpTo!.length} found)
              </p>
              <div className="font-mono text-xs text-slate-800 max-h-40 overflow-y-auto leading-relaxed bg-white border border-slate-200 rounded-lg p-3">
                {info.primesUpTo!.length > 0 ? info.primesUpTo!.join(', ') : 'No primes in range.'}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Report' : 'Copy Report'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Download className="w-4 h-4" />
                Download .txt
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
