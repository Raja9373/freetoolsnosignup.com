import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRightLeft, Check, Copy, Download, Globe } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  formatUtcOffset,
  getTimeZoneOffsetMinutes,
} from './date36Export';

interface ZoneOption {
  code: string;
  label: string;
  iana: string;
}

const ZONE_OPTIONS: ZoneOption[] = [
  { code: 'IST', label: 'IST — India Standard Time (Asia/Kolkata)', iana: 'Asia/Kolkata' },
  { code: 'UTC', label: 'UTC — Coordinated Universal Time', iana: 'UTC' },
  { code: 'EST', label: 'EST/EDT — New York (America/New_York)', iana: 'America/New_York' },
  { code: 'PST', label: 'PST/PDT — Los Angeles (America/Los_Angeles)', iana: 'America/Los_Angeles' },
  { code: 'GMT', label: 'GMT/BST — London (Europe/London)', iana: 'Europe/London' },
  { code: 'CET', label: 'CET/CEST — Paris / Berlin (Europe/Paris)', iana: 'Europe/Paris' },
  { code: 'JST', label: 'JST — Tokyo (Asia/Tokyo)', iana: 'Asia/Tokyo' },
  { code: 'AEST', label: 'AEST/AEDT — Sydney (Australia/Sydney)', iana: 'Australia/Sydney' },
];

function zonedWallClockToUtc(
  dateStr: string,
  timeStr: string,
  sourceTimeZone: string,
): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr) || !/^\d{2}:\d{2}$/.test(timeStr)) {
    return null;
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  const guessMs = Date.UTC(y, m - 1, d, hh, mm, 0);
  if (Number.isNaN(guessMs)) return null;

  // Two-pass convergence resolves exact UTC instant including DST boundaries
  const offset1 = getTimeZoneOffsetMinutes(new Date(guessMs), sourceTimeZone);
  const pass1 = guessMs - offset1 * 60000;
  const offset2 = getTimeZoneOffsetMinutes(new Date(pass1), sourceTimeZone);
  return new Date(guessMs - offset2 * 60000);
}

function formatOffsetDiff(diffMins: number): string {
  if (diffMins === 0) return 'Same time (0h 00m difference)';
  const sign = diffMins > 0 ? '+' : '−';
  const abs = Math.abs(diffMins);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  const direction = diffMins > 0 ? 'ahead' : 'behind';
  return `${sign}${h}h ${String(m).padStart(2, '0')}m (${direction})`;
}

export const TimeZoneConverterTool: React.FC = () => {
  const [dateStr, setDateStr] = useState<string>('2024-06-15');
  const [timeStr, setTimeStr] = useState<string>('14:30');
  const [fromCode, setFromCode] = useState<string>('IST');
  const [toCode, setToCode] = useState<string>('EST');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const fromZone = ZONE_OPTIONS.find((z) => z.code === fromCode) || ZONE_OPTIONS[0];
    const toZone = ZONE_OPTIONS.find((z) => z.code === toCode) || ZONE_OPTIONS[1];
    const utcDate = zonedWallClockToUtc(dateStr, timeStr, fromZone.iana);
    if (!utcDate) return { valid: false as const, fromZone, toZone };

    const fromOffset = getTimeZoneOffsetMinutes(utcDate, fromZone.iana);
    const toOffset = getTimeZoneOffsetMinutes(utcDate, toZone.iana);
    const diffMins = toOffset - fromOffset;

    const formatIn = (iana: string) => ({
      time12: new Intl.DateTimeFormat('en-US', {
        timeZone: iana,
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }).format(utcDate),
      time24: new Intl.DateTimeFormat('en-GB', {
        timeZone: iana,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(utcDate),
      fullDate: new Intl.DateTimeFormat('en-US', {
        timeZone: iana,
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(utcDate),
      offset: formatUtcOffset(getTimeZoneOffsetMinutes(utcDate, iana)),
    });

    const sourceFormatted = formatIn(fromZone.iana);
    const targetFormatted = formatIn(toZone.iana);
    const allZones = ZONE_OPTIONS.map((z) => ({
      ...z,
      ...formatIn(z.iana),
    }));

    return {
      valid: true as const,
      utcDate,
      fromZone,
      toZone,
      fromOffset,
      toOffset,
      diffMins,
      diffLabel: formatOffsetDiff(diffMins),
      sourceFormatted,
      targetFormatted,
      allZones,
    };
  }, [dateStr, timeStr, fromCode, toCode]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const handleSwap = () => {
    setFromCode(toCode);
    setToCode(fromCode);
  };

  const buildReport = () => {
    if (!calc.valid) return 'Invalid date/time.';
    return [
      'TIME ZONE CONVERSION REPORT (Intl.DateTimeFormat)',
      `From (${calc.fromZone.code} · ${calc.fromZone.iana}): ${calc.sourceFormatted.fullDate}, ${calc.sourceFormatted.time12} (${calc.sourceFormatted.time24}) [${calc.sourceFormatted.offset}]`,
      `To (${calc.toZone.code} · ${calc.toZone.iana}): ${calc.targetFormatted.fullDate}, ${calc.targetFormatted.time12} (${calc.targetFormatted.time24}) [${calc.targetFormatted.offset}]`,
      `Offset Difference: ${calc.toZone.code} is ${calc.diffLabel} relative to ${calc.fromZone.code}`,
      `UTC Instant: ${calc.utcDate.toISOString()}`,
      '',
      'ALL 8 REFERENCE ZONES:',
      ...calc.allZones.map(
        (z) => `- ${z.code} (${z.offset}): ${z.fullDate}, ${z.time12} (${z.time24})`,
      ),
    ].join('\n');
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('timezone-conversion.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Time Zone Converter (Real Intl API)</h2>
              <p className="text-xs text-slate-500">IST, UTC, EST, PST, GMT, CET, JST &amp; AEST with automatic DST &amp; offset difference</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSwap}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0A1633] bg-[#FAF8F3] px-3 py-2 text-xs font-bold text-[#0A1633] hover:bg-slate-100"
            >
              <ArrowRightLeft className="h-4 w-4" />
              Swap Zones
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
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .TXT
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="tz-date" className="mb-1.5 block text-xs font-semibold text-slate-700">Date</label>
            <input
              id="tz-date"
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="tz-time" className="mb-1.5 block text-xs font-semibold text-slate-700">Time (24h)</label>
            <input
              id="tz-time"
              type="time"
              value={timeStr}
              onChange={(e) => setTimeStr(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="tz-from" className="mb-1.5 block text-xs font-semibold text-slate-700">From Zone</label>
            <select
              id="tz-from"
              value={fromCode}
              onChange={(e) => setFromCode(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-bold text-[#0A1633]"
            >
              {ZONE_OPTIONS.map((z) => (
                <option key={z.code} value={z.code}>{z.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tz-to" className="mb-1.5 block text-xs font-semibold text-slate-700">To Zone</label>
            <select
              id="tz-to"
              value={toCode}
              onChange={(e) => setToCode(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-bold text-[#0A1633]"
            >
              {ZONE_OPTIONS.map((z) => (
                <option key={z.code} value={z.code}>{z.label}</option>
              ))}
            </select>
          </div>
        </div>

        {calc.valid && (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
              <p className="text-xs text-slate-600">Source ({calc.fromZone.code} · {calc.sourceFormatted.offset})</p>
              <p className="mt-1 text-2xl font-extrabold text-[#0A1633]">{calc.sourceFormatted.time12}</p>
              <p className="mt-0.5 text-xs text-slate-500">
                {calc.sourceFormatted.fullDate} · {calc.sourceFormatted.time24}
              </p>
            </div>
            <div className="rounded-xl bg-[#0A1633] p-4 text-white">
              <p className="text-xs text-slate-300">Converted ({calc.toZone.code} · {calc.targetFormatted.offset})</p>
              <p data-testid="tz-converted" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
                {calc.targetFormatted.time12}
              </p>
              <p className="mt-0.5 text-xs text-slate-300">
                {calc.targetFormatted.fullDate} · {calc.targetFormatted.time24}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
              <p className="text-xs text-slate-600">Offset Difference</p>
              <p data-testid="tz-offset-diff" className="mt-1 text-base font-extrabold text-[#16A34A]">
                {calc.diffLabel}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {calc.toZone.code} vs {calc.fromZone.code}
              </p>
            </div>
          </div>
        )}
      </div>

      {calc.valid && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-[#0A1633]">All 8 Global Zones for This Instant</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2 font-semibold">Zone</th>
                  <th className="px-3 py-2 font-semibold">UTC Offset</th>
                  <th className="px-3 py-2 font-semibold">Local Date</th>
                  <th className="px-3 py-2 text-right font-semibold">12-Hour</th>
                  <th className="px-3 py-2 text-right font-semibold">24-Hour</th>
                </tr>
              </thead>
              <tbody>
                {calc.allZones.map((z) => (
                  <tr
                    key={z.code}
                    className={`border-b border-slate-100 ${z.code === toCode ? 'bg-emerald-50 font-semibold' : ''}`}
                  >
                    <td className="px-3 py-2 font-bold text-[#0A1633]">{z.code} ({z.iana})</td>
                    <td className="px-3 py-2 font-mono text-slate-700">{z.offset}</td>
                    <td className="px-3 py-2 text-slate-700">{z.fullDate}</td>
                    <td className="px-3 py-2 text-right font-extrabold text-[#0A1633]">{z.time12}</td>
                    <td className="px-3 py-2 text-right font-mono text-slate-600">{z.time24}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
