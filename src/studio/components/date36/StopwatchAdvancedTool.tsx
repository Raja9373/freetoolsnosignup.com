import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, Flag, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile } from './date36Export';

interface LapRecord {
  index: number;
  lapMs: number;
  totalMs: number;
}

function formatMs(ms: number): string {
  const safe = Math.max(0, Math.floor(ms));
  const hours = Math.floor(safe / 3600000);
  const mins = Math.floor((safe % 3600000) / 60000);
  const secs = Math.floor((safe % 60000) / 1000);
  const centis = Math.floor((safe % 1000) / 10);
  const base = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
  return hours > 0 ? `${String(hours).padStart(2, '0')}:${base}` : base;
}

export const StopwatchAdvancedTool: React.FC = () => {
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [laps, setLaps] = useState<LapRecord[]>([]);
  const [copied, setCopied] = useState<boolean>(false);

  const accumulatedRef = useRef<number>(0);
  const startedAtRef = useRef<number>(0);

  // Single controlled interval ONLY while running; cleared on pause/reset/unmount
  useEffect(() => {
    if (!isRunning) return;
    startedAtRef.current = performance.now();
    const id = window.setInterval(() => {
      const total = accumulatedRef.current + (performance.now() - startedAtRef.current);
      setElapsedMs(total);
    }, 33);
    return () => {
      window.clearInterval(id);
    };
  }, [isRunning]);

  const handleStartPause = () => {
    if (isRunning) {
      const total = accumulatedRef.current + (performance.now() - startedAtRef.current);
      accumulatedRef.current = total;
      setElapsedMs(total);
      setIsRunning(false);
    } else {
      setIsRunning(true);
    }
    setCopied(false);
  };

  const handleLap = () => {
    const currentTotal = isRunning
      ? accumulatedRef.current + (performance.now() - startedAtRef.current)
      : accumulatedRef.current;
    if (currentTotal <= 0) return;

    setLaps((prev) => {
      const prevTotal = prev.length > 0 ? prev[prev.length - 1].totalMs : 0;
      const lapMs = Math.max(0, currentTotal - prevTotal);
      return [...prev, { index: prev.length + 1, lapMs, totalMs: currentTotal }];
    });
    setCopied(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    accumulatedRef.current = 0;
    startedAtRef.current = 0;
    setElapsedMs(0);
    setLaps([]);
    setCopied(false);
  };

  const { fastestIndex, slowestIndex } = useMemo(() => {
    if (laps.length < 2) return { fastestIndex: -1, slowestIndex: -1 };
    let fastest = laps[0];
    let slowest = laps[0];
    for (const lap of laps) {
      if (lap.lapMs < fastest.lapMs) fastest = lap;
      if (lap.lapMs > slowest.lapMs) slowest = lap;
    }
    return { fastestIndex: fastest.index, slowestIndex: slowest.index };
  }, [laps]);

  const handleCopy = async () => {
    const lines = [
      'STOPWATCH LAPS REPORT',
      `Total Elapsed Time: ${formatMs(elapsedMs)}`,
      `Total Laps: ${laps.length}`,
      '',
      ...(laps.length > 0
        ? laps.map((l) => {
            const tag =
              l.index === fastestIndex
                ? ' [FASTEST]'
                : l.index === slowestIndex
                ? ' [SLOWEST]'
                : '';
            return `Lap ${l.index}: Lap ${formatMs(l.lapMs)} | Total ${formatMs(l.totalMs)}${tag}`;
          })
        : ['No laps recorded yet.']),
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Lap #', 'Lap Time', 'Total Time', 'Lap (ms)', 'Total (ms)', 'Highlight'],
      ...(laps.length > 0
        ? laps.map((l) => [
            l.index,
            formatMs(l.lapMs),
            formatMs(l.totalMs),
            Math.round(l.lapMs),
            Math.round(l.totalMs),
            l.index === fastestIndex ? 'Fastest' : l.index === slowestIndex ? 'Slowest' : '',
          ])
        : [[0, formatMs(elapsedMs), formatMs(elapsedMs), Math.round(elapsedMs), Math.round(elapsedMs), 'Current']]),
    ];
    downloadCsvFile('stopwatch-laps.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Timer className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Advanced Stopwatch &amp; Lap Tracker</h2>
              <p className="text-xs text-slate-500">High-resolution performance.now() timing • Fastest/Slowest lap highlights &amp; CSV export</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Laps'}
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
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-300">Elapsed Time</p>
          <p
            data-testid="sw-display"
            className="mt-2 font-mono text-5xl font-extrabold text-[#E5C158] tabular-nums"
          >
            {formatMs(elapsedMs)}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleStartPause}
              data-testid="sw-start-pause"
              className="inline-flex items-center gap-2 rounded-xl bg-[#E5C158] px-5 py-2.5 text-sm font-extrabold text-[#0A1633] hover:bg-[#d8b347]"
            >
              {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {isRunning ? 'Pause' : elapsedMs > 0 ? 'Resume' : 'Start'}
            </button>
            <button
              type="button"
              onClick={handleLap}
              disabled={!isRunning && elapsedMs === 0}
              data-testid="sw-lap"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/20 disabled:opacity-40"
            >
              <Flag className="h-4 w-4 text-[#E5C158]" />
              Record Lap
            </button>
            <button
              type="button"
              onClick={handleReset}
              data-testid="sw-reset"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-transparent px-4 py-2.5 text-sm font-bold text-slate-200 hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#0A1633]">Lap Times ({laps.length})</h3>
          {laps.length >= 2 && (
            <div className="flex gap-2 text-[11px] font-bold">
              <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-emerald-800">Fastest Lap</span>
              <span className="rounded-md bg-rose-100 px-2 py-0.5 text-rose-800">Slowest Lap</span>
            </div>
          )}
        </div>

        {laps.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-[#FAF8F3] p-5 text-center text-xs text-slate-500">
            Start the stopwatch and click &ldquo;Record Lap&rdquo; to track splits, fastest, and slowest laps.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2 font-semibold">Lap</th>
                  <th className="px-3 py-2 font-semibold">Lap Time</th>
                  <th className="px-3 py-2 font-semibold">Total Time</th>
                  <th className="px-3 py-2 text-right font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {[...laps].reverse().map((l) => {
                  const isFastest = l.index === fastestIndex;
                  const isSlowest = l.index === slowestIndex;
                  return (
                    <tr
                      key={l.index}
                      className={`border-b border-slate-100 ${
                        isFastest
                          ? 'bg-emerald-50 font-semibold'
                          : isSlowest
                          ? 'bg-rose-50 font-semibold'
                          : ''
                      }`}
                    >
                      <td className="px-3 py-2 font-bold text-[#0A1633]">Lap {l.index}</td>
                      <td className="px-3 py-2 font-mono font-bold text-[#0A1633]">{formatMs(l.lapMs)}</td>
                      <td className="px-3 py-2 font-mono text-slate-700">{formatMs(l.totalMs)}</td>
                      <td className="px-3 py-2 text-right">
                        {isFastest ? (
                          <span className="rounded-md bg-[#16A34A] px-2 py-0.5 text-[10px] font-bold text-white">
                            FASTEST
                          </span>
                        ) : isSlowest ? (
                          <span className="rounded-md bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                            SLOWEST
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
