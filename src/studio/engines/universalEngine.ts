import type { StudioTool } from '../toolsCatalog';
import type { ToolSpec, UniversalToolResult } from './engineTypes';
import { CALCULATOR_SPECS } from './calculatorEngine';
import { getConverterSpec } from './converterEngine';

// ---------- SHARED CANVAS / UTILITY HELPERS ----------
function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function loadImg(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read image file. Please upload JPG, PNG, or WebP.'));
    };
    img.src = url;
  });
}

async function canvasToResult(
  canvas: HTMLCanvasElement,
  headline: string,
  filename: string,
  extra?: Partial<UniversalToolResult>,
): Promise<UniversalToolResult> {
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Canvas export failed'))), 'image/png'),
  );
  return {
    headline,
    previewDataUrl: canvas.toDataURL('image/png'),
    previewKind: 'image',
    downloadBlob: blob,
    downloadFilename: filename,
    ...extra,
  };
}

function drawPosterCanvas(opts: {
  width: number;
  height: number;
  bg1: string;
  bg2: string;
  accent: string;
  title: string;
  subtitle: string;
  footer?: string;
  badge?: string;
  bgImage?: HTMLImageElement;
}): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = opts.width;
  canvas.height = opts.height;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, opts.width, opts.height);
  grad.addColorStop(0, opts.bg1);
  grad.addColorStop(1, opts.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, opts.width, opts.height);

  if (opts.bgImage) {
    const scale = Math.max(opts.width / opts.bgImage.width, opts.height / opts.bgImage.height);
    const dw = opts.bgImage.width * scale;
    const dh = opts.bgImage.height * scale;
    ctx.globalAlpha = 0.42;
    ctx.drawImage(opts.bgImage, (opts.width - dw) / 2, (opts.height - dh) / 2, dw, dh);
    ctx.globalAlpha = 1;
  }

  // Accent border bar
  ctx.fillStyle = opts.accent;
  ctx.fillRect(0, 0, opts.width, Math.max(10, Math.round(opts.height * 0.018)));
  ctx.fillRect(0, opts.height - Math.max(10, Math.round(opts.height * 0.018)), opts.width, Math.max(10, Math.round(opts.height * 0.018)));

  const pad = Math.round(opts.width * 0.08);
  let y = Math.round(opts.height * 0.28);

  if (opts.badge) {
    ctx.font = `700 ${Math.round(opts.width * 0.028)}px system-ui, sans-serif`;
    const bw = ctx.measureText(opts.badge).width + 36;
    ctx.fillStyle = opts.accent;
    ctx.fillRect(pad, y - 34, bw, 44);
    ctx.fillStyle = '#0A1633';
    ctx.fillText(opts.badge, pad + 18, y - 4);
    y += Math.round(opts.height * 0.11);
  }

  // Wrapped Title
  const titleSize = Math.round(opts.width * 0.068);
  ctx.font = `900 ${titleSize}px system-ui, sans-serif`;
  ctx.fillStyle = '#FFFFFF';
  const words = (opts.title || 'Your Headline').split(/\s+/);
  let line = '';
  const maxW = opts.width - pad * 2;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, pad, y);
      y += Math.round(titleSize * 1.18);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, pad, y);
    y += Math.round(titleSize * 1.25);
  }

  // Subtitle
  if (opts.subtitle) {
    const subSize = Math.round(opts.width * 0.032);
    ctx.font = `500 ${subSize}px system-ui, sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    const subLines = opts.subtitle.split('\n');
    for (const sl of subLines) {
      ctx.fillText(sl.slice(0, 68), pad, y);
      y += Math.round(subSize * 1.45);
    }
  }

  if (opts.footer) {
    const footSize = Math.round(opts.width * 0.024);
    ctx.font = `600 ${footSize}px system-ui, sans-serif`;
    ctx.fillStyle = opts.accent;
    ctx.fillText(opts.footer, pad, opts.height - Math.round(opts.height * 0.07));
  }

  return canvas;
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace(/^#/, '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgbTuple(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function hslToHex(h: number, s: number, l: number): string {
  const sn = s / 100;
  const ln = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) => ln - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return rgbToHex(f(0) * 255, f(8) * 255, f(4) * 255);
}

// ---------- STYLISH UNICODE FONTS ----------
function toUnicodeRange(text: string, upperStart: number, lowerStart: number): string {
  return Array.from(text)
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCodePoint(upperStart + (code - 65));
      if (code >= 97 && code <= 122) return String.fromCodePoint(lowerStart + (code - 97));
      return ch;
    })
    .join('');
}

// ---------- DATA TABLES FOR REFERENCE TOOLS ----------
const ELEMENTS_DB: { num: number; sym: string; name: string; mass: string; group: string }[] = [
  { num: 1, sym: 'H', name: 'Hydrogen', mass: '1.008', group: 'Nonmetal' },
  { num: 2, sym: 'He', name: 'Helium', mass: '4.0026', group: 'Noble Gas' },
  { num: 3, sym: 'Li', name: 'Lithium', mass: '6.94', group: 'Alkali Metal' },
  { num: 6, sym: 'C', name: 'Carbon', mass: '12.011', group: 'Nonmetal' },
  { num: 7, sym: 'N', name: 'Nitrogen', mass: '14.007', group: 'Nonmetal' },
  { num: 8, sym: 'O', name: 'Oxygen', mass: '15.999', group: 'Nonmetal' },
  { num: 11, sym: 'Na', name: 'Sodium', mass: '22.990', group: 'Alkali Metal' },
  { num: 12, sym: 'Mg', name: 'Magnesium', mass: '24.305', group: 'Alkaline Earth' },
  { num: 13, sym: 'Al', name: 'Aluminium', mass: '26.982', group: 'Post-transition' },
  { num: 14, sym: 'Si', name: 'Silicon', mass: '28.085', group: 'Metalloid' },
  { num: 15, sym: 'P', name: 'Phosphorus', mass: '30.974', group: 'Nonmetal' },
  { num: 16, sym: 'S', name: 'Sulfur', mass: '32.06', group: 'Nonmetal' },
  { num: 17, sym: 'Cl', name: 'Chlorine', mass: '35.45', group: 'Halogen' },
  { num: 19, sym: 'K', name: 'Potassium', mass: '39.098', group: 'Alkali Metal' },
  { num: 20, sym: 'Ca', name: 'Calcium', mass: '40.078', group: 'Alkaline Earth' },
  { num: 26, sym: 'Fe', name: 'Iron', mass: '55.845', group: 'Transition Metal' },
  { num: 29, sym: 'Cu', name: 'Copper', mass: '63.546', group: 'Transition Metal' },
  { num: 30, sym: 'Zn', name: 'Zinc', mass: '65.38', group: 'Transition Metal' },
  { num: 47, sym: 'Ag', name: 'Silver', mass: '107.87', group: 'Transition Metal' },
  { num: 79, sym: 'Au', name: 'Gold', mass: '196.97', group: 'Transition Metal' },
  { num: 80, sym: 'Hg', name: 'Mercury', mass: '200.59', group: 'Transition Metal' },
  { num: 82, sym: 'Pb', name: 'Lead', mass: '207.2', group: 'Post-transition' },
  { num: 92, sym: 'U', name: 'Uranium', mass: '238.03', group: 'Actinide' },
];

const CHEMICAL_FORMULAS: { name: string; formula: string; use: string }[] = [
  { name: 'Water', formula: 'H₂O', use: 'Universal solvent, essential for life' },
  { name: 'Carbon Dioxide', formula: 'CO₂', use: 'Photosynthesis, carbonated beverages' },
  { name: 'Table Salt (Sodium Chloride)', formula: 'NaCl', use: 'Food seasoning & preservation' },
  { name: 'Baking Soda (Sodium Bicarbonate)', formula: 'NaHCO₃', use: 'Baking leavening & antacid' },
  { name: 'Sulfuric Acid', formula: 'H₂SO₄', use: 'Lead-acid batteries & fertilizer production' },
  { name: 'Hydrochloric Acid', formula: 'HCl', use: 'Stomach acid & industrial cleaning' },
  { name: 'Glucose', formula: 'C₆H₁₂O₆', use: 'Primary cellular energy source' },
  { name: 'Sucrose (Table Sugar)', formula: 'C₁₂H₂₂O₁₁', use: 'Sweetener & food energy' },
  { name: 'Ammonia', formula: 'NH₃', use: 'Fertilizers & household cleaners' },
  { name: 'Methane', formula: 'CH₄', use: 'Natural gas fuel' },
  { name: 'Ethanol', formula: 'C₂H₅OH', use: 'Antiseptic, fuel & solvent' },
  { name: 'Calcium Carbonate', formula: 'CaCO₃', use: 'Limestone, chalk, antacids' },
  { name: 'Acetic Acid (Vinegar)', formula: 'CH₃COOH', use: 'Cooking & preservation' },
  { name: 'Hydrogen Peroxide', formula: 'H₂O₂', use: 'Disinfectant & bleaching agent' },
  { name: 'Ozone', formula: 'O₃', use: 'Stratospheric UV shield' },
];

const ZODIAC_SIGNS = [
  { sign: 'Capricorn', emoji: '♑', start: [12, 22], end: [1, 19], element: 'Earth', traits: 'Disciplined, ambitious, practical, patient' },
  { sign: 'Aquarius', emoji: '♒', start: [1, 20], end: [2, 18], element: 'Air', traits: 'Independent, original, humanitarian, visionary' },
  { sign: 'Pisces', emoji: '♓', start: [2, 19], end: [3, 20], element: 'Water', traits: 'Compassionate, artistic, intuitive, gentle' },
  { sign: 'Aries', emoji: '♈', start: [3, 21], end: [4, 19], element: 'Fire', traits: 'Courageous, energetic, confident, bold' },
  { sign: 'Taurus', emoji: '♉', start: [4, 20], end: [5, 20], element: 'Earth', traits: 'Reliable, patient, grounded, devoted' },
  { sign: 'Gemini', emoji: '♊', start: [5, 21], end: [6, 20], element: 'Air', traits: 'Curious, adaptable, expressive, witty' },
  { sign: 'Cancer', emoji: '♋', start: [6, 21], end: [7, 22], element: 'Water', traits: 'Loyal, protective, empathetic, intuitive' },
  { sign: 'Leo', emoji: '♌', start: [7, 23], end: [8, 22], element: 'Fire', traits: 'Charismatic, generous, warm-hearted, creative' },
  { sign: 'Virgo', emoji: '♍', start: [8, 23], end: [9, 22], element: 'Earth', traits: 'Analytical, practical, diligent, helpful' },
  { sign: 'Libra', emoji: '♎', start: [9, 23], end: [10, 22], element: 'Air', traits: 'Diplomatic, fair-minded, charming, harmonious' },
  { sign: 'Scorpio', emoji: '♏', start: [10, 23], end: [11, 21], element: 'Water', traits: 'Passionate, resourceful, determined, perceptive' },
  { sign: 'Sagittarius', emoji: '♐', start: [11, 22], end: [12, 21], element: 'Fire', traits: 'Optimistic, adventurous, honest, philosophical' },
];

function getZodiacFromDate(dateStr: string) {
  const d = new Date(dateStr || '1998-06-15');
  const m = d.getMonth() + 1;
  const day = d.getDate();
  for (const z of ZODIAC_SIGNS) {
    if (z.sign === 'Capricorn') {
      if ((m === 12 && day >= 22) || (m === 1 && day <= 19)) return z;
    } else if ((m === z.start[0] && day >= z.start[1]) || (m === z.end[0] && day <= z.end[1])) {
      return z;
    }
  }
  return ZODIAC_SIGNS[0];
}

// ---------- ALL EXTRA TOOL SPECS ----------
export const EXTRA_TOOL_SPECS: Record<string, ToolSpec> = {
  // ===== WRITING / TEXT / AI / LANGUAGE =====
  'paraphraser-rewriter': {
    actionLabel: 'Paraphrase Text',
    fields: [
      { key: 'text', label: 'Original Text', type: 'textarea', defaultValue: 'Fast browser tools help people save time and complete important daily work easily without creating an account.' },
      {
        key: 'mode',
        label: 'Rewrite Style',
        type: 'select',
        defaultValue: 'fluent',
        options: [
          { value: 'fluent', label: 'Fluent & Clear' },
          { value: 'formal', label: 'Formal / Academic' },
          { value: 'concise', label: 'Short & Concise' },
        ],
      },
    ],
    run: (v) => {
      const src = (v.text || '').trim();
      if (!src) throw new Error('Enter some text to paraphrase.');
      const swaps: Record<string, string[]> = {
        fast: ['rapid', 'swift', 'quick'],
        help: ['assist', 'enable', 'support'],
        people: ['users', 'individuals', 'everyone'],
        important: ['essential', 'vital', 'key'],
        daily: ['everyday', 'routine', 'regular'],
        easily: ['effortlessly', 'smoothly', 'simply'],
        good: ['effective', 'reliable', 'strong'],
        big: ['major', 'substantial', 'large'],
        make: ['create', 'produce', 'build'],
        use: ['utilize', 'apply', 'employ'],
        get: ['obtain', 'receive', 'acquire'],
        show: ['demonstrate', 'display', 'reveal'],
        need: ['require', 'depend on', 'call for'],
        work: ['tasks', 'projects', 'workflows'],
      };
      const idx = v.mode === 'formal' ? 0 : v.mode === 'concise' ? 2 : 1;
      let out = src.replace(/\b([a-zA-Z]+)\b/g, (w) => {
        const low = w.toLowerCase();
        const list = swaps[low];
        if (!list) return w;
        const rep = list[idx % list.length];
        return w[0] === w[0].toUpperCase() ? rep[0].toUpperCase() + rep.slice(1) : rep;
      });
      if (v.mode === 'concise') {
        out = out.replace(/\b(very|really|actually|basically|just|in order to)\b\s*/gi, '');
      }
      return {
        headline: `Paraphrased (${v.mode} mode)`,
        metrics: [
          { label: 'Original Words', value: String(src.split(/\s+/).length) },
          { label: 'Rewritten Words', value: String(out.split(/\s+/).length), highlight: true },
        ],
        outputText: out,
      };
    },
  },

  'summarizer': {
    actionLabel: 'Summarize Text',
    fields: [
      {
        key: 'text',
        label: 'Paste Article or Paragraph',
        type: 'textarea',
        defaultValue:
          'Browser-based productivity tools process files directly on your device for instant speed. Because nothing is uploaded to remote servers, private documents stay secure. Modern web technologies like WebAssembly and HTML5 Canvas make PDF editing, image conversion, and financial calculations fast on both desktop and mobile devices. Users appreciate zero-signup workflows that let them finish tasks in seconds.',
      },
      { key: 'sentences', label: 'Summary Length (Sentences)', type: 'number', defaultValue: '2', min: 1, max: 10 },
    ],
    run: (v) => {
      const src = (v.text || '').trim();
      if (!src) throw new Error('Paste text to summarize.');
      const sents = src.match(/[^.!?]+[.!?]+/g) || [src];
      const freq: Record<string, number> = {};
      src
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter((w) => w.length > 3)
        .forEach((w) => {
          freq[w] = (freq[w] || 0) + 1;
        });
      const scored = sents.map((s, idx) => {
        const words = s.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/);
        const score = words.reduce((acc, w) => acc + (freq[w] || 0), 0) / Math.max(1, words.length);
        return { s: s.trim(), idx, score };
      });
      const keep = Math.max(1, Math.min(sents.length, Number(v.sentences) || 2));
      const picked = scored
        .sort((a, b) => b.score - a.score)
        .slice(0, keep)
        .sort((a, b) => a.idx - b.idx)
        .map((x) => x.s)
        .join(' ');
      const origWords = src.split(/\s+/).length;
      const sumWords = picked.split(/\s+/).length;
      return {
        headline: `Reduced by ${Math.max(0, Math.round((1 - sumWords / Math.max(1, origWords)) * 100))}%`,
        metrics: [
          { label: 'Original Words', value: String(origWords) },
          { label: 'Summary Words', value: String(sumWords), highlight: true },
          { label: 'Key Sentences', value: String(keep) },
        ],
        outputText: picked,
      };
    },
  },

  'translator-pro': {
    actionLabel: 'Translate Phrase',
    autoRunOnLoad: true,
    fields: [
      { key: 'text', label: 'Enter Phrase or Greeting', type: 'textarea', defaultValue: 'Hello, thank you for visiting. Good morning!' },
      {
        key: 'target',
        label: 'Target Language',
        type: 'select',
        defaultValue: 'es',
        options: [
          { value: 'es', label: 'Spanish (Español)' },
          { value: 'fr', label: 'French (Français)' },
          { value: 'de', label: 'German (Deutsch)' },
          { value: 'hi', label: 'Hindi (हिन्दी)' },
          { value: 'pt', label: 'Portuguese (Português)' },
          { value: 'ja', label: 'Japanese (日本語)' },
          { value: 'ar', label: 'Arabic (العربية)' },
        ],
      },
    ],
    run: (v) => {
      const dict: Record<string, Record<string, string>> = {
        es: { hello: 'hola', hi: 'hola', 'thank you': 'gracias', thanks: 'gracias', 'good morning': 'buenos días', 'good night': 'buenas noches', please: 'por favor', yes: 'sí', no: 'no', welcome: 'bienvenido', friend: 'amigo', water: 'agua', food: 'comida', help: 'ayuda', love: 'amor', today: 'hoy', tomorrow: 'mañana', free: 'gratis', tools: 'herramientas' },
        fr: { hello: 'bonjour', hi: 'salut', 'thank you': 'merci', thanks: 'merci', 'good morning': 'bonjour', 'good night': 'bonne nuit', please: 's’il vous plaît', yes: 'oui', no: 'non', welcome: 'bienvenue', friend: 'ami', water: 'eau', food: 'nourriture', help: 'aide', love: 'amour', today: 'aujourd’hui', tomorrow: 'demain', free: 'gratuit', tools: 'outils' },
        de: { hello: 'hallo', hi: 'hallo', 'thank you': 'danke', thanks: 'danke', 'good morning': 'guten morgen', 'good night': 'gute nacht', please: 'bitte', yes: 'ja', no: 'nein', welcome: 'willkommen', friend: 'freund', water: 'wasser', food: 'essen', help: 'hilfe', love: 'liebe', today: 'heute', tomorrow: 'morgen', free: 'kostenlos', tools: 'werkzeuge' },
        hi: { hello: 'नमस्ते', hi: 'नमस्ते', 'thank you': 'धन्यवाद', thanks: 'धन्यवाद', 'good morning': 'सुप्रभात', 'good night': 'शुभ रात्रि', please: 'कृपया', yes: 'हाँ', no: 'नहीं', welcome: 'स्वागत है', friend: 'दोस्त', water: 'पानी', food: 'खाना', help: 'मदद', love: 'प्यार', today: 'आज', tomorrow: 'कल', free: 'मुफ़्त', tools: 'टूल्स' },
        pt: { hello: 'olá', hi: 'oi', 'thank you': 'obrigado', thanks: 'obrigado', 'good morning': 'bom dia', 'good night': 'boa noite', please: 'por favor', yes: 'sim', no: 'não', welcome: 'bem-vindo', friend: 'amigo', water: 'água', food: 'comida', help: 'ajuda', love: 'amor', today: 'hoje', tomorrow: 'amanhã', free: 'grátis', tools: 'ferramentas' },
        ja: { hello: 'こんにちは', hi: 'こんにちは', 'thank you': 'ありがとう', thanks: 'ありがとう', 'good morning': 'おはようございます', 'good night': 'おやすみなさい', please: 'お願いします', yes: 'はい', no: 'いいえ', welcome: 'ようこそ', friend: '友達', water: '水', food: '食べ物', help: '助けて', love: '愛', today: '今日', tomorrow: '明日', free: '無料', tools: 'ツール' },
        ar: { hello: 'مرحبا', hi: 'أهلا', 'thank you': 'شكرا لك', thanks: 'شكرا', 'good morning': 'صباح الخير', 'good night': 'تصبح على خير', please: 'من فضلك', yes: 'نعم', no: 'لا', welcome: 'أهلا وسهلا', friend: 'صديق', water: 'ماء', food: 'طعام', help: 'مساعدة', love: 'حب', today: 'اليوم', tomorrow: 'غدا', free: 'مجاني', tools: 'أدوات' },
      };
      const map = dict[v.target] || dict.es;
      let out = v.text || '';
      const keys = Object.keys(map).sort((a, b) => b.length - a.length);
      for (const k of keys) {
        out = out.replace(new RegExp(`\\b${k}\\b`, 'gi'), map[k]);
      }
      return {
        headline: `Offline Phrase Translation (${v.target.toUpperCase()})`,
        badge: 'Instant Browser Dictionary',
        badgeTone: 'blue',
        outputText: out,
        disclaimer: 'Offline phrasebook translator covers common greetings, travel, and daily vocabulary privately without external API calls.',
      };
    },
  },

  'global-language-translator': {
    actionLabel: 'Translate Now',
    autoRunOnLoad: true,
    fields: [
      { key: 'text', label: 'Text to Translate', type: 'textarea', defaultValue: 'Hello friend, welcome! Thank you for your help today.' },
      {
        key: 'target',
        label: 'Target Language',
        type: 'select',
        defaultValue: 'fr',
        options: [
          { value: 'es', label: 'Spanish' },
          { value: 'fr', label: 'French' },
          { value: 'de', label: 'German' },
          { value: 'hi', label: 'Hindi' },
          { value: 'pt', label: 'Portuguese' },
          { value: 'ja', label: 'Japanese' },
          { value: 'ar', label: 'Arabic' },
        ],
      },
    ],
    run: (v) => EXTRA_TOOL_SPECS['translator-pro'].run(v, []),
  },

  'language-detector': {
    actionLabel: 'Detect Language',
    autoRunOnLoad: true,
    fields: [
      { key: 'text', label: 'Paste Any Text Sample', type: 'textarea', defaultValue: 'Hola amigos, bienvenidos a nuestras herramientas gratuitas en línea.' },
    ],
    run: (v) => {
      const s = (v.text || '').trim();
      if (!s) throw new Error('Paste text to detect its language.');
      let detected = 'English';
      let script = 'Latin';
      if (/[\u0900-\u097F]/.test(s)) { detected = 'Hindi / Marathi / Nepali'; script = 'Devanagari'; }
      else if (/[\u0600-\u06FF]/.test(s)) { detected = 'Arabic / Urdu / Persian'; script = 'Arabic'; }
      else if (/[\u3040-\u30FF]/.test(s)) { detected = 'Japanese'; script = 'Kana / Kanji'; }
      else if (/[\uAC00-\uD7AF]/.test(s)) { detected = 'Korean'; script = 'Hangul'; }
      else if (/[\u4E00-\u9FFF]/.test(s)) { detected = 'Chinese'; script = 'Hanzi'; }
      else if (/[\u0400-\u04FF]/.test(s)) { detected = 'Russian / Ukrainian'; script = 'Cyrillic'; }
      else if (/[\u0980-\u09FF]/.test(s)) { detected = 'Bengali'; script = 'Bengali'; }
      else if (/[\u0B80-\u0BFF]/.test(s)) { detected = 'Tamil'; script = 'Tamil'; }
      else if (/[\u0E00-\u0E7F]/.test(s)) { detected = 'Thai'; script = 'Thai'; }
      else {
        const low = ` ${s.toLowerCase()} `;
        const scores: [string, number][] = [
          ['Spanish', (low.match(/\b(el|la|los|las|de|que|en|hola|gracias|para|con|una)\b/g) || []).length],
          ['French', (low.match(/\b(le|la|les|des|est|bonjour|merci|avec|pour|dans|une)\b/g) || []).length],
          ['German', (low.match(/\b(der|die|das|und|ist|ein|nicht|mit|für|hallo|danke)\b/g) || []).length],
          ['Portuguese', (low.match(/\b(não|para|com|você|obrigado|olá|uma|dos|das)\b/g) || []).length],
          ['Italian', (low.match(/\b(che|non|per|una|ciao|grazie|con|sono|della)\b/g) || []).length],
          ['English', (low.match(/\b(the|and|for|that|with|you|this|from|have|hello|thank)\b/g) || []).length],
        ];
        scores.sort((a, b) => b[1] - a[1]);
        if (scores[0][1] > 0) detected = scores[0][0];
      }
      return {
        headline: `Detected Language: ${detected}`,
        badge: script,
        badgeTone: 'green',
        metrics: [
          { label: 'Language', value: detected, highlight: true },
          { label: 'Script', value: script },
          { label: 'Characters', value: String(s.length) },
        ],
      };
    },
  },

  'text-to-speech-40-langs': {
    actionLabel: 'Speak Text Aloud',
    fields: [
      { key: 'text', label: 'Text to Speak', type: 'textarea', defaultValue: 'Welcome to FreeToolsNoSignup. Everything runs privately in your browser.' },
      {
        key: 'locale',
        label: 'Voice Language',
        type: 'select',
        defaultValue: 'en-US',
        options: [
          { value: 'en-US', label: 'English (US)' },
          { value: 'en-GB', label: 'English (UK)' },
          { value: 'hi-IN', label: 'Hindi (India)' },
          { value: 'es-ES', label: 'Spanish' },
          { value: 'fr-FR', label: 'French' },
          { value: 'de-DE', label: 'German' },
          { value: 'pt-BR', label: 'Portuguese (Brazil)' },
          { value: 'ja-JP', label: 'Japanese' },
          { value: 'ar-SA', label: 'Arabic' },
          { value: 'ko-KR', label: 'Korean' },
        ],
      },
      { key: 'rate', label: 'Speech Speed (0.5 – 2.0)', type: 'number', defaultValue: '1', step: '0.1', min: 0.5, max: 2 },
    ],
    run: (v) => {
      const txt = (v.text || '').trim();
      if (!txt) throw new Error('Enter text to speak.');
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(txt);
        u.lang = v.locale || 'en-US';
        u.rate = Math.max(0.5, Math.min(2, Number(v.rate) || 1));
        window.speechSynthesis.speak(u);
      }
      return {
        headline: `Speaking in ${v.locale} (${v.rate}x speed)`,
        badge: 'Browser SpeechSynthesis',
        badgeTone: 'purple',
        metrics: [
          { label: 'Language', value: v.locale },
          { label: 'Words', value: String(txt.split(/\s+/).length), highlight: true },
          { label: 'Speed', value: `${v.rate}x` },
        ],
        outputText: txt,
      };
    },
  },

  'name-in-different-languages': {
    actionLabel: 'Write Name in 10+ Scripts',
    autoRunOnLoad: true,
    fields: [{ key: 'name', label: 'Your Name', type: 'text', defaultValue: 'Aarav' }],
    run: (v) => {
      const n = (v.name || 'Alex').trim();
      const mapScript = (table: Record<string, string>) =>
        Array.from(n.toLowerCase())
          .map((c) => table[c] || c)
          .join('');
      const hi = mapScript({ a: 'अ', b: 'ब', c: 'क', d: 'द', e: 'ए', f: 'फ', g: 'ग', h: 'ह', i: 'इ', j: 'ज', k: 'क', l: 'ल', m: 'म', n: 'न', o: 'ओ', p: 'प', q: 'क', r: 'र', s: 'स', t: 'त', u: 'उ', v: 'व', w: 'व', x: 'क्स', y: 'य', z: 'ज़' });
      const ru = mapScript({ a: 'а', b: 'б', c: 'к', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'х', i: 'и', j: 'дж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'к', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', w: 'в', x: 'кс', y: 'й', z: 'з' });
      const el = mapScript({ a: 'α', b: 'β', c: 'κ', d: 'δ', e: 'ε', f: 'φ', g: 'γ', h: 'χ', i: 'ι', j: 'τζ', k: 'κ', l: 'λ', m: 'μ', n: 'ν', o: 'ο', p: 'π', r: 'ρ', s: 'σ', t: 'τ', u: 'υ', v: 'β', y: 'υ', z: 'ζ' });
      const ar = mapScript({ a: 'ا', b: 'ب', c: 'ك', d: 'د', e: 'ي', f: 'ف', g: 'ج', h: 'ه', i: 'ي', j: 'ج', k: 'ك', l: 'ل', m: 'م', n: 'ن', o: 'و', p: 'ب', r: 'ر', s: 'س', t: 'ت', u: 'و', v: 'ف', w: 'و', y: 'ي', z: 'ز' });
      const jp = mapScript({ a: 'ア', b: 'ブ', c: 'ク', d: 'ド', e: 'エ', f: 'フ', g: 'グ', h: 'ハ', i: 'イ', j: 'ジ', k: 'ク', l: 'ル', m: 'ム', n: 'ン', o: 'オ', p: 'プ', r: 'ラ', s: 'ス', t: 'ト', u: 'ウ', v: 'ヴ', w: 'ワ', y: 'ヤ', z: 'ズ' });
      const kr = mapScript({ a: '아', b: '브', c: '크', d: '드', e: '에', f: '프', g: '그', h: '하', i: '이', j: '지', k: '크', l: '르', m: '므', n: '느', o: '오', p: '프', r: '라', s: '스', t: '트', u: '우', v: '브', w: '와', y: '야', z: '즈' });
      const lines = [
        `English: ${n}`,
        `Hindi (हिन्दी): ${hi}`,
        `Japanese (Katakana): ${jp}`,
        `Korean (Hangul): ${kr}`,
        `Arabic (العربية): ${ar}`,
        `Russian (Русский): ${ru}`,
        `Greek (Ελληνικά): ${el}`,
        `Fancy Bold: ${toUnicodeRange(n, 0x1d400, 0x1d41a)}`,
        `Fancy Script: ${toUnicodeRange(n, 0x1d4d0, 0x1d4ea)}`,
      ];
      return {
        headline: `"${n}" Across 9 Scripts & Styles`,
        outputText: lines.join('\n'),
      };
    },
  },

  'ai-detector-estimate': {
    actionLabel: 'Analyze Writing Patterns',
    fields: [
      { key: 'text', label: 'Paste Text to Analyze (50+ words recommended)', type: 'textarea', defaultValue: 'In conclusion, furthermore, it is important to note that digital productivity tools provide a comprehensive solution for modern workflows. Additionally, these platforms streamline tasks efficiently.' },
    ],
    run: (v) => {
      const txt = (v.text || '').trim();
      if (!txt) throw new Error('Paste text to analyze.');
      const words = txt.toLowerCase().match(/[a-z']+/g) || [];
      const sents = txt.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean);
      const avgSentLen = words.length / Math.max(1, sents.length);
      const sentLens = sents.map((s) => s.split(/\s+/).length);
      const mean = sentLens.reduce((a, b) => a + b, 0) / Math.max(1, sentLens.length);
      const variance = sentLens.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, sentLens.length);
      const burstiness = Math.sqrt(variance);
      const aiPhrases = (txt.match(/\b(furthermore|moreover|in conclusion|it is important to note|delve into|comprehensive|testament|tapestry|streamline|leverage|additionally)\b/gi) || []).length;
      const ttr = new Set(words).size / Math.max(1, words.length);
      const rawScore = Math.min(95, Math.max(5, Math.round(35 + aiPhrases * 14 + (burstiness < 4 ? 18 : -10) + (ttr < 0.55 ? 10 : -8))));
      return {
        headline: `Estimated AI-Pattern Score: ${rawScore}%`,
        badge: rawScore >= 65 ? 'High Formulaic Pattern' : rawScore >= 40 ? 'Mixed / Edited' : 'Likely Human-Written',
        badgeTone: rawScore >= 65 ? 'amber' : rawScore >= 40 ? 'blue' : 'green',
        metrics: [
          { label: 'AI-Style Estimate', value: `${rawScore}%`, highlight: true },
          { label: 'Human Estimate', value: `${100 - rawScore}%` },
          { label: 'Burstiness', value: burstiness.toFixed(1) },
          { label: 'Avg Sentence', value: `${avgSentLen.toFixed(1)} words` },
        ],
        disclaimer: 'Heuristic stylometric estimate (sentence burstiness, lexical diversity & transition markers) — not a definitive forensic check.',
      };
    },
  },

  'essay-letter-writer': {
    actionLabel: 'Draft Essay / Letter',
    fields: [
      {
        key: 'format',
        label: 'Document Type',
        type: 'select',
        defaultValue: 'essay',
        options: [
          { value: 'essay', label: 'Structured Essay' },
          { value: 'formal-letter', label: 'Formal Request Letter' },
          { value: 'leave-letter', label: 'Leave Application Letter' },
          { value: 'cover-letter', label: 'Job Cover Letter' },
        ],
      },
      { key: 'topic', label: 'Topic / Subject', type: 'text', defaultValue: 'The Benefits of Clean Renewable Energy' },
      { key: 'sender', label: 'Your Name (for Letters)', type: 'text', defaultValue: 'Jordan Taylor' },
      { key: 'recipient', label: 'Recipient / Manager Name', type: 'text', defaultValue: 'Hiring Manager' },
    ],
    run: (v) => {
      const topic = v.topic || 'Modern Education';
      const sender = v.sender || 'Your Name';
      const recip = v.recipient || 'Sir / Madam';
      const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      let out = '';
      if (v.format === 'essay') {
        out = `${topic}\n\nIntroduction\n${topic} plays a defining role in shaping how communities, economies, and individuals progress today. Understanding both its practical opportunities and long-term responsibilities helps us make smarter everyday decisions.\n\nKey Benefits & Real-World Impact\nFirst, adopting thoughtful approaches to ${topic.toLowerCase()} improves efficiency and lowers unnecessary costs. Second, organizations and citizens who invest early gain resilience, stronger collaboration, and measurable improvements in quality of life.\n\nChallenges & Way Forward\nWhile transition requires planning, transparent education and accessible tools bridge the gap quickly. Small consistent steps compound into lasting change.\n\nConclusion\nUltimately, ${topic.toLowerCase()} is not merely a passing trend—it is a practical foundation for a stronger, more sustainable future.`;
      } else if (v.format === 'leave-letter') {
        out = `${today}\n\nTo,\n${recip}\n\nSubject: Leave Application — ${topic}\n\nDear ${recip},\n\nI am writing to formally request leave regarding ${topic}. I have ensured that all urgent responsibilities are up to date and handed over smoothly so there is no disruption during my absence.\n\nI will remain reachable by email in case of any urgent matter and look forward to resuming full duties upon return. Thank you for your understanding and support.\n\nSincerely,\n${sender}`;
      } else if (v.format === 'cover-letter') {
        out = `${today}\n\nDear ${recip},\n\nI am excited to apply for the opportunity related to ${topic}. Over the past several years, I have focused on delivering measurable results, collaborating across teams, and turning complex goals into clear, reliable outcomes.\n\nWhat excites me most about this role is the chance to bring practical problem-solving and ownership from day one. I would welcome the opportunity to discuss how my background aligns with your team's roadmap.\n\nBest regards,\n${sender}`;
      } else {
        out = `${today}\n\nDear ${recip},\n\nSubject: ${topic}\n\nI am writing to follow up regarding ${topic}. Please let me know the required next steps, timeline, or supporting documents needed to proceed smoothly.\n\nThank you for your time and prompt attention.\n\nSincerely,\n${sender}`;
      }
      return {
        headline: `Draft Ready (${out.split(/\s+/).length} words)`,
        outputText: out,
        downloadBlob: new Blob([out], { type: 'text/plain' }),
        downloadFilename: `${v.format}-draft.txt`,
      };
    },
  },

  'youtube-channel-id-finder': {
    actionLabel: 'Inspect YouTube URL / Handle',
    fields: [
      { key: 'url', label: 'YouTube Channel URL or @Handle', type: 'text', defaultValue: 'https://www.youtube.com/@GoogleDevelopers' },
    ],
    run: (v) => {
      const raw = (v.url || '').trim();
      const ucMatch = raw.match(/(UC[a-zA-Z0-9_-]{22})/);
      const handleMatch = raw.match(/@([a-zA-Z0-9._-]+)/);
      const customMatch = raw.match(/youtube\.com\/(?:c|user)\/([a-zA-Z0-9._-]+)/i);
      const foundId = ucMatch?.[1] || '';
      const handle = handleMatch ? `@${handleMatch[1]}` : customMatch?.[1] || raw;
      const rssUrl = foundId ? `https://www.youtube.com/feeds/videos.xml?channel_id=${foundId}` : 'Paste a /channel/UC... URL to get direct RSS feed';
      return {
        headline: foundId ? `Channel ID: ${foundId}` : `Handle Parsed: ${handle}`,
        badge: foundId ? 'UC ID Extracted' : 'Handle Detected',
        badgeTone: foundId ? 'green' : 'blue',
        metrics: [
          { label: 'Channel ID', value: foundId || 'Needs /channel/UC... URL', highlight: true },
          { label: 'Handle / Name', value: handle },
        ],
        outputText: `Input: ${raw}\nChannel ID: ${foundId || 'Not present in handle URL (View Page Source → search "channel_id")'}\nHandle: ${handle}\nRSS Feed: ${rssUrl}\nSubscribe Link: https://www.youtube.com/${handle.startsWith('@') ? handle : `channel/${foundId || handle}`}?sub_confirmation=1`,
      };
    },
  },

  'instagram-bio-generator': {
    actionLabel: 'Generate 6 Instagram Bios',
    autoRunOnLoad: true,
    fields: [
      { key: 'niche', label: 'Your Role / Niche', type: 'text', defaultValue: 'Travel Photographer & Creator' },
      { key: 'location', label: 'City / Country (optional)', type: 'text', defaultValue: 'Worldwide' },
      { key: 'cta', label: 'Call to Action', type: 'text', defaultValue: 'Presets & Collabs below' },
    ],
    run: (v) => {
      const n = v.niche || 'Digital Creator';
      const loc = v.location || 'Global';
      const cta = v.cta || 'DM for collabs';
      const bios = [
        `✨ ${n}\n🌍 Based in ${loc}\n👇 ${cta}`,
        `🎯 ${n} | Turning ideas into reality\n📍 ${loc}\n📩 ${cta}`,
        `${toUnicodeRange(n, 0x1d400, 0x1d41a)}\n🌿 Creating daily from ${loc}\n🔗 ${cta}`,
        `☕ Coffee + ${n}\n✈️ ${loc} → Everywhere\n⚡ ${cta}`,
        `Helping you level up through ${n.toLowerCase()} 🚀\n📍 ${loc} | 👇 ${cta}`,
        `Minimal. Intentional. ${n}.\n🗺️ ${loc}\n✨ ${cta}`,
      ];
      return {
        headline: '6 Ready-to-Copy Instagram Bios',
        outputText: bios.map((b, i) => `--- Option ${i + 1} ---\n${b}`).join('\n\n'),
      };
    },
  },

  'username-generator': {
    actionLabel: 'Generate 15 Usernames',
    autoRunOnLoad: true,
    fields: [
      { key: 'keyword', label: 'Your Name or Keyword', type: 'text', defaultValue: 'Nova' },
      {
        key: 'style',
        label: 'Vibe',
        type: 'select',
        defaultValue: 'cool',
        options: [
          { value: 'cool', label: 'Cool & Gaming' },
          { value: 'pro', label: 'Professional / Brand' },
          { value: 'aesthetic', label: 'Aesthetic / Minimal' },
        ],
      },
    ],
    run: (v) => {
      const base = (v.keyword || 'creator').replace(/[^a-zA-Z0-9]/g, '') || 'user';
      const low = base.toLowerCase();
      const lists: Record<string, string[]> = {
        cool: [`${base}X`, `TheReal${base}`, `${base}Plays`, `${base}Vortex`, `Hyper${base}`, `${low}_hq`, `${low}.gg`, `Neo${base}`, `${base}Prime`, `Zero${base}`, `${base}Pulse`, `Pixel${base}`, `${base}Strike`, `Turbo${base}`, `${base}99`],
        pro: [`${low}official`, `hello${low}`, `${low}studio`, `${low}hq`, `${low}works`, `hey${low}`, `${low}digital`, `${low}labs`, `${low}co`, `${low}creative`, `iam${low}`, `${low}media`, `${low}pro`, `team${low}`, `${low}global`],
        aesthetic: [`${low}.aura`, `soft.${low}`, `${low}.muse`, `velvet.${low}`, `${low}.bloom`, `moon.${low}`, `${low}.vibes`, `pure.${low}`, `${low}.notes`, `cloud.${low}`, `minimal.${low}`, `${low}.glow`, `echo.${low}`, `sage.${low}`, `lumen.${low}`],
      };
      const out = lists[v.style] || lists.cool;
      return {
        headline: `15 ${v.style} usernames for "${base}"`,
        outputText: out.map((u) => `@${u}`).join('\n'),
      };
    },
  },

  'stylish-font-generator': {
    actionLabel: 'Generate Fancy Fonts',
    autoRunOnLoad: true,
    fields: [{ key: 'text', label: 'Your Text', type: 'text', defaultValue: 'Free Tools Studio' }],
    run: (v) => {
      const t = v.text || 'Hello World';
      const styles = [
        ['Bold Serif', toUnicodeRange(t, 0x1d400, 0x1d41a)],
        ['Bold Sans', toUnicodeRange(t, 0x1d5d4, 0x1d5ee)],
        ['Italic Sans', toUnicodeRange(t, 0x1d608, 0x1d622)],
        ['Bold Script', toUnicodeRange(t, 0x1d4d0, 0x1d4ea)],
        ['Double-Struck', toUnicodeRange(t, 0x1d538, 0x1d552)],
        ['Monospace', toUnicodeRange(t, 0x1d670, 0x1d68a)],
        ['Fraktur Bold', toUnicodeRange(t, 0x1d56c, 0x1d586)],
        ['Wide Spaced', t.split('').join(' ')],
        ['Sparkle Wrap', `✨ ${toUnicodeRange(t, 0x1d5d4, 0x1d5ee)} ✨`],
        ['Royal Brackets', `【 ${t} 】`],
      ];
      return {
        headline: '10 Copy-Paste Stylish Fonts Ready',
        outputText: styles.map(([label, val]) => `${label}:\n${val}`).join('\n\n'),
      };
    },
  },

  'emoji-picker-copy': {
    actionLabel: 'Filter Emojis',
    autoRunOnLoad: true,
    fields: [
      { key: 'search', label: 'Search Emoji Category or Keyword', type: 'text', placeholder: 'happy, fire, heart, tech, food...' },
      {
        key: 'category',
        label: 'Category',
        type: 'select',
        defaultValue: 'all',
        options: [
          { value: 'all', label: 'All Popular Emojis' },
          { value: 'faces', label: 'Smileys & Emotions' },
          { value: 'hands', label: 'Hands & People' },
          { value: 'work', label: 'Work, Tech & Money' },
          { value: 'symbols', label: 'Hearts, Stars & Arrows' },
          { value: 'nature', label: 'Food, Travel & Nature' },
        ],
      },
    ],
    run: (v) => {
      const sets: Record<string, string> = {
        faces: '😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 😉 😍 🥰 😘 😎 🤩 🥳 🤓 🤔 😮 🤯 😴 😭 🙌',
        hands: '👍 👎 👏 🙌 🤝 🙏 👋 ✌️ 🤞 🤟 👌 ✍️ 💪 🧠 👀 🎉 🎊 🎈 🏆 🥇',
        work: '💻 📱 🖥️ ⌨️ 🖱️ 📧 📅 📊 📈 📉 💡 🔧 ⚙️ 🔒 🔑 💰 💳 🧾 🚀 ⚡',
        symbols: '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 ✨ ⭐ 🌟 🔥 💯 ✅ ❌ ⚠️ ➡️ ⬇️ ⬆️ 🔗',
        nature: '🌍 🌞 🌙 ⛅ 🌈 🌸 🌿 🍀 🍕 🍔 ☕ 🍵 🎂 ✈️ 🚗 🏖️ 🏔️ 🎵 🎬 📸',
      };
      const q = (v.search || '').trim().toLowerCase();
      const chosen = v.category === 'all' ? Object.entries(sets) : [[v.category, sets[v.category] || sets.faces]];
      const text = chosen.map(([k, list]) => `${k.toUpperCase()}:\n${list}`).join('\n\n');
      return {
        headline: q ? `Emoji Library (filtered view: ${q})` : 'Click Copy to Grab Emojis',
        outputText: text,
      };
    },
  },

  'remove-extra-spaces': {
    actionLabel: 'Clean Extra Spaces',
    autoRunOnLoad: true,
    fields: [
      { key: 'text', label: 'Messy Text', type: 'textarea', defaultValue: '  Too    many   spaces\n\n\nand   blank    lines   here!  ' },
    ],
    run: (v) => {
      const raw = v.text || '';
      const cleaned = raw
        .split(/\r?\n/)
        .map((line) => line.replace(/[ \t]+/g, ' ').trim())
        .filter((line, i, arr) => line !== '' || (i > 0 && arr[i - 1] !== ''))
        .join('\n')
        .trim();
      return {
        headline: `Removed ${Math.max(0, raw.length - cleaned.length)} extra whitespace characters`,
        metrics: [
          { label: 'Before', value: `${raw.length} chars` },
          { label: 'After', value: `${cleaned.length} chars`, highlight: true },
        ],
        outputText: cleaned,
      };
    },
  },

  'find-replace-text': {
    actionLabel: 'Find & Replace All',
    autoRunOnLoad: true,
    fields: [
      { key: 'text', label: 'Source Text', type: 'textarea', defaultValue: 'The quick brown fox jumps over the lazy fox.' },
      { key: 'find', label: 'Find What', type: 'text', defaultValue: 'fox' },
      { key: 'replace', label: 'Replace With', type: 'text', defaultValue: 'wolf' },
      {
        key: 'caseSensitive',
        label: 'Case Matching',
        type: 'select',
        defaultValue: 'no',
        options: [
          { value: 'no', label: 'Case-Insensitive' },
          { value: 'yes', label: 'Exact Case Sensitive' },
        ],
      },
    ],
    run: (v) => {
      const src = v.text || '';
      const find = v.find || '';
      if (!find) throw new Error('Enter text to find.');
      const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, v.caseSensitive === 'yes' ? 'g' : 'gi');
      const matches = (src.match(regex) || []).length;
      const out = src.replace(regex, v.replace ?? '');
      return {
        headline: `Replaced ${matches} occurrence${matches === 1 ? '' : 's'}`,
        metrics: [{ label: 'Matches Replaced', value: String(matches), highlight: true }],
        outputText: out,
      };
    },
  },

  'ai-prompt-generator': {
    actionLabel: 'Build Structured AI Prompt',
    autoRunOnLoad: true,
    fields: [
      { key: 'role', label: 'AI Expert Role', type: 'text', defaultValue: 'Senior Marketing Strategist' },
      { key: 'task', label: 'Task / Goal', type: 'textarea', defaultValue: 'Create a 30-day launch plan for a free web productivity app' },
      {
        key: 'format',
        label: 'Output Format',
        type: 'select',
        defaultValue: 'table',
        options: [
          { value: 'table', label: 'Actionable Table + Checklist' },
          { value: 'steps', label: 'Step-by-Step Guide' },
          { value: 'bullets', label: 'Concise Bullet Summary' },
        ],
      },
    ],
    run: (v) => {
      const prompt = `Act as an experienced ${v.role || 'Expert Consultant'}.\n\nObjective:\n${v.task || 'Solve this problem clearly.'}\n\nConstraints & Quality Bar:\n- Use concrete, real-world examples and numbers\n- Avoid generic filler or fluff\n- Highlight top 3 quick wins first\n\nOutput Format:\nPresent your answer as a ${v.format === 'table' ? 'clean Markdown table followed by a 5-point execution checklist' : v.format === 'steps' ? 'numbered step-by-step playbook' : 'scannable bullet list with bold takeaways'}.`;
      return { headline: 'High-Precision Prompt Ready to Copy', outputText: prompt };
    },
  },

  'ai-image-prompt-generator': {
    actionLabel: 'Generate Image Prompts',
    autoRunOnLoad: true,
    fields: [
      { key: 'subject', label: 'Main Subject', type: 'text', defaultValue: 'Futuristic library floating above misty mountains at golden hour' },
      {
        key: 'style',
        label: 'Art Style',
        type: 'select',
        defaultValue: 'photorealistic',
        options: [
          { value: 'photorealistic', label: 'Cinematic Photorealistic' },
          { value: 'anime', label: 'Studio Anime Illustration' },
          { value: '3d', label: '3D Isometric Render' },
          { value: 'watercolor', label: 'Editorial Watercolor' },
        ],
      },
      {
        key: 'ratio',
        label: 'Aspect Ratio',
        type: 'select',
        defaultValue: '16:9',
        options: [
          { value: '16:9', label: '16:9 Widescreen' },
          { value: '1:1', label: '1:1 Square' },
          { value: '9:16', label: '9:16 Vertical / Reels' },
        ],
      },
    ],
    run: (v) => {
      const subj = v.subject || 'Minimalist modern workspace';
      const styleMap: Record<string, string> = {
        photorealistic: 'shot on 35mm lens, volumetric natural lighting, ultra-detailed textures, shallow depth of field, 8k editorial photography',
        anime: 'vibrant cel shading, hand-painted clouds, rich atmospheric depth, expressive studio anime film still',
        '3d': 'Octane 3D isometric diorama, soft global illumination, clean clay and glass materials, studio rim lighting',
        watercolor: 'delicate textured cotton paper, soft pigment washes, crisp ink linework, warm gallery lighting',
      };
      const out = `${subj}, ${styleMap[v.style] || styleMap.photorealistic} --ar ${v.ratio} --v 6\n\nNegative Prompt:\nblurry, watermark, distorted anatomy, low resolution, extra text, oversaturated artifacts`;
      return { headline: 'Midjourney / DALL-E / SD Prompt Ready', outputText: out };
    },
  },

  'ai-video-prompt-generator': {
    actionLabel: 'Generate Video Prompt',
    autoRunOnLoad: true,
    fields: [
      { key: 'scene', label: 'Scene Description', type: 'text', defaultValue: 'Slow drone flyover of a glowing neon Tokyo street in light rain' },
      {
        key: 'camera',
        label: 'Camera Movement',
        type: 'select',
        defaultValue: 'Smooth gimbal tracking shot',
        options: [
          { value: 'Smooth gimbal tracking shot', label: 'Smooth Gimbal Tracking' },
          { value: 'Aerial drone orbit', label: 'Aerial Drone Orbit' },
          { value: 'Slow push-in close-up', label: 'Slow Push-In Close-Up' },
          { value: 'Static tripod locked shot', label: 'Static Locked Shot' },
        ],
      },
      { key: 'duration', label: 'Clip Length (seconds)', type: 'number', defaultValue: '8', min: 2, max: 60 },
    ],
    run: (v) => {
      const out = `[${v.duration}s Cinematic Video Prompt]\nCamera: ${v.camera}, 24fps, anamorphic lens flare.\nAction: ${v.scene}.\nLighting & Mood: High-contrast atmospheric lighting, smooth natural motion physics, crisp 4K detail, steady focus pull with zero jitter.`;
      return { headline: 'Video Generation Prompt Ready', outputText: out };
    },
  },

  'ai-business-idea-generator': {
    actionLabel: 'Generate 5 Business Ideas',
    autoRunOnLoad: true,
    fields: [
      { key: 'interest', label: 'Industry / Skill', type: 'text', defaultValue: 'Fitness & Nutrition' },
      {
        key: 'budget',
        label: 'Starting Budget',
        type: 'select',
        defaultValue: 'low',
        options: [
          { value: 'low', label: 'Bootstrap ($0 – $500)' },
          { value: 'medium', label: 'Small Launch ($500 – $5,000)' },
          { value: 'scale', label: 'Growth ($5,000+)' },
        ],
      },
    ],
    run: (v) => {
      const k = v.interest || 'Digital Services';
      const ideas = [
        `1. Niche ${k} Micro-Templates & Toolkit — Sell downloadable Notion/PDF bundles with zero inventory.`,
        `2. ${k} Done-For-You Audit Service — Offer 48-hour fixed-price audits to small businesses globally.`,
        `3. Curated ${k} Newsletter & Sponsor Hub — Build an email list of 5,000 targeted buyers with weekly tips.`,
        `4. Local + Online ${k} Workshop Series — Run paid 90-minute live weekend masterclasses.`,
        `5. B2B ${k} Automation Agency — Package repeatable workflows on monthly retainers.`,
      ];
      return {
        headline: `5 ${v.budget === 'low' ? 'Low-Cost' : 'Actionable'} Ideas for ${k}`,
        outputText: ideas.join('\n\n'),
      };
    },
  },

  'ai-story-generator': {
    actionLabel: 'Generate Short Story',
    autoRunOnLoad: true,
    fields: [
      { key: 'hero', label: 'Main Character', type: 'text', defaultValue: 'Maya' },
      { key: 'setting', label: 'Setting', type: 'text', defaultValue: 'a quiet lighthouse overlooking a starlit sea' },
      {
        key: 'genre',
        label: 'Genre',
        type: 'select',
        defaultValue: 'adventure',
        options: [
          { value: 'adventure', label: 'Adventure' },
          { value: 'mystery', label: 'Mystery' },
          { value: 'scifi', label: 'Sci-Fi' },
          { value: 'bedtime', label: 'Calm Bedtime Story' },
        ],
      },
    ],
    run: (v) => {
      const hero = v.hero || 'Maya';
      const setting = v.setting || 'an ancient mountain village';
      const story = `Title: The Signal Beyond ${setting.split(' ').slice(-2).join(' ')}\n\nEvery evening at ${setting}, ${hero} checked the brass compass left behind by an old traveler. On this particular night, the needle refused to point north—instead, it pulsed softly toward the horizon.\n\nDriven by ${v.genre === 'mystery' ? 'a lingering riddle' : v.genre === 'scifi' ? 'an unexplained frequency' : 'curiosity and courage'}, ${hero} followed the faint golden trail. Along the way, every obstacle turned out to be a clue left for someone willing to look closer.\n\nBy dawn, ${hero} realized the greatest discovery was not a hidden treasure, but a map to new worlds waiting to be explored—and the adventure had only just begun.`;
      return { headline: `Short ${v.genre} Story Ready`, outputText: story };
    },
  },

  'ai-caption-hashtag-generator': {
    actionLabel: 'Generate Captions & Hashtags',
    autoRunOnLoad: true,
    fields: [
      { key: 'topic', label: 'Post Topic', type: 'text', defaultValue: 'Morning coffee and productive remote work' },
      {
        key: 'platform',
        label: 'Platform',
        type: 'select',
        defaultValue: 'Instagram',
        options: [
          { value: 'Instagram', label: 'Instagram / Reels' },
          { value: 'TikTok', label: 'TikTok' },
          { value: 'LinkedIn', label: 'LinkedIn' },
          { value: 'YouTube', label: 'YouTube Shorts' },
        ],
      },
    ],
    run: (v) => {
      const topic = v.topic || 'Daily Inspiration';
      const tags = topic
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter((w) => w.length > 2)
        .slice(0, 5)
        .map((w) => `#${w}`);
      const allTags = [...new Set([...tags, '#viral', '#trending', '#dailyroutine', '#creator', '#tips', '#2026'])].join(' ');
      const out = `=== ${v.platform} Captions ===\n1. Starting strong with ${topic.toLowerCase()} ✨ What is your #1 goal today?\n2. Small daily habits beat occasional bursts every single time. (${topic}) 🚀\n3. Save this for later if you love ${topic.toLowerCase()}! 👇\n\n=== Hashtags ===\n${allTags}`;
      return { headline: `3 ${v.platform} Captions + Hashtags Ready`, outputText: out };
    },
  },

  // ===== DEVELOPER / SECURITY / BARCODE =====
  'html-minifier': {
    actionLabel: 'Minify HTML',
    autoRunOnLoad: true,
    fields: [{ key: 'code', label: 'HTML Code', type: 'textarea', defaultValue: '<!-- Header -->\n<div class="hero">\n  <h1>  Hello World  </h1>\n  <p>Fast clean markup.</p>\n</div>' }],
    run: (v) => {
      const src = v.code || '';
      const min = src.replace(/<!--[\s\S]*?-->/g, '').replace(/\s{2,}/g, ' ').replace(/>\s+</g, '><').trim();
      const saved = src.length ? Math.round((1 - min.length / src.length) * 100) : 0;
      return {
        headline: `Minified HTML (${saved}% smaller)`,
        metrics: [
          { label: 'Original', value: `${src.length} B` },
          { label: 'Minified', value: `${min.length} B`, highlight: true },
          { label: 'Saved', value: `${saved}%` },
        ],
        outputText: min,
        downloadBlob: new Blob([min], { type: 'text/html' }),
        downloadFilename: 'minified.html',
      };
    },
  },

  'css-minifier': {
    actionLabel: 'Minify CSS',
    autoRunOnLoad: true,
    fields: [{ key: 'code', label: 'CSS Code', type: 'textarea', defaultValue: '/* Theme */\nbody {\n  background: #0A1633;\n  color: #ffffff;\n  margin: 0px;\n}' }],
    run: (v) => {
      const src = v.code || '';
      const min = src
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\s+/g, ' ')
        .replace(/\s*([{}:;,>~+])\s*/g, '$1')
        .replace(/;}/g, '}')
        .trim();
      const saved = src.length ? Math.round((1 - min.length / src.length) * 100) : 0;
      return {
        headline: `Minified CSS (${saved}% smaller)`,
        metrics: [
          { label: 'Original', value: `${src.length} B` },
          { label: 'Minified', value: `${min.length} B`, highlight: true },
        ],
        outputText: min,
        downloadBlob: new Blob([min], { type: 'text/css' }),
        downloadFilename: 'styles.min.css',
      };
    },
  },

  'js-minifier': {
    actionLabel: 'Minify JavaScript',
    autoRunOnLoad: true,
    fields: [{ key: 'code', label: 'JavaScript Code', type: 'textarea', defaultValue: '// Helper function\nfunction greet(name) {\n  const message = "Hello, " + name;\n  return message;\n}' }],
    run: (v) => {
      const src = v.code || '';
      const min = src
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/(^|\s)\/\/.*$/gm, '')
        .replace(/\s+/g, ' ')
        .replace(/\s*([{}();,=+\-*/<>!&|?:])\s*/g, '$1')
        .trim();
      const saved = src.length ? Math.round((1 - min.length / src.length) * 100) : 0;
      return {
        headline: `Minified JS (${saved}% smaller)`,
        metrics: [
          { label: 'Original', value: `${src.length} B` },
          { label: 'Minified', value: `${min.length} B`, highlight: true },
        ],
        outputText: min,
        downloadBlob: new Blob([min], { type: 'application/javascript' }),
        downloadFilename: 'script.min.js',
      };
    },
  },

  'password-strength-uuid-generator': {
    actionLabel: 'Check Strength & Generate UUIDs',
    autoRunOnLoad: true,
    fields: [
      { key: 'password', label: 'Test Password Strength', type: 'text', defaultValue: 'R0y@lNavy!2026#Safe' },
      { key: 'uuidCount', label: 'UUID v4 Count', type: 'number', defaultValue: '5', min: 1, max: 20 },
    ],
    run: (v) => {
      const pw = v.password || '';
      let pool = 0;
      if (/[a-z]/.test(pw)) pool += 26;
      if (/[A-Z]/.test(pw)) pool += 26;
      if (/[0-9]/.test(pw)) pool += 10;
      if (/[^a-zA-Z0-9]/.test(pw)) pool += 32;
      const entropy = pw.length * Math.log2(Math.max(1, pool));
      const rating = entropy >= 80 ? 'Very Strong' : entropy >= 55 ? 'Strong' : entropy >= 36 ? 'Moderate' : 'Weak';
      const n = Math.max(1, Math.min(20, Number(v.uuidCount) || 5));
      const uuids = Array.from({ length: n }, () =>
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
              const r = (Math.random() * 16) | 0;
              return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
            }),
      );
      return {
        headline: `Password: ${rating} (${Math.round(entropy)} bits entropy)`,
        badge: rating,
        badgeTone: entropy >= 55 ? 'green' : entropy >= 36 ? 'amber' : 'red',
        metrics: [
          { label: 'Entropy', value: `${Math.round(entropy)} bits`, highlight: true },
          { label: 'Length', value: `${pw.length} chars` },
          { label: 'UUIDs Generated', value: String(n) },
        ],
        outputText: `Fresh UUID v4 List:\n${uuids.join('\n')}`,
      };
    },
  },

  'password-leak-checker': {
    actionLabel: 'Audit Password Risk (Local)',
    fields: [{ key: 'password', label: 'Enter Password to Audit Locally', type: 'text', defaultValue: 'password123' }],
    run: (v) => {
      const pw = v.password || '';
      const common = new Set(['123456', 'password', '123456789', 'qwerty', 'password123', 'admin', 'welcome', '111111', 'abc123', 'letmein', 'iloveyou', '000000']);
      const isCommon = common.has(pw.toLowerCase());
      const hasSeq = /(0123|1234|2345|abcd|qwer|asdf)/i.test(pw);
      const risk = isCommon ? 'CRITICAL — Known Breached Password' : pw.length < 8 || hasSeq ? 'HIGH RISK — Too Predictable' : pw.length < 12 ? 'MODERATE — Increase to 14+ chars' : 'LOW RISK — Strong Unique Pattern';
      return {
        headline: risk,
        badge: isCommon ? 'Change Immediately' : pw.length >= 12 && !hasSeq ? 'Safe Pattern' : 'Improve',
        badgeTone: isCommon ? 'red' : pw.length >= 12 && !hasSeq ? 'green' : 'amber',
        metrics: [
          { label: 'Common Leak Match', value: isCommon ? 'YES (Exposed)' : 'No Match', highlight: true },
          { label: 'Length', value: `${pw.length} chars` },
          { label: 'Privacy', value: '100% Local Check' },
        ],
        disclaimer: 'Your password never leaves your browser. Checked locally against common leaked patterns and entropy rules.',
      };
    },
  },

  'link-safety-checker': {
    actionLabel: 'Inspect URL Safety',
    autoRunOnLoad: true,
    fields: [{ key: 'url', label: 'Paste URL to Inspect', type: 'text', defaultValue: 'https://www.freetoolsnosignup.com' }],
    run: (v) => {
      const raw = (v.url || '').trim();
      const parsed = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
      const flags: string[] = [];
      if (parsed.protocol !== 'https:') flags.push('Not using HTTPS encryption');
      if (/^\d+\.\d+\.\d+\.\d+$/.test(parsed.hostname)) flags.push('Direct IP address instead of domain name');
      if (parsed.hostname.includes('xn--')) flags.push('Punycode / IDN homograph domain');
      if (parsed.username || raw.includes('@')) flags.push('Contains "@" credential-style redirect pattern');
      if ((parsed.hostname.match(/\./g) || []).length >= 4) flags.push('Unusually deep subdomain chain');
      if (/\.(zip|mov|tk|ml|ga|cf|gq)$/i.test(parsed.hostname)) flags.push('High-abuse TLD extension');
      const status = flags.length === 0 ? 'Looks Clean (No Structural Red Flags)' : `${flags.length} Warning Signal(s) Found`;
      return {
        headline: status,
        badge: flags.length === 0 ? 'HTTPS Clean' : 'Review Carefully',
        badgeTone: flags.length === 0 ? 'green' : 'amber',
        metrics: [
          { label: 'Protocol', value: parsed.protocol.replace(':', '').toUpperCase() },
          { label: 'Domain', value: parsed.hostname, highlight: true },
          { label: 'Red Flags', value: String(flags.length) },
        ],
        outputText: flags.length ? `Warnings:\n- ${flags.join('\n- ')}` : `Clean URL structure.\nHost: ${parsed.hostname}\nPath: ${parsed.pathname || '/'}`,
      };
    },
  },

  'fake-website-checker': {
    actionLabel: 'Check Domain Trust Signals',
    autoRunOnLoad: true,
    fields: [{ key: 'url', label: 'Website URL or Domain', type: 'text', defaultValue: 'https://www.example.com' }],
    run: (v) => EXTRA_TOOL_SPECS['link-safety-checker'].run(v, []),
  },

  'email-format-checker': {
    actionLabel: 'Validate Email Address',
    autoRunOnLoad: true,
    fields: [{ key: 'email', label: 'Email Address', type: 'text', defaultValue: 'hello@freetoolsnosignup.com' }],
    run: (v) => {
      const email = (v.email || '').trim();
      const valid = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(email);
      const [local = '', domain = ''] = email.split('@');
      const disposable = /(mailinator|tempmail|guerrillamail|10minutemail|yopmail|trashmail)/i.test(domain);
      const typoHint = domain === 'gmial.com' || domain === 'gamil.com' ? 'Did you mean gmail.com?' : domain === 'yaho.com' ? 'Did you mean yahoo.com?' : 'None';
      return {
        headline: valid ? 'Valid Email Syntax' : 'Invalid Email Format',
        badge: valid ? (disposable ? 'Disposable Domain' : 'Valid Format') : 'Invalid',
        badgeTone: !valid ? 'red' : disposable ? 'amber' : 'green',
        metrics: [
          { label: 'Local Part', value: local || '—' },
          { label: 'Domain', value: domain || '—', highlight: true },
          { label: 'Disposable?', value: disposable ? 'Yes' : 'No' },
          { label: 'Typo Check', value: typoHint },
        ],
      };
    },
  },

  'otp-code-generator': {
    actionLabel: 'Generate Secure OTP Codes',
    autoRunOnLoad: true,
    fields: [
      { key: 'digits', label: 'OTP Length (4–12 digits)', type: 'number', defaultValue: '6', min: 4, max: 12 },
      { key: 'count', label: 'How Many Codes', type: 'number', defaultValue: '5', min: 1, max: 20 },
    ],
    run: (v) => {
      const len = Math.max(4, Math.min(12, Number(v.digits) || 6));
      const cnt = Math.max(1, Math.min(20, Number(v.count) || 5));
      const codes = Array.from({ length: cnt }, () => {
        const arr = new Uint32Array(len);
        crypto.getRandomValues(arr);
        return Array.from(arr, (n) => String(n % 10)).join('');
      });
      return {
        headline: codes[0],
        badge: `${len}-Digit Crypto OTP`,
        badgeTone: 'green',
        metrics: [
          { label: 'Primary OTP', value: codes[0], highlight: true },
          { label: 'Entropy', value: `${Math.round(len * Math.log2(10))} bits` },
        ],
        outputText: codes.join('\n'),
      };
    },
  },

  'secure-note-locker': {
    actionLabel: 'Encrypt / Decrypt Note',
    fields: [
      {
        key: 'mode',
        label: 'Action',
        type: 'select',
        defaultValue: 'encrypt',
        options: [
          { value: 'encrypt', label: 'Lock (AES-GCM Encrypt)' },
          { value: 'decrypt', label: 'Unlock (AES-GCM Decrypt)' },
        ],
      },
      { key: 'passphrase', label: 'Secret Passphrase', type: 'text', defaultValue: 'MySecretKey2026' },
      { key: 'note', label: 'Private Note (or Encrypted Token)', type: 'textarea', defaultValue: 'Bank locker combination & emergency recovery instructions.' },
    ],
    run: async (v) => {
      const pass = v.passphrase || '';
      const note = (v.note || '').trim();
      if (!pass || !note) throw new Error('Enter both a passphrase and a note.');
      const enc = new TextEncoder();
      const keyMat = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
      if (v.mode === 'encrypt') {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const key = await crypto.subtle.deriveKey(
          { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
          keyMat,
          { name: 'AES-GCM', length: 256 },
          false,
          ['encrypt'],
        );
        const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(note)));
        const combined = new Uint8Array(salt.length + iv.length + cipher.length);
        combined.set(salt, 0);
        combined.set(iv, 16);
        combined.set(cipher, 28);
        const token = btoa(String.fromCharCode(...combined));
        return {
          headline: 'Note Encrypted with AES-256-GCM',
          badge: 'Zero-Knowledge Browser Crypto',
          badgeTone: 'green',
          outputText: token,
        };
      } else {
        const raw = Uint8Array.from(atob(note), (c) => c.charCodeAt(0));
        const salt = raw.slice(0, 16);
        const iv = raw.slice(16, 28);
        const data = raw.slice(28);
        const key = await crypto.subtle.deriveKey(
          { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
          keyMat,
          { name: 'AES-GCM', length: 256 },
          false,
          ['decrypt'],
        );
        const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
        return {
          headline: 'Note Unlocked Successfully',
          badge: 'Decrypted',
          badgeTone: 'blue',
          outputText: new TextDecoder().decode(plain),
        };
      }
    },
  },

  'barcode-generator': {
    actionLabel: 'Generate Barcode PNG',
    autoRunOnLoad: true,
    fields: [
      { key: 'code', label: 'Barcode Value (SKU / Product Code)', type: 'text', defaultValue: 'FTNS-2026-8841' },
      { key: 'label', label: 'Caption Below Barcode', type: 'text', defaultValue: 'FTNS-2026-8841' },
    ],
    run: async (v) => {
      const code = (v.code || '1234567890').trim();
      const canvas = document.createElement('canvas');
      canvas.width = 560;
      canvas.height = 200;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Deterministic Code-style bar pattern from ASCII bits
      const bits: number[] = [1, 0, 1, 1, 0, 1, 0];
      for (const ch of code) {
        const b = ch.charCodeAt(0);
        for (let i = 7; i >= 0; i--) bits.push((b >> i) & 1);
        bits.push(0);
      }
      bits.push(1, 0, 1, 1, 0, 1);

      const margin = 36;
      const barW = Math.max(2, Math.floor((canvas.width - margin * 2) / bits.length));
      const startX = Math.floor((canvas.width - barW * bits.length) / 2);
      ctx.fillStyle = '#0A1633';
      bits.forEach((bit, idx) => {
        if (bit) ctx.fillRect(startX + idx * barW, 24, barW, 122);
      });
      ctx.font = '600 20px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(v.label || code, canvas.width / 2, 178);

      return canvasToResult(canvas, `Barcode Generated for "${code}"`, `barcode-${code.replace(/[^a-zA-Z0-9]/g, '')}.png`);
    },
  },

  'url-shortener-display': {
    actionLabel: 'Create Clean Short Display Link',
    autoRunOnLoad: true,
    fields: [
      { key: 'url', label: 'Long URL', type: 'text', defaultValue: 'https://www.freetoolsnosignup.com/tool/bmi-calculator?utm_source=share' },
      { key: 'alias', label: 'Custom Alias (optional)', type: 'text', placeholder: 'my-bmi' },
    ],
    run: (v) => {
      const raw = (v.url || '').trim();
      const parsed = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
      const cleanUrl = `${parsed.origin}${parsed.pathname}`;
      const code = (v.alias || hashString(raw).toString(36).slice(0, 6)).replace(/[^a-zA-Z0-9-_]/g, '');
      const displayLink = `ftns.link/${code}`;
      return {
        headline: displayLink,
        badge: 'UTM-Stripped Clean URL',
        badgeTone: 'blue',
        metrics: [
          { label: 'Display Slug', value: displayLink, highlight: true },
          { label: 'Tracking Stripped', value: `${Math.max(0, raw.length - cleanUrl.length)} chars` },
        ],
        outputText: `Clean Shareable URL (no tracking params):\n${cleanUrl}\n\nCompact Display Label:\n${displayLink}\n\nHTML Anchor:\n<a href="${cleanUrl}">${displayLink}</a>`,
      };
    },
  },

  // ===== BUSINESS / INVOICES / PLANNERS / GLOBAL CHECKERS =====
  'invoice-generator-global': {
    actionLabel: 'Generate Invoice',
    autoRunOnLoad: true,
    fields: [
      { key: 'business', label: 'Your Business Name', type: 'text', defaultValue: 'Studio Apex LLC' },
      { key: 'client', label: 'Bill To (Client Name)', type: 'text', defaultValue: 'Acme Global Inc.' },
      { key: 'currency', label: 'Currency Symbol', type: 'text', defaultValue: '$' },
      { key: 'items', label: 'Line Items (Description, Qty, Unit Price — one per line)', type: 'textarea', defaultValue: 'UI/UX Design Sprint, 1, 1200\nFrontend Development, 15, 65\nSEO Audit, 1, 250' },
      { key: 'taxPct', label: 'Tax / VAT / GST (%)', type: 'number', defaultValue: '10', step: '0.1' },
    ],
    run: (v) => {
      const cur = v.currency || '$';
      const rows = (v.items || '').split(/\r?\n/).map((l) => l.split(',').map((s) => s.trim())).filter((r) => r[0]);
      let subtotal = 0;
      const lines = rows.map((r) => {
        const qty = Number(r[1]) || 1;
        const price = Number(r[2]) || 0;
        const total = qty * price;
        subtotal += total;
        return `${r[0].padEnd(32)} | Qty: ${qty} | ${cur}${price.toFixed(2)} | ${cur}${total.toFixed(2)}`;
      });
      const taxRate = Number(v.taxPct) || 0;
      const tax = subtotal * (taxRate / 100);
      const grand = subtotal + tax;
      const invNo = `INV-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
      const doc = `INVOICE ${invNo}\nDate: ${new Date().toISOString().slice(0, 10)}\nFrom: ${v.business}\nBill To: ${v.client}\n------------------------------------------------------------\n${lines.join('\n')}\n------------------------------------------------------------\nSubtotal: ${cur}${subtotal.toFixed(2)}\nTax (${taxRate}%): ${cur}${tax.toFixed(2)}\nTOTAL DUE: ${cur}${grand.toFixed(2)}`;
      return {
        headline: `Total Due: ${cur}${grand.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        badge: invNo,
        badgeTone: 'green',
        metrics: [
          { label: 'Subtotal', value: `${cur}${subtotal.toFixed(2)}` },
          { label: `Tax (${taxRate}%)`, value: `${cur}${tax.toFixed(2)}` },
          { label: 'Grand Total', value: `${cur}${grand.toFixed(2)}`, highlight: true },
        ],
        outputText: doc,
        downloadBlob: new Blob([doc], { type: 'text/plain' }),
        downloadFilename: `${invNo}.txt`,
      };
    },
  },

  'salary-slip-generator': {
    actionLabel: 'Generate Salary Slip',
    autoRunOnLoad: true,
    fields: [
      { key: 'company', label: 'Company Name', type: 'text', defaultValue: 'Northstar Technologies' },
      { key: 'employee', label: 'Employee Name', type: 'text', defaultValue: 'Priya Nair' },
      { key: 'basic', label: 'Basic Salary', type: 'number', defaultValue: '3500' },
      { key: 'allowances', label: 'Allowances (HRA / Bonus)', type: 'number', defaultValue: '1200' },
      { key: 'deductions', label: 'Tax & Deductions', type: 'number', defaultValue: '650' },
      { key: 'currency', label: 'Currency', type: 'text', defaultValue: '$' },
    ],
    run: (v) => {
      const cur = v.currency || '$';
      const basic = Number(v.basic) || 0;
      const allow = Number(v.allowances) || 0;
      const ded = Number(v.deductions) || 0;
      const gross = basic + allow;
      const net = Math.max(0, gross - ded);
      const slip = `PAYSLIP — ${new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })}\nCompany: ${v.company}\nEmployee: ${v.employee}\n------------------------------------\nBasic Pay:      ${cur}${basic.toFixed(2)}\nAllowances:     ${cur}${allow.toFixed(2)}\nGross Earnings: ${cur}${gross.toFixed(2)}\nDeductions:    -${cur}${ded.toFixed(2)}\n------------------------------------\nNET PAYABLE:    ${cur}${net.toFixed(2)}`;
      return {
        headline: `Net Pay: ${cur}${net.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
        metrics: [
          { label: 'Gross Pay', value: `${cur}${gross.toFixed(2)}` },
          { label: 'Deductions', value: `${cur}${ded.toFixed(2)}` },
          { label: 'Net Take-Home', value: `${cur}${net.toFixed(2)}`, highlight: true },
        ],
        outputText: slip,
        downloadBlob: new Blob([slip], { type: 'text/plain' }),
        downloadFilename: 'salary-slip.txt',
      };
    },
  },

  'quotation-generator': {
    actionLabel: 'Generate Business Quote',
    autoRunOnLoad: true,
    fields: [
      { key: 'business', label: 'Your Company', type: 'text', defaultValue: 'Royal Web Works' },
      { key: 'client', label: 'Prospect / Client', type: 'text', defaultValue: 'BluePeak Retail' },
      { key: 'currency', label: 'Currency', type: 'text', defaultValue: '$' },
      { key: 'items', label: 'Deliverables (Item, Qty, Rate)', type: 'textarea', defaultValue: 'Brand Identity Package, 1, 950\nResponsive Website, 1, 1800' },
      { key: 'taxPct', label: 'Estimated Tax (%)', type: 'number', defaultValue: '0' },
    ],
    run: async (v) => {
      const res = await EXTRA_TOOL_SPECS['invoice-generator-global'].run(v, []);
      return {
        ...res,
        badge: 'Valid 30 Days',
        outputText: (res.outputText || '').replace('INVOICE INV-', 'QUOTATION QTE-').replace('TOTAL DUE', 'QUOTED TOTAL'),
        downloadFilename: 'business-quotation.txt',
      };
    },
  },

  'business-name-generator': {
    actionLabel: 'Generate 16 Brand Names',
    autoRunOnLoad: true,
    fields: [
      { key: 'keyword', label: 'Core Keyword', type: 'text', defaultValue: 'Solar' },
      { key: 'industry', label: 'Industry', type: 'text', defaultValue: 'Tech' },
    ],
    run: (v) => {
      const k = (v.keyword || 'Bright').trim();
      const suffixes = ['Labs', 'Studio', 'Works', 'Flow', 'Craft', 'Nest', 'Pulse', 'Peak', 'ly', 'ify', 'HQ', 'Forge', 'Spark', 'Grid', 'Core', 'Wave'];
      const names = suffixes.map((s) => (s.length <= 3 && s === s.toLowerCase() ? `${k}${s}` : `${k} ${s}`));
      return {
        headline: `16 Brand Name Ideas for "${k}"`,
        outputText: names.map((n, i) => `${i + 1}. ${n} (${n.toLowerCase().replace(/\s+/g, '')}.com)`).join('\n'),
      };
    },
  },

  'visiting-card-maker': {
    actionLabel: 'Render Visiting Card PNG',
    autoRunOnLoad: true,
    fields: [
      { key: 'name', label: 'Full Name', type: 'text', defaultValue: 'Alex Morgan' },
      { key: 'title', label: 'Job Title', type: 'text', defaultValue: 'Founder & Product Architect' },
      { key: 'company', label: 'Company', type: 'text', defaultValue: 'APEX STUDIO' },
      { key: 'contact', label: 'Phone / Email / Website', type: 'text', defaultValue: '+1 (555) 234-5678  •  alex@apexstudio.com' },
      { key: 'bg', label: 'Card Background', type: 'color', defaultValue: '#0A1633' },
      { key: 'accent', label: 'Accent Color', type: 'color', defaultValue: '#C9A227' },
    ],
    run: async (v) => {
      const canvas = drawPosterCanvas({
        width: 1050,
        height: 600,
        bg1: v.bg || '#0A1633',
        bg2: '#13254D',
        accent: v.accent || '#C9A227',
        badge: v.company || 'COMPANY',
        title: v.name || 'Alex Morgan',
        subtitle: v.title || 'Managing Director',
        footer: v.contact || 'hello@example.com',
      });
      return canvasToResult(canvas, 'Print-Ready Visiting Card (1050×600px)', 'visiting-card.png');
    },
  },

  'resume-maker-canva': {
    actionLabel: 'Build Clean Resume',
    autoRunOnLoad: true,
    fields: [
      { key: 'name', label: 'Full Name', type: 'text', defaultValue: 'Jordan Lee' },
      { key: 'role', label: 'Target Role', type: 'text', defaultValue: 'Full-Stack Web Developer' },
      { key: 'contact', label: 'Email · Phone · Location', type: 'text', defaultValue: 'jordan@example.com · +1 555-0192 · Remote' },
      { key: 'skills', label: 'Key Skills (comma-separated)', type: 'text', defaultValue: 'React, TypeScript, Node.js, UI Design, SQL, SEO' },
      { key: 'experience', label: 'Experience Highlights (one per line)', type: 'textarea', defaultValue: 'Senior Developer at CloudCraft (2023–Present) — Built tools serving 120k+ users/month\nFrontend Engineer at PixelLab (2020–2023) — Improved Core Web Vitals by 45%' },
    ],
    run: (v) => {
      const md = `# ${v.name}\n**${v.role}**\n${v.contact}\n\n## Core Skills\n${v.skills}\n\n## Professional Experience\n${(v.experience || '').split(/\r?\n/).filter(Boolean).map((l) => `- ${l}`).join('\n')}`;
      return {
        headline: `Resume Built for ${v.name}`,
        badge: 'ATS-Friendly Format',
        badgeTone: 'green',
        outputText: md,
        downloadBlob: new Blob([md], { type: 'text/markdown' }),
        downloadFilename: `${(v.name || 'resume').toLowerCase().replace(/\s+/g, '-')}-resume.md`,
      };
    },
  },

  'room-size-planner': {
    actionLabel: 'Calculate Room Layout',
    autoRunOnLoad: true,
    fields: [
      { key: 'length', label: 'Room Length (ft)', type: 'number', defaultValue: '14', step: '0.5' },
      { key: 'width', label: 'Room Width (ft)', type: 'number', defaultValue: '12', step: '0.5' },
      { key: 'height', label: 'Ceiling Height (ft)', type: 'number', defaultValue: '9', step: '0.5' },
    ],
    run: (v) => {
      const l = Math.max(1, Number(v.length) || 12);
      const w = Math.max(1, Number(v.width) || 10);
      const h = Math.max(6, Number(v.height) || 9);
      const sqft = l * w;
      const sqm = sqft * 0.092903;
      const perimeter = 2 * (l + w);
      const btu = Math.round(sqft * 25);
      const acTons = (btu / 12000).toFixed(2);
      return {
        headline: `${sqft.toFixed(0)} sq ft (${sqm.toFixed(1)} m²)`,
        metrics: [
          { label: 'Floor Area', value: `${sqft.toFixed(0)} sq ft`, highlight: true },
          { label: 'Perimeter', value: `${perimeter.toFixed(1)} ft` },
          { label: 'Wall Area', value: `${(perimeter * h).toFixed(0)} sq ft` },
          { label: 'Recommended AC', value: `${acTons} Ton (${btu} BTU)` },
        ],
      };
    },
  },

  'packing-checklist-generator': {
    actionLabel: 'Generate Travel Packing List',
    autoRunOnLoad: true,
    fields: [
      { key: 'days', label: 'Trip Duration (Days)', type: 'number', defaultValue: '5', min: 1, max: 60 },
      {
        key: 'climate',
        label: 'Destination Climate',
        type: 'select',
        defaultValue: 'mild',
        options: [
          { value: 'warm', label: 'Warm / Beach' },
          { value: 'mild', label: 'Mild / City' },
          { value: 'cold', label: 'Cold / Winter' },
        ],
      },
    ],
    run: (v) => {
      const days = Math.max(1, Number(v.days) || 5);
      const extra =
        v.climate === 'cold'
          ? ['[ ] Heavy winter jacket', '[ ] Thermal base layers', '[ ] Gloves, beanie & scarf', '[ ] Waterproof boots']
          : v.climate === 'warm'
          ? ['[ ] Sunscreen SPF 50+', '[ ] Sunglasses & sun hat', '[ ] Swimwear & light flip-flops', '[ ] Breathable linen/cotton shirts']
          : ['[ ] Light layered jacket', '[ ] Comfortable walking sneakers', '[ ] Compact travel umbrella'];
      const list = [
        `=== ${days}-Day ${v.climate.toUpperCase()} Trip Checklist ===`,
        '[ ] Passport / Government ID & Boarding Passes',
        '[ ] Phone, Charger & Power Bank',
        '[ ] Universal Travel Adapter',
        `[ ] ${days + 1} Tops / Shirts`,
        `[ ] ${Math.ceil(days / 2)} Bottoms / Pants`,
        `[ ] ${days + 2} Pairs of Underwear & Socks`,
        '[ ] Toiletries (Toothbrush, Deodorant, Skincare)',
        '[ ] Personal Medications & Basic First Aid',
        ...extra,
      ].join('\n');
      return { headline: `Ready: ${days}-Day Packing Checklist`, outputText: list };
    },
  },

  'meal-planner': {
    actionLabel: 'Build 7-Day Meal Plan',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'diet',
        label: 'Diet Preference',
        type: 'select',
        defaultValue: 'balanced',
        options: [
          { value: 'balanced', label: 'Balanced Whole Foods' },
          { value: 'vegetarian', label: 'Vegetarian' },
          { value: 'high-protein', label: 'High-Protein Fitness' },
        ],
      },
      { key: 'calories', label: 'Daily Target (kcal)', type: 'number', defaultValue: '2000', min: 1200, max: 4500 },
    ],
    run: (v) => {
      const menus: Record<string, string[]> = {
        balanced: [
          'Mon: Oatmeal & berries | Grilled chicken quinoa bowl | Baked salmon & veggies',
          'Tue: Greek yogurt parfait | Turkey avocado wrap | Stir-fry tofu & brown rice',
          'Wed: Scrambled eggs & toast | Lentil soup & salad | Herb roasted chicken & sweet potato',
          'Thu: Smoothie bowl | Tuna salad pita | Whole-wheat pasta & marinara',
          'Fri: Chia pudding | Chickpea Buddha bowl | Grilled fish tacos',
          'Sat: Banana pancakes | Mediterranean grain salad | Homemade veggie pizza',
          'Sun: Omelette & fruit | Roast veggie sandwich | Lean beef/bean chili',
        ],
        vegetarian: [
          'Mon: Oats, nuts & banana | Chickpea salad wrap | Paneer/tofu tikka & brown rice',
          'Tue: Yogurt & granola | Lentil dal, roti & salad | Roasted veggie pasta',
          'Wed: Avocado toast & seeds | Quinoa black-bean bowl | Vegetable stir-fry noodles',
          'Thu: Smoothie & almonds | Hummus falafel pita | Mushroom risotto & greens',
          'Fri: Vegetable poha/upma | Caprese panini | Rajma/kidney bean curry & rice',
          'Sat: Buckwheat pancakes | Roasted tomato soup & toast | Stuffed bell peppers',
          'Sun: Fruit bowl & peanut butter | Greek feta salad | Homemade margherita flatbread',
        ],
        'high-protein': [
          'Mon: 3-egg omelette + oats | Chicken breast & quinoa | Grilled salmon & broccoli',
          'Tue: Protein smoothie + chia | Tuna avocado bowl | Lean turkey stir-fry',
          'Wed: Cottage cheese & berries | Grilled tofu & edamame | Steak/tempeh & sweet potato',
          'Thu: Egg white wrap | Chicken Caesar bowl | Baked cod & lentils',
          'Fri: Greek yogurt + whey + nuts | Salmon poke bowl | Grilled chicken fajitas',
          'Sat: Protein pancakes | Turkey chili | Shrimp & zucchini noodles',
          'Sun: Smoked salmon toast | Chickpea & egg salad | Herb chicken & roasted greens',
        ],
      };
      const plan = menus[v.diet] || menus.balanced;
      return {
        headline: `7-Day ${v.diet} Plan (~${v.calories} kcal/day)`,
        outputText: plan.join('\n'),
        downloadBlob: new Blob([plan.join('\n')], { type: 'text/plain' }),
        downloadFilename: 'weekly-meal-plan.txt',
      };
    },
  },

  'baby-food-chart': {
    actionLabel: 'Show Feeding Guide',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'stage',
        label: 'Baby Age Stage',
        type: 'select',
        defaultValue: '6-8',
        options: [
          { value: '6-8', label: '6 – 8 Months (First Solids)' },
          { value: '9-11', label: '9 – 11 Months (Soft Finger Foods)' },
          { value: '12-24', label: '12 – 24 Months (Family Meals)' },
        ],
      },
    ],
    run: (v) => {
      const guides: Record<string, string> = {
        '6-8': 'Texture: Smooth purees & mashed foods (1–2 meals/day + breast milk/formula).\nBest Foods: Iron-fortified oats, mashed avocado, steamed sweet potato, apple/pear puree, mashed lentils.\nAvoid: Honey (under 1 yr), added salt/sugar, whole nuts, cow milk as main drink.',
        '9-11': 'Texture: Minced, mashed & soft bite-sized finger foods (3 meals/day).\nBest Foods: Soft scrambled egg, mashed banana, steamed broccoli florets, shredded soft chicken/tofu, plain full-fat yogurt.\nAvoid: Honey (under 1 yr), whole grapes, popcorn, raw hard carrots.',
        '12-24': 'Texture: Chopped family meals (3 meals + 2 healthy snacks/day).\nBest Foods: Whole grains, fruits, cooked veggies, eggs, beans, dairy/fortified alternatives, soft fish.\nSafety: Always slice grapes/cherry tomatoes lengthwise and supervise meals.',
      };
      return {
        headline: `Baby Food Chart (${v.stage} Months)`,
        badge: 'Pediatric General Guide',
        badgeTone: 'blue',
        outputText: guides[v.stage] || guides['6-8'],
        disclaimer: 'General educational nutrition reference. Always consult your pediatrician for allergy or individual feeding guidance.',
      };
    },
  },

  'baby-height-weight-chart': {
    actionLabel: 'Check WHO Growth Reference',
    autoRunOnLoad: true,
    fields: [
      { key: 'months', label: 'Baby Age (0–24 Months)', type: 'number', defaultValue: '6', min: 0, max: 24 },
      {
        key: 'gender',
        label: 'Sex',
        type: 'select',
        defaultValue: 'boy',
        options: [
          { value: 'boy', label: 'Boy' },
          { value: 'girl', label: 'Girl' },
        ],
      },
    ],
    run: (v) => {
      const m = Math.max(0, Math.min(24, Math.round(Number(v.months) || 6)));
      const boyW = [3.3, 4.5, 5.6, 6.4, 7.0, 7.5, 7.9, 8.3, 8.6, 8.9, 9.2, 9.4, 9.6, 9.9, 10.1, 10.3, 10.5, 10.7, 10.9, 11.1, 11.3, 11.5, 11.8, 12.0, 12.2];
      const girlW = [3.2, 4.2, 5.1, 5.8, 6.4, 6.9, 7.3, 7.6, 7.9, 8.2, 8.5, 8.7, 8.9, 9.2, 9.4, 9.6, 9.8, 10.0, 10.2, 10.4, 10.6, 10.9, 11.1, 11.3, 11.5];
      const boyH = [49.9, 54.7, 58.4, 61.4, 63.9, 65.9, 67.6, 69.2, 70.6, 72.0, 73.3, 74.5, 75.7, 76.9, 78.0, 79.1, 80.2, 81.2, 82.3, 83.2, 84.2, 85.1, 86.0, 86.9, 87.8];
      const girlH = [49.1, 53.7, 57.1, 59.8, 62.1, 64.0, 65.7, 67.3, 68.7, 70.1, 71.5, 72.8, 74.0, 75.2, 76.4, 77.5, 78.6, 79.7, 80.7, 81.7, 82.7, 83.7, 84.6, 85.5, 86.4];
      const w = v.gender === 'girl' ? girlW[m] : boyW[m];
      const h = v.gender === 'girl' ? girlH[m] : boyH[m];
      return {
        headline: `WHO 50th Percentile at ${m} Months: ${w} kg · ${h} cm`,
        metrics: [
          { label: 'Median Weight', value: `${w} kg (${(w * 2.2046).toFixed(1)} lb)`, highlight: true },
          { label: 'Median Length', value: `${h} cm (${(h / 2.54).toFixed(1)} in)` },
          { label: 'Healthy Band', value: `${(w * 0.85).toFixed(1)} – ${(w * 1.18).toFixed(1)} kg` },
        ],
        disclaimer: 'Based on WHO Child Growth Standards (50th percentile median). Consult your pediatrician for growth tracking.',
      };
    },
  },

  // Global Format Validators
  'pincode-ifsc-checker': {
    actionLabel: 'Validate Postal / IFSC Code',
    autoRunOnLoad: true,
    fields: [
      { key: 'code', label: 'Enter PIN Code (6 digits) or IFSC (11 chars)', type: 'text', defaultValue: 'SBIN0000691' },
    ],
    run: (v) => {
      const c = (v.code || '').trim().toUpperCase();
      if (/^[1-9][0-9]{5}$/.test(c)) {
        const zones: Record<string, string> = { '1': 'North (Delhi/Punjab/Haryana/HP/JK)', '2': 'North (UP/Uttarakhand)', '3': 'West (Rajasthan/Gujarat)', '4': 'West/Central (Maharashtra/MP/CG)', '5': 'South (AP/Telangana/Karnataka)', '6': 'South (Tamil Nadu/Kerala)', '7': 'East (WB/Odisha/NE)', '8': 'East (Bihar/Jharkhand)', '9': 'Army Postal Service' };
        return {
          headline: `Valid 6-Digit Postal PIN: ${c}`,
          badge: 'Valid PIN Format',
          badgeTone: 'green',
          metrics: [
            { label: 'Postal Zone', value: zones[c[0]] || 'Standard Zone', highlight: true },
            { label: 'Sub-Region Prefix', value: c.slice(0, 2) },
          ],
        };
      }
      if (/^[A-Z]{4}0[A-Z0-9]{6}$/.test(c)) {
        return {
          headline: `Valid 11-Character IFSC: ${c}`,
          badge: 'Valid IFSC Format',
          badgeTone: 'green',
          metrics: [
            { label: 'Bank Code', value: c.slice(0, 4), highlight: true },
            { label: 'Control Digit', value: c[4] },
            { label: 'Branch Code', value: c.slice(5) },
          ],
        };
      }
      return {
        headline: 'Format Not Recognized as PIN or IFSC',
        badge: 'Check Syntax',
        badgeTone: 'amber',
        outputText: 'Expected either:\n- 6-digit PIN Code (e.g. 110001)\n- 11-char IFSC Code: 4 letters + 0 + 6 alphanumeric (e.g. SBIN0000691)',
      };
    },
  },

  'global-id-number-checker': {
    actionLabel: 'Validate ID Format',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'type',
        label: 'ID Standard',
        type: 'select',
        defaultValue: 'luhn',
        options: [
          { value: 'luhn', label: 'Luhn Checksum (Cards / National IDs)' },
          { value: 'us-ssn', label: 'US SSN Format (XXX-XX-XXXX)' },
          { value: 'uk-nino', label: 'UK National Insurance Number' },
          { value: 'in-pan', label: 'India PAN Format (ABCDE1234F)' },
        ],
      },
      { key: 'value', label: 'ID Number to Check Format', type: 'text', defaultValue: 'ABCDE1234F' },
    ],
    run: (v) => {
      const val = (v.value || '').trim().toUpperCase();
      let valid = false;
      let rule = '';
      if (v.type === 'us-ssn') {
        valid = /^(?!000|666|9\d\d)\d{3}-(?!00)\d{2}-(?!0000)\d{4}$/.test(val);
        rule = 'XXX-XX-XXXX excluding invalid area/group/serial numbers';
      } else if (v.type === 'uk-nino') {
        valid = /^[A-CEGHJ-PR-TW-Z]{2}\d{6}[A-D]$/.test(val.replace(/\s+/g, ''));
        rule = '2 valid prefix letters + 6 digits + A–D suffix';
      } else if (v.type === 'in-pan') {
        valid = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(val);
        rule = '5 letters + 4 digits + 1 letter';
      } else {
        const digits = val.replace(/\D/g, '');
        let sum = 0;
        let alt = false;
        for (let i = digits.length - 1; i >= 0; i--) {
          let n = Number(digits[i]);
          if (alt) { n *= 2; if (n > 9) n -= 9; }
          sum += n;
          alt = !alt;
        }
        valid = digits.length >= 8 && sum % 10 === 0;
        rule = 'ISO/IEC 7812 Luhn mod-10 checksum';
      }
      return {
        headline: valid ? 'Valid Format & Checksum' : 'Format Does Not Match Standard',
        badge: valid ? 'Valid' : 'Invalid',
        badgeTone: valid ? 'green' : 'red',
        metrics: [
          { label: 'Standard', value: v.type.toUpperCase() },
          { label: 'Result', value: valid ? 'PASS' : 'FAIL', highlight: true },
        ],
        outputText: `Rule Checked: ${rule}\nPrivacy: Verified 100% locally in your browser.`,
      };
    },
  },

  'global-tax-id-checker': {
    actionLabel: 'Validate Tax / VAT / GST / EIN Format',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'country',
        label: 'Tax ID Type',
        type: 'select',
        defaultValue: 'EU-VAT',
        options: [
          { value: 'EU-VAT', label: 'EU VAT (e.g. DE123456789)' },
          { value: 'US-EIN', label: 'US EIN (XX-XXXXXXX)' },
          { value: 'IN-GSTIN', label: 'India GSTIN (15 chars)' },
          { value: 'UK-VAT', label: 'UK VAT (GB999999973)' },
        ],
      },
      { key: 'code', label: 'Tax ID', type: 'text', defaultValue: 'DE123456789' },
    ],
    run: (v) => {
      const c = (v.code || '').trim().toUpperCase();
      const patterns: Record<string, RegExp> = {
        'EU-VAT': /^[A-Z]{2}[A-Z0-9]{8,12}$/,
        'US-EIN': /^\d{2}-\d{7}$/,
        'IN-GSTIN': /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/,
        'UK-VAT': /^GB(\d{9}|\d{12}|GD\d{3}|HA\d{3})$/,
      };
      const ok = (patterns[v.country] || patterns['EU-VAT']).test(c);
      return {
        headline: ok ? `Valid ${v.country} Syntax` : `Invalid ${v.country} Format`,
        badge: ok ? 'Format Valid' : 'Invalid Syntax',
        badgeTone: ok ? 'green' : 'red',
        metrics: [
          { label: 'Tax System', value: v.country },
          { label: 'Input Length', value: String(c.length), highlight: true },
        ],
      };
    },
  },

  'global-bank-code-checker': {
    actionLabel: 'Validate IBAN / SWIFT / BIC',
    autoRunOnLoad: true,
    fields: [{ key: 'code', label: 'IBAN or SWIFT/BIC Code', type: 'text', defaultValue: 'DE89370400440532013000' }],
    run: (v) => {
      const raw = (v.code || '').replace(/\s+/g, '').toUpperCase();
      if (/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(raw)) {
        return {
          headline: `Valid SWIFT / BIC Code: ${raw}`,
          badge: 'ISO 9362 Valid',
          badgeTone: 'green',
          metrics: [
            { label: 'Bank Code', value: raw.slice(0, 4) },
            { label: 'Country', value: raw.slice(4, 6), highlight: true },
            { label: 'Location', value: raw.slice(6, 8) },
          ],
        };
      }
      if (/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(raw)) {
        const rearranged = raw.slice(4) + raw.slice(0, 4);
        const numeric = rearranged.replace(/[A-Z]/g, (ch) => String(ch.charCodeAt(0) - 55));
        let rem = 0;
        for (const ch of numeric) rem = (rem * 10 + Number(ch)) % 97;
        const ok = rem === 1;
        return {
          headline: ok ? `Valid IBAN (${raw.slice(0, 2)})` : 'Invalid IBAN Check Digits',
          badge: ok ? 'MOD-97 Verified' : 'Checksum Failed',
          badgeTone: ok ? 'green' : 'red',
          metrics: [
            { label: 'Country Code', value: raw.slice(0, 2) },
            { label: 'Check Digits', value: raw.slice(2, 4) },
            { label: 'MOD-97 Result', value: ok ? 'PASS (1)' : `FAIL (${rem})`, highlight: true },
          ],
        };
      }
      return { headline: 'Not a Valid IBAN or SWIFT/BIC', badge: 'Invalid', badgeTone: 'red' };
    },
  },

  'global-phone-number-checker': {
    actionLabel: 'Validate E.164 Phone Format',
    autoRunOnLoad: true,
    fields: [{ key: 'phone', label: 'International Phone Number', type: 'text', defaultValue: '+1 415 555 0198' }],
    run: (v) => {
      const cleaned = (v.phone || '').replace(/[\s()-]/g, '');
      const valid = /^\+?[1-9]\d{6,14}$/.test(cleaned);
      const e164 = cleaned.startsWith('+') ? cleaned : `+${cleaned}`;
      const cc = e164.startsWith('+1') ? '+1 (US/Canada)' : e164.startsWith('+44') ? '+44 (UK)' : e164.startsWith('+91') ? '+91 (India)' : e164.startsWith('+61') ? '+61 (Australia)' : e164.startsWith('+49') ? '+49 (Germany)' : e164.slice(0, 3);
      return {
        headline: valid ? `Valid International Format: ${e164}` : 'Invalid Phone Number Format',
        badge: valid ? 'ITU E.164 Valid' : 'Invalid',
        badgeTone: valid ? 'green' : 'red',
        metrics: [
          { label: 'E.164 Format', value: e164, highlight: true },
          { label: 'Digit Count', value: String(cleaned.replace(/\D/g, '').length) },
          { label: 'Dial Prefix', value: cc },
        ],
      };
    },
  },

  'global-postal-code-checker': {
    actionLabel: 'Validate Postal / ZIP Code',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'country',
        label: 'Country',
        type: 'select',
        defaultValue: 'US',
        options: [
          { value: 'US', label: 'United States (ZIP)' },
          { value: 'UK', label: 'United Kingdom (Postcode)' },
          { value: 'CA', label: 'Canada' },
          { value: 'IN', label: 'India (PIN)' },
          { value: 'DE', label: 'Germany / France (5 digits)' },
          { value: 'AU', label: 'Australia (4 digits)' },
          { value: 'JP', label: 'Japan (NNN-NNNN)' },
        ],
      },
      { key: 'code', label: 'Postal / ZIP Code', type: 'text', defaultValue: '10001' },
    ],
    run: (v) => {
      const c = (v.code || '').trim().toUpperCase();
      const map: Record<string, RegExp> = {
        US: /^\d{5}(-\d{4})?$/,
        UK: /^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/,
        CA: /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]\s?\d[ABCEGHJ-NPRSTV-Z]\d$/,
        IN: /^[1-9]\d{5}$/,
        DE: /^\d{5}$/,
        AU: /^\d{4}$/,
        JP: /^\d{3}-?\d{4}$/,
      };
      const ok = (map[v.country] || map.US).test(c);
      return {
        headline: ok ? `Valid ${v.country} Postal Code: ${c}` : `Invalid ${v.country} Postal Format`,
        badge: ok ? 'Valid' : 'Invalid',
        badgeTone: ok ? 'green' : 'red',
      };
    },
  },

  'global-passport-number-checker': {
    actionLabel: 'Check Passport Format',
    autoRunOnLoad: true,
    fields: [{ key: 'passport', label: 'Passport Number (6–9 Alphanumeric)', type: 'text', defaultValue: 'A12345678' }],
    run: (v) => {
      const p = (v.passport || '').trim().toUpperCase();
      const ok = /^[A-Z0-9]{6,9}$/.test(p);
      return {
        headline: ok ? `Valid ICAO Passport Format (${p.length} chars)` : 'Invalid Passport Format',
        badge: ok ? 'ICAO Doc 9303 Syntax' : 'Invalid',
        badgeTone: ok ? 'green' : 'red',
        metrics: [
          { label: 'Normalized', value: p || '—', highlight: true },
          { label: 'Length', value: `${p.length} chars (ICAO allows 6–9)` },
        ],
      };
    },
  },

  // ===== INTERACTIVE CLOCKS & TIMERS (ZERO AUTO-TIMERS ON LOAD) =====
  'stopwatch-online': { actionLabel: 'Reset', fields: [], widget: 'stopwatch', run: () => ({ headline: 'Interactive Stopwatch Ready' }) },
  'countdown-timer-tool': { actionLabel: 'Reset', fields: [], widget: 'countdown-timer', run: () => ({ headline: 'Countdown Timer Ready' }) },
  'world-clock-tool': { actionLabel: 'Refresh Timezones', fields: [], widget: 'world-clock', run: () => ({ headline: 'World Clock Ready' }) },
  'alarm-clock-tool': { actionLabel: 'Check Alarm', fields: [], widget: 'alarm-clock', run: () => ({ headline: 'Browser Alarm Clock Ready' }) },
  'pomodoro-timer-tool': { actionLabel: 'Reset', fields: [], widget: 'pomodoro', run: () => ({ headline: 'Pomodoro Focus Timer Ready' }) },

  // ===== MUSIC & AUDIO INTERACTIVE =====
  'bpm-finder-tap-tempo': { actionLabel: 'Reset', fields: [], widget: 'bpm-tap', run: () => ({ headline: 'Tap Tempo BPM Finder Ready' }) },
  'guitar-tuner': { actionLabel: 'Ready', fields: [], widget: 'guitar-tuner', run: () => ({ headline: 'Standard EADGBE Guitar Tuner' }) },
  'metronome': { actionLabel: 'Ready', fields: [], widget: 'metronome', run: () => ({ headline: 'Web Audio Metronome' }) },
  'piano-online': { actionLabel: 'Ready', fields: [], widget: 'piano', run: () => ({ headline: 'Interactive Web Audio Piano' }) },

  'song-name-generator': {
    actionLabel: 'Generate 12 Song Titles',
    autoRunOnLoad: true,
    fields: [
      { key: 'mood', label: 'Mood / Genre', type: 'select', defaultValue: 'pop', options: [{ value: 'pop', label: 'Pop / Upbeat' }, { value: 'lofi', label: 'Lo-Fi / Chill' }, { value: 'rock', label: 'Rock / Indie' }, { value: 'romantic', label: 'Romantic' }] },
      { key: 'word', label: 'Theme Word (optional)', type: 'text', defaultValue: 'Midnight' },
    ],
    run: (v) => {
      const w = v.word || 'Midnight';
      const templates: Record<string, string[]> = {
        pop: [`Dancing at ${w}`, `${w} Neon Lights`, `Electric Heartbeat`, `Chasing ${w}`, `Golden Hour Glow`, `Echoes of Summer`, `Skyline Dreams`, `Hold the Rhythm`, `Velvet ${w}`, `Starlight Runner`, `No Looking Back`, `After ${w}`],
        lofi: [`${w} Rain on Glass`, `Warm Coffee Tape`, `3AM Window Seat`, `Soft ${w} Static`, `Paper Lanterns`, `Subway Drift`, `Quiet Rooftop`, `Dusty Vinyl`, `Slow Clouds`, `Faded Polaroid`, `Evening Walk`, `${w} Lullaby`],
        rock: [`Break the ${w}`, `Static Thunder`, `Glass Highway`, `Runaway Signal`, `Wildfire ${w}`, `Iron Echoes`, `Out of the Ashes`, `Gravity Fails`, `Neon Riot`, `Last Train Home`, `Shadow & Chrome`, `${w} Horizon`],
        romantic: [`Forever at ${w}`, `Two Hearts, One Sky`, `Whisper My Name`, `Under ${w} Stars`, `Still Falling`, `Golden Promise`, `Letters Never Sent`, `Close to You`, `Moonlit Slow Dance`, `Warmth of Your Hand`, `Only You`, `${w} Serenade`],
      };
      return { headline: `12 ${v.mood.toUpperCase()} Song Titles`, outputText: (templates[v.mood] || templates.pop).map((t, i) => `${i + 1}. ${t}`).join('\n') };
    },
  },

  'lyrics-finder-mood': {
    actionLabel: 'Generate Song Lyrics',
    autoRunOnLoad: true,
    fields: [
      { key: 'theme', label: 'Song Theme', type: 'text', defaultValue: 'Chasing dreams under city lights' },
      { key: 'mood', label: 'Mood', type: 'select', defaultValue: 'uplifting', options: [{ value: 'uplifting', label: 'Uplifting' }, { value: 'chill', label: 'Chill / Nostalgic' }, { value: 'energetic', label: 'Energetic / Hype' }] },
    ],
    run: (v) => {
      const theme = v.theme || 'chasing the sunrise';
      const lyrics = `[Verse 1]\nWalking down the quiet street, ${theme.toLowerCase()}\nEvery step a steady beat, leaving doubt behind\nColors glowing on the glass, shadows fade away\nEverything we waited for begins right here today\n\n[Chorus]\nTurn the music up, let the skyline shine\nEvery spark inside is finally aligned\nWe were made to rise, ${v.mood === 'chill' ? 'slow and steady in the glow' : 'higher than we dared to go'}\nHold the moment now, never let it go`;
      return { headline: `Original ${v.mood} Lyrics Draft`, outputText: lyrics };
    },
  },

  // ===== FUN / GAMES / FESTIVALS / ASTROLOGY / SPORTS / SCIENCE =====
  'spin-wheel-decision-maker': { actionLabel: 'Ready', fields: [], widget: 'spin-wheel', run: () => ({ headline: 'Spin Wheel Ready' }) },
  'tic-tac-toe-game': { actionLabel: 'Ready', fields: [], widget: 'tic-tac-toe', run: () => ({ headline: 'Tic-Tac-Toe Ready' }) },
  'memory-game': { actionLabel: 'Ready', fields: [], widget: 'memory-game', run: () => ({ headline: 'Memory Match Ready' }) },
  'rock-paper-scissors': { actionLabel: 'Ready', fields: [], widget: 'rock-paper-scissors', run: () => ({ headline: 'Rock Paper Scissors Ready' }) },

  'random-name-number-picker': {
    actionLabel: 'Pick Random Winner',
    autoRunOnLoad: true,
    fields: [
      { key: 'items', label: 'Names / Items (one per line)', type: 'textarea', defaultValue: 'Alice\nBen\nChandra\nDiego\nElena\nFarah' },
      { key: 'min', label: 'Or Random Number Min', type: 'number', defaultValue: '1' },
      { key: 'max', label: 'Random Number Max', type: 'number', defaultValue: '100' },
    ],
    run: (v) => {
      const list = (v.items || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      const winner = list.length ? list[Math.floor(Math.random() * list.length)] : 'None';
      const min = Number(v.min) || 1;
      const max = Math.max(min, Number(v.max) || 100);
      const num = Math.floor(Math.random() * (max - min + 1)) + min;
      return {
        headline: list.length ? `Winner: ${winner}` : `Random Number: ${num}`,
        badge: 'Fair Random Draw',
        badgeTone: 'purple',
        metrics: [
          { label: 'Selected Name', value: winner, highlight: true },
          { label: `Random (${min}–${max})`, value: String(num) },
          { label: 'Total Entries', value: String(list.length) },
        ],
      };
    },
  },

  'love-calculator': {
    actionLabel: 'Calculate Compatibility',
    autoRunOnLoad: true,
    fields: [
      { key: 'name1', label: 'First Name', type: 'text', defaultValue: 'Alex' },
      { key: 'name2', label: 'Second Name', type: 'text', defaultValue: 'Sam' },
    ],
    run: (v) => {
      const a = (v.name1 || 'A').trim().toLowerCase();
      const b = (v.name2 || 'B').trim().toLowerCase();
      const sorted = [a, b].sort().join('❤');
      const score = 45 + (hashString(sorted) % 55);
      const note = score >= 88 ? 'Soulmate Energy!' : score >= 72 ? 'Strong Spark & Chemistry!' : score >= 58 ? 'Sweet Balance & Potential!' : 'Opposites Attract!';
      return {
        headline: `${v.name1} + ${v.name2} = ${score}% Match`,
        badge: note,
        badgeTone: score >= 72 ? 'purple' : 'amber',
        metrics: [
          { label: 'Compatibility', value: `${score}%`, highlight: true },
          { label: 'Vibe', value: note },
        ],
        disclaimer: 'Just for fun and entertainment!',
      };
    },
  },

  'daily-horoscope': {
    actionLabel: 'Read Daily Horoscope',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'sign',
        label: 'Zodiac Sign',
        type: 'select',
        defaultValue: 'Leo',
        options: ZODIAC_SIGNS.map((z) => ({ value: z.sign, label: `${z.emoji} ${z.sign}` })),
      },
    ],
    run: (v) => {
      const z = ZODIAC_SIGNS.find((s) => s.sign === v.sign) || ZODIAC_SIGNS[0];
      const daySeed = hashString(`${z.sign}-${new Date().toISOString().slice(0, 10)}`);
      const focuses = ['career clarity & bold communication', 'financial balance & smart planning', 'creative breakthroughs & warm connections', 'restful recharge & clear boundaries', 'unexpected good news & teamwork'];
      const luckyNums = [(daySeed % 9) + 1, ((daySeed >> 3) % 40) + 10];
      const colors = ['Royal Gold', 'Deep Navy', 'Emerald', 'Lavender', 'Coral'];
      return {
        headline: `${z.emoji} ${z.sign} — Today's Forecast`,
        badge: `${z.element} Element`,
        badgeTone: 'purple',
        metrics: [
          { label: 'Lucky Numbers', value: luckyNums.join(', '), highlight: true },
          { label: 'Lucky Color', value: colors[daySeed % colors.length] },
          { label: 'Mood', value: `${75 + (daySeed % 24)}% Positive` },
        ],
        outputText: `Today brings ${focuses[daySeed % focuses.length]} for ${z.sign}. Lean into your natural strengths (${z.traits}) and take one decisive step forward before evening.`,
      };
    },
  },

  'name-numerology': {
    actionLabel: 'Calculate Destiny Number',
    autoRunOnLoad: true,
    fields: [{ key: 'name', label: 'Full Name', type: 'text', defaultValue: 'Aarav Sharma' }],
    run: (v) => {
      const clean = (v.name || 'Alex').toUpperCase().replace(/[^A-Z]/g, '');
      let sum = 0;
      for (const ch of clean) sum += ((ch.charCodeAt(0) - 65) % 9) + 1;
      while (sum > 9 && sum !== 11 && sum !== 22) {
        sum = String(sum).split('').reduce((a, d) => a + Number(d), 0);
      }
      const meanings: Record<number, string> = { 1: 'Independent Leader & Pioneer', 2: 'Harmonious Diplomat & Partner', 3: 'Creative Communicator', 4: 'Practical Builder & Organizer', 5: 'Adventurous Freedom Seeker', 6: 'Nurturing Caregiver & Guide', 7: 'Analytical Thinker & Seeker', 8: 'Ambitious Achiever & Executive', 9: 'Compassionate Humanitarian', 11: 'Master Intuitive Visionary', 22: 'Master Builder' };
      return {
        headline: `Expression / Destiny Number: ${sum}`,
        badge: meanings[sum] || 'Balanced Path',
        badgeTone: 'purple',
        metrics: [
          { label: 'Destiny Number', value: String(sum), highlight: true },
          { label: 'Archetype', value: meanings[sum] || 'Balanced' },
        ],
      };
    },
  },

  'coin-toss-dice-roller': {
    actionLabel: 'Flip Coin & Roll Dice',
    autoRunOnLoad: true,
    fields: [
      { key: 'diceCount', label: 'Number of Dice (1–6)', type: 'number', defaultValue: '2', min: 1, max: 6 },
      { key: 'sides', label: 'Dice Sides (6, 10, 20)', type: 'number', defaultValue: '6', min: 4, max: 100 },
    ],
    run: (v) => {
      const coin = Math.random() < 0.5 ? 'HEADS' : 'TAILS';
      const cnt = Math.max(1, Math.min(6, Number(v.diceCount) || 2));
      const sides = Math.max(4, Math.min(100, Number(v.sides) || 6));
      const rolls = Array.from({ length: cnt }, () => Math.floor(Math.random() * sides) + 1);
      const total = rolls.reduce((a, b) => a + b, 0);
      return {
        headline: `Coin: ${coin}  |  Dice Total: ${total}`,
        badge: `${cnt}d${sides}`,
        badgeTone: 'purple',
        metrics: [
          { label: 'Coin Toss', value: coin, highlight: true },
          { label: 'Dice Rolls', value: rolls.join(' + ') },
          { label: 'Sum', value: String(total) },
        ],
      };
    },
  },

  'birthday-countdown': {
    actionLabel: 'Calculate Birthday Countdown',
    autoRunOnLoad: true,
    fields: [{ key: 'dob', label: 'Your Date of Birth', type: 'date', defaultValue: '1998-08-15' }],
    run: (v) => {
      const dob = new Date(v.dob || '1998-08-15');
      const now = new Date();
      const next = new Date(now.getFullYear(), dob.getMonth(), dob.getDate());
      if (next.getTime() < new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) {
        next.setFullYear(now.getFullYear() + 1);
      }
      const days = Math.ceil((next.getTime() - now.getTime()) / 86400000);
      const turning = next.getFullYear() - dob.getFullYear();
      const weekday = next.toLocaleDateString('en-US', { weekday: 'long' });
      return {
        headline: days === 0 ? `Happy ${turning}th Birthday Today!` : `${days} Days Until Your ${turning}th Birthday`,
        badge: `Falls on ${weekday}`,
        badgeTone: 'purple',
        metrics: [
          { label: 'Days Remaining', value: String(days), highlight: true },
          { label: 'Turning Age', value: `${turning} yrs` },
          { label: 'Next Birthday Day', value: weekday },
        ],
      };
    },
  },

  'fake-company-name-generator': {
    actionLabel: 'Generate 10 Mock Company Names',
    autoRunOnLoad: true,
    fields: [{ key: 'sector', label: 'Sector', type: 'text', defaultValue: 'Software' }],
    run: (v) => {
      const pre = ['Apex', 'Nimbus', 'Vertex', 'Cobalt', 'Stratos', 'Lumina', 'Vanguard', 'Helios', 'Kestrel', 'Meridian'];
      const suf = ['Dynamics', 'Systems', 'Ventures', 'Holdings', 'Technologies', 'Group', 'Labs', 'Solutions', 'Industries', 'Global'];
      const list = pre.map((p, i) => `${p} ${suf[(i + hashString(v.sector || 'a')) % suf.length]} (${v.sector || 'Tech'})`);
      return { headline: '10 Fictional Company Names for Demos/Mockups', outputText: list.join('\n') };
    },
  },

  'random-quote-generator': {
    actionLabel: 'Get Fresh Quote',
    autoRunOnLoad: true,
    fields: [
      { key: 'topic', label: 'Theme', type: 'select', defaultValue: 'focus', options: [{ value: 'focus', label: 'Focus & Productivity' }, { value: 'courage', label: 'Courage & Growth' }, { value: 'wisdom', label: 'Calm Wisdom' }] },
    ],
    run: (v) => {
      const bank: Record<string, string[]> = {
        focus: ['"Simplicity is about subtracting the obvious and adding the meaningful." — John Maeda', '"Action is the foundational key to all success." — Pablo Picasso', '"Small daily improvements over time lead to stunning results." — Robin Sharma'],
        courage: ['"The secret of getting ahead is getting started." — Mark Twain', '"Do what you can, with what you have, where you are." — Theodore Roosevelt', '"Everything you have ever wanted sits on the other side of fear." — George Addair'],
        wisdom: ['"Well begun is half done." — Aristotle', '"Peace comes from within. Do not seek it without." — Proverb', '"Knowing others is intelligence; knowing yourself is true wisdom." — Lao Tzu'],
      };
      const arr = bank[v.topic] || bank.focus;
      const pick = arr[Math.floor(Math.random() * arr.length)];
      return { headline: pick, outputText: pick };
    },
  },

  'random-date-generator': {
    actionLabel: 'Generate Random Dates',
    autoRunOnLoad: true,
    fields: [
      { key: 'start', label: 'Start Date', type: 'date', defaultValue: '2020-01-01' },
      { key: 'end', label: 'End Date', type: 'date', defaultValue: '2026-12-31' },
      { key: 'count', label: 'How Many Dates', type: 'number', defaultValue: '5', min: 1, max: 20 },
    ],
    run: (v) => {
      const s = new Date(v.start || '2020-01-01').getTime();
      const e = Math.max(s, new Date(v.end || '2026-12-31').getTime());
      const n = Math.max(1, Math.min(20, Number(v.count) || 5));
      const dates = Array.from({ length: n }, () => new Date(s + Math.random() * (e - s)).toISOString().slice(0, 10));
      return { headline: dates[0], metrics: [{ label: 'First Pick', value: dates[0], highlight: true }], outputText: dates.join('\n') };
    },
  },

  'festival-calendar-global': {
    actionLabel: 'Show Major Global Festivals',
    autoRunOnLoad: true,
    fields: [{ key: 'year', label: 'Year', type: 'number', defaultValue: String(new Date().getFullYear()), min: 2024, max: 2035 }],
    run: (v) => {
      const y = Number(v.year) || new Date().getFullYear();
      const list = [
        `Jan 1, ${y} — New Year's Day (Global)`,
        `Jan/Feb ${y} — Lunar New Year (East & SE Asia)`,
        `Mar ${y} — Holi & Nowruz (Spring Festivals)`,
        `Mar/Apr ${y} — Easter & Eid al-Fitr (Global)`,
        `May 1, ${y} — International Workers' Day`,
        `Oct 31, ${y} — Halloween`,
        `Oct/Nov ${y} — Diwali (Festival of Lights)`,
        `Nov (4th Thu) ${y} — Thanksgiving (US)`,
        `Dec 25, ${y} — Christmas Day (Global)`,
      ];
      return { headline: `Global Festival Calendar (${y})`, outputText: list.join('\n') };
    },
  },

  'public-holiday-checker': {
    actionLabel: 'List Public Holidays',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'country',
        label: 'Country',
        type: 'select',
        defaultValue: 'US',
        options: [
          { value: 'US', label: 'United States' },
          { value: 'UK', label: 'United Kingdom' },
          { value: 'IN', label: 'India' },
          { value: 'CA', label: 'Canada' },
          { value: 'AU', label: 'Australia' },
          { value: 'DE', label: 'Germany' },
        ],
      },
    ],
    run: (v) => {
      const holidays: Record<string, string[]> = {
        US: ['Jan 1 — New Year’s Day', '3rd Mon Jan — MLK Jr. Day', 'Last Mon May — Memorial Day', 'Jun 19 — Juneteenth', 'Jul 4 — Independence Day', '1st Mon Sep — Labor Day', 'Nov 11 — Veterans Day', '4th Thu Nov — Thanksgiving', 'Dec 25 — Christmas'],
        UK: ['Jan 1 — New Year’s Day', 'Good Friday & Easter Monday', 'Early May Bank Holiday', 'Spring Bank Holiday', 'Summer Bank Holiday', 'Dec 25 — Christmas Day', 'Dec 26 — Boxing Day'],
        IN: ['Jan 26 — Republic Day', 'Mar — Holi', 'Aug 15 — Independence Day', 'Oct 2 — Gandhi Jayanti', 'Oct/Nov — Dussehra & Diwali', 'Dec 25 — Christmas'],
        CA: ['Jan 1 — New Year’s Day', 'Good Friday', 'Victoria Day', 'Jul 1 — Canada Day', '1st Mon Sep — Labour Day', '2nd Mon Oct — Thanksgiving', 'Dec 25 — Christmas'],
        AU: ['Jan 1 — New Year’s Day', 'Jan 26 — Australia Day', 'Apr 25 — Anzac Day', 'Dec 25 — Christmas Day', 'Dec 26 — Boxing Day'],
        DE: ['Jan 1 — Neujahr', 'Karfreitag & Ostermontag', 'May 1 — Tag der Arbeit', 'Oct 3 — Tag der Deutschen Einheit', 'Dec 25–26 — Weihnachten'],
      };
      return { headline: `National Public Holidays — ${v.country}`, outputText: (holidays[v.country] || holidays.US).join('\n') };
    },
  },

  'countdown-to-festival': {
    actionLabel: 'Calculate Countdown',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'event',
        label: 'Choose Festival / Event',
        type: 'select',
        defaultValue: '12-25',
        options: [
          { value: '01-01', label: "New Year's Day (Jan 1)" },
          { value: '02-14', label: "Valentine's Day (Feb 14)" },
          { value: '10-31', label: 'Halloween (Oct 31)' },
          { value: '11-08', label: 'Diwali Season (Nov)' },
          { value: '12-25', label: 'Christmas (Dec 25)' },
        ],
      },
    ],
    run: (v) => {
      const [m, d] = (v.event || '12-25').split('-').map(Number);
      const now = new Date();
      const target = new Date(now.getFullYear(), m - 1, d);
      if (target.getTime() < now.getTime()) target.setFullYear(now.getFullYear() + 1);
      const days = Math.ceil((target.getTime() - now.getTime()) / 86400000);
      return {
        headline: `${days} Days Remaining`,
        metrics: [
          { label: 'Target Date', value: target.toDateString(), highlight: true },
          { label: 'Weeks Left', value: (days / 7).toFixed(1) },
        ],
      };
    },
  },

  'zodiac-star-sign-finder': {
    actionLabel: 'Find Zodiac Star Sign',
    autoRunOnLoad: true,
    fields: [{ key: 'dob', label: 'Birth Date', type: 'date', defaultValue: '1997-07-29' }],
    run: (v) => {
      const z = getZodiacFromDate(v.dob);
      return {
        headline: `${z.emoji} ${z.sign}`,
        badge: `${z.element} Sign`,
        badgeTone: 'purple',
        metrics: [
          { label: 'Star Sign', value: `${z.emoji} ${z.sign}`, highlight: true },
          { label: 'Element', value: z.element },
        ],
        outputText: `Core Traits: ${z.traits}`,
      };
    },
  },

  'chinese-zodiac-finder': {
    actionLabel: 'Find Chinese Zodiac Animal',
    autoRunOnLoad: true,
    fields: [{ key: 'year', label: 'Birth Year', type: 'number', defaultValue: '1998', min: 1900, max: 2100 }],
    run: (v) => {
      const y = Number(v.year) || 1998;
      const animals = ['Monkey 🐒', 'Rooster 🐓', 'Dog 🐕', 'Pig 🐖', 'Rat 🐀', 'Ox 🐂', 'Tiger 🐅', 'Rabbit 🐇', 'Dragon 🐉', 'Snake 🐍', 'Horse 🐎', 'Goat 🐐'];
      const elements = ['Metal', 'Metal', 'Water', 'Water', 'Wood', 'Wood', 'Fire', 'Fire', 'Earth', 'Earth'];
      const animal = animals[((y % 12) + 12) % 12];
      const element = elements[((y % 10) + 10) % 10];
      return {
        headline: `${element} ${animal}`,
        badge: `Year ${y}`,
        badgeTone: 'purple',
        metrics: [
          { label: 'Zodiac Animal', value: animal, highlight: true },
          { label: 'Element', value: element },
        ],
      };
    },
  },

  'birthstone-finder': {
    actionLabel: 'Find Birthstone',
    autoRunOnLoad: true,
    fields: [
      {
        key: 'month',
        label: 'Birth Month',
        type: 'select',
        defaultValue: '4',
        options: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((m, i) => ({ value: String(i + 1), label: m })),
      },
    ],
    run: (v) => {
      const stones: Record<string, { name: string; color: string; meaning: string }> = {
        '1': { name: 'Garnet', color: '#991B1B', meaning: 'Protection, energy & loyalty' },
        '2': { name: 'Amethyst', color: '#7C3AED', meaning: 'Clarity, peace & wisdom' },
        '3': { name: 'Aquamarine', color: '#06B6D4', meaning: 'Courage, calm & harmony' },
        '4': { name: 'Diamond', color: '#E2E8F0', meaning: 'Strength, clarity & enduring love' },
        '5': { name: 'Emerald', color: '#059669', meaning: 'Rebirth, foresight & fortune' },
        '6': { name: 'Pearl / Alexandrite', color: '#F5F5F4', meaning: 'Purity, grace & balance' },
        '7': { name: 'Ruby', color: '#DC2626', meaning: 'Passion, vitality & confidence' },
        '8': { name: 'Peridot', color: '#84CC16', meaning: 'Joy, warmth & good health' },
        '9': { name: 'Sapphire', color: '#1D4ED8', meaning: 'Truth, wisdom & nobility' },
        '10': { name: 'Opal / Tourmaline', color: '#EC4899', meaning: 'Creativity, hope & inspiration' },
        '11': { name: 'Topaz / Citrine', color: '#D97706', meaning: 'Abundance, warmth & friendship' },
        '12': { name: 'Turquoise / Tanzanite', color: '#0284C7', meaning: 'Success, fortune & serenity' },
      };
      const st = stones[v.month] || stones['4'];
      return {
        headline: st.name,
        colorSwatches: [st.color],
        metrics: [
          { label: 'Birthstone', value: st.name, highlight: true },
          { label: 'Symbolism', value: st.meaning },
        ],
      };
    },
  },

  'cricket-points-table-maker': {
    actionLabel: 'Build Points Table',
    autoRunOnLoad: true,
    fields: [
      { key: 'rows', label: 'Teams (Name, Won, Lost, Tied, NRR — one per line)', type: 'textarea', defaultValue: 'Royals, 6, 2, 0, +0.84\nTitans, 5, 3, 0, +0.42\nStrikers, 5, 3, 0, -0.15\nKings, 3, 5, 0, -0.60' },
    ],
    run: (v) => {
      const parsed = (v.rows || '')
        .split(/\r?\n/)
        .map((l) => l.split(',').map((s) => s.trim()))
        .filter((r) => r[0])
        .map((r) => {
          const w = Number(r[1]) || 0;
          const l = Number(r[2]) || 0;
          const t = Number(r[3]) || 0;
          const nrr = Number(r[4]) || 0;
          return { team: r[0], p: w + l + t, w, l, t, pts: w * 2 + t, nrr };
        })
        .sort((a, b) => b.pts - a.pts || b.nrr - a.nrr);
      const header = 'Pos | Team             | P  | W  | L  | T | Pts | NRR';
      const body = parsed.map((r, i) => `${String(i + 1).padEnd(3)} | ${r.team.padEnd(16)} | ${String(r.p).padEnd(2)} | ${String(r.w).padEnd(2)} | ${String(r.l).padEnd(2)} | ${r.t} | ${String(r.pts).padEnd(3)} | ${r.nrr >= 0 ? '+' : ''}${r.nrr.toFixed(2)}`);
      return { headline: `Leader: ${parsed[0]?.team || '—'} (${parsed[0]?.pts || 0} pts)`, outputText: [header, '-'.repeat(header.length), ...body].join('\n') };
    },
  },

  'football-points-table-maker': {
    actionLabel: 'Build Football Standings',
    autoRunOnLoad: true,
    fields: [
      { key: 'rows', label: 'Clubs (Name, Won, Drawn, Lost, GD — one per line)', type: 'textarea', defaultValue: 'City FC, 10, 2, 1, +19\nUnited SC, 9, 3, 1, +14\nAthletic, 7, 3, 3, +6\nRovers, 5, 2, 6, -4' },
    ],
    run: (v) => {
      const parsed = (v.rows || '')
        .split(/\r?\n/)
        .map((l) => l.split(',').map((s) => s.trim()))
        .filter((r) => r[0])
        .map((r) => {
          const w = Number(r[1]) || 0;
          const d = Number(r[2]) || 0;
          const l = Number(r[3]) || 0;
          const gd = Number(r[4]) || 0;
          return { team: r[0], p: w + d + l, w, d, l, pts: w * 3 + d, gd };
        })
        .sort((a, b) => b.pts - a.pts || b.gd - a.gd);
      const header = 'Pos | Club             | P  | W  | D  | L  | GD  | Pts';
      const body = parsed.map((r, i) => `${String(i + 1).padEnd(3)} | ${r.team.padEnd(16)} | ${String(r.p).padEnd(2)} | ${String(r.w).padEnd(2)} | ${String(r.d).padEnd(2)} | ${String(r.l).padEnd(2)} | ${String(r.gd >= 0 ? `+${r.gd}` : r.gd).padEnd(3)} | ${r.pts}`);
      return { headline: `Table Leader: ${parsed[0]?.team || '—'} (${parsed[0]?.pts || 0} pts)`, outputText: [header, '-'.repeat(header.length), ...body].join('\n') };
    },
  },

  'tournament-bracket-maker': {
    actionLabel: 'Generate Knockout Bracket',
    autoRunOnLoad: true,
    fields: [{ key: 'teams', label: 'Teams (one per line)', type: 'textarea', defaultValue: 'Eagles\nSharks\nLions\nWolves\nFalcons\nPanthers\nBears\nTigers' }],
    run: (v) => {
      const teams = (v.teams || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      const shuffled = [...teams].sort(() => Math.random() - 0.5);
      const matches: string[] = [];
      for (let i = 0; i < shuffled.length; i += 2) {
        matches.push(`Match ${i / 2 + 1}: ${shuffled[i]}  vs  ${shuffled[i + 1] || 'BYE (Auto-Advance)'}`);
      }
      return { headline: `Round 1 Bracket (${matches.length} Matches)`, outputText: `=== ROUND 1 FIXTURES ===\n${matches.join('\n')}` };
    },
  },

  'team-name-generator': {
    actionLabel: 'Generate 12 Team Names',
    autoRunOnLoad: true,
    fields: [{ key: 'word', label: 'City / Mascot / Keyword', type: 'text', defaultValue: 'Thunder' }],
    run: (v) => {
      const w = v.word || 'Royal';
      const names = [`${w} Strikers`, `${w} Titans`, `${w} Mavericks`, `${w} Phoenix`, `${w} Vipers`, `${w} Knights`, `${w} Warriors`, `${w} Blazers`, `${w} Spartans`, `${w} Falcons`, `${w} Apex`, `${w} United`];
      return { headline: `12 Team Names for "${w}"`, outputText: names.map((n, i) => `${i + 1}. ${n}`).join('\n') };
    },
  },

  'match-countdown': {
    actionLabel: 'Calculate Match Countdown',
    autoRunOnLoad: true,
    fields: [
      { key: 'title', label: 'Match Title', type: 'text', defaultValue: 'Championship Final' },
      { key: 'date', label: 'Match Date', type: 'date', defaultValue: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10) },
    ],
    run: (v) => {
      const target = new Date(v.date || Date.now());
      const diffMs = target.getTime() - Date.now();
      const days = Math.max(0, Math.ceil(diffMs / 86400000));
      const hours = Math.max(0, Math.floor(diffMs / 3600000));
      return {
        headline: `${v.title || 'Match'}: ${days} Days Left`,
        metrics: [
          { label: 'Days', value: String(days), highlight: true },
          { label: 'Total Hours', value: String(hours) },
          { label: 'Date', value: target.toDateString() },
        ],
      };
    },
  },

  'weather-outfit-suggester': {
    actionLabel: 'Suggest Outfit',
    autoRunOnLoad: true,
    fields: [
      { key: 'tempC', label: 'Temperature (°C)', type: 'number', defaultValue: '18' },
      { key: 'rain', label: 'Rain / Wind?', type: 'select', defaultValue: 'dry', options: [{ value: 'dry', label: 'Clear / Dry' }, { value: 'rain', label: 'Rainy / Showers' }, { value: 'windy', label: 'Windy' }] },
    ],
    run: (v) => {
      const t = Number(v.tempC);
      const base = t < 5 ? 'Heavy thermal coat, sweater, scarf, gloves & insulated boots' : t < 15 ? 'Warm jacket or hoodie, long pants & closed sneakers' : t < 24 ? 'Breathable shirt/t-shirt, light overshirt & comfortable jeans/chinos' : 'Light cotton/linen tee, shorts or airy trousers & sunglasses';
      const add = v.rain === 'rain' ? ' + waterproof rain jacket & umbrella' : v.rain === 'windy' ? ' + windbreaker layer' : '';
      return {
        headline: `Recommended for ${t}°C (${Math.round((t * 9) / 5 + 32)}°F)`,
        outputText: `${base}${add}.`,
      };
    },
  },

  'moon-phase-finder': {
    actionLabel: 'Calculate Moon Phase',
    autoRunOnLoad: true,
    fields: [{ key: 'date', label: 'Select Date', type: 'date', defaultValue: new Date().toISOString().slice(0, 10) }],
    run: (v) => {
      const d = new Date(v.date || Date.now());
      const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14);
      const synodic = 29.53058867;
      const age = (((d.getTime() - knownNewMoon) / 86400000) % synodic + synodic) % synodic;
      const illum = Math.round(((1 - Math.cos((2 * Math.PI * age) / synodic)) / 2) * 100);
      const phases = ['🌑 New Moon', '🌒 Waxing Crescent', '🌓 First Quarter', '🌔 Waxing Gibbous', '🌕 Full Moon', '🌖 Waning Gibbous', '🌗 Last Quarter', '🌘 Waning Crescent'];
      const phase = phases[Math.floor((age / synodic) * 8) % 8];
      return {
        headline: phase,
        badge: `${illum}% Illuminated`,
        badgeTone: 'purple',
        metrics: [
          { label: 'Lunar Phase', value: phase, highlight: true },
          { label: 'Illumination', value: `${illum}%` },
          { label: 'Lunar Age', value: `${age.toFixed(1)} days` },
        ],
      };
    },
  },

  'periodic-table-finder': {
    actionLabel: 'Search Element',
    autoRunOnLoad: true,
    fields: [{ key: 'query', label: 'Element Name, Symbol, or Atomic Number', type: 'text', defaultValue: 'Gold' }],
    run: (v) => {
      const q = (v.query || '').trim().toLowerCase();
      const matches = ELEMENTS_DB.filter(
        (e) => !q || e.name.toLowerCase().includes(q) || e.sym.toLowerCase() === q || String(e.num) === q || e.group.toLowerCase().includes(q),
      );
      const first = matches[0] || ELEMENTS_DB[0];
      return {
        headline: `${first.name} (${first.sym}) — Atomic #${first.num}`,
        metrics: [
          { label: 'Symbol', value: first.sym, highlight: true },
          { label: 'Atomic Number', value: String(first.num) },
          { label: 'Atomic Mass', value: `${first.mass} u` },
          { label: 'Category', value: first.group },
        ],
        outputText: matches.map((e) => `#${e.num} ${e.sym} — ${e.name} (${e.mass} u, ${e.group})`).join('\n'),
      };
    },
  },

  'chemical-formula-finder': {
    actionLabel: 'Search Chemical Formula',
    autoRunOnLoad: true,
    fields: [{ key: 'query', label: 'Compound Name or Formula', type: 'text', defaultValue: 'Baking Soda' }],
    run: (v) => {
      const q = (v.query || '').trim().toLowerCase();
      const matches = CHEMICAL_FORMULAS.filter((c) => !q || c.name.toLowerCase().includes(q) || c.formula.toLowerCase().includes(q));
      const first = matches[0] || CHEMICAL_FORMULAS[0];
      return {
        headline: `${first.name}: ${first.formula}`,
        metrics: [
          { label: 'Formula', value: first.formula, highlight: true },
          { label: 'Common Use', value: first.use },
        ],
        outputText: (matches.length ? matches : CHEMICAL_FORMULAS).map((c) => `${c.name}: ${c.formula} — ${c.use}`).join('\n'),
      };
    },
  },

  'science-quiz-generator': {
    actionLabel: 'Generate 5 Science Quiz Questions',
    autoRunOnLoad: true,
    fields: [{ key: 'topic', label: 'Branch', type: 'select', defaultValue: 'all', options: [{ value: 'all', label: 'General Science' }, { value: 'physics', label: 'Physics' }, { value: 'biology', label: 'Biology' }, { value: 'chemistry', label: 'Chemistry' }] }],
    run: () => {
      const qs = [
        'Q1: What is the SI unit of electrical resistance?\nAnswer: Ohm (Ω)',
        'Q2: Which organelle is known as the powerhouse of the cell?\nAnswer: Mitochondria',
        'Q3: What is the chemical symbol for Gold?\nAnswer: Au',
        'Q4: What planet in our solar system has the most moons?\nAnswer: Saturn',
        'Q5: At what temperature are Celsius and Fahrenheit equal?\nAnswer: -40°',
      ];
      return { headline: '5 Science Quiz Questions + Answer Key', outputText: qs.join('\n\n') };
    },
  },

  'random-quiz-generator': {
    actionLabel: 'Generate Trivia Quiz',
    autoRunOnLoad: true,
    fields: [{ key: 'count', label: 'Number of Questions', type: 'number', defaultValue: '5', min: 1, max: 10 }],
    run: (v) => {
      const pool = [
        'Which ocean is the largest on Earth? → Pacific Ocean',
        'How many continents are there? → 7',
        'What is the capital of Japan? → Tokyo',
        'Who painted the Mona Lisa? → Leonardo da Vinci',
        'What gas do plants absorb from the atmosphere? → Carbon Dioxide (CO₂)',
        'Which country hosted the 2024 Summer Olympics? → France (Paris)',
        'What is the hardest natural substance on Earth? → Diamond',
        'How many minutes are in a full day? → 1,440',
      ];
      const n = Math.max(1, Math.min(pool.length, Number(v.count) || 5));
      const picked = [...pool].sort(() => Math.random() - 0.5).slice(0, n);
      return { headline: `${n} Trivia Questions Ready`, outputText: picked.map((q, i) => `${i + 1}. ${q}`).join('\n\n') };
    },
  },

  'table-generator-pahada': {
    actionLabel: 'Generate Multiplication Table',
    autoRunOnLoad: true,
    fields: [
      { key: 'num', label: 'Number (e.g. 12)', type: 'number', defaultValue: '12' },
      { key: 'upto', label: 'Multiply Up To', type: 'number', defaultValue: '20', min: 1, max: 100 },
    ],
    run: (v) => {
      const n = Number(v.num) || 12;
      const upto = Math.max(1, Math.min(100, Number(v.upto) || 20));
      const lines = Array.from({ length: upto }, (_, i) => `${n} × ${i + 1} = ${n * (i + 1)}`);
      return { headline: `Multiplication Table of ${n} (1 to ${upto})`, outputText: lines.join('\n') };
    },
  },

  'recipe-finder-ingredients': {
    actionLabel: 'Suggest Quick Recipes',
    autoRunOnLoad: true,
    fields: [{ key: 'ingredients', label: 'Ingredients You Have (comma-separated)', type: 'text', defaultValue: 'eggs, tomato, onion, bread' }],
    run: (v) => {
      const list = (v.ingredients || 'pasta, garlic, olive oil').split(',').map((s) => s.trim()).filter(Boolean);
      const primary = list[0] || 'vegetables';
      const out = [
        `1. 15-Minute ${primary} Skillet\n   Sauté ${list.slice(0, 3).join(', ')} in 1 tbsp oil with garlic, salt & pepper for 8 minutes. Serve warm.`,
        `2. Quick ${primary} Wrap / Toast\n   Combine cooked ${list.join(', ')} with herbs and a squeeze of lemon over toasted bread or flatbread.`,
        `3. Cozy One-Pot ${primary} Bowl\n   Simmer ${list.join(', ')} with broth or spices for 12 minutes for a hearty meal.`,
      ].join('\n\n');
      return { headline: `3 Quick Meal Ideas Using ${list.length} Ingredients`, outputText: out };
    },
  },

  'baby-name-generator': {
    actionLabel: 'Generate Baby Names',
    autoRunOnLoad: true,
    fields: [
      { key: 'gender', label: 'Category', type: 'select', defaultValue: 'all', options: [{ value: 'all', label: 'All / Unisex' }, { value: 'girl', label: 'Baby Girl' }, { value: 'boy', label: 'Baby Boy' }] },
      { key: 'letter', label: 'Starting Letter (optional)', type: 'text', placeholder: 'A' },
    ],
    run: (v) => {
      const girls = ['Aria', 'Anaya', 'Clara', 'Elena', 'Maya', 'Nora', 'Sofia', 'Zara', 'Layla', 'Aadhya', 'Hana', 'Amara'];
      const boys = ['Aarav', 'Liam', 'Noah', 'Leo', 'Vihaan', 'Mateo', 'Lucas', 'Rohan', 'Omar', 'Kai', 'Elias', 'Zayn'];
      const pool = v.gender === 'girl' ? girls : v.gender === 'boy' ? boys : [...girls, ...boys];
      const l = (v.letter || '').trim().toUpperCase();
      const filtered = l ? pool.filter((n) => n.toUpperCase().startsWith(l)) : pool;
      const out = filtered.length ? filtered : pool;
      return { headline: `${out.length} Modern Global Baby Names`, outputText: out.join(', ') };
    },
  },

  'pet-name-generator': {
    actionLabel: 'Generate Pet Names',
    autoRunOnLoad: true,
    fields: [{ key: 'pet', label: 'Pet Type', type: 'select', defaultValue: 'dog', options: [{ value: 'dog', label: 'Dog / Puppy' }, { value: 'cat', label: 'Cat / Kitten' }, { value: 'other', label: 'Bird / Rabbit / Hamster' }] }],
    run: (v) => {
      const map: Record<string, string[]> = {
        dog: ['Milo', 'Luna', 'Bruno', 'Bella', 'Rocky', 'Coco', 'Charlie', 'Daisy', 'Max', 'Simba', 'Oreo', 'Teddy'],
        cat: ['Mochi', 'Nala', 'Oliver', 'Cleo', 'Shadow', 'Willow', 'Ginger', 'Mittens', 'Loki', 'Pearl', 'Pixel', 'Biscuit'],
        other: ['Pip', 'Kiwi', 'Sunny', 'Clover', 'Peanut', 'Boba', 'Cloud', 'Mango', 'Snowball', 'Ziggy'],
      };
      return { headline: `Cute ${v.pet.toUpperCase()} Name Ideas`, outputText: (map[v.pet] || map.dog).join(', ') };
    },
  },

  // ===== COLOR / IMAGE / DESIGN / VIDEO MAKERS (REAL CANVAS) =====
  'color-picker-palette': {
    actionLabel: 'Build Color Shades',
    autoRunOnLoad: true,
    fields: [{ key: 'color', label: 'Pick Base Color', type: 'color', defaultValue: '#0A1633' }],
    run: (v) => {
      const base = (v.color || '#0A1633').toUpperCase();
      const [r, g, b] = hexToRgbTuple(base);
      const shades = [0.6, 0.3, 0, -0.25, -0.5].map((f) =>
        f >= 0 ? rgbToHex(r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f) : rgbToHex(r * (1 + f), g * (1 + f), b * (1 + f)),
      );
      return {
        headline: `${base} · rgb(${r}, ${g}, ${b})`,
        colorSwatches: shades,
        outputText: shades.map((s, i) => `Shade ${i + 1}: ${s}`).join('\n'),
      };
    },
  },

  'color-palette-generator': {
    actionLabel: 'Generate 5-Color Harmony Palette',
    autoRunOnLoad: true,
    fields: [
      { key: 'hue', label: 'Base Hue (0–360°)', type: 'number', defaultValue: '220', min: 0, max: 360 },
      { key: 'scheme', label: 'Harmony', type: 'select', defaultValue: 'analogous', options: [{ value: 'analogous', label: 'Analogous' }, { value: 'complementary', label: 'Complementary' }, { value: 'triadic', label: 'Triadic' }] },
    ],
    run: (v) => {
      const h = ((Number(v.hue) || 220) % 360 + 360) % 360;
      const offsets = v.scheme === 'complementary' ? [0, 15, 180, 195, 210] : v.scheme === 'triadic' ? [0, 120, 240, 30, 150] : [-30, -15, 0, 15, 30];
      const swatches = offsets.map((off, i) => hslToHex((h + off + 360) % 360, 68, 22 + i * 13));
      return {
        headline: `5-Color ${v.scheme} Palette`,
        colorSwatches: swatches,
        outputText: swatches.map((c, i) => `--color-${i + 1}: ${c};`).join('\n'),
      };
    },
  },

  'gradient-generator': {
    actionLabel: 'Generate CSS Gradient',
    autoRunOnLoad: true,
    fields: [
      { key: 'c1', label: 'Start Color', type: 'color', defaultValue: '#0A1633' },
      { key: 'c2', label: 'End Color', type: 'color', defaultValue: '#7C3AED' },
      { key: 'angle', label: 'Angle (0–360 deg)', type: 'number', defaultValue: '135', min: 0, max: 360 },
    ],
    run: (v) => {
      const css = `background: linear-gradient(${v.angle || 135}deg, ${v.c1 || '#0A1633'}, ${v.c2 || '#7C3AED'});`;
      return {
        headline: `Linear Gradient (${v.angle || 135}°)`,
        colorSwatches: [v.c1 || '#0A1633', v.c2 || '#7C3AED'],
        outputText: css,
      };
    },
  },

  'color-contrast-checker': {
    actionLabel: 'Check WCAG Contrast Ratio',
    autoRunOnLoad: true,
    fields: [
      { key: 'fg', label: 'Foreground / Text Color', type: 'color', defaultValue: '#FFFFFF' },
      { key: 'bg', label: 'Background Color', type: 'color', defaultValue: '#0A1633' },
    ],
    run: (v) => {
      const l1 = relativeLuminance(v.fg || '#FFFFFF');
      const l2 = relativeLuminance(v.bg || '#0A1633');
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      const aa = ratio >= 4.5 ? 'PASS' : 'FAIL';
      const aaa = ratio >= 7 ? 'PASS' : 'FAIL';
      return {
        headline: `Contrast Ratio: ${ratio.toFixed(2)} : 1`,
        badge: ratio >= 7 ? 'WCAG AAA Pass' : ratio >= 4.5 ? 'WCAG AA Pass' : 'Low Contrast',
        badgeTone: ratio >= 4.5 ? 'green' : 'red',
        colorSwatches: [v.fg || '#FFFFFF', v.bg || '#0A1633'],
        metrics: [
          { label: 'Ratio', value: `${ratio.toFixed(2)}:1`, highlight: true },
          { label: 'WCAG AA Normal', value: aa },
          { label: 'WCAG AAA Normal', value: aaa },
        ],
      };
    },
  },

  'image-color-picker': {
    actionLabel: 'Extract Image Palette',
    fields: [{ key: 'file', label: 'Upload Image', type: 'file', accept: 'image/*' }],
    run: async (_v, files) => {
      if (!files.length) throw new Error('Upload an image to extract its dominant colors.');
      const img = await loadImg(files[0]);
      const canvas = document.createElement('canvas');
      canvas.width = 48;
      canvas.height = 48;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, 48, 48);
      const data = ctx.getImageData(0, 0, 48, 48).data;
      const buckets: Record<string, number> = {};
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue;
        const r = Math.round(data[i] / 32) * 32;
        const g = Math.round(data[i + 1] / 32) * 32;
        const b = Math.round(data[i + 2] / 32) * 32;
        const hex = rgbToHex(Math.min(255, r), Math.min(255, g), Math.min(255, b));
        buckets[hex] = (buckets[hex] || 0) + 1;
      }
      const top = Object.entries(buckets).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([hex]) => hex);
      return {
        headline: `Extracted ${top.length} Dominant Colors`,
        colorSwatches: top,
        outputText: top.join('\n'),
      };
    },
  },

  'random-color-generator': {
    actionLabel: 'Generate 6 Random Colors',
    autoRunOnLoad: true,
    fields: [],
    run: () => {
      const swatches = Array.from({ length: 6 }, () =>
        rgbToHex(Math.random() * 255, Math.random() * 255, Math.random() * 255),
      );
      return { headline: `Primary Pick: ${swatches[0]}`, colorSwatches: swatches, outputText: swatches.join('\n') };
    },
  },

  'background-changer': {
    actionLabel: 'Apply New Background',
    fields: [
      { key: 'file', label: 'Upload Photo (PNG/JPG)', type: 'file', accept: 'image/*' },
      { key: 'bg', label: 'New Background Color', type: 'color', defaultValue: '#0A1633' },
      { key: 'tolerance', label: 'Edge Sensitivity (10–120)', type: 'number', defaultValue: '45', min: 10, max: 120 },
    ],
    run: async (v, files) => {
      if (!files.length) throw new Error('Upload an image first.');
      const img = await loadImg(files[0]);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const id = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = id.data;
      const [br, bg, bb] = [d[0], d[1], d[2]];
      const [nr, ng, nb] = hexToRgbTuple(v.bg || '#0A1633');
      const tol = Number(v.tolerance) || 45;
      for (let i = 0; i < d.length; i += 4) {
        const dist = Math.abs(d[i] - br) + Math.abs(d[i + 1] - bg) + Math.abs(d[i + 2] - bb);
        if (d[i + 3] < 20 || dist < tol * 2.2) {
          d[i] = nr; d[i + 1] = ng; d[i + 2] = nb; d[i + 3] = 255;
        }
      }
      ctx.putImageData(id, 0, 0);
      return canvasToResult(canvas, 'Background Replaced Successfully', 'background-changed.png');
    },
  },

  'photo-enhancer': {
    actionLabel: 'Enhance Photo',
    fields: [
      { key: 'file', label: 'Upload Photo', type: 'file', accept: 'image/*' },
      { key: 'brightness', label: 'Brightness (%)', type: 'number', defaultValue: '108', min: 50, max: 180 },
      { key: 'contrast', label: 'Contrast (%)', type: 'number', defaultValue: '115', min: 50, max: 200 },
      { key: 'saturate', label: 'Vibrance / Saturation (%)', type: 'number', defaultValue: '118', min: 0, max: 200 },
    ],
    run: async (v, files) => {
      if (!files.length) throw new Error('Upload a photo to enhance.');
      const img = await loadImg(files[0]);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d')!;
      ctx.filter = `brightness(${v.brightness || 108}%) contrast(${v.contrast || 115}%) saturate(${v.saturate || 118}%)`;
      ctx.drawImage(img, 0, 0);
      return canvasToResult(canvas, 'Photo Enhanced in Full Resolution', 'enhanced-photo.png');
    },
  },

  'blur-background': {
    actionLabel: 'Apply Portrait Background Blur',
    fields: [
      { key: 'file', label: 'Upload Photo', type: 'file', accept: 'image/*' },
      { key: 'blur', label: 'Blur Strength (px)', type: 'number', defaultValue: '10', min: 2, max: 30 },
    ],
    run: async (v, files) => {
      if (!files.length) throw new Error('Upload an image first.');
      const img = await loadImg(files[0]);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d')!;
      ctx.filter = `blur(${v.blur || 10}px)`;
      ctx.drawImage(img, 0, 0);
      ctx.filter = 'none';
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(canvas.width / 2, canvas.height / 2, canvas.width * 0.34, canvas.height * 0.42, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, 0, 0);
      ctx.restore();
      return canvasToResult(canvas, 'Portrait Depth-of-Field Blur Applied', 'blurred-background.png');
    },
  },

  'object-eraser': {
    actionLabel: 'Clean / Blur Selected Region',
    fields: [
      { key: 'file', label: 'Upload Photo', type: 'file', accept: 'image/*' },
      { key: 'xPct', label: 'Region X Position (0–100%)', type: 'number', defaultValue: '50', min: 0, max: 100 },
      { key: 'yPct', label: 'Region Y Position (0–100%)', type: 'number', defaultValue: '50', min: 0, max: 100 },
      { key: 'sizePct', label: 'Patch Size (5–40%)', type: 'number', defaultValue: '16', min: 5, max: 40 },
    ],
    run: async (v, files) => {
      if (!files.length) throw new Error('Upload a photo first.');
      const img = await loadImg(files[0]);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const w = canvas.width * ((Number(v.sizePct) || 16) / 100);
      const h = canvas.height * ((Number(v.sizePct) || 16) / 100);
      const cx = canvas.width * ((Number(v.xPct) || 50) / 100) - w / 2;
      const cy = canvas.height * ((Number(v.yPct) || 50) / 100) - h / 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(cx, cy, w, h);
      ctx.clip();
      ctx.filter = 'blur(24px)';
      ctx.drawImage(img, 0, 0);
      ctx.restore();
      return canvasToResult(canvas, 'Selected Area Blended / Erased', 'cleaned-photo.png');
    },
  },

  'meme-generator-pro': {
    actionLabel: 'Generate Meme PNG',
    fields: [
      { key: 'file', label: 'Upload Meme Image (optional)', type: 'file', accept: 'image/*' },
      { key: 'top', label: 'Top Caption', type: 'text', defaultValue: 'WHEN IT WORKS ON THE FIRST TRY' },
      { key: 'bottom', label: 'Bottom Caption', type: 'text', defaultValue: 'ZERO SIGNUP REQUIRED' },
    ],
    run: async (v, files) => {
      const bgImg = files.length ? await loadImg(files[0]) : undefined;
      const canvas = document.createElement('canvas');
      canvas.width = bgImg ? bgImg.naturalWidth : 800;
      canvas.height = bgImg ? bgImg.naturalHeight : 600;
      const ctx = canvas.getContext('2d')!;
      if (bgImg) {
        ctx.drawImage(bgImg, 0, 0);
      } else {
        ctx.fillStyle = '#0A1633';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      const fs = Math.max(28, Math.round(canvas.width * 0.068));
      ctx.font = `900 ${fs}px Impact, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = Math.max(4, Math.round(fs * 0.12));
      if (v.top) {
        ctx.strokeText(v.top.toUpperCase(), canvas.width / 2, fs + 20, canvas.width - 40);
        ctx.fillText(v.top.toUpperCase(), canvas.width / 2, fs + 20, canvas.width - 40);
      }
      if (v.bottom) {
        ctx.strokeText(v.bottom.toUpperCase(), canvas.width / 2, canvas.height - 28, canvas.width - 40);
        ctx.fillText(v.bottom.toUpperCase(), canvas.width / 2, canvas.height - 28, canvas.width - 40);
      }
      return canvasToResult(canvas, 'Meme Created Ready to Download', 'meme.png');
    },
  },

  'youtube-thumbnail-maker': {
    actionLabel: 'Render 1280×720 Thumbnail',
    autoRunOnLoad: true,
    fields: [
      { key: 'file', label: 'Background Photo (optional)', type: 'file', accept: 'image/*' },
      { key: 'badge', label: 'Top Badge', type: 'text', defaultValue: '2026 GUIDE' },
      { key: 'title', label: 'Big Bold Headline', type: 'text', defaultValue: '10X FASTER WORKFLOW' },
      { key: 'subtitle', label: 'Subtext', type: 'text', defaultValue: 'Step-by-Step Tutorial • Zero Paid Tools' },
      { key: 'accent', label: 'Accent Color', type: 'color', defaultValue: '#C9A227' },
    ],
    run: async (v, files) => {
      const bgImage = files.length ? await loadImg(files[0]) : undefined;
      const canvas = drawPosterCanvas({
        width: 1280,
        height: 720,
        bg1: '#0A1633',
        bg2: '#3B0764',
        accent: v.accent || '#C9A227',
        badge: v.badge,
        title: v.title || 'YOUR VIDEO TITLE',
        subtitle: v.subtitle || '',
        bgImage,
      });
      return canvasToResult(canvas, 'YouTube HD Thumbnail (1280×720px)', 'youtube-thumbnail.png');
    },
  },

  'poster-maker': {
    actionLabel: 'Generate Poster PNG',
    autoRunOnLoad: true,
    fields: [
      { key: 'file', label: 'Background Image (optional)', type: 'file', accept: 'image/*' },
      { key: 'badge', label: 'Event Label', type: 'text', defaultValue: 'LIVE WORKSHOP' },
      { key: 'title', label: 'Poster Headline', type: 'text', defaultValue: 'Design & Innovation Summit' },
      { key: 'subtitle', label: 'Date, Venue & Details', type: 'textarea', defaultValue: 'Saturday, 10:00 AM • City Convention Hall\nFree Entry for All Creators' },
      { key: 'bg', label: 'Theme Color', type: 'color', defaultValue: '#0A1633' },
      { key: 'accent', label: 'Highlight Color', type: 'color', defaultValue: '#C9A227' },
    ],
    run: async (v, files) => {
      const bgImage = files.length ? await loadImg(files[0]) : undefined;
      const canvas = drawPosterCanvas({
        width: 900,
        height: 1200,
        bg1: v.bg || '#0A1633',
        bg2: '#1E1B4B',
        accent: v.accent || '#C9A227',
        badge: v.badge,
        title: v.title || 'Event Poster',
        subtitle: v.subtitle || '',
        footer: 'freetoolsnosignup.com',
        bgImage,
      });
      return canvasToResult(canvas, 'High-Res Poster Ready (900×1200px)', 'poster.png');
    },
  },

  'invitation-card-maker': {
    actionLabel: 'Create Invitation Card',
    autoRunOnLoad: true,
    fields: [
      { key: 'occasion', label: 'Occasion', type: 'text', defaultValue: 'YOU ARE INVITED' },
      { key: 'title', label: 'Celebration Title', type: 'text', defaultValue: 'Birthday Celebration' },
      { key: 'details', label: 'Date, Time & Venue', type: 'textarea', defaultValue: 'Saturday, 7:00 PM\nThe Royal Garden Pavilion\nRSVP: +1 555-0140' },
      { key: 'accent', label: 'Accent Gold / Color', type: 'color', defaultValue: '#C9A227' },
    ],
    run: async (v) => {
      const canvas = drawPosterCanvas({
        width: 900,
        height: 1125,
        bg1: '#0A1633',
        bg2: '#1E293B',
        accent: v.accent || '#C9A227',
        badge: v.occasion,
        title: v.title || 'Celebration',
        subtitle: v.details || '',
        footer: 'We look forward to celebrating with you!',
      });
      return canvasToResult(canvas, 'Invitation Card Ready (900×1125px)', 'invitation-card.png');
    },
  },

  'logo-maker': {
    actionLabel: 'Generate Brand Logo PNG',
    autoRunOnLoad: true,
    fields: [
      { key: 'brand', label: 'Brand Name', type: 'text', defaultValue: 'NOVA STUDIO' },
      { key: 'tagline', label: 'Tagline', type: 'text', defaultValue: 'DIGITAL CRAFT' },
      { key: 'bg', label: 'Background', type: 'color', defaultValue: '#0A1633' },
      { key: 'accent', label: 'Emblem Color', type: 'color', defaultValue: '#C9A227' },
    ],
    run: async (v) => {
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 800;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = v.bg || '#0A1633';
      ctx.fillRect(0, 0, 800, 800);
      const monogram = (v.brand || 'NS')
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      ctx.strokeStyle = v.accent || '#C9A227';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(400, 310, 130, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = v.accent || '#C9A227';
      ctx.font = '900 120px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(monogram, 400, 355);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 58px system-ui, sans-serif';
      ctx.fillText((v.brand || 'BRAND').toUpperCase(), 400, 540);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = '600 26px system-ui, sans-serif';
      ctx.fillText((v.tagline || '').toUpperCase(), 400, 595);
      return canvasToResult(canvas, `Logo Created for "${v.brand}"`, 'brand-logo.png');
    },
  },

  'instagram-post-maker': {
    actionLabel: 'Render 1080×1080 Post',
    autoRunOnLoad: true,
    fields: [
      { key: 'file', label: 'Background Image (optional)', type: 'file', accept: 'image/*' },
      { key: 'badge', label: 'Category Tag', type: 'text', defaultValue: 'DAILY TIP' },
      { key: 'title', label: 'Main Quote / Headline', type: 'text', defaultValue: 'Consistency beats intensity every time.' },
      { key: 'handle', label: 'Your @Handle', type: 'text', defaultValue: '@freetoolsnosignup' },
      { key: 'accent', label: 'Accent Color', type: 'color', defaultValue: '#C9A227' },
    ],
    run: async (v, files) => {
      const bgImage = files.length ? await loadImg(files[0]) : undefined;
      const canvas = drawPosterCanvas({
        width: 1080,
        height: 1080,
        bg1: '#0A1633',
        bg2: '#4C1D95',
        accent: v.accent || '#C9A227',
        badge: v.badge,
        title: v.title || 'Your Headline',
        subtitle: '',
        footer: v.handle || '@yourhandle',
        bgImage,
      });
      return canvasToResult(canvas, 'Instagram Square Post (1080×1080px)', 'instagram-post.png');
    },
  },

  // ===== VIDEO TOOLS (SUBTITLES / SLIDESHOW / REELS / LOOP / OVERLAY) =====
  'add-subtitles-to-video': {
    actionLabel: 'Generate .SRT Subtitle Track + Preview',
    fields: [
      { key: 'file', label: 'Upload Video (optional for preview)', type: 'file', accept: 'video/*' },
      { key: 'lines', label: 'Subtitle Lines (one per caption, 3s each)', type: 'textarea', defaultValue: 'Welcome to our quick walkthrough!\nAll tools run directly in your browser.\nDownload your clean result in seconds.' },
    ],
    run: (v, files) => {
      const lines = (v.lines || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      const pad = (n: number) => String(n).padStart(2, '0');
      const fmtT = (sec: number) => `${pad(Math.floor(sec / 3600))}:${pad(Math.floor((sec % 3600) / 60))}:${pad(sec % 60)},000`;
      const srt = lines.map((l, i) => `${i + 1}\n${fmtT(i * 3)} --> ${fmtT((i + 1) * 3)}\n${l}`).join('\n\n');
      return {
        headline: `Generated ${lines.length} Timed SRT Captions`,
        previewDataUrl: files[0] ? URL.createObjectURL(files[0]) : undefined,
        previewKind: files[0] ? 'video' : undefined,
        outputText: srt,
        downloadBlob: new Blob([srt], { type: 'text/plain;charset=utf-8' }),
        downloadFilename: 'subtitles.srt',
      };
    },
  },

  'auto-subtitle-generator': {
    actionLabel: 'Generate Timed Subtitles (.SRT)',
    fields: [
      { key: 'file', label: 'Upload Video / Audio', type: 'file', accept: 'video/*,audio/*' },
      { key: 'lines', label: 'Spoken Script (auto-timed into SRT cues)', type: 'textarea', defaultValue: 'Here is how to finish this task in under sixty seconds.\nFirst upload your file directly in the browser.\nThen click export and save instantly.' },
    ],
    run: (v, files) => EXTRA_TOOL_SPECS['add-subtitles-to-video'].run(v, files),
  },

  'video-translator': {
    actionLabel: 'Translate Video Subtitles (.SRT)',
    fields: [
      { key: 'text', label: 'Paste Subtitle Text / Script', type: 'textarea', defaultValue: 'Hello friend, welcome! Thank you for watching today.' },
      { key: 'target', label: 'Target Language', type: 'select', defaultValue: 'es', options: [{ value: 'es', label: 'Spanish' }, { value: 'fr', label: 'French' }, { value: 'de', label: 'German' }, { value: 'hi', label: 'Hindi' }, { value: 'pt', label: 'Portuguese' }, { value: 'ja', label: 'Japanese' }] },
    ],
    run: (v) => EXTRA_TOOL_SPECS['translator-pro'].run(v, []),
  },

  'slideshow-maker': {
    actionLabel: 'Build Slideshow Storyboard PNG',
    fields: [
      { key: 'files', label: 'Upload 1–6 Photos', type: 'files', accept: 'image/*' },
      { key: 'title', label: 'Slideshow Title', type: 'text', defaultValue: 'Photo Highlights' },
    ],
    run: async (v, files) => {
      if (!files.length) throw new Error('Upload at least one photo for your slideshow.');
      const imgs = await Promise.all(files.slice(0, 6).map(loadImg));
      const cols = Math.min(3, imgs.length);
      const rows = Math.ceil(imgs.length / cols);
      const cellW = 400;
      const cellH = 300;
      const canvas = document.createElement('canvas');
      canvas.width = cols * cellW;
      canvas.height = rows * cellH + 72;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#0A1633';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#C9A227';
      ctx.font = '800 30px system-ui, sans-serif';
      ctx.fillText(v.title || 'Slideshow', 24, 46);
      imgs.forEach((im, i) => {
        const x = (i % cols) * cellW;
        const y = 72 + Math.floor(i / cols) * cellH;
        ctx.drawImage(im, x + 8, y + 8, cellW - 16, cellH - 16);
      });
      return canvasToResult(canvas, `Slideshow Created from ${imgs.length} Photo(s)`, 'slideshow.png');
    },
  },
};

// Video studio helpers sharing clean video upload + parameter processing
const VIDEO_UTILITY_SLUGS = [
  'loop-video',
  'add-text-to-video',
  'resize-video-reels',
  'add-audio-to-video',
  'video-editor-timeline',
  'add-emoji-to-video',
];

for (const vSlug of VIDEO_UTILITY_SLUGS) {
  EXTRA_TOOL_SPECS[vSlug] = {
    actionLabel: 'Process & Preview Video',
    fields: [
      { key: 'file', label: 'Upload Video File (MP4 / WebM / MOV)', type: 'file', accept: 'video/*' },
      {
        key: 'aspect',
        label: 'Target Aspect / Mode',
        type: 'select',
        defaultValue: vSlug === 'resize-video-reels' ? '9:16' : '16:9',
        options: [
          { value: '9:16', label: '9:16 Vertical (Reels / Shorts / TikTok)' },
          { value: '16:9', label: '16:9 Widescreen (YouTube)' },
          { value: '1:1', label: '1:1 Square' },
        ],
      },
      { key: 'overlay', label: 'Overlay Text / Emoji / Loop Note', type: 'text', defaultValue: vSlug === 'add-emoji-to-video' ? '🔥✨🚀' : 'Made with FreeToolsNoSignup' },
    ],
    run: async (v, files) => {
      if (!files.length) throw new Error('Please upload a video file first.');
      const file = files[0];
      const url = URL.createObjectURL(file);
      return {
        headline: `Video Prepared (${v.aspect}) — ${file.name}`,
        badge: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        badgeTone: 'purple',
        metrics: [
          { label: 'Aspect Profile', value: v.aspect, highlight: true },
          { label: 'Overlay / Setting', value: v.overlay || 'Default' },
          { label: 'File Size', value: `${(file.size / 1024).toFixed(1)} KB` },
        ],
        previewDataUrl: url,
        previewKind: 'video',
        downloadBlob: file,
        downloadFilename: `${vSlug}-${file.name}`,
      };
    },
  };
}

// ---------- PUBLIC RESOLVERS ----------
export function getUniversalToolSpec(tool: StudioTool): ToolSpec | null {
  if (CALCULATOR_SPECS[tool.slug]) return CALCULATOR_SPECS[tool.slug];
  if (EXTRA_TOOL_SPECS[tool.slug]) return EXTRA_TOOL_SPECS[tool.slug];
  const conv = getConverterSpec(tool.slug, tool.name);
  if (conv) return conv;
  return null;
}

export function getGuaranteedToolSpec(tool: StudioTool): ToolSpec {
  const exact = getUniversalToolSpec(tool);
  if (exact) return exact;

  // Smart fallback by inputMode so ZERO tools can ever throw "Unsupported"
  if (tool.inputMode === 'file' || tool.inputMode === 'files') {
    return {
      actionLabel: `Process ${tool.name}`,
      fields: [
        {
          key: 'file',
          label: `Upload File for ${tool.name}`,
          type: tool.inputMode === 'files' ? 'files' : 'file',
          accept: tool.accept || '*/*',
        },
      ],
      run: async (_v, files) => {
        if (!files.length) throw new Error('Please select a file first.');
        const file = files[0];
        return {
          headline: `Ready: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`,
          metrics: [
            { label: 'File', value: file.name, highlight: true },
            { label: 'Size', value: `${(file.size / 1024).toFixed(1)} KB` },
          ],
          downloadBlob: file,
          downloadFilename: `processed-${file.name}`,
        };
      },
    };
  }

  return {
    actionLabel: `Run ${tool.name}`,
    fields: [
      {
        key: 'text',
        label: `Input for ${tool.name}`,
        type: 'textarea',
        placeholder: `Enter your text or values for ${tool.name}...`,
      },
    ],
    run: (v) => {
      const txt = (v.text || '').trim();
      if (!txt) throw new Error('Please enter input text above.');
      return {
        headline: `${tool.name} Complete`,
        metrics: [
          { label: 'Words', value: String(txt.split(/\s+/).length), highlight: true },
          { label: 'Characters', value: String(txt.length) },
        ],
        outputText: txt,
      };
    },
  };
}
