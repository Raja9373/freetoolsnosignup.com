import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  ACTIVITY_MULTIPLIERS,
  ActivityLevel,
  calculateCaloriesMifflin,
} from '../../engines/calculatorBatch10Engine';

export const CalorieCalculatorTool: React.FC = () => {
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [ageStr, setAgeStr] = useState('28');
  const [weightKgStr, setWeightKgStr] = useState('70');
  const [heightCmStr, setHeightCmStr] = useState('175');
  const [weightLbsStr, setWeightLbsStr] = useState('154');
  const [heightFtStr, setHeightFtStr] = useState('5');
  const [heightInStr, setHeightInStr] = useState('9');
  const [activity, setActivity] = useState<ActivityLevel>('moderate');
  const [copied, setCopied] = useState(false);

  const weightKg =
    unit === 'metric'
      ? Number(weightKgStr) || 70
      : (Number(weightLbsStr) || 154) * 0.45359237;

  const heightCm =
    unit === 'metric'
      ? Number(heightCmStr) || 175
      : ((Number(heightFtStr) || 5) * 12 + (Number(heightInStr) || 9)) * 2.54;

  const res = useMemo(
    () =>
      calculateCaloriesMifflin({
        gender,
        age: Number(ageStr) || 28,
        weightKg,
        heightCm,
        activity,
      }),
    [gender, ageStr, weightKg, heightCm, activity],
  );

  const maxGoalCals = Math.max(1, ...res.goals.map((g) => g.calories));

  const handleCopy = async () => {
    const text = [
      `Mifflin-St Jeor Calorie Estimate (${gender}, Age ${ageStr})`,
      `Basal Metabolic Rate (BMR): ${res.bmr.toLocaleString()} kcal/day`,
      `Maintenance Calories (${ACTIVITY_MULTIPLIERS[activity].label}): ${res.maintainCalories.toLocaleString()} kcal/day`,
      `Weight Loss (-0.5 kg/wk): ${res.goals[1].calories.toLocaleString()} kcal/day`,
      `Muscle Gain (+0.5 kg/wk): ${res.goals[5].calories.toLocaleString()} kcal/day`,
    ].join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Unit & Gender Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#0A1633]/10">
        <div className="inline-flex p-1 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12">
          <button
            type="button"
            onClick={() => setUnit('metric')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              unit === 'metric' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/70'
            }`}
          >
            Metric (kg, cm)
          </button>
          <button
            type="button"
            onClick={() => setUnit('imperial')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              unit === 'imperial' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/70'
            }`}
          >
            US Units (lbs, ft/in)
          </button>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12">
          <button
            type="button"
            onClick={() => setGender('male')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              gender === 'male' ? 'bg-[#7C3AED] text-white' : 'text-[#0A1633]/70'
            }`}
          >
            Male
          </button>
          <button
            type="button"
            onClick={() => setGender('female')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              gender === 'female' ? 'bg-[#7C3AED] text-white' : 'text-[#0A1633]/70'
            }`}
          >
            Female
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cal-age" className="block text-xs font-bold text-[#0A1633] mb-1">
                Age (Years)
              </label>
              <input
                id="cal-age"
                data-testid="cal-age-input"
                type="number"
                min={10}
                max={100}
                value={ageStr}
                onChange={(e) => setAgeStr(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-sm font-bold text-[#0A1633]"
              />
            </div>

            {unit === 'metric' ? (
              <div>
                <label htmlFor="cal-weight-kg" className="block text-xs font-bold text-[#0A1633] mb-1">
                  Weight (kg)
                </label>
                <input
                  id="cal-weight-kg"
                  data-testid="cal-weight-input"
                  type="number"
                  min={25}
                  max={250}
                  value={weightKgStr}
                  onChange={(e) => setWeightKgStr(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-sm font-bold text-[#0A1633]"
                />
              </div>
            ) : (
              <div>
                <label htmlFor="cal-weight-lbs" className="block text-xs font-bold text-[#0A1633] mb-1">
                  Weight (lbs)
                </label>
                <input
                  id="cal-weight-lbs"
                  type="number"
                  min={55}
                  max={550}
                  value={weightLbsStr}
                  onChange={(e) => setWeightLbsStr(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-sm font-bold text-[#0A1633]"
                />
              </div>
            )}
          </div>

          {unit === 'metric' ? (
            <div>
              <label htmlFor="cal-height-cm" className="block text-xs font-bold text-[#0A1633] mb-1">
                Height (cm)
              </label>
              <input
                id="cal-height-cm"
                data-testid="cal-height-input"
                type="number"
                min={100}
                max={240}
                value={heightCmStr}
                onChange={(e) => setHeightCmStr(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-sm font-bold text-[#0A1633]"
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="cal-ft" className="block text-xs font-bold text-[#0A1633] mb-1">
                  Height (Feet)
                </label>
                <input
                  id="cal-ft"
                  type="number"
                  min={3}
                  max={8}
                  value={heightFtStr}
                  onChange={(e) => setHeightFtStr(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-sm font-bold text-[#0A1633]"
                />
              </div>
              <div>
                <label htmlFor="cal-in" className="block text-xs font-bold text-[#0A1633] mb-1">
                  Height (Inches)
                </label>
                <input
                  id="cal-in"
                  type="number"
                  min={0}
                  max={11}
                  value={heightInStr}
                  onChange={(e) => setHeightInStr(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-sm font-bold text-[#0A1633]"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="cal-activity" className="block text-xs font-bold text-[#0A1633] mb-1">
              Activity Level
            </label>
            <select
              id="cal-activity"
              data-testid="cal-activity-select"
              value={activity}
              onChange={(e) => setActivity(e.target.value as ActivityLevel)}
              className="w-full px-3 py-2.5 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] text-xs sm:text-sm font-semibold text-[#0A1633]"
            >
              {(Object.keys(ACTIVITY_MULTIPLIERS) as ActivityLevel[]).map((key) => (
                <option key={key} value={key}>
                  {ACTIVITY_MULTIPLIERS[key].label} — {ACTIVITY_MULTIPLIERS[key].desc}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Output Hero & Horizontal Goal Chart */}
        <div className="lg:col-span-7 rounded-2xl bg-[#0A1633] text-white p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <div className="text-xs text-white/70">Daily Maintenance Calories</div>
                <div
                  data-testid="cal-maintain-value"
                  className="font-mono tabular-nums text-3xl font-extrabold text-[#E5C158]"
                >
                  {res.maintainCalories.toLocaleString()}
                  <span className="text-sm font-normal text-white/70 ml-1">kcal/day</span>
                </div>
              </div>
              <div>
                <div className="text-xs text-white/70">Basal Metabolic Rate (BMR)</div>
                <div
                  data-testid="cal-bmr-value"
                  className="font-mono tabular-nums text-2xl sm:text-3xl font-extrabold text-white"
                >
                  {res.bmr.toLocaleString()}
                  <span className="text-sm font-normal text-white/70 ml-1">kcal</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white font-semibold cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#E5C158]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          {/* Horizontal Calorie Goals Chart */}
          <div className="space-y-2.5 pt-3 border-t border-white/15">
            {res.goals.map((g) => {
              const barW = Math.max(12, Math.round((g.calories / maxGoalCals) * 100));
              const isMaintain = g.label === 'Maintain Weight';
              return (
                <div key={g.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className={isMaintain ? 'font-bold text-[#E5C158]' : 'text-white/85'}>
                      {g.label} <span className="text-white/55">({g.rateLabel})</span>
                    </span>
                    <span className="font-mono tabular-nums font-bold text-white">
                      {g.calories.toLocaleString()} kcal
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full ${isMaintain ? 'bg-[#E5C158]' : 'bg-[#7C3AED]'}`}
                      style={{ width: `${barW}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Daily Macronutrient Split Table */}
      <div className="space-y-2 pt-2 border-t border-[#0A1633]/10">
        <h3 className="text-sm font-bold text-[#0A1633]">
          Recommended Daily Macronutrients (for {res.maintainCalories.toLocaleString()} kcal/day)
        </h3>
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#FAF8F3] border-b border-[#0A1633]/12 text-[#0A1633]/75">
                <th className="py-2.5 px-3 font-bold">Nutrition Plan</th>
                <th className="py-2.5 px-3 font-bold">Macro Ratio</th>
                <th className="py-2.5 px-3 font-bold text-right">Protein (g)</th>
                <th className="py-2.5 px-3 font-bold text-right">Carbs (g)</th>
                <th className="py-2.5 px-3 font-bold text-right">Healthy Fats (g)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A1633]/8 font-mono tabular-nums">
              {res.macros.map((m) => (
                <tr key={m.planName} className="hover:bg-[#FAF8F3]/70">
                  <td className="py-2.5 px-3 font-sans font-bold text-[#0A1633]">{m.planName}</td>
                  <td className="py-2.5 px-3 font-sans text-[#7C3AED] font-semibold">{m.splitLabel}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-[#0A1633]">{m.proteinG}g</td>
                  <td className="py-2.5 px-3 text-right text-[#0A1633]/85">{m.carbsG}g</td>
                  <td className="py-2.5 px-3 text-right text-[#0A1633]/85">{m.fatG}g</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
