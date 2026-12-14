import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  calculateBmiDetail,
  downloadCsvReport,
  downloadPdfCalcReport,
  drawBmiGaugeCanvas,
} from '../../engines/calcBatch19Engine';

export const BmiCalculatorProTool: React.FC = () => {
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(70);
  const [feet, setFeet] = useState(5);
  const [inches, setInches] = useState(9);
  const [pounds, setPounds] = useState(154);
  const [copied, setCopied] = useState(false);
  const gaugeCanvasRef = useRef<HTMLCanvasElement>(null);

  const normalizedCm = unit === 'metric' ? heightCm : (feet * 12 + inches) * 2.54;
  const normalizedKg = unit === 'metric' ? weightKg : pounds * 0.45359237;

  const calc = useMemo(
    () => calculateBmiDetail(normalizedCm, normalizedKg),
    [normalizedCm, normalizedKg],
  );

  useEffect(() => {
    setCopied(false);
    if (!gaugeCanvasRef.current) return;
    drawBmiGaugeCanvas(gaugeCanvasRef.current, calc.bmi);
  }, [calc.bmi]);

  const handleCopy = async () => {
    const txt = [
      `Height: ${normalizedCm.toFixed(1)} cm (${calc.heightMeters.toFixed(2)} m)`,
      `Weight: ${normalizedKg.toFixed(1)} kg`,
      `BMI: ${calc.bmi.toFixed(2)} kg/m²`,
      `Category: ${calc.category}`,
      `Healthy Weight Range: ${calc.healthyMinKg.toFixed(1)} kg – ${calc.healthyMaxKg.toFixed(1)} kg`,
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
      `bmi-report-${calc.bmi.toFixed(1)}.csv`,
      ['Metric', 'Value'],
      [
        ['Height (cm)', normalizedCm.toFixed(1)],
        ['Height (m)', calc.heightMeters.toFixed(3)],
        ['Weight (kg)', normalizedKg.toFixed(1)],
        ['BMI (kg/m^2)', calc.bmi.toFixed(2)],
        ['WHO Category', calc.category],
        ['Healthy Min Weight (kg)', calc.healthyMinKg.toFixed(1)],
        ['Healthy Max Weight (kg)', calc.healthyMaxKg.toFixed(1)],
      ],
    );
  };

  const handlePdf = async () => {
    await downloadPdfCalcReport({
      filename: `bmi-health-report.pdf`,
      title: 'BMI Calculator & Healthy Weight Range Report',
      subtitle: `WHO Adult Body Mass Index Assessment`,
      summaryRows: [
        ['Height', `${normalizedCm.toFixed(1)} cm (${calc.heightMeters.toFixed(2)} m)`],
        ['Weight', `${normalizedKg.toFixed(1)} kg`],
        ['Calculated BMI', `${calc.bmi.toFixed(2)} kg/m^2`],
        ['Category', calc.category],
        ['Healthy Range (BMI 18.5-24.9)', `${calc.healthyMinKg.toFixed(1)} kg to ${calc.healthyMaxKg.toFixed(1)} kg`],
      ],
      formulaLines: [
        'Formula: BMI = Weight (kg) / [Height (m)]^2',
        `Step 1: Height in meters = ${normalizedCm.toFixed(1)} / 100 = ${calc.heightMeters.toFixed(3)} m`,
        `Step 2: BMI = ${normalizedKg.toFixed(1)} / (${calc.heightMeters.toFixed(3)})^2 = ${calc.bmi.toFixed(2)}`,
      ],
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-5">
          <div className="flex gap-2">
            {(
              [
                { id: 'metric', label: 'Metric (cm / kg)' },
                { id: 'imperial', label: 'Imperial (ft, in / lb)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setUnit(opt.id)}
                className={`flex-1 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                  unit === opt.id
                    ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {unit === 'metric' ? (
            <>
              <label className="block text-sm">
                <div className="flex justify-between font-semibold text-[#0A1633]">
                  <span>Height (cm)</span>
                  <span className="tabular-nums text-[#7C3AED]">{heightCm} cm</span>
                </div>
                <input
                  type="number"
                  min={80}
                  max={250}
                  aria-label="Height in cm"
                  value={heightCm}
                  onChange={(e) => setHeightCm(Math.max(80, Math.min(250, Number(e.target.value) || 80)))}
                  className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                />
                <input
                  type="range"
                  min={120}
                  max={220}
                  value={Math.max(120, Math.min(220, heightCm))}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="mt-2 w-full accent-[#7C3AED]"
                />
              </label>

              <label className="block text-sm">
                <div className="flex justify-between font-semibold text-[#0A1633]">
                  <span>Weight (kg)</span>
                  <span className="tabular-nums text-[#7C3AED]">{weightKg} kg</span>
                </div>
                <input
                  type="number"
                  min={20}
                  max={250}
                  step={0.5}
                  aria-label="Weight in kg"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Math.max(20, Math.min(250, Number(e.target.value) || 20)))}
                  className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                />
                <input
                  type="range"
                  min={30}
                  max={180}
                  step={0.5}
                  value={Math.max(30, Math.min(180, weightKg))}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="mt-2 w-full accent-[#7C3AED]"
                />
              </label>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-sm">
                  <span className="font-semibold text-[#0A1633]">Feet</span>
                  <input
                    type="number"
                    min={3}
                    max={8}
                    value={feet}
                    onChange={(e) => setFeet(Math.max(3, Math.min(8, Number(e.target.value) || 3)))}
                    className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                  />
                </label>
                <label className="block text-sm">
                  <span className="font-semibold text-[#0A1633]">Inches</span>
                  <input
                    type="number"
                    min={0}
                    max={11}
                    value={inches}
                    onChange={(e) => setInches(Math.max(0, Math.min(11, Number(e.target.value) || 0)))}
                    className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                  />
                </label>
              </div>
              <label className="block text-sm">
                <span className="font-semibold text-[#0A1633]">Weight (lbs)</span>
                <input
                  type="number"
                  min={50}
                  max={500}
                  value={pounds}
                  onChange={(e) => setPounds(Math.max(50, Math.min(500, Number(e.target.value) || 50)))}
                  className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                />
              </label>
            </>
          )}
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-4">
              <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">BMI Value</p>
              <p data-testid="bmi-value" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
                {calc.bmi.toFixed(1)}
              </p>
              <p data-testid="bmi-category" className="text-xs font-bold mt-0.5" style={{ color: calc.categoryColor }}>
                {calc.category}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Healthy Range</p>
              <p className="mt-1 text-lg font-extrabold text-[#16A34A] tabular-nums">
                {calc.healthyMinKg.toFixed(1)} – {calc.healthyMaxKg.toFixed(1)} kg
              </p>
              <p className="text-[11px] text-[#0A1633]/60">For BMI 18.5 to 24.9</p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center">
            <p className="text-xs font-bold text-[#0A1633] self-start mb-1">BMI Category Gauge</p>
            <canvas ref={gaugeCanvasRef} aria-label="BMI Semicircular Gauge Chart" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Formula &amp; Step-by-Step Breakdown</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          BMI = Weight (kg) ÷ [Height (m)]²
        </p>
        <ul className="list-disc pl-5 space-y-1 text-[#0A1633]/80">
          <li>Height in meters: {normalizedCm.toFixed(1)} cm ÷ 100 = {calc.heightMeters.toFixed(3)} m</li>
          <li>BMI = {normalizedKg.toFixed(1)} ÷ ({calc.heightMeters.toFixed(3)})² = <strong>{calc.bmi.toFixed(2)} kg/m²</strong> ({calc.category})</li>
          <li>WHO Categories: Underweight (&lt;18.5) • Normal (18.5–24.9) • Overweight (25.0–29.9) • Obese (≥30.0)</li>
        </ul>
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
          <span>Download CSV</span>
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
    </div>
  );
};
