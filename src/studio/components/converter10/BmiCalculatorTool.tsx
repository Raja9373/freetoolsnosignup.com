import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { calculateBmiExact } from '../../engines/converter10Engine';

const WHO_RANGES = [
  { label: 'Underweight', range: 'Below 18.5', tone: 'text-sky-700' },
  { label: 'Normal Weight', range: '18.5 – 24.9', tone: 'text-emerald-700' },
  { label: 'Overweight', range: '25.0 – 29.9', tone: 'text-amber-700' },
  { label: 'Obese Class I', range: '30.0 – 34.9', tone: 'text-rose-700' },
  { label: 'Obese Class II', range: '35.0 – 39.9', tone: 'text-rose-800' },
  { label: 'Obese Class III', range: '40.0 and above', tone: 'text-red-900' },
];

export const BmiCalculatorTool: React.FC = () => {
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric');

  // Metric inputs
  const [heightCm, setHeightCm] = useState<string>('175');
  const [weightKg, setWeightKg] = useState<string>('70');

  // Imperial inputs
  const [heightFt, setHeightFt] = useState<string>('5');
  const [heightIn, setHeightIn] = useState<string>('9');
  const [weightLbs, setWeightLbs] = useState<string>('154.3');
  const [copied, setCopied] = useState(false);

  const switchSystem = (next: 'metric' | 'imperial') => {
    if (next === unitSystem) return;
    if (next === 'imperial') {
      const cm = Number(heightCm) || 175;
      const kg = Number(weightKg) || 70;
      const totalIn = cm / 2.54;
      const ft = Math.floor(totalIn / 12);
      const remIn = totalIn - ft * 12;
      setHeightFt(String(ft));
      setHeightIn(remIn.toFixed(1));
      setWeightLbs((kg / 0.45359237).toFixed(1));
    } else {
      const ft = Number(heightFt) || 5;
      const inches = Number(heightIn) || 9;
      const lbs = Number(weightLbs) || 154;
      setHeightCm(((ft * 12 + inches) * 2.54).toFixed(1));
      setWeightKg((lbs * 0.45359237).toFixed(1));
    }
    setUnitSystem(next);
  };

  const effectiveHeightCm =
    unitSystem === 'metric'
      ? Number(heightCm)
      : ((Number(heightFt) || 0) * 12 + (Number(heightIn) || 0)) * 2.54;

  const effectiveWeightKg =
    unitSystem === 'metric' ? Number(weightKg) : (Number(weightLbs) || 0) * 0.45359237;

  const result = useMemo(
    () => calculateBmiExact(effectiveWeightKg, effectiveHeightCm),
    [effectiveWeightKg, effectiveHeightCm],
  );

  const categoryColorClass =
    result?.tone === 'good'
      ? 'text-emerald-400'
      : result?.tone === 'warn'
        ? 'text-amber-300'
        : result?.tone === 'info'
          ? 'text-sky-300'
          : 'text-rose-400';

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(
      `BMI: ${result.bmi.toFixed(1)} kg/m² (${result.category}) — Healthy range: ${result.healthyMinKg.toFixed(1)}–${result.healthyMaxKg.toFixed(1)} kg`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-7 space-y-6">
      {/* Unit System Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="BMI measurement units"
          className="inline-flex p-1 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={unitSystem === 'metric'}
            onClick={() => switchSystem('metric')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              unitSystem === 'metric' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/75 hover:text-[#0A1633]'
            }`}
          >
            Metric (cm / kg)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={unitSystem === 'imperial'}
            onClick={() => switchSystem('imperial')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              unitSystem === 'imperial' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/75 hover:text-[#0A1633]'
            }`}
          >
            US Imperial (ft+in / lbs)
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          disabled={!result}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7C3AED] hover:text-[#6D28D9] cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy BMI'}</span>
        </button>
      </div>

      {/* Inputs */}
      {unitSystem === 'metric' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="bmi-height-cm" className="block text-xs font-semibold text-[#0A1633]/70">
              Height (cm)
            </label>
            <input
              id="bmi-height-cm"
              type="number"
              min="50"
              max="260"
              step="0.1"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-lg font-mono font-bold tabular-nums text-[#0A1633] focus:outline-none focus:border-[#7C3AED] focus:bg-white"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="bmi-weight-kg" className="block text-xs font-semibold text-[#0A1633]/70">
              Weight (kg)
            </label>
            <input
              id="bmi-weight-kg"
              type="number"
              min="10"
              max="350"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-lg font-mono font-bold tabular-nums text-[#0A1633] focus:outline-none focus:border-[#7C3AED] focus:bg-white"
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="bmi-height-ft" className="block text-xs font-semibold text-[#0A1633]/70">
              Height (Feet)
            </label>
            <input
              id="bmi-height-ft"
              type="number"
              min="1"
              max="8"
              value={heightFt}
              onChange={(e) => setHeightFt(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-lg font-mono font-bold tabular-nums text-[#0A1633] focus:outline-none focus:border-[#7C3AED] focus:bg-white"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="bmi-height-in" className="block text-xs font-semibold text-[#0A1633]/70">
              Height (Inches)
            </label>
            <input
              id="bmi-height-in"
              type="number"
              min="0"
              max="11.9"
              step="0.1"
              value={heightIn}
              onChange={(e) => setHeightIn(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-lg font-mono font-bold tabular-nums text-[#0A1633] focus:outline-none focus:border-[#7C3AED] focus:bg-white"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="bmi-weight-lbs" className="block text-xs font-semibold text-[#0A1633]/70">
              Weight (lbs)
            </label>
            <input
              id="bmi-weight-lbs"
              type="number"
              min="20"
              max="700"
              step="0.1"
              value={weightLbs}
              onChange={(e) => setWeightLbs(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-lg font-mono font-bold tabular-nums text-[#0A1633] focus:outline-none focus:border-[#7C3AED] focus:bg-white"
            />
          </div>
        </div>
      )}

      {/* Result Banner + Scale Bar */}
      {result && (
        <>
          <div className="rounded-xl bg-[#0A1633] text-white p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-white/65">Your Body Mass Index (WHO Formula)</div>
                <div className="mt-1 flex items-baseline gap-3">
                  <span
                    data-testid="bmi-result-value"
                    className="text-4xl font-mono font-bold tabular-nums text-white"
                  >
                    {result.bmi.toFixed(1)}
                  </span>
                  <span className="text-xs font-mono text-white/70">kg/m²</span>
                  <span className={`text-base font-bold ${categoryColorClass}`}>
                    {result.category}
                  </span>
                </div>
              </div>
              <div className="sm:text-right text-xs text-white/80 space-y-0.5">
                <div>
                  Healthy Weight:{' '}
                  <strong className="font-mono text-[#C9A227] tabular-nums">
                    {unitSystem === 'metric'
                      ? `${result.healthyMinKg.toFixed(1)} – ${result.healthyMaxKg.toFixed(1)} kg`
                      : `${result.healthyMinLbs.toFixed(1)} – ${result.healthyMaxLbs.toFixed(1)} lbs`}
                  </strong>
                </div>
                <div className="text-white/65 font-mono tabular-nums">
                  BMI Prime: {result.bmiPrime.toFixed(2)} · Ponderal Index: {result.ponderalIndex.toFixed(1)} kg/m³
                </div>
              </div>
            </div>

            {/* Horizontal BMI Gauge */}
            <div className="space-y-1.5">
              <div className="relative h-3 rounded-full overflow-hidden flex">
                <div className="bg-sky-400" style={{ width: '16.1%' }} />
                <div className="bg-emerald-500" style={{ width: '23.2%' }} />
                <div className="bg-amber-400" style={{ width: '17.9%' }} />
                <div className="bg-rose-500" style={{ width: '42.8%' }} />
                <div
                  className="absolute top-0 bottom-0 w-1 bg-white shadow"
                  style={{ left: `calc(${result.scalePercent}% - 2px)` }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-mono text-white/60 tabular-nums">
                <span>14</span>
                <span>18.5</span>
                <span>25</span>
                <span>30</span>
                <span>40+</span>
              </div>
            </div>
          </div>

          {/* WHO Reference Table */}
          <div className="overflow-x-auto rounded-xl border border-[#0A1633]/10">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF8F3] text-xs font-semibold text-[#0A1633]/65 border-b border-[#0A1633]/10">
                <tr>
                  <th className="px-4 py-2.5">WHO Category</th>
                  <th className="px-4 py-2.5 text-right">BMI Range (kg/m²)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0A1633]/8">
                {WHO_RANGES.map((row) => (
                  <tr
                    key={row.label}
                    className={row.label === result.category ? 'bg-[#7C3AED]/8 font-bold' : ''}
                  >
                    <td className={`px-4 py-2.5 ${row.tone}`}>{row.label}</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#0A1633]">
                      {row.range}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};
