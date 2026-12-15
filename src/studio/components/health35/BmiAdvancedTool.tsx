import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, AlertCircle, Check, Copy, Download } from 'lucide-react';
import {
  HEALTH_GENERAL_DISCLAIMER,
  copyTextToClipboard,
  downloadTextFile,
} from './health35Export';

type HeightUnit = 'cm' | 'ft';
type WeightUnit = 'kg' | 'lb';

interface BmiCategoryInfo {
  label: 'Underweight' | 'Normal' | 'Overweight' | 'Obese';
  color: string;
  badgeClass: string;
  rangeText: string;
}

function classifyBmi(bmi: number): BmiCategoryInfo {
  if (bmi < 18.5) {
    return {
      label: 'Underweight',
      color: '#2563EB',
      badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
      rangeText: '< 18.5 kg/m²',
    };
  }
  if (bmi < 25) {
    return {
      label: 'Normal',
      color: '#16A34A',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      rangeText: '18.5 – 24.9 kg/m²',
    };
  }
  if (bmi < 30) {
    return {
      label: 'Overweight',
      color: '#D97706',
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
      rangeText: '25.0 – 29.9 kg/m²',
    };
  }
  return {
    label: 'Obese',
    color: '#DC2626',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    rangeText: '≥ 30.0 kg/m²',
  };
}

export const BmiAdvancedTool: React.FC = () => {
  const [heightUnit, setHeightUnit] = useState<HeightUnit>('cm');
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg');
  const [heightCm, setHeightCm] = useState<number>(170);
  const [heightFeet, setHeightFeet] = useState<number>(5);
  const [heightInches, setHeightInches] = useState<number>(7);
  const [weightKg, setWeightKg] = useState<number>(70);
  const [weightLb, setWeightLb] = useState<number>(154.3);
  const [copied, setCopied] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleHeightUnitChange = (next: HeightUnit) => {
    if (next === heightUnit) return;
    if (next === 'ft') {
      const totalIn = Math.max(0, heightCm) / 2.54;
      const ft = Math.floor(totalIn / 12);
      const inch = Number((totalIn - ft * 12).toFixed(1));
      setHeightFeet(ft);
      setHeightInches(inch);
    } else {
      const cm = (Math.max(0, heightFeet) * 12 + Math.max(0, heightInches)) * 2.54;
      setHeightCm(Number(cm.toFixed(1)));
    }
    setHeightUnit(next);
  };

  const handleWeightUnitChange = (next: WeightUnit) => {
    if (next === weightUnit) return;
    if (next === 'lb') {
      setWeightLb(Number((Math.max(0, weightKg) * 2.2046226218).toFixed(1)));
    } else {
      setWeightKg(Number((Math.max(0, weightLb) / 2.2046226218).toFixed(1)));
    }
    setWeightUnit(next);
  };

  const result = useMemo(() => {
    const cmVal =
      heightUnit === 'cm'
        ? Math.max(0, Number.isFinite(heightCm) ? heightCm : 0)
        : (Math.max(0, Number.isFinite(heightFeet) ? heightFeet : 0) * 12 +
            Math.max(0, Number.isFinite(heightInches) ? heightInches : 0)) *
          2.54;
    const kgVal =
      weightUnit === 'kg'
        ? Math.max(0, Number.isFinite(weightKg) ? weightKg : 0)
        : Math.max(0, Number.isFinite(weightLb) ? weightLb : 0) * 0.45359237;

    const heightM = cmVal / 100;
    const valid = heightM > 0.3 && kgVal > 0;
    const bmi = valid ? kgVal / (heightM * heightM) : 0;
    const category = classifyBmi(bmi);

    const healthyMinKg = valid ? 18.5 * heightM * heightM : 0;
    const healthyMaxKg = valid ? 24.9 * heightM * heightM : 0;
    const healthyMinLb = healthyMinKg * 2.2046226218;
    const healthyMaxLb = healthyMaxKg * 2.2046226218;

    let deltaText = 'Within healthy reference range';
    if (valid && kgVal < healthyMinKg) {
      deltaText = `${(healthyMinKg - kgVal).toFixed(1)} kg below lower reference limit`;
    } else if (valid && kgVal > healthyMaxKg) {
      deltaText = `${(kgVal - healthyMaxKg).toFixed(1)} kg above upper reference limit`;
    }

    return {
      valid,
      cmVal,
      kgVal,
      heightM,
      bmi,
      category,
      healthyMinKg,
      healthyMaxKg,
      healthyMinLb,
      healthyMaxLb,
      deltaText,
    };
  }, [heightUnit, weightUnit, heightCm, heightFeet, heightInches, weightKg, weightLb]);

  useEffect(() => {
    setCopied(false);
  }, [result]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#FAF8F3';
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h - 42;
    const radius = 152;
    const lineWidth = 28;
    const minBmi = 12;
    const maxBmi = 40;

    const bmiToAngle = (val: number) => {
      const clamped = Math.min(maxBmi, Math.max(minBmi, val));
      const frac = (clamped - minBmi) / (maxBmi - minBmi);
      return Math.PI + frac * Math.PI;
    };

    const segments = [
      { from: 12, to: 18.5, color: '#2563EB' },
      { from: 18.5, to: 25, color: '#16A34A' },
      { from: 25, to: 30, color: '#D97706' },
      { from: 30, to: 40, color: '#DC2626' },
    ];

    segments.forEach((seg) => {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, bmiToAngle(seg.from), bmiToAngle(seg.to));
      ctx.strokeStyle = seg.color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'butt';
      ctx.stroke();
    });

    const ticks = [12, 18.5, 25, 30, 40];
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ticks.forEach((t) => {
      const ang = bmiToAngle(t);
      const tx = cx + Math.cos(ang) * (radius + 26);
      const ty = cy + Math.sin(ang) * (radius + 26) + 4;
      ctx.fillText(String(t), tx, ty);
    });

    if (result.valid) {
      const needleAngle = bmiToAngle(result.bmi);
      const nx = cx + Math.cos(needleAngle) * (radius - 16);
      const ny = cy + Math.sin(needleAngle) * (radius - 16);

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(nx, ny);
      ctx.strokeStyle = '#0A1633';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#0A1633';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#E5C158';
    ctx.fill();

    ctx.fillStyle = '#0A1633';
    ctx.font = '800 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(result.valid ? result.bmi.toFixed(2) : '--', cx, cy - 42);

    ctx.fillStyle = result.valid ? result.category.color : '#64748B';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(result.valid ? result.category.label : 'Enter height & weight', cx, cy - 18);
  }, [result]);

  const buildReport = () =>
    [
      'BMI ADVANCED REPORT',
      `Height: ${result.cmVal.toFixed(1)} cm (${result.heightM.toFixed(2)} m)`,
      `Weight: ${result.kgVal.toFixed(1)} kg (${(result.kgVal * 2.2046226218).toFixed(1)} lb)`,
      `BMI: ${result.valid ? `${result.bmi.toFixed(2)} kg/m²` : 'N/A'}`,
      `Category: ${result.valid ? result.category.label : 'N/A'} (${result.category.rangeText})`,
      `Healthy Weight Range (BMI 18.5–24.9): ${result.healthyMinKg.toFixed(1)} – ${result.healthyMaxKg.toFixed(1)} kg (${result.healthyMinLb.toFixed(1)} – ${result.healthyMaxLb.toFixed(1)} lb)`,
      `Status Note: ${result.deltaText}`,
      '',
      `Disclaimer: ${HEALTH_GENERAL_DISCLAIMER}`,
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('bmi-advanced-report.txt', buildReport());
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
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Advanced BMI Calculator &amp; Gauge</h2>
              <p className="text-xs text-slate-500">Formula: Weight (kg) ÷ Height (m)² • Metric &amp; Imperial conversion</p>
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

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Height</span>
              <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => handleHeightUnitChange('cm')}
                  className={`rounded-md px-2.5 py-1 ${heightUnit === 'cm' ? 'bg-[#0A1633] text-white' : 'text-slate-600'}`}
                >
                  cm
                </button>
                <button
                  type="button"
                  onClick={() => handleHeightUnitChange('ft')}
                  className={`rounded-md px-2.5 py-1 ${heightUnit === 'ft' ? 'bg-[#0A1633] text-white' : 'text-slate-600'}`}
                >
                  ft / in
                </button>
              </div>
            </div>

            {heightUnit === 'cm' ? (
              <div>
                <label htmlFor="bmi-height-cm" className="mb-1 block text-xs text-slate-600">Height (cm)</label>
                <input
                  id="bmi-height-cm"
                  type="number"
                  min={50}
                  max={260}
                  step="0.1"
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="bmi-height-ft" className="mb-1 block text-xs text-slate-600">Feet (ft)</label>
                  <input
                    id="bmi-height-ft"
                    type="number"
                    min={1}
                    max={8}
                    value={heightFeet}
                    onChange={(e) => setHeightFeet(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
                  />
                </div>
                <div>
                  <label htmlFor="bmi-height-in" className="mb-1 block text-xs text-slate-600">Inches (in)</label>
                  <input
                    id="bmi-height-in"
                    type="number"
                    min={0}
                    max={11.9}
                    step="0.1"
                    value={heightInches}
                    onChange={(e) => setHeightInches(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Weight</span>
              <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => handleWeightUnitChange('kg')}
                  className={`rounded-md px-2.5 py-1 ${weightUnit === 'kg' ? 'bg-[#0A1633] text-white' : 'text-slate-600'}`}
                >
                  kg
                </button>
                <button
                  type="button"
                  onClick={() => handleWeightUnitChange('lb')}
                  className={`rounded-md px-2.5 py-1 ${weightUnit === 'lb' ? 'bg-[#0A1633] text-white' : 'text-slate-600'}`}
                >
                  lb
                </button>
              </div>
            </div>

            {weightUnit === 'kg' ? (
              <div>
                <label htmlFor="bmi-weight-kg" className="mb-1 block text-xs text-slate-600">Weight (kg)</label>
                <input
                  id="bmi-weight-kg"
                  type="number"
                  min={10}
                  max={350}
                  step="0.1"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
                />
              </div>
            ) : (
              <div>
                <label htmlFor="bmi-weight-lb" className="mb-1 block text-xs text-slate-600">Weight (lb)</label>
                <input
                  id="bmi-weight-lb"
                  type="number"
                  min={22}
                  max={770}
                  step="0.1"
                  value={weightLb}
                  onChange={(e) => setWeightLb(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
                />
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Body Mass Index (BMI)</p>
            <p data-testid="bmi-value" className="mt-1 text-3xl font-extrabold text-[#E5C158]">
              {result.valid ? result.bmi.toFixed(2) : '--'}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">kg/m²</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">WHO Category</p>
            <div className="mt-1.5 flex items-center gap-2">
              <span
                data-testid="bmi-category"
                className={`inline-block rounded-lg border px-2.5 py-1 text-base font-extrabold ${result.category.badgeClass}`}
              >
                {result.valid ? result.category.label : '--'}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">{result.category.rangeText}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Healthy Weight Range</p>
            <p data-testid="bmi-healthy-range" className="mt-1 text-lg font-extrabold text-[#0A1633]">
              {result.valid
                ? `${result.healthyMinKg.toFixed(1)} – ${result.healthyMaxKg.toFixed(1)} kg`
                : '--'}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {result.valid
                ? `${result.healthyMinLb.toFixed(1)} – ${result.healthyMaxLb.toFixed(1)} lb • ${result.deltaText}`
                : 'Enter valid height'}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Live BMI Gauge (Canvas)</h3>
        <div className="flex justify-center">
          <canvas
            ref={canvasRef}
            width={560}
            height={240}
            className="w-full max-w-[560px] rounded-xl border border-slate-200"
          />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-2 text-center font-semibold text-blue-800">
            Underweight (&lt;18.5)
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-center font-semibold text-emerald-800">
            Normal (18.5–24.9)
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-center font-semibold text-amber-800">
            Overweight (25.0–29.9)
          </div>
          <div className="rounded-lg border border-red-200 bg-red-50 p-2 text-center font-semibold text-red-800">
            Obese (≥30.0)
          </div>
        </div>
      </div>
    </div>
  );
};
