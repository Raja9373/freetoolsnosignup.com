import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Info, Ruler } from 'lucide-react';
import {
  HEALTH43_DISCLAIMER,
  cleanNum,
  copyTextToClipboard,
  downloadTextFile,
} from './health43Export';

type Gender = 'male' | 'female';

interface WhrRiskRow {
  category: string;
  menRange: string;
  womenRange: string;
  key: 'low' | 'moderate' | 'high';
}

const WHR_RISK_TABLE: WhrRiskRow[] = [
  { category: 'Low Risk', menRange: '≤ 0.85', womenRange: '≤ 0.80', key: 'low' },
  { category: 'Moderate Risk', menRange: '0.86 – 0.90', womenRange: '0.81 – 0.85', key: 'moderate' },
  { category: 'High Risk', menRange: '> 0.90', womenRange: '> 0.85', key: 'high' },
];

export const WaistToHipRatioTool: React.FC = () => {
  const [gender, setGender] = useState<Gender>('male');
  const [waistCm, setWaistCm] = useState<string>('86');
  const [hipCm, setHipCm] = useState<string>('100');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const waist = parseFloat(waistCm);
    const hip = parseFloat(hipCm);
    if (!Number.isFinite(waist) || !Number.isFinite(hip) || waist <= 0 || hip <= 0) {
      return { error: 'Enter positive measurements in centimeters for both waist and hip.' };
    }
    if (waist > 300 || hip > 300) {
      return { error: 'Measurements must be 300 cm or less.' };
    }

    const ratio = waist / hip;
    let riskKey: 'low' | 'moderate' | 'high';
    let riskLabel: string;
    let badgeClass: string;

    if (gender === 'male') {
      if (ratio > 0.9) {
        riskKey = 'high';
        riskLabel = 'High Risk (Men > 0.90)';
        badgeClass = 'bg-rose-100 text-rose-800 border-rose-200';
      } else if (ratio > 0.85) {
        riskKey = 'moderate';
        riskLabel = 'Moderate Risk (Men 0.86 – 0.90)';
        badgeClass = 'bg-amber-100 text-amber-800 border-amber-200';
      } else {
        riskKey = 'low';
        riskLabel = 'Low Risk (Men ≤ 0.85)';
        badgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-200';
      }
    } else {
      if (ratio > 0.85) {
        riskKey = 'high';
        riskLabel = 'High Risk (Women > 0.85)';
        badgeClass = 'bg-rose-100 text-rose-800 border-rose-200';
      } else if (ratio > 0.8) {
        riskKey = 'moderate';
        riskLabel = 'Moderate Risk (Women 0.81 – 0.85)';
        badgeClass = 'bg-amber-100 text-amber-800 border-amber-200';
      } else {
        riskKey = 'low';
        riskLabel = 'Low Risk (Women ≤ 0.80)';
        badgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-200';
      }
    }

    const threshold = gender === 'male' ? 0.9 : 0.85;
    const targetWaistMax = threshold * hip;

    return {
      error: null,
      waist,
      hip,
      ratio,
      ratioStr: ratio.toFixed(2),
      riskKey,
      riskLabel,
      badgeClass,
      threshold,
      targetWaistMax,
      formula: `${cleanNum(waist, 1)} cm ÷ ${cleanNum(hip, 1)} cm = ${ratio.toFixed(4)}`,
    };
  }, [gender, waistCm, hipCm]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Waist-to-Hip Ratio (WHR) Report',
      '===============================',
      `Gender: ${gender === 'male' ? 'Men' : 'Women'}`,
      `Waist: ${cleanNum(calc.waist, 1)} cm`,
      `Hip: ${cleanNum(calc.hip, 1)} cm`,
      `WHR: ${calc.ratioStr}`,
      `Formula: ${calc.formula}`,
      `Category: ${calc.riskLabel}`,
      `Reference Waist Cutoff (WHR ${calc.threshold.toFixed(2)}): ${cleanNum(calc.targetWaistMax, 1)} cm`,
      '',
      'WHO Risk Category Table:',
      '- Low Risk: Men ≤ 0.85 | Women ≤ 0.80',
      '- Moderate Risk: Men 0.86–0.90 | Women 0.81–0.85',
      '- High Risk: Men > 0.90 | Women > 0.85',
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
    downloadTextFile('waist-to-hip-ratio.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Ruler className="w-5 h-5 text-emerald-600" />
            Waist-to-Hip Ratio (WHR) Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Measure abdominal fat distribution by dividing waist circumference by hip circumference (WHO reference thresholds).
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
                  {g === 'male' ? 'Men' : 'Women'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="whr-waist" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Waist (cm)
            </label>
            <input
              id="whr-waist"
              type="number"
              step="0.1"
              min="1"
              max="300"
              value={waistCm}
              onChange={(e) => {
                setWaistCm(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="whr-hip" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Hip (cm)
            </label>
            <input
              id="whr-hip"
              type="number"
              step="0.1"
              min="1"
              max="300"
              value={hipCm}
              onChange={(e) => {
                setHipCm(e.target.value);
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
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Calculated WHR</p>
                <p className="text-4xl font-extrabold text-emerald-950" data-testid="whr-value">
                  {calc.ratioStr}
                </p>
                <p className="text-xs font-mono text-emerald-800 mt-1">{calc.formula}</p>
              </div>
              <div className="space-y-1.5 sm:text-right">
                <span className={`inline-block rounded-lg border px-3 py-1.5 text-xs font-bold ${calc.badgeClass}`}>
                  {calc.riskLabel}
                </span>
                <p className="text-xs text-slate-600">
                  Cutoff waist at {calc.threshold.toFixed(2)} for {cleanNum(calc.hip, 1)} cm hip:{' '}
                  <strong className="text-slate-900">{cleanNum(calc.targetWaistMax, 1)} cm</strong>
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-2.5 font-bold">Risk Category</th>
                    <th className="px-4 py-2.5 font-bold">Men</th>
                    <th className="px-4 py-2.5 font-bold">Women</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {WHR_RISK_TABLE.map((row) => {
                    const active = row.key === calc.riskKey;
                    return (
                      <tr key={row.key} className={active ? 'bg-emerald-50 font-bold text-slate-900' : 'text-slate-700'}>
                        <td className="px-4 py-2.5">
                          {row.category} {active ? '(Your Result)' : ''}
                        </td>
                        <td className="px-4 py-2.5 font-mono">{row.menRange}</td>
                        <td className="px-4 py-2.5 font-mono">{row.womenRange}</td>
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
