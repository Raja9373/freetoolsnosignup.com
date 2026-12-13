import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Clock, Copy } from 'lucide-react';
import {
  MAJOR_TIMEZONES,
  convertBetweenTimezones,
} from '../../engines/converter10Engine';

const QUICK_TZ_PAIRS: Array<[string, string, string]> = [
  ['Asia/Kolkata', 'America/New_York', 'IST → EST'],
  ['Asia/Kolkata', 'America/Los_Angeles', 'IST → PST'],
  ['Asia/Kolkata', 'Europe/London', 'IST → London'],
  ['America/New_York', 'UTC', 'EST → UTC'],
  ['UTC', 'Asia/Tokyo', 'UTC → JST'],
  ['Asia/Kolkata', 'Asia/Dubai', 'IST → Dubai'],
];

const WORLD_COMPARE_ZONES = [
  'Asia/Kolkata',
  'America/New_York',
  'America/Los_Angeles',
  'UTC',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Dubai',
  'Asia/Tokyo',
  'Australia/Sydney',
];

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const TimeConverterTool: React.FC = () => {
  const [dateStr, setDateStr] = useState<string>(() => getTodayIso());
  const [timeStr, setTimeStr] = useState<string>('18:30');
  const [fromTz, setFromTz] = useState<string>('Asia/Kolkata');
  const [toTz, setToTz] = useState<string>('America/New_York');
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () => convertBetweenTimezones(dateStr, timeStr, fromTz, toTz),
    [dateStr, timeStr, fromTz, toTz],
  );

  const fromMeta = MAJOR_TIMEZONES.find((z) => z.id === fromTz) || MAJOR_TIMEZONES[0];
  const toMeta = MAJOR_TIMEZONES.find((z) => z.id === toTz) || MAJOR_TIMEZONES[1];

  const handleUseNow = () => {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: fromTz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(now);
    const map: Record<string, string> = {};
    for (const p of parts) {
      if (p.type !== 'literal') map[p.type] = p.value;
    }
    setDateStr(`${map.year}-${map.month}-${map.day}`);
    setTimeStr(`${map.hour === '24' ? '00' : map.hour}:${map.minute}`);
  };

  const worldRows = useMemo(() => {
    return WORLD_COMPARE_ZONES.map((tzId) => {
      const meta = MAJOR_TIMEZONES.find((z) => z.id === tzId);
      const conv = convertBetweenTimezones(dateStr, timeStr, fromTz, tzId);
      return {
        id: tzId,
        label: meta ? `${meta.city} (${meta.abbr})` : tzId,
        time12: conv.toFormattedTime,
        time24: conv.toFormattedTime24,
        date: conv.toFormattedDate,
        offset: conv.toOffsetLabel,
        shift: conv.dayShiftLabel,
      };
    });
  }, [dateStr, timeStr, fromTz]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(
      `${result.fromFormattedTime} ${result.fromZoneShort} (${result.fromFormattedDate}) = ${result.toFormattedTime} ${result.toZoneShort} (${result.toFormattedDate})`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-7 space-y-6">
      {/* Popular Timezone Shortcuts */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_TZ_PAIRS.map(([a, b, label]) => {
            const active = fromTz === a && toTz === b;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setFromTz(a);
                  setToTz(b);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                  active
                    ? 'bg-[#0A1633] text-white border-[#C9A227]'
                    : 'bg-[#FAF8F3] text-[#0A1633]/80 border-[#0A1633]/10 hover:border-[#0A1633]/30'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={handleUseNow}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0A1633] bg-[#FAF8F3] border border-[#0A1633]/12 hover:border-[#7C3AED] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Clock className="w-3.5 h-3.5 text-[#7C3AED]" />
          <span>Use Current Time</span>
        </button>
      </div>

      {/* Date & Time Picker + Zone Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="tz-date" className="block text-xs font-semibold text-[#0A1633]/70">
            Date (in Source Timezone)
          </label>
          <input
            id="tz-date"
            type="date"
            value={dateStr}
            onChange={(e) => setDateStr(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm font-mono font-semibold text-[#0A1633] focus:outline-none focus:border-[#7C3AED] focus:bg-white"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="tz-time" className="block text-xs font-semibold text-[#0A1633]/70">
            Time (24h Input)
          </label>
          <input
            id="tz-time"
            type="time"
            value={timeStr}
            onChange={(e) => setTimeStr(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm font-mono font-semibold text-[#0A1633] focus:outline-none focus:border-[#7C3AED] focus:bg-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
        <div className="space-y-1.5">
          <label htmlFor="tz-from" className="block text-xs font-semibold text-[#0A1633]/70">
            From Timezone
          </label>
          <select
            id="tz-from"
            value={fromTz}
            onChange={(e) => setFromTz(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#7C3AED]"
          >
            {MAJOR_TIMEZONES.map((tz) => (
              <option key={tz.id} value={tz.id}>
                {tz.abbr} — {tz.city} ({tz.region})
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => {
              setFromTz(toTz);
              setToTz(fromTz);
            }}
            aria-label="Swap timezones"
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#0A1633] text-[#C9A227] hover:bg-[#13244D] transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeftRight className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="tz-to" className="block text-xs font-semibold text-[#0A1633]/70">
            To Timezone
          </label>
          <select
            id="tz-to"
            value={toTz}
            onChange={(e) => setToTz(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#7C3AED]"
          >
            {MAJOR_TIMEZONES.map((tz) => (
              <option key={tz.id} value={tz.id}>
                {tz.abbr} — {tz.city} ({tz.region})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Converted Time Focal Result Card */}
      <div className="rounded-xl bg-[#0A1633] text-white p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div>
            <div className="text-xs font-medium text-white/65">
              {fromMeta.city} · {result.fromOffsetLabel}
            </div>
            <div className="mt-1 text-2xl font-mono font-bold tabular-nums">
              {result.fromFormattedTime}{' '}
              <span className="text-sm text-white/75 font-semibold">{result.fromZoneShort}</span>
            </div>
            <div className="text-xs text-white/70 mt-0.5">{result.fromFormattedDate}</div>
          </div>

          <div className="sm:text-right">
            <div className="text-xs font-medium text-[#C9A227]">
              {toMeta.city} · {result.toOffsetLabel}
            </div>
            <div
              data-testid="timezone-result-value"
              className="mt-1 text-2xl sm:text-3xl font-mono font-bold tabular-nums text-white"
            >
              {result.toFormattedTime}{' '}
              <span className="text-sm text-[#C9A227] font-semibold">{result.toZoneShort}</span>
            </div>
            <div className="text-xs text-white/80 mt-0.5">
              {result.toFormattedDate} · 24h: <span className="font-mono">{result.toFormattedTime24}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/15 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-white/85">
            <span className="font-mono font-semibold text-[#C9A227]">{result.diffLabel}</span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span>{result.dayShiftLabel}</span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span className="text-white/65">DST-aware IANA timezone engine</span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C9A227] hover:text-white cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Conversion'}</span>
          </button>
        </div>
      </div>

      {/* Global World Comparison Table */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-bold text-[#0A1633]">Same Moment Across Major World Timezones</h3>
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/10">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF8F3] text-xs font-semibold text-[#0A1633]/65 border-b border-[#0A1633]/10">
              <tr>
                <th className="px-4 py-2.5">City / Zone</th>
                <th className="px-4 py-2.5">Offset</th>
                <th className="px-4 py-2.5 text-right">Local Time</th>
                <th className="px-4 py-2.5 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A1633]/8">
              {worldRows.map((r) => (
                <tr
                  key={r.id}
                  className={r.id === toTz ? 'bg-[#7C3AED]/6 font-semibold' : 'hover:bg-[#FAF8F3]/70'}
                >
                  <td className="px-4 py-2.5 text-[#0A1633]">{r.label}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-[#0A1633]/65 tabular-nums">{r.offset}</td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#0A1633]">
                    {r.time12} <span className="text-xs text-[#0A1633]/50">({r.time24})</span>
                  </td>
                  <td className="px-4 py-2.5 text-right text-xs text-[#0A1633]/75 whitespace-nowrap">
                    {r.date}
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
