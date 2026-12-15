import React, { useMemo, useState } from 'react';
import { Check, Copy, Dices, Download } from 'lucide-react';
import { cleanNum, copyTextToClipboard, downloadTextFile, gcdNumber } from './math42Export';

const PRESETS = [
  { label: 'Fair Coin (1/2)', fav: 1, total: 2 },
  { label: '6-Sided Die (1/6)', fav: 1, total: 6 },
  { label: 'Even on Die (3/6)', fav: 3, total: 6 },
  { label: 'Ace in Deck (4/52)', fav: 4, total: 52 },
  { label: 'Two Heads (1/4)', fav: 1, total: 4 },
];

export const ProbabilityCalculatorTool: React.FC = () => {
  const [favourableInput, setFavourableInput] = useState<string>('1');
  const [totalInput, setTotalInput] = useState<string>('6');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const fav = parseFloat(favourableInput);
    const total = parseFloat(totalInput);
    if (!Number.isFinite(fav) || !Number.isFinite(total) || total <= 0 || fav < 0) {
      return { error: 'Enter a non-negative favourable count and a total outcomes count greater than 0.' };
    }
    if (fav > total) {
      return { error: 'Favourable outcomes cannot exceed total possible outcomes.' };
    }

    const prob = fav / total;
    const pct = prob * 100;
    const compProb = 1 - prob;
    const compPct = compProb * 100;
    const unfav = total - fav;

    const canReduce = Number.isInteger(fav) && Number.isInteger(total);
    const g = canReduce && fav > 0 ? gcdNumber(fav, total) : 1;
    const fracStr = canReduce
      ? fav === 0
        ? '0'
        : `${fav / g}/${total / g}`
      : `${cleanNum(fav)}/${cleanNum(total)}`;

    const gOdds = canReduce && fav > 0 && unfav > 0 ? gcdNumber(fav, unfav) : 1;
    const oddsFor =
      fav === 0
        ? '0 : 1 (Impossible)'
        : unfav === 0
          ? '1 : 0 (Certain)'
          : `${cleanNum(fav / gOdds)} : ${cleanNum(unfav / gOdds)}`;
    const oddsAgainst =
      fav === 0
        ? '1 : 0'
        : unfav === 0
          ? '0 : 1'
          : `${cleanNum(unfav / gOdds)} : ${cleanNum(fav / gOdds)}`;

    return {
      error: null,
      fav,
      total,
      unfav,
      prob,
      pct,
      compProb,
      compPct,
      fracStr,
      oddsFor,
      oddsAgainst,
    };
  }, [favourableInput, totalInput]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Probability Calculator Report',
      '=============================',
      `Favourable Outcomes: ${cleanNum(calc.fav!)}`,
      `Total Possible Outcomes: ${cleanNum(calc.total!)}`,
      `Reduced Fraction: ${calc.fracStr}`,
      `Probability P(A): ${cleanNum(calc.prob!, 6)} (${cleanNum(calc.pct!, 4)}%)`,
      `Complement P(not A): ${cleanNum(calc.compProb!, 6)} (${cleanNum(calc.compPct!, 4)}%)`,
      `Odds in Favour: ${calc.oddsFor}`,
      `Odds Against: ${calc.oddsAgainst}`,
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!reportText) return;
    const ok = await copyTextToClipboard(reportText);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('probability-report.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Dices className="w-5 h-5 text-indigo-600" />
              Probability, Odds & Complement Calculator
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Compute event probability %, decimal, reduced fraction, complement P(not A), and odds from favourable and total outcomes.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setFavourableInput(String(p.fav));
                  setTotalInput(String(p.total));
                  setCopied(false);
                }}
                className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prob-fav" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Favourable Outcomes
            </label>
            <input
              id="prob-fav"
              type="number"
              min={0}
              step="1"
              value={favourableInput}
              onChange={(e) => {
                setFavourableInput(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="prob-tot" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Total Possible Outcomes
            </label>
            <input
              id="prob-tot"
              type="number"
              min={1}
              step="1"
              value={totalInput}
              onChange={(e) => {
                setTotalInput(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900"
            />
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-semibold uppercase text-indigo-700">Probability %</p>
                <p className="text-2xl sm:text-3xl font-extrabold font-mono text-indigo-950 mt-1" data-testid="prob-pct">
                  {cleanNum(calc.pct!, 2)}%
                </p>
                <p className="text-xs font-mono text-indigo-700 mt-0.5">
                  Fraction: {calc.fracStr} ({cleanNum(calc.prob!, 4)})
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-600">Complement P(not A)</p>
                <p className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-900 mt-1">
                  {cleanNum(calc.compPct!, 2)}%
                </p>
                <p className="text-xs font-mono text-slate-500 mt-0.5">{cleanNum(calc.compProb!, 4)}</p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-semibold uppercase text-emerald-700">Odds For</p>
                <p className="text-2xl font-extrabold font-mono text-emerald-950 mt-1">{calc.oddsFor}</p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
                <p className="text-xs font-semibold uppercase text-amber-700">Odds Against</p>
                <p className="text-2xl font-extrabold font-mono text-amber-950 mt-1">{calc.oddsAgainst}</p>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                <span>Likelihood Scale</span>
                <span>{cleanNum(calc.pct!, 2)}%</span>
              </div>
              <progress
                value={calc.pct}
                max={100}
                className="w-full h-3 rounded-full overflow-hidden accent-indigo-600"
              />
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
