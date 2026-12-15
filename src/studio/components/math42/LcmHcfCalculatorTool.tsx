import React, { useMemo, useState } from 'react';
import { Check, Copy, Divide, Download } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  formatPrimeFactorization,
  gcdBigInt,
  lcmBigInt,
} from './math42Export';

function euclidSteps(a: bigint, b: bigint): string[] {
  let x = a >= b ? a : b;
  let y = a >= b ? b : a;
  const steps: string[] = [];
  while (y !== 0n) {
    const q = x / y;
    const r = x % y;
    steps.push(`${x} = ${y} × ${q} + ${r}`);
    x = y;
    y = r;
  }
  return steps;
}

export const LcmHcfCalculatorTool: React.FC = () => {
  const [rawNumbers, setRawNumbers] = useState<string>('12, 18, 24');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const tokens = rawNumbers
      .split(/[,\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (tokens.length < 2) {
      return { error: 'Enter at least 2 positive integers separated by commas (e.g. 12, 18, 24).' };
    }

    const nums: number[] = [];
    for (const tok of tokens) {
      const n = Number(tok);
      if (!Number.isInteger(n) || n <= 0 || n > 1e12) {
        return { error: `Invalid positive integer: "${tok}". Use positive whole numbers up to 10^12.` };
      }
      nums.push(n);
    }

    let runningHcf = BigInt(nums[0]);
    let runningLcm = BigInt(nums[0]);
    const steps: string[] = [];

    for (let i = 1; i < nums.length; i += 1) {
      const nextVal = BigInt(nums[i]);
      const pairSteps = euclidSteps(runningHcf, nextVal);
      const nextHcf = gcdBigInt(runningHcf, nextVal);
      const nextLcm = lcmBigInt(runningLcm, nextVal);
      steps.push(
        `Pair (${runningHcf}, ${nextVal}): Euclid → ${pairSteps.join('; ')} ⇒ HCF = ${nextHcf}`,
      );
      steps.push(
        `Running LCM(${runningLcm}, ${nextVal}) = (${runningLcm} ÷ ${gcdBigInt(runningLcm, nextVal)}) × ${nextVal} = ${nextLcm}`,
      );
      runningHcf = nextHcf;
      runningLcm = nextLcm;
    }

    const factorizations = nums.map((n) => ({
      n,
      text: formatPrimeFactorization(n),
    }));

    return {
      error: null,
      nums,
      hcf: runningHcf.toString(),
      lcm: runningLcm.toString(),
      factorizations,
      steps,
    };
  }, [rawNumbers]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'LCM & HCF (GCD) Calculator Report',
      '=================================',
      `Input Numbers: ${calc.nums!.join(', ')}`,
      `HCF (GCD): ${calc.hcf}`,
      `LCM: ${calc.lcm}`,
      '',
      'Prime Factorizations:',
      ...calc.factorizations!.map((f) => `  ${f.n} = ${f.text}`),
      '',
      'Euclidean Algorithm Steps:',
      ...calc.steps!.map((s, idx) => `  ${idx + 1}. ${s}`),
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!reportText) return;
    const ok = await copyTextToClipboard(reportText);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('lcm-hcf-report.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Divide className="w-5 h-5 text-indigo-600" />
            LCM & HCF (GCD) Calculator (Euclidean Algorithm)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Paste comma-separated positive integers to compute LCM, HCF via Euclid&apos;s method, prime factorizations, and steps.
          </p>
        </div>

        <div>
          <label htmlFor="lcm-input" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Enter Positive Integers (Comma Separated)
          </label>
          <input
            id="lcm-input"
            type="text"
            value={rawNumbers}
            onChange={(e) => {
              setRawNumbers(e.target.value);
              setCopied(false);
            }}
            placeholder="e.g. 12, 18, 24, 36"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-semibold uppercase text-indigo-700">LCM (Least Common Multiple)</p>
                <p className="text-3xl font-extrabold font-mono text-indigo-950 mt-1 break-all" data-testid="lcm-value">
                  {calc.lcm}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-semibold uppercase text-emerald-700">HCF / GCD (Highest Common Factor)</p>
                <p className="text-3xl font-extrabold font-mono text-emerald-950 mt-1 break-all" data-testid="hcf-value">
                  {calc.hcf}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <p className="text-xs font-bold uppercase text-slate-600">Prime Factorization of Each Number</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 font-mono text-xs">
                {calc.factorizations!.map((f, idx) => (
                  <div key={`${f.n}-${idx}`} className="rounded-lg bg-white border border-slate-200 px-3 py-2 text-slate-800">
                    <span className="font-bold text-indigo-700">{f.n}</span> = {f.text}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
              <p className="text-xs font-bold uppercase text-slate-600">Euclidean Steps</p>
              <ul className="space-y-1 font-mono text-xs text-slate-800">
                {calc.steps!.map((s, idx) => (
                  <li key={`${idx}-${s}`}>{idx + 1}. {s}</li>
                ))}
              </ul>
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
