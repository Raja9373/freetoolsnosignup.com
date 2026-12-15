import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, Download, Moon } from 'lucide-react';
import {
  HEALTH_GENERAL_DISCLAIMER,
  copyTextToClipboard,
  downloadTextFile,
} from './health35Export';

type SleepMode = 'wake' | 'bed';

function formatMinutes12h(totalMins: number): string {
  const normalized = ((totalMins % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

function formatMinutes24h(totalMins: number): string {
  const normalized = ((totalMins % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function formatDuration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export const SleepCycleCalculatorTool: React.FC = () => {
  const [mode, setMode] = useState<SleepMode>('wake');
  const [timeStr, setTimeStr] = useState<string>('07:00');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const parts = timeStr.split(':').map(Number);
    const hours = Number.isFinite(parts[0]) ? parts[0] : 7;
    const mins = Number.isFinite(parts[1]) ? parts[1] : 0;
    const baseMins = hours * 60 + mins;
    const fallAsleepMins = 15;
    const cycleLengthMins = 90;

    const cycleCounts = [6, 5, 4, 3, 2, 1];
    const options = cycleCounts.map((cycles) => {
      const sleepMins = cycles * cycleLengthMins;
      const targetMins =
        mode === 'wake'
          ? baseMins - sleepMins - fallAsleepMins
          : baseMins + fallAsleepMins + sleepMins;
      const quality =
        cycles === 6 || cycles === 5
          ? 'Optimal'
          : cycles === 4
          ? 'Acceptable'
          : 'Short / Recovery Nap';

      return {
        cycles,
        sleepMins,
        durationLabel: formatDuration(sleepMins),
        time12h: formatMinutes12h(targetMins),
        time24h: formatMinutes24h(targetMins),
        quality,
        recommended: cycles === 5 || cycles === 6,
      };
    });

    return {
      baseMins,
      input12h: formatMinutes12h(baseMins),
      fallAsleepMins,
      cycleLengthMins,
      options,
    };
  }, [mode, timeStr]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const buildReport = () => {
    const header =
      mode === 'wake'
        ? `Target Wake-Up Time: ${calc.input12h} (${timeStr}) -> Suggested Bedtimes`
        : `Planned Bedtime: ${calc.input12h} (${timeStr}) -> Suggested Wake-Up Times`;
    return [
      'SLEEP CYCLE SCHEDULE (90-Min Cycles + 15-Min Fall-Asleep)',
      header,
      '',
      ...calc.options.map(
        (opt) =>
          `${opt.time12h} (${opt.time24h}) — ${opt.cycles} ${opt.cycles === 1 ? 'cycle' : 'cycles'} · ${opt.durationLabel} sleep [${opt.quality}]`,
      ),
      '',
      `Disclaimer: ${HEALTH_GENERAL_DISCLAIMER}`,
    ].join('\n');
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('sleep-cycle-times.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs text-amber-950 flex items-start gap-2.5">
        <AlertCircle className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
        <p>{HEALTH_GENERAL_DISCLAIMER}</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Moon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Sleep Cycle Calculator</h2>
              <p className="text-xs text-slate-500">90-minute REM/NREM cycles + 15-minute average time to fall asleep</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Times'}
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
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">Calculation Mode</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('wake')}
                className={`rounded-xl border px-3 py-2.5 text-xs font-bold ${
                  mode === 'wake'
                    ? 'border-[#0A1633] bg-[#0A1633] text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Wake-Up Time → Bedtime
              </button>
              <button
                type="button"
                onClick={() => setMode('bed')}
                className={`rounded-xl border px-3 py-2.5 text-xs font-bold ${
                  mode === 'bed'
                    ? 'border-[#0A1633] bg-[#0A1633] text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Bedtime → Wake-Up Time
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="sleep-time" className="mb-1.5 block text-xs font-semibold text-slate-700">
              {mode === 'wake' ? 'I want to wake up at:' : 'I plan to go to bed at:'}
            </label>
            <input
              id="sleep-time"
              type="time"
              value={timeStr}
              onChange={(e) => setTimeStr(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
        </div>

        <div className="mt-6">
          <h3 className="mb-3 text-sm font-bold text-[#0A1633]">
            {mode === 'wake'
              ? `Best Bedtimes to Wake Up at ${calc.input12h}`
              : `Best Wake-Up Times if You Go to Bed at ${calc.input12h}`}
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {calc.options.map((opt) => (
              <div
                key={opt.cycles}
                data-testid={`sleep-opt-${opt.cycles}`}
                className={`rounded-xl border p-4 ${
                  opt.recommended
                    ? 'border-[#0A1633] bg-[#0A1633] text-white'
                    : 'border-slate-200 bg-[#FAF8F3] text-[#0A1633]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-bold ${
                      opt.recommended ? 'text-[#E5C158]' : 'text-slate-600'
                    }`}
                  >
                    {opt.cycles} {opt.cycles === 1 ? 'Cycle' : 'Cycles'}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                      opt.recommended
                        ? 'bg-[#E5C158] text-[#0A1633]'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {opt.quality}
                  </span>
                </div>
                <p className="mt-1.5 text-2xl font-extrabold">{opt.time12h}</p>
                <p
                  className={`mt-0.5 text-xs ${
                    opt.recommended ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {opt.durationLabel} sleep • ({opt.time24h})
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
