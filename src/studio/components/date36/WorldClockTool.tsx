import React, { useEffect, useMemo, useState } from 'react';
import { Check, Clock, Copy, Download, Plus, Trash2 } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  formatUtcOffset,
  getTimeZoneOffsetMinutes,
} from './date36Export';

interface WorldCity {
  id: string;
  city: string;
  iana: string;
  removable?: boolean;
}

const DEFAULT_CITIES: WorldCity[] = [
  { id: 'delhi', city: 'Delhi', iana: 'Asia/Kolkata' },
  { id: 'london', city: 'London', iana: 'Europe/London' },
  { id: 'new-york', city: 'New York', iana: 'America/New_York' },
  { id: 'dubai', city: 'Dubai', iana: 'Asia/Dubai' },
  { id: 'tokyo', city: 'Tokyo', iana: 'Asia/Tokyo' },
  { id: 'sydney', city: 'Sydney', iana: 'Australia/Sydney' },
];

const EXTRA_PRESET_ZONES: Array<{ city: string; iana: string }> = [
  { city: 'Singapore', iana: 'Asia/Singapore' },
  { city: 'Los Angeles', iana: 'America/Los_Angeles' },
  { city: 'Chicago', iana: 'America/Chicago' },
  { city: 'Toronto', iana: 'America/Toronto' },
  { city: 'Paris', iana: 'Europe/Paris' },
  { city: 'Berlin', iana: 'Europe/Berlin' },
  { city: 'Zurich', iana: 'Europe/Zurich' },
  { city: 'Hong Kong', iana: 'Asia/Hong_Kong' },
  { city: 'Seoul', iana: 'Asia/Seoul' },
  { city: 'Auckland', iana: 'Pacific/Auckland' },
  { city: 'Sao Paulo', iana: 'America/Sao_Paulo' },
  { city: 'Johannesburg', iana: 'Africa/Johannesburg' },
  { city: 'UTC', iana: 'UTC' },
];

export const WorldClockTool: React.FC = () => {
  const [cities, setCities] = useState<WorldCity[]>(DEFAULT_CITIES);
  const [now, setNow] = useState<Date>(() => new Date());
  const [selectedPreset, setSelectedPreset] = useState<string>('Asia/Singapore');
  const [customLabel, setCustomLabel] = useState<string>('');
  const [customIana, setCustomIana] = useState<string>('');
  const [zoneError, setZoneError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Single controlled 1-second interval cleared cleanly on unmount
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const clocks = useMemo(() => {
    return cities.map((item) => {
      const time12 = new Intl.DateTimeFormat('en-US', {
        timeZone: item.iana,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      }).format(now);
      const time24 = new Intl.DateTimeFormat('en-GB', {
        timeZone: item.iana,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(now);
      const dateLabel = new Intl.DateTimeFormat('en-US', {
        timeZone: item.iana,
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(now);
      const offsetLabel = formatUtcOffset(getTimeZoneOffsetMinutes(now, item.iana));
      return { ...item, time12, time24, dateLabel, offsetLabel };
    });
  }, [cities, now]);

  const handleAddPreset = () => {
    setZoneError(null);
    const found = EXTRA_PRESET_ZONES.find((z) => z.iana === selectedPreset);
    if (!found) return;
    if (cities.some((c) => c.iana === found.iana)) {
      setZoneError(`${found.city} (${found.iana}) is already on your clock board.`);
      return;
    }
    setCities((prev) => [
      ...prev,
      { id: `${found.iana}-${Date.now()}`, city: found.city, iana: found.iana, removable: true },
    ]);
    setCopied(false);
  };

  const handleAddCustomIana = () => {
    setZoneError(null);
    const trimmed = customIana.trim();
    if (!trimmed) {
      setZoneError('Enter an IANA time zone such as Asia/Bangkok or America/Denver.');
      return;
    }
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: trimmed }).format(now);
    } catch {
      setZoneError(`Invalid IANA time zone: "${trimmed}". Example: Europe/Madrid`);
      return;
    }
    if (cities.some((c) => c.iana.toLowerCase() === trimmed.toLowerCase())) {
      setZoneError(`${trimmed} is already added.`);
      return;
    }
    const label = customLabel.trim() || trimmed.split('/').pop()?.replace(/_/g, ' ') || trimmed;
    setCities((prev) => [
      ...prev,
      { id: `custom-${Date.now()}`, city: label, iana: trimmed, removable: true },
    ]);
    setCustomLabel('');
    setCustomIana('');
    setCopied(false);
  };

  const handleRemove = (id: string) => {
    setCities((prev) => prev.filter((c) => c.id !== id));
    setCopied(false);
  };

  const buildReport = () =>
    [
      'WORLD CLOCK SNAPSHOT (Intl.DateTimeFormat)',
      `UTC Reference: ${now.toISOString()}`,
      '',
      ...clocks.map(
        (c) => `${c.city} (${c.iana}, ${c.offsetLabel}): ${c.time12} (${c.time24}) — ${c.dateLabel}`,
      ),
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('world-clock-times.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Live World Clock</h2>
              <p className="text-xs text-slate-500">Delhi, London, New York, Dubai, Tokyo, Sydney + custom IANA zones (1s live tick)</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Times'}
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clocks.map((c) => (
            <div
              key={c.id}
              data-testid={`wc-city-${c.id}`}
              className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold text-[#0A1633]">{c.city}</p>
                  <p className="text-[11px] font-mono text-slate-500">{c.iana}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-md bg-[#0A1633] px-2 py-0.5 text-[10px] font-bold text-[#E5C158]">
                    {c.offsetLabel}
                  </span>
                  {c.removable && (
                    <button
                      type="button"
                      onClick={() => handleRemove(c.id)}
                      aria-label={`Remove ${c.city}`}
                      className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-2.5 text-2xl font-extrabold text-[#0A1633] tabular-nums">{c.time12}</p>
              <p className="mt-0.5 text-xs text-slate-600">
                {c.dateLabel} · <span className="font-mono">{c.time24}</span>
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Add Custom Time Zone</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <select
                aria-label="Choose preset time zone"
                value={selectedPreset}
                onChange={(e) => setSelectedPreset(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#0A1633]"
              >
                {EXTRA_PRESET_ZONES.map((z) => (
                  <option key={z.iana} value={z.iana}>
                    {z.city} ({z.iana})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={handleAddPreset}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0A1633] px-3 py-2 text-xs font-bold text-white hover:bg-[#132550]"
            >
              <Plus className="h-4 w-4 text-[#E5C158]" />
              Add Preset Zone
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              placeholder="City Label (optional, e.g. Bangkok)"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0A1633]"
            />
            <input
              type="text"
              value={customIana}
              onChange={(e) => setCustomIana(e.target.value)}
              placeholder="IANA Zone (e.g. Asia/Bangkok)"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-[#0A1633]"
            />
            <button
              type="button"
              onClick={handleAddCustomIana}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0A1633] bg-white px-3 py-2 text-xs font-bold text-[#0A1633] hover:bg-slate-100"
            >
              <Plus className="h-4 w-4" />
              Add Custom IANA
            </button>
          </div>

          {zoneError && <p className="text-xs font-semibold text-red-600">{zoneError}</p>}
        </div>
      </div>
    </div>
  );
};
