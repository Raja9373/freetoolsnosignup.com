import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Scale } from 'lucide-react';
import { cleanNum, copyTextToClipboard, downloadTextFile, gcdNumber } from './math42Export';

export const RatioCalculatorTool: React.FC = () => {
  const [ratioA, setRatioA] = useState<string>('12');
  const [ratioB, setRatioB] = useState<string>('20');
  const [totalAmount, setTotalAmount] = useState<string>('800');
  const [knownC, setKnownC] = useState<string>('15');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const a = parseFloat(ratioA);
    const b = parseFloat(ratioB);
    const amt = parseFloat(totalAmount);
    const c = parseFloat(knownC);

    if (!Number.isFinite(a) || !Number.isFinite(b) || a <= 0 || b <= 0) {
      return { error: 'Enter positive numbers for both parts of Ratio A : B.' };
    }

    // Exact integer simplification (handle decimals up to 4 places by scaling)
    const scale = 10000;
    const intA = Math.round(a * scale);
    const intB = Math.round(b * scale);
    const g = gcdNumber(intA, intB);
    const simpA = intA / g;
    const simpB = intB / g;

    const totalParts = a + b;
    const validAmt = Number.isFinite(amt) && amt >= 0 ? amt : 0;
    const shareA = (a / totalParts) * validAmt;
    const shareB = (b / totalParts) * validAmt;
    const pctA = (a / totalParts) * 100;
    const pctB = (b / totalParts) * 100;

    const validC = Number.isFinite(c) ? c : 0;
    const missingX = (b * validC) / a;

    return {
      error: null,
      a,
      b,
      simpA,
      simpB,
      validAmt,
      shareA,
      shareB,
      pctA,
      pctB,
      validC,
      missingX,
    };
  }, [ratioA, ratioB, totalAmount, knownC]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Ratio Calculator Report',
      '=======================',
      `Input Ratio: ${cleanNum(calc.a!)} : ${cleanNum(calc.b!)}`,
      `Simplified Ratio: ${calc.simpA} : ${calc.simpB}`,
      `Unit Ratio: 1 : ${cleanNum(calc.b! / calc.a!, 4)}`,
      '',
      `Divide Amount (${cleanNum(calc.validAmt!)}):`,
      `  Part A (${cleanNum(calc.pctA!, 2)}%): ${cleanNum(calc.shareA!, 4)}`,
      `  Part B (${cleanNum(calc.pctB!, 2)}%): ${cleanNum(calc.shareB!, 4)}`,
      '',
      `Proportion Solver (${cleanNum(calc.a!)} : ${cleanNum(calc.b!)} = ${cleanNum(calc.validC!)} : X):`,
      `  X = (${cleanNum(calc.b!)} × ${cleanNum(calc.validC!)}) ÷ ${cleanNum(calc.a!)} = ${cleanNum(calc.missingX!, 4)}`,
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!reportText) return;
    const ok = await copyTextToClipboard(reportText);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('ratio-calculation.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Scale className="w-5 h-5 text-indigo-600" />
            Ratio Simplifier, Amount Splitter & Proportion Solver
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Simplify ratio A : B, divide any total amount proportionally, and solve missing value X in A : B = C : X.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="rat-a" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Ratio Part A
            </label>
            <input
              id="rat-a"
              type="number"
              step="any"
              value={ratioA}
              onChange={(e) => {
                setRatioA(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base font-bold text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="rat-b" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Ratio Part B
            </label>
            <input
              id="rat-b"
              type="number"
              step="any"
              value={ratioB}
              onChange={(e) => {
                setRatioB(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base font-bold text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="rat-amt" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Amount to Divide
            </label>
            <input
              id="rat-amt"
              type="number"
              step="any"
              value={totalAmount}
              onChange={(e) => {
                setTotalAmount(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base font-bold text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="rat-c" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Known Value C (A:B = C:X)
            </label>
            <input
              id="rat-c"
              type="number"
              step="any"
              value={knownC}
              onChange={(e) => {
                setKnownC(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base font-bold text-slate-900"
            />
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-semibold uppercase text-indigo-700">Simplified Ratio</p>
                <p className="text-3xl font-extrabold font-mono text-indigo-950 mt-1" data-testid="simplified-ratio">
                  {calc.simpA} : {calc.simpB}
                </p>
                <p className="text-xs text-indigo-700 mt-1">
                  Unit ratio: 1 : {cleanNum(calc.b! / calc.a!, 4)}
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-semibold uppercase text-emerald-700">
                  Divide {cleanNum(calc.validAmt!)} by {calc.simpA}:{calc.simpB}
                </p>
                <p className="text-lg font-extrabold font-mono text-emerald-950 mt-1">
                  A = {cleanNum(calc.shareA!, 4)} ({cleanNum(calc.pctA!, 1)}%)
                </p>
                <p className="text-lg font-extrabold font-mono text-emerald-950">
                  B = {cleanNum(calc.shareB!, 4)} ({cleanNum(calc.pctB!, 1)}%)
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-600">
                  Missing Value ({cleanNum(calc.a!)}:{cleanNum(calc.b!)} = {cleanNum(calc.validC!)}:X)
                </p>
                <p className="text-3xl font-extrabold font-mono text-slate-900 mt-1" data-testid="missing-x">
                  X = {cleanNum(calc.missingX!, 4)}
                </p>
                <p className="text-xs font-mono text-slate-500 mt-1">
                  ({cleanNum(calc.b!)} × {cleanNum(calc.validC!)}) ÷ {cleanNum(calc.a!)}
                </p>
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
