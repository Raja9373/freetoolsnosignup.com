export type LangCode =
  | 'en' | 'hi' | 'es' | 'pt' | 'fr' | 'de' | 'ar' | 'id' | 'ja' | 'ru'
  | 'bn' | 'ta' | 'te' | 'mr' | 'ur' | 'pa' | 'vi' | 'th' | 'ko' | 'tr'
  | 'it' | 'nl' | 'pl' | 'uk' | 'ro' | 'cs' | 'hu' | 'el' | 'he' | 'fa'
  | 'sw' | 'ha' | 'am' | 'ne' | 'si' | 'km' | 'lo' | 'my' | 'ms' | 'tl';

export interface LanguageOption {
  code: LangCode;
  label: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', nativeName: 'English', dir: 'ltr' },
  { code: 'hi', label: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr' },
  { code: 'es', label: 'Spanish', nativeName: 'Español', dir: 'ltr' },
  { code: 'pt', label: 'Portuguese', nativeName: 'Português', dir: 'ltr' },
  { code: 'fr', label: 'French', nativeName: 'Français', dir: 'ltr' },
  { code: 'de', label: 'German', nativeName: 'Deutsch', dir: 'ltr' },
  { code: 'ar', label: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
  { code: 'id', label: 'Indonesian', nativeName: 'Bahasa Indonesia', dir: 'ltr' },
  { code: 'ja', label: 'Japanese', nativeName: '日本語', dir: 'ltr' },
  { code: 'ru', label: 'Russian', nativeName: 'Русский', dir: 'ltr' },
  { code: 'bn', label: 'Bengali', nativeName: 'বাংলা', dir: 'ltr' },
  { code: 'ta', label: 'Tamil', nativeName: 'தமிழ்', dir: 'ltr' },
  { code: 'te', label: 'Telugu', nativeName: 'తెలుగు', dir: 'ltr' },
  { code: 'mr', label: 'Marathi', nativeName: 'मराठी', dir: 'ltr' },
  { code: 'ur', label: 'Urdu', nativeName: 'اردو', dir: 'rtl' },
  { code: 'pa', label: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', dir: 'ltr' },
  { code: 'vi', label: 'Vietnamese', nativeName: 'Tiếng Việt', dir: 'ltr' },
  { code: 'th', label: 'Thai', nativeName: 'ไทย', dir: 'ltr' },
  { code: 'ko', label: 'Korean', nativeName: '한국어', dir: 'ltr' },
  { code: 'tr', label: 'Turkish', nativeName: 'Türkçe', dir: 'ltr' },
  { code: 'it', label: 'Italian', nativeName: 'Italiano', dir: 'ltr' },
  { code: 'nl', label: 'Dutch', nativeName: 'Nederlands', dir: 'ltr' },
  { code: 'pl', label: 'Polish', nativeName: 'Polski', dir: 'ltr' },
  { code: 'uk', label: 'Ukrainian', nativeName: 'Українська', dir: 'ltr' },
  { code: 'ro', label: 'Romanian', nativeName: 'Română', dir: 'ltr' },
  { code: 'cs', label: 'Czech', nativeName: 'Čeština', dir: 'ltr' },
  { code: 'hu', label: 'Hungarian', nativeName: 'Magyar', dir: 'ltr' },
  { code: 'el', label: 'Greek', nativeName: 'Ελληνικά', dir: 'ltr' },
  { code: 'he', label: 'Hebrew', nativeName: 'עברית', dir: 'rtl' },
  { code: 'fa', label: 'Persian', nativeName: 'فارسی', dir: 'rtl' },
  { code: 'sw', label: 'Swahili', nativeName: 'Kiswahili', dir: 'ltr' },
  { code: 'ha', label: 'Hausa', nativeName: 'Hausa', dir: 'ltr' },
  { code: 'am', label: 'Amharic', nativeName: 'አማርኛ', dir: 'ltr' },
  { code: 'ne', label: 'Nepali', nativeName: 'नेपाली', dir: 'ltr' },
  { code: 'si', label: 'Sinhala', nativeName: 'සිංහල', dir: 'ltr' },
  { code: 'km', label: 'Khmer', nativeName: 'ខ្មែរ', dir: 'ltr' },
  { code: 'lo', label: 'Lao', nativeName: 'ລາວ', dir: 'ltr' },
  { code: 'my', label: 'Burmese', nativeName: 'မြန်မာ', dir: 'ltr' },
  { code: 'ms', label: 'Malay', nativeName: 'Bahasa Melayu', dir: 'ltr' },
  { code: 'tl', label: 'Filipino', nativeName: 'Filipino', dir: 'ltr' },
];

export const ALL_LANG_CODES: LangCode[] = LANGUAGES.map((l) => l.code);
export const NON_DEFAULT_LANGS: LangCode[] = ALL_LANG_CODES.filter((c) => c !== 'en');
export const RTL_LANG_CODES = new Set<LangCode>(['ar', 'ur', 'he', 'fa']);

export function isRtlLang(lang: LangCode): boolean {
  return RTL_LANG_CODES.has(lang);
}

export function isSupportedLang(code?: string | null): code is LangCode {
  if (!code) return false;
  return ALL_LANG_CODES.includes(code as LangCode);
}

export function buildLocalizedPath(basePath: string, lang: LangCode): string {
  const normalizedBase = basePath.startsWith('/') ? basePath : `/${basePath}`;
  const cleanBase = normalizedBase === '/' ? '/' : normalizedBase.replace(/\/+$/, '');
  if (lang === 'en') {
    return cleanBase;
  }
  return cleanBase === '/' ? `/${lang}/` : `/${lang}${cleanBase}`;
}

export interface UIStrings {
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  searchNoResults: string;
  openStudio: string;
  toolsCountLabel: string;
  backHome: string;
  backToStudio: string;
  freeBadge: string;
  privacyNote: string;
  advertisement: string;
  uploadTitle: string;
  uploadSubtitle: string;
  browseFiles: string;
  processButton: string;
  processingButton: string;
  downloadButton: string;
  copyButton: string;
  copiedLabel: string;
  resetButton: string;
  selectedFiles: string;
  resultReady: string;
  footerAbout: string;
  footerContact: string;
  footerPrivacy: string;
  footerTerms: string;
  footerCopyright: string;
  navBlog: string;
  readMoreLabel: string;
  relatedArticlesHeading: string;
  printButton: string;
  geoCountryBanner: string;
  popularToolsTitle: string;
  popularToolsSubtitle: string;
  trendingSearchesTitle: string;
  globalEditionsTitle: string;
  howToUseHeading: string;
  featuresHeading: string;
  whyUseHeading: string;
  faqHeading: string;
  recommendedGuideLabel: string;
  relatedToolsHeading: string;
  topCountryToolsHeading: string;
  studios: {
    pdf: { title: string; subtitle: string; description: string };
    writing: { title: string; subtitle: string; description: string };
    gif: { title: string; subtitle: string; description: string };
    notion: { title: string; subtitle: string; description: string };
  };
  seoHomeTitle: string;
  seoHomeDesc: string;
  seoToolTitleSuffix: string;
  seoToolDescPrefix: string;
  seoToolDescSuffix: string;
}

const EN_BASE: UIStrings = {
  tagline: 'Free Tools. No Signup. No Limits.',
  heroTitle: 'Free Tools. No Signup. No Limits.',
  heroSubtitle: 'Four focused browser studios for PDFs, Writing & SEO, GIF & Video, and Notion planning — zero signup.',
  searchPlaceholder: 'Search any tool...',
  searchNoResults: 'No matching tools found.',
  openStudio: 'Open {count} tools',
  toolsCountLabel: '{count} Tools',
  backHome: 'Home',
  backToStudio: 'All tools in studio',
  freeBadge: '100% Free - No Signup Needed',
  privacyNote: 'Your files are deleted after processing',
  advertisement: 'Advertisement',
  uploadTitle: 'Drop your file here or browse',
  uploadSubtitle: 'Processed directly in your browser — fast and private.',
  browseFiles: 'Choose File',
  processButton: 'Process Now',
  processingButton: 'Processing...',
  downloadButton: 'Download Result',
  copyButton: 'Copy Output',
  copiedLabel: 'Copied',
  resetButton: 'Start Over',
  selectedFiles: 'Selected files',
  resultReady: 'Ready to download',
  footerAbout: 'About',
  footerContact: 'Contact',
  footerPrivacy: 'Privacy',
  footerTerms: 'Terms',
  footerCopyright: 'freetoolsnosignup.com',
  navBlog: 'Blog',
  readMoreLabel: 'Read More',
  relatedArticlesHeading: 'Related Articles',
  printButton: 'Print / Save PDF',
  geoCountryBanner: 'Free Tools for Users in {country} — No Signup',
  popularToolsTitle: 'Popular Tools This Week',
  popularToolsSubtitle: 'Most-used fast browser tools across PDF, Writing & SEO, GIF & Notion — zero signup.',
  trendingSearchesTitle: 'Trending Searches',
  globalEditionsTitle: 'Top Country Editions',
  howToUseHeading: 'How to Use {tool}?',
  featuresHeading: '{tool} Features',
  whyUseHeading: 'Why Use Our {tool}?',
  faqHeading: 'FAQs About {tool}',
  recommendedGuideLabel: 'Related Step-by-Step Guide',
  relatedToolsHeading: 'Related Tools',
  topCountryToolsHeading: 'Top 10 Popular Tools in {country}',
  studios: {
    pdf: {
      title: 'PDF Studio',
      subtitle: 'Every PDF task, one place',
      description: 'Merge, split, compress, edit, convert, sign, protect, and repair PDF files right in your browser.',
    },
    writing: {
      title: 'Writing & SEO',
      subtitle: 'Write smart, rank fast',
      description: 'Check plagiarism, paraphrase, count words, run AI writing, check grammar, and audit SEO & social growth.',
    },
    gif: {
      title: 'GIF & Video',
      subtitle: 'GIFs, memes & fast edits',
      description: 'Convert videos to GIF, create memes, remove backgrounds, upscale 2x, trim clips, and edit animated images.',
    },
    notion: {
      title: 'Notion Studio',
      subtitle: 'Templates, planners & covers',
      description: 'Generate ready Notion templates, weekly planners, habit trackers, passport photos, and resumes without login.',
    },
  },
  seoHomeTitle: 'freetoolsnosignup.com — Free PDF, Writing SEO, GIF & Notion Tools (No Signup)',
  seoHomeDesc: 'Use 142 free online browser tools across PDF Studio, Writing & SEO Studio, GIF & Video Studio, and Notion Studio. No signup, no watermark.',
  seoToolTitleSuffix: 'Online Free - Without Signup | freetoolsnosignup.com',
  seoToolDescPrefix: 'Use free',
  seoToolDescSuffix: 'online without signup or watermark. Files stay private in your browser.',
};

export const EN_UI: UIStrings = EN_BASE;

const UI_CACHE: Partial<Record<LangCode, UIStrings>> = {
  en: EN_BASE,
};

const UI_INFLIGHT: Partial<Record<LangCode, Promise<UIStrings>>> = {};

const LOCALE_LOADERS: Record<Exclude<LangCode, 'en'>, () => Promise<{ default: UIStrings }>> = {
  hi: () => import('./locales/hi'),
  es: () => import('./locales/es'),
  pt: () => import('./locales/pt'),
  fr: () => import('./locales/fr'),
  de: () => import('./locales/de'),
  ar: () => import('./locales/ar'),
  id: () => import('./locales/id'),
  ja: () => import('./locales/ja'),
  ru: () => import('./locales/ru'),
  bn: () => import('./locales/bn'),
  ta: () => import('./locales/ta'),
  te: () => import('./locales/te'),
  mr: () => import('./locales/mr'),
  ur: () => import('./locales/ur'),
  pa: () => import('./locales/pa'),
  vi: () => import('./locales/vi'),
  th: () => import('./locales/th'),
  ko: () => import('./locales/ko'),
  tr: () => import('./locales/tr'),
  it: () => import('./locales/it'),
  nl: () => import('./locales/nl'),
  pl: () => import('./locales/pl'),
  uk: () => import('./locales/uk'),
  ro: () => import('./locales/ro'),
  cs: () => import('./locales/cs'),
  hu: () => import('./locales/hu'),
  el: () => import('./locales/el'),
  he: () => import('./locales/he'),
  fa: () => import('./locales/fa'),
  sw: () => import('./locales/sw'),
  ha: () => import('./locales/ha'),
  am: () => import('./locales/am'),
  ne: () => import('./locales/ne'),
  si: () => import('./locales/si'),
  km: () => import('./locales/km'),
  lo: () => import('./locales/lo'),
  my: () => import('./locales/my'),
  ms: () => import('./locales/ms'),
  tl: () => import('./locales/tl'),
};

export function getUiStrings(lang: LangCode): UIStrings {
  return UI_CACHE[lang] || EN_BASE;
}

export async function loadUiStrings(lang: LangCode): Promise<UIStrings> {
  if (lang === 'en') return EN_BASE;
  if (UI_CACHE[lang]) return UI_CACHE[lang] as UIStrings;
  if (!UI_INFLIGHT[lang]) {
    const loader = LOCALE_LOADERS[lang];
    UI_INFLIGHT[lang] = loader
      ? loader()
          .then((mod) => {
            const loaded = mod.default || EN_BASE;
            UI_CACHE[lang] = loaded;
            return loaded;
          })
          .catch(() => EN_BASE)
      : Promise.resolve(EN_BASE);
  }
  return UI_INFLIGHT[lang] as Promise<UIStrings>;
}
