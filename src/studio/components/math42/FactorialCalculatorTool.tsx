import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Sigma } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './math42Export';

function countTrailingZeros(n: number): number {
  let zeros = 0;
  for (let div = 5; div <= n; div *= 5) {
    zeros += Math.floor(n / div);
  }
  return zeros;
}

export const FactorialCalculatorTool: React.FC = () => {
  const [nInput, setNInput] = useState<string>('10');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const n = Number(nInput);
    if (!Number.isInteger(n) || n < 0 || n > 170) {
      return { error: 'Enter a whole integer N between 0 and 170.' };
    }
    let acc = 1n;
    const stepNums: number[] = [];
    for (let i = 1; i <= n; i += 1) {
      acc *= BigInt(i);
      stepNums.push(i);
    }
    const exactStr = acc.toString();
    const digits = exactStr.length;
    const trailingZeros = countTrailingZeros(n);
    const expansion = n === 0 ? '0! = 1 (by definition)' : stepNums.join(' × ');
    const scientific =
      digits > 12
        ? `${exactStr[0]}.${exactStr.slice(1, 7)} × 10^${digits - 1}`
        : exactStr;

    return {
      error: null,
      n,
      exactStr,
      digits,
      trailingZeros,
      expansion,
      scientific,
    };
  }, [nInput]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      `Factorial Calculator (${calc.n}!)`,
      '=================================',
      `Exact BigInt Value: ${calc.exactStr}`,
      `Digit Count: ${calc.digits}`,
      `Trailing Zeros: ${calc.trailingZeros}`,
      `Scientific Approximation: ${calc.scientific}`,
      `Expansion: ${calc.expansion}`,
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!reportText) return;
    const ok = await copyTextToClipboard(reportText);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile(`factorial-${calc.n ?? 'n'}.txt`, reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sigma className="w-5 h-5 text-indigo-600" />
            Exact BigInt Factorial Calculator (N = 0 to 170)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compute exact arbitrary-precision N! using BigInt with digit count, trailing zeros, and collapsible multiplication steps.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <div className="w-48">
            <label htmlFor="fact-n" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Integer N (0 – 170)
            </label>
            <input
              id="fact-n"
              type="number"
              min={0}
              max={170}
              step={1}
              value={nInput}
              onChange={(e) => {
                setNInput(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[0, 5, 10, 20, 50, 100, 170].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setNInput(String(preset));
                  setCopied(false);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {preset}!
              </button>
            ))}
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4 space-y-2">
              <p className="text-xs font-bold uppercase text-indigo-700">
                Exact {calc.n}! (BigInt)
              </p>
              <p
                className="font-mono text-base sm:text-lg font-extrabold text-indigo-950 break-all max-h-44 overflow-y-auto bg-white border border-indigo-100 rounded-xl p-3"
                data-testid="factorial-value"
              >
                {calc.exactStr}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-semibold uppercase text-slate-500">Total Digits</p>
                <p className="text-2xl font-extrabold font-mono text-slate-900 mt-1">{calc.digits}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-semibold uppercase text-slate-500">Trailing Zeros</p>
                <p className="text-2xl font-extrabold font-mono text-indigo-700 mt-1">{calc.trailingZeros}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-semibold uppercase text-slate-500">Scientific Form</p>
                <p className="text-sm font-extrabold font-mono text-slate-900 mt-2">{calc.scientific}</p>
              </div>
            </div>

            <details className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <summary className="text-xs font-bold uppercase text-indigo-700 cursor-pointer select-none">
                Show Multiplication Steps (1 × 2 × … × {calc.n})
              </summary>
              <p className="mt-3 font-mono text-xs text-slate-800 break-words leading-relaxed bg-white border border-slate-200 rounded-lg p-3">
                {calc.expansion}
              </p>
            </details>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Factorial' : 'Copy Result'}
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
