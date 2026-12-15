import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, Download, Droplets } from 'lucide-react';
import {
  HEALTH_GENERAL_DISCLAIMER,
  copyTextToClipboard,
  downloadTextFile,
} from './health35Export';

type ActivityOption = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';
type ClimateOption = 'normal' | 'hot';

const ACTIVITY_BONUS: Record<ActivityOption, { label: string; bonusL: number }> = {
  sedentary: { label: 'Sedentary (Desk / Minimal Exercise)', bonusL: 0 },
  light: { label: 'Light Activity (30 min walk / yoga)', bonusL: 0.35 },
  moderate: { label: 'Moderate Exercise (45–60 min workout)', bonusL: 0.5 },
  active: { label: 'High Activity (60–90 min intense training)', bonusL: 0.75 },
  athlete: { label: 'Endurance / Heavy Physical Work', bonusL: 1.0 },
};

const HOURS_8AM_TO_10PM = [
  '8:00 AM',
  '9:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '1:00 PM',
  '2:00 PM',
  '3:00 PM',
  '4:00 PM',
  '5:00 PM',
  '6:00 PM',
  '7:00 PM',
  '8:00 PM',
  '9:00 PM',
  '10:00 PM',
];

export const WaterIntakeCalculatorTool: React.FC = () => {
  const [weightKg, setWeightKg] = useState<number>(70);
  const [activity, setActivity] = useState<ActivityOption>('moderate');
  const [climate, setClimate] = useState<ClimateOption>('normal');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const w = Math.max(15, Math.min(250, Number.isFinite(weightKg) ? weightKg : 70));
    const baseLitres = w * 0.035;
    const activityBonusL = ACTIVITY_BONUS[activity].bonusL;
    const climateBonusL = climate === 'hot' ? 0.5 : 0;
    const totalLitres = baseLitres + activityBonusL + climateBonusL;
    const totalMl = Math.round(totalLitres * 1000);
    const glasses250 = totalMl / 250;
    const bottles500 = totalMl / 500;

    const slotCount = HOURS_8AM_TO_10PM.length;
    const perHourExact = totalMl / slotCount;
    let cumulative = 0;
    const schedule = HOURS_8AM_TO_10PM.map((timeLabel, idx) => {
      const targetCumulative = idx === slotCount - 1 ? totalMl : Math.round(perHourExact * (idx + 1));
      const mlThisHour = targetCumulative - cumulative;
      cumulative = targetCumulative;
      return {
        timeLabel,
        mlThisHour,
        cumulativeMl: cumulative,
        cumulativeLitres: (cumulative / 1000).toFixed(2),
        glassesSoFar: (cumulative / 250).toFixed(1),
      };
    });

    return {
      w,
      baseLitres,
      activityBonusL,
      climateBonusL,
      totalLitres,
      totalMl,
      glasses250,
      bottles500,
      schedule,
    };
  }, [weightKg, activity, climate]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const buildReport = () =>
    [
      'DAILY WATER INTAKE PLAN',
      `Weight: ${calc.w} kg | Activity: ${ACTIVITY_BONUS[activity].label} | Climate: ${climate === 'hot' ? 'Hot / Humid' : 'Normal / Temperate'}`,
      `Base Intake (35 ml/kg): ${calc.baseLitres.toFixed(2)} L`,
      `Activity Adjustment: +${calc.activityBonusL.toFixed(2)} L | Climate Adjustment: +${calc.climateBonusL.toFixed(2)} L`,
      `Daily Target: ${calc.totalLitres.toFixed(2)} Litres (${calc.totalMl.toLocaleString()} ml)`,
      `250 ml Glasses: ${calc.glasses250.toFixed(1)} glasses (~${Math.ceil(calc.glasses250)} full glasses)`,
      '',
      'HOURLY HYDRATION SCHEDULE (8:00 AM – 10:00 PM):',
      ...calc.schedule.map(
        (row) => `${row.timeLabel}: +${row.mlThisHour} ml (Total: ${row.cumulativeLitres} L / ${row.glassesSoFar} glasses)`,
      ),
      '',
      `Disclaimer: ${HEALTH_GENERAL_DISCLAIMER}`,
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('water-intake-schedule.txt', buildReport());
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
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Daily Water Intake Calculator</h2>
              <p className="text-xs text-slate-500">Base 35 ml/kg + activity &amp; climate adjustment • 8 AM – 10 PM hydration plan</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Plan'}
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="water-weight" className="mb-1.5 block text-xs font-semibold text-slate-700">Body Weight (kg)</label>
            <input
              id="water-weight"
              type="number"
              min={15}
              max={250}
              step="0.5"
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="water-activity" className="mb-1.5 block text-xs font-semibold text-slate-700">Activity Level</label>
            <select
              id="water-activity"
              value={activity}
              onChange={(e) => setActivity(e.target.value as ActivityOption)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0A1633]"
            >
              {Object.entries(ACTIVITY_BONUS).map(([key, info]) => (
                <option key={key} value={key}>
                  {info.label} (+{info.bonusL} L)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="water-climate" className="mb-1.5 block text-xs font-semibold text-slate-700">Climate</label>
            <select
              id="water-climate"
              value={climate}
              onChange={(e) => setClimate(e.target.value as ClimateOption)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0A1633]"
            >
              <option value="normal">Normal / Temperate (+0.0 L)</option>
              <option value="hot">Hot / Humid (+0.5 L)</option>
            </select>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Daily Water Intake</p>
            <p data-testid="water-litres" className="mt-1 text-3xl font-extrabold text-[#E5C158]">
              {calc.totalLitres.toFixed(2)} L
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">{calc.totalMl.toLocaleString()} ml / day</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Glasses (250 ml each)</p>
            <p data-testid="water-glasses" className="mt-1 text-3xl font-extrabold text-[#0A1633]">
              {calc.glasses250.toFixed(1)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">≈ {Math.ceil(calc.glasses250)} standard glasses</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">500 ml Bottles</p>
            <p className="mt-1 text-3xl font-extrabold text-[#1D4ED8]">{calc.bottles500.toFixed(1)}</p>
            <p className="mt-0.5 text-[11px] text-slate-500">Base {calc.baseLitres.toFixed(2)} L + {(calc.activityBonusL + calc.climateBonusL).toFixed(2)} L bonus</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Hourly Hydration Schedule (8:00 AM – 10:00 PM)</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2 font-semibold">Time</th>
                <th className="px-3 py-2 text-right font-semibold">Drink Now (ml)</th>
                <th className="px-3 py-2 text-right font-semibold">Cumulative (L)</th>
                <th className="px-3 py-2 text-right font-semibold">Glasses (250 ml)</th>
              </tr>
            </thead>
            <tbody>
              {calc.schedule.map((row) => (
                <tr key={row.timeLabel} className="border-b border-slate-100">
                  <td className="px-3 py-2 font-bold text-[#0A1633]">{row.timeLabel}</td>
                  <td className="px-3 py-2 text-right font-semibold text-[#1D4ED8]">{row.mlThisHour} ml</td>
                  <td className="px-3 py-2 text-right font-bold text-[#0A1633]">{row.cumulativeLitres} L</td>
                  <td className="px-3 py-2 text-right text-slate-600">{row.glassesSoFar}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
