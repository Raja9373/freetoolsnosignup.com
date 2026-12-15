import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, FileSpreadsheet, Zap } from 'lucide-react';
import {
  HEALTH_GENERAL_DISCLAIMER,
  copyTextToClipboard,
  downloadCsvFile,
} from './health35Export';

interface ActivityMet {
  id: string;
  name: string;
  pace: string;
  met: number;
}

const ACTIVITIES: ActivityMet[] = [
  { id: 'walking', name: 'Walking', pace: 'Moderate brisk pace (~5 km/h)', met: 3.8 },
  { id: 'running', name: 'Running', pace: 'Steady run (~9.7 km/h / 6 mph)', met: 9.8 },
  { id: 'cycling', name: 'Cycling', pace: 'Moderate leisure/commute (~19–22 km/h)', met: 7.5 },
  { id: 'swimming', name: 'Swimming', pace: 'Freestyle laps, moderate effort', met: 8.0 },
  { id: 'jogging', name: 'Jogging', pace: 'Light jog (~7.5 km/h)', met: 7.0 },
  { id: 'hiking', name: 'Hiking', pace: 'Cross-country trail walk', met: 6.0 },
  { id: 'jumprope', name: 'Jump Rope', pace: 'Moderate continuous skipping', met: 11.0 },
  { id: 'yoga', name: 'Yoga / Stretching', pace: 'Hatha flow / mobility session', met: 2.5 },
];

export const CalorieBurnCalculatorTool: React.FC = () => {
  const [weightKg, setWeightKg] = useState<number>(70);
  const [activityId, setActivityId] = useState<string>('running');
  const [durationMins, setDurationMins] = useState<number>(45);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const w = Math.max(20, Math.min(250, Number.isFinite(weightKg) ? weightKg : 70));
    const mins = Math.max(1, Math.min(720, Number.isFinite(durationMins) ? durationMins : 45));
    const hours = mins / 60;

    const rows = ACTIVITIES.map((act) => {
      const totalCalories = act.met * w * hours;
      const calPerHour = act.met * w;
      const calPerMin = calPerHour / 60;
      return {
        ...act,
        totalCalories,
        calPerHour,
        calPerMin,
      };
    });

    const selected = rows.find((r) => r.id === activityId) || rows[0];
    return { w, mins, hours, rows, selected };
  }, [weightKg, activityId, durationMins]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const handleCopy = async () => {
    const lines = [
      'CALORIE BURN ESTIMATE (MET × Weight kg × Hours)',
      `Weight: ${calc.w} kg | Duration: ${calc.mins} minutes (${calc.hours.toFixed(2)} hr)`,
      `Selected Activity: ${calc.selected.name} (${calc.selected.met} MET) -> ${Math.round(calc.selected.totalCalories)} kcal`,
      '',
      'ALL ACTIVITIES COMPARISON:',
      ...calc.rows.map(
        (r) =>
          `- ${r.name} (${r.met} MET): ${Math.round(r.totalCalories)} kcal in ${calc.mins} min (${Math.round(r.calPerHour)} kcal/hr)`,
      ),
      '',
      `Disclaimer: ${HEALTH_GENERAL_DISCLAIMER}`,
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Activity', 'Pace / Effort', 'MET Value', 'Weight (kg)', 'Duration (min)', 'Calories Burned (kcal)', 'kcal/hr'],
      ...calc.rows.map((r) => [
        r.name,
        r.pace,
        r.met,
        calc.w,
        calc.mins,
        r.totalCalories.toFixed(1),
        r.calPerHour.toFixed(1),
      ]),
    ];
    downloadCsvFile('calorie-burn-table.csv', rows);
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
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Calorie Burn Calculator (MET Formula)</h2>
              <p className="text-xs text-slate-500">Formula: Calories = MET × Weight (kg) × Hours • Full activity comparison CSV</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Report'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#E5C158]" />
              Download CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="cb-weight" className="mb-1.5 block text-xs font-semibold text-slate-700">Weight (kg)</label>
            <input
              id="cb-weight"
              type="number"
              min={20}
              max={250}
              step="0.5"
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="cb-activity" className="mb-1.5 block text-xs font-semibold text-slate-700">Activity</label>
            <select
              id="cb-activity"
              value={activityId}
              onChange={(e) => setActivityId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0A1633]"
            >
              {ACTIVITIES.map((act) => (
                <option key={act.id} value={act.id}>
                  {act.name} ({act.met} MET)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="cb-duration" className="mb-1.5 block text-xs font-semibold text-slate-700">Duration (minutes)</label>
            <input
              id="cb-duration"
              type="number"
              min={1}
              max={720}
              value={durationMins}
              onChange={(e) => setDurationMins(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Estimated Calories Burned</p>
            <p data-testid="cb-calories" className="mt-1 text-3xl font-extrabold text-[#E5C158]">
              {Math.round(calc.selected.totalCalories).toLocaleString()} kcal
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">
              {calc.selected.name} • {calc.mins} min
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">MET Value Used</p>
            <p className="mt-1 text-3xl font-extrabold text-[#0A1633]">{calc.selected.met}</p>
            <p className="mt-0.5 text-[11px] text-slate-500">{calc.selected.pace}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Burn Rate</p>
            <p className="mt-1 text-2xl font-extrabold text-[#16A34A]">
              {Math.round(calc.selected.calPerHour)} kcal/hr
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">{calc.selected.calPerMin.toFixed(1)} kcal/min</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">
          All Activities Comparison ({calc.w} kg · {calc.mins} mins)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2 font-semibold">Activity</th>
                <th className="px-3 py-2 text-center font-semibold">MET</th>
                <th className="px-3 py-2 text-right font-semibold">kcal / min</th>
                <th className="px-3 py-2 text-right font-semibold">kcal / hr</th>
                <th className="px-3 py-2 text-right font-semibold">Calories ({calc.mins} min)</th>
              </tr>
            </thead>
            <tbody>
              {calc.rows.map((r) => {
                const isSelected = r.id === activityId;
                return (
                  <tr
                    key={r.id}
                    className={`border-b border-slate-100 ${isSelected ? 'bg-[#FAF8F3] font-semibold' : ''}`}
                  >
                    <td className="px-3 py-2.5 text-[#0A1633]">
                      <div className="font-bold">{r.name}</div>
                      <div className="text-[11px] text-slate-500">{r.pace}</div>
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono text-slate-700">{r.met}</td>
                    <td className="px-3 py-2.5 text-right text-slate-600">{r.calPerMin.toFixed(1)}</td>
                    <td className="px-3 py-2.5 text-right text-slate-700">{Math.round(r.calPerHour)}</td>
                    <td className="px-3 py-2.5 text-right font-extrabold text-[#0A1633]">
                      {Math.round(r.totalCalories).toLocaleString()} kcal
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
