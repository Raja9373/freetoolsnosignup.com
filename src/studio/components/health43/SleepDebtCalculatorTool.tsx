import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Info, Moon } from 'lucide-react';
import {
  HEALTH43_DISCLAIMER,
  cleanNum,
  copyTextToClipboard,
  downloadCsvFile,
} from './health43Export';

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DEFAULT_HOURS = ['6.5', '7', '6', '7.5', '6.5', '8.5', '8'];

export const SleepDebtCalculatorTool: React.FC = () => {
  const [neededHrs, setNeededHrs] = useState<string>('8');
  const [dailyActual, setDailyActual] = useState<string[]>(DEFAULT_HOURS);
  const [copied, setCopied] = useState<boolean>(false);

  const updateDay = (index: number, value: string) => {
    setDailyActual((prev) => prev.map((item, i) => (i === index ? value : item)));
    setCopied(false);
  };

  const calc = useMemo(() => {
    const need = parseFloat(neededHrs);
    if (!Number.isFinite(need) || need < 4 || need > 14) {
      return { error: 'Enter needed sleep per night between 4 and 14 hours.' };
    }

    const parsed = dailyActual.map((val, idx) => {
      const num = parseFloat(val);
      return {
        day: DAY_LABELS[idx],
        actual: num,
        valid: Number.isFinite(num) && num >= 0 && num <= 24,
      };
    });

    if (parsed.some((d) => !d.valid)) {
      return { error: 'Enter valid sleep hours (0 to 24) for all 7 days.' };
    }

    const rows = parsed.map((d) => ({
      day: d.day,
      needed: need,
      actual: d.actual,
      diff: d.actual - need, // negative = debt
    }));

    const totalNeeded = need * 7;
    const totalActual = rows.reduce((sum, r) => sum + r.actual, 0);
    const netDiff = totalActual - totalNeeded;
    const debtHrs = Math.max(0, totalNeeded - totalActual);
    const surplusHrs = Math.max(0, totalActual - totalNeeded);
    const avgSleep = totalActual / 7;

    let recoveryNights = 0;
    let extraMinsPerNight = 0;
    let recoveryAdvice = 'You met or exceeded your 7-day sleep goal. Maintain consistent bedtimes and wake times.';

    if (debtHrs > 0) {
      // Safe gradual recovery: ~45 to 60 mins extra per night instead of sleeping all day
      recoveryNights = Math.max(1, Math.ceil(debtHrs / 0.75));
      extraMinsPerNight = Math.round((debtHrs * 60) / recoveryNights);
      recoveryAdvice = `Repay ${cleanNum(debtHrs, 2)} hrs gradually by adding ~${extraMinsPerNight} extra minutes per night over the next ${recoveryNights} night${
        recoveryNights > 1 ? 's' : ''
      } (target ${cleanNum(need + extraMinsPerNight / 60, 2)} hrs/night) plus an optional 20-minute early afternoon nap.`;
    }

    return {
      error: null,
      need,
      rows,
      totalNeeded,
      totalActual,
      netDiff,
      debtHrs,
      surplusHrs,
      avgSleep,
      recoveryNights,
      extraMinsPerNight,
      recoveryAdvice,
    };
  }, [neededHrs, dailyActual]);

  const summaryText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Weekly Sleep Debt Report',
      '========================',
      `Target Needed: ${cleanNum(calc.need, 2)} hrs/night (${cleanNum(calc.totalNeeded, 2)} hrs/week)`,
      `Total Actual Sleep: ${cleanNum(calc.totalActual, 2)} hrs/week`,
      `Average Sleep: ${calc.avgSleep.toFixed(2)} hrs/night`,
      calc.debtHrs > 0
        ? `Total Sleep Debt: ${calc.debtHrs.toFixed(2)} hrs`
        : `Weekly Sleep Surplus: +${calc.surplusHrs.toFixed(2)} hrs`,
      `Recovery Plan: ${calc.recoveryAdvice}`,
      '',
      'Day-by-Day Log:',
      ...calc.rows.map(
        (r) =>
          `- ${r.day}: ${cleanNum(r.actual, 2)} hrs (${r.diff >= 0 ? '+' : ''}${cleanNum(r.diff, 2)} hrs vs target)`,
      ),
      '',
      `Disclaimer: ${HEALTH43_DISCLAIMER}`,
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!summaryText) return;
    if (await copyTextToClipboard(summaryText)) setCopied(true);
  };

  const handleDownloadCsv = () => {
    if (calc.error) return;
    const csvRows: Array<Array<string | number>> = [
      ['Day', 'Needed Hours', 'Actual Hours', 'Difference (hrs)'],
      ...calc.rows.map((r) => [r.day, cleanNum(r.needed, 2), cleanNum(r.actual, 2), cleanNum(r.diff, 2)]),
      [],
      ['Total Needed (hrs)', cleanNum(calc.totalNeeded, 2), '', ''],
      ['Total Actual (hrs)', cleanNum(calc.totalActual, 2), '', ''],
      ['Average Sleep (hrs/night)', calc.avgSleep.toFixed(2), '', ''],
      ['Total Sleep Debt (hrs)', calc.debtHrs.toFixed(2), '', ''],
      ['Recovery Plan', calc.recoveryAdvice, '', ''],
      ['Disclaimer', HEALTH43_DISCLAIMER, '', ''],
    ];
    downloadCsvFile('sleep-debt-7-days.csv', csvRows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Moon className="w-5 h-5 text-indigo-600" />
            7-Day Sleep Debt &amp; Recovery Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track your nightly sleep hours over a full 7-day week to calculate total sleep debt, daily average, and a gradual recovery schedule.
          </p>
        </div>

        <div className="max-w-xs">
          <label htmlFor="slp-needed" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Needed Sleep per Night (hours)
          </label>
          <input
            id="slp-needed"
            type="number"
            step="0.5"
            min="4"
            max="14"
            value={neededHrs}
            onChange={(e) => {
              setNeededHrs(e.target.value);
              setCopied(false);
            }}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <span className="block text-xs font-semibold uppercase text-slate-600 mb-2">
            Actual Sleep Hours (Last 7 Days)
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-7 gap-2.5">
            {DAY_LABELS.map((day, idx) => (
              <div key={day} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                <label htmlFor={`slp-day-${idx}`} className="block text-xs font-bold text-slate-600 mb-1 text-center">
                  {day}
                </label>
                <input
                  id={`slp-day-${idx}`}
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  value={dailyActual[idx]}
                  onChange={(e) => updateDay(idx, e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-center text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            ))}
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div
                className={`rounded-2xl border p-4 ${
                  calc.debtHrs > 0
                    ? 'border-indigo-200 bg-indigo-50/80 text-indigo-950'
                    : 'border-emerald-200 bg-emerald-50/80 text-emerald-950'
                }`}
              >
                <p className="text-xs font-bold uppercase opacity-75">
                  {calc.debtHrs > 0 ? 'Total Sleep Debt' : 'Sleep Balance'}
                </p>
                <p className="text-3xl font-extrabold" data-testid="sleep-debt-hrs">
                  {calc.debtHrs > 0 ? `${calc.debtHrs.toFixed(1)} hrs` : `+${calc.surplusHrs.toFixed(1)} hrs`}
                </p>
                <p className="text-xs opacity-80">
                  {cleanNum(calc.totalActual, 1)} / {cleanNum(calc.totalNeeded, 1)} hrs weekly
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-600">Daily Average</p>
                <p className="text-3xl font-extrabold text-slate-900" data-testid="sleep-avg">
                  {calc.avgSleep.toFixed(2)} hrs
                </p>
                <p className="text-xs text-slate-500">Target: {cleanNum(calc.need, 1)} hrs/night</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-bold uppercase text-slate-600">Recovery Window</p>
                <p className="text-3xl font-extrabold text-slate-900">
                  {calc.debtHrs > 0 ? `${calc.recoveryNights} nights` : '0 nights'}
                </p>
                <p className="text-xs text-slate-500">
                  {calc.debtHrs > 0 ? `+${calc.extraMinsPerNight} min/night suggested` : 'On track'}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 text-xs text-indigo-950 space-y-1">
              <p className="font-bold uppercase text-indigo-800">Gradual Recovery Plan</p>
              <p className="leading-relaxed">{calc.recoveryAdvice}</p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-2 font-bold">Day</th>
                    <th className="px-4 py-2 font-bold">Target</th>
                    <th className="px-4 py-2 font-bold">Actual</th>
                    <th className="px-4 py-2 font-bold">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {calc.rows.map((r) => (
                    <tr key={r.day} className="text-slate-700">
                      <td className="px-4 py-2 font-bold text-slate-900">{r.day}</td>
                      <td className="px-4 py-2 font-mono">{cleanNum(r.needed, 1)} h</td>
                      <td className="px-4 py-2 font-mono">{cleanNum(r.actual, 1)} h</td>
                      <td
                        className={`px-4 py-2 font-mono font-bold ${
                          r.diff < 0 ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        {r.diff >= 0 ? '+' : ''}
                        {cleanNum(r.diff, 2)} h
                      </td>
                    </tr>
                  ))}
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
                {copied ? 'Copied Report' : 'Copy Report'}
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
        )}

        <p className="flex items-center gap-1.5 text-xs text-slate-500 border-t border-slate-100 pt-3">
          <Info className="w-3.5 h-3.5 shrink-0 text-slate-400" />
          <span>{HEALTH43_DISCLAIMER}</span>
        </p>
      </div>
    </div>
  );
};
