import React, { useCallback, useEffect, useState } from 'react';
import { Check, Coffee, Copy, Download, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './date36Export';

type PomodoroPhase = 'focus' | 'short' | 'long';

interface SessionLogEntry {
  id: number;
  phase: PomodoroPhase;
  durationMins: number;
  completedAt: string;
}

const PHASE_LABELS: Record<PomodoroPhase, string> = {
  focus: 'Focus Session',
  short: 'Short Break',
  long: 'Long Break',
};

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
    osc.frequency.setValueAtTime(1100, ctx.currentTime + 0.16);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.46);
  } catch {
    // Ignore audio context restriction errors gracefully
  }
}

function formatMMSS(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const PomodoroTimerTool: React.FC = () => {
  const [focusMins, setFocusMins] = useState<number>(25);
  const [shortMins, setShortMins] = useState<number>(5);
  const [longMins, setLongMins] = useState<number>(15);
  const [phase, setPhase] = useState<PomodoroPhase>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [completedCycles, setCompletedCycles] = useState<number>(0);
  const [phaseCompletedMsg, setPhaseCompletedMsg] = useState<string | null>(null);
  const [logs, setLogs] = useState<SessionLogEntry[]>([]);
  const [copied, setCopied] = useState<boolean>(false);

  const getDurationForPhase = useCallback(
    (p: PomodoroPhase) => {
      const raw = p === 'focus' ? focusMins : p === 'short' ? shortMins : longMins;
      return Math.max(1, Math.min(180, Math.round(Number.isFinite(raw) ? raw : 25)));
    },
    [focusMins, shortMins, longMins],
  );

  const totalPhaseSeconds = getDurationForPhase(phase) * 60;
  const progressPct = Math.min(
    100,
    Math.max(0, ((totalPhaseSeconds - secondsLeft) / Math.max(1, totalPhaseSeconds)) * 100),
  );

  const finishCurrentPhase = useCallback(() => {
    setIsRunning(false);
    playWebAudioBeep();
    const dur = getDurationForPhase(phase);
    const stamp = new Date().toLocaleTimeString();
    setLogs((prev) => [
      { id: prev.length + 1, phase, durationMins: dur, completedAt: stamp },
      ...prev,
    ]);
    if (phase === 'focus') {
      setCompletedCycles((c) => c + 1);
    }
    setPhaseCompletedMsg(`${PHASE_LABELS[phase]} completed at ${stamp}!`);
    setCopied(false);
  }, [phase, getDurationForPhase]);

  // Single controlled interval ONLY while running; cleared on pause/reset/unmount
  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  useEffect(() => {
    if (isRunning && secondsLeft === 0) {
      finishCurrentPhase();
    }
  }, [isRunning, secondsLeft, finishCurrentPhase]);

  const handleSwitchPhase = (next: PomodoroPhase) => {
    setIsRunning(false);
    setPhase(next);
    setSecondsLeft(getDurationForPhase(next) * 60);
    setPhaseCompletedMsg(null);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(getDurationForPhase(phase) * 60);
    setPhaseCompletedMsg(null);
  };

  const handleDurationInput = (target: PomodoroPhase, val: number) => {
    const clamped = Math.max(1, Math.min(180, Number.isFinite(val) ? Math.round(val) : 1));
    if (target === 'focus') setFocusMins(clamped);
    if (target === 'short') setShortMins(clamped);
    if (target === 'long') setLongMins(clamped);
    if (target === phase && !isRunning) {
      setSecondsLeft(clamped * 60);
    }
  };

  const buildReport = () =>
    [
      'POMODORO SESSION LOG',
      `Settings: Focus ${focusMins}m | Short Break ${shortMins}m | Long Break ${longMins}m`,
      `Completed Focus Cycles: ${completedCycles}`,
      `Current Phase: ${PHASE_LABELS[phase]} (${formatMMSS(secondsLeft)} remaining)`,
      '',
      'LOGGED SESSIONS:',
      ...(logs.length > 0
        ? logs.map((l) => `#${l.id} [${l.completedAt}] ${PHASE_LABELS[l.phase]} — ${l.durationMins} min`)
        : ['No completed sessions logged yet.']),
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('pomodoro-session-log.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Coffee className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Pomodoro Focus Timer</h2>
              <p className="text-xs text-slate-500">Editable Focus / Short Break / Long Break • Cycle counter, session log &amp; Web Audio beep</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={playWebAudioBeep}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              <Volume2 className="h-4 w-4" />
              Test Beep
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Log'}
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

        <div className="mb-5 grid grid-cols-3 gap-2">
          {(['focus', 'short', 'long'] as PomodoroPhase[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleSwitchPhase(p)}
              className={`rounded-xl border px-3 py-2.5 text-xs font-bold ${
                phase === p
                  ? 'border-[#0A1633] bg-[#0A1633] text-white'
                  : 'border-slate-300 bg-[#FAF8F3] text-[#0A1633] hover:bg-slate-100'
              }`}
            >
              {PHASE_LABELS[p]}
            </button>
          ))}
        </div>

        <div className="rounded-2xl bg-[#0A1633] p-6 text-center text-white">
          <div className="flex items-center justify-center gap-3 text-xs font-bold text-slate-300">
            <span>{PHASE_LABELS[phase]}</span>
            <span>•</span>
            <span data-testid="pomo-cycles" className="text-[#E5C158]">
              Completed Focus Cycles: {completedCycles}
            </span>
          </div>
          <p
            data-testid="pomo-display"
            className="mt-2 font-mono text-5xl font-extrabold text-[#E5C158] tabular-nums"
          >
            {formatMMSS(secondsLeft)}
          </p>

          <div className="mx-auto mt-4 max-w-md">
            <progress
              aria-label="Pomodoro session progress"
              value={Math.round(progressPct)}
              max={100}
              className="h-2.5 w-full overflow-hidden rounded-full accent-[#E5C158] [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-white/20 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-[#E5C158]"
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (secondsLeft === 0) {
                  setSecondsLeft(getDurationForPhase(phase) * 60);
                }
                setPhaseCompletedMsg(null);
                setIsRunning((prev) => !prev);
              }}
              data-testid="pomo-start-pause"
              className="inline-flex items-center gap-2 rounded-xl bg-[#E5C158] px-5 py-2.5 text-sm font-extrabold text-[#0A1633] hover:bg-[#d8b347]"
            >
              {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {isRunning ? 'Pause' : 'Start'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/20"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => {
                setSecondsLeft(0);
                finishCurrentPhase();
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-transparent px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-white/10"
            >
              Complete &amp; Log
            </button>
          </div>

          {phaseCompletedMsg && (
            <p className="mt-3 text-xs font-bold text-emerald-300">{phaseCompletedMsg}</p>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="pomo-focus" className="mb-1 block text-xs font-semibold text-slate-700">
              Focus Duration (mins)
            </label>
            <input
              id="pomo-focus"
              type="number"
              min={1}
              max={180}
              value={focusMins}
              onChange={(e) => handleDurationInput('focus', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="pomo-short" className="mb-1 block text-xs font-semibold text-slate-700">
              Short Break (mins)
            </label>
            <input
              id="pomo-short"
              type="number"
              min={1}
              max={60}
              value={shortMins}
              onChange={(e) => handleDurationInput('short', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="pomo-long" className="mb-1 block text-xs font-semibold text-slate-700">
              Long Break (mins)
            </label>
            <input
              id="pomo-long"
              type="number"
              min={1}
              max={90}
              value={longMins}
              onChange={(e) => handleDurationInput('long', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-bold text-[#0A1633]"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Session Log ({logs.length})</h3>
        {logs.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-[#FAF8F3] p-5 text-center text-xs text-slate-500">
            Completed Focus and Break sessions will be logged here automatically with timestamps.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2 font-semibold">#</th>
                  <th className="px-3 py-2 font-semibold">Phase</th>
                  <th className="px-3 py-2 font-semibold">Duration</th>
                  <th className="px-3 py-2 text-right font-semibold">Completed At</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((entry) => (
                  <tr key={entry.id} className="border-b border-slate-100">
                    <td className="px-3 py-2 font-bold text-[#0A1633]">{entry.id}</td>
                    <td className="px-3 py-2 font-semibold text-[#0A1633]">{PHASE_LABELS[entry.phase]}</td>
                    <td className="px-3 py-2 text-slate-600">{entry.durationMins} min</td>
                    <td className="px-3 py-2 text-right font-mono text-slate-600">{entry.completedAt}</td>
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
