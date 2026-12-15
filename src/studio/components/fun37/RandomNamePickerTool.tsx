import React, { useMemo, useState } from 'react';
import { Check, Copy, FileSpreadsheet, RotateCcw, Shuffle, Users } from 'lucide-react';
import {
  copyTextToClipboard,
  cryptoShuffle,
  downloadCsvFile,
  getCryptoRandomInt,
} from './fun37Export';

interface PickEntry {
  round: number;
  picked: string[];
  time: string;
}

const DEFAULT_NAMES = [
  'Aarav',
  'Maya',
  'Liam',
  'Sophia',
  'Noah',
  'Priya',
  'Lucas',
  'Zara',
].join('\n');

export const RandomNamePickerTool: React.FC = () => {
  const [namesText, setNamesText] = useState<string>(DEFAULT_NAMES);
  const [removePicked, setRemovePicked] = useState<boolean>(false);
  const [latestPicked, setLatestPicked] = useState<string[]>([]);
  const [history, setHistory] = useState<PickEntry[]>([]);
  const [copied, setCopied] = useState<boolean>(false);

  const pool = useMemo(
    () =>
      namesText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
    [namesText],
  );

  const pickNames = (count: number) => {
    if (pool.length === 0) return;
    const actualCount = Math.min(count, pool.length);
    let chosen: string[];
    if (actualCount === 1) {
      chosen = [pool[getCryptoRandomInt(pool.length)]];
    } else {
      chosen = cryptoShuffle(pool).slice(0, actualCount);
    }

    setLatestPicked(chosen);
    setHistory((prev) => [
      {
        round: prev.length + 1,
        picked: chosen,
        time: new Date().toLocaleTimeString(),
      },
      ...prev,
    ]);

    if (removePicked) {
      const remaining = [...pool];
      for (const name of chosen) {
        const idx = remaining.indexOf(name);
        if (idx !== -1) remaining.splice(idx, 1);
      }
      setNamesText(remaining.join('\n'));
    }
    setCopied(false);
  };

  const handleReset = () => {
    setNamesText(DEFAULT_NAMES);
    setLatestPicked([]);
    setHistory([]);
    setCopied(false);
  };

  const handleCopy = async () => {
    const lines = [
      'RANDOM NAME PICKER RESULT',
      `Latest Picked: ${latestPicked.length > 0 ? latestPicked.join(', ') : 'None yet'}`,
      `Remaining Pool Count: ${pool.length}`,
      '',
      'PICK HISTORY:',
      ...(history.length > 0
        ? history.map((h) => `Round #${h.round} (${h.time}): ${h.picked.join(', ')}`)
        : ['No picks yet.']),
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Round', 'Time', 'Picked Names'],
      ...(history.length > 0
        ? history.map((h) => [h.round, h.time, h.picked.join(' | ')])
        : [[0, 'Current Pool', pool.join(' | ')]]),
    ];
    downloadCsvFile('random-name-picker-history.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Random Name Picker (Crypto Random)</h2>
              <p className="text-xs text-slate-500">Pick 1 winner or 3 unique names via crypto.getRandomValues • Optional remove-picked &amp; CSV</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Picked'}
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

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="rnp-names" className="text-xs font-semibold text-slate-700">
              Names List (one per line)
            </label>
            <span className="text-xs font-bold text-[#0A1633]">{pool.length} in pool</span>
          </div>
          <textarea
            id="rnp-names"
            rows={6}
            value={namesText}
            onChange={(e) => {
              setNamesText(e.target.value);
              setCopied(false);
            }}
            placeholder="Paste one name per line..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0A1633]"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={removePicked}
              onChange={(e) => setRemovePicked(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-[#0A1633]"
            />
            Remove picked names from list after draw
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => pickNames(1)}
              disabled={pool.length === 0}
              data-testid="rnp-pick-1"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1633] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#132550] disabled:opacity-40"
            >
              <Shuffle className="h-4 w-4 text-[#E5C158]" />
              Pick 1 Random
            </button>
            <button
              type="button"
              onClick={() => pickNames(3)}
              disabled={pool.length === 0}
              data-testid="rnp-pick-3"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#E5C158] px-4 py-2.5 text-xs font-extrabold text-[#0A1633] hover:bg-[#d8b347] disabled:opacity-40"
            >
              <Shuffle className="h-4 w-4" />
              Pick 3 Unique
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-[#0A1633] hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-[#0A1633] p-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">Latest Crypto-Random Selection</p>
          {latestPicked.length === 0 ? (
            <p className="mt-2 text-sm text-slate-300">Click &ldquo;Pick 1 Random&rdquo; or &ldquo;Pick 3 Unique&rdquo; to draw from the pool.</p>
          ) : (
            <div data-testid="rnp-result" className="mt-2.5 flex flex-wrap gap-2">
              {latestPicked.map((name, idx) => (
                <span
                  key={`${name}-${idx}`}
                  className="rounded-xl bg-[#E5C158] px-4 py-2 text-lg font-extrabold text-[#0A1633]"
                >
                  {name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Pick History ({history.length})</h3>
        {history.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-[#FAF8F3] p-4 text-center text-xs text-slate-500">
            Drawn winners will appear here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2 font-semibold">Round</th>
                  <th className="px-3 py-2 font-semibold">Picked Name(s)</th>
                  <th className="px-3 py-2 text-right font-semibold">Time</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.round} className="border-b border-slate-100">
                    <td className="px-3 py-2 font-bold text-[#0A1633]">#{h.round}</td>
                    <td className="px-3 py-2 font-semibold text-[#0A1633]">{h.picked.join(', ')}</td>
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
