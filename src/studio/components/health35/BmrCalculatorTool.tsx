import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, Download, Flame } from 'lucide-react';
import {
  HEALTH_GENERAL_DISCLAIMER,
  copyTextToClipboard,
  downloadTextFile,
} from './health35Export';

type Gender = 'male' | 'female';

interface ActivityLevel {
  id: string;
  label: string;
  description: string;
  factor: number;
}

const ACTIVITY_LEVELS: ActivityLevel[] = [
  { id: 'sedentary', label: 'Sedentary', description: 'Little or no exercise, desk job', factor: 1.2 },
  { id: 'light', label: 'Lightly Active', description: 'Light exercise 1–3 days/week', factor: 1.375 },
  { id: 'moderate', label: 'Moderately Active', description: 'Moderate exercise 3–5 days/week', factor: 1.55 },
  { id: 'very', label: 'Very Active', description: 'Hard exercise 6–7 days/week', factor: 1.725 },
  { id: 'extra', label: 'Extra Active', description: 'Physical job or 2× daily training', factor: 1.9 },
];

export const BmrCalculatorTool: React.FC = () => {
  const [age, setAge] = useState<number>(30);
  const [gender, setGender] = useState<Gender>('male');
  const [heightCm, setHeightCm] = useState<number>(170);
  const [weightKg, setWeightKg] = useState<number>(70);
  const [selectedActivity, setSelectedActivity] = useState<string>('moderate');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const a = Math.max(10, Math.min(110, Number.isFinite(age) ? age : 30));
    const h = Math.max(80, Math.min(250, Number.isFinite(heightCm) ? heightCm : 170));
    const w = Math.max(20, Math.min(300, Number.isFinite(weightKg) ? weightKg : 70));

    const bmr =
      gender === 'male'
        ? 10 * w + 6.25 * h - 5 * a + 5
        : 10 * w + 6.25 * h - 5 * a - 161;

    const rows = ACTIVITY_LEVELS.map((lvl) => {
      const tdee = bmr * lvl.factor;
      return {
        ...lvl,
        tdee: Math.round(tdee),
        lose: Math.round(tdee - 500),
        mildLose: Math.round(tdee - 250),
        gain: Math.round(tdee + 500),
        mildGain: Math.round(tdee + 250),
      };
    });

    const activeRow = rows.find((r) => r.id === selectedActivity) || rows[2];

    return { a, h, w, bmr: Math.round(bmr), bmrExact: bmr, rows, activeRow };
  }, [age, gender, heightCm, weightKg, selectedActivity]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const buildReport = () => {
    const lines = [
      'BMR & TDEE CALORIE REPORT (Mifflin-St Jeor)',
      `Profile: ${gender === 'male' ? 'Male' : 'Female'}, Age ${calc.a} yrs, Height ${calc.h} cm, Weight ${calc.w} kg`,
      `Basal Metabolic Rate (BMR): ${calc.bmr.toLocaleString()} kcal/day`,
      '',
      `Selected Activity: ${calc.activeRow.label} (×${calc.activeRow.factor})`,
      `Maintain Weight (TDEE): ${calc.activeRow.tdee.toLocaleString()} kcal/day`,
      `Weight Loss (~0.5 kg/wk, -500 kcal): ${calc.activeRow.lose.toLocaleString()} kcal/day`,
      `Mild Weight Loss (-250 kcal): ${calc.activeRow.mildLose.toLocaleString()} kcal/day`,
      `Mild Weight Gain (+250 kcal): ${calc.activeRow.mildGain.toLocaleString()} kcal/day`,
      `Weight Gain (+500 kcal): ${calc.activeRow.gain.toLocaleString()} kcal/day`,
      '',
      'ALL ACTIVITY LEVELS:',
      ...calc.rows.map(
        (r) =>
          `- ${r.label} (×${r.factor}): Maintain ${r.tdee} kcal | Lose ${r.lose} kcal | Gain ${r.gain} kcal`,
      ),
      '',
      `Disclaimer: ${HEALTH_GENERAL_DISCLAIMER}`,
    ];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('bmr-tdee-report.txt', buildReport());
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
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">BMR &amp; TDEE Calorie Calculator</h2>
              <p className="text-xs text-slate-500">Mifflin-St Jeor equation • Daily energy targets for Lose, Maintain &amp; Gain</p>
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="bmr-gender" className="mb-1.5 block text-xs font-semibold text-slate-700">Gender</label>
            <select
              id="bmr-gender"
              value={gender}
              onChange={(e) => setGender(e.target.value as Gender)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0A1633]"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
          <div>
            <label htmlFor="bmr-age" className="mb-1.5 block text-xs font-semibold text-slate-700">Age (years)</label>
            <input
              id="bmr-age"
              type="number"
              min={10}
              max={110}
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="bmr-height" className="mb-1.5 block text-xs font-semibold text-slate-700">Height (cm)</label>
            <input
              id="bmr-height"
              type="number"
              min={80}
              max={250}
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="bmr-weight" className="mb-1.5 block text-xs font-semibold text-slate-700">Weight (kg)</label>
            <input
              id="bmr-weight"
              type="number"
              min={20}
              max={300}
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="bmr-activity" className="mb-1.5 block text-xs font-semibold text-slate-700">Activity Level (for Goal Calories)</label>
          <select
            id="bmr-activity"
            value={selectedActivity}
            onChange={(e) => setSelectedActivity(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0A1633]"
          >
            {ACTIVITY_LEVELS.map((lvl) => (
              <option key={lvl.id} value={lvl.id}>
                {lvl.label} (×{lvl.factor}) — {lvl.description}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">BMR (Resting)</p>
            <p data-testid="bmr-value" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {calc.bmr.toLocaleString()}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">kcal / day</p>
          </div>
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
            <p className="text-xs font-semibold text-blue-800">Lose Weight (-500)</p>
            <p data-testid="bmr-lose" className="mt-1 text-2xl font-extrabold text-blue-900">
              {calc.activeRow.lose.toLocaleString()}
            </p>
            <p className="mt-0.5 text-[11px] text-blue-700">kcal / day</p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-xs font-semibold text-emerald-800">Maintain (TDEE)</p>
            <p data-testid="bmr-tdee" className="mt-1 text-2xl font-extrabold text-emerald-900">
              {calc.activeRow.tdee.toLocaleString()}
            </p>
            <p className="mt-0.5 text-[11px] text-emerald-700">kcal / day</p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-xs font-semibold text-amber-800">Gain Weight (+500)</p>
            <p data-testid="bmr-gain" className="mt-1 text-2xl font-extrabold text-amber-900">
              {calc.activeRow.gain.toLocaleString()}
            </p>
            <p className="mt-0.5 text-[11px] text-amber-700">kcal / day</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">TDEE Breakdown by Activity Level</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2 font-semibold">Activity Level</th>
                <th className="px-3 py-2 text-center font-semibold">Multiplier</th>
                <th className="px-3 py-2 text-right font-semibold">Lose (-500)</th>
                <th className="px-3 py-2 text-right font-semibold">Maintain (TDEE)</th>
                <th className="px-3 py-2 text-right font-semibold">Gain (+500)</th>
              </tr>
            </thead>
            <tbody>
              {calc.rows.map((r) => {
                const active = r.id === selectedActivity;
                return (
                  <tr
                    key={r.id}
                    className={`border-b border-slate-100 ${active ? 'bg-[#FAF8F3] font-semibold' : ''}`}
                  >
                    <td className="px-3 py-2.5 text-[#0A1633]">
                      <div className="font-bold">{r.label}</div>
                      <div className="text-[11px] text-slate-500">{r.description}</div>
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono text-slate-700">×{r.factor}</td>
                    <td className="px-3 py-2.5 text-right text-blue-700 font-semibold">{r.lose.toLocaleString()} kcal</td>
                    <td className="px-3 py-2.5 text-right text-[#0A1633] font-extrabold">{r.tdee.toLocaleString()} kcal</td>
                    <td className="px-3 py-2.5 text-right text-amber-700 font-semibold">{r.gain.toLocaleString()} kcal</td>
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
