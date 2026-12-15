import React, { useMemo, useState } from 'react';
import { Activity, Check, Copy, Download, Info } from 'lucide-react';
import {
  HEALTH43_DISCLAIMER,
  cleanNum,
  copyTextToClipboard,
  downloadTextFile,
} from './health43Export';

type Gender = 'male' | 'female';

interface BfCategoryRow {
  label: string;
  men: string;
  women: string;
  key: 'essential' | 'athlete' | 'fitness' | 'average' | 'obese';
}

const ACE_CATEGORIES: BfCategoryRow[] = [
  { label: 'Essential Fat', men: '2 – 5%', women: '10 – 13%', key: 'essential' },
  { label: 'Athletes', men: '6 – 13%', women: '14 – 20%', key: 'athlete' },
  { label: 'Fitness', men: '14 – 17%', women: '21 – 24%', key: 'fitness' },
  { label: 'Average', men: '18 – 24%', women: '25 – 31%', key: 'average' },
  { label: 'Obese Range', men: '25%+', women: '32%+', key: 'obese' },
];

export const BodyFatCalculatorTool: React.FC = () => {
  const [gender, setGender] = useState<Gender>('male');
  const [age, setAge] = useState<string>('30');
  const [heightCm, setHeightCm] = useState<string>('175');
  const [neckCm, setNeckCm] = useState<string>('38');
  const [waistCm, setWaistCm] = useState<string>('85');
  const [hipCm, setHipCm] = useState<string>('96');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const a = parseFloat(age);
    const h = parseFloat(heightCm);
    const n = parseFloat(neckCm);
    const w = parseFloat(waistCm);
    const hip = parseFloat(hipCm);

    if (!Number.isFinite(a) || a < 10 || a > 110) {
      return { error: 'Enter a valid age between 10 and 110 years.' };
    }
    if (!Number.isFinite(h) || h < 80 || h > 250) {
      return { error: 'Enter a valid height between 80 and 250 cm.' };
    }
    if (!Number.isFinite(n) || n < 20 || n > 80) {
      return { error: 'Enter a valid neck circumference between 20 and 80 cm.' };
    }
    if (!Number.isFinite(w) || w < 40 || w > 220) {
      return { error: 'Enter a valid waist circumference between 40 and 220 cm.' };
    }

    let bodyFatPct: number;
    let formulaText: string;

    if (gender === 'male') {
      if (w <= n) {
        return { error: 'For the US Navy male formula, waist circumference must be greater than neck circumference.' };
      }
      const density = 1.0324 - 0.19077 * Math.log10(w - n) + 0.15456 * Math.log10(h);
      bodyFatPct = 495 / density - 450;
      formulaText = `495 / (1.0324 − 0.19077 × log₁₀(${cleanNum(w, 1)} − ${cleanNum(n, 1)}) + 0.15456 × log₁₀(${cleanNum(h, 1)})) − 450`;
    } else {
      if (!Number.isFinite(hip) || hip < 50 || hip > 220) {
        return { error: 'Enter a valid hip circumference between 50 and 220 cm.' };
      }
      if (w + hip <= n) {
        return { error: 'Waist + Hip must be greater than neck circumference.' };
      }
      const density = 1.29579 - 0.35004 * Math.log10(w + hip - n) + 0.221 * Math.log10(h);
      bodyFatPct = 495 / density - 450;
      formulaText = `495 / (1.29579 − 0.35004 × log₁₀(${cleanNum(w, 1)} + ${cleanNum(hip, 1)} − ${cleanNum(n, 1)}) + 0.22100 × log₁₀(${cleanNum(h, 1)})) − 450`;
    }

    if (!Number.isFinite(bodyFatPct) || bodyFatPct < 1 || bodyFatPct > 75) {
      return { error: 'Measurements produced an out-of-range estimate (1%–75%). Please verify your cm values.' };
    }

    let catKey: BfCategoryRow['key'];
    let catLabel: string;
    let badgeClass: string;

    if (gender === 'male') {
      if (bodyFatPct < 6) {
        catKey = 'essential';
        catLabel = 'Essential Fat';
        badgeClass = 'bg-sky-100 text-sky-800 border-sky-200';
      } else if (bodyFatPct < 14) {
        catKey = 'athlete';
        catLabel = 'Athletes';
        badgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-200';
      } else if (bodyFatPct < 18) {
        catKey = 'fitness';
        catLabel = 'Fitness';
        badgeClass = 'bg-teal-100 text-teal-800 border-teal-200';
      } else if (bodyFatPct < 25) {
        catKey = 'average';
        catLabel = 'Average';
        badgeClass = 'bg-amber-100 text-amber-800 border-amber-200';
      } else {
        catKey = 'obese';
        catLabel = 'Obese Range';
        badgeClass = 'bg-rose-100 text-rose-800 border-rose-200';
      }
    } else {
      if (bodyFatPct < 14) {
        catKey = 'essential';
        catLabel = 'Essential Fat';
        badgeClass = 'bg-sky-100 text-sky-800 border-sky-200';
      } else if (bodyFatPct < 21) {
        catKey = 'athlete';
        catLabel = 'Athletes';
        badgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-200';
      } else if (bodyFatPct < 25) {
        catKey = 'fitness';
        catLabel = 'Fitness';
        badgeClass = 'bg-teal-100 text-teal-800 border-teal-200';
      } else if (bodyFatPct < 32) {
        catKey = 'average';
        catLabel = 'Average';
        badgeClass = 'bg-amber-100 text-amber-800 border-amber-200';
      } else {
        catKey = 'obese';
        catLabel = 'Obese Range';
        badgeClass = 'bg-rose-100 text-rose-800 border-rose-200';
      }
    }

    return {
      error: null,
      bodyFatPct,
      leanPct: 100 - bodyFatPct,
      catKey,
      catLabel,
      badgeClass,
      formulaText,
      age: a,
      h,
      n,
      w,
      hip,
    };
  }, [gender, age, heightCm, neckCm, waistCm, hipCm]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Body Fat Percentage Report (US Navy Formula)',
      '============================================',
      `Gender: ${gender === 'male' ? 'Male' : 'Female'} | Age: ${calc.age} yrs`,
      `Height: ${cleanNum(calc.h, 1)} cm | Neck: ${cleanNum(calc.n, 1)} cm | Waist: ${cleanNum(calc.w, 1)} cm${
        gender === 'female' ? ` | Hip: ${cleanNum(calc.hip, 1)} cm` : ''
      }`,
      `Estimated Body Fat: ${calc.bodyFatPct.toFixed(1)}%`,
      `Estimated Lean Mass %: ${calc.leanPct.toFixed(1)}%`,
      `ACE Reference Category: ${calc.catLabel}`,
      `Formula: ${calc.formulaText}`,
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
    downloadTextFile('body-fat-us-navy.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-600" />
            US Navy Body Fat Percentage Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Estimate body fat percentage using the standard US Navy circumference formula (metric cm) and ACE reference ranges.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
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
                  className={`rounded-xl py-2.5 text-xs font-bold border transition-colors ${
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
            <label htmlFor="bf-age" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Age (years)
            </label>
            <input
              id="bf-age"
              type="number"
              min="10"
              max="110"
              value={age}
              onChange={(e) => {
                setAge(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="bf-height" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Height (cm)
            </label>
            <input
              id="bf-height"
              type="number"
              step="0.1"
              value={heightCm}
              onChange={(e) => {
                setHeightCm(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="bf-neck" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Neck (cm)
            </label>
            <input
              id="bf-neck"
              type="number"
              step="0.1"
              value={neckCm}
              onChange={(e) => {
                setNeckCm(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="bf-waist" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Waist (cm)
            </label>
            <input
              id="bf-waist"
              type="number"
              step="0.1"
              value={waistCm}
              onChange={(e) => {
                setWaistCm(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {gender === 'female' && (
            <div>
              <label htmlFor="bf-hip" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Hip (cm)
              </label>
              <input
                id="bf-hip"
                type="number"
                step="0.1"
                value={hipCm}
                onChange={(e) => {
                  setHipCm(e.target.value);
                  setCopied(false);
                }}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          )}
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-bold uppercase text-emerald-700">Body Fat %</p>
                <p className="text-3xl font-extrabold text-emerald-950" data-testid="bf-pct">
                  {calc.bodyFatPct.toFixed(1)}%
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-600">Lean Mass %</p>
                <p className="text-3xl font-extrabold text-slate-900">{calc.leanPct.toFixed(1)}%</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col justify-center">
                <p className="text-xs font-bold uppercase text-slate-500 mb-1">ACE Category</p>
                <span className={`inline-block w-fit rounded-lg border px-3 py-1 text-xs font-bold ${calc.badgeClass}`}>
                  {calc.catLabel}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <p className="font-bold uppercase text-slate-600 mb-1">US Navy Formula Used</p>
              <p className="font-mono text-slate-800 break-all">{calc.formulaText}</p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-2.5 font-bold">Category</th>
                    <th className="px-4 py-2.5 font-bold">Men</th>
                    <th className="px-4 py-2.5 font-bold">Women</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {ACE_CATEGORIES.map((row) => {
                    const active = row.key === calc.catKey;
                    return (
                      <tr key={row.key} className={active ? 'bg-emerald-50 font-bold text-slate-900' : 'text-slate-700'}>
                        <td className="px-4 py-2.5">
                          {row.label} {active ? '(Your Estimate)' : ''}
                        </td>
                        <td className="px-4 py-2.5 font-mono">{row.men}</td>
                        <td className="px-4 py-2.5 font-mono">{row.women}</td>
                      </tr>
                    );
                  })}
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
