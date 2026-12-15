import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Flag, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile } from './daily45Export';

interface LapEntry {
  lapNumber: number;
  lapMs: number;
  totalMs: number;
}

function formatMs(ms: number): string {
  const safe = Math.max(0, Math.floor(ms));
  const hrs = Math.floor(safe / 3600000);
  const mins = Math.floor((safe % 3600000) / 60000);
  const secs = Math.floor((safe % 60000) / 1000);
  const centis = Math.floor((safe % 1000) / 10);
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}.${pad(centis)}` : `${pad(mins)}:${pad(secs)}.${pad(centis)}`;
}

export const StopwatchLapTool: React.FC = () => {
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [laps, setLaps] = useState<LapEntry[]>([]);
  const [copied, setCopied] = useState<boolean>(false);

  const startedAtRef = useRef<number>(0);
  const baseElapsedRef = useRef<number>(0);

  // Single controlled interval while running; cleared on pause or unmount
  useEffect(() => {
    if (!isRunning) return;
    startedAtRef.current = Date.now();
    const id = window.setInterval(() => {
      setElapsedMs(baseElapsedRef.current + (Date.now() - startedAtRef.current));
    }, 50);
    return () => {
      window.clearInterval(id);
    };
  }, [isRunning]);

  const handleToggle = () => {
    if (isRunning) {
      const latest = baseElapsedRef.current + (Date.now() - startedAtRef.current);
      baseElapsedRef.current = latest;
      setElapsedMs(latest);
      setIsRunning(false);
    } else {
      baseElapsedRef.current = elapsedMs;
      setIsRunning(true);
    }
    setCopied(false);
  };

  const handleLap = () => {
    const currentTotal = isRunning
      ? baseElapsedRef.current + (Date.now() - startedAtRef.current)
      : elapsedMs;
    if (currentTotal <= 0) return;
    setLaps((prev) => {
      const prevTotal = prev.length > 0 ? prev[prev.length - 1].totalMs : 0;
      const lapMs = Math.max(0, currentTotal - prevTotal);
      return [
        ...prev,
        {
          lapNumber: prev.length + 1,
          lapMs,
          totalMs: currentTotal,
        },
      ];
    });
    setCopied(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    baseElapsedRef.current = 0;
    setElapsedMs(0);
    setLaps([]);
    setCopied(false);
  };

  const stats = useMemo(() => {
    if (laps.length === 0) return { fastestLap: null as LapEntry | null, slowestLap: null as LapEntry | null };
    let fastest = laps[0];
    let slowest = laps[0];
    for (const lap of laps) {
      if (lap.lapMs < fastest.lapMs) fastest = lap;
      if (lap.lapMs > slowest.lapMs) slowest = lap;
    }
    return { fastestLap: fastest, slowestLap: slowest };
  }, [laps]);

  const lapsText = useMemo(() => {
    const lines = [
      'Stopwatch Lap Times',
      '===================',
      `Current Total: ${formatMs(elapsedMs)}`,
    ];
    if (stats.fastestLap && stats.slowestLap) {
      lines.push(`Fastest Lap: Lap #${stats.fastestLap.lapNumber} (${formatMs(stats.fastestLap.lapMs)})`);
      lines.push(`Slowest Lap: Lap #${stats.slowestLap.lapNumber} (${formatMs(stats.slowestLap.lapMs)})`);
    }
    if (laps.length > 0) {
      lines.push('');
      lines.push('Lap Log:');
      for (const l of laps) {
        lines.push(`- Lap #${l.lapNumber}: Split ${formatMs(l.lapMs)} | Total ${formatMs(l.totalMs)}`);
      }
    }
    return lines.join('\n');
  }, [elapsedMs, laps, stats]);

  const handleCopy = async () => {
    if (await copyTextToClipboard(lapsText)) setCopied(true);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Lap Number', 'Lap Split', 'Total Time', 'Lap (ms)', 'Total (ms)'],
      ...(laps.length > 0
        ? laps.map((l) => [l.lapNumber, formatMs(l.lapMs), formatMs(l.totalMs), l.lapMs, l.totalMs])
        : [[0, formatMs(elapsedMs), formatMs(elapsedMs), elapsedMs, elapsedMs]]),
    ];
    downloadCsvFile('stopwatch-lap-times.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Timer className="w-5 h-5 text-indigo-600" />
            Precision Stopwatch &amp; Lap Timer
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Drift-free stopwatch with Start/Pause/Reset, Lap split tracking, automatic Fastest &amp; Slowest lap detection, Copy, and CSV export.
          </p>
        </div>

        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-6 text-center space-y-4">
          <p
            className="text-5xl sm:text-6xl font-extrabold font-mono tracking-tight text-indigo-950"
            data-testid="stopwatch-display"
          >
            {formatMs(elapsedMs)}
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleToggle}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white transition-colors ${
                isRunning ? 'bg-amber-600 hover:bg-amber-700' : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isRunning ? 'Pause' : elapsedMs > 0 ? 'Resume' : 'Start'}
            </button>

            <button
              type="button"
              onClick={handleLap}
              disabled={elapsedMs <= 0 && !isRunning}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-300 bg-white px-5 py-2.5 text-sm font-bold text-indigo-800 hover:bg-indigo-50 disabled:opacity-40"
            >
              <Flag className="w-4 h-4" />
              Record Lap
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>
        </div>

        {stats.fastestLap && stats.slowestLap && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5">
              <p className="text-xs font-bold uppercase text-emerald-700">Fastest Lap</p>
              <p className="text-xl font-extrabold font-mono text-emerald-950">
                Lap #{stats.fastestLap.lapNumber} — {formatMs(stats.fastestLap.lapMs)}
              </p>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-3.5">
              <p className="text-xs font-bold uppercase text-rose-700">Slowest Lap</p>
              <p className="text-xl font-extrabold font-mono text-rose-950">
                Lap #{stats.slowestLap.lapNumber} — {formatMs(stats.slowestLap.lapMs)}
              </p>
            </div>
          </div>
        )}

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-2.5 font-bold">Lap #</th>
                <th className="px-4 py-2.5 font-bold">Lap Time</th>
                <th className="px-4 py-2.5 font-bold">Cumulative Total</th>
                <th className="px-4 py-2.5 font-bold">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white font-mono">
              {laps.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-5 text-center font-sans text-slate-500">
                    Press <strong>Start</strong> and click <strong>Record Lap</strong> to log split times.
                  </td>
                </tr>
              ) : (
                [...laps].reverse().map((lap) => {
                  const isFastest = laps.length >= 2 && stats.fastestLap?.lapNumber === lap.lapNumber;
                  const isSlowest = laps.length >= 2 && stats.slowestLap?.lapNumber === lap.lapNumber;
                  return (
                    <tr
                      key={lap.lapNumber}
                      className={
                        isFastest
                          ? 'bg-emerald-50 text-emerald-950 font-bold'
                          : isSlowest
                            ? 'bg-rose-50 text-rose-950 font-bold'
                            : 'text-slate-700'
                      }
                    >
                      <td className="px-4 py-2 font-bold">#{lap.lapNumber}</td>
                      <td className="px-4 py-2">{formatMs(lap.lapMs)}</td>
                      <td className="px-4 py-2">{formatMs(lap.totalMs)}</td>
                      <td className="px-4 py-2 font-sans text-xs">
                        {isFastest ? 'Fastest' : isSlowest ? 'Slowest' : '—'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Laps' : 'Copy Laps'}
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download CSV
          </button>
        </div>
      </div>
    </div>
  );
};
