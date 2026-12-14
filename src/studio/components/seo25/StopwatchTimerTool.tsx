import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Flag, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { downloadCsvFile, downloadTextFile } from './seo25Export';

interface LapRecord {
  lapNumber: number;
  splitMs: number;
  totalMs: number;
}

function formatStopwatch(ms: number): string {
  const safe = Math.max(0, Math.floor(ms));
  const totalSeconds = Math.floor(safe / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  const centis = Math.floor((safe % 1000) / 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
}

function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function playWebAudioBeep(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch {
    // Ignore audio context restrictions in headless or muted browsers
  }
}

export const StopwatchTimerTool: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'stopwatch' | 'timer'>('stopwatch');

  // Stopwatch state
  const [swRunning, setSwRunning] = useState(false);
  const [swElapsedMs, setSwElapsedMs] = useState(0);
  const [laps, setLaps] = useState<LapRecord[]>([]);
  const swStartRef = useRef<number>(0);
  const swAccumulatedRef = useRef<number>(0);

  // Countdown Timer state
  const [inputMinutes, setInputMinutes] = useState(1);
  const [inputSeconds, setInputSeconds] = useState(0);
  const [tmRunning, setTmRunning] = useState(false);
  const [tmRemainingMs, setTmRemainingMs] = useState(60_000);
  const [tmTotalMs, setTmTotalMs] = useState(60_000);
  const [tmFinished, setTmFinished] = useState(false);
  const tmEndRef = useRef<number>(0);

  const [copied, setCopied] = useState(false);

  // Single interval ONLY while stopwatch is running; strictly cleared on pause/unmount
  useEffect(() => {
    if (!swRunning) return undefined;
    const id = window.setInterval(() => {
      const now = performance.now();
      setSwElapsedMs(swAccumulatedRef.current + (now - swStartRef.current));
    }, 33);
    return () => window.clearInterval(id);
  }, [swRunning]);

  // Single interval ONLY while countdown timer is running; strictly cleared on pause/finish/unmount
  useEffect(() => {
    if (!tmRunning) return undefined;
    const id = window.setInterval(() => {
      const rem = tmEndRef.current - performance.now();
      if (rem <= 0) {
        setTmRemainingMs(0);
        setTmRunning(false);
        setTmFinished(true);
        playWebAudioBeep();
      } else {
        setTmRemainingMs(rem);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [tmRunning]);

  const handleSwStartPause = () => {
    if (swRunning) {
      const elapsed = swAccumulatedRef.current + (performance.now() - swStartRef.current);
      swAccumulatedRef.current = elapsed;
      setSwElapsedMs(elapsed);
      setSwRunning(false);
    } else {
      swStartRef.current = performance.now();
      setSwRunning(true);
    }
  };

  const handleSwLap = () => {
    const currentTotal = swRunning
      ? swAccumulatedRef.current + (performance.now() - swStartRef.current)
      : swElapsedMs;
    const prevTotal = laps.length > 0 ? laps[0].totalMs : 0;
    const record: LapRecord = {
      lapNumber: laps.length + 1,
      splitMs: Math.max(0, currentTotal - prevTotal),
      totalMs: currentTotal,
    };
    setLaps((prev) => [record, ...prev]);
  };

  const handleSwReset = () => {
    setSwRunning(false);
    swAccumulatedRef.current = 0;
    setSwElapsedMs(0);
    setLaps([]);
  };

  const applyTimerDuration = (mins: number, secs: number) => {
    const safeM = Math.max(0, Math.min(999, Math.floor(mins)));
    const safeS = Math.max(0, Math.min(59, Math.floor(secs)));
    setInputMinutes(safeM);
    setInputSeconds(safeS);
    const total = (safeM * 60 + safeS) * 1000;
    setTmRunning(false);
    setTmFinished(false);
    setTmTotalMs(total);
    setTmRemainingMs(total);
  };

  const handleTmStartPause = () => {
    if (tmRunning) {
      const rem = Math.max(0, tmEndRef.current - performance.now());
      setTmRemainingMs(rem);
      setTmRunning(false);
    } else {
      let startFrom = tmRemainingMs;
      if (startFrom <= 0) {
        startFrom = (inputMinutes * 60 + inputSeconds) * 1000;
        setTmTotalMs(startFrom);
        setTmRemainingMs(startFrom);
      }
      if (startFrom <= 0) return;
      setTmFinished(false);
      tmEndRef.current = performance.now() + startFrom;
      setTmRunning(true);
    }
  };

  const handleTmReset = () => {
    const total = (inputMinutes * 60 + inputSeconds) * 1000;
    setTmRunning(false);
    setTmFinished(false);
    setTmTotalMs(total);
    setTmRemainingMs(total);
  };

  const handleCopy = async () => {
    const text =
      activeTab === 'stopwatch'
        ? [
            `Stopwatch Elapsed: ${formatStopwatch(swElapsedMs)}`,
            ...(laps.length > 0
              ? [
                  'Laps:',
                  ...[...laps]
                    .reverse()
                    .map(
                      (l) =>
                        `Lap ${l.lapNumber}: Split ${formatStopwatch(l.splitMs)} | Total ${formatStopwatch(l.totalMs)}`,
                    ),
                ]
              : ['No laps recorded.']),
          ].join('\n')
        : `Countdown Timer: ${formatCountdown(tmRemainingMs)} remaining (Target: ${String(inputMinutes).padStart(2, '0')}:${String(inputSeconds).padStart(2, '0')})${tmFinished ? ' — Finished!' : ''}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    if (activeTab === 'stopwatch') {
      const rows: Array<Array<string | number>> = [
        ['Lap #', 'Split Time', 'Total Time'],
        ...(laps.length > 0
          ? [...laps]
              .reverse()
              .map((l) => [l.lapNumber, formatStopwatch(l.splitMs), formatStopwatch(l.totalMs)])
          : [[0, formatStopwatch(swElapsedMs), formatStopwatch(swElapsedMs)]]),
      ];
      downloadCsvFile('stopwatch-laps.csv', rows);
    } else {
      const content = [
        'Countdown Timer Summary',
        '=======================',
        `Target Duration: ${String(inputMinutes).padStart(2, '0')}:${String(inputSeconds).padStart(2, '0')}`,
        `Remaining: ${formatCountdown(tmRemainingMs)}`,
        `Status: ${tmFinished ? 'Finished' : tmRunning ? 'Running' : 'Paused / Ready'}`,
      ].join('\n');
      downloadTextFile('countdown-timer.txt', content);
    }
  };

  const timerProgressPct = tmTotalMs > 0 ? Math.max(0, Math.min(100, (tmRemainingMs / tmTotalMs) * 100)) : 0;

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Mode Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#FAF8F3] rounded-xl border border-[#0A1633]/12 w-fit">
        <button
          type="button"
          onClick={() => {
            setActiveTab('stopwatch');
            setCopied(false);
          }}
          className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${
            activeTab === 'stopwatch'
              ? 'bg-[#0A1633] text-[#E5C158]'
              : 'text-[#0A1633]/70 hover:text-[#0A1633]'
          }`}
        >
          Stopwatch
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('timer');
            setCopied(false);
          }}
          className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${
            activeTab === 'timer'
              ? 'bg-[#0A1633] text-[#E5C158]'
              : 'text-[#0A1633]/70 hover:text-[#0A1633]'
          }`}
        >
          Countdown Timer
        </button>
      </div>

      {activeTab === 'stopwatch' ? (
        <div className="space-y-5">
          <div className="rounded-2xl bg-[#0A1633] text-white p-8 text-center space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/65 font-semibold">
              Precision Stopwatch (performance.now)
            </p>
            <p
              data-testid="stopwatch-display"
              className="font-mono text-5xl sm:text-6xl font-extrabold text-[#E5C158] tabular-nums"
            >
              {formatStopwatch(swElapsedMs)}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleSwStartPause}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-bold cursor-pointer"
            >
              {swRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{swRunning ? 'Pause' : 'Start'}</span>
            </button>
            <button
              type="button"
              onClick={handleSwLap}
              disabled={!swRunning && swElapsedMs === 0}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-40 text-[#E5C158] text-sm font-bold cursor-pointer"
            >
              <Flag className="w-4 h-4" />
              <span>Lap</span>
            </button>
            <button
              type="button"
              onClick={handleSwReset}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] hover:bg-white text-[#0A1633] text-sm font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>

          {/* Lap List */}
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-[#0A1633]">Recorded Laps ({laps.length})</h3>
            {laps.length > 0 ? (
              <div className="overflow-x-auto max-h-56 overflow-y-auto">
                <table data-testid="stopwatch-laps" className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#0A1633]/15 text-[#0A1633]/70">
                      <th className="py-1.5 pr-3">Lap #</th>
                      <th className="py-1.5 pr-3">Lap Split</th>
                      <th className="py-1.5">Total Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {laps.map((lap) => (
                      <tr key={lap.lapNumber} className="border-b border-[#0A1633]/8">
                        <td className="py-1.5 pr-3 font-bold text-[#0A1633]">Lap {lap.lapNumber}</td>
                        <td className="py-1.5 pr-3 font-mono font-bold text-[#7C3AED]">
                          {formatStopwatch(lap.splitMs)}
                        </td>
                        <td className="py-1.5 font-mono text-[#0A1633]">{formatStopwatch(lap.totalMs)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-[#0A1633]/55">Start the stopwatch and click Lap to record split times.</p>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="rounded-2xl bg-[#0A1633] text-white p-8 text-center space-y-3">
            <p className="text-xs uppercase tracking-widest text-white/65 font-semibold">
              Countdown Timer (MM:SS)
            </p>
            <p
              data-testid="timer-display"
              className={`font-mono text-5xl sm:text-6xl font-extrabold tabular-nums ${
                tmFinished ? 'text-[#16A34A]' : 'text-[#E5C158]'
              }`}
            >
              {formatCountdown(tmRemainingMs)}
            </p>
            <div className="max-w-md mx-auto h-2.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-[#E5C158] transition-all duration-100"
                style={{ width: `${timerProgressPct}%` }}
              />
            </div>
            {tmFinished && (
              <p data-testid="timer-finished" className="text-sm font-bold text-[#16A34A]">
                Time&apos;s up! Audio chime played.
              </p>
            )}
          </div>

          {/* Minutes / Seconds Inputs + Quick Presets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633]">Minutes</span>
              <input
                type="number"
                min={0}
                max={999}
                aria-label="Countdown Minutes"
                value={inputMinutes}
                onChange={(e) => applyTimerDuration(Number(e.target.value) || 0, inputSeconds)}
                className="w-full h-11 px-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-sm text-[#0A1633]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633]">Seconds</span>
              <input
                type="number"
                min={0}
                max={59}
                aria-label="Countdown Seconds"
                value={inputSeconds}
                onChange={(e) => applyTimerDuration(inputMinutes, Number(e.target.value) || 0)}
                className="w-full h-11 px-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-sm text-[#0A1633]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { label: '30 sec', m: 0, s: 30 },
              { label: '1 min', m: 1, s: 0 },
              { label: '5 min', m: 5, s: 0 },
              { label: '10 min', m: 10, s: 0 },
              { label: '25 min', m: 25, s: 0 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyTimerDuration(p.m, p.s)}
                className="px-3 py-1.5 rounded-lg border border-[#0A1633]/15 bg-[#FAF8F3] hover:bg-[#0A1633] hover:text-[#E5C158] text-xs font-bold text-[#0A1633] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleTmStartPause}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-bold cursor-pointer"
            >
              {tmRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{tmRunning ? 'Pause' : 'Start Timer'}</span>
            </button>
            <button
              type="button"
              onClick={handleTmReset}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] hover:bg-white text-[#0A1633] text-sm font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={playWebAudioBeep}
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-[#0A1633]/15 bg-white hover:bg-[#FAF8F3] text-xs font-bold text-[#0A1633] cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-[#7C3AED]" />
              <span>Test Beep</span>
            </button>
          </div>
        </div>
      )}

      {/* Copy & Download */}
      <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[#0A1633]/10">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied' : activeTab === 'stopwatch' ? 'Copy Laps' : 'Copy Timer'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>{activeTab === 'stopwatch' ? 'Download Laps CSV' : 'Download .txt'}</span>
        </button>
      </div>
    </div>
  );
};
