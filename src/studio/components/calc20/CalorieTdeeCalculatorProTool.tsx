import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  calculateCalorieTdee,
  downloadCsvReport,
  downloadPdfCalcReport,
  drawBarComparisonCanvas,
} from '../../engines/calcBatch20Engine';

const ACTIVITY_LEVELS = [
  { label: 'Sedentary (Desk job, little exercise)', factor: 1.2 },
  { label: 'Lightly Active (1–3 days/wk)', factor: 1.375 },
  { label: 'Moderately Active (3–5 days/wk)', factor: 1.55 },
  { label: 'Very Active (6–7 days/wk)', factor: 1.725 },
  { label: 'Extra Active (Physical job / 2× training)', factor: 1.9 },
];

export const CalorieTdeeCalculatorProTool: React.FC = () => {
  const [age, setAge] = useState(28);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(72);
  const [activityFactor, setActivityFactor] = useState(1.55);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const calc = useMemo(
    () => calculateCalorieTdee({ age, gender, heightCm, weightKg, activityFactor }),
    [age, gender, heightCm, weightKg, activityFactor],
  );

  useEffect(() => {
    setCopied(false);
    if (!canvasRef.current) return;
    drawBarComparisonCanvas(
      canvasRef.current,
      [
        { label: 'Weight Loss', value: calc.weightLoss, valueLabel: `${Math.round(calc.weightLoss)}`, color: '#16A34A' },
        { label: 'Maintain', value: calc.tdee, valueLabel: `${Math.round(calc.tdee)}`, color: '#0A1633' },
        { label: 'Lean Gain', value: calc.weightGain, valueLabel: `${Math.round(calc.weightGain)}`, color: '#7C3AED' },
      ],
      'Daily Calorie Targets (kcal/day)',
    );
  }, [calc.weightLoss, calc.tdee, calc.weightGain]);

  const goalRows: Array<[string, number, string]> = [
    ['Basal Metabolic Rate (BMR)', Math.round(calc.bmr), 'Calories burned at complete rest'],
    ['Fast Weight Loss (-0.75 kg/wk)', Math.round(calc.fastLoss), '-750 kcal/day deficit (safe minimum applied)'],
    ['Steady Weight Loss (-0.5 kg/wk)', Math.round(calc.weightLoss), '-500 kcal/day deficit'],
    ['Mild Weight Loss (-0.25 kg/wk)', Math.round(calc.mildLoss), '-250 kcal/day deficit'],
    ['Maintenance (TDEE)', Math.round(calc.tdee), 'Maintain current body weight'],
    ['Mild Weight Gain (+0.25 kg/wk)', Math.round(calc.mildGain), '+250 kcal/day surplus'],
    ['Lean Muscle Bulk (+0.5 kg/wk)', Math.round(calc.weightGain), '+500 kcal/day surplus'],
  ];

  const handleCopy = async () => {
    const txt = [
      `Profile: ${age}y ${gender}, ${heightCm} cm, ${weightKg} kg (Activity ×${activityFactor})`,
      `BMR (Mifflin-St Jeor): ${Math.round(calc.bmr)} kcal/day`,
      `Maintenance TDEE: ${Math.round(calc.tdee)} kcal/day`,
      `Weight Loss Target (-500 kcal): ${Math.round(calc.weightLoss)} kcal/day`,
      `Weight Gain Target (+500 kcal): ${Math.round(calc.weightGain)} kcal/day`,
      `Balanced Macros: ${calc.proteinGrams}g Protein / ${calc.carbsGrams}g Carbs / ${calc.fatGrams}g Fat`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleCsv = () => {
    downloadCsvReport(
      `calorie-tdee-plan-${weightKg}kg.csv`,
      ['Goal', 'Daily Calories (kcal)', 'Description'],
      goalRows.map(([g, k, d]) => [g, k, d]),
    );
  };

  const handlePdf = async () => {
    await downloadPdfCalcReport({
      filename: `calorie-bmr-tdee-report.pdf`,
      title: 'BMR, TDEE & Daily Calorie Targets Report',
      subtitle: `${age} yrs ${gender} | ${heightCm} cm | ${weightKg} kg | Activity x${activityFactor}`,
      summaryRows: [
        ['Basal Metabolic Rate (BMR)', `${Math.round(calc.bmr)} kcal/day`],
        ['Maintenance Calories (TDEE)', `${Math.round(calc.tdee)} kcal/day`],
        ['Steady Weight Loss Target', `${Math.round(calc.weightLoss)} kcal/day`],
        ['Lean Bulk Gain Target', `${Math.round(calc.weightGain)} kcal/day`],
        ['Balanced Macro Targets (30/40/30)', `${calc.proteinGrams}g P / ${calc.carbsGrams}g C / ${calc.fatGrams}g F`],
      ],
      formulaLines: [
        gender === 'male'
          ? `Mifflin-St Jeor (Male): BMR = (10 x ${weightKg}) + (6.25 x ${heightCm}) - (5 x ${age}) + 5 = ${calc.bmr.toFixed(1)} kcal`
          : `Mifflin-St Jeor (Female): BMR = (10 x ${weightKg}) + (6.25 x ${heightCm}) - (5 x ${age}) - 161 = ${calc.bmr.toFixed(1)} kcal`,
        `TDEE = BMR x Activity Factor (${activityFactor}) = ${calc.tdee.toFixed(1)} kcal/day`,
      ],
      tableHeaders: ['Goal', 'Daily kcal', 'Notes'],
      tableRows: goalRows.map(([g, k, d]) => [g, `${k} kcal`, d]),
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {(['male', 'female'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGender(g)}
                className={`py-2.5 rounded-xl text-xs font-bold border capitalize cursor-pointer ${
                  gender === g
                    ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Age (Yrs)</span>
              <input
                type="number"
                min={10}
                max={100}
                aria-label="Calorie Age"
                value={age}
                onChange={(e) => setAge(Math.max(10, Math.min(100, Number(e.target.value) || 25)))}
                className="mt-1 w-full h-10 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Height (cm)</span>
              <input
                type="number"
                min={100}
                max={240}
                aria-label="Calorie Height cm"
                value={heightCm}
                onChange={(e) => setHeightCm(Math.max(100, Math.min(240, Number(e.target.value) || 170)))}
                className="mt-1 w-full h-10 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Weight (kg)</span>
              <input
                type="number"
                min={25}
                max={250}
                step={0.5}
                aria-label="Calorie Weight kg"
                value={weightKg}
                onChange={(e) => setWeightKg(Math.max(25, Math.min(250, Number(e.target.value) || 70)))}
                className="mt-1 w-full h-10 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
          </div>

          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">Activity Level</span>
            <select
              aria-label="Activity Level"
              value={activityFactor}
              onChange={(e) => setActivityFactor(Number(e.target.value))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
            >
              {ACTIVITY_LEVELS.map((lvl) => (
                <option key={lvl.factor} value={lvl.factor}>
                  {lvl.label} (×{lvl.factor})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">BMR</p>
              <p data-testid="cal-bmr" className="mt-1 text-xl font-extrabold text-[#0A1633] tabular-nums">
                {Math.round(calc.bmr)} kcal
              </p>
            </div>
            <div className="rounded-xl bg-[#0A1633] text-white p-4">
              <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Daily TDEE</p>
              <p data-testid="cal-tdee" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {Math.round(calc.tdee)} kcal
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Weight Loss</p>
              <p data-testid="cal-loss" className="mt-1 text-xl font-extrabold text-[#16A34A] tabular-nums">
                {Math.round(calc.weightLoss)} kcal
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center">
            <canvas ref={canvasRef} aria-label="Calorie Targets Bar Chart" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Mifflin-St Jeor BMR &amp; TDEE Formula</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          {gender === 'male'
            ? 'BMR (Male) = 10 × Weight(kg) + 6.25 × Height(cm) − 5 × Age + 5'
            : 'BMR (Female) = 10 × Weight(kg) + 6.25 × Height(cm) − 5 × Age − 161'}
          {' • TDEE = BMR × Activity Factor'}
        </p>
        <p className="text-[#0A1633]/80">
          BMR = <strong>{calc.bmr.toFixed(1)} kcal</strong> × {activityFactor} = <strong>{Math.round(calc.tdee)} kcal/day</strong> • Balanced Macros (30P/40C/30F): {calc.proteinGrams}g Protein, {calc.carbsGrams}g Carbs, {calc.fatGrams}g Fat.
        </p>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 bg-white hover:bg-gray-50 text-[#0A1633] text-xs font-bold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Result Copied' : 'Copy Result'}</span>
        </button>
        <button
          type="button"
          onClick={handleCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Download Calorie Plan CSV</span>
        </button>
        <button
          type="button"
          onClick={() => void handlePdf()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
        >
          <FileText className="w-4 h-4" />
          <span>Download PDF Report</span>
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
        <table className="w-full text-xs border-collapse tabular-nums">
          <thead className="bg-[#0A1633] text-[#E5C158]">
            <tr>
              <th className="px-3 py-2 text-left">Target Goal</th>
              <th className="px-3 py-2 text-right">Daily Calories</th>
              <th className="px-3 py-2 text-left">Pace / Notes</th>
            </tr>
          </thead>
          <tbody>
            {goalRows.map(([goal, kcal, desc]) => (
              <tr key={goal} className="odd:bg-white even:bg-[#FAF8F3] border-t border-[#0A1633]/10">
                <td className="px-3 py-1.5 font-semibold text-[#0A1633]">{goal}</td>
                <td className="px-3 py-1.5 text-right font-bold text-[#7C3AED]">{kcal.toLocaleString()} kcal</td>
                <td className="px-3 py-1.5 text-[#0A1633]/75">{desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
