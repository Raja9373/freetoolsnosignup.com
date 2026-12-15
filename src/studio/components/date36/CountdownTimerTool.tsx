import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './date36Export';

function toLocalDateTimeInputValue(dt: Date): string {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d}T${hh}:${mm}`;
}

function getDefaultTargetValue(): string {
  const dt = new Date(Date.now() + 7 * 86400000);
  dt.setSeconds(0, 0);
  return toLocalDateTimeInputValue(dt);
}

export const CountdownTimerTool: React.FC = () => {
  const [eventName, setEventName] = useState<string>('Project Launch');
  const [targetValue, setTargetValue] = useState<string>(getDefaultTargetValue);
  const [anchorStartMs, setAnchorStartMs] = useState<number>(() => Date.now());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const targetMs = useMemo(() => {
    const dt = new Date(targetValue);
    return Number.isNaN(dt.getTime()) ? null : dt.getTime();
  }, [targetValue]);

  const finished = targetMs !== null && targetMs <= nowMs;

  // Single controlled interval while running & not finished; cleared on pause/unmount
  useEffect(() => {
    if (!isRunning || finished || targetMs === null) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, finished, targetMs]);

  useEffect(() => {
    setCopied(false);
  }, [eventName, targetValue]);

  const stats = useMemo(() => {
    if (targetMs === null) {
      return { valid: false as const };
    }
    const diffMs = Math.max(0, targetMs - nowMs);
    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const totalSpan = Math.max(1000, targetMs - anchorStartMs);
    const elapsedSpan = Math.max(0, nowMs - anchorStartMs);
    const progressPct =
      diffMs === 0 ? 100 : Math.min(100, Math.max(0, (elapsedSpan / totalSpan) * 100));

    return {
      valid: true as const,
      diffMs,
      days,
      hours,
      minutes,
      seconds,
      progressPct,
      isFinished: diffMs === 0,
    };
  }, [targetMs, nowMs, anchorStartMs]);

  const handleTargetChange = (val: string) => {
    setTargetValue(val);
    const now = Date.now();
    setAnchorStartMs(now);
    setNowMs(now);
  };

  const handleReset = () => {
    const fresh = getDefaultTargetValue();
    const now = Date.now();
    setTargetValue(fresh);
    setAnchorStartMs(now);
    setNowMs(now);
    setIsRunning(true);
  };

  const buildReport = () => {
    if (!stats.valid || targetMs === null) return 'Invalid countdown target.';
    return [
      'COUNTDOWN TIMER SUMMARY',
      `Event: ${eventName || 'Countdown Target'}`,
      `Target Date & Time: ${new Date(targetMs).toLocaleString()}`,
      `Status: ${stats.isFinished ? "Time's up" : isRunning ? 'Running' : 'Paused'}`,
      `Remaining: ${stats.days}d : ${String(stats.hours).padStart(2, '0')}h : ${String(stats.minutes).padStart(2, '0')}m : ${String(stats.seconds).padStart(2, '0')}s`,
      `Progress: ${stats.progressPct.toFixed(1)}%`,
    ].join('\n');
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('countdown-target.txt', buildReport());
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
              <h2 className="text-lg font-bold text-[#0A1633]">Live Countdown Timer</h2>
              <p className="text-xs text-slate-500">Pick any target date &amp; time • Live Days : Hours : Mins : Secs &amp; Progress %</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Target'}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .TXT
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cd-name" className="mb-1.5 block text-xs font-semibold text-slate-700">Event / Target Label</label>
            <input
              id="cd-name"
              type="text"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              placeholder="e.g., Exam Day, Launch, New Year"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="cd-target" className="mb-1.5 block text-xs font-semibold text-slate-700">Target Date &amp; Time</label>
            <input
              id="cd-target"
              type="datetime-local"
              value={targetValue}
              onChange={(e) => handleTargetChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-[#0A1633]"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setNowMs(Date.now());
              setIsRunning((prev) => !prev);
            }}
            disabled={finished}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-4 py-2 text-xs font-bold text-white hover:bg-[#132550] disabled:opacity-50"
          >
            {isRunning && !finished ? <Pause className="h-4 w-4 text-[#E5C158]" /> : <Play className="h-4 w-4 text-[#E5C158]" />}
            {isRunning && !finished ? 'Pause' : 'Resume'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-[#0A1633] hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Reset (+7 Days)
          </button>
        </div>

        {stats.valid && (
          <div className="mt-6 space-y-5">
            {stats.isFinished ? (
              <div
                data-testid="cd-finished"
                className="rounded-2xl border border-emerald-300 bg-emerald-50 p-6 text-center"
              >
                <p className="text-2xl font-extrabold text-emerald-900">Time’s up</p>
                <p className="mt-1 text-xs font-semibold text-emerald-800">
                  Target reached for {eventName || 'your countdown'}.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl bg-[#0A1633] p-4 text-center text-white">
                  <p data-testid="cd-days" className="text-3xl font-extrabold text-[#E5C158] tabular-nums">
                    {String(stats.days).padStart(2, '0')}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-300">Days</p>
                </div>
                <div className="rounded-xl bg-[#0A1633] p-4 text-center text-white">
                  <p data-testid="cd-hours" className="text-3xl font-extrabold text-[#E5C158] tabular-nums">
                    {String(stats.hours).padStart(2, '0')}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-300">Hours</p>
                </div>
                <div className="rounded-xl bg-[#0A1633] p-4 text-center text-white">
                  <p data-testid="cd-mins" className="text-3xl font-extrabold text-[#E5C158] tabular-nums">
                    {String(stats.minutes).padStart(2, '0')}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-300">Minutes</p>
                </div>
                <div className="rounded-xl bg-[#0A1633] p-4 text-center text-white">
                  <p data-testid="cd-secs" className="text-3xl font-extrabold text-[#E5C158] tabular-nums">
                    {String(stats.seconds).padStart(2, '0')}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-300">Seconds</p>
                </div>
              </div>
            )}

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Countdown Progress</span>
                <span data-testid="cd-progress" className="font-bold text-[#0A1633]">
                  {stats.progressPct.toFixed(1)}%
                </span>
              </div>
              <progress
                aria-label="Countdown progress"
                value={Math.round(stats.progressPct)}
                max={100}
                className="h-3 w-full overflow-hidden rounded-full accent-[#0A1633] [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-[#0A1633]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
