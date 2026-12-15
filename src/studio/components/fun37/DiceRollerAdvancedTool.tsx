import React, { useMemo, useState } from 'react';
import { Check, Copy, Dices, FileSpreadsheet, RotateCcw } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile, getCryptoRandomInt } from './fun37Export';

const SIDE_OPTIONS = [4, 6, 8, 10, 12, 20] as const;

interface DiceRollRecord {
  id: number;
  sides: number;
  values: number[];
  total: number;
  average: number;
  time: string;
}

function rollCryptoDice(count: number, sides: number): number[] {
  const arr: number[] = [];
  for (let i = 0; i < count; i += 1) {
    arr.push(getCryptoRandomInt(sides) + 1);
  }
  return arr;
}

export const DiceRollerAdvancedTool: React.FC = () => {
  const [diceCount, setDiceCount] = useState<number>(2);
  const [sides, setSides] = useState<number>(6);
  const [currentValues, setCurrentValues] = useState<number[]>(() => rollCryptoDice(2, 6));
  const [history, setHistory] = useState<DiceRollRecord[]>(() => {
    const vals = rollCryptoDice(2, 6);
    const total = vals.reduce((a, b) => a + b, 0);
    return [
      {
        id: 1,
        sides: 6,
        values: vals,
        total,
        average: total / vals.length,
        time: 'Initial Roll',
      },
    ];
  });
  const [copied, setCopied] = useState<boolean>(false);

  const handleRoll = () => {
    const vals = rollCryptoDice(diceCount, sides);
    const total = vals.reduce((a, b) => a + b, 0);
    setCurrentValues(vals);
    setHistory((prev) => {
      const nextId = prev.length > 0 ? prev[0].id + 1 : 1;
      const entry: DiceRollRecord = {
        id: nextId,
        sides,
        values: vals,
        total,
        average: total / vals.length,
        time: new Date().toLocaleTimeString(),
      };
      return [entry, ...prev].slice(0, 20);
    });
    setCopied(false);
  };

  const handleClear = () => {
    setHistory([]);
    setCopied(false);
  };

  const currentTotal = currentValues.reduce((a, b) => a + b, 0);
  const currentAvg = currentValues.length > 0 ? currentTotal / currentValues.length : 0;

  const distribution = useMemo(() => {
    const counts = new Map<number, number>();
    for (let f = 1; f <= sides; f += 1) counts.set(f, 0);
    let totalDiceSeen = 0;
    for (const roll of history) {
      if (roll.sides === sides) {
        for (const v of roll.values) {
          counts.set(v, (counts.get(v) || 0) + 1);
          totalDiceSeen += 1;
        }
      }
    }
    return {
      totalDiceSeen,
      bars: Array.from({ length: sides }, (_, idx) => {
        const face = idx + 1;
        const hits = counts.get(face) || 0;
        const pct = totalDiceSeen > 0 ? (hits / totalDiceSeen) * 100 : 0;
        return { face, hits, pct };
      }),
    };
  }, [history, sides]);

  const handleCopy = async () => {
    const lines = [
      'DICE ROLLER HISTORY (Crypto Random)',
      `Latest Roll (${currentValues.length}d${sides}): [${currentValues.join(', ')}] | Total: ${currentTotal} | Average: ${currentAvg.toFixed(2)}`,
      '',
      'LAST 20 ROLLS:',
      ...history.map(
        (h) => `#${h.id} (${h.values.length}d${h.sides}): [${h.values.join(', ')}] -> Total ${h.total} (Avg ${h.average.toFixed(2)})`,
      ),
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Roll #', 'Dice Type', 'Individual Values', 'Total', 'Average', 'Time'],
      ...history.map((h) => [
        h.id,
        `${h.values.length}d${h.sides}`,
        h.values.join(' '),
        h.total,
        h.average.toFixed(2),
        h.time,
      ]),
    ];
    downloadCsvFile('dice-roller-history.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Dices className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Advanced Crypto Dice Roller</h2>
              <p className="text-xs text-slate-500">1–6 dice • d4, d6, d8, d10, d12, d20 • Total, Average, Distribution &amp; Last 20 History</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy History'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#E5C158]" />
              Download CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <span className="block text-xs font-bold text-slate-700">Number of Dice (1–6)</span>
            <div className="mt-2 grid grid-cols-6 gap-1.5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setDiceCount(n)}
                  className={`rounded-lg py-2 text-sm font-extrabold ${
                    diceCount === n
                      ? 'bg-[#0A1633] text-[#E5C158]'
                      : 'border border-slate-300 bg-white text-[#0A1633] hover:bg-slate-50'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <span className="block text-xs font-bold text-slate-700">Dice Sides</span>
            <div className="mt-2 grid grid-cols-6 gap-1.5">
              {SIDE_OPTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSides(s)}
                  className={`rounded-lg py-2 text-xs font-extrabold ${
                    sides === s
                      ? 'bg-[#0A1633] text-[#E5C158]'
                      : 'border border-slate-300 bg-white text-[#0A1633] hover:bg-slate-50'
                  }`}
                >
                  d{s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRoll}
            data-testid="dice-roll-btn"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#132550]"
          >
            <Dices className="h-4 w-4 text-[#E5C158]" />
            Roll {diceCount}d{sides}
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-[#0A1633] hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Clear History
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white sm:col-span-2">
            <p className="text-xs text-slate-300">Individual Dice Values</p>
            <div data-testid="dice-values" className="mt-2.5 flex flex-wrap gap-2.5">
              {currentValues.map((v, idx) => (
                <div
                  key={idx}
                  className="flex h-14 w-14 flex-col items-center justify-center rounded-xl bg-[#E5C158] text-[#0A1633] shadow-xs"
                >
                  <span className="text-2xl font-extrabold leading-none">{v}</span>
                  <span className="mt-0.5 text-[9px] font-bold uppercase">Die {idx + 1}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4 flex flex-col justify-center">
            <p className="text-xs text-slate-600">Total Sum</p>
            <p data-testid="dice-total" className="text-3xl font-extrabold text-[#0A1633]">{currentTotal}</p>
            <p className="mt-1 text-xs font-semibold text-[#16A34A]">
              Average: {currentAvg.toFixed(2)} per die
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-[#0A1633]">
            Face Distribution for d{sides} ({distribution.totalDiceSeen} dice rolled)
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {distribution.bars.map((b) => (
              <div key={b.face} className="flex items-center gap-2.5 text-xs">
                <span className="w-8 font-mono font-bold text-[#0A1633]">{b.face}</span>
                <progress
                  aria-label={`Face ${b.face} frequency`}
                  value={Math.round(b.pct)}
                  max={100}
                  className="h-2.5 flex-1 overflow-hidden rounded-full accent-[#0A1633] [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-[#0A1633]"
                />
                <span className="w-20 text-right font-mono text-slate-600">
                  {b.hits} ({b.pct.toFixed(0)}%)
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Roll History (Last 20)</h3>
          {history.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 bg-[#FAF8F3] p-5 text-center text-xs text-slate-500">
              No rolls recorded yet.
            </p>
          ) : (
            <div className="max-h-64 overflow-y-auto overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="px-2.5 py-2 font-semibold">#</th>
                    <th className="px-2.5 py-2 font-semibold">Dice</th>
                    <th className="px-2.5 py-2 font-semibold">Values</th>
                    <th className="px-2.5 py-2 text-right font-semibold">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.id} className="border-b border-slate-100">
                      <td className="px-2.5 py-2 font-bold text-[#0A1633]">{h.id}</td>
                      <td className="px-2.5 py-2 font-mono text-slate-600">{h.values.length}d{h.sides}</td>
                      <td className="px-2.5 py-2 font-mono font-bold text-[#0A1633]">{h.values.join(', ')}</td>
                      <td className="px-2.5 py-2 text-right font-extrabold text-[#16A34A]">{h.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
