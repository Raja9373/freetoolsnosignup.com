import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Percent } from 'lucide-react';
import { cleanNum, copyTextToClipboard, downloadTextFile } from './math42Export';

type PercentageMode = 'of' | 'whatPct' | 'change';

export const PercentageCalculatorTool: React.FC = () => {
  const [mode, setMode] = useState<PercentageMode>('of');
  const [valA, setValA] = useState<string>('20');
  const [valB, setValB] = useState<string>('500');
  const [copied, setCopied] = useState<boolean>(false);

  const switchMode = (next: PercentageMode) => {
    setMode(next);
    setCopied(false);
    if (next === 'of') {
      setValA('20');
      setValB('500');
    } else if (next === 'whatPct') {
      setValA('100');
      setValB('500');
    } else {
      setValA('400');
      setValB('500');
    }
  };

  const calc = useMemo(() => {
    const a = parseFloat(valA);
    const b = parseFloat(valB);
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      return { error: 'Enter valid numeric values in both fields.' };
    }

    if (mode === 'of') {
      const ans = (a / 100) * b;
      return {
        error: null,
        headline: cleanNum(ans, 6),
        subtitle: `${cleanNum(a)}% of ${cleanNum(b)} = ${cleanNum(ans, 6)}`,
        formula: `(${cleanNum(a)} ÷ 100) × ${cleanNum(b)} = ${cleanNum(ans, 6)}`,
        extra: `Remaining after subtracting ${cleanNum(a)}%: ${cleanNum(b - ans, 6)} | Adding ${cleanNum(a)}%: ${cleanNum(b + ans, 6)}`,
      };
    }

    if (mode === 'whatPct') {
      if (b === 0) return { error: 'Total value (Y) cannot be 0.' };
      const pct = (a / b) * 100;
      return {
        error: null,
        headline: `${cleanNum(pct, 4)}%`,
        subtitle: `${cleanNum(a)} is ${cleanNum(pct, 4)}% of ${cleanNum(b)}`,
        formula: `(${cleanNum(a)} ÷ ${cleanNum(b)}) × 100 = ${cleanNum(pct, 4)}%`,
        extra: `Complement to 100%: ${cleanNum(100 - pct, 4)}%`,
      };
    }

    if (a === 0) return { error: 'Original value (From) cannot be 0 for percentage change.' };
    const diff = b - a;
    const pctChange = (diff / Math.abs(a)) * 100;
    const dir = diff > 0 ? 'Increase' : diff < 0 ? 'Decrease' : 'No Change';
    return {
      error: null,
      headline: `${diff > 0 ? '+' : ''}${cleanNum(pctChange, 4)}% (${dir})`,
      subtitle: `From ${cleanNum(a)} to ${cleanNum(b)} is a ${cleanNum(Math.abs(pctChange), 4)}% ${dir.toLowerCase()}`,
      formula: `((${cleanNum(b)} − ${cleanNum(a)}) ÷ |${cleanNum(a)}|) × 100 = ${cleanNum(pctChange, 4)}%`,
      extra: `Absolute Difference: ${diff > 0 ? '+' : ''}${cleanNum(diff, 6)}`,
    };
  }, [mode, valA, valB]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Percentage Calculator Result',
      '============================',
      `Summary: ${calc.subtitle}`,
      `Result: ${calc.headline}`,
      `Formula: ${calc.formula}`,
      `Additional Info: ${calc.extra}`,
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!reportText) return;
    const ok = await copyTextToClipboard(reportText);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('percentage-calculation.txt', reportText);
  };

  const labelA =
    mode === 'of' ? 'Percentage (X %)' : mode === 'whatPct' ? 'Part Value (X)' : 'Original Value (From)';
  const labelB =
    mode === 'of' ? 'Base Value (Y)' : mode === 'whatPct' ? 'Whole Value (Y)' : 'New Value (To)';

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Percent className="w-5 h-5 text-indigo-600" />
            3-Mode Percentage Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Calculate X% of Y, find what percent X is of Y, or measure percentage increase/decrease with step-by-step formulas.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {[
            { id: 'of' as const, label: '1. X% of Y' },
            { id: 'whatPct' as const, label: '2. X is what % of Y' },
            { id: 'change' as const, label: '3. Increase / Decrease %' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchMode(tab.id)}
              className={`rounded-xl py-2.5 px-3 text-xs font-bold border transition-colors ${
                mode === tab.id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="pct-a" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              {labelA}
            </label>
            <input
              id="pct-a"
              type="number"
              step="any"
              value={valA}
              onChange={(e) => {
                setValA(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="pct-b" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              {labelB}
            </label>
            <input
              id="pct-b"
              type="number"
              step="any"
              value={valB}
              onChange={(e) => {
                setValB(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-5 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">Calculated Result</p>
              <p className="text-3xl sm:text-4xl font-extrabold text-indigo-950" data-testid="pct-result">
                {calc.headline}
              </p>
              <p className="text-sm font-semibold text-indigo-900">{calc.subtitle}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5 text-xs">
              <p className="font-bold uppercase text-slate-600">Formula Shown</p>
              <p className="font-mono text-sm font-bold text-slate-900">{calc.formula}</p>
              <p className="text-slate-600 pt-1">{calc.extra}</p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Result' : 'Copy Result'}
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
