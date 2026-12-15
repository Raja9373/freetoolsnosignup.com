import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Flame, Info } from 'lucide-react';
import {
  HEALTH43_DISCLAIMER,
  cleanNum,
  copyTextToClipboard,
  downloadTextFile,
} from './health43Export';

type Gender = 'male' | 'female';

interface ActivityOption {
  id: string;
  label: string;
  factor: number;
  desc: string;
}

const ACTIVITY_OPTIONS: ActivityOption[] = [
  { id: 'sedentary', label: 'Sedentary (1.2×)', factor: 1.2, desc: 'Little or no exercise, desk job' },
  { id: 'light', label: 'Lightly Active (1.375×)', factor: 1.375, desc: 'Light exercise 1–3 days/week' },
  { id: 'moderate', label: 'Moderately Active (1.55×)', factor: 1.55, desc: 'Moderate exercise 3–5 days/week' },
  { id: 'very', label: 'Very Active (1.725×)', factor: 1.725, desc: 'Hard exercise 6–7 days/week' },
  { id: 'extra', label: 'Extra Active (1.9×)', factor: 1.9, desc: 'Physical labor or twice-daily training' },
];

export const DailyCalorieNeedsTool: React.FC = () => {
  const [gender, setGender] = useState<Gender>('male');
  const [age, setAge] = useState<string>('28');
  const [weightKg, setWeightKg] = useState<string>('70');
  const [heightCm, setHeightCm] = useState<string>('175');
  const [activityId, setActivityId] = useState<string>('moderate');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const a = parseFloat(age);
    const w = parseFloat(weightKg);
    const h = parseFloat(heightCm);
    if (!Number.isFinite(a) || a < 10 || a > 110) return { error: 'Enter a valid age between 10 and 110 years.' };
    if (!Number.isFinite(w) || w < 20 || w > 300) return { error: 'Enter a valid weight between 20 and 300 kg.' };
    if (!Number.isFinite(h) || h < 100 || h > 250) return { error: 'Enter a valid height between 100 and 250 cm.' };

    // Mifflin-St Jeor Equation
    const bmr =
      gender === 'male'
        ? 10 * w + 6.25 * h - 5 * a + 5
        : 10 * w + 6.25 * h - 5 * a - 161;

    const activity = ACTIVITY_OPTIONS.find((o) => o.id === activityId) || ACTIVITY_OPTIONS[2];
    const tdee = bmr * activity.factor;

    const goals = [
      { label: 'Steady Weight Loss (~0.5 kg/wk)', delta: '-500 kcal', kcal: Math.max(1200, Math.round(tdee - 500)), tone: 'border-sky-200 bg-sky-50 text-sky-950' },
      { label: 'Mild Weight Loss (~0.25 kg/wk)', delta: '-250 kcal', kcal: Math.max(1200, Math.round(tdee - 250)), tone: 'border-cyan-200 bg-cyan-50 text-cyan-950' },
      { label: 'Maintain Weight (TDEE)', delta: '0 kcal', kcal: Math.round(tdee), tone: 'border-emerald-300 bg-emerald-50 text-emerald-950' },
      { label: 'Mild Weight Gain (~0.25 kg/wk)', delta: '+250 kcal', kcal: Math.round(tdee + 250), tone: 'border-amber-200 bg-amber-50 text-amber-950' },
      { label: 'Steady Weight Gain (~0.5 kg/wk)', delta: '+500 kcal', kcal: Math.round(tdee + 500), tone: 'border-orange-200 bg-orange-50 text-orange-950' },
    ];

    const formulaText =
      gender === 'male'
        ? `10 × ${cleanNum(w, 1)} + 6.25 × ${cleanNum(h, 1)} − 5 × ${cleanNum(a, 0)} + 5 = ${Math.round(bmr)} kcal/day`
        : `10 × ${cleanNum(w, 1)} + 6.25 × ${cleanNum(h, 1)} − 5 × ${cleanNum(a, 0)} − 161 = ${Math.round(bmr)} kcal/day`;

    return {
      error: null,
      a,
      w,
      h,
      bmr,
      tdee,
      activity,
      goals,
      formulaText,
    };
  }, [gender, age, weightKg, heightCm, activityId]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Daily Calorie Needs Report (Mifflin-St Jeor)',
      '============================================',
      `Profile: ${gender === 'male' ? 'Male' : 'Female'}, ${calc.a} yrs, ${cleanNum(calc.w, 1)} kg, ${cleanNum(calc.h, 1)} cm`,
      `Activity: ${calc.activity.label}`,
      `BMR (Resting): ${Math.round(calc.bmr)} kcal/day`,
      `TDEE (Maintenance): ${Math.round(calc.tdee)} kcal/day`,
      `Mifflin Formula: ${calc.formulaText}`,
      '',
      'Daily Calorie Targets:',
      ...calc.goals.map((g) => `- ${g.label} (${g.delta}): ${g.kcal} kcal/day`),
      '',
      `Disclaimer: ${HEALTH43_DISCLAIMER}`,
    ].join('\n');
  }, [calc, gender]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('daily-calorie-needs.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-600" />
            Daily Calorie Needs (BMR &amp; TDEE Calculator)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Calculate Basal Metabolic Rate (Mifflin-St Jeor), Total Daily Energy Expenditure (TDEE), and calorie targets for lose, maintain, or gain goals.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">Gender</span>
            <div className="grid grid-cols-2 gap-1.5">
              {(['male', 'female'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setGender(g);
                    setCopied(false);
                  }}
                  className={`rounded-xl py-2.5 text-xs font-bold border transition-colors ${
                    gender === g
                      ? 'bg-orange-600 text-white border-orange-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {g === 'male' ? 'Male' : 'Female'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="cal-age" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Age (yrs)
            </label>
            <input
              id="cal-age"
              type="number"
              min="10"
              max="110"
              value={age}
              onChange={(e) => {
                setAge(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="cal-weight" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Weight (kg)
            </label>
            <input
              id="cal-weight"
              type="number"
              step="0.5"
              value={weightKg}
              onChange={(e) => {
                setWeightKg(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="cal-height" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Height (cm)
            </label>
            <input
              id="cal-height"
              type="number"
              step="0.5"
              value={heightCm}
              onChange={(e) => {
                setHeightCm(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cal-activity" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Activity Level
          </label>
          <select
            id="cal-activity"
            value={activityId}
            onChange={(e) => {
              setActivityId(e.target.value);
              setCopied(false);
            }}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-orange-500 focus:outline-none"
          >
            {ACTIVITY_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label} — {opt.desc}
              </option>
            ))}
          </select>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-xs font-bold uppercase text-slate-600">BMR (Mifflin-St Jeor)</p>
                <p className="text-3xl font-extrabold text-slate-900" data-testid="bmr-kcal">
                  {Math.round(calc.bmr)} kcal/day
                </p>
                <p className="text-xs font-mono text-slate-500 mt-1">{calc.formulaText}</p>
              </div>
              <div className="rounded-2xl border border-orange-200 bg-orange-50/80 p-5">
                <p className="text-xs font-bold uppercase text-orange-700">TDEE (Daily Maintenance)</p>
                <p className="text-3xl font-extrabold text-orange-950" data-testid="tdee-kcal">
                  {Math.round(calc.tdee)} kcal/day
                </p>
                <p className="text-xs text-orange-800 mt-1">
                  {Math.round(calc.bmr)} × {calc.activity.factor} ({calc.activity.label})
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
              {calc.goals.map((goal) => (
                <div key={goal.label} className={`rounded-xl border p-3 ${goal.tone}`}>
                  <p className="text-xs font-bold leading-snug">{goal.label}</p>
                  <p className="text-xl font-extrabold mt-1">{goal.kcal}</p>
                  <p className="text-xs opacity-75">kcal/day ({goal.delta})</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Report' : 'Copy Report'}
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
