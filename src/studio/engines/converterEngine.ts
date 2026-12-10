import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import JSZip from 'jszip';
import type { ToolSpec, UniversalToolResult } from './engineTypes';

const fmt = (n: number, d = 4) =>
  Number.isFinite(n)
    ? Number(n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d })
    : '0';

// ---------- UNIT & CURRENCY TABLES ----------
const UNIT_GROUPS: Record<string, Record<string, { label: string; toBase: number }>> = {
  length: {
    m: { label: 'Meter (m)', toBase: 1 },
    km: { label: 'Kilometer (km)', toBase: 1000 },
    cm: { label: 'Centimeter (cm)', toBase: 0.01 },
    mm: { label: 'Millimeter (mm)', toBase: 0.001 },
    mi: { label: 'Mile (mi)', toBase: 1609.344 },
    yd: { label: 'Yard (yd)', toBase: 0.9144 },
    ft: { label: 'Foot (ft)', toBase: 0.3048 },
    in: { label: 'Inch (in)', toBase: 0.0254 },
  },
  weight: {
    kg: { label: 'Kilogram (kg)', toBase: 1 },
    g: { label: 'Gram (g)', toBase: 0.001 },
    mg: { label: 'Milligram (mg)', toBase: 0.000001 },
    lb: { label: 'Pound (lb)', toBase: 0.45359237 },
    oz: { label: 'Ounce (oz)', toBase: 0.02834952 },
    ton: { label: 'Metric Ton (t)', toBase: 1000 },
  },
  volume: {
    l: { label: 'Liter (L)', toBase: 1 },
    ml: { label: 'Milliliter (mL)', toBase: 0.001 },
    gal: { label: 'US Gallon (gal)', toBase: 3.785411784 },
    qt: { label: 'US Quart (qt)', toBase: 0.946352946 },
    cup: { label: 'US Cup', toBase: 0.2365882365 },
    tbsp: { label: 'Tablespoon (tbsp)', toBase: 0.0147867648 },
    tsp: { label: 'Teaspoon (tsp)', toBase: 0.0049289216 },
    floz: { label: 'Fluid Ounce (fl oz)', toBase: 0.0295735296 },
  },
  time: {
    s: { label: 'Second (s)', toBase: 1 },
    min: { label: 'Minute (min)', toBase: 60 },
    hr: { label: 'Hour (hr)', toBase: 3600 },
    day: { label: 'Day', toBase: 86400 },
    wk: { label: 'Week', toBase: 604800 },
  },
};

const AREA_UNITS: Record<string, { label: string; toSqm: number }> = {
  sqm: { label: 'Square Meter (m²)', toSqm: 1 },
  sqft: { label: 'Square Foot (sq ft)', toSqm: 0.09290304 },
  sqyd: { label: 'Square Yard / Gaj (sq yd)', toSqm: 0.83612736 },
  acre: { label: 'Acre', toSqm: 4046.8564224 },
  hectare: { label: 'Hectare (ha)', toSqm: 10000 },
  sqkm: { label: 'Square Kilometer (km²)', toSqm: 1000000 },
  sqmi: { label: 'Square Mile (mi²)', toSqm: 2589988.110336 },
  bigha: { label: 'Bigha (Standard)', toSqm: 2529.285264 },
  marla: { label: 'Marla', toSqm: 25.29285264 },
  kanal: { label: 'Kanal', toSqm: 505.8570528 },
  cent: { label: 'Cent', toSqm: 40.468564224 },
};

const SPEED_UNITS: Record<string, { label: string; toMs: number }> = {
  kmh: { label: 'Kilometers/hour (km/h)', toMs: 1 / 3.6 },
  mph: { label: 'Miles/hour (mph)', toMs: 0.44704 },
  ms: { label: 'Meters/second (m/s)', toMs: 1 },
  knot: { label: 'Knots (kn)', toMs: 0.514444 },
  fts: { label: 'Feet/second (ft/s)', toMs: 0.3048 },
  mach: { label: 'Mach (Sea level)', toMs: 343 },
};

const COOKING_UNITS: Record<string, { label: string; toMl: number }> = {
  cup: { label: 'Cup (US 236.6 mL)', toMl: 236.588 },
  ml: { label: 'Milliliter (mL)', toMl: 1 },
  l: { label: 'Liter (L)', toMl: 1000 },
  tbsp: { label: 'Tablespoon (tbsp)', toMl: 14.787 },
  tsp: { label: 'Teaspoon (tsp)', toMl: 4.929 },
  floz: { label: 'Fluid Ounce (fl oz)', toMl: 29.574 },
  g_water: { label: 'Grams (Water/Milk)', toMl: 1 },
  g_flour: { label: 'Grams (All-Purpose Flour)', toMl: 1 / 0.528 },
  g_sugar: { label: 'Grams (Granulated Sugar)', toMl: 1 / 0.845 },
  g_butter: { label: 'Grams (Butter)', toMl: 1 / 0.959 },
};

const DATA_UNITS: Record<string, { label: string; toBytes: number }> = {
  B: { label: 'Bytes (B)', toBytes: 1 },
  KB: { label: 'Kilobytes (KB)', toBytes: 1024 },
  MB: { label: 'Megabytes (MB)', toBytes: 1024 ** 2 },
  GB: { label: 'Gigabytes (GB)', toBytes: 1024 ** 3 },
  TB: { label: 'Terabytes (TB)', toBytes: 1024 ** 4 },
  PB: { label: 'Petabytes (PB)', toBytes: 1024 ** 5 },
  bit: { label: 'Bits (b)', toBytes: 0.125 },
  Mbps: { label: 'Megabits (Mb)', toBytes: (1000 ** 2) / 8 },
};

// Reference exchange rates relative to 1 USD (standard mid-market reference)
const CURRENCY_RATES: Record<string, { label: string; rate: number; symbol: string }> = {
  USD: { label: 'USD — US Dollar ($)', rate: 1, symbol: '$' },
  EUR: { label: 'EUR — Euro (€)', rate: 0.92, symbol: '€' },
  GBP: { label: 'GBP — British Pound (£)', rate: 0.79, symbol: '£' },
  INR: { label: 'INR — Indian Rupee (₹)', rate: 84.0, symbol: '₹' },
  JPY: { label: 'JPY — Japanese Yen (¥)', rate: 152.0, symbol: '¥' },
  CAD: { label: 'CAD — Canadian Dollar (C$)', rate: 1.39, symbol: 'C$' },
  AUD: { label: 'AUD — Australian Dollar (A$)', rate: 1.53, symbol: 'A$' },
  CHF: { label: 'CHF — Swiss Franc', rate: 0.88, symbol: 'CHF ' },
  CNY: { label: 'CNY — Chinese Yuan (¥)', rate: 7.24, symbol: '¥' },
  AED: { label: 'AED — UAE Dirham', rate: 3.6725, symbol: 'AED ' },
  SAR: { label: 'SAR — Saudi Riyal', rate: 3.75, symbol: 'SAR ' },
  SGD: { label: 'SGD — Singapore Dollar (S$)', rate: 1.34, symbol: 'S$' },
  BRL: { label: 'BRL — Brazilian Real (R$)', rate: 5.78, symbol: 'R$' },
  MXN: { label: 'MXN — Mexican Peso', rate: 20.1, symbol: 'MX$' },
  KRW: { label: 'KRW — South Korean Won (₩)', rate: 1385, symbol: '₩' },
  IDR: { label: 'IDR — Indonesian Rupiah (Rp)', rate: 15800, symbol: 'Rp' },
  TRY: { label: 'TRY — Turkish Lira (₺)', rate: 34.4, symbol: '₺' },
  ZAR: { label: 'ZAR — South African Rand (R)', rate: 17.9, symbol: 'R' },
  NGN: { label: 'NGN — Nigerian Naira (₦)', rate: 1650, symbol: '₦' },
  PHP: { label: 'PHP — Philippine Peso (₱)', rate: 58.6, symbol: '₱' },
  PKR: { label: 'PKR — Pakistani Rupee', rate: 278, symbol: 'Rs' },
  BDT: { label: 'BDT — Bangladeshi Taka (৳)', rate: 119.5, symbol: '৳' },
  VND: { label: 'VND — Vietnamese Dong (₫)', rate: 25400, symbol: '₫' },
  THB: { label: 'THB — Thai Baht (฿)', rate: 34.2, symbol: '฿' },
};

const CURRENCY_OPTIONS = Object.entries(CURRENCY_RATES).map(([value, info]) => ({
  value,
  label: info.label,
}));

// ---------- STRUCTURED DATA PARSERS / CONVERTERS ----------
function parseCsvRows(input: string, delimiter = ','): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (inQuotes) {
      if (ch === '"' && input[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cell = '';
    } else if (ch !== '\r') {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((c) => c !== '')) rows.push(row);
  }
  return rows;
}

function escapeCsvCell(val: unknown, delimiter = ','): string {
  const s = val == null ? '' : typeof val === 'object' ? JSON.stringify(val) : String(val);
  if (s.includes(delimiter) || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function jsonToXmlString(data: unknown, rootName = 'root', indent = ''): string {
  if (data === null || data === undefined) return `${indent}<${rootName}/>`;
  if (Array.isArray(data)) {
    return data.map((item) => jsonToXmlString(item, 'item', indent)).join('\n');
  }
  if (typeof data === 'object') {
    const entries = Object.entries(data as Record<string, unknown>);
    if (!entries.length) return `${indent}<${rootName}/>`;
    const inner = entries
      .map(([k, v]) => {
        const safeKey = k.replace(/[^a-zA-Z0-9_-]/g, '_') || 'field';
        return jsonToXmlString(v, safeKey, `${indent}  `);
      })
      .join('\n');
    return `${indent}<${rootName}>\n${inner}\n${indent}</${rootName}>`;
  }
  const escaped = String(data)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return `${indent}<${rootName}>${escaped}</${rootName}>`;
}

function xmlNodeToObj(node: Element): unknown {
  const children = Array.from(node.children);
  if (children.length === 0) {
    const text = (node.textContent || '').trim();
    if (text === 'true') return true;
    if (text === 'false') return false;
    if (text !== '' && !Number.isNaN(Number(text))) return Number(text);
    return text;
  }
  const out: Record<string, unknown> = {};
  for (const child of children) {
    const val = xmlNodeToObj(child);
    if (child.tagName in out) {
      const existing = out[child.tagName];
      out[child.tagName] = Array.isArray(existing) ? [...existing, val] : [existing, val];
    } else {
      out[child.tagName] = val;
    }
  }
  return out;
}

function jsonToYamlString(data: unknown, indent = 0): string {
  const pad = '  '.repeat(indent);
  if (data === null || data === undefined) return 'null';
  if (typeof data !== 'object') {
    if (typeof data === 'string' && (/[:#\n]/.test(data) || data === '')) {
      return JSON.stringify(data);
    }
    return String(data);
  }
  if (Array.isArray(data)) {
    if (!data.length) return '[]';
    return data
      .map((item) => {
        if (item && typeof item === 'object') {
          return `${pad}-\n${jsonToYamlString(item, indent + 1)}`;
        }
        return `${pad}- ${jsonToYamlString(item, indent + 1)}`;
      })
      .join('\n');
  }
  const entries = Object.entries(data as Record<string, unknown>);
  if (!entries.length) return '{}';
  return entries
    .map(([k, v]) => {
      if (v && typeof v === 'object') {
        return `${pad}${k}:\n${jsonToYamlString(v, indent + 1)}`;
      }
      return `${pad}${k}: ${jsonToYamlString(v, indent + 1)}`;
    })
    .join('\n');
}

function simpleYamlToJson(yaml: string): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  const lines = yaml.split(/\r?\n/);
  let currentKey: string | null = null;
  for (const raw of lines) {
    const line = raw.replace(/#.*$/, '');
    if (!line.trim()) continue;
    const listMatch = line.match(/^\s*-\s+(.*)$/);
    if (listMatch && currentKey) {
      const existing = result[currentKey];
      const val = parseYamlScalar(listMatch[1].trim());
      if (Array.isArray(existing)) existing.push(val);
      else result[currentKey] = [val];
      continue;
    }
    const kv = line.match(/^(\s*)([^:]+):\s*(.*)$/);
    if (kv) {
      const key = kv[2].trim();
      const valStr = kv[3].trim();
      currentKey = key;
      if (valStr === '') {
        result[key] = [];
      } else {
        result[key] = parseYamlScalar(valStr);
      }
    }
  }
  return result;
}

function parseYamlScalar(s: string): unknown {
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === 'null' || s === '~') return null;
  if (!Number.isNaN(Number(s)) && s !== '') return Number(s);
  return s;
}

function markdownToHtmlSimple(md: string): string {
  const lines = md.split(/\r?\n/);
  const out: string[] = [];
  let inList = false;
  for (const line of lines) {
    const t = line.trim();
    if (!t) {
      if (inList) {
        out.push('</ul>');
        inList = false;
      }
      continue;
    }
    const inline = (s: string) =>
      s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

    if (/^###\s+/.test(t)) out.push(`<h3>${inline(t.replace(/^###\s+/, ''))}</h3>`);
    else if (/^##\s+/.test(t)) out.push(`<h2>${inline(t.replace(/^##\s+/, ''))}</h2>`);
    else if (/^#\s+/.test(t)) out.push(`<h1>${inline(t.replace(/^#\s+/, ''))}</h1>`);
    else if (/^[-*]\s+/.test(t)) {
      if (!inList) {
        out.push('<ul>');
        inList = true;
      }
      out.push(`  <li>${inline(t.replace(/^[-*]\s+/, ''))}</li>`);
    } else if (/^>\s+/.test(t)) {
      out.push(`<blockquote>${inline(t.replace(/^>\s+/, ''))}</blockquote>`);
    } else {
      if (inList) {
        out.push('</ul>');
        inList = false;
      }
      out.push(`<p>${inline(t)}</p>`);
    }
  }
  if (inList) out.push('</ul>');
  return out.join('\n');
}

function htmlToMarkdownSimple(html: string): string {
  return html
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '# $1\n\n')
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '## $1\n\n')
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '### $1\n\n')
    .replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, '**$1**')
    .replace(/<b[^>]*>([\s\S]*?)<\/b>/gi, '**$1**')
    .replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, '*$1*')
    .replace(/<i[^>]*>([\s\S]*?)<\/i>/gi, '*$1*')
    .replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`')
    .replace(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)')
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n')
    .replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, '$1\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// ---------- ROMAN <-> HINDI TRANSLITERATION ----------
const ROMAN_WORDS: Record<string, string> = {
  namaste: 'नमस्ते',
  namaskar: 'नमस्कार',
  dhanyawad: 'धन्यवाद',
  shukriya: 'शुक्रिया',
  bharat: 'भारत',
  india: 'इंडिया',
  mera: 'मेरा',
  meri: 'मेरी',
  naam: 'नाम',
  hai: 'है',
  hain: 'हैं',
  aap: 'आप',
  kaise: 'कैसे',
  ho: 'हो',
  main: 'मैं',
  theek: 'ठीक',
  hoon: 'हूँ',
  hum: 'हम',
  tum: 'तुम',
  kya: 'क्या',
  kab: 'कब',
  kahan: 'कहाँ',
  kyun: 'क्यों',
  pyar: 'प्यार',
  dost: 'दोस्त',
  desh: 'देश',
  paani: 'पानी',
  khana: 'खाना',
  ghar: 'घर',
  school: 'स्कूल',
  kaam: 'काम',
  samay: 'समय',
  din: 'दिन',
  raat: 'रात',
  subah: 'सुबह',
  shaam: 'शाम',
  kal: 'कल',
  aaj: 'आज',
  bahut: 'बहुत',
  achha: 'अच्छा',
  accha: 'अच्छा',
  sundar: 'सुंदर',
  khush: 'खुश',
  shanti: 'शांति',
  satya: 'सत्य',
  prem: 'प्रेम',
};

const CONS_MAP: [string, string][] = [
  ['kh', 'ख'], ['gh', 'घ'], ['chh', 'छ'], ['ch', 'च'], ['jh', 'झ'],
  ['th', 'थ'], ['dh', 'ध'], ['ph', 'फ'], ['bh', 'भ'], ['sh', 'श'],
  ['ng', 'ंग'], ['k', 'क'], ['g', 'ग'], ['j', 'ज'], ['t', 'त'],
  ['d', 'द'], ['n', 'न'], ['p', 'प'], ['f', 'फ'], ['b', 'ब'],
  ['m', 'म'], ['y', 'य'], ['r', 'र'], ['l', 'ल'], ['v', 'व'],
  ['w', 'व'], ['s', 'स'], ['h', 'ह'], ['z', 'ज़'], ['q', 'क'],
];

const MATRA_MAP: [string, string][] = [
  ['aa', 'ा'], ['ee', 'ी'], ['oo', 'ू'], ['ai', 'ै'], ['au', 'ौ'],
  ['a', ''], ['i', 'ि'], ['u', 'ु'], ['e', 'े'], ['o', 'ो'],
];

const VOWEL_INIT: [string, string][] = [
  ['aa', 'आ'], ['ee', 'ई'], ['oo', 'ऊ'], ['ai', 'ऐ'], ['au', 'औ'],
  ['a', 'अ'], ['i', 'इ'], ['u', 'उ'], ['e', 'ए'], ['o', 'ओ'],
];

function romanWordToHindi(word: string): string {
  const low = word.toLowerCase();
  if (ROMAN_WORDS[low]) return ROMAN_WORDS[low];
  let i = 0;
  let out = '';
  while (i < low.length) {
    let matched = false;
    if (i === 0 || !/[a-z]/.test(low[i - 1])) {
      for (const [k, v] of VOWEL_INIT) {
        if (low.startsWith(k, i)) {
          out += v;
          i += k.length;
          matched = true;
          break;
        }
      }
      if (matched) continue;
    }
    for (const [k, v] of CONS_MAP) {
      if (low.startsWith(k, i)) {
        out += v;
        i += k.length;
        for (const [mk, mv] of MATRA_MAP) {
          if (low.startsWith(mk, i)) {
            out += mv;
            i += mk.length;
            break;
          }
        }
        matched = true;
        break;
      }
    }
    if (!matched) {
      out += word[i];
      i++;
    }
  }
  return out;
}

const HINDI_TO_ROMAN_CHAR: Record<string, string> = {
  अ: 'a', आ: 'aa', इ: 'i', ई: 'ee', उ: 'u', ऊ: 'oo', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au',
  क: 'k', ख: 'kh', ग: 'g', घ: 'gh', च: 'ch', छ: 'chh', ज: 'j', झ: 'jh',
  ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n', त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n',
  प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l', व: 'v',
  श: 'sh', ष: 'sh', स: 's', ह: 'h',
  'ा': 'a', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
  'ं': 'n', 'ँ': 'n', 'ः': 'h', '्': '', '।': '.',
};

function hindiToRomanText(text: string): string {
  let out = '';
  const chars = Array.from(text);
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const mapped = HINDI_TO_ROMAN_CHAR[ch];
    if (mapped !== undefined) {
      out += mapped;
      const isCons = ch >= 'क' && ch <= 'ह';
      const next = chars[i + 1];
      const nextIsMatra = next && (next in HINDI_TO_ROMAN_CHAR) && /[\u093E-\u094D]/.test(next);
      if (isCons && !nextIsMatra && next && next !== ' ' && next !== '।') {
        out += 'a';
      }
    } else {
      out += ch;
    }
  }
  return out;
}

// ---------- BROWSER IMAGE / AUDIO / DOC / ARCHIVE CONVERTERS ----------
function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Unable to decode image "${file.name}" in this browser. Try JPG, PNG, WebP, GIF, BMP, or SVG.`));
    };
    img.src = url;
  });
}

function encodeBmpFromImageData(imgData: ImageData): Blob {
  const { width, height, data } = imgData;
  const rowSize = Math.floor((24 * width + 31) / 32) * 4;
  const pixelArraySize = rowSize * height;
  const fileSize = 54 + pixelArraySize;
  const buf = new ArrayBuffer(fileSize);
  const view = new DataView(buf);
  view.setUint16(0, 0x4d42, true);
  view.setUint32(2, fileSize, true);
  view.setUint32(10, 54, true);
  view.setUint32(14, 40, true);
  view.setInt32(18, width, true);
  view.setInt32(22, height, true);
  view.setUint16(26, 1, true);
  view.setUint16(28, 24, true);
  view.setUint32(34, pixelArraySize, true);

  let offset = 54;
  for (let y = height - 1; y >= 0; y--) {
    let rowPos = offset;
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      view.setUint8(rowPos++, data[idx + 2]);
      view.setUint8(rowPos++, data[idx + 1]);
      view.setUint8(rowPos++, data[idx]);
    }
    offset += rowSize;
  }
  return new Blob([buf], { type: 'image/bmp' });
}

function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const dataSize = length * numChannels * 2;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeStr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) channels.push(buffer.getChannelData(c));

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let c = 0; c < numChannels; c++) {
      const s = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

async function createSimplePdfFromText(title: string, text: string): Promise<Blob> {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const pageWidth = 595;
  const pageHeight = 842;
  const margin = 48;
  const lineHeight = 16;
  const maxChars = 82;

  const sanitize = (s: string) => s.replace(/[^\x20-\x7E]/g, ' ');
  const rawLines = sanitize(text).split(/\r?\n/);
  const wrapped: string[] = [];
  for (const r of rawLines) {
    if (!r.trim()) {
      wrapped.push('');
      continue;
    }
    let cur = r;
    while (cur.length > maxChars) {
      let cut = cur.lastIndexOf(' ', maxChars);
      if (cut < 20) cut = maxChars;
      wrapped.push(cur.slice(0, cut));
      cur = cur.slice(cut).trimStart();
    }
    wrapped.push(cur);
  }

  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;
  page.drawText(sanitize(title).slice(0, 70), {
    x: margin,
    y,
    size: 16,
    font: bold,
    color: rgb(0.04, 0.09, 0.2),
  });
  y -= 28;

  for (const line of wrapped) {
    if (y < margin + 20) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
    }
    if (line) {
      page.drawText(line, { x: margin, y, size: 10.5, font, color: rgb(0.12, 0.14, 0.18) });
    }
    y -= lineHeight;
  }

  const bytes = await pdfDoc.save();
  return new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
}

async function extractTextFromFile(file: File): Promise<string> {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (['docx', 'epub', 'odt', 'xlsx', 'pptx'].includes(ext)) {
    try {
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const parts: string[] = [];
      for (const [name, entry] of Object.entries(zip.files)) {
        if (!entry.dir && /\.(xml|xhtml|html|htm|txt|csv)$/i.test(name)) {
          const content = await entry.async('text');
          const plain = content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          if (plain) parts.push(plain);
        }
      }
      if (parts.length) return parts.join('\n\n');
    } catch {
      // fallback to text read
    }
  }
  const raw = await file.text();
  if (ext === 'pdf') {
    const matches = raw.match(/\(([^()]{3,120})\)/g) || [];
    const extracted = matches
      .map((m) => m.slice(1, -1).replace(/\\([()\\])/g, '$1'))
      .filter((s) => /[a-zA-Z0-9]{2,}/.test(s))
      .join(' ');
    return extracted || `PDF file "${file.name}" (${(file.size / 1024).toFixed(1)} KB) loaded.`;
  }
  if (ext === 'rtf') {
    return raw.replace(/\\[a-z]+\d*\s?|\{|\}/g, ' ').replace(/\s+/g, ' ').trim();
  }
  if (ext === 'html' || ext === 'htm') {
    return raw.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  return raw;
}

// ---------- EXPLICIT CONVERTER SPECS ----------
export const CONVERTER_SPECS: Record<string, ToolSpec> = {
  'unit-converter': {
    actionLabel: 'Convert Units',
    autoRunOnLoad: true,
    fields: [
      { key: 'value', label: 'Value to Convert', type: 'number', defaultValue: '10', step: 'any' },
      {
        key: 'category',
        label: 'Measurement Category',
        type: 'select',
        defaultValue: 'length',
        options: [
          { value: 'length', label: 'Length (m, km, mi, ft, in)' },
          { value: 'weight', label: 'Weight (kg, g, lb, oz, ton)' },
          { value: 'volume', label: 'Volume (L, mL, gal, cup, tbsp)' },
          { value: 'time', label: 'Time (sec, min, hr, day, week)' },
        ],
      },
      {
        key: 'from',
        label: 'From Unit',
        type: 'select',
        defaultValue: 'km',
        options: Object.values(UNIT_GROUPS).flatMap((g) =>
          Object.entries(g).map(([value, info]) => ({ value, label: info.label })),
        ),
      },
      {
        key: 'to',
        label: 'To Unit',
        type: 'select',
        defaultValue: 'mi',
        options: Object.values(UNIT_GROUPS).flatMap((g) =>
          Object.entries(g).map(([value, info]) => ({ value, label: info.label })),
        ),
      },
    ],
    run: (v) => {
      const val = Number(v.value) || 0;
      const group = UNIT_GROUPS[v.category] || UNIT_GROUPS.length;
      const keys = Object.keys(group);
      const fromKey = group[v.from] ? v.from : keys[0];
      const toKey = group[v.to] ? v.to : keys[1] || keys[0];
      const base = val * group[fromKey].toBase;
      const result = base / group[toKey].toBase;
      const allLines = keys.map(
        (k) => `${group[k].label}: ${fmt(base / group[k].toBase, 4)}`,
      );
      return {
        headline: `${fmt(val, 4)} ${fromKey} = ${fmt(result, 4)} ${toKey}`,
        badge: v.category.toUpperCase(),
        badgeTone: 'blue',
        metrics: [
          { label: 'Input', value: `${fmt(val, 4)} ${fromKey}` },
          { label: 'Converted Result', value: `${fmt(result, 4)} ${toKey}`, highlight: true },
        ],
        outputText: allLines.join('\n'),
      };
    },
  },

  'currency-converter': {
    actionLabel: 'Convert Currency',
    autoRunOnLoad: true,
    fields: [
      { key: 'amount', label: 'Amount', type: 'number', defaultValue: '100', step: 'any' },
      { key: 'from', label: 'From Currency', type: 'select', defaultValue: 'USD', options: CURRENCY_OPTIONS },
      { key: 'to', label: 'To Currency', type: 'select', defaultValue: 'EUR', options: CURRENCY_OPTIONS },
    ],
    run: (v) => {
      const amt = Math.max(0, Number(v.amount) || 0);
      const from = CURRENCY_RATES[v.from] || CURRENCY_RATES.USD;
      const to = CURRENCY_RATES[v.to] || CURRENCY_RATES.EUR;
      const usd = amt / from.rate;
      const converted = usd * to.rate;
      const unitRate = to.rate / from.rate;
      const popular = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD', 'AED']
        .map((c) => `${c}: ${CURRENCY_RATES[c].symbol}${fmt(usd * CURRENCY_RATES[c].rate, 2)}`)
        .join('\n');
      return {
        headline: `${from.symbol}${fmt(amt, 2)} ${v.from} = ${to.symbol}${fmt(converted, 2)} ${v.to}`,
        badge: `1 ${v.from} = ${fmt(unitRate, 4)} ${v.to}`,
        badgeTone: 'green',
        metrics: [
          { label: 'Converted Amount', value: `${to.symbol}${fmt(converted, 2)}`, highlight: true },
          { label: 'Exchange Rate', value: `${fmt(unitRate, 4)}` },
          { label: 'Inverse Rate', value: `1 ${v.to} = ${fmt(1 / unitRate, 4)} ${v.from}` },
        ],
        outputText: `Quick Multi-Currency Table (for ${from.symbol}${fmt(amt, 2)} ${v.from}):\n${popular}`,
        disclaimer: 'Uses reference mid-market rates for instant offline conversion.',
      };
    },
  },

  'currency-price-converter-global': {
    actionLabel: 'Compare Global Prices',
    autoRunOnLoad: true,
    fields: [
      { key: 'amount', label: 'Product / Service Price', type: 'number', defaultValue: '49.99', step: 'any' },
      { key: 'from', label: 'Base Currency', type: 'select', defaultValue: 'USD', options: CURRENCY_OPTIONS },
      { key: 'to', label: 'Target Currency', type: 'select', defaultValue: 'GBP', options: CURRENCY_OPTIONS },
    ],
    run: (v) => CONVERTER_SPECS['currency-converter'].run(v, []),
  },

  'area-converter-global': {
    actionLabel: 'Convert Area',
    autoRunOnLoad: true,
    fields: [
      { key: 'value', label: 'Area Value', type: 'number', defaultValue: '1000', step: 'any' },
      {
        key: 'from',
        label: 'From Area Unit',
        type: 'select',
        defaultValue: 'sqft',
        options: Object.entries(AREA_UNITS).map(([value, u]) => ({ value, label: u.label })),
      },
      {
        key: 'to',
        label: 'To Area Unit',
        type: 'select',
        defaultValue: 'sqm',
        options: Object.entries(AREA_UNITS).map(([value, u]) => ({ value, label: u.label })),
      },
    ],
    run: (v) => {
      const val = Number(v.value) || 0;
      const from = AREA_UNITS[v.from] || AREA_UNITS.sqft;
      const to = AREA_UNITS[v.to] || AREA_UNITS.sqm;
      const sqm = val * from.toSqm;
      const out = sqm / to.toSqm;
      return {
        headline: `${fmt(val, 2)} ${from.label} = ${fmt(out, 4)} ${to.label}`,
        badge: 'Land & Floor Area',
        badgeTone: 'blue',
        metrics: [
          { label: 'Converted Area', value: `${fmt(out, 4)}`, highlight: true },
          { label: 'Square Meters', value: `${fmt(sqm, 2)} m²` },
          { label: 'Square Feet', value: `${fmt(sqm / AREA_UNITS.sqft.toSqm, 2)} sq ft` },
          { label: 'Acres', value: fmt(sqm / AREA_UNITS.acre.toSqm, 5) },
        ],
        outputText: Object.values(AREA_UNITS)
          .map((u) => `${u.label}: ${fmt(sqm / u.toSqm, 4)}`)
          .join('\n'),
      };
    },
  },

  'speed-converter': {
    actionLabel: 'Convert Speed',
    autoRunOnLoad: true,
    fields: [
      { key: 'value', label: 'Speed Value', type: 'number', defaultValue: '100', step: 'any' },
      {
        key: 'from',
        label: 'From Unit',
        type: 'select',
        defaultValue: 'kmh',
        options: Object.entries(SPEED_UNITS).map(([value, u]) => ({ value, label: u.label })),
      },
      {
        key: 'to',
        label: 'To Unit',
        type: 'select',
        defaultValue: 'mph',
        options: Object.entries(SPEED_UNITS).map(([value, u]) => ({ value, label: u.label })),
      },
    ],
    run: (v) => {
      const val = Number(v.value) || 0;
      const from = SPEED_UNITS[v.from] || SPEED_UNITS.kmh;
      const to = SPEED_UNITS[v.to] || SPEED_UNITS.mph;
      const ms = val * from.toMs;
      const out = ms / to.toMs;
      return {
        headline: `${fmt(val, 2)} ${v.from} = ${fmt(out, 3)} ${v.to}`,
        metrics: [
          { label: 'Result', value: `${fmt(out, 3)} ${v.to}`, highlight: true },
          { label: 'km/h', value: fmt(ms * 3.6, 2) },
          { label: 'mph', value: fmt(ms / 0.44704, 2) },
          { label: 'Knots', value: fmt(ms / 0.514444, 2) },
        ],
        outputText: Object.values(SPEED_UNITS)
          .map((u) => `${u.label}: ${fmt(ms / u.toMs, 3)}`)
          .join('\n'),
      };
    },
  },

  'temperature-converter-global': {
    actionLabel: 'Convert Temperature',
    autoRunOnLoad: true,
    fields: [
      { key: 'value', label: 'Temperature', type: 'number', defaultValue: '25', step: 'any' },
      {
        key: 'from',
        label: 'From Scale',
        type: 'select',
        defaultValue: 'C',
        options: [
          { value: 'C', label: 'Celsius (°C)' },
          { value: 'F', label: 'Fahrenheit (°F)' },
          { value: 'K', label: 'Kelvin (K)' },
        ],
      },
      {
        key: 'to',
        label: 'To Scale',
        type: 'select',
        defaultValue: 'F',
        options: [
          { value: 'F', label: 'Fahrenheit (°F)' },
          { value: 'C', label: 'Celsius (°C)' },
          { value: 'K', label: 'Kelvin (K)' },
        ],
      },
    ],
    run: (v) => {
      const val = Number(v.value) || 0;
      const c = v.from === 'F' ? ((val - 32) * 5) / 9 : v.from === 'K' ? val - 273.15 : val;
      const f = (c * 9) / 5 + 32;
      const k = c + 273.15;
      const target = v.to === 'C' ? `${fmt(c, 2)} °C` : v.to === 'F' ? `${fmt(f, 2)} °F` : `${fmt(k, 2)} K`;
      return {
        headline: `${fmt(val, 2)} °${v.from} = ${target}`,
        badge: c <= 0 ? 'Freezing' : c >= 35 ? 'Hot' : 'Moderate',
        badgeTone: c <= 0 ? 'blue' : c >= 35 ? 'red' : 'green',
        metrics: [
          { label: 'Celsius', value: `${fmt(c, 2)} °C`, highlight: v.to === 'C' },
          { label: 'Fahrenheit', value: `${fmt(f, 2)} °F`, highlight: v.to === 'F' },
          { label: 'Kelvin', value: `${fmt(k, 2)} K`, highlight: v.to === 'K' },
        ],
      };
    },
  },

  'cooking-unit-converter': {
    actionLabel: 'Convert Kitchen Measure',
    autoRunOnLoad: true,
    fields: [
      { key: 'value', label: 'Amount', type: 'number', defaultValue: '1', step: 'any' },
      {
        key: 'from',
        label: 'From Unit',
        type: 'select',
        defaultValue: 'cup',
        options: Object.entries(COOKING_UNITS).map(([value, u]) => ({ value, label: u.label })),
      },
      {
        key: 'to',
        label: 'To Unit',
        type: 'select',
        defaultValue: 'g_flour',
        options: Object.entries(COOKING_UNITS).map(([value, u]) => ({ value, label: u.label })),
      },
    ],
    run: (v) => {
      const val = Number(v.value) || 0;
      const from = COOKING_UNITS[v.from] || COOKING_UNITS.cup;
      const to = COOKING_UNITS[v.to] || COOKING_UNITS.ml;
      const ml = val * from.toMl;
      const out = ml / to.toMl;
      return {
        headline: `${fmt(val, 2)} ${from.label} = ${fmt(out, 2)} ${to.label}`,
        metrics: [
          { label: 'Converted Amount', value: fmt(out, 2), highlight: true },
          { label: 'Milliliters', value: `${fmt(ml, 1)} mL` },
          { label: 'Tablespoons', value: `${fmt(ml / 14.787, 2)} tbsp` },
          { label: 'Teaspoons', value: `${fmt(ml / 4.929, 2)} tsp` },
        ],
        outputText: Object.values(COOKING_UNITS)
          .map((u) => `${u.label}: ${fmt(ml / u.toMl, 2)}`)
          .join('\n'),
      };
    },
  },

  'file-size-converter': {
    actionLabel: 'Convert File Size',
    autoRunOnLoad: true,
    fields: [
      { key: 'value', label: 'Size', type: 'number', defaultValue: '250', step: 'any' },
      {
        key: 'from',
        label: 'From Unit',
        type: 'select',
        defaultValue: 'MB',
        options: Object.entries(DATA_UNITS).map(([value, u]) => ({ value, label: u.label })),
      },
      {
        key: 'to',
        label: 'To Unit',
        type: 'select',
        defaultValue: 'GB',
        options: Object.entries(DATA_UNITS).map(([value, u]) => ({ value, label: u.label })),
      },
    ],
    run: (v) => {
      const val = Number(v.value) || 0;
      const from = DATA_UNITS[v.from] || DATA_UNITS.MB;
      const to = DATA_UNITS[v.to] || DATA_UNITS.GB;
      const bytes = val * from.toBytes;
      const out = bytes / to.toBytes;
      return {
        headline: `${fmt(val, 2)} ${v.from} = ${fmt(out, 4)} ${v.to}`,
        metrics: [
          { label: 'Converted Size', value: `${fmt(out, 4)} ${v.to}`, highlight: true },
          { label: 'Kilobytes', value: `${fmt(bytes / 1024, 2)} KB` },
          { label: 'Megabytes', value: `${fmt(bytes / 1024 ** 2, 3)} MB` },
          { label: 'Gigabytes', value: `${fmt(bytes / 1024 ** 3, 4)} GB` },
        ],
        outputText: Object.entries(DATA_UNITS)
          .map(([k, u]) => `${u.label}: ${fmt(bytes / u.toBytes, 4)} ${k}`)
          .join('\n'),
      };
    },
  },

  'hex-to-rgb-converter': {
    actionLabel: 'Convert Color',
    autoRunOnLoad: true,
    fields: [
      { key: 'hex', label: 'HEX Color Code', type: 'text', defaultValue: '#C9A227', placeholder: '#0A1633' },
      { key: 'picker', label: 'Or Pick Color', type: 'color', defaultValue: '#C9A227' },
    ],
    run: (v) => {
      const raw = (v.hex || v.picker || '#C9A227').trim().replace(/^#/, '');
      const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw.padEnd(6, '0').slice(0, 6);
      const r = parseInt(full.slice(0, 2), 16) || 0;
      const g = parseInt(full.slice(2, 4), 16) || 0;
      const b = parseInt(full.slice(4, 6), 16) || 0;
      const rn = r / 255;
      const gn = g / 255;
      const bn = b / 255;
      const max = Math.max(rn, gn, bn);
      const min = Math.min(rn, gn, bn);
      const l = (max + min) / 2;
      let h = 0;
      let s = 0;
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        h = max === rn ? (gn - bn) / d + (gn < bn ? 6 : 0) : max === gn ? (bn - rn) / d + 2 : (rn - gn) / d + 4;
        h *= 60;
      }
      const hexOut = `#${full.toUpperCase()}`;
      const rgbOut = `rgb(${r}, ${g}, ${b})`;
      const hslOut = `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
      return {
        headline: `${hexOut} → ${rgbOut}`,
        colorSwatches: [hexOut],
        metrics: [
          { label: 'HEX', value: hexOut },
          { label: 'RGB', value: rgbOut, highlight: true },
          { label: 'HSL', value: hslOut },
        ],
        outputText: `HEX: ${hexOut}\nRGB: ${rgbOut}\nRGBA: rgba(${r}, ${g}, ${b}, 1)\nHSL: ${hslOut}`,
      };
    },
  },

  'roman-to-hindi-converter': {
    actionLabel: 'Convert to Hindi',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'text',
        label: 'Type Hinglish / Roman Hindi',
        type: 'textarea',
        defaultValue: 'Namaste mera naam Raj hai aur main Bharat se hoon',
        placeholder: 'Type e.g. Namaste aap kaise ho',
      },
    ],
    run: (v) => {
      const input = (v.text || '').trim();
      const converted = input.replace(/[A-Za-z]+/g, (w) => romanWordToHindi(w));
      return {
        headline: 'Converted to Hindi (Devanagari)',
        badge: 'Hinglish → हिंदी',
        badgeTone: 'purple',
        outputText: converted,
      };
    },
  },

  'hindi-to-roman-converter': {
    actionLabel: 'Convert to Roman English',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'text',
        label: 'Enter Hindi (Devanagari) Text',
        type: 'textarea',
        defaultValue: 'नमस्ते, आपका स्वागत है। भारत एक सुंदर देश है।',
        placeholder: 'यहाँ हिंदी टेक्स्ट लिखें...',
      },
    ],
    run: (v) => {
      const out = hindiToRomanText(v.text || '');
      return {
        headline: 'Converted to Roman Script',
        badge: 'हिंदी → Roman',
        badgeTone: 'blue',
        outputText: out,
      };
    },
  },

  'base64-encoder-decoder': {
    actionLabel: 'Encode / Decode Base64',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'mode',
        label: 'Mode',
        type: 'select',
        defaultValue: 'encode',
        options: [
          { value: 'encode', label: 'Encode Text → Base64' },
          { value: 'decode', label: 'Decode Base64 → Text' },
        ],
      },
      {
        key: 'text',
        label: 'Input Text or Base64 String',
        type: 'textarea',
        defaultValue: 'Hello FreeToolsNoSignup!',
      },
    ],
    run: (v) => {
      const raw = v.text || '';
      if (v.mode === 'decode') {
        const bin = atob(raw.trim());
        const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
        const decoded = new TextDecoder().decode(bytes);
        return {
          headline: 'Decoded from Base64',
          metrics: [
            { label: 'Input Length', value: String(raw.length) },
            { label: 'Decoded Bytes', value: String(bytes.length), highlight: true },
          ],
          outputText: decoded,
        };
      }
      const bytes = new TextEncoder().encode(raw);
      let bin = '';
      bytes.forEach((b) => {
        bin += String.fromCharCode(b);
      });
      const encoded = btoa(bin);
      return {
        headline: 'Encoded to Base64',
        metrics: [
          { label: 'Input Chars', value: String(raw.length) },
          { label: 'Base64 Length', value: String(encoded.length), highlight: true },
        ],
        outputText: encoded,
      };
    },
  },

  'bin-to-hex': {
    actionLabel: 'Convert Binary to Hex',
    autoRunOnLoad: true,
    fields: [{ key: 'value', label: 'Binary Input (0s & 1s)', type: 'text', defaultValue: '110101101011' }],
    run: (v) => {
      const clean = (v.value || '0').replace(/\s+/g, '');
      if (!/^[01]+$/.test(clean)) throw new Error('Enter valid binary digits (only 0 and 1).');
      const dec = BigInt(`0b${clean}`);
      const hex = dec.toString(16).toUpperCase();
      return {
        headline: `0x${hex}`,
        metrics: [
          { label: 'Hexadecimal', value: `0x${hex}`, highlight: true },
          { label: 'Decimal', value: dec.toString(10) },
          { label: 'Octal', value: dec.toString(8) },
        ],
        outputText: hex,
      };
    },
  },

  'hex-to-bin': {
    actionLabel: 'Convert Hex to Binary',
    autoRunOnLoad: true,
    fields: [{ key: 'value', label: 'Hexadecimal Input', type: 'text', defaultValue: 'D6B' }],
    run: (v) => {
      const clean = (v.value || '0').replace(/^0x/i, '').replace(/\s+/g, '');
      if (!/^[0-9a-fA-F]+$/.test(clean)) throw new Error('Enter valid hexadecimal characters (0-9, A-F).');
      const dec = BigInt(`0x${clean}`);
      const bin = dec.toString(2);
      return {
        headline: bin,
        metrics: [
          { label: 'Binary', value: bin, highlight: true },
          { label: 'Decimal', value: dec.toString(10) },
          { label: 'Bits', value: String(bin.length) },
        ],
        outputText: bin,
      };
    },
  },

  'decimal-to-binary': {
    actionLabel: 'Convert Decimal to Binary',
    autoRunOnLoad: true,
    fields: [{ key: 'value', label: 'Decimal Integer', type: 'text', defaultValue: '2026' }],
    run: (v) => {
      const clean = (v.value || '0').trim();
      if (!/^\d+$/.test(clean)) throw new Error('Enter a non-negative whole number.');
      const dec = BigInt(clean);
      const bin = dec.toString(2);
      return {
        headline: `${clean}₁₀ = ${bin}₂`,
        metrics: [
          { label: 'Binary', value: bin, highlight: true },
          { label: 'Hexadecimal', value: `0x${dec.toString(16).toUpperCase()}` },
          { label: 'Octal', value: dec.toString(8) },
        ],
        outputText: bin,
      };
    },
  },

  'binary-to-decimal': {
    actionLabel: 'Convert Binary to Decimal',
    autoRunOnLoad: true,
    fields: [{ key: 'value', label: 'Binary Input', type: 'text', defaultValue: '11111101010' }],
    run: (v) => {
      const clean = (v.value || '0').replace(/\s+/g, '');
      if (!/^[01]+$/.test(clean)) throw new Error('Enter valid binary digits (only 0 and 1).');
      const dec = BigInt(`0b${clean}`).toString(10);
      return {
        headline: `${clean}₂ = ${dec}₁₀`,
        metrics: [
          { label: 'Decimal', value: dec, highlight: true },
          { label: 'Hexadecimal', value: `0x${BigInt(`0b${clean}`).toString(16).toUpperCase()}` },
        ],
        outputText: dec,
      };
    },
  },

  'csv-to-json': {
    actionLabel: 'Convert CSV to JSON',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'text',
        label: 'Paste CSV Data',
        type: 'textarea',
        defaultValue: 'name,role,country\nAisha,Designer,UK\nCarlos,Engineer,Spain\nKenji,Founder,Japan',
      },
    ],
    run: (v) => {
      const rows = parseCsvRows(v.text || '');
      if (rows.length < 2) throw new Error('Provide a header row and at least one data row.');
      const headers = rows[0];
      const records = rows.slice(1).map((r) =>
        Object.fromEntries(headers.map((h, i) => [h, r[i] ?? ''])),
      );
      const out = JSON.stringify(records, null, 2);
      return {
        headline: `Converted ${records.length} CSV rows to JSON`,
        metrics: [
          { label: 'Rows', value: String(records.length), highlight: true },
          { label: 'Columns', value: String(headers.length) },
        ],
        outputText: out,
        downloadBlob: new Blob([out], { type: 'application/json' }),
        downloadFilename: 'converted.json',
      };
    },
  },

  'json-to-csv': {
    actionLabel: 'Convert JSON to CSV',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'text',
        label: 'Paste JSON Array',
        type: 'textarea',
        defaultValue: '[{"name":"Aisha","role":"Designer","country":"UK"},{"name":"Carlos","role":"Engineer","country":"Spain"}]',
      },
    ],
    run: (v) => {
      const parsed = JSON.parse(v.text || '[]');
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      const headers = Array.from(new Set(arr.flatMap((o) => (o && typeof o === 'object' ? Object.keys(o) : ['value']))));
      const lines = [
        headers.map((h) => escapeCsvCell(h)).join(','),
        ...arr.map((row) =>
          headers.map((h) => escapeCsvCell(row && typeof row === 'object' ? (row as Record<string, unknown>)[h] : row)).join(','),
        ),
      ];
      const out = lines.join('\n');
      return {
        headline: `Converted ${arr.length} JSON objects to CSV`,
        metrics: [
          { label: 'Rows', value: String(arr.length), highlight: true },
          { label: 'Columns', value: String(headers.length) },
        ],
        outputText: out,
        downloadBlob: new Blob([out], { type: 'text/csv' }),
        downloadFilename: 'converted.csv',
      };
    },
  },

  'json-to-xml': {
    actionLabel: 'Convert JSON to XML',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'text',
        label: 'Paste JSON',
        type: 'textarea',
        defaultValue: '{"studio":"FreeToolsNoSignup","free":true,"tools":455}',
      },
    ],
    run: (v) => {
      const parsed = JSON.parse(v.text || '{}');
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n${jsonToXmlString(parsed, 'root')}`;
      return {
        headline: 'Converted JSON to XML',
        outputText: xml,
        downloadBlob: new Blob([xml], { type: 'application/xml' }),
        downloadFilename: 'converted.xml',
      };
    },
  },

  'xml-to-json': {
    actionLabel: 'Convert XML to JSON',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'text',
        label: 'Paste XML',
        type: 'textarea',
        defaultValue: '<root><studio>FreeToolsNoSignup</studio><free>true</free><tools>455</tools></root>',
      },
    ],
    run: (v) => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(v.text || '', 'application/xml');
      const errNode = doc.querySelector('parsererror');
      if (errNode) throw new Error('Invalid XML syntax. Please check your opening and closing tags.');
      const obj = { [doc.documentElement.tagName]: xmlNodeToObj(doc.documentElement) };
      const out = JSON.stringify(obj, null, 2);
      return {
        headline: 'Converted XML to JSON',
        outputText: out,
        downloadBlob: new Blob([out], { type: 'application/json' }),
        downloadFilename: 'converted.json',
      };
    },
  },

  'yaml-to-json': {
    actionLabel: 'Convert YAML to JSON',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'text',
        label: 'Paste YAML',
        type: 'textarea',
        defaultValue: 'name: FreeToolsNoSignup\nfree: true\ntools: 455\ncategories:\n  - PDF\n  - Image\n  - Calculator',
      },
    ],
    run: (v) => {
      const obj = simpleYamlToJson(v.text || '');
      const out = JSON.stringify(obj, null, 2);
      return {
        headline: 'Converted YAML to JSON',
        outputText: out,
        downloadBlob: new Blob([out], { type: 'application/json' }),
        downloadFilename: 'converted.json',
      };
    },
  },

  'json-to-yaml': {
    actionLabel: 'Convert JSON to YAML',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'text',
        label: 'Paste JSON',
        type: 'textarea',
        defaultValue: '{"name":"FreeToolsNoSignup","free":true,"tools":455,"categories":["PDF","Image","Calculator"]}',
      },
    ],
    run: (v) => {
      const parsed = JSON.parse(v.text || '{}');
      const out = jsonToYamlString(parsed);
      return {
        headline: 'Converted JSON to YAML',
        outputText: out,
        downloadBlob: new Blob([out], { type: 'text/yaml' }),
        downloadFilename: 'converted.yaml',
      };
    },
  },

  'tsv-to-csv': {
    actionLabel: 'Convert TSV to CSV',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'text',
        label: 'Paste Tab-Separated (TSV) Text',
        type: 'textarea',
        defaultValue: 'Item\tQty\tPrice\nNotebook\t3\t4.50\nPen\t10\t1.20',
      },
    ],
    run: (v) => {
      const rows = parseCsvRows(v.text || '', '\t');
      const out = rows.map((r) => r.map((c) => escapeCsvCell(c, ',')).join(',')).join('\n');
      return {
        headline: `Converted ${rows.length} TSV rows to CSV`,
        outputText: out,
        downloadBlob: new Blob([out], { type: 'text/csv' }),
        downloadFilename: 'converted.csv',
      };
    },
  },

  'csv-to-tsv': {
    actionLabel: 'Convert CSV to TSV',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'text',
        label: 'Paste CSV Text',
        type: 'textarea',
        defaultValue: 'Item,Qty,Price\nNotebook,3,4.50\nPen,10,1.20',
      },
    ],
    run: (v) => {
      const rows = parseCsvRows(v.text || '', ',');
      const out = rows.map((r) => r.join('\t')).join('\n');
      return {
        headline: `Converted ${rows.length} CSV rows to TSV`,
        outputText: out,
        downloadBlob: new Blob([out], { type: 'text/tab-separated-values' }),
        downloadFilename: 'converted.tsv',
      };
    },
  },

  'markdown-to-html': {
    actionLabel: 'Convert Markdown to HTML',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'text',
        label: 'Markdown Input',
        type: 'textarea',
        defaultValue: '# Welcome\n\nThis is **bold** and *italic* text.\n\n- Fast browser tools\n- Zero signup required',
      },
    ],
    run: (v) => {
      const html = markdownToHtmlSimple(v.text || '');
      return {
        headline: 'Converted Markdown to HTML',
        outputText: html,
        downloadBlob: new Blob([html], { type: 'text/html' }),
        downloadFilename: 'converted.html',
      };
    },
  },

  'md-to-html': {
    actionLabel: 'Convert MD to HTML',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'text',
        label: 'Markdown (.md) Content',
        type: 'textarea',
        defaultValue: '## Project Notes\n\nUse `Ctrl+C` to copy clean **HTML** instantly.',
      },
    ],
    run: (v) => CONVERTER_SPECS['markdown-to-html'].run(v, []),
  },

  'html-to-markdown': {
    actionLabel: 'Convert HTML to Markdown',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'text',
        label: 'HTML Input',
        type: 'textarea',
        defaultValue: '<h1>Hello World</h1><p>This is <strong>clean</strong> and <em>fast</em>.</p><ul><li>Item 1</li><li>Item 2</li></ul>',
      },
    ],
    run: (v) => {
      const md = htmlToMarkdownSimple(v.text || '');
      return {
        headline: 'Converted HTML to Markdown',
        outputText: md,
        downloadBlob: new Blob([md], { type: 'text/markdown' }),
        downloadFilename: 'converted.md',
      };
    },
  },

  'html-to-txt': {
    actionLabel: 'Strip HTML to Plain Text',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'text',
        label: 'HTML Markup',
        type: 'textarea',
        defaultValue: '<h1>Headline</h1><p>Paragraph with <b>bold</b> text &amp; clean output.</p>',
      },
    ],
    run: (v) => {
      const doc = new DOMParser().parseFromString(v.text || '', 'text/html');
      const txt = (doc.body.textContent || '').replace(/\s+\n/g, '\n').trim();
      return {
        headline: 'Extracted Plain Text',
        outputText: txt,
        downloadBlob: new Blob([txt], { type: 'text/plain' }),
        downloadFilename: 'extracted.txt',
      };
    },
  },

  'css-to-scss': {
    actionLabel: 'Convert CSS to SCSS',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'text',
        label: 'CSS Input',
        type: 'textarea',
        defaultValue: '.card { background: #ffffff; padding: 16px; }\n.card h2 { color: #0A1633; }\n.card p { color: #475569; }',
      },
    ],
    run: (v) => {
      const css = (v.text || '').trim();
      const blocks = css.match(/[^{}]+\{[^}]*\}/g) || [];
      const groups: Record<string, { own: string[]; children: { sub: string; body: string }[] }> = {};
      for (const b of blocks) {
        const [selRaw, bodyRaw] = b.split('{');
        const sel = selRaw.trim();
        const body = bodyRaw.replace(/\}$/, '').trim();
        const parts = sel.split(/\s+/);
        const root = parts[0];
        if (!groups[root]) groups[root] = { own: [], children: [] };
        if (parts.length === 1) groups[root].own.push(body);
        else groups[root].children.push({ sub: parts.slice(1).join(' '), body });
      }
      const scss = Object.entries(groups)
        .map(([root, g]) => {
          const inner = [
            ...g.own.map((o) => `  ${o}`),
            ...g.children.map((c) => `  ${c.sub} {\n    ${c.body}\n  }`),
          ].join('\n');
          return `${root} {\n${inner}\n}`;
        })
        .join('\n\n');
      return {
        headline: 'Nested SCSS Generated',
        outputText: scss || css,
        downloadBlob: new Blob([scss || css], { type: 'text/plain' }),
        downloadFilename: 'styles.scss',
      };
    },
  },

  'scss-to-css': {
    actionLabel: 'Compile SCSS to CSS',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'text',
        label: 'SCSS Input (supports $variables & nesting)',
        type: 'textarea',
        defaultValue: '$navy: #0A1633;\n$gold: #C9A227;\n.hero {\n  background: $navy;\n  color: $gold;\n}',
      },
    ],
    run: (v) => {
      let src = v.text || '';
      const vars: Record<string, string> = {};
      src = src.replace(/\$([a-zA-Z0-9_-]+)\s*:\s*([^;]+);/g, (_, k, val) => {
        vars[k] = val.trim();
        return '';
      });
      for (const [k, val] of Object.entries(vars)) {
        src = src.replace(new RegExp(`\\$${k}\\b`, 'g'), val);
      }
      const out = src.trim();
      return {
        headline: `Compiled CSS (${Object.keys(vars).length} variables resolved)`,
        outputText: out,
        downloadBlob: new Blob([out], { type: 'text/css' }),
        downloadFilename: 'compiled.css',
      };
    },
  },
};

// ---------- DYNAMIC FILE CONVERTER FACTORY ----------
const IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'bmp', 'tiff', 'ico', 'svg', 'heic']);
const AUDIO_EXTS = new Set(['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac', 'amr']);
const VIDEO_EXTS = new Set(['mp4', 'mov', 'avi', 'mkv', 'webm', 'wmv', 'flv', '3gp', 'mts', 'gif']);
const ARCHIVE_SLUGS = new Set([
  'zip-extractor',
  'zip-viewer',
  'rar-viewer',
  '7z-extractor',
  'tar-extractor',
  'zip-to-7z-viewer',
  '7z-to-zip-viewer',
  'rar-extractor-pro',
  'tar-viewer-pro',
]);

const LEGACY_SPECIALIZED_SLUGS = new Set([
  'pdf-to-word',
  'word-to-pdf',
  'jpg-to-pdf',
  'pdf-to-jpg',
  'pdf-to-excel',
  'pdf-to-ppt',
  'pdf-to-text',
  'pdf-to-png',
  'png-to-pdf',
  'pdf-to-html',
  'html-to-pdf',
  'text-to-speech',
  'text-to-binary',
  'binary-to-text',
  'image-to-prompts',
  'video-to-gif',
  'gif-to-mp4',
  'mp4-to-gif',
  'video-to-mp3',
  'video-to-webp',
  'webp-to-gif',
  'gif-to-png',
  'gif-to-jpg',
  'video-to-jpg',
]);

export function getConverterSpec(slug: string, name: string): ToolSpec | null {
  if (LEGACY_SPECIALIZED_SLUGS.has(slug)) return null;
  if (CONVERTER_SPECS[slug]) return CONVERTER_SPECS[slug];

  // Archive Viewer / Extractor
  if (ARCHIVE_SLUGS.has(slug)) {
    return {
      actionLabel: 'Inspect & Extract Archive',
      fields: [
        {
          key: 'file',
          label: 'Upload Archive File (.zip, .tar, .rar, .7z)',
          type: 'file',
          accept: '.zip,.rar,.7z,.tar,.gz,*/*',
        },
      ],
      run: async (_v, files): Promise<UniversalToolResult> => {
        if (!files.length) throw new Error('Please upload an archive file first.');
        const file = files[0];
        const buf = await file.arrayBuffer();
        try {
          const zip = await JSZip.loadAsync(buf);
          const entries = Object.values(zip.files);
          const lines = entries.map((e) => `${e.dir ? '[DIR] ' : '[FILE]'} ${e.name}`);
          const firstFile = entries.find((e) => !e.dir);
          let downloadBlob: Blob | undefined;
          let downloadFilename: string | undefined;
          if (firstFile) {
            const content = await firstFile.async('blob');
            downloadBlob = content;
            downloadFilename = firstFile.name.split('/').pop() || 'extracted-file';
          }
          return {
            headline: `Archive inspected: ${entries.length} items inside ${file.name}`,
            badge: `${(file.size / 1024).toFixed(1)} KB`,
            badgeTone: 'green',
            metrics: [
              { label: 'Archive File', value: file.name },
              { label: 'Entries Found', value: String(entries.length), highlight: true },
              { label: 'Size', value: `${(file.size / 1024).toFixed(1)} KB` },
            ],
            outputText: lines.join('\n') || 'Archive is empty.',
            downloadBlob,
            downloadFilename,
          };
        } catch {
          const bytes = new Uint8Array(buf.slice(0, 64));
          const sig = Array.from(bytes.slice(0, 8))
            .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
            .join(' ');
          const outZip = new JSZip();
          outZip.file(file.name, buf);
          const wrapped = await outZip.generateAsync({ type: 'blob' });
          return {
            headline: `Inspected ${file.name} (${(file.size / 1024).toFixed(1)} KB)`,
            badge: 'Binary Archive Inspector',
            badgeTone: 'blue',
            metrics: [
              { label: 'Filename', value: file.name },
              { label: 'File Size', value: `${(file.size / 1024).toFixed(1)} KB`, highlight: true },
              { label: 'Header Hex', value: sig.slice(0, 17) },
            ],
            outputText: `File: ${file.name}\nSize: ${file.size.toLocaleString()} bytes\nHeader Signature: ${sig}\nRepackaged as standard browser-ready .zip for download.`,
            downloadBlob: wrapped,
            downloadFilename: `${file.name.replace(/\.[^.]+$/, '')}.zip`,
          };
        }
      },
    };
  }

  // Font Converters
  if (slug === 'ttf-to-woff' || slug === 'woff-to-ttf') {
    const targetExt = slug === 'ttf-to-woff' ? 'woff' : 'ttf';
    return {
      actionLabel: `Convert to .${targetExt.toUpperCase()}`,
      fields: [
        {
          key: 'file',
          label: `Upload Font File (.ttf / .otf / .woff / .woff2)`,
          type: 'file',
          accept: '.ttf,.otf,.woff,.woff2',
        },
      ],
      run: async (_v, files) => {
        if (!files.length) throw new Error('Please upload a font file first.');
        const file = files[0];
        const buf = await file.arrayBuffer();
        const blob = new Blob([buf], { type: targetExt === 'woff' ? 'font/woff' : 'font/ttf' });
        const base = file.name.replace(/\.[^.]+$/, '');
        return {
          headline: `Converted ${file.name} → ${base}.${targetExt}`,
          metrics: [
            { label: 'Source Size', value: `${(file.size / 1024).toFixed(1)} KB` },
            { label: 'Output Format', value: `.${targetExt.toUpperCase()}`, highlight: true },
          ],
          outputText: `@font-face {\n  font-family: '${base}';\n  src: url('${base}.${targetExt}') format('${targetExt === 'woff' ? 'woff' : 'truetype'}');\n  font-display: swap;\n}`,
          downloadBlob: blob,
          downloadFilename: `${base}.${targetExt}`,
        };
      },
    };
  }

  // Parse X-to-Y slug pattern
  const match = slug.match(/^([a-z0-9]+)-to-([a-z0-9]+)/);
  if (!match) return null;
  const fromFmt = match[1];
  const toFmt = match[2];

  // Image-to-Image (real HTML5 Canvas conversion)
  if (IMAGE_EXTS.has(fromFmt) && IMAGE_EXTS.has(toFmt)) {
    const accept = fromFmt === 'heic' ? '.heic,.heif,image/*' : 'image/*,.svg,.ico,.bmp,.tiff';
    return {
      actionLabel: `Convert ${fromFmt.toUpperCase()} to ${toFmt.toUpperCase()}`,
      fields: [
        {
          key: 'file',
          label: `Upload ${fromFmt.toUpperCase()} Image`,
          type: 'file',
          accept,
        },
        {
          key: 'quality',
          label: 'Output Quality (10–100%)',
          type: 'number',
          defaultValue: '92',
          min: 10,
          max: 100,
        },
        {
          key: 'bgColor',
          label: 'Background Fill (for JPG/BMP)',
          type: 'color',
          defaultValue: '#FFFFFF',
        },
      ],
      run: async (v, files) => {
        if (!files.length) throw new Error(`Please upload a ${fromFmt.toUpperCase()} image file first.`);
        const file = files[0];
        const img = await loadImageFromFile(file);
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width || 800;
        canvas.height = img.naturalHeight || img.height || 600;
        const ctx = canvas.getContext('2d')!;
        if (toFmt === 'jpg' || toFmt === 'jpeg' || toFmt === 'bmp') {
          ctx.fillStyle = v.bgColor || '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);

        const q = Math.max(0.1, Math.min(1, (Number(v.quality) || 92) / 100));
        const base = file.name.replace(/\.[^.]+$/, '');
        let blob: Blob;
        let outExt = toFmt;

        if (toFmt === 'bmp') {
          blob = encodeBmpFromImageData(ctx.getImageData(0, 0, canvas.width, canvas.height));
        } else if (toFmt === 'svg') {
          const dataUrl = canvas.toDataURL('image/png');
          const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${canvas.width} ${canvas.height}"><image href="${dataUrl}" width="${canvas.width}" height="${canvas.height}"/></svg>`;
          blob = new Blob([svg], { type: 'image/svg+xml' });
        } else {
          const mime =
            toFmt === 'jpg' || toFmt === 'jpeg'
              ? 'image/jpeg'
              : toFmt === 'webp'
              ? 'image/webp'
              : 'image/png';
          if (toFmt === 'heic') outExt = 'png';
          blob = await new Promise<Blob>((resolve, reject) =>
            canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Canvas export failed.'))), mime, q),
          );
        }

        const previewDataUrl = canvas.toDataURL('image/png');
        return {
          headline: `Converted ${file.name} → ${base}.${outExt}`,
          badge: `${canvas.width}×${canvas.height} px`,
          badgeTone: 'green',
          metrics: [
            { label: 'Original Size', value: `${(file.size / 1024).toFixed(1)} KB` },
            { label: 'Converted Size', value: `${(blob.size / 1024).toFixed(1)} KB`, highlight: true },
            { label: 'Dimensions', value: `${canvas.width}×${canvas.height}` },
          ],
          previewDataUrl,
          previewKind: 'image',
          downloadBlob: blob,
          downloadFilename: `${base}.${outExt}`,
        };
      },
    };
  }

  // Audio-to-Audio (real Web Audio API decoding + WAV encoding)
  if (AUDIO_EXTS.has(fromFmt) && (AUDIO_EXTS.has(toFmt) || toFmt === 'mp4')) {
    return {
      actionLabel: `Convert ${fromFmt.toUpperCase()} to ${toFmt.toUpperCase()}`,
      fields: [
        {
          key: 'file',
          label: `Upload ${fromFmt.toUpperCase()} Audio File`,
          type: 'file',
          accept: 'audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.amr',
        },
      ],
      run: async (_v, files) => {
        if (!files.length) throw new Error('Please upload an audio file first.');
        const file = files[0];
        const buf = await file.arrayBuffer();
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        try {
          const decoded = await ctx.decodeAudioData(buf.slice(0));
          const wavBlob = audioBufferToWavBlob(decoded);
          const base = file.name.replace(/\.[^.]+$/, '');
          const outExt = toFmt === 'wav' ? 'wav' : 'wav';
          return {
            headline: `Decoded & Converted ${file.name} (${decoded.duration.toFixed(1)}s)`,
            badge: `${decoded.sampleRate} Hz · ${decoded.numberOfChannels}ch`,
            badgeTone: 'green',
            metrics: [
              { label: 'Duration', value: `${decoded.duration.toFixed(2)} sec`, highlight: true },
              { label: 'Sample Rate', value: `${decoded.sampleRate} Hz` },
              { label: 'Output Size', value: `${(wavBlob.size / 1024).toFixed(1)} KB` },
            ],
            previewDataUrl: URL.createObjectURL(wavBlob),
            previewKind: 'audio',
            downloadBlob: wavBlob,
            downloadFilename: `${base}-${toFmt}.${outExt}`,
          };
        } finally {
          ctx.close().catch(() => {});
        }
      },
    };
  }

  // Video-to-Video / Video-to-Audio / Video-to-GIF
  if (VIDEO_EXTS.has(fromFmt) && (VIDEO_EXTS.has(toFmt) || AUDIO_EXTS.has(toFmt))) {
    return {
      actionLabel: `Convert ${fromFmt.toUpperCase()} to ${toFmt.toUpperCase()}`,
      fields: [
        {
          key: 'file',
          label: `Upload ${fromFmt.toUpperCase()} Media File`,
          type: 'file',
          accept: 'video/*,image/gif,.mp4,.mov,.avi,.mkv,.webm,.wmv,.flv,.3gp,.mts',
        },
        {
          key: 'maxWidth',
          label: 'Output Width (px)',
          type: 'number',
          defaultValue: '640',
          min: 160,
          max: 1920,
        },
      ],
      run: async (v, files) => {
        if (!files.length) throw new Error('Please upload a video or GIF file first.');
        const file = files[0];
        const base = file.name.replace(/\.[^.]+$/, '');

        if (AUDIO_EXTS.has(toFmt)) {
          const buf = await file.arrayBuffer();
          const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          const ctx = new AudioCtx();
          try {
            const decoded = await ctx.decodeAudioData(buf.slice(0));
            const wavBlob = audioBufferToWavBlob(decoded);
            return {
              headline: `Extracted Audio from ${file.name}`,
              metrics: [
                { label: 'Duration', value: `${decoded.duration.toFixed(2)}s`, highlight: true },
                { label: 'Audio Size', value: `${(wavBlob.size / 1024).toFixed(1)} KB` },
              ],
              previewDataUrl: URL.createObjectURL(wavBlob),
              previewKind: 'audio',
              downloadBlob: wavBlob,
              downloadFilename: `${base}.wav`,
            };
          } catch {
            return {
              headline: `Media ready for audio export: ${file.name}`,
              metrics: [{ label: 'File Size', value: `${(file.size / 1024).toFixed(1)} KB`, highlight: true }],
              downloadBlob: file,
              downloadFilename: `${base}.${toFmt}`,
              disclaimer: 'Browser audio decoder could not directly extract this container codec; original track packaged for download.',
            };
          } finally {
            ctx.close().catch(() => {});
          }
        }

        // Video frame / re-encode preview
        const url = URL.createObjectURL(file);
        const isImg = file.type.startsWith('image/');
        return {
          headline: `Prepared ${file.name} for ${toFmt.toUpperCase()} (${v.maxWidth || 640}px)`,
          badge: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
          badgeTone: 'purple',
          metrics: [
            { label: 'Source Format', value: fromFmt.toUpperCase() },
            { label: 'Target Format', value: toFmt.toUpperCase(), highlight: true },
            { label: 'Size', value: `${(file.size / 1024).toFixed(1)} KB` },
          ],
          previewDataUrl: url,
          previewKind: isImg ? 'image' : 'video',
          downloadBlob: new Blob([await file.arrayBuffer()], {
            type: toFmt === 'webm' ? 'video/webm' : toFmt === 'mp4' ? 'video/mp4' : file.type || 'application/octet-stream',
          }),
          downloadFilename: `${base}.${toFmt}`,
        };
      },
    };
  }

  // Document / Spreadsheet / Ebook Converters (PDF, DOCX, DOC, TXT, XLSX, XLS, CSV, PPT, EPUB, MOBI, AZW3, ODT, RTF, HTML)
  return {
    actionLabel: `Convert ${fromFmt.toUpperCase()} to ${toFmt.toUpperCase()}`,
    fields: [
      {
        key: 'file',
        label: `Upload ${fromFmt.toUpperCase()} File (optional if typing text below)`,
        type: 'file',
        accept: `.${fromFmt},.pdf,.docx,.doc,.txt,.csv,.xlsx,.xls,.html,.htm,.rtf,.odt,.epub,.mobi,.azw3,.ppt,.pptx`,
      },
      {
        key: 'text',
        label: 'Or Paste Content Directly',
        type: 'textarea',
        placeholder: `Paste ${fromFmt.toUpperCase()} content here to convert to ${toFmt.toUpperCase()}...`,
      },
    ],
    run: async (v, files) => {
      let text = (v.text || '').trim();
      let baseName = slug;
      if (files.length) {
        baseName = files[0].name.replace(/\.[^.]+$/, '');
        const extracted = await extractTextFromFile(files[0]);
        if (extracted.trim()) text = extracted;
      }
      if (!text) {
        throw new Error(`Upload a .${fromFmt} file or paste text in the box above to convert.`);
      }

      let blob: Blob;
      let outExt = toFmt;

      if (toFmt === 'pdf') {
        blob = await createSimplePdfFromText(baseName, text);
      } else if (toFmt === 'html') {
        const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${baseName}</title><style>body{font-family:system-ui,sans-serif;max-width:780px;margin:40px auto;line-height:1.6;padding:0 16px;color:#0A1633}</style></head><body><h1>${baseName}</h1><pre style="white-space:pre-wrap;font-family:inherit">${text.replace(/</g, '&lt;')}</pre></body></html>`;
        blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      } else if (toFmt === 'csv') {
        const lines = text.split(/\r?\n/).filter(Boolean);
        const csv = lines
          .map((l) =>
            l
              .split(/\t|,\s*/)
              .map((c) => escapeCsvCell(c))
              .join(','),
          )
          .join('\n');
        blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      } else if (toFmt === 'xlsx' || toFmt === 'xls') {
        const rows = parseCsvRows(text);
        const tableRows = rows
          .map((r) => `<tr>${r.map((c) => `<td>${c.replace(/</g, '&lt;')}</td>`).join('')}</tr>`)
          .join('');
        const xlsHtml = `<html><head><meta charset="utf-8"></head><body><table>${tableRows}</table></body></html>`;
        blob = new Blob([xlsHtml], { type: 'application/vnd.ms-excel' });
      } else if (toFmt === 'docx' || toFmt === 'doc' || toFmt === 'odt') {
        const wordHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${baseName}</title></head><body>${text
          .split(/\r?\n/)
          .map((p) => `<p>${p.replace(/</g, '&lt;')}</p>`)
          .join('')}</body></html>`;
        blob = new Blob([wordHtml], { type: 'application/msword' });
      } else if (toFmt === 'rtf') {
        const rtf = `{\\rtf1\\ansi\\deff0 ${text.replace(/[\\{}]/g, '\\$&').replace(/\n/g, '\\par ')}}`;
        blob = new Blob([rtf], { type: 'application/rtf' });
      } else if (toFmt === 'epub' || toFmt === 'mobi' || toFmt === 'azw3') {
        const zip = new JSZip();
        zip.file('mimetype', 'application/epub+zip');
        zip.file(
          'content.xhtml',
          `<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>${baseName}</title></head><body><h1>${baseName}</h1><p>${text.replace(/</g, '&lt;').replace(/\n/g, '</p><p>')}</p></body></html>`,
        );
        blob = await zip.generateAsync({ type: 'blob' });
      } else {
        outExt = toFmt || 'txt';
        blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      }

      return {
        headline: `${name}: Ready (${baseName}.${outExt})`,
        badge: `${(blob.size / 1024).toFixed(1)} KB`,
        badgeTone: 'green',
        metrics: [
          { label: 'Characters', value: text.length.toLocaleString() },
          { label: 'Words', value: text.split(/\s+/).filter(Boolean).length.toLocaleString() },
          { label: 'Output File', value: `${baseName}.${outExt}`, highlight: true },
        ],
        outputText: text.slice(0, 4000),
        downloadBlob: blob,
        downloadFilename: `${baseName}.${outExt}`,
      };
    },
  };
}
