import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, FileSpreadsheet, HeartPulse } from 'lucide-react';
import {
  HEALTH_GENERAL_DISCLAIMER,
  copyTextToClipboard,
  downloadCsvFile,
} from './health35Export';

interface ZoneDef {
  code: string;
  name: string;
  minPct: number;
  maxPct: number;
  purpose: string;
}

const ZONE_DEFS: ZoneDef[] = [
  {
    code: 'Z1',
    name: 'Very Light / Warm-Up',
    minPct: 50,
    maxPct: 60,
    purpose: 'Active recovery, warm-up, cool-down & circulation',
  },
  {
    code: 'Z2',
    name: 'Light / Fat Burn',
    minPct: 60,
    maxPct: 70,
    purpose: 'Aerobic base building, sustainable endurance & fat oxidation',
  },
  {
    code: 'Z3',
    name: 'Moderate / Aerobic',
    minPct: 70,
    maxPct: 80,
    purpose: 'Cardiovascular stamina, steady tempo runs & cycling',
  },
  {
    code: 'Z4',
    name: 'Hard / Anaerobic',
    minPct: 80,
    maxPct: 90,
    purpose: 'Lactate threshold, race pace & speed capacity',
  },
  {
    code: 'Z5',
    name: 'Maximum / VO2 Max',
    minPct: 90,
    maxPct: 100,
    purpose: 'Peak sprint intervals & maximal athletic output',
  },
];

export const HeartRateZoneTool: React.FC = () => {
  const [age, setAge] = useState<number>(30);
  const [currentHr, setCurrentHr] = useState<number>(135);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const safeAge = Math.max(10, Math.min(100, Number.isFinite(age) ? age : 30));
    const maxHr = 220 - safeAge;
    const hr = Math.max(0, Number.isFinite(currentHr) ? currentHr : 0);
    const pctOfMax = maxHr > 0 ? (hr / maxHr) * 100 : 0;

    const zones = ZONE_DEFS.map((z, idx) => {
      const minBpm = Math.round((maxHr * z.minPct) / 100);
      const maxBpm = Math.round((maxHr * z.maxPct) / 100);
      const isMatch =
        idx === ZONE_DEFS.length - 1
          ? hr >= minBpm && hr <= maxBpm
          : hr >= minBpm && hr < maxBpm;
      return { ...z, minBpm, maxBpm, isMatch };
    });

    const activeZone = zones.find((z) => z.isMatch) || null;
    let liveStatus = 'Resting / Below Zone 1';
    if (activeZone) {
      liveStatus = `${activeZone.code} — ${activeZone.name}`;
    } else if (hr > maxHr) {
      liveStatus = 'Above Estimated Max HR (Ease Intensity)';
    }

    return { safeAge, maxHr, hr, pctOfMax, zones, activeZone, liveStatus };
  }, [age, currentHr]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const handleCopy = async () => {
    const lines = [
      'HEART RATE TRAINING ZONES REPORT',
      `Age: ${calc.safeAge} yrs | Estimated Max HR (220 - Age): ${calc.maxHr} BPM`,
      `Current Input HR: ${calc.hr} BPM (${calc.pctOfMax.toFixed(1)}% Max HR) -> ${calc.liveStatus}`,
      '',
      ...calc.zones.map(
        (z) => `${z.code} (${z.minPct}-${z.maxPct}%): ${z.minBpm}-${z.maxBpm} BPM — ${z.name} (${z.purpose})`,
      ),
      '',
      `Disclaimer: ${HEALTH_GENERAL_DISCLAIMER}`,
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Zone', 'Name', 'Intensity %', 'Min BPM', 'Max BPM', 'Training Purpose', 'Current HR Match'],
      ...calc.zones.map((z) => [
        z.code,
        z.name,
        `${z.minPct}%-${z.maxPct}%`,
        z.minBpm,
        z.maxBpm,
        z.purpose,
        z.isMatch ? 'ACTIVE' : '',
      ]),
    ];
    downloadCsvFile('heart-rate-zones.csv', rows);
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
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Heart Rate Training Zone Calculator</h2>
              <p className="text-xs text-slate-500">Max HR = 220 − Age • Zones Z1–Z5 (50%–100%) with live BPM highlight</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Zones'}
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="hr-age" className="mb-1.5 block text-xs font-semibold text-slate-700">Age (years)</label>
            <input
              id="hr-age"
              type="number"
              min={10}
              max={100}
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="hr-live" className="mb-1.5 block text-xs font-semibold text-slate-700">Current Heart Rate (BPM) — Live Highlight</label>
            <input
              id="hr-live"
              type="number"
              min={30}
              max={230}
              value={currentHr}
              onChange={(e) => setCurrentHr(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Estimated Max HR</p>
            <p data-testid="hr-max" className="mt-1 text-3xl font-extrabold text-[#E5C158]">
              {calc.maxHr} BPM
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">220 − {calc.safeAge}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Current Intensity</p>
            <p className="mt-1 text-3xl font-extrabold text-[#0A1633]">{calc.pctOfMax.toFixed(1)}%</p>
            <p className="mt-0.5 text-[11px] text-slate-500">{calc.hr} BPM of {calc.maxHr} Max</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Live Detected Zone</p>
            <p data-testid="hr-live-zone" className="mt-1 text-base font-extrabold text-[#16A34A]">
              {calc.liveStatus}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {calc.activeZone ? calc.activeZone.purpose : 'Enter HR within 50%–100% Max HR'}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Heart Rate Training Zones (Z1 – Z5)</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2 font-semibold">Zone</th>
                <th className="px-3 py-2 font-semibold">% Max HR</th>
                <th className="px-3 py-2 font-semibold">BPM Range</th>
                <th className="px-3 py-2 font-semibold">Training Purpose</th>
                <th className="px-3 py-2 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {calc.zones.map((z) => (
                <tr
                  key={z.code}
                  data-testid={`hr-zone-row-${z.code}`}
                  className={`border-b border-slate-100 ${z.isMatch ? 'bg-emerald-50 font-semibold ring-1 ring-inset ring-emerald-400' : ''}`}
                >
                  <td className="px-3 py-2.5 font-bold text-[#0A1633]">
                    {z.code} · {z.name}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-slate-700">
                    {z.minPct}% – {z.maxPct}%
                  </td>
                  <td className="px-3 py-2.5 font-extrabold text-[#0A1633]">
                    {z.minBpm} – {z.maxBpm} BPM
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">{z.purpose}</td>
                  <td className="px-3 py-2.5 text-right">
                    {z.isMatch ? (
                      <span className="inline-block rounded-md bg-[#16A34A] px-2 py-0.5 text-[11px] font-bold text-white">
                        ACTIVE
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
