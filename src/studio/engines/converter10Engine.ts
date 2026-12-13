// Batch 5 — Converter & Calculator 10 Tools Exact Math Engine
// Zero fake numbers: NIST/SI conversion constants, real IANA timezone math,
// true leap-year calendar arithmetic, WHO BMI ranges, and exact reducing-balance EMI.

export type UnitCategoryId = 'length' | 'weight' | 'temperature' | 'volume' | 'area' | 'speed' | 'data';

export interface UnitDefinition {
  id: string;
  label: string;
  symbol: string;
  /** Factor to convert 1 unit -> base unit (not used for temperature) */
  toBase: number;
}

export const LENGTH_UNITS: UnitDefinition[] = [
  { id: 'm', label: 'Meter', symbol: 'm', toBase: 1 },
  { id: 'km', label: 'Kilometer', symbol: 'km', toBase: 1000 },
  { id: 'cm', label: 'Centimeter', symbol: 'cm', toBase: 0.01 },
  { id: 'mm', label: 'Millimeter', symbol: 'mm', toBase: 0.001 },
  { id: 'um', label: 'Micrometer', symbol: 'µm', toBase: 1e-6 },
  { id: 'mi', label: 'Mile', symbol: 'mi', toBase: 1609.344 },
  { id: 'yd', label: 'Yard', symbol: 'yd', toBase: 0.9144 },
  { id: 'ft', label: 'Foot', symbol: 'ft', toBase: 0.3048 },
  { id: 'in', label: 'Inch', symbol: 'in', toBase: 0.0254 },
  { id: 'nmi', label: 'Nautical Mile', symbol: 'nmi', toBase: 1852 },
];

export const WEIGHT_UNITS: UnitDefinition[] = [
  { id: 'kg', label: 'Kilogram', symbol: 'kg', toBase: 1 },
  { id: 'g', label: 'Gram', symbol: 'g', toBase: 0.001 },
  { id: 'mg', label: 'Milligram', symbol: 'mg', toBase: 1e-6 },
  { id: 't', label: 'Metric Ton', symbol: 't', toBase: 1000 },
  { id: 'lb', label: 'Pound', symbol: 'lbs', toBase: 0.45359237 },
  { id: 'oz', label: 'Ounce', symbol: 'oz', toBase: 0.028349523125 },
  { id: 'st', label: 'Stone', symbol: 'st', toBase: 6.35029318 },
  { id: 'uston', label: 'US Short Ton', symbol: 'US ton', toBase: 907.18474 },
];

export const TEMPERATURE_UNITS: UnitDefinition[] = [
  { id: 'c', label: 'Celsius', symbol: '°C', toBase: 1 },
  { id: 'f', label: 'Fahrenheit', symbol: '°F', toBase: 1 },
  { id: 'k', label: 'Kelvin', symbol: 'K', toBase: 1 },
  { id: 'r', label: 'Rankine', symbol: '°R', toBase: 1 },
];

export const VOLUME_UNITS: UnitDefinition[] = [
  { id: 'l', label: 'Liter', symbol: 'L', toBase: 1 },
  { id: 'ml', label: 'Milliliter', symbol: 'mL', toBase: 0.001 },
  { id: 'm3', label: 'Cubic Meter', symbol: 'm³', toBase: 1000 },
  { id: 'gal_us', label: 'US Gallon', symbol: 'gal', toBase: 3.785411784 },
  { id: 'qt_us', label: 'US Quart', symbol: 'qt', toBase: 0.946352946 },
  { id: 'pt_us', label: 'US Pint', symbol: 'pt', toBase: 0.473176473 },
  { id: 'cup_us', label: 'US Cup', symbol: 'cup', toBase: 0.2365882365 },
  { id: 'floz_us', label: 'US Fluid Ounce', symbol: 'fl oz', toBase: 0.0295735295625 },
];

export const AREA_UNITS: UnitDefinition[] = [
  { id: 'm2', label: 'Square Meter', symbol: 'm²', toBase: 1 },
  { id: 'km2', label: 'Square Kilometer', symbol: 'km²', toBase: 1e6 },
  { id: 'ft2', label: 'Square Foot', symbol: 'ft²', toBase: 0.09290304 },
  { id: 'yd2', label: 'Square Yard', symbol: 'yd²', toBase: 0.83612736 },
  { id: 'acre', label: 'Acre', symbol: 'ac', toBase: 4046.8564224 },
  { id: 'ha', label: 'Hectare', symbol: 'ha', toBase: 10000 },
  { id: 'mi2', label: 'Square Mile', symbol: 'mi²', toBase: 2589988.110336 },
];

export const SPEED_UNITS: UnitDefinition[] = [
  { id: 'mps', label: 'Meters / Second', symbol: 'm/s', toBase: 1 },
  { id: 'kmh', label: 'Kilometers / Hour', symbol: 'km/h', toBase: 1 / 3.6 },
  { id: 'mph', label: 'Miles / Hour', symbol: 'mph', toBase: 0.44704 },
  { id: 'knot', label: 'Knot', symbol: 'kn', toBase: 1852 / 3600 },
  { id: 'fps', label: 'Feet / Second', symbol: 'ft/s', toBase: 0.3048 },
];

export const DATA_UNITS: UnitDefinition[] = [
  { id: 'b', label: 'Byte', symbol: 'B', toBase: 1 },
  { id: 'kb', label: 'Kilobyte (KB)', symbol: 'KB', toBase: 1024 },
  { id: 'mb', label: 'Megabyte (MB)', symbol: 'MB', toBase: 1024 ** 2 },
  { id: 'gb', label: 'Gigabyte (GB)', symbol: 'GB', toBase: 1024 ** 3 },
  { id: 'tb', label: 'Terabyte (TB)', symbol: 'TB', toBase: 1024 ** 4 },
  { id: 'bit', label: 'Bit', symbol: 'b', toBase: 0.125 },
];

export const UNIT_CATEGORIES: Record<UnitCategoryId, { label: string; units: UnitDefinition[]; defaultFrom: string; defaultTo: string }> = {
  length: { label: 'Length', units: LENGTH_UNITS, defaultFrom: 'm', defaultTo: 'ft' },
  weight: { label: 'Weight / Mass', units: WEIGHT_UNITS, defaultFrom: 'kg', defaultTo: 'lb' },
  temperature: { label: 'Temperature', units: TEMPERATURE_UNITS, defaultFrom: 'c', defaultTo: 'f' },
  volume: { label: 'Volume', units: VOLUME_UNITS, defaultFrom: 'l', defaultTo: 'gal_us' },
  area: { label: 'Area', units: AREA_UNITS, defaultFrom: 'm2', defaultTo: 'ft2' },
  speed: { label: 'Speed', units: SPEED_UNITS, defaultFrom: 'kmh', defaultTo: 'mph' },
  data: { label: 'Digital Data', units: DATA_UNITS, defaultFrom: 'mb', defaultTo: 'gb' },
};

export function convertTemperature(value: number, from: string, to: string): number {
  if (!Number.isFinite(value)) return NaN;
  if (from === to) return value;

  let celsius: number;
  switch (from) {
    case 'c':
      celsius = value;
      break;
    case 'f':
      celsius = ((value - 32) * 5) / 9;
      break;
    case 'k':
      celsius = value - 273.15;
      break;
    case 'r':
      celsius = ((value - 491.67) * 5) / 9;
      break;
    default:
      return NaN;
  }

  switch (to) {
    case 'c':
      return celsius;
    case 'f':
      return (celsius * 9) / 5 + 32;
    case 'k':
      return celsius + 273.15;
    case 'r':
      return ((celsius + 273.15) * 9) / 5;
    default:
      return NaN;
  }
}

export function getTemperatureFormulaText(value: number, from: string, to: string, result: number): string {
  const v = formatSmartNumber(value);
  const r = formatSmartNumber(result);
  if (from === to) return `${v} = ${r}`;
  if (from === 'c' && to === 'f') return `(${v}°C × 9/5) + 32 = ${r}°F`;
  if (from === 'f' && to === 'c') return `(${v}°F − 32) × 5/9 = ${r}°C`;
  if (from === 'c' && to === 'k') return `${v}°C + 273.15 = ${r} K`;
  if (from === 'k' && to === 'c') return `${v} K − 273.15 = ${r}°C`;
  if (from === 'f' && to === 'k') return `((${v}°F − 32) × 5/9) + 273.15 = ${r} K`;
  if (from === 'k' && to === 'f') return `((${v} K − 273.15) × 9/5) + 32 = ${r}°F`;
  if (from === 'c' && to === 'r') return `(${v}°C + 273.15) × 9/5 = ${r}°R`;
  if (from === 'r' && to === 'c') return `(${v}°R − 491.67) × 5/9 = ${r}°C`;
  if (from === 'f' && to === 'r') return `${v}°F + 459.67 = ${r}°R`;
  if (from === 'r' && to === 'f') return `${v}°R − 459.67 = ${r}°F`;
  if (from === 'k' && to === 'r') return `${v} K × 9/5 = ${r}°R`;
  if (from === 'r' && to === 'k') return `${v}°R × 5/9 = ${r} K`;
  return `${v} → ${r}`;
}

export function convertUnitValue(
  value: number,
  category: UnitCategoryId,
  fromId: string,
  toId: string,
): number {
  if (!Number.isFinite(value)) return NaN;
  if (category === 'temperature') {
    return convertTemperature(value, fromId, toId);
  }
  const units = UNIT_CATEGORIES[category].units;
  const fromUnit = units.find((u) => u.id === fromId);
  const toUnit = units.find((u) => u.id === toId);
  if (!fromUnit || !toUnit) return NaN;
  return (value * fromUnit.toBase) / toUnit.toBase;
}

export function formatSmartNumber(value: number, maxDecimals = 6): string {
  if (!Number.isFinite(value)) return '—';
  if (Math.abs(value) < 1e-12) return '0';
  if (Math.abs(value) >= 1e12 || (Math.abs(value) > 0 && Math.abs(value) < 1e-6)) {
    return value.toExponential(4);
  }
  const fixed = Number(value.toFixed(maxDecimals));
  return fixed.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  });
}

/* ============================================================================
   2. CURRENCY CONVERTER (Live Free ExchangeRate-API — Zero API Key)
   ============================================================================ */
export interface CurrencyMeta {
  code: string;
  name: string;
  symbol: string;
}

export const CURRENCIES: CurrencyMeta[] = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$' },
  { code: 'MXN', name: 'Mexican Peso', symbol: 'MX$' },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: '﷼' },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$' },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$' },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr' },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R' },
  { code: 'RUB', name: 'Russian Ruble', symbol: '₽' },
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺' },
  { code: 'THB', name: 'Thai Baht', symbol: '฿' },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp' },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM' },
  { code: 'PHP', name: 'Philippine Peso', symbol: '₱' },
  { code: 'VND', name: 'Vietnamese Dong', symbol: '₫' },
  { code: 'PLN', name: 'Polish Zloty', symbol: 'zł' },
  { code: 'DKK', name: 'Danish Krone', symbol: 'kr' },
  { code: 'CZK', name: 'Czech Koruna', symbol: 'Kč' },
];

export interface LiveRatesPayload {
  base: string;
  rates: Record<string, number>;
  updatedUtc: string;
  provider: string;
}

const rateMemoryCache = new Map<string, { payload: LiveRatesPayload; fetchedAt: number }>();

export async function fetchLiveExchangeRates(baseCode: string): Promise<LiveRatesPayload> {
  const base = baseCode.toUpperCase();
  const cached = rateMemoryCache.get(base);
  if (cached && Date.now() - cached.fetchedAt < 10 * 60 * 1000) {
    return cached.payload;
  }

  // 1. Try server-side cached proxy (/api/exchange-rates)
  try {
    const resp = await fetch(`/api/exchange-rates?base=${encodeURIComponent(base)}`);
    if (resp.ok) {
      const json = await resp.json();
      if (json && json.rates && typeof json.rates === 'object' && Object.keys(json.rates).length > 10) {
        const payload: LiveRatesPayload = {
          base: json.base || base,
          rates: json.rates,
          updatedUtc: json.updatedUtc || new Date().toUTCString(),
          provider: json.provider || 'ExchangeRate-API (Live)',
        };
        rateMemoryCache.set(base, { payload, fetchedAt: Date.now() });
        return payload;
      }
    }
  } catch {
    // Fall through to direct public keyless endpoint
  }

  // 2. Direct keyless open.er-api.com fallback
  const directResp = await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(base)}`);
  if (!directResp.ok) {
    throw new Error('Could not reach live ExchangeRate-API. Please check your connection and try again.');
  }
  const data = await directResp.json();
  if (!data || data.result !== 'success' || !data.rates) {
    throw new Error('ExchangeRate-API returned an unexpected response.');
  }
  const payload: LiveRatesPayload = {
    base: data.base_code || base,
    rates: data.rates,
    updatedUtc: data.time_last_update_utc || new Date().toUTCString(),
    provider: 'open.er-api.com (Live)',
  };
  rateMemoryCache.set(base, { payload, fetchedAt: Date.now() });
  return payload;
}

/* ============================================================================
   6. TIMEZONE CONVERTER (Real IANA Intl.DateTimeFormat Engine)
   ============================================================================ */
export interface TimezoneOption {
  id: string;
  abbr: string;
  city: string;
  region: string;
}

export const MAJOR_TIMEZONES: TimezoneOption[] = [
  { id: 'Asia/Kolkata', abbr: 'IST', city: 'New Delhi / Mumbai', region: 'India' },
  { id: 'America/New_York', abbr: 'EST/EDT', city: 'New York / Toronto', region: 'US Eastern' },
  { id: 'America/Chicago', abbr: 'CST/CDT', city: 'Chicago / Dallas', region: 'US Central' },
  { id: 'America/Denver', abbr: 'MST/MDT', city: 'Denver / Phoenix', region: 'US Mountain' },
  { id: 'America/Los_Angeles', abbr: 'PST/PDT', city: 'Los Angeles / Seattle', region: 'US Pacific' },
  { id: 'UTC', abbr: 'UTC', city: 'Coordinated Universal Time', region: 'Global' },
  { id: 'Europe/London', abbr: 'GMT/BST', city: 'London', region: 'United Kingdom' },
  { id: 'Europe/Berlin', abbr: 'CET/CEST', city: 'Berlin / Frankfurt', region: 'Germany' },
  { id: 'Europe/Paris', abbr: 'CET/CEST', city: 'Paris', region: 'France' },
  { id: 'Asia/Dubai', abbr: 'GST', city: 'Dubai / Abu Dhabi', region: 'UAE' },
  { id: 'Asia/Singapore', abbr: 'SGT', city: 'Singapore', region: 'Singapore' },
  { id: 'Asia/Tokyo', abbr: 'JST', city: 'Tokyo / Osaka', region: 'Japan' },
  { id: 'Asia/Seoul', abbr: 'KST', city: 'Seoul', region: 'South Korea' },
  { id: 'Asia/Shanghai', abbr: 'CST', city: 'Beijing / Shanghai', region: 'China' },
  { id: 'Asia/Hong_Kong', abbr: 'HKT', city: 'Hong Kong', region: 'Hong Kong' },
  { id: 'Australia/Sydney', abbr: 'AEST/AEDT', city: 'Sydney / Melbourne', region: 'Australia' },
  { id: 'Pacific/Auckland', abbr: 'NZST/NZDT', city: 'Auckland', region: 'New Zealand' },
  { id: 'America/Sao_Paulo', abbr: 'BRT', city: 'São Paulo', region: 'Brazil' },
  { id: 'Europe/Moscow', abbr: 'MSK', city: 'Moscow', region: 'Russia' },
  { id: 'Africa/Johannesburg', abbr: 'SAST', city: 'Johannesburg', region: 'South Africa' },
  { id: 'Asia/Jakarta', abbr: 'WIB', city: 'Jakarta', region: 'Indonesia' },
  { id: 'Asia/Bangkok', abbr: 'ICT', city: 'Bangkok', region: 'Thailand' },
  { id: 'Asia/Karachi', abbr: 'PKT', city: 'Karachi / Lahore', region: 'Pakistan' },
  { id: 'Asia/Dhaka', abbr: 'BST', city: 'Dhaka', region: 'Bangladesh' },
];

/** Compute timezone offset in minutes relative to UTC for a given instant */
export function getTimezoneOffsetMinutes(date: Date, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const parts = dtf.formatToParts(date);
  const map: Record<string, number> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = Number(p.value);
  }
  const asUtc = Date.UTC(map.year, map.month - 1, map.day, map.hour === 24 ? 0 : map.hour, map.minute, map.second);
  const baseUtc = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds(),
  );
  return Math.round((asUtc - baseUtc) / 60000);
}

/** Convert a wall-clock YYYY-MM-DD + HH:MM in sourceTz into a real UTC Date instant */
export function zonedWallTimeToUtcDate(dateStr: string, timeStr: string, sourceTz: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  const guessUtc = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0));
  // Two-pass fixed-point iteration handles DST boundary jumps cleanly
  const off1 = getTimezoneOffsetMinutes(guessUtc, sourceTz);
  const pass1 = new Date(guessUtc.getTime() - off1 * 60000);
  const off2 = getTimezoneOffsetMinutes(pass1, sourceTz);
  return new Date(guessUtc.getTime() - off2 * 60000);
}

export function formatUtcOffset(minutes: number): string {
  const sign = minutes >= 0 ? '+' : '-';
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export interface ConvertedTimeResult {
  instant: Date;
  fromFormattedTime: string;
  fromFormattedDate: string;
  fromOffsetLabel: string;
  fromZoneShort: string;
  toFormattedTime: string;
  toFormattedTime24: string;
  toFormattedDate: string;
  toOffsetLabel: string;
  toZoneShort: string;
  diffMinutes: number;
  diffLabel: string;
  dayShiftLabel: string;
}

export function convertBetweenTimezones(
  dateStr: string,
  timeStr: string,
  fromTz: string,
  toTz: string,
): ConvertedTimeResult {
  const instant = zonedWallTimeToUtcDate(dateStr, timeStr, fromTz);
  const fromOff = getTimezoneOffsetMinutes(instant, fromTz);
  const toOff = getTimezoneOffsetMinutes(instant, toTz);
  const diffMinutes = toOff - fromOff;

  const fmtTime12 = (tz: string) =>
    new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(instant);

  const fmtTime24 = (tz: string) =>
    new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(instant);

  const fmtDate = (tz: string) =>
    new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(instant);

  const fmtIsoDate = (tz: string) =>
    new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(instant);

  const fmtZoneShort = (tz: string) => {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      timeZoneName: 'short',
    }).formatToParts(instant);
    return parts.find((p) => p.type === 'timeZoneName')?.value || tz;
  };

  const fromIso = fmtIsoDate(fromTz);
  const toIso = fmtIsoDate(toTz);
  const dayDelta = Math.round((Date.parse(toIso) - Date.parse(fromIso)) / 86400000);
  const dayShiftLabel =
    dayDelta === 0 ? 'Same Day' : dayDelta > 0 ? `+${dayDelta} Day (Next Day)` : `${dayDelta} Day (Previous Day)`;

  const absDiff = Math.abs(diffMinutes);
  const dh = Math.floor(absDiff / 60);
  const dm = absDiff % 60;
  const diffLabel =
    diffMinutes === 0
      ? 'Same time (0h difference)'
      : `${diffMinutes > 0 ? '+' : '-'}${dh}h${dm > 0 ? ` ${dm}m` : ''} (${diffMinutes > 0 ? 'ahead' : 'behind'})`;

  return {
    instant,
    fromFormattedTime: fmtTime12(fromTz),
    fromFormattedDate: fmtDate(fromTz),
    fromOffsetLabel: formatUtcOffset(fromOff),
    fromZoneShort: fmtZoneShort(fromTz),
    toFormattedTime: fmtTime12(toTz),
    toFormattedTime24: fmtTime24(toTz),
    toFormattedDate: fmtDate(toTz),
    toOffsetLabel: formatUtcOffset(toOff),
    toZoneShort: fmtZoneShort(toTz),
    diffMinutes,
    diffLabel,
    dayShiftLabel,
  };
}

/* ============================================================================
   7. DATE CALCULATOR (Exact Calendar Days, Business Days & Date Arithmetic)
   ============================================================================ */
export interface DateDifferenceResult {
  totalDays: number;
  years: number;
  months: number;
  days: number;
  weeks: number;
  remainingDaysAfterWeeks: number;
  businessDays: number;
  weekendDays: number;
  totalHours: number;
  totalMinutes: number;
  totalSeconds: number;
  isReversed: boolean;
}

function parseUtcYmd(ymd: string): Date {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
}

export function calculateDateDifference(
  startYmd: string,
  endYmd: string,
  includeEndDate = false,
): DateDifferenceResult | null {
  if (!startYmd || !endYmd) return null;
  const rawStart = parseUtcYmd(startYmd);
  const rawEnd = parseUtcYmd(endYmd);
  if (Number.isNaN(rawStart.getTime()) || Number.isNaN(rawEnd.getTime())) return null;

  const isReversed = rawEnd.getTime() < rawStart.getTime();
  const d1 = isReversed ? rawEnd : rawStart;
  const d2Base = isReversed ? rawStart : rawEnd;
  const d2 = includeEndDate ? new Date(d2Base.getTime() + 86400000) : d2Base;

  const totalDays = Math.round((d2.getTime() - d1.getTime()) / 86400000);

  // Exact calendar Years / Months / Days
  let years = d2.getUTCFullYear() - d1.getUTCFullYear();
  let months = d2.getUTCMonth() - d1.getUTCMonth();
  let days = d2.getUTCDate() - d1.getUTCDate();

  if (days < 0) {
    months -= 1;
    const prevMonthLastDay = new Date(Date.UTC(d2.getUTCFullYear(), d2.getUTCMonth(), 0)).getUTCDate();
    days += prevMonthLastDay;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  // Exact weekdays & weekend days count (O(1) math for large spans)
  const fullWeeks = Math.floor(totalDays / 7);
  const rem = totalDays % 7;
  let businessDays = fullWeeks * 5;
  let weekendDays = fullWeeks * 2;
  const startDow = d1.getUTCDay();
  for (let i = 0; i < rem; i++) {
    const dow = (startDow + i) % 7;
    if (dow === 0 || dow === 6) weekendDays += 1;
    else businessDays += 1;
  }

  return {
    totalDays,
    years,
    months,
    days,
    weeks: fullWeeks,
    remainingDaysAfterWeeks: rem,
    businessDays,
    weekendDays,
    totalHours: totalDays * 24,
    totalMinutes: totalDays * 1440,
    totalSeconds: totalDays * 86400,
    isReversed,
  };
}

export function addOrSubtractDate(
  startYmd: string,
  operation: 'add' | 'subtract',
  years: number,
  months: number,
  weeks: number,
  days: number,
): { isoDate: string; formatted: string; weekday: string; dayOfYear: number } | null {
  if (!startYmd) return null;
  const base = parseUtcYmd(startYmd);
  if (Number.isNaN(base.getTime())) return null;
  const sign = operation === 'add' ? 1 : -1;

  const targetYear = base.getUTCFullYear() + sign * Math.round(years || 0);
  const targetMonth = base.getUTCMonth() + sign * Math.round(months || 0);
  const origDay = base.getUTCDate();

  // Clamp day to last day of target month before adding weeks/days
  const tempFirst = new Date(Date.UTC(targetYear, targetMonth, 1));
  const maxDayInMonth = new Date(Date.UTC(tempFirst.getUTCFullYear(), tempFirst.getUTCMonth() + 1, 0)).getUTCDate();
  const clampedDay = Math.min(origDay, maxDayInMonth);

  const result = new Date(
    Date.UTC(
      tempFirst.getUTCFullYear(),
      tempFirst.getUTCMonth(),
      clampedDay + sign * (Math.round(weeks || 0) * 7 + Math.round(days || 0)),
    ),
  );

  const isoDate = result.toISOString().slice(0, 10);
  const formatted = new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(result);
  const weekday = new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    weekday: 'long',
  }).format(result);
  const yearStart = Date.UTC(result.getUTCFullYear(), 0, 1);
  const dayOfYear = Math.floor((result.getTime() - yearStart) / 86400000) + 1;

  return { isoDate, formatted, weekday, dayOfYear };
}

/* ============================================================================
   8. AGE CALCULATOR (Exact Leap-Year DOB -> Years / Months / Days)
   ============================================================================ */
export interface AgeCalculationResult {
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalWeeks: number;
  totalDays: number;
  totalHours: number;
  totalMinutes: number;
  bornWeekday: string;
  nextBirthdayMonths: number;
  nextBirthdayDays: number;
  nextBirthdayTotalDays: number;
  nextBirthdayWeekday: string;
  isBirthdayToday: boolean;
}

export function calculateExactAge(dobYmd: string, asOfYmd: string): AgeCalculationResult | null {
  if (!dobYmd || !asOfYmd) return null;
  const dob = parseUtcYmd(dobYmd);
  const asOf = parseUtcYmd(asOfYmd);
  if (Number.isNaN(dob.getTime()) || Number.isNaN(asOf.getTime())) return null;
  if (asOf.getTime() < dob.getTime()) return null;

  let years = asOf.getUTCFullYear() - dob.getUTCFullYear();
  let months = asOf.getUTCMonth() - dob.getUTCMonth();
  let days = asOf.getUTCDate() - dob.getUTCDate();

  if (days < 0) {
    months -= 1;
    const prevMonthDays = new Date(Date.UTC(asOf.getUTCFullYear(), asOf.getUTCMonth(), 0)).getUTCDate();
    days += prevMonthDays;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.round((asOf.getTime() - dob.getTime()) / 86400000);
  const totalMonths = years * 12 + months;
  const totalWeeks = Math.floor(totalDays / 7);

  // Next birthday calculation (handle Feb 29 cleanly)
  const buildBirthday = (yr: number) => {
    const m = dob.getUTCMonth();
    const d = dob.getUTCDate();
    const maxD = new Date(Date.UTC(yr, m + 1, 0)).getUTCDate();
    return new Date(Date.UTC(yr, m, Math.min(d, maxD)));
  };

  let nextBday = buildBirthday(asOf.getUTCFullYear());
  const isBirthdayToday = nextBday.getTime() === asOf.getTime();
  if (nextBday.getTime() <= asOf.getTime()) {
    nextBday = buildBirthday(asOf.getUTCFullYear() + 1);
  }

  const nextBirthdayTotalDays = isBirthdayToday
    ? 0
    : Math.round((nextBday.getTime() - asOf.getTime()) / 86400000);

  let nbMonths = nextBday.getUTCMonth() - asOf.getUTCMonth() + (nextBday.getUTCFullYear() - asOf.getUTCFullYear()) * 12;
  let nbDays = nextBday.getUTCDate() - asOf.getUTCDate();
  if (nbDays < 0) {
    nbMonths -= 1;
    const prevD = new Date(Date.UTC(nextBday.getUTCFullYear(), nextBday.getUTCMonth(), 0)).getUTCDate();
    nbDays += prevD;
  }

  const bornWeekday = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long' }).format(dob);
  const nextBirthdayWeekday = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long' }).format(nextBday);

  return {
    years,
    months,
    days,
    totalMonths,
    totalWeeks,
    totalDays,
    totalHours: totalDays * 24,
    totalMinutes: totalDays * 1440,
    bornWeekday,
    nextBirthdayMonths: isBirthdayToday ? 0 : nbMonths,
    nextBirthdayDays: isBirthdayToday ? 0 : nbDays,
    nextBirthdayTotalDays,
    nextBirthdayWeekday,
    isBirthdayToday,
  };
}

/* ============================================================================
   9. BMI CALCULATOR (Exact WHO Formula & Category Classification)
   ============================================================================ */
export interface BmiResult {
  bmi: number;
  category: 'Underweight' | 'Normal Weight' | 'Overweight' | 'Obese Class I' | 'Obese Class II' | 'Obese Class III';
  tone: 'info' | 'good' | 'warn' | 'alert';
  healthyMinKg: number;
  healthyMaxKg: number;
  healthyMinLbs: number;
  healthyMaxLbs: number;
  bmiPrime: number;
  ponderalIndex: number;
  weightDeltaKg: number;
  scalePercent: number;
}

export function calculateBmiExact(weightKg: number, heightCm: number): BmiResult | null {
  if (!Number.isFinite(weightKg) || !Number.isFinite(heightCm) || weightKg <= 0 || heightCm <= 0) {
    return null;
  }
  const hM = heightCm / 100;
  const bmi = weightKg / (hM * hM);
  const healthyMinKg = 18.5 * hM * hM;
  const healthyMaxKg = 24.9 * hM * hM;
  const KG_TO_LB = 1 / 0.45359237;

  let category: BmiResult['category'];
  let tone: BmiResult['tone'];
  if (bmi < 18.5) {
    category = 'Underweight';
    tone = 'info';
  } else if (bmi < 25) {
    category = 'Normal Weight';
    tone = 'good';
  } else if (bmi < 30) {
    category = 'Overweight';
    tone = 'warn';
  } else if (bmi < 35) {
    category = 'Obese Class I';
    tone = 'alert';
  } else if (bmi < 40) {
    category = 'Obese Class II';
    tone = 'alert';
  } else {
    category = 'Obese Class III';
    tone = 'alert';
  }

  let weightDeltaKg = 0;
  if (weightKg < healthyMinKg) weightDeltaKg = healthyMinKg - weightKg;
  else if (weightKg > healthyMaxKg) weightDeltaKg = healthyMaxKg - weightKg;

  // Map BMI 14..42 smoothly to 0..100% scale position
  const scalePercent = Math.max(0, Math.min(100, ((bmi - 14) / (42 - 14)) * 100));

  return {
    bmi,
    category,
    tone,
    healthyMinKg,
    healthyMaxKg,
    healthyMinLbs: healthyMinKg * KG_TO_LB,
    healthyMaxLbs: healthyMaxKg * KG_TO_LB,
    bmiPrime: bmi / 25,
    ponderalIndex: weightKg / (hM * hM * hM),
    weightDeltaKg,
    scalePercent,
  };
}

/* ============================================================================
   10. EMI CALCULATOR (Exact Reducing-Balance Formula + Amortization Schedule)
   ============================================================================ */
export interface AmortizationMonthRow {
  month: number;
  year: number;
  openingBalance: number;
  emi: number;
  principalPaid: number;
  interestPaid: number;
  closingBalance: number;
}

export interface AmortizationYearRow {
  year: number;
  openingBalance: number;
  principalPaid: number;
  interestPaid: number;
  totalPaid: number;
  closingBalance: number;
}

export interface EmiCalculationResult {
  principal: number;
  annualRate: number;
  totalMonths: number;
  emi: number;
  emiRounded: number;
  totalPayment: number;
  totalInterest: number;
  principalPercent: number;
  interestPercent: number;
  monthlySchedule: AmortizationMonthRow[];
  yearlySchedule: AmortizationYearRow[];
}

export function calculateEmiExact(
  principal: number,
  annualRatePercent: number,
  totalMonths: number,
): EmiCalculationResult {
  const P = Math.max(0, Number(principal) || 0);
  const annualRate = Math.max(0, Number(annualRatePercent) || 0);
  const n = Math.max(1, Math.min(600, Math.round(Number(totalMonths) || 1)));
  const r = annualRate / 12 / 100;

  // Standard reducing-balance EMI formula matching Calculator.net:
  // E = P * r * (1 + r)^n / ((1 + r)^n - 1)
  const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalPayment = emi * n;
  const totalInterest = Math.max(0, totalPayment - P);
  const principalPercent = totalPayment > 0 ? (P / totalPayment) * 100 : 100;
  const interestPercent = totalPayment > 0 ? (totalInterest / totalPayment) * 100 : 0;

  const monthlySchedule: AmortizationMonthRow[] = [];
  const yearlyMap = new Map<number, AmortizationYearRow>();
  let balance = P;

  for (let m = 1; m <= n; m++) {
    const yr = Math.ceil(m / 12);
    const openingBalance = balance;
    const interestPaid = openingBalance * r;
    const principalPaid = m === n ? openingBalance : Math.min(openingBalance, emi - interestPaid);
    const actualPayment = principalPaid + interestPaid;
    const closingBalance = Math.max(0, openingBalance - principalPaid);

    monthlySchedule.push({
      month: m,
      year: yr,
      openingBalance,
      emi: actualPayment,
      principalPaid,
      interestPaid,
      closingBalance,
    });

    const existingYr = yearlyMap.get(yr);
    if (!existingYr) {
      yearlyMap.set(yr, {
        year: yr,
        openingBalance,
        principalPaid,
        interestPaid,
        totalPaid: actualPayment,
        closingBalance,
      });
    } else {
      existingYr.principalPaid += principalPaid;
      existingYr.interestPaid += interestPaid;
      existingYr.totalPaid += actualPayment;
      existingYr.closingBalance = closingBalance;
    }

    balance = closingBalance;
  }

  return {
    principal: P,
    annualRate,
    totalMonths: n,
    emi,
    emiRounded: Math.round(emi),
    totalPayment,
    totalInterest,
    principalPercent,
    interestPercent,
    monthlySchedule,
    yearlySchedule: Array.from(yearlyMap.values()),
  };
}
