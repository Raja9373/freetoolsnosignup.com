import React, { useCallback, useEffect, useState } from 'react';
import { Check, Coffee, Copy, Download, Pause, Play, RotateCcw, Timer, Volume2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './edu38Export';

type StudyPhase = 'focus' | 'break';

interface StudyLogEntry {
  id: number;
  phase: StudyPhase;
  minutes: number;
  completedAt: string;
}

function playFinishBeep(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(840, ctx.currentTime);
    osc.frequency.setValueAtTime(1120, ctx.currentTime + 0.16);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.46);
  } catch {
    // Audio playback may be blocked until user interaction
  }
}

function formatMMSS(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const StudyTimerTool: React.FC = () => {
  const [focusMins, setFocusMins] = useState<number>(25);
  const [breakMins, setBreakMins] = useState<number>(5);
  const [phase, setPhase] = useState<StudyPhase>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [sessionsCompleted, setSessionsCompleted] = useState<number>(0);
  const [sessionLog, setSessionLog] = useState<StudyLogEntry[]>([]);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const getClampedMins = useCallback(
    (p: StudyPhase) => {
      const val = p === 'focus' ? focusMins : breakMins;
      return Math.max(1, Math.min(180, Math.round(Number.isFinite(val) ? val : p === 'focus' ? 25 : 5)));
    },
    [focusMins, breakMins],
  );

  const totalPhaseSeconds = getClampedMins(phase) * 60;
  const progressPct = Math.min(
    100,
    Math.max(0, ((totalPhaseSeconds - secondsLeft) / Math.max(1, totalPhaseSeconds)) * 100),
  );

  const completePhase = useCallback(() => {
    setIsRunning(false);
    playFinishBeep();
    const mins = getClampedMins(phase);
    const stamp = new Date().toLocaleTimeString();
    setSessionLog((prev) => [
      { id: prev.length + 1, phase, minutes: mins, completedAt: stamp },
      ...prev,
    ]);
    if (phase === 'focus') {
      setSessionsCompleted((count) => count + 1);
      setStatusNotice(`Focus session (${mins} min) completed at ${stamp}! Take a ${getClampedMins('break')} min break.`);
    } else {
      setStatusNotice(`Break (${mins} min) completed at ${stamp}! Ready for your next focus session.`);
    }
    setCopied(false);
  }, [phase, getClampedMins]);

  // Single controlled interval only while running; always cleared on pause/reset/unmount
  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  useEffect(() => {
    if (isRunning && secondsLeft === 0) {
      completePhase();
    }
  }, [isRunning, secondsLeft, completePhase]);

  const switchPhase = (next: StudyPhase) => {
    setIsRunning(false);
    setPhase(next);
    setSecondsLeft(getClampedMins(next) * 60);
    setStatusNotice(null);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(getClampedMins(phase) * 60);
    setStatusNotice(null);
  };

  const handleFocusInput = (raw: string) => {
    const val = Math.max(1, Math.min(180, Math.round(Number(raw) || 1)));
    setFocusMins(val);
    if (!isRunning && phase === 'focus') {
      setSecondsLeft(val * 60);
    }
  };

  const handleBreakInput = (raw: string) => {
    const val = Math.max(1, Math.min(60, Math.round(Number(raw) || 1)));
    setBreakMins(val);
    if (!isRunning && phase === 'break') {
      setSecondsLeft(val * 60);
    }
  };

  const totalFocusMinutesLogged = sessionLog
    .filter((entry) => entry.phase === 'focus')
    .reduce((sum, entry) => sum + entry.minutes, 0);

  const buildLogText = () => {
    const header = [
      'Study Timer Session Log',
      '=======================',
      `Focus Duration Setting: ${getClampedMins('focus')} min`,
      `Break Duration Setting: ${getClampedMins('break')} min`,
      `Focus Sessions Completed: ${sessionsCompleted}`,
      `Total Logged Focus Time: ${totalFocusMinutesLogged} min`,
      '',
      'Completed Sessions:',
    ];
    if (sessionLog.length === 0) {
      header.push('(No completed sessions yet — finish a focus or break timer to log entries.)');
    } else {
      sessionLog.forEach((entry, idx) => {
        header.push(
          `${idx + 1}. ${entry.phase === 'focus' ? 'Focus' : 'Break'} — ${entry.minutes} min (finished at ${entry.completedAt})`,
        );
      });
    }
    return header.join('\n');
  };

  const handleCopyLog = async () => {
    const ok = await copyTextToClipboard(buildLogText());
    if (ok) setCopied(true);
  };

  const handleDownloadLog = () => {
    downloadTextFile('study-timer-log.txt', buildLogText());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Timer className="w-5 h-5 text-indigo-600" />
              Study Focus & Break Timer
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Customize focus and break durations with Web Audio completion beep and session history.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => switchPhase('focus')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                phase === 'focus'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Focus Mode
            </button>
            <button
              type="button"
              onClick={() => switchPhase('break')}
              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                phase === 'break'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Coffee className="w-3.5 h-3.5" />
              Break Mode
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="study-focus-mins" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Focus Duration (Minutes)
            </label>
            <input
              id="study-focus-mins"
              type="number"
              min={1}
              max={180}
              value={focusMins}
              onChange={(e) => handleFocusInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="study-break-mins" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Break Duration (Minutes)
            </label>
            <input
              id="study-break-mins"
              type="number"
              min={1}
              max={60}
              value={breakMins}
              onChange={(e) => handleBreakInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div
          className={`rounded-2xl border p-6 text-center space-y-4 ${
            phase === 'focus'
              ? 'border-indigo-200 bg-indigo-50/70'
              : 'border-emerald-200 bg-emerald-50/70'
          }`}
        >
          <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
            {phase === 'focus' ? 'Active Focus Session' : 'Scheduled Break'}
          </p>
          <div className="text-5xl sm:text-6xl font-mono font-extrabold tracking-tight text-slate-900" data-testid="study-timer-clock">
            {formatMMSS(secondsLeft)}
          </div>
          <progress
            value={progressPct}
            max={100}
            className="w-full max-w-md mx-auto block h-3 rounded-full overflow-hidden accent-indigo-600"
          />
          <div className="flex flex-wrap justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                if (secondsLeft === 0) {
                  setSecondsLeft(getClampedMins(phase) * 60);
                }
                setStatusNotice(null);
                setIsRunning((r) => !r);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 transition-colors"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isRunning ? 'Pause' : 'Start'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="button"
              onClick={playFinishBeep}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Volume2 className="w-4 h-4" />
              Test Beep
            </button>
          </div>
        </div>

        {statusNotice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
            {statusNotice}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Sessions Completed</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{sessionsCompleted}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Logged Focus Time</p>
            <p className="text-2xl font-extrabold text-indigo-700 mt-1">{totalFocusMinutesLogged} min</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Current Progress</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{progressPct.toFixed(0)}%</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopyLog}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Log' : 'Copy Log'}
          </button>
          <button
            type="button"
            onClick={handleDownloadLog}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 mb-3">Session Log ({sessionLog.length})</h3>
        {sessionLog.length === 0 ? (
          <p className="text-xs text-slate-500">
            Completed focus and break sessions will appear here automatically when the timer finishes.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {sessionLog.map((entry) => (
              <li key={entry.id} className="py-2 flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-800">
                  {entry.phase === 'focus' ? 'Focus Session' : 'Break Session'} ({entry.minutes} min)
                </span>
                <span className="text-xs font-mono text-slate-500">{entry.completedAt}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
