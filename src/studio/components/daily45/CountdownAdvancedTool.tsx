import React, { useEffect, useMemo, useState } from 'react';
import { CalendarClock, Check, Copy, Download, Pause, Play } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './daily45Export';

function toLocalDateTimeInput(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const CountdownAdvancedTool: React.FC = () => {
  const [title, setTitle] = useState<string>('Project Launch Day');
  const [startStr, setStartStr] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 5);
    d.setSeconds(0, 0);
    return toLocalDateTimeInput(d);
  });
  const [targetStr, setTargetStr] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 25);
    d.setHours(9, 0, 0, 0);
    return toLocalDateTimeInput(d);
  });
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  // Single controlled interval while running; cleared on pause or unmount
  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => {
      window.clearInterval(id);
    };
  }, [isRunning]);

  const calc = useMemo(() => {
    const targetMs = Date.parse(targetStr);
    const startMs = Date.parse(startStr);
    if (!Number.isFinite(targetMs)) {
      return { error: 'Select a valid target date and time.' };
    }

    const diffMs = targetMs - nowMs;
    const completed = diffMs <= 0;
    const absSec = Math.max(0, Math.floor(Math.abs(diffMs) / 1000));
    const days = Math.floor(absSec / 86400);
    const hours = Math.floor((absSec % 86400) / 3600);
    const minutes = Math.floor((absSec % 3600) / 60);
    const seconds = absSec % 60;

    let progressPct = completed ? 100 : 0;
    if (Number.isFinite(startMs) && targetMs > startMs) {
      progressPct = Math.min(100, Math.max(0, ((nowMs - startMs) / (targetMs - startMs)) * 100));
    }

    const cleanTitle = title.trim() || 'Countdown Event';
    const shareText = completed
      ? `${cleanTitle} has arrived! (Target: ${new Date(targetMs).toLocaleString()})`
      : `${cleanTitle} — ${days}d ${hours}h ${minutes}m ${seconds}s left (${progressPct.toFixed(1)}% complete, Target: ${new Date(targetMs).toLocaleString()})`;

    return {
      error: null,
      cleanTitle,
      targetMs,
      completed,
      days,
      hours,
      minutes,
      seconds,
      progressPct,
      shareText,
    };
  }, [title, startStr, targetStr, nowMs]);

  const handleCopy = async () => {
    if (calc.error) return;
    if (await copyTextToClipboard(calc.shareText)) setCopied(true);
  };

  const handleDownload = () => {
    if (calc.error) return;
    const content = [
      `Countdown Snapshot: ${calc.cleanTitle}`,
      '========================================',
      `Target Date/Time: ${new Date(calc.targetMs).toLocaleString()}`,
      `Status: ${calc.completed ? 'Target Reached' : 'In Progress'}`,
      `Remaining: ${calc.days} Days, ${calc.hours} Hours, ${calc.minutes} Minutes, ${calc.seconds} Seconds`,
      `Progress: ${calc.progressPct.toFixed(1)}%`,
      '',
      `Share Text: ${calc.shareText}`,
    ].join('\n');
    downloadTextFile('countdown-snapshot.txt', content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <CalendarClock className="w-5 h-5 text-indigo-600" />
              Live Event Countdown &amp; Progress Tracker
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Track live Days, Hours, Minutes, and Seconds until any date with completion progress %, shareable status text, Copy, and .txt export.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsRunning((r) => !r);
              setNowMs(Date.now());
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isRunning ? 'Pause Ticker' : 'Resume Ticker'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="cd-title" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Event Title
            </label>
            <input
              id="cd-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="cd-target" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Target Date &amp; Time
            </label>
            <input
              id="cd-target"
              type="datetime-local"
              value={targetStr}
              onChange={(e) => {
                setTargetStr(e.target.value);
                setNowMs(Date.now());
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="cd-start" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Start Date (for Progress %)
            </label>
            <input
              id="cd-start"
              type="datetime-local"
              value={startStr}
              onChange={(e) => {
                setStartStr(e.target.value);
                setNowMs(Date.now());
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-extrabold text-indigo-950">{calc.cleanTitle}</p>
                <span className="text-xs font-bold text-indigo-700">
                  {calc.completed ? 'Target Date Reached' : `${calc.progressPct.toFixed(1)}% Elapsed`}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2.5 text-center">
                {[
                  { label: 'Days', value: calc.days },
                  { label: 'Hours', value: calc.hours },
                  { label: 'Mins', value: calc.minutes },
                  { label: 'Secs', value: calc.seconds },
                ].map((unit) => (
                  <div key={unit.label} className="rounded-xl bg-white border border-indigo-200 py-3 px-2">
                    <p className="text-2xl sm:text-3xl font-extrabold font-mono text-indigo-950">
                      {String(unit.value).padStart(2, '0')}
                    </p>
                    <p className="text-xs font-bold uppercase text-indigo-600">{unit.label}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-indigo-900">
                  <span>Timeline Progress</span>
                  <span>{calc.progressPct.toFixed(1)}%</span>
                </div>
                <progress
                  value={Math.round(calc.progressPct)}
                  max={100}
                  className="w-full h-3 rounded-lg accent-indigo-600"
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <p className="font-bold uppercase text-slate-600 mb-1">Shareable Status Text</p>
              <p className="font-mono text-slate-900" data-testid="cd-share">{calc.shareText}</p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Share Text' : 'Copy Share Text'}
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
