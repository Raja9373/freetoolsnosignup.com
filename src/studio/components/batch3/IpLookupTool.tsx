import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, Copy, ExternalLink, Globe, Loader2, RefreshCw, Search } from 'lucide-react';

interface IpLookupInfo {
  ip: string;
  country: string;
  countryCode: string;
  region: string;
  city: string;
  isp: string;
  timezone: string;
  latitude: number | null;
  longitude: number | null;
}

function countryCodeToFlag(code: string): string {
  const clean = (code || '').trim().toUpperCase();
  if (clean.length !== 2) return '🌐';
  return String.fromCodePoint(...Array.from(clean).map((c) => 127397 + c.charCodeAt(0)));
}

async function fetchIpDetails(targetIp?: string): Promise<IpLookupInfo> {
  const ipClean = (targetIp || '').trim();

  // 1. Server-side proxy route (immune to browser CORS/adblockers)
  try {
    const proxyUrl = ipClean
      ? `/api/ip-lookup?ip=${encodeURIComponent(ipClean)}`
      : '/api/ip-lookup';
    const res = await fetch(proxyUrl);
    if (res.ok) {
      const data = await res.json();
      if (data && data.ip && !data.error) {
        return {
          ip: data.ip,
          country: data.country || 'Unknown',
          countryCode: data.countryCode || '',
          region: data.region || 'Unknown',
          city: data.city || 'Unknown',
          isp: data.isp || 'Unknown ISP',
          timezone: data.timezone || 'UTC',
          latitude: typeof data.latitude === 'number' ? data.latitude : null,
          longitude: typeof data.longitude === 'number' ? data.longitude : null,
        };
      }
    }
  } catch {
    // Fall through to direct HTTPS providers
  }

  // 2. Direct ipwho.is fallback
  try {
    const backupUrl = ipClean ? `https://ipwho.is/${encodeURIComponent(ipClean)}` : 'https://ipwho.is/';
    const res2 = await fetch(backupUrl);
    if (res2.ok) {
      const d2 = await res2.json();
      if (d2.success !== false && d2.ip) {
        return {
          ip: d2.ip,
          country: d2.country || 'Unknown',
          countryCode: d2.country_code || '',
          region: d2.region || 'Unknown',
          city: d2.city || 'Unknown',
          isp: d2.connection?.isp || d2.connection?.org || 'Unknown ISP',
          timezone: d2.timezone?.id || 'UTC',
          latitude: typeof d2.latitude === 'number' ? d2.latitude : null,
          longitude: typeof d2.longitude === 'number' ? d2.longitude : null,
        };
      }
    }
  } catch {
    // Fall through to ipapi.co
  }

  const primaryUrl = ipClean ? `https://ipapi.co/${encodeURIComponent(ipClean)}/json/` : 'https://ipapi.co/json/';
  const res3 = await fetch(primaryUrl);
  if (!res3.ok) throw new Error('Unable to fetch');
  const data = await res3.json();
  if (data.error || !data.ip) throw new Error(data.reason || 'Unable to fetch');
  return {
    ip: data.ip,
    country: data.country_name || data.country || 'Unknown',
    countryCode: data.country_code || '',
    region: data.region || 'Unknown',
    city: data.city || 'Unknown',
    isp: data.org || data.asn || 'Unknown ISP',
    timezone: data.timezone || 'UTC',
    latitude: typeof data.latitude === 'number' ? data.latitude : null,
    longitude: typeof data.longitude === 'number' ? data.longitude : null,
  };
}

export const IpLookupTool: React.FC = () => {
  const [queryIp, setQueryIp] = useState('');
  const [info, setInfo] = useState<IpLookupInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedIp, setCopiedIp] = useState(false);

  const runLookup = async (ipStr?: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchIpDetails(ipStr);
      setInfo(data);
    } catch {
      setError('Unable to fetch - Try again');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runLookup();
  }, []);

  const handleCopyIp = async () => {
    if (!info) return;
    await navigator.clipboard.writeText(info.ip);
    setCopiedIp(true);
    setTimeout(() => setCopiedIp(false), 1400);
  };

  const osmUrl =
    info && info.latitude !== null && info.longitude !== null
      ? `https://www.openstreetmap.org/?mlat=${info.latitude}&mlon=${info.longitude}#map=11/${info.latitude}/${info.longitude}`
      : null;

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Search IP bar */}
      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          value={queryIp}
          onChange={(e) => setQueryIp(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') runLookup(queryIp);
          }}
          placeholder="Enter any IPv4 or IPv6 address (e.g. 8.8.8.8) or leave blank for your IP..."
          className="flex-1 min-w-[220px] h-11 px-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/50 focus:bg-white text-sm font-mono text-[#0A1633]"
        />
        <button
          type="button"
          disabled={loading}
          onClick={() => runLookup(queryIp)}
          className="inline-flex items-center gap-2 px-5 h-11 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          <span>Lookup IP</span>
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => {
            setQueryIp('');
            runLookup('');
          }}
          className="inline-flex items-center gap-1.5 px-4 h-11 rounded-xl border border-[#0A1633]/20 text-xs font-semibold text-[#0A1633] cursor-pointer"
        >
          <Globe className="w-4 h-4" />
          <span>My IP</span>
        </button>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => runLookup(queryIp)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {info && (
        <div className="space-y-4">
          <div className="rounded-xl bg-[#0A1633] text-white p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#E5C158]">
                Resolved IP Address
              </div>
              <div className="mt-1 font-mono font-extrabold text-2xl sm:text-3xl flex items-center gap-2.5">
                <span>{countryCodeToFlag(info.countryCode)}</span>
                <span>{info.ip}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyIp}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-[#0A1633] text-xs font-bold cursor-pointer"
              >
                {copiedIp ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copiedIp ? 'Copied IP!' : 'Copy IP'}</span>
              </button>
              {osmUrl && (
                <a
                  href={osmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C9A227] text-[#0A1633] text-xs font-bold"
                >
                  <span>View on OpenStreetMap</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { label: 'Country', value: `${countryCodeToFlag(info.countryCode)} ${info.country}` },
              { label: 'City & Region', value: `${info.city}, ${info.region}` },
              { label: 'ISP / Organization', value: info.isp },
              { label: 'Timezone', value: info.timezone },
              {
                label: 'Coordinates',
                value:
                  info.latitude !== null && info.longitude !== null
                    ? `${info.latitude.toFixed(4)}, ${info.longitude.toFixed(4)}`
                    : 'N/A',
              },
            ].map((item) => (
              <div key={item.label} className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
                <div className="text-xs text-[#0A1633]/60">{item.label}</div>
                <div className="mt-1 font-semibold text-sm text-[#0A1633]">{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
