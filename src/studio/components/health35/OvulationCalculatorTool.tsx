import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Calendar, Check, Copy, Download } from 'lucide-react';
import {
  HEALTH_GENERAL_DISCLAIMER,
  addDays,
  copyTextToClipboard,
  downloadTextFile,
  formatDateISO,
  formatReadableDate,
  parseLocalDate,
} from './health35Export';

function getDefaultPeriodIso(): string {
  const now = new Date();
  const past = addDays(new Date(now.getFullYear(), now.getMonth(), now.getDate()), -7);
  return formatDateISO(past);
}

export const OvulationCalculatorTool: React.FC = () => {
  const [lastPeriodIso, setLastPeriodIso] = useState<string>(getDefaultPeriodIso);
  const [cycleLength, setCycleLength] = useState<number>(28);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const lmp = parseLocalDate(lastPeriodIso);
    const cycle = Math.max(21, Math.min(35, Math.round(Number.isFinite(cycleLength) ? cycleLength : 28)));
    if (!lmp) {
      return { valid: false as const, cycle };
    }

    const ovulationOffset = cycle - 14;
    const ovulationDate = addDays(lmp, ovulationOffset);
    const fertileDays = [-4, -3, -2, -1, 0].map((d) => addDays(ovulationDate, d));
    const fertileStart = fertileDays[0];
    const fertileEnd = fertileDays[fertileDays.length - 1];
    const nextPeriodDate = addDays(lmp, cycle);

    const cycles = [0, 1, 2].map((idx) => {
      const start = addDays(lmp, idx * cycle);
      const ov = addDays(start, ovulationOffset);
      const fwStart = addDays(ov, -4);
      const fwEnd = ov;
      const nextStart = addDays(start, cycle);
      return {
        cycleNum: idx + 1,
        start,
        fwStart,
        fwEnd,
        ov,
        nextStart,
      };
    });

    return {
      valid: true as const,
      lmp,
      cycle,
      ovulationOffset,
      ovulationDate,
      fertileDays,
      fertileStart,
      fertileEnd,
      nextPeriodDate,
      cycles,
    };
  }, [lastPeriodIso, cycleLength]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const buildReport = () => {
    if (!calc.valid) return 'Invalid Last Period Date';
    return [
      'OVULATION & FERTILE WINDOW ESTIMATE (General Info Only)',
      `Last Period Start: ${formatReadableDate(calc.lmp)} (${lastPeriodIso})`,
      `Average Cycle Length: ${calc.cycle} days`,
      `Estimated Ovulation Date: ${formatReadableDate(calc.ovulationDate)} (Cycle Day ${calc.ovulationOffset + 1})`,
      `5-Day Fertile Window: ${formatReadableDate(calc.fertileStart)} to ${formatReadableDate(calc.fertileEnd)}`,
      `Estimated Next Period: ${formatReadableDate(calc.nextPeriodDate)}`,
      '',
      'UPCOMING 3-CYCLE CALENDAR:',
      ...calc.cycles.map(
        (c) =>
          `Cycle ${c.cycleNum}: Period ${formatReadableDate(c.start)} | Fertile ${formatReadableDate(c.fwStart)} – ${formatReadableDate(c.fwEnd)} | Ovulation ${formatReadableDate(c.ov)} | Next Period ${formatReadableDate(c.nextStart)}`,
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
    downloadTextFile('ovulation-calendar.txt', buildReport());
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
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Ovulation &amp; Fertile Window Calculator</h2>
              <p className="text-xs text-slate-500">Cycle length 21–35 days • Standard 14-day luteal estimate • General info only</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Calendar'}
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
            <label htmlFor="ovu-lmp" className="mb-1.5 block text-xs font-semibold text-slate-700">
              First Day of Last Period
            </label>
            <input
              id="ovu-lmp"
              type="date"
              value={lastPeriodIso}
              onChange={(e) => setLastPeriodIso(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="ovu-cycle" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Average Cycle Length (21–35 days): <span className="text-[#0A1633] font-bold">{calc.cycle} days</span>
            </label>
            <input
              id="ovu-cycle"
              type="number"
              min={21}
              max={35}
              value={cycleLength}
              onChange={(e) => setCycleLength(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
        </div>

        {calc.valid && (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-[#0A1633] p-4 text-white">
              <p className="text-xs text-slate-300">Estimated Ovulation Date</p>
              <p data-testid="ovu-date" className="mt-1 text-lg font-extrabold text-[#E5C158]">
                {formatReadableDate(calc.ovulationDate)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-300">Day {calc.ovulationOffset + 1} of {calc.cycle}-day cycle</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-xs font-semibold text-emerald-800">5-Day Fertile Window</p>
              <p data-testid="ovu-window" className="mt-1 text-sm font-extrabold text-emerald-950">
                {formatReadableDate(calc.fertileStart)} – {formatReadableDate(calc.fertileEnd)}
              </p>
              <p className="mt-0.5 text-[11px] text-emerald-700">5 peak days including ovulation day</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
              <p className="text-xs text-slate-600">Estimated Next Period</p>
              <p data-testid="ovu-next" className="mt-1 text-lg font-extrabold text-[#0A1633]">
                {formatReadableDate(calc.nextPeriodDate)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">+{calc.cycle} days from last period</p>
            </div>
          </div>
        )}
      </div>

      {calc.valid && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-[#0A1633]">3-Cycle Calendar List</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2 font-semibold">Cycle</th>
                  <th className="px-3 py-2 font-semibold">Period Start</th>
                  <th className="px-3 py-2 font-semibold">5-Day Fertile Window</th>
                  <th className="px-3 py-2 font-semibold">Ovulation Day</th>
                  <th className="px-3 py-2 text-right font-semibold">Next Period</th>
                </tr>
              </thead>
              <tbody>
                {calc.cycles.map((c) => (
                  <tr key={c.cycleNum} className="border-b border-slate-100">
                    <td className="px-3 py-2.5 font-bold text-[#0A1633]">Cycle {c.cycleNum}</td>
                    <td className="px-3 py-2.5 text-slate-700">{formatReadableDate(c.start)}</td>
                    <td className="px-3 py-2.5 font-semibold text-emerald-700">
                      {formatReadableDate(c.fwStart)} – {formatReadableDate(c.fwEnd)}
                    </td>
                    <td className="px-3 py-2.5 font-extrabold text-[#0A1633]">{formatReadableDate(c.ov)}</td>
                    <td className="px-3 py-2.5 text-right text-slate-700">{formatReadableDate(c.nextStart)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
