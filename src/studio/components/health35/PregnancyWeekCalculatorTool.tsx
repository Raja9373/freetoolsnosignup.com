import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Baby, Check, Copy, Download } from 'lucide-react';
import {
  HEALTH_GENERAL_DISCLAIMER,
  addDays,
  copyTextToClipboard,
  downloadTextFile,
  formatDateISO,
  formatReadableDate,
  parseLocalDate,
} from './health35Export';

function getDefaultLmpIso(): string {
  const now = new Date();
  const past = addDays(new Date(now.getFullYear(), now.getMonth(), now.getDate()), -90);
  return formatDateISO(past);
}

export const PregnancyWeekCalculatorTool: React.FC = () => {
  const [lmpIso, setLmpIso] = useState<string>(getDefaultLmpIso);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const lmp = parseLocalDate(lmpIso);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (!lmp) {
      return { valid: false as const };
    }

    const dueDate = addDays(lmp, 280);
    const msPerDay = 86400000;
    const rawDaysElapsed = Math.floor((today.getTime() - lmp.getTime()) / msPerDay);
    const daysElapsed = Math.max(0, rawDaysElapsed);
    const currentWeek = Math.floor(daysElapsed / 7);
    const currentDay = daysElapsed % 7;

    const daysRemaining = Math.max(0, 280 - daysElapsed);
    const weeksRemaining = Math.floor(daysRemaining / 7);
    const remDays = daysRemaining % 7;
    const progressPct = Math.min(100, Math.max(0, (daysElapsed / 280) * 100));

    let trimester = '1st Trimester (Weeks 1–12)';
    if (currentWeek >= 27) {
      trimester = '3rd Trimester (Weeks 27–40)';
    } else if (currentWeek >= 13) {
      trimester = '2nd Trimester (Weeks 13–26)';
    }

    const t1End = addDays(lmp, 12 * 7);
    const t2End = addDays(lmp, 26 * 7);
    const conceptionEst = addDays(lmp, 14);

    return {
      valid: true as const,
      lmp,
      today,
      dueDate,
      rawDaysElapsed,
      daysElapsed,
      currentWeek,
      currentDay,
      daysRemaining,
      weeksRemaining,
      remDays,
      progressPct,
      trimester,
      t1End,
      t2End,
      conceptionEst,
    };
  }, [lmpIso]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const buildReport = () => {
    if (!calc.valid) return 'Invalid LMP Date';
    return [
      'PREGNANCY WEEK & DUE DATE ESTIMATE (General Info Only)',
      `Last Menstrual Period (LMP): ${formatReadableDate(calc.lmp)} (${lmpIso})`,
      `Estimated Due Date (LMP + 280 days): ${formatReadableDate(calc.dueDate)} (${formatDateISO(calc.dueDate)})`,
      `Current Gestational Age: Week ${calc.currentWeek}, Day ${calc.currentDay} (${calc.daysElapsed} days)`,
      `Trimester: ${calc.trimester}`,
      `Remaining Time: ${calc.weeksRemaining} weeks, ${calc.remDays} days (${calc.daysRemaining} days left)`,
      `Progress: ${calc.progressPct.toFixed(1)}% of 40 weeks`,
      '',
      'KEY MILESTONE DATES:',
      `- Estimated Conception (~Day 14): ${formatReadableDate(calc.conceptionEst)}`,
      `- End of 1st Trimester (Week 12): ${formatReadableDate(calc.t1End)}`,
      `- End of 2nd Trimester (Week 26): ${formatReadableDate(calc.t2End)}`,
      `- Estimated Due Date (Week 40): ${formatReadableDate(calc.dueDate)}`,
      '',
      `Disclaimer: ${HEALTH_GENERAL_DISCLAIMER}`,
    ].join('\n');
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('pregnancy-week-estimate.txt', buildReport());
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
              <Baby className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Pregnancy Week &amp; Due Date Calculator</h2>
              <p className="text-xs text-slate-500">Naegele&apos;s rule: Due Date = LMP + 280 days (40 weeks) • General info only</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Result'}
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

        <div className="max-w-sm">
          <label htmlFor="preg-lmp" className="mb-1.5 block text-xs font-semibold text-slate-700">
            First Day of Last Menstrual Period (LMP)
          </label>
          <input
            id="preg-lmp"
            type="date"
            value={lmpIso}
            onChange={(e) => setLmpIso(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
          />
        </div>

        {calc.valid && (
          <>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl bg-[#0A1633] p-4 text-white">
                <p className="text-xs text-slate-300">Current Week + Day</p>
                <p data-testid="preg-current-week" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
                  Week {calc.currentWeek}, Day {calc.currentDay}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-300">{calc.daysElapsed} days from LMP</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">Estimated Due Date</p>
                <p data-testid="preg-due-date" className="mt-1 text-lg font-extrabold text-[#0A1633]">
                  {formatReadableDate(calc.dueDate)}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">LMP + 280 days</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">Current Trimester</p>
                <p data-testid="preg-trimester" className="mt-1 text-base font-extrabold text-[#0A1633]">
                  {calc.trimester}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">Weeks Remaining</p>
                <p data-testid="preg-remaining" className="mt-1 text-2xl font-extrabold text-[#16A34A]">
                  {calc.weeksRemaining}w {calc.remDays}d
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">{calc.daysRemaining} days remaining</p>
              </div>
            </div>

            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>40-Week Timeline Progress</span>
                <span className="text-[#0A1633] font-bold">{calc.progressPct.toFixed(1)}%</span>
              </div>
              <progress
                aria-label="40-week pregnancy progress"
                value={Math.round(calc.progressPct)}
                max={100}
                className="h-3 w-full overflow-hidden rounded-full accent-[#0A1633] [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-[#0A1633]"
              />
            </div>
          </>
        )}
      </div>

      {calc.valid && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Estimated Milestone Timeline</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2 font-semibold">Milestone</th>
                  <th className="px-3 py-2 font-semibold">Target Week</th>
                  <th className="px-3 py-2 text-right font-semibold">Estimated Date</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="px-3 py-2 font-bold text-[#0A1633]">Estimated Conception Window</td>
                  <td className="px-3 py-2 text-slate-600">Week 2 (Day 14)</td>
                  <td className="px-3 py-2 text-right font-semibold text-[#0A1633]">{formatReadableDate(calc.conceptionEst)}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="px-3 py-2 font-bold text-[#0A1633]">End of 1st Trimester</td>
                  <td className="px-3 py-2 text-slate-600">Week 12</td>
                  <td className="px-3 py-2 text-right font-semibold text-[#0A1633]">{formatReadableDate(calc.t1End)}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="px-3 py-2 font-bold text-[#0A1633]">End of 2nd Trimester</td>
                  <td className="px-3 py-2 text-slate-600">Week 26</td>
                  <td className="px-3 py-2 text-right font-semibold text-[#0A1633]">{formatReadableDate(calc.t2End)}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-bold text-[#16A34A]">Estimated Due Date</td>
                  <td className="px-3 py-2 text-slate-600">Week 40 (Day 280)</td>
                  <td className="px-3 py-2 text-right font-extrabold text-[#16A34A]">{formatReadableDate(calc.dueDate)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
