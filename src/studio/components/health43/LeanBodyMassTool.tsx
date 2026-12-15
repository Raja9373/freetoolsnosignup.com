import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Dumbbell, Info } from 'lucide-react';
import {
  HEALTH43_DISCLAIMER,
  cleanNum,
  copyTextToClipboard,
  downloadTextFile,
} from './health43Export';

type Gender = 'male' | 'female';

export const LeanBodyMassTool: React.FC = () => {
  const [gender, setGender] = useState<Gender>('male');
  const [weightKg, setWeightKg] = useState<string>('75');
  const [heightCm, setHeightCm] = useState<string>('175');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const w = parseFloat(weightKg);
    const h = parseFloat(heightCm);
    if (!Number.isFinite(w) || w < 20 || w > 300) {
      return { error: 'Enter a valid body weight between 20 and 300 kg.' };
    }
    if (!Number.isFinite(h) || h < 100 || h > 250) {
      return { error: 'Enter a valid height between 100 and 250 cm.' };
    }

    // Boer (1984) formula
    const rawLbm =
      gender === 'male'
        ? 0.407 * w + 0.267 * h - 19.2
        : 0.252 * w + 0.473 * h - 48.3;

    if (rawLbm <= 0) {
      return { error: 'Height and weight combination is below the valid range for the Boer equation.' };
    }

    const leanMassKg = Math.min(rawLbm, w);
    const fatMassKg = Math.max(0, w - leanMassKg);
    const leanPct = (leanMassKg / w) * 100;
    const fatPct = (fatMassKg / w) * 100;
    const formulaText =
      gender === 'male'
        ? `0.407 × ${cleanNum(w, 1)} + 0.267 × ${cleanNum(h, 1)} − 19.2 = ${leanMassKg.toFixed(2)} kg`
        : `0.252 × ${cleanNum(w, 1)} + 0.473 × ${cleanNum(h, 1)} − 48.3 = ${leanMassKg.toFixed(2)} kg`;

    return {
      error: null,
      w,
      h,
      leanMassKg,
      fatMassKg,
      leanPct,
      fatPct,
      leanLb: leanMassKg * 2.20462,
      fatLb: fatMassKg * 2.20462,
      formulaText,
    };
  }, [gender, weightKg, heightCm]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Lean Body Mass Report (Boer Formula)',
      '====================================',
      `Gender: ${gender === 'male' ? 'Male' : 'Female'}`,
      `Weight: ${cleanNum(calc.w, 1)} kg | Height: ${cleanNum(calc.h, 1)} cm`,
      `Lean Body Mass: ${calc.leanMassKg.toFixed(2)} kg (${calc.leanLb.toFixed(1)} lb) — ${calc.leanPct.toFixed(1)}%`,
      `Estimated Fat Mass: ${calc.fatMassKg.toFixed(2)} kg (${calc.fatLb.toFixed(1)} lb) — ${calc.fatPct.toFixed(1)}%`,
      `Boer Formula: ${calc.formulaText}`,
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
    downloadTextFile('lean-body-mass-boer.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-emerald-600" />
            Lean Body Mass Calculator (Boer Formula)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Estimate lean body mass (muscle, bone, organs, water) and estimated fat mass using the validated Boer (1984) formula.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">Gender</span>
            <div className="grid grid-cols-2 gap-2">
              {(['male', 'female'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setGender(g);
                    setCopied(false);
                  }}
                  className={`rounded-xl py-2.5 text-sm font-bold border transition-colors ${
                    gender === g
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {g === 'male' ? 'Male' : 'Female'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="lbm-weight" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Weight (kg)
            </label>
            <input
              id="lbm-weight"
              type="number"
              step="0.1"
              value={weightKg}
              onChange={(e) => {
                setWeightKg(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="lbm-height" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Height (cm)
            </label>
            <input
              id="lbm-height"
              type="number"
              step="0.1"
              value={heightCm}
              onChange={(e) => {
                setHeightCm(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5">
                <p className="text-xs font-bold uppercase text-emerald-700">Lean Body Mass (Boer)</p>
                <p className="text-3xl sm:text-4xl font-extrabold text-emerald-950" data-testid="lbm-value">
                  {calc.leanMassKg.toFixed(2)} kg
                </p>
                <p className="text-xs text-emerald-800 mt-1">
                  {calc.leanPct.toFixed(1)}% of total weight ({calc.leanLb.toFixed(1)} lb)
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-xs font-bold uppercase text-slate-600">Estimated Fat Mass</p>
                <p className="text-3xl sm:text-4xl font-extrabold text-slate-900" data-testid="fat-mass-value">
                  {calc.fatMassKg.toFixed(2)} kg
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  {calc.fatPct.toFixed(1)}% of total weight ({calc.fatLb.toFixed(1)} lb)
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Lean Share: {calc.leanPct.toFixed(1)}%</span>
                <span>Fat Share: {calc.fatPct.toFixed(1)}%</span>
              </div>
              <progress
                value={Math.round(calc.leanPct)}
                max={100}
                className="w-full h-3 rounded-lg overflow-hidden accent-emerald-600"
              />
              <p className="font-mono text-xs text-slate-600 pt-1">Formula: {calc.formulaText}</p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Result' : 'Copy Result'}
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
