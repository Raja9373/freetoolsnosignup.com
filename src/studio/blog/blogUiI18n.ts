import type { LangCode } from '../i18n';

export interface BlogUiStrings {
  backToHome: string;
  backToAllArticles: string;
  allGuidesTab: string;
  guidesCountBadge: string;
  blogHeroTitle: string;
  blogHeroDesc: string;
  newBadge: string;
  minRead: string;
  openToolInBrowser: string;
  readyToRunTitle: string;
  readyToRunDesc: string;
  tryToolFreeBtn: string;
  relatedFreeTools: string;
  relatedToolsDesc: string;
  openTool: string;
  faqTitle: string;
  articleNotFound: string;
}

export const EN_BLOG_UI: BlogUiStrings = {
  backToHome: 'Back to Home',
  backToAllArticles: 'Back to All Articles',
  allGuidesTab: 'All Guides',
  guidesCountBadge: '{count} Step-by-Step Guides',
  blogHeroTitle: 'Free Online Tool Guides & How-To Tutorials',
  blogHeroDesc:
    'Clear step-by-step guides to compress PDFs, optimize articles for search, create GIFs, and plan in Notion right in your browser without signup.',
  newBadge: 'New',
  minRead: 'min read',
  openToolInBrowser: 'Open {tool} in browser',
  readyToRunTitle: 'Ready to run {tool} right now?',
  readyToRunDesc:
    'No registration, no watermarks, and automatic browser privacy. Start using {tool} in one click.',
  tryToolFreeBtn: 'Try {tool} Free',
  relatedFreeTools: 'Related Free Tools',
  relatedToolsDesc: 'Run {tool} or try these companion utilities directly in your browser.',
  openTool: 'Open Tool',
  faqTitle: 'Frequently Asked Questions',
  articleNotFound: 'Article Not Found',
};

const BLOG_UI_CACHE: Partial<Record<LangCode, BlogUiStrings>> = {
  en: EN_BLOG_UI,
};

const BLOG_UI_LOADERS: Record<Exclude<LangCode, 'en'>, () => Promise<{ default: Partial<BlogUiStrings> }>> = {
  hi: () => import('./ui-locales/hi'),
  es: () => import('./ui-locales/es'),
  pt: () => import('./ui-locales/pt'),
  fr: () => import('./ui-locales/fr'),
  de: () => import('./ui-locales/de'),
  ar: () => import('./ui-locales/ar'),
  id: () => import('./ui-locales/id'),
  ja: () => import('./ui-locales/ja'),
  ru: () => import('./ui-locales/ru'),
  bn: () => import('./ui-locales/bn'),
  ta: () => import('./ui-locales/ta'),
  te: () => import('./ui-locales/te'),
  mr: () => import('./ui-locales/mr'),
  ur: () => import('./ui-locales/ur'),
  pa: () => import('./ui-locales/pa'),
  vi: () => import('./ui-locales/vi'),
  th: () => import('./ui-locales/th'),
  ko: () => import('./ui-locales/ko'),
  tr: () => import('./ui-locales/tr'),
  it: () => import('./ui-locales/it'),
  nl: () => import('./ui-locales/nl'),
  pl: () => import('./ui-locales/pl'),
  uk: () => import('./ui-locales/uk'),
  ro: () => import('./ui-locales/ro'),
  cs: () => import('./ui-locales/cs'),
  hu: () => import('./ui-locales/hu'),
  el: () => import('./ui-locales/el'),
  he: () => import('./ui-locales/he'),
  fa: () => import('./ui-locales/fa'),
  sw: () => import('./ui-locales/sw'),
  ha: () => import('./ui-locales/ha'),
  am: () => import('./ui-locales/am'),
  ne: () => import('./ui-locales/ne'),
  si: () => import('./ui-locales/si'),
  km: () => import('./ui-locales/km'),
  lo: () => import('./ui-locales/lo'),
  my: () => import('./ui-locales/my'),
  ms: () => import('./ui-locales/ms'),
  tl: () => import('./ui-locales/tl'),
};

export async function loadBlogUiStrings(lang: LangCode): Promise<BlogUiStrings> {
  if (lang === 'en') return EN_BLOG_UI;
  if (BLOG_UI_CACHE[lang]) return BLOG_UI_CACHE[lang] as BlogUiStrings;
  const loader = BLOG_UI_LOADERS[lang];
  if (!loader) return EN_BLOG_UI;
  try {
    const mod = await loader();
    const merged = { ...EN_BLOG_UI, ...(mod.default || {}) };
    BLOG_UI_CACHE[lang] = merged;
    return merged;
  } catch {
    return EN_BLOG_UI;
  }
}

export function getBlogUiStrings(lang: LangCode): BlogUiStrings {
  return BLOG_UI_CACHE[lang] || EN_BLOG_UI;
}
