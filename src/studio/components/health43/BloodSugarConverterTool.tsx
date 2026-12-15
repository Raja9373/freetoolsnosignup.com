import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy, Download, Droplets, Info } from 'lucide-react';
import {
  HEALTH43_DISCLAIMER,
  cleanNum,
  copyTextToClipboard,
  downloadTextFile,
} from './health43Export';

type SugarUnit = 'mgdl' | 'mmoll';

const GLUCOSE_FACTOR = 18.0182;

const REFERENCE_RANGES = [
  { timing: 'Fasting (8+ hrs without food)', mgdl: '70 – 99 mg/dL', mmoll: '3.9 – 5.5 mmol/L' },
  { timing: '2 Hours After Meal (Postprandial)', mgdl: '< 140 mg/dL', mmoll: '< 7.8 mmol/L' },
  { timing: 'Impaired Fasting Reference', mgdl: '100 – 125 mg/dL', mmoll: '5.6 – 6.9 mmol/L' },
  { timing: 'Elevated Post-Meal Reference', mgdl: '140 – 199 mg/dL', mmoll: '7.8 – 11.0 mmol/L' },
];

export const BloodSugarConverterTool: React.FC = () => {
  const [value, setValue] = useState<string>('95');
  const [unit, setUnit] = useState<SugarUnit>('mgdl');
  const [copied, setCopied] = useState<boolean>(false);

  const toggleUnit = () => {
    const num = parseFloat(value);
    if (Number.isFinite(num) && num > 0) {
      if (unit === 'mgdl') {
        setValue((num / GLUCOSE_FACTOR).toFixed(2));
        setUnit('mmoll');
      } else {
        setValue((num * GLUCOSE_FACTOR).toFixed(1));
        setUnit('mgdl');
      }
    } else {
      setUnit((u) => (u === 'mgdl' ? 'mmoll' : 'mgdl'));
    }
    setCopied(false);
  };

  const calc = useMemo(() => {
    const raw = parseFloat(value);
    if (!Number.isFinite(raw) || raw <= 0 || raw > 1500) {
      return { error: 'Enter a positive blood glucose value between 0.1 and 1500.' };
    }

    if (unit === 'mgdl') {
      const mmoll = raw / GLUCOSE_FACTOR;
      return {
        error: null,
        inputLabel: `${cleanNum(raw, 2)} mg/dL`,
        outputValue: `${mmoll.toFixed(2)} mmol/L`,
        mgdl: raw,
        mmoll,
        formula: `${cleanNum(raw, 2)} mg/dL ÷ 18.0182 = ${mmoll.toFixed(2)} mmol/L`,
      };
    }

    const mgdl = raw * GLUCOSE_FACTOR;
    return {
      error: null,
      inputLabel: `${cleanNum(raw, 2)} mmol/L`,
      outputValue: `${mgdl.toFixed(1)} mg/dL`,
      mgdl,
      mmoll: raw,
      formula: `${cleanNum(raw, 2)} mmol/L × 18.0182 = ${mgdl.toFixed(1)} mg/dL`,
    };
  }, [value, unit]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Blood Sugar Unit Conversion Report',
      '==================================',
      `Input: ${calc.inputLabel}`,
      `Converted Value: ${calc.outputValue}`,
      `Formula: ${calc.formula}`,
      '',
      'General Reference Ranges (Non-Diagnostic):',
      ...REFERENCE_RANGES.map((r) => `- ${r.timing}: ${r.mgdl} (${r.mmoll})`),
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
    downloadTextFile('blood-sugar-conversion.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Droplets className="w-5 h-5 text-sky-600" />
            Blood Sugar Converter (mg/dL ↔ mmol/L)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Convert blood glucose measurements instantaneously between US (mg/dL) and international (mmol/L) units using factor 18.0182.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label htmlFor="bs-val" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Blood Glucose Value
            </label>
            <input
              id="bs-val"
              type="number"
              step="0.1"
              min="0.1"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">Input Unit</span>
            <div className="grid grid-cols-2 gap-2">
              {(['mgdl', 'mmoll'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => {
                    setUnit(u);
                    setCopied(false);
                  }}
                  className={`rounded-xl py-2.5 text-xs font-bold border transition-colors ${
                    unit === u
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {u === 'mgdl' ? 'mg/dL' : 'mmol/L'}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={toggleUnit}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
          >
            <ArrowLeftRight className="w-4 h-4" />
            Swap Units
          </button>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-sky-200 bg-sky-50/80 p-5 space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Converted Result</p>
              <p className="text-3xl sm:text-4xl font-extrabold text-sky-950" data-testid="bs-converted">
                {calc.outputValue}
              </p>
              <p className="text-xs font-mono text-sky-800">Formula: {calc.formula}</p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-2.5 font-bold">Reference Window</th>
                    <th className="px-4 py-2.5 font-bold">mg/dL</th>
                    <th className="px-4 py-2.5 font-bold">mmol/L</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {REFERENCE_RANGES.map((row) => (
                    <tr key={row.timing} className="text-slate-700">
                      <td className="px-4 py-2.5 font-medium text-slate-900">{row.timing}</td>
                      <td className="px-4 py-2.5 font-mono">{row.mgdl}</td>
                      <td className="px-4 py-2.5 font-mono">{row.mmoll}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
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
