import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, GlassWater, Info } from 'lucide-react';
import {
  HEALTH43_DISCLAIMER,
  cleanNum,
  copyTextToClipboard,
  downloadTextFile,
} from './health43Export';

type ClimateMode = 'normal' | 'hot';

const SCHEDULE_SLOTS = [
  { time: '07:00 AM', label: 'Upon waking', share: 0.14 },
  { time: '09:00 AM', label: 'Mid-morning', share: 0.12 },
  { time: '11:00 AM', label: 'Late morning', share: 0.12 },
  { time: '01:00 PM', label: 'With lunch', share: 0.14 },
  { time: '03:00 PM', label: 'Afternoon boost', share: 0.12 },
  { time: '05:00 PM', label: 'Pre / Post workout', share: 0.14 },
  { time: '07:00 PM', label: 'With dinner', share: 0.12 },
  { time: '09:00 PM', label: 'Light evening sip', share: 0.10 },
];

export const WaterIntakeAdvancedTool: React.FC = () => {
  const [weightKg, setWeightKg] = useState<string>('70');
  const [activityMins, setActivityMins] = useState<string>('45');
  const [climate, setClimate] = useState<ClimateMode>('normal');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const w = parseFloat(weightKg);
    const mins = parseFloat(activityMins);
    if (!Number.isFinite(w) || w < 15 || w > 250) {
      return { error: 'Enter a valid body weight between 15 and 250 kg.' };
    }
    if (!Number.isFinite(mins) || mins < 0 || mins > 480) {
      return { error: 'Enter daily activity duration between 0 and 480 minutes.' };
    }

    const baseL = w * 0.033; // 33 ml/kg baseline
    const activityL = (mins / 30) * 0.35; // 350 ml per 30 mins of exercise
    const climateL = climate === 'hot' ? 0.5 : 0; // +500 ml in hot weather
    const totalL = baseL + activityL + climateL;
    const totalMl = Math.round(totalL * 1000);
    const glasses250 = totalMl / 250;

    let runningMl = 0;
    const schedule = SCHEDULE_SLOTS.map((slot, idx) => {
      const ml =
        idx === SCHEDULE_SLOTS.length - 1
          ? Math.max(0, totalMl - runningMl)
          : Math.round((totalMl * slot.share) / 10) * 10;
      runningMl += ml;
      return {
        ...slot,
        ml,
        cumulativeMl: runningMl,
      };
    });

    return {
      error: null,
      w,
      mins,
      baseL,
      activityL,
      climateL,
      totalL,
      totalMl,
      glasses250,
      schedule,
    };
  }, [weightKg, activityMins, climate]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Advanced Daily Water Intake Plan',
      '================================',
      `Weight: ${cleanNum(calc.w, 1)} kg | Activity: ${cleanNum(calc.mins, 0)} mins/day | Climate: ${climate === 'hot' ? 'Hot / Humid' : 'Normal'}`,
      `Base Need (33 ml/kg): ${calc.baseL.toFixed(2)} L`,
      `Activity Add-on (350 ml / 30 min): ${calc.activityL.toFixed(2)} L`,
      `Climate Add-on: ${calc.climateL.toFixed(2)} L`,
      `Total Daily Water: ${calc.totalL.toFixed(2)} L (${calc.totalMl} ml) — ${calc.glasses250.toFixed(1)} glasses (250 ml)`,
      '',
      'Suggested Hydration Schedule:',
      ...calc.schedule.map((s) => `- ${s.time} (${s.label}): ${s.ml} ml [Cumulative: ${(s.cumulativeMl / 1000).toFixed(2)} L]`),
      '',
      `Disclaimer: ${HEALTH43_DISCLAIMER}`,
    ].join('\n');
  }, [calc, climate]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('water-intake-schedule.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <GlassWater className="w-5 h-5 text-sky-600" />
            Advanced Water Intake &amp; Hydration Schedule
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compute daily litres, 250 ml glasses, and a timed hydration schedule adjusted for body weight, exercise minutes, and climate.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="wat-weight" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Weight (kg)
            </label>
            <input
              id="wat-weight"
              type="number"
              step="0.5"
              min="15"
              max="250"
              value={weightKg}
              onChange={(e) => {
                setWeightKg(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="wat-mins" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Daily Activity (mins)
            </label>
            <input
              id="wat-mins"
              type="number"
              min="0"
              max="480"
              step="5"
              value={activityMins}
              onChange={(e) => {
                setActivityMins(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">Climate</span>
            <div className="grid grid-cols-2 gap-2">
              {(['normal', 'hot'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setClimate(c);
                    setCopied(false);
                  }}
                  className={`rounded-xl py-2.5 text-sm font-bold border transition-colors ${
                    climate === c
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {c === 'normal' ? 'Normal' : 'Hot (+0.5 L)'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl border border-sky-200 bg-sky-50/80 p-4">
                <p className="text-xs font-bold uppercase text-sky-700">Litres / Day</p>
                <p className="text-3xl font-extrabold text-sky-950" data-testid="water-litres">
                  {calc.totalL.toFixed(2)} L
                </p>
                <p className="text-xs text-sky-800">{calc.totalMl} ml total</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-600">250 ml Glasses</p>
                <p className="text-3xl font-extrabold text-slate-900" data-testid="water-glasses">
                  {Math.ceil(calc.glasses250)} glasses
                </p>
                <p className="text-xs text-slate-500">Exact: {calc.glasses250.toFixed(1)} × 250 ml</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs space-y-1">
                <p className="font-bold uppercase text-slate-600">Formula Breakdown</p>
                <p className="text-slate-700">Base: <strong>{calc.baseL.toFixed(2)} L</strong></p>
                <p className="text-slate-700">Activity: <strong>+{calc.activityL.toFixed(2)} L</strong></p>
                <p className="text-slate-700">Climate: <strong>+{calc.climateL.toFixed(2)} L</strong></p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-2.5 font-bold">Time</th>
                    <th className="px-4 py-2.5 font-bold">Slot</th>
                    <th className="px-4 py-2.5 font-bold">Amount</th>
                    <th className="px-4 py-2.5 font-bold">Cumulative</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {calc.schedule.map((slot) => (
                    <tr key={slot.time} className="text-slate-700">
                      <td className="px-4 py-2 font-mono font-bold text-slate-900">{slot.time}</td>
                      <td className="px-4 py-2">{slot.label}</td>
                      <td className="px-4 py-2 font-mono font-bold text-sky-700">{slot.ml} ml</td>
                      <td className="px-4 py-2 font-mono">{(slot.cumulativeMl / 1000).toFixed(2)} L</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Schedule' : 'Copy Schedule'}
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

        <p className="flex items-center gap-1.5 text-xs text-slate-500 border-t border-slate-100 pt-3">
          <Info className="w-3.5 h-3.5 shrink-0 text-slate-400" />
          <span>{HEALTH43_DISCLAIMER}</span>
        </p>
      </div>
    </div>
  );
};
