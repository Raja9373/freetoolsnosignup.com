import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Heart, Info } from 'lucide-react';
import {
  HEALTH43_DISCLAIMER,
  cleanNum,
  copyTextToClipboard,
  downloadTextFile,
} from './health43Export';

interface ZoneSpec {
  zone: string;
  label: string;
  minPct: number;
  maxPct: number;
  purpose: string;
  badgeClass: string;
}

const HR_ZONES: ZoneSpec[] = [
  {
    zone: 'Zone 1',
    label: 'Very Light / Warm-Up',
    minPct: 50,
    maxPct: 60,
    purpose: 'Active recovery, warm-up, light walking',
    badgeClass: 'bg-sky-100 text-sky-800',
  },
  {
    zone: 'Zone 2',
    label: 'Light / Fat-Burn Base',
    minPct: 60,
    maxPct: 70,
    purpose: 'Aerobic endurance, steady jogging or cycling',
    badgeClass: 'bg-emerald-100 text-emerald-800',
  },
  {
    zone: 'Zone 3',
    label: 'Moderate / Aerobic Cardio',
    minPct: 70,
    maxPct: 80,
    purpose: 'Cardiovascular stamina and tempo training',
    badgeClass: 'bg-amber-100 text-amber-800',
  },
  {
    zone: 'Zone 4',
    label: 'Hard / Threshold',
    minPct: 80,
    maxPct: 85,
    purpose: 'High-intensity threshold conditioning (50–85% target top)',
    badgeClass: 'bg-orange-100 text-orange-800',
  },
  {
    zone: 'Zone 5',
    label: 'Peak Effort Reference',
    minPct: 85,
    maxPct: 95,
    purpose: 'Short maximal sprints (for conditioned athletes)',
    badgeClass: 'bg-rose-100 text-rose-800',
  },
];

export const HeartRateMaxTool: React.FC = () => {
  const [age, setAge] = useState<string>('30');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const a = parseFloat(age);
    if (!Number.isFinite(a) || a < 10 || a > 105) {
      return { error: 'Enter a valid age between 10 and 105 years.' };
    }

    const foxMax = 220 - a;
    const gellishMax = 206.9 - 0.67 * a;

    const zones = HR_ZONES.map((z) => ({
      ...z,
      foxLow: Math.round((foxMax * z.minPct) / 100),
      foxHigh: Math.round((foxMax * z.maxPct) / 100),
      gellishLow: Math.round((gellishMax * z.minPct) / 100),
      gellishHigh: Math.round((gellishMax * z.maxPct) / 100),
    }));

    return {
      error: null,
      age: a,
      foxMax,
      gellishMax,
      target50to85Fox: `${Math.round(foxMax * 0.5)} – ${Math.round(foxMax * 0.85)} bpm`,
      target50to85Gellish: `${Math.round(gellishMax * 0.5)} – ${Math.round(gellishMax * 0.85)} bpm`,
      zones,
    };
  }, [age]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Max Heart Rate & Training Zones Report',
      '======================================',
      `Age: ${cleanNum(calc.age, 0)} years`,
      `Fox Formula (220 − Age): ${Math.round(calc.foxMax)} bpm`,
      `Gellish Formula (206.9 − 0.67 × Age): ${calc.gellishMax.toFixed(1)} bpm`,
      `Standard 50%–85% Training Range: Fox ${calc.target50to85Fox} | Gellish ${calc.target50to85Gellish}`,
      '',
      'Heart Rate Zones Table:',
      ...calc.zones.map(
        (z) =>
          `- ${z.zone} ${z.label} (${z.minPct}–${z.maxPct}%): Fox ${z.foxLow}–${z.foxHigh} bpm | Gellish ${z.gellishLow}–${z.gellishHigh} bpm`,
      ),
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
    downloadTextFile('max-heart-rate-zones.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-600" />
            Maximum Heart Rate &amp; Zones Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare both traditional Fox (220 − Age) and Gellish (206.9 − 0.67 × Age) maximum heart rate estimates alongside 50%–85%+ training zones.
          </p>
        </div>

        <div className="max-w-xs">
          <label htmlFor="hr-age" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Age (years)
          </label>
          <input
            id="hr-age"
            type="number"
            min="10"
            max="105"
            value={age}
            onChange={(e) => {
              setAge(e.target.value);
              setCopied(false);
            }}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-rose-500 focus:outline-none"
          />
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-5">
                <p className="text-xs font-bold uppercase text-rose-700">Fox Formula (220 − Age)</p>
                <p className="text-3xl sm:text-4xl font-extrabold text-rose-950" data-testid="hr-fox">
                  {Math.round(calc.foxMax)} bpm
                </p>
                <p className="text-xs font-mono text-rose-800 mt-1">
                  220 − {cleanNum(calc.age, 0)} = {Math.round(calc.foxMax)} bpm | 50–85%: {calc.target50to85Fox}
                </p>
              </div>

              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-5">
                <p className="text-xs font-bold uppercase text-indigo-700">Gellish Formula (206.9 − 0.67 × Age)</p>
                <p className="text-3xl sm:text-4xl font-extrabold text-indigo-950" data-testid="hr-gellish">
                  {calc.gellishMax.toFixed(1)} bpm
                </p>
                <p className="text-xs font-mono text-indigo-800 mt-1">
                  206.9 − (0.67 × {cleanNum(calc.age, 0)}) = {calc.gellishMax.toFixed(1)} bpm | 50–85%: {calc.target50to85Gellish}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-2.5 font-bold">Zone</th>
                    <th className="px-4 py-2.5 font-bold">Intensity</th>
                    <th className="px-4 py-2.5 font-bold">Fox BPM</th>
                    <th className="px-4 py-2.5 font-bold">Gellish BPM</th>
                    <th className="px-4 py-2.5 font-bold">Focus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {calc.zones.map((z) => (
                    <tr key={z.zone} className="text-slate-700">
                      <td className="px-4 py-2.5">
                        <span className={`inline-block rounded-md px-2 py-0.5 font-bold ${z.badgeClass}`}>
                          {z.zone}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-mono font-bold text-slate-900">
                        {z.minPct}% – {z.maxPct}%
                      </td>
                      <td className="px-4 py-2.5 font-mono font-bold text-rose-700">
                        {z.foxLow} – {z.foxHigh} bpm
                      </td>
                      <td className="px-4 py-2.5 font-mono font-bold text-indigo-700">
                        {z.gellishLow} – {z.gellishHigh} bpm
                      </td>
                      <td className="px-4 py-2.5 text-slate-600">{z.purpose}</td>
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
                {copied ? 'Copied Zones' : 'Copy Zones'}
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
