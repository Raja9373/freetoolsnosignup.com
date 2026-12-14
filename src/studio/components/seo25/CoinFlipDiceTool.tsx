import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadCsvFile } from './seo25Export';

type DieSides = 4 | 6 | 8 | 10 | 12 | 20;

interface HistoryEntry {
  id: number;
  kind: 'Coin Flip' | 'Dice Roll';
  detail: string;
  total: number;
  average: number;
  time: string;
}

function cryptoRandRange(min: number, max: number): number {
  const span = max - min + 1;
  const maxUint32 = 0xffffffff;
  const limit = maxUint32 - ((maxUint32 + 1) % span);
  const buf = new Uint32Array(1);
  let val = 0;
  do {
    window.crypto.getRandomValues(buf);
    val = buf[0];
  } while (val > limit);
  return min + (val % span);
}

export const CoinFlipDiceTool: React.FC = () => {
  // Coin state
  const [lastCoin, setLastCoin] = useState<'Heads' | 'Tails' | null>(null);
  const [headsCount, setHeadsCount] = useState(0);
  const [tailsCount, setTailsCount] = useState(0);

  // Dice state
  const [diceCount, setDiceCount] = useState(2);
  const [dieSides, setDieSides] = useState<DieSides>(6);
  const [lastRolls, setLastRolls] = useState<number[]>([]);

  // Unified last-20 history
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [nextId, setNextId] = useState(1);
  const [copied, setCopied] = useState(false);

  const totalFlips = headsCount + tailsCount;
  const headsPct = totalFlips > 0 ? (headsCount / totalFlips) * 100 : 0;
  const tailsPct = totalFlips > 0 ? (tailsCount / totalFlips) * 100 : 0;

  const diceStats = useMemo(() => {
    if (lastRolls.length === 0) return { total: 0, avg: 0 };
    const total = lastRolls.reduce((acc, v) => acc + v, 0);
    return { total, avg: total / lastRolls.length };
  }, [lastRolls]);

  useEffect(() => {
    setCopied(false);
  }, [history]);

  const handleFlipCoin = () => {
    const result: 'Heads' | 'Tails' = cryptoRandRange(0, 1) === 0 ? 'Heads' : 'Tails';
    setLastCoin(result);
    if (result === 'Heads') setHeadsCount((c) => c + 1);
    else setTailsCount((c) => c + 1);

    const entry: HistoryEntry = {
      id: nextId,
      kind: 'Coin Flip',
      detail: result,
      total: result === 'Heads' ? 1 : 0,
      average: result === 'Heads' ? 1 : 0,
      time: new Date().toLocaleTimeString(),
    };
    setNextId((id) => id + 1);
    setHistory((prev) => [entry, ...prev].slice(0, 20));
  };

  const handleRollDice = () => {
    const rolls: number[] = [];
    for (let i = 0; i < diceCount; i += 1) {
      rolls.push(cryptoRandRange(1, dieSides));
    }
    const total = rolls.reduce((acc, v) => acc + v, 0);
    const avg = total / rolls.length;
    setLastRolls(rolls);

    const entry: HistoryEntry = {
      id: nextId,
      kind: 'Dice Roll',
      detail: `${diceCount}d${dieSides}: [${rolls.join(', ')}]`,
      total,
      average: Number(avg.toFixed(2)),
      time: new Date().toLocaleTimeString(),
    };
    setNextId((id) => id + 1);
    setHistory((prev) => [entry, ...prev].slice(0, 20));
  };

  const handleClear = () => {
    setLastCoin(null);
    setHeadsCount(0);
    setTailsCount(0);
    setLastRolls([]);
    setHistory([]);
  };

  const handleCopyHistory = async () => {
    if (history.length === 0) return;
    const text = history
      .map((h) => `#${h.id} [${h.time}] ${h.kind}: ${h.detail} (Total: ${h.total}, Avg: ${h.average})`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadCsv = () => {
    if (history.length === 0) return;
    const rows: Array<Array<string | number>> = [
      ['#', 'Time', 'Type', 'Result', 'Total', 'Average'],
      ...history.map((h) => [h.id, h.time, h.kind, h.detail, h.total, h.average]),
    ];
    downloadCsvFile('coin-dice-history.csv', rows);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Coin Flip Card */}
        <div className="rounded-2xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#0A1633]">Instant Coin Flip</h3>
            <span className="text-xs font-mono text-[#0A1633]/65">Flips: {totalFlips}</span>
          </div>

          <div className="rounded-xl bg-[#0A1633] text-white p-5 text-center space-y-2">
            <p className="text-xs uppercase tracking-wider text-white/65 font-semibold">Latest Result</p>
            <p data-testid="coin-result" className="text-3xl font-extrabold text-[#E5C158]">
              {lastCoin ?? 'Ready'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl bg-white border border-[#0A1633]/10 p-3">
              <p className="text-xs font-semibold text-[#0A1633]/65">Heads</p>
              <p data-testid="coin-heads" className="mt-0.5 text-lg font-extrabold text-[#0A1633] tabular-nums">
                {headsCount} ({headsPct.toFixed(1)}%)
              </p>
            </div>
            <div className="rounded-xl bg-white border border-[#0A1633]/10 p-3">
              <p className="text-xs font-semibold text-[#0A1633]/65">Tails</p>
              <p data-testid="coin-tails" className="mt-0.5 text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {tailsCount} ({tailsPct.toFixed(1)}%)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleFlipCoin}
            className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-sm font-bold cursor-pointer"
          >
            Flip Coin
          </button>
        </div>

        {/* Dice Roller Card */}
        <div className="rounded-2xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#0A1633]">Instant Dice Roller</h3>
            <span className="text-xs font-mono text-[#0A1633]/65">
              {diceCount}d{dieSides}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#0A1633]">Number of Dice (1–6)</span>
              <select
                aria-label="Number of Dice"
                value={diceCount}
                onChange={(e) => setDiceCount(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633]"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'Die' : 'Dice'}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#0A1633]">Die Type</span>
              <select
                aria-label="Die Type"
                value={dieSides}
                onChange={(e) => setDieSides(Number(e.target.value) as DieSides)}
                className="w-full h-10 px-3 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633]"
              >
                <option value={4}>d4 (4-sided)</option>
                <option value={6}>d6 (6-sided)</option>
                <option value={8}>d8 (8-sided)</option>
                <option value={10}>d10 (10-sided)</option>
                <option value={12}>d12 (12-sided)</option>
                <option value={20}>d20 (20-sided)</option>
              </select>
            </label>
          </div>

          <div className="rounded-xl bg-white border border-[#0A1633]/10 p-4 space-y-2">
            <div data-testid="dice-faces" className="flex flex-wrap items-center justify-center gap-2 min-h-[44px]">
              {lastRolls.length > 0 ? (
                lastRolls.map((val, idx) => (
                  <span
                    key={`${idx}-${val}`}
                    className="w-11 h-11 rounded-xl bg-[#0A1633] text-[#E5C158] font-mono text-lg font-extrabold flex items-center justify-center"
                  >
                    {val}
                  </span>
                ))
              ) : (
                <span className="text-xs text-[#0A1633]/55">Click Roll Dice for instant results</span>
              )}
            </div>
            <div className="flex items-center justify-center gap-6 pt-1 border-t border-[#0A1633]/10 text-xs font-bold">
              <span data-testid="dice-total" className="text-[#0A1633]">
                Total: <strong className="text-[#7C3AED] font-mono">{diceStats.total}</strong>
              </span>
              <span data-testid="dice-avg" className="text-[#0A1633]">
                Average: <strong className="text-[#16A34A] font-mono">{diceStats.avg.toFixed(2)}</strong>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRollDice}
            className="w-full py-3 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-bold cursor-pointer"
          >
            Roll Dice
          </button>
        </div>
      </div>

      {/* History Table (Last 20) */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#0A1633]">Roll &amp; Flip History (Last 20)</h3>
          <button
            type="button"
            onClick={handleClear}
            disabled={history.length === 0}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        </div>

        {history.length > 0 ? (
          <div className="overflow-x-auto max-h-64 overflow-y-auto">
            <table data-testid="history-table" className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#0A1633]/15 text-[#0A1633]/70">
                  <th className="py-1.5 pr-3">#</th>
                  <th className="py-1.5 pr-3">Type</th>
                  <th className="py-1.5 pr-3">Result</th>
                  <th className="py-1.5 pr-3">Total</th>
                  <th className="py-1.5 pr-3">Avg</th>
                  <th className="py-1.5">Time</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item.id} className="border-b border-[#0A1633]/8">
                    <td className="py-1.5 pr-3 font-mono text-[#0A1633]/55">{item.id}</td>
                    <td className="py-1.5 pr-3 font-bold text-[#0A1633]">{item.kind}</td>
                    <td className="py-1.5 pr-3 font-mono text-[#7C3AED]">{item.detail}</td>
                    <td className="py-1.5 pr-3 font-mono font-bold text-[#0A1633]">{item.total}</td>
                    <td className="py-1.5 pr-3 font-mono text-[#16A34A]">{item.average}</td>
                    <td className="py-1.5 font-mono text-[#0A1633]/60">{item.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-[#0A1633]/55">No flips or rolls recorded yet. Flip a coin or roll dice above.</p>
        )}
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopyHistory()}
          disabled={history.length === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'History Copied' : 'Copy History'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadCsv}
          disabled={history.length === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download CSV</span>
        </button>
      </div>
    </div>
  );
};
