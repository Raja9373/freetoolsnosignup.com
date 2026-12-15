import React, { useMemo, useState } from 'react';
import { Calculator, Check, Copy, Download } from 'lucide-react';
import { cleanNum, copyTextToClipboard, downloadTextFile, gcdNumber } from './math42Export';

type FractionOp = '+' | '-' | '×' | '÷';

const OPS: FractionOp[] = ['+', '-', '×', '÷'];

export const FractionCalculatorTool: React.FC = () => {
  const [n1, setN1] = useState<string>('3');
  const [d1, setD1] = useState<string>('4');
  const [op, setOp] = useState<FractionOp>('+');
  const [n2, setN2] = useState<string>('5');
  const [d2, setD2] = useState<string>('6');
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    const a = parseInt(n1, 10);
    const b = parseInt(d1, 10);
    const c = parseInt(n2, 10);
    const d = parseInt(d2, 10);

    if (!Number.isInteger(a) || !Number.isInteger(b) || !Number.isInteger(c) || !Number.isInteger(d)) {
      return { error: 'Enter whole integers for all numerators and denominators.' };
    }
    if (b === 0 || d === 0) {
      return { error: 'Denominators cannot be zero.' };
    }
    if (op === '÷' && c === 0) {
      return { error: 'Cannot divide by a zero fraction (second numerator is 0).' };
    }

    // Normalize signs so denominators are positive
    const na = b < 0 ? -a : a;
    const da = Math.abs(b);
    const nc = d < 0 ? -c : c;
    const dc = Math.abs(d);

    let rawNum = 0;
    let rawDen = 1;
    const steps: string[] = [];

    if (op === '+' || op === '-') {
      const denGcd = gcdNumber(da, dc);
      const commonDen = (da / denGcd) * dc;
      const mult1 = commonDen / da;
      const mult2 = commonDen / dc;
      const scaled1 = na * mult1;
      const scaled2 = nc * mult2;
      rawNum = op === '+' ? scaled1 + scaled2 : scaled1 - scaled2;
      rawDen = commonDen;
      steps.push(`1. Find LCM of denominators ${da} and ${dc}: GCD(${da}, ${dc}) = ${denGcd}, so LCM = (${da} × ${dc}) ÷ ${denGcd} = ${commonDen}.`);
      steps.push(`2. Convert fractions to common denominator ${commonDen}: ${scaled1}/${commonDen} ${op} ${scaled2}/${commonDen}.`);
      steps.push(`3. Combine numerators: (${scaled1} ${op} ${scaled2}) / ${commonDen} = ${rawNum}/${rawDen}.`);
    } else if (op === '×') {
      rawNum = na * nc;
      rawDen = da * dc;
      steps.push(`1. Multiply numerators: ${na} × ${nc} = ${rawNum}.`);
      steps.push(`2. Multiply denominators: ${da} × ${dc} = ${rawDen}.`);
      steps.push(`3. Unsimplified product: ${rawNum}/${rawDen}.`);
    } else {
      rawNum = na * dc;
      rawDen = da * nc;
      if (rawDen < 0) {
        rawNum = -rawNum;
        rawDen = -rawDen;
      }
      steps.push(`1. Flip second fraction (reciprocal): ${nc}/${dc} → ${dc}/${nc}.`);
      steps.push(`2. Multiply across: (${na} × ${dc}) / (${da} × ${nc}) = ${rawNum}/${rawDen}.`);
    }

    const simplifyGcd = rawNum === 0 ? rawDen : gcdNumber(rawNum, rawDen);
    const simpNum = rawNum === 0 ? 0 : rawNum / simplifyGcd;
    const simpDen = rawNum === 0 ? 1 : rawDen / simplifyGcd;

    if (simplifyGcd > 1 && rawNum !== 0) {
      steps.push(`4. Simplify using GCD(${Math.abs(rawNum)}, ${rawDen}) = ${simplifyGcd}: ${simpNum}/${simpDen}.`);
    } else {
      steps.push(`4. Fraction ${simpNum}/${simpDen} is already in lowest terms.`);
    }

    const simplifiedStr = simpDen === 1 ? `${simpNum}` : `${simpNum}/${simpDen}`;
    const decimal = simpNum / simpDen;

    let mixedStr = '—';
    if (Math.abs(simpNum) > simpDen && simpDen > 1) {
      const sign = simpNum < 0 ? '-' : '';
      const absN = Math.abs(simpNum);
      const whole = Math.floor(absN / simpDen);
      const rem = absN % simpDen;
      mixedStr = rem === 0 ? `${sign}${whole}` : `${sign}${whole} ${rem}/${simpDen}`;
    } else if (simpDen === 1) {
      mixedStr = `${simpNum} (whole number)`;
    } else {
      mixedStr = `${simplifiedStr} (proper fraction)`;
    }

    return {
      error: null,
      expression: `${na}/${da} ${op} ${nc}/${dc}`,
      simplifiedStr,
      decimal,
      mixedStr,
      steps,
    };
  }, [n1, d1, op, n2, d2]);

  const reportText = useMemo(() => {
    if (result.error) return '';
    return [
      'Fraction Calculator Solution',
      '============================',
      `Expression: ${result.expression}`,
      `Simplified Fraction: ${result.simplifiedStr}`,
      `Decimal Value: ${cleanNum(result.decimal!, 6)}`,
      `Mixed Number: ${result.mixedStr}`,
      '',
      'Steps:',
      ...result.steps!,
    ].join('\n');
  }, [result]);

  const handleCopy = async () => {
    if (!reportText) return;
    const ok = await copyTextToClipboard(reportText);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('fraction-calculation.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-indigo-600" />
            Fraction Calculator (+, −, ×, ÷ with LCM/GCD Steps)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Add, subtract, multiply, or divide fractions to get simplified results, decimals, mixed numbers, and LCM/GCD steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
            <span className="block text-xs font-bold uppercase text-slate-600 text-center">Fraction 1</span>
            <input
              type="number"
              aria-label="First numerator"
              value={n1}
              onChange={(e) => {
                setN1(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-center text-base font-bold text-slate-900"
            />
            <div className="border-t-2 border-slate-700 mx-4" />
            <input
              type="number"
              aria-label="First denominator"
              value={d1}
              onChange={(e) => {
                setD1(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-center text-base font-bold text-slate-900"
            />
          </div>

          <div className="grid grid-cols-4 md:grid-cols-2 gap-2">
            {OPS.map((symbol) => (
              <button
                key={symbol}
                type="button"
                onClick={() => {
                  setOp(symbol);
                  setCopied(false);
                }}
                className={`rounded-xl py-3 text-xl font-extrabold border transition-colors ${
                  op === symbol
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {symbol}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
            <span className="block text-xs font-bold uppercase text-slate-600 text-center">Fraction 2</span>
            <input
              type="number"
              aria-label="Second numerator"
              value={n2}
              onChange={(e) => {
                setN2(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-center text-base font-bold text-slate-900"
            />
            <div className="border-t-2 border-slate-700 mx-4" />
            <input
              type="number"
              aria-label="Second denominator"
              value={d2}
              onChange={(e) => {
                setD2(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-center text-base font-bold text-slate-900"
            />
          </div>
        </div>

        {result.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {result.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-semibold uppercase text-indigo-700">Simplified Fraction</p>
                <p className="text-3xl font-extrabold font-mono text-indigo-950 mt-1" data-testid="fraction-result">
                  {result.simplifiedStr}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-600">Mixed Number</p>
                <p className="text-2xl font-extrabold font-mono text-slate-900 mt-1">{result.mixedStr}</p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-semibold uppercase text-emerald-700">Decimal Value</p>
                <p className="text-2xl font-extrabold font-mono text-emerald-950 mt-1">
                  {cleanNum(result.decimal!, 6)}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
              <p className="text-xs font-bold uppercase text-slate-600">Step-by-Step Solution (LCM / GCD)</p>
              <ul className="space-y-1 text-xs sm:text-sm text-slate-800 font-mono">
                {result.steps!.map((s) => (
                  <li key={s}>{s}</li>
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
                {copied ? 'Copied Solution' : 'Copy Solution'}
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
