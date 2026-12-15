import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, HeartPulse, Info } from 'lucide-react';
import {
  HEALTH43_DISCLAIMER,
  copyTextToClipboard,
  downloadTextFile,
} from './health43Export';

type BpCategoryKey = 'normal' | 'elevated' | 'stage1' | 'stage2' | 'crisis';

interface BpCategoryMeta {
  key: BpCategoryKey;
  label: string;
  systolicRule: string;
  diastolicRule: string;
  cardClass: string;
  dotClass: string;
  tips: string[];
}

const BP_CATEGORIES: BpCategoryMeta[] = [
  {
    key: 'normal',
    label: 'Normal',
    systolicRule: '< 120 mmHg',
    diastolicRule: 'and < 80 mmHg',
    cardClass: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    dotClass: 'bg-emerald-500',
    tips: [
      'Maintain balanced meals rich in vegetables, whole grains, and potassium-containing foods.',
      'Stay physically active with regular moderate exercise most days of the week.',
      'Log periodic readings at rest to understand your personal baseline.',
    ],
  },
  {
    key: 'elevated',
    label: 'Elevated',
    systolicRule: '120 – 129 mmHg',
    diastolicRule: 'and < 80 mmHg',
    cardClass: 'border-yellow-200 bg-yellow-50 text-yellow-900',
    dotClass: 'bg-yellow-500',
    tips: [
      'Review daily sodium intake and limit heavily processed packaged foods.',
      'Prioritize consistent sleep, stress management, and brisk walking.',
      'Re-check readings calmly after sitting quietly for 5 minutes and share logs with a clinician.',
    ],
  },
  {
    key: 'stage1',
    label: 'Stage 1',
    systolicRule: '130 – 139 mmHg',
    diastolicRule: 'or 80 – 89 mmHg',
    cardClass: 'border-amber-200 bg-amber-50 text-amber-900',
    dotClass: 'bg-amber-500',
    tips: [
      'Track morning and evening readings for a week to see if numbers stay consistently elevated.',
      'Discuss lifestyle adjustments (nutrition, sodium reduction, regular movement) with a healthcare professional.',
      'Avoid caffeine or exercise right before taking a cuff measurement.',
    ],
  },
  {
    key: 'stage2',
    label: 'Stage 2',
    systolicRule: '140 – 180 mmHg',
    diastolicRule: 'or 90 – 120 mmHg',
    cardClass: 'border-orange-200 bg-orange-50 text-orange-900',
    dotClass: 'bg-orange-600',
    tips: [
      'Rest quietly for 5 minutes with feet flat and arm supported at heart level, then re-measure.',
      'Keep a written log of readings and consult a qualified doctor for proper evaluation.',
      'Limit excess salt, alcohol, and nicotine while awaiting professional guidance.',
    ],
  },
  {
    key: 'crisis',
    label: 'Crisis Range',
    systolicRule: '> 180 mmHg',
    diastolicRule: 'and/or > 120 mmHg',
    cardClass: 'border-rose-300 bg-rose-50 text-rose-900',
    dotClass: 'bg-rose-600',
    tips: [
      'Readings above 180 systolic or 120 diastolic fall in the AHA Hypertensive Crisis reference band.',
      'Wait 5 minutes and re-test; if readings remain in this range or any concerning symptoms occur, seek prompt medical care.',
      'This chart is an informational reference only and cannot diagnose any condition.',
    ],
  },
];

export const BloodPressureCheckerTool: React.FC = () => {
  const [systolic, setSystolic] = useState<string>('118');
  const [diastolic, setDiastolic] = useState<string>('76');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const sys = Math.round(parseFloat(systolic));
    const dia = Math.round(parseFloat(diastolic));
    if (!Number.isFinite(sys) || !Number.isFinite(dia) || sys < 50 || sys > 300 || dia < 30 || dia > 200) {
      return { error: 'Enter realistic numbers: Systolic 50–300 mmHg and Diastolic 30–200 mmHg.' };
    }
    if (sys <= dia) {
      return { error: 'Systolic (top number) is normally higher than Diastolic (bottom number). Please check your entry.' };
    }

    let key: BpCategoryKey;
    if (sys > 180 || dia > 120) {
      key = 'crisis';
    } else if (sys >= 140 || dia >= 90) {
      key = 'stage2';
    } else if (sys >= 130 || dia >= 80) {
      key = 'stage1';
    } else if (sys >= 120 && dia < 80) {
      key = 'elevated';
    } else {
      key = 'normal';
    }

    const meta = BP_CATEGORIES.find((c) => c.key === key) || BP_CATEGORIES[0];
    const pulsePressure = sys - dia;
    const map = dia + pulsePressure / 3;
    const lowNote =
      sys < 90 || dia < 60
        ? 'Note: Readings below 90/60 mmHg are often below typical adult reference ranges; discuss with a clinician if you feel dizzy or unwell.'
        : null;

    return {
      error: null,
      sys,
      dia,
      meta,
      pulsePressure,
      map,
      lowNote,
    };
  }, [systolic, diastolic]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Blood Pressure Reference Check',
      '==============================',
      `Reading: ${calc.sys}/${calc.dia} mmHg`,
      `AHA Reference Category: ${calc.meta.label}`,
      `Pulse Pressure: ${calc.pulsePressure} mmHg`,
      `Mean Arterial Pressure (MAP): ${calc.map.toFixed(1)} mmHg`,
      '',
      'General Wellness Tips:',
      ...calc.meta.tips.map((tip) => `- ${tip}`),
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
    downloadTextFile('blood-pressure-reference.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <HeartPulse className="w-5 h-5 text-rose-600" />
            Blood Pressure Reference Category Checker
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare systolic and diastolic mmHg readings against standard AHA reference bands. Informational lookup only — never a medical diagnosis.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bp-sys" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Systolic — Top Number (mmHg)
            </label>
            <input
              id="bp-sys"
              type="number"
              min="50"
              max="300"
              value={systolic}
              onChange={(e) => {
                setSystolic(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="bp-dia" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Diastolic — Bottom Number (mmHg)
            </label>
            <input
              id="bp-dia"
              type="number"
              min="30"
              max="200"
              value={diastolic}
              onChange={(e) => {
                setDiastolic(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-rose-500 focus:outline-none"
            />
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className={`rounded-2xl border p-5 space-y-2 ${calc.meta.cardClass}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className={`w-3.5 h-3.5 rounded-full ${calc.meta.dotClass}`} />
                  <span className="text-xs font-bold uppercase tracking-wider">Reference Band</span>
                </div>
                <span className="font-mono text-sm font-bold">
                  {calc.sys} / {calc.dia} mmHg
                </span>
              </div>
              <p className="text-3xl font-extrabold" data-testid="bp-category">
                {calc.meta.label}
              </p>
              <p className="text-xs opacity-85">
                Pulse Pressure: <strong>{calc.pulsePressure} mmHg</strong> &middot; Estimated MAP:{' '}
                <strong>{calc.map.toFixed(1)} mmHg</strong>
              </p>
              {calc.lowNote && (
                <p className="text-xs font-medium bg-white/70 rounded-lg px-3 py-2 text-slate-800">{calc.lowNote}</p>
              )}
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {BP_CATEGORIES.map((band) => {
                const isActive = band.key === calc.meta.key;
                return (
                  <div
                    key={band.key}
                    className={`rounded-lg px-2 py-2 text-center border text-xs ${
                      isActive
                        ? 'border-slate-900 bg-slate-900 text-white font-bold'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    <span className={`inline-block w-2 h-2 rounded-full mr-1 ${band.dotClass}`} />
                    {band.label}
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <p className="text-xs font-bold uppercase text-slate-700">General Information Tips</p>
              <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                {calc.meta.tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-2.5 font-bold">Category</th>
                    <th className="px-4 py-2.5 font-bold">Systolic</th>
                    <th className="px-4 py-2.5 font-bold">Diastolic</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {BP_CATEGORIES.map((row) => (
                    <tr
                      key={row.key}
                      className={row.key === calc.meta.key ? 'bg-slate-100 font-bold text-slate-900' : 'text-slate-700'}
                    >
                      <td className="px-4 py-2 flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${row.dotClass}`} />
                        {row.label}
                      </td>
                      <td className="px-4 py-2 font-mono">{row.systolicRule}</td>
                      <td className="px-4 py-2 font-mono">{row.diastolicRule}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Summary' : 'Copy Summary'}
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
