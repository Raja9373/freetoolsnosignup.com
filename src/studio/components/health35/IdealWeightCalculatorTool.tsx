import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, Download, Scale } from 'lucide-react';
import {
  HEALTH_GENERAL_DISCLAIMER,
  copyTextToClipboard,
  downloadTextFile,
} from './health35Export';

type Gender = 'male' | 'female';
type HeightUnit = 'cm' | 'ft';

export const IdealWeightCalculatorTool: React.FC = () => {
  const [gender, setGender] = useState<Gender>('male');
  const [heightUnit, setHeightUnit] = useState<HeightUnit>('cm');
  const [heightCm, setHeightCm] = useState<number>(170);
  const [heightFeet, setHeightFeet] = useState<number>(5);
  const [heightInches, setHeightInches] = useState<number>(7);
  const [copied, setCopied] = useState<boolean>(false);

  const handleUnitChange = (next: HeightUnit) => {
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

  const calc = useMemo(() => {
    const cmVal =
      heightUnit === 'cm'
        ? Math.max(100, Math.min(250, Number.isFinite(heightCm) ? heightCm : 170))
        : Math.max(
            100,
            Math.min(
              250,
              (Math.max(0, Number.isFinite(heightFeet) ? heightFeet : 5) * 12 +
                Math.max(0, Number.isFinite(heightInches) ? heightInches : 7)) *
                2.54,
            ),
          );

    const totalInches = cmVal / 2.54;
    const inchesOver60 = totalInches - 60;
    const heightM = cmVal / 100;

    const rawDevineKg = (gender === 'male' ? 50 : 45.5) + 2.3 * inchesOver60;
    const idealKg = Math.max(25, rawDevineKg);
    const idealLb = idealKg * 2.2046226218;

    const rangeMinKg = idealKg * 0.9;
    const rangeMaxKg = idealKg * 1.1;
    const rangeMinLb = rangeMinKg * 2.2046226218;
    const rangeMaxLb = rangeMaxKg * 2.2046226218;

    const bmiAtIdeal = idealKg / (heightM * heightM);
    const whoMinKg = 18.5 * heightM * heightM;
    const whoMaxKg = 24.9 * heightM * heightM;

    return {
      cmVal,
      totalInches,
      inchesOver60,
      heightM,
      idealKg,
      idealLb,
      rangeMinKg,
      rangeMaxKg,
      rangeMinLb,
      rangeMaxLb,
      bmiAtIdeal,
      whoMinKg,
      whoMaxKg,
    };
  }, [gender, heightUnit, heightCm, heightFeet, heightInches]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const buildReport = () =>
    [
      'IDEAL BODY WEIGHT REPORT (Devine Formula)',
      `Gender: ${gender === 'male' ? 'Male' : 'Female'} | Height: ${calc.cmVal.toFixed(1)} cm (${calc.totalInches.toFixed(1)} in)`,
      `Devine Ideal Weight: ${calc.idealKg.toFixed(1)} kg (${calc.idealLb.toFixed(1)} lb)`,
      `Target Range (±10%): ${calc.rangeMinKg.toFixed(1)} – ${calc.rangeMaxKg.toFixed(1)} kg (${calc.rangeMinLb.toFixed(1)} – ${calc.rangeMaxLb.toFixed(1)} lb)`,
      `BMI at Ideal Weight: ${calc.bmiAtIdeal.toFixed(2)} kg/m²`,
      `WHO Healthy BMI Range (18.5–24.9): ${calc.whoMinKg.toFixed(1)} – ${calc.whoMaxKg.toFixed(1)} kg`,
      '',
      `Disclaimer: ${HEALTH_GENERAL_DISCLAIMER}`,
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('ideal-weight-report.txt', buildReport());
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
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Ideal Weight Calculator (Devine Formula)</h2>
              <p className="text-xs text-slate-500">Male: 50 + 2.3×(in−60) kg • Female: 45.5 + 2.3×(in−60) kg • ±10% range &amp; BMI</p>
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <label htmlFor="iw-gender" className="mb-1.5 block text-xs font-bold text-slate-700">Gender</label>
            <select
              id="iw-gender"
              value={gender}
              onChange={(e) => setGender(e.target.value as Gender)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0A1633]"
            >
              <option value="male">Male (50 kg base at 5 ft)</option>
              <option value="female">Female (45.5 kg base at 5 ft)</option>
            </select>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Height</span>
              <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => handleUnitChange('cm')}
                  className={`rounded-md px-2.5 py-1 ${heightUnit === 'cm' ? 'bg-[#0A1633] text-white' : 'text-slate-600'}`}
                >
                  cm
                </button>
                <button
                  type="button"
                  onClick={() => handleUnitChange('ft')}
                  className={`rounded-md px-2.5 py-1 ${heightUnit === 'ft' ? 'bg-[#0A1633] text-white' : 'text-slate-600'}`}
                >
                  ft / in
                </button>
              </div>
            </div>
            {heightUnit === 'cm' ? (
              <input
                id="iw-height-cm"
                type="number"
                min={100}
                max={250}
                step="0.1"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
              />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <input
                  aria-label="Feet"
                  type="number"
                  min={3}
                  max={8}
                  value={heightFeet}
                  onChange={(e) => setHeightFeet(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
                />
                <input
                  aria-label="Inches"
                  type="number"
                  min={0}
                  max={11.9}
                  step="0.1"
                  value={heightInches}
                  onChange={(e) => setHeightInches(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
                />
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Devine Ideal Weight</p>
            <p data-testid="iw-ideal-kg" className="mt-1 text-3xl font-extrabold text-[#E5C158]">
              {calc.idealKg.toFixed(1)} kg
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">{calc.idealLb.toFixed(1)} lb</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Healthy ±10% Range</p>
            <p data-testid="iw-range" className="mt-1 text-xl font-extrabold text-[#0A1633]">
              {calc.rangeMinKg.toFixed(1)} – {calc.rangeMaxKg.toFixed(1)} kg
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {calc.rangeMinLb.toFixed(1)} – {calc.rangeMaxLb.toFixed(1)} lb
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">BMI at Ideal Weight</p>
            <p data-testid="iw-bmi" className="mt-1 text-3xl font-extrabold text-[#16A34A]">
              {calc.bmiAtIdeal.toFixed(2)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              WHO 18.5–24.9: {calc.whoMinKg.toFixed(1)}–{calc.whoMaxKg.toFixed(1)} kg
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
