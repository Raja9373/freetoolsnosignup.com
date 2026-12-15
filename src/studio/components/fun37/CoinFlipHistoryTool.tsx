import React, { useMemo, useState } from 'react';
import { Check, Coins, Copy, FileSpreadsheet, RotateCcw } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile, getCryptoRandomInt } from './fun37Export';

type CoinSide = 'Heads' | 'Tails';

interface CoinFlipEntry {
  id: number;
  side: CoinSide;
  time: string;
}

function flipCryptoCoin(): CoinSide {
  return getCryptoRandomInt(2) === 0 ? 'Heads' : 'Tails';
}

export const CoinFlipHistoryTool: React.FC = () => {
  const [history, setHistory] = useState<CoinFlipEntry[]>(() => [
    { id: 1, side: flipCryptoCoin(), time: 'Initial Flip' },
  ]);
  const [totalHeads, setTotalHeads] = useState<number>(() => (history[0]?.side === 'Heads' ? 1 : 0));
  const [totalTails, setTotalTails] = useState<number>(() => (history[0]?.side === 'Tails' ? 1 : 0));
  const [copied, setCopied] = useState<boolean>(false);

  const flipMany = (times: number) => {
    const stamp = new Date().toLocaleTimeString();
    const newEntries: CoinFlipEntry[] = [];
    let addH = 0;
    let addT = 0;
    const baseId = history.length > 0 ? history[0].id : 0;

    for (let i = 1; i <= times; i += 1) {
      const side = flipCryptoCoin();
      if (side === 'Heads') addH += 1;
      else addT += 1;
      newEntries.push({ id: baseId + i, side, time: stamp });
    }

    setTotalHeads((h) => h + addH);
    setTotalTails((t) => t + addT);
    setHistory((prev) => [...newEntries.reverse(), ...prev].slice(0, 50));
    setCopied(false);
  };

  const handleReset = () => {
    setHistory([]);
    setTotalHeads(0);
    setTotalTails(0);
    setCopied(false);
  };

  const stats = useMemo(() => {
    const total = totalHeads + totalTails;
    const headsPct = total > 0 ? (totalHeads / total) * 100 : 0;
    const tailsPct = total > 0 ? (totalTails / total) * 100 : 0;
    const latest = history[0]?.side || null;
    return { total, headsPct, tailsPct, latest };
  }, [totalHeads, totalTails, history]);

  const handleCopy = async () => {
    const lines = [
      'COIN FLIP HISTORY (Crypto Random)',
      `Total Flips: ${stats.total} | Heads: ${totalHeads} (${stats.headsPct.toFixed(1)}%) | Tails: ${totalTails} (${stats.tailsPct.toFixed(1)}%)`,
      '',
      'LAST 50 FLIPS:',
      ...history.map((h) => `#${h.id}: ${h.side} (${h.time})`),
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Flip #', 'Result', 'Time'],
      ...history.map((h) => [h.id, h.side, h.time]),
    ];
    downloadCsvFile('coin-flip-history.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Coins className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Crypto Coin Flipper &amp; History</h2>
              <p className="text-xs text-slate-500">Fair 50/50 crypto.getRandomValues flips • Flip 1× or 10× at once • Last 50 CSV log</p>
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

        <div className="rounded-2xl bg-[#0A1633] p-6 text-center text-white">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">Latest Result</p>
          <p data-testid="coin-latest" className="mt-2 text-4xl font-extrabold text-[#E5C158]">
            {stats.latest ?? 'Ready to Flip'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => flipMany(1)}
              data-testid="coin-flip-1"
              className="inline-flex items-center gap-2 rounded-xl bg-[#E5C158] px-5 py-2.5 text-sm font-extrabold text-[#0A1633] hover:bg-[#d8b347]"
            >
              <Coins className="h-4 w-4" />
              Flip Coin
            </button>
            <button
              type="button"
              onClick={() => flipMany(10)}
              data-testid="coin-flip-10"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/20"
            >
              Flip 10× at Once
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-transparent px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Total Flips</p>
            <p data-testid="coin-total" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {stats.total.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-xs font-semibold text-emerald-800">Heads</p>
            <p data-testid="coin-heads" className="mt-1 text-2xl font-extrabold text-emerald-950">
              {totalHeads} ({stats.headsPct.toFixed(1)}%)
            </p>
          </div>
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
            <p className="text-xs font-semibold text-blue-800">Tails</p>
            <p data-testid="coin-tails" className="mt-1 text-2xl font-extrabold text-blue-950">
              {totalTails} ({stats.tailsPct.toFixed(1)}%)
            </p>
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1 flex justify-between text-xs font-semibold text-slate-600">
            <span>Heads {stats.headsPct.toFixed(1)}%</span>
            <span>Tails {stats.tailsPct.toFixed(1)}%</span>
          </div>
          <progress
            aria-label="Heads percentage"
            value={Math.round(stats.headsPct)}
            max={100}
            className="h-3 w-full overflow-hidden rounded-full accent-[#16A34A] [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-blue-200 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-[#16A34A]"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Flip History (Last 50)</h3>
        {history.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-[#FAF8F3] p-4 text-center text-xs text-slate-500">
            Click Flip Coin to record results.
          </p>
        ) : (
          <div className="max-h-64 overflow-y-auto overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2 font-semibold">Flip #</th>
                  <th className="px-3 py-2 font-semibold">Outcome</th>
                  <th className="px-3 py-2 text-right font-semibold">Time</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id} className="border-b border-slate-100">
                    <td className="px-3 py-2 font-bold text-[#0A1633]">#{h.id}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-bold ${
                          h.side === 'Heads'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {h.side}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-slate-500">{h.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
