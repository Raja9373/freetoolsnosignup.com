import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  calcAddSubtractPercent,
  calcPercentChange,
  calcPercentOf,
  calcWhatPercentOf,
} from '../../engines/calculatorBatch10Engine';

const fmtNum = (n: number) =>
  Number.isFinite(n)
    ? n.toLocaleString('en-US', { maximumFractionDigits: 4 })
    : '—';

const QUICK_PERCENTS = [5, 10, 12.5, 15, 18, 20, 25, 33.33, 50, 75];

export const PercentageCalculatorTool: React.FC = () => {
  // Mode 1: What is X% of Y?
  const [m1Pct, setM1Pct] = useState('15');
  const [m1Base, setM1Base] = useState('200');

  // Mode 2: X is what % of Y?
  const [m2Part, setM2Part] = useState('45');
  const [m2Whole, setM2Whole] = useState('180');

  // Mode 3: Percentage Change from X to Y
  const [m3From, setM3From] = useState('80');
  const [m3To, setM3To] = useState('100');

  // Mode 4: Add or Subtract X% from Y
  const [m4Base, setM4Base] = useState('1000');
  const [m4Pct, setM4Pct] = useState('18');
  const [m4Op, setM4Op] = useState<'add' | 'subtract'>('add');

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const r1 = calcPercentOf(Number(m1Pct) || 0, Number(m1Base) || 0);
  const r2 = calcWhatPercentOf(Number(m2Part) || 0, Number(m2Whole) || 0);
  const r3 = calcPercentChange(Number(m3From) || 0, Number(m3To) || 0);
  const r4 = calcAddSubtractPercent(Number(m4Base) || 0, Number(m4Pct) || 0, m4Op);

  const copyText = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const refBase = Math.max(0, Number(m1Base) || 0);

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Calculator 1: What is X% of Y? */}
        <div className="rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0A1633]">1. What is X% of Y?</h3>
            <button
              type="button"
              onClick={() => copyText('m1', `${m1Pct}% of ${m1Base} = ${fmtNum(r1)}`)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] hover:underline cursor-pointer"
            >
              {copiedId === 'm1' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === 'm1' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#0A1633]">
            <span>What is</span>
            <input
              data-testid="pct-m1-x"
              type="number"
              value={m1Pct}
              onChange={(e) => setM1Pct(e.target.value)}
              className="w-24 px-2.5 py-2 rounded-lg border border-[#0A1633]/20 bg-white font-mono tabular-nums font-bold text-right"
            />
            <span className="font-bold">% of</span>
            <input
              data-testid="pct-m1-y"
              type="number"
              value={m1Base}
              onChange={(e) => setM1Base(e.target.value)}
              className="w-28 px-2.5 py-2 rounded-lg border border-[#0A1633]/20 bg-white font-mono tabular-nums font-bold text-right"
            />
            <span>?</span>
          </div>
          <div className="rounded-xl bg-[#0A1633] text-white px-4 py-3 flex items-center justify-between">
            <span className="text-xs text-white/75">
              ({m1Pct || 0} / 100) × {m1Base || 0}
            </span>
            <span data-testid="pct-m1-result" className="font-mono tabular-nums text-xl font-extrabold text-[#E5C158]">
              {fmtNum(r1)}
            </span>
          </div>
        </div>

        {/* Calculator 2: X is what % of Y? */}
        <div className="rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0A1633]">2. X is what % of Y?</h3>
            <button
              type="button"
              onClick={() =>
                copyText('m2', `${m2Part} is ${r2 === null ? 'undefined' : `${fmtNum(r2)}%`} of ${m2Whole}`)
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] hover:underline cursor-pointer"
            >
              {copiedId === 'm2' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === 'm2' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#0A1633]">
            <input
              data-testid="pct-m2-x"
              type="number"
              value={m2Part}
              onChange={(e) => setM2Part(e.target.value)}
              className="w-24 px-2.5 py-2 rounded-lg border border-[#0A1633]/20 bg-white font-mono tabular-nums font-bold text-right"
            />
            <span className="font-bold">is what % of</span>
            <input
              data-testid="pct-m2-y"
              type="number"
              value={m2Whole}
              onChange={(e) => setM2Whole(e.target.value)}
              className="w-28 px-2.5 py-2 rounded-lg border border-[#0A1633]/20 bg-white font-mono tabular-nums font-bold text-right"
            />
            <span>?</span>
          </div>
          <div className="rounded-xl bg-[#0A1633] text-white px-4 py-3 flex items-center justify-between">
            <span className="text-xs text-white/75">
              ({m2Part || 0} / {m2Whole || 0}) × 100
            </span>
            <span data-testid="pct-m2-result" className="font-mono tabular-nums text-xl font-extrabold text-[#E5C158]">
              {r2 === null ? 'Divide by 0' : `${fmtNum(r2)}%`}
            </span>
          </div>
          {r2 !== null && (
            <div className="w-full h-2 rounded-full bg-[#0A1633]/10 overflow-hidden">
              <div
                className="h-full bg-[#7C3AED]"
                style={{ width: `${Math.max(0, Math.min(100, r2))}%` }}
              />
            </div>
          )}
        </div>

        {/* Calculator 3: Percentage Increase / Decrease */}
        <div className="rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0A1633]">3. Percentage Change (Increase / Decrease)</h3>
            <button
              type="button"
              onClick={() =>
                copyText(
                  'm3',
                  `Change from ${m3From} to ${m3To}: ${r3 === null ? 'N/A' : `${r3 >= 0 ? '+' : ''}${fmtNum(r3)}%`}`,
                )
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] hover:underline cursor-pointer"
            >
              {copiedId === 'm3' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === 'm3' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#0A1633]">
            <span>From</span>
            <input
              data-testid="pct-m3-from"
              type="number"
              value={m3From}
              onChange={(e) => setM3From(e.target.value)}
              className="w-28 px-2.5 py-2 rounded-lg border border-[#0A1633]/20 bg-white font-mono tabular-nums font-bold text-right"
            />
            <span className="font-bold">to</span>
            <input
              data-testid="pct-m3-to"
              type="number"
              value={m3To}
              onChange={(e) => setM3To(e.target.value)}
              className="w-28 px-2.5 py-2 rounded-lg border border-[#0A1633]/20 bg-white font-mono tabular-nums font-bold text-right"
            />
          </div>
          <div className="rounded-xl bg-[#0A1633] text-white px-4 py-3 flex items-center justify-between">
            <span className="text-xs text-white/75">
              {r3 === null ? 'Base cannot be 0' : r3 >= 0 ? 'Percentage Increase' : 'Percentage Decrease'}
            </span>
            <span
              data-testid="pct-m3-result"
              className={`font-mono tabular-nums text-xl font-extrabold ${
                r3 === null ? 'text-white/60' : r3 >= 0 ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {r3 === null ? '—' : `${r3 >= 0 ? '+' : ''}${fmtNum(r3)}%`}
            </span>
          </div>
        </div>

        {/* Calculator 4: Add or Subtract % */}
        <div className="rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0A1633]">4. Increase / Decrease by %</h3>
            <div className="inline-flex rounded-lg border border-[#0A1633]/15 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setM4Op('add')}
                className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
                  m4Op === 'add' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/70'
                }`}
              >
                + Add
              </button>
              <button
                type="button"
                onClick={() => setM4Op('subtract')}
                className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
                  m4Op === 'subtract' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/70'
                }`}
              >
                − Subtract
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#0A1633]">
            <input
              type="number"
              value={m4Base}
              onChange={(e) => setM4Base(e.target.value)}
              className="w-28 px-2.5 py-2 rounded-lg border border-[#0A1633]/20 bg-white font-mono tabular-nums font-bold text-right"
            />
            <span className="font-bold">{m4Op === 'add' ? '+' : '−'}</span>
            <input
              type="number"
              value={m4Pct}
              onChange={(e) => setM4Pct(e.target.value)}
              className="w-24 px-2.5 py-2 rounded-lg border border-[#0A1633]/20 bg-white font-mono tabular-nums font-bold text-right"
            />
            <span className="font-bold">%</span>
          </div>
          <div className="rounded-xl bg-[#0A1633] text-white px-4 py-3 flex items-center justify-between">
            <span className="text-xs text-white/75">
              Delta: {m4Op === 'add' ? '+' : '−'}
              {fmtNum(r4.delta)}
            </span>
            <span className="font-mono tabular-nums text-xl font-extrabold text-[#E5C158]">
              {fmtNum(r4.finalValue)}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Reference Table for Mode 1 Base */}
      <div className="space-y-2 pt-2 border-t border-[#0A1633]/10">
        <h3 className="text-sm font-bold text-[#0A1633]">
          Quick Percentage Table for {fmtNum(refBase)}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#FAF8F3] border-b border-[#0A1633]/12 text-[#0A1633]/75">
                <th className="py-2.5 px-3 font-bold">Percentage</th>
                <th className="py-2.5 px-3 font-bold text-right">Value (% of {fmtNum(refBase)})</th>
                <th className="py-2.5 px-3 font-bold text-right">After +Adding %</th>
                <th className="py-2.5 px-3 font-bold text-right">After −Subtracting %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A1633]/8 font-mono tabular-nums">
              {QUICK_PERCENTS.map((p) => {
                const v = (refBase * p) / 100;
                return (
                  <tr key={p} className="hover:bg-[#FAF8F3]/70">
                    <td className="py-2 px-3 font-bold text-[#7C3AED]">{p}%</td>
                    <td className="py-2 px-3 text-right font-bold text-[#0A1633]">{fmtNum(v)}</td>
                    <td className="py-2 px-3 text-right text-emerald-700">{fmtNum(refBase + v)}</td>
                    <td className="py-2 px-3 text-right text-[#0A1633]/80">{fmtNum(refBase - v)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
