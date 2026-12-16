import type { LangCode } from './i18n';
import type { StudioTool } from './toolsCatalog';
import { translateToolNameNatively } from './nativeSeoLocales';

type ToolNameMap = Record<string, string>;

const CACHE: Partial<Record<LangCode, ToolNameMap>> = {
  en: {},
};

const INFLIGHT: Partial<Record<LangCode, Promise<ToolNameMap>>> = {};

const TOOL_NAME_LOADERS: Record<Exclude<LangCode, 'en'>, () => Promise<{ default: ToolNameMap }>> = {
  hi: () => import('./tool-name-locales/hi'),
  es: () => import('./tool-name-locales/es'),
  pt: () => import('./tool-name-locales/pt'),
  fr: () => import('./tool-name-locales/fr'),
  de: () => import('./tool-name-locales/de'),
  ar: () => import('./tool-name-locales/ar'),
  id: () => import('./tool-name-locales/id'),
  ja: () => import('./tool-name-locales/ja'),
  ru: () => import('./tool-name-locales/ru'),
  bn: () => import('./tool-name-locales/bn'),
  ta: () => import('./tool-name-locales/ta'),
  te: () => import('./tool-name-locales/te'),
  mr: () => import('./tool-name-locales/mr'),
  ur: () => import('./tool-name-locales/ur'),
  pa: () => import('./tool-name-locales/pa'),
  vi: () => import('./tool-name-locales/vi'),
  th: () => import('./tool-name-locales/th'),
  ko: () => import('./tool-name-locales/ko'),
  tr: () => import('./tool-name-locales/tr'),
  it: () => import('./tool-name-locales/it'),
  nl: () => import('./tool-name-locales/nl'),
  pl: () => import('./tool-name-locales/pl'),
  uk: () => import('./tool-name-locales/uk'),
  ro: () => import('./tool-name-locales/ro'),
  cs: () => import('./tool-name-locales/cs'),
  hu: () => import('./tool-name-locales/hu'),
  el: () => import('./tool-name-locales/el'),
  he: () => import('./tool-name-locales/he'),
  fa: () => import('./tool-name-locales/fa'),
  sw: () => import('./tool-name-locales/sw'),
  ha: () => import('./tool-name-locales/ha'),
  am: () => import('./tool-name-locales/am'),
  ne: () => import('./tool-name-locales/ne'),
  si: () => import('./tool-name-locales/si'),
  km: () => import('./tool-name-locales/km'),
  lo: () => import('./tool-name-locales/lo'),
  my: () => import('./tool-name-locales/my'),
  ms: () => import('./tool-name-locales/ms'),
  tl: () => import('./tool-name-locales/tl'),
};

export async function loadToolNames(lang: LangCode): Promise<ToolNameMap> {
  if (lang === 'en') return CACHE.en || {};
  if (CACHE[lang]) return CACHE[lang] as ToolNameMap;
  if (!INFLIGHT[lang]) {
    const loader = TOOL_NAME_LOADERS[lang];
    INFLIGHT[lang] = loader
      ? loader()
          .then((mod) => {
            CACHE[lang] = mod.default || {};
            return CACHE[lang] as ToolNameMap;
          })
          .catch(() => ({}))
      : Promise.resolve({});
  }
  return INFLIGHT[lang] as Promise<ToolNameMap>;
}

export async function preloadAllToolNames(): Promise<void> {
  const langs = Object.keys(TOOL_NAME_LOADERS) as Exclude<LangCode, 'en'>[];
  await Promise.all(langs.map((l) => loadToolNames(l)));
}

export function getCachedToolName(slug: string, englishFallback: string, lang: LangCode): string {
  if (lang === 'en') return englishFallback;
  const cached = CACHE[lang]?.[slug];
  if (cached && cached.trim().toLowerCase() !== englishFallback.trim().toLowerCase()) {
    return cached;
  }
  return translateToolNameNatively(englishFallback, lang);
}

export function getTranslatedToolName(tool: StudioTool, lang: LangCode): string {
  if (lang === 'en') return tool.name;
  const cached = CACHE[lang]?.[tool.slug];
  if (cached && cached.trim().toLowerCase() !== tool.name.trim().toLowerCase()) {
    return cached;
  }
  if (lang === 'hi' && tool.hiName && tool.hiName.trim().toLowerCase() !== tool.name.trim().toLowerCase()) {
    return tool.hiName;
  }
  return translateToolNameNatively(tool.name, lang);
}

