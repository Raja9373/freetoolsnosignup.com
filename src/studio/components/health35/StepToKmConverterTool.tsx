import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowRightLeft, Check, Copy, FileSpreadsheet, Footprints } from 'lucide-react';
import {
  HEALTH_GENERAL_DISCLAIMER,
  copyTextToClipboard,
  downloadCsvFile,
} from './health35Export';

type ConvertMode = 'steps-to-km' | 'km-to-steps';

const MILESTONE_STEPS = [2000, 5000, 7500, 10000, 12500, 15000, 20000];

function formatMinutesLabel(totalMins: number): string {
  const rounded = Math.round(totalMins);
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  if (h <= 0) return `${m} min`;
  return `${h}h ${m}m`;
}

export const StepToKmConverterTool: React.FC = () => {
  const [mode, setMode] = useState<ConvertMode>('steps-to-km');
  const [stepsInput, setStepsInput] = useState<number>(10000);
  const [kmInput, setKmInput] = useState<number>(7.5);
  const [stepLengthCm, setStepLengthCm] = useState<number>(75);
  const [avgSpeedKmh, setAvgSpeedKmh] = useState<number>(5.0);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const strideCm = Math.max(30, Math.min(140, Number.isFinite(stepLengthCm) ? stepLengthCm : 75));
    const speed = Math.max(1, Math.min(20, Number.isFinite(avgSpeedKmh) ? avgSpeedKmh : 5.0));

    let steps: number;
    let km: number;

    if (mode === 'steps-to-km') {
      steps = Math.max(0, Math.round(Number.isFinite(stepsInput) ? stepsInput : 0));
      km = (steps * strideCm) / 100000;
    } else {
      km = Math.max(0, Number.isFinite(kmInput) ? kmInput : 0);
      steps = Math.round((km * 100000) / strideCm);
    }

    const miles = km * 0.621371;
    const calories = steps * 0.04;
    const timeMinutes = (km / speed) * 60;

    const milestones = MILESTONE_STEPS.map((st) => {
      const distKm = (st * strideCm) / 100000;
      const distMi = distKm * 0.621371;
      const cals = st * 0.04;
      const mins = (distKm / speed) * 60;
      return { steps: st, distKm, distMi, cals, mins };
    });

    return {
      strideCm,
      speed,
      steps,
      km,
      miles,
      calories,
      timeMinutes,
      milestones,
    };
  }, [mode, stepsInput, kmInput, stepLengthCm, avgSpeedKmh]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const handleToggleMode = () => {
    if (mode === 'steps-to-km') {
      setKmInput(Number(calc.km.toFixed(2)));
      setMode('km-to-steps');
    } else {
      setStepsInput(calc.steps);
      setMode('steps-to-km');
    }
  };

  const handleCopy = async () => {
    const lines = [
      'STEPS TO KM CONVERSION REPORT',
      `Mode: ${mode === 'steps-to-km' ? 'Steps → KM' : 'KM → Steps'}`,
      `Step Length: ${calc.strideCm} cm | Avg Speed: ${calc.speed} km/h`,
      `Steps: ${calc.steps.toLocaleString()}`,
      `Distance: ${calc.km.toFixed(2)} km (${calc.miles.toFixed(2)} miles)`,
      `Estimated Calories (0.04 cal/step): ${Math.round(calc.calories).toLocaleString()} kcal`,
      `Estimated Walking Time: ${formatMinutesLabel(calc.timeMinutes)}`,
      '',
      `Disclaimer: ${HEALTH_GENERAL_DISCLAIMER}`,
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Steps', 'Distance (KM)', 'Distance (Miles)', 'Est. Calories (0.04/step)', 'Est. Time (min)'],
      [
        calc.steps,
        calc.km.toFixed(3),
        calc.miles.toFixed(3),
        calc.calories.toFixed(1),
        calc.timeMinutes.toFixed(1),
      ],
      ...calc.milestones.map((m) => [
        m.steps,
        m.distKm.toFixed(2),
        m.distMi.toFixed(2),
        m.cals.toFixed(0),
        m.mins.toFixed(0),
      ]),
    ];
    downloadCsvFile('steps-to-km-table.csv', rows);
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
              <Footprints className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Steps to KM &amp; Miles Converter</h2>
              <p className="text-xs text-slate-500">Custom step length (default 75 cm) • Reverse KM → Steps toggle • 0.04 kcal/step</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleToggleMode}
              data-testid="steps-reverse-toggle"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0A1633] bg-[#FAF8F3] px-3 py-2 text-xs font-bold text-[#0A1633] hover:bg-slate-100"
            >
              <ArrowRightLeft className="h-4 w-4" />
              {mode === 'steps-to-km' ? 'Switch to KM → Steps' : 'Switch to Steps → KM'}
            </button>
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
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#E5C158]" />
              Download CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {mode === 'steps-to-km' ? (
            <div>
              <label htmlFor="steps-count" className="mb-1.5 block text-xs font-semibold text-slate-700">Number of Steps</label>
              <input
                id="steps-count"
                type="number"
                min={0}
                step={100}
                value={stepsInput}
                onChange={(e) => setStepsInput(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
              />
            </div>
          ) : (
            <div>
              <label htmlFor="km-distance" className="mb-1.5 block text-xs font-semibold text-slate-700">Distance (KM)</label>
              <input
                id="km-distance"
                type="number"
                min={0}
                step="0.1"
                value={kmInput}
                onChange={(e) => setKmInput(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
              />
            </div>
          )}

          <div>
            <label htmlFor="step-length" className="mb-1.5 block text-xs font-semibold text-slate-700">Step Length (cm)</label>
            <input
              id="step-length"
              type="number"
              min={30}
              max={140}
              value={stepLengthCm}
              onChange={(e) => setStepLengthCm(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>

          <div>
            <label htmlFor="walk-speed" className="mb-1.5 block text-xs font-semibold text-slate-700">Walking Speed (km/h)</label>
            <input
              id="walk-speed"
              type="number"
              min={1}
              max={20}
              step="0.5"
              value={avgSpeedKmh}
              onChange={(e) => setAvgSpeedKmh(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">{mode === 'steps-to-km' ? 'Distance (KM)' : 'Total Steps'}</p>
            <p data-testid="steps-primary-result" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {mode === 'steps-to-km' ? `${calc.km.toFixed(2)} km` : calc.steps.toLocaleString()}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">
              {mode === 'steps-to-km' ? `${calc.steps.toLocaleString()} steps` : `${calc.km.toFixed(2)} km`}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Distance (Miles)</p>
            <p data-testid="steps-miles" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {calc.miles.toFixed(2)} mi
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Est. Calories</p>
            <p data-testid="steps-calories" className="mt-1 text-2xl font-extrabold text-[#16A34A]">
              {Math.round(calc.calories).toLocaleString()} kcal
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">0.04 kcal / step</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Est. Walking Time</p>
            <p data-testid="steps-time" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {formatMinutesLabel(calc.timeMinutes)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">at {calc.speed} km/h</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">
          Step Milestone Reference ({calc.strideCm} cm stride · {calc.speed} km/h)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2 font-semibold">Steps</th>
                <th className="px-3 py-2 text-right font-semibold">KM</th>
                <th className="px-3 py-2 text-right font-semibold">Miles</th>
                <th className="px-3 py-2 text-right font-semibold">Est. Calories</th>
                <th className="px-3 py-2 text-right font-semibold">Est. Time</th>
              </tr>
            </thead>
            <tbody>
              {calc.milestones.map((m) => (
                <tr key={m.steps} className="border-b border-slate-100">
                  <td className="px-3 py-2 font-bold text-[#0A1633]">{m.steps.toLocaleString()}</td>
                  <td className="px-3 py-2 text-right font-semibold text-[#0A1633]">{m.distKm.toFixed(2)} km</td>
                  <td className="px-3 py-2 text-right text-slate-600">{m.distMi.toFixed(2)} mi</td>
                  <td className="px-3 py-2 text-right text-[#16A34A] font-semibold">{Math.round(m.cals)} kcal</td>
                  <td className="px-3 py-2 text-right text-slate-700">{formatMinutesLabel(m.mins)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
