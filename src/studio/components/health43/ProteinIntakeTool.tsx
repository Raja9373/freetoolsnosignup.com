import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Info, Utensils } from 'lucide-react';
import {
  HEALTH43_DISCLAIMER,
  cleanNum,
  copyTextToClipboard,
  downloadTextFile,
} from './health43Export';

type ActivityTier = 'sedentary' | 'active' | 'athlete';

const ACTIVITY_TIERS: Record<
  ActivityTier,
  { label: string; desc: string; minPerKg: number; maxPerKg: number }
> = {
  sedentary: {
    label: 'Sedentary',
    desc: 'Desk job, light daily walking (0.8–1.0 g/kg)',
    minPerKg: 0.8,
    maxPerKg: 1.0,
  },
  active: {
    label: 'Active',
    desc: 'Regular workouts 3–5×/week (1.2–1.6 g/kg)',
    minPerKg: 1.2,
    maxPerKg: 1.6,
  },
  athlete: {
    label: 'Athlete',
    desc: 'Intense strength or endurance training (1.6–2.2 g/kg)',
    minPerKg: 1.6,
    maxPerKg: 2.2,
  },
};

const FOOD_SOURCES = [
  { name: 'Boiled Eggs (1 large)', proteinG: 6, serving: '1 egg' },
  { name: 'Grilled Chicken Breast (100 g)', proteinG: 31, serving: '100 g cooked' },
  { name: 'Paneer / Firm Tofu (100 g)', proteinG: 18, serving: '100 g' },
  { name: 'Greek Yogurt (150 g cup)', proteinG: 15, serving: '150 g' },
  { name: 'Cooked Lentils / Dal (1 cup, 200 g)', proteinG: 18, serving: '1 cup' },
  { name: 'Fish Fillet (100 g cooked)', proteinG: 24, serving: '100 g' },
  { name: 'Whey / Plant Protein (1 scoop)', proteinG: 24, serving: '1 scoop (~30 g)' },
];

export const ProteinIntakeTool: React.FC = () => {
  const [weightKg, setWeightKg] = useState<string>('70');
  const [activity, setActivity] = useState<ActivityTier>('active');
  const [meals, setMeals] = useState<3 | 4 | 5>(4);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const w = parseFloat(weightKg);
    if (!Number.isFinite(w) || w < 20 || w > 250) {
      return { error: 'Enter a valid body weight between 20 and 250 kg.' };
    }
    const tier = ACTIVITY_TIERS[activity];
    const minG = w * tier.minPerKg;
    const maxG = w * tier.maxPerKg;
    const midG = (minG + maxG) / 2;

    const mealSplits = ([3, 4, 5] as const).map((count) => ({
      count,
      minPerMeal: minG / count,
      maxPerMeal: maxG / count,
      midPerMeal: midG / count,
    }));

    return {
      error: null,
      w,
      tier,
      minG,
      maxG,
      midG,
      mealSplits,
      selectedSplit: mealSplits.find((m) => m.count === meals) || mealSplits[1],
    };
  }, [weightKg, activity, meals]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Daily Protein Intake Estimate',
      '=============================',
      `Weight: ${cleanNum(calc.w, 1)} kg`,
      `Activity Level: ${calc.tier.label} (${calc.tier.minPerKg}–${calc.tier.maxPerKg} g/kg)`,
      `Daily Protein Range: ${Math.round(calc.minG)} – ${Math.round(calc.maxG)} g/day (Midpoint: ${Math.round(calc.midG)} g/day)`,
      '',
      'Per-Meal Distribution:',
      ...calc.mealSplits.map(
        (m) => `- ${m.count} Meals/Day: ${Math.round(m.minPerMeal)} – ${Math.round(m.maxPerMeal)} g per meal`,
      ),
      '',
      'Protein Food Reference Examples:',
      ...FOOD_SOURCES.map(
        (f) => `- ${f.name}: ~${f.proteinG} g protein (${(calc.midG / f.proteinG).toFixed(1)}× servings = midpoint)`,
      ),
      '',
      `Disclaimer: ${HEALTH43_DISCLAIMER}`,
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('protein-intake-plan.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Utensils className="w-5 h-5 text-emerald-600" />
            Daily Protein Intake &amp; Meal Split Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Calculate evidence-based daily protein grams from body weight and activity tier, split across 3, 4, or 5 meals with food examples.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prot-weight" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Body Weight (kg)
            </label>
            <input
              id="prot-weight"
              type="number"
              step="0.5"
              min="20"
              max="250"
              value={weightKg}
              onChange={(e) => {
                setWeightKg(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">Highlight Meal Split</span>
            <div className="grid grid-cols-3 gap-2">
              {([3, 4, 5] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMeals(m);
                    setCopied(false);
                  }}
                  className={`rounded-xl py-2.5 text-xs font-bold border transition-colors ${
                    meals === m
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {m} Meals
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">Activity Level</span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(['sedentary', 'active', 'athlete'] as const).map((tierKey) => {
              const info = ACTIVITY_TIERS[tierKey];
              const active = activity === tierKey;
              return (
                <button
                  key={tierKey}
                  type="button"
                  onClick={() => {
                    setActivity(tierKey);
                    setCopied(false);
                  }}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <p className="text-sm font-bold">{info.label}</p>
                  <p className="text-xs opacity-80 mt-0.5">{info.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Daily Protein Target Range</p>
                <p className="text-3xl sm:text-4xl font-extrabold text-emerald-950" data-testid="protein-range">
                  {Math.round(calc.minG)} – {Math.round(calc.maxG)} g/day
                </p>
                <p className="text-xs text-emerald-800 mt-1">
                  Midpoint: <strong>{Math.round(calc.midG)} g/day</strong> ({calc.tier.minPerKg}–{calc.tier.maxPerKg} g × {cleanNum(calc.w, 1)} kg)
                </p>
              </div>
              <div className="rounded-xl bg-white border border-emerald-200 px-4 py-3 text-xs">
                <p className="font-bold text-slate-500 uppercase">Selected {meals}-Meal Split</p>
                <p className="text-lg font-extrabold text-emerald-700">
                  {Math.round(calc.selectedSplit.minPerMeal)} – {Math.round(calc.selectedSplit.maxPerMeal)} g / meal
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {calc.mealSplits.map((split) => (
                <div
                  key={split.count}
                  className={`rounded-xl border p-3.5 ${
                    split.count === meals
                      ? 'border-emerald-500 bg-emerald-50/50'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <p className="text-xs font-bold uppercase text-slate-600">{split.count} Meals / Day</p>
                  <p className="text-xl font-extrabold text-slate-900 mt-0.5">
                    {Math.round(split.minPerMeal)} – {Math.round(split.maxPerMeal)} g
                  </p>
                  <p className="text-xs text-slate-500">Avg ~{Math.round(split.midPerMeal)} g per meal</p>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-2.5 font-bold">Food Example</th>
                    <th className="px-4 py-2.5 font-bold">Serving</th>
                    <th className="px-4 py-2.5 font-bold">Protein</th>
                    <th className="px-4 py-2.5 font-bold">% of Midpoint ({Math.round(calc.midG)} g)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {FOOD_SOURCES.map((item) => (
                    <tr key={item.name} className="text-slate-700">
                      <td className="px-4 py-2 font-medium text-slate-900">{item.name}</td>
                      <td className="px-4 py-2">{item.serving}</td>
                      <td className="px-4 py-2 font-mono font-bold text-emerald-700">{item.proteinG} g</td>
                      <td className="px-4 py-2 font-mono">{((item.proteinG / calc.midG) * 100).toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Plan' : 'Copy Plan'}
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
