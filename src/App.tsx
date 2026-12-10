import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import {
  ALL_LANG_CODES,
  EN_UI,
  LANGUAGES,
  buildLocalizedPath,
  getUiStrings,
  isRtlLang,
  isSupportedLang,
  loadUiStrings,
  type LangCode,
  type UIStrings,
} from './studio/i18n';
import { loadToolNames } from './studio/toolNames';
import {
  TOP_COUNTRY_BY_CODE,
  STANDALONE_COUNTRY_ROOTS,
  type TopCountryConfig,
} from './studio/topCountries';
import type { StudioId, StudioTool } from './studio/toolsCatalog';
import type { BlogArticleMeta } from './studio/blog/blogIndex';
import { SiteHeader } from './studio/components/SiteHeader';
import { SiteFooter } from './studio/components/SiteFooter';
import { AdSlot } from './studio/components/AdSlot';

// Strict route-level code splitting: Homepage, Blog, Studios, and Tool Workspaces are separate chunks
const HomePage = lazy(() =>
  import('./studio/pages/HomePage').then((m) => ({
    default: m.HomePage,
  })),
);

const StudioPage = lazy(() =>
  import('./studio/pages/StudioPage').then((m) => ({
    default: m.StudioPage,
  })),
);

const ToolWorkspacePage = lazy(() =>
  import('./studio/pages/ToolWorkspacePage').then((m) => ({
    default: m.ToolWorkspacePage,
  })),
);

const CountryLandingPage = lazy(() =>
  import('./studio/pages/CountryLandingPage').then((m) => ({
    default: m.CountryLandingPage,
  })),
);

const InfoPages = lazy(() =>
  import('./studio/pages/InfoPages').then((m) => ({
    default: m.InfoPages,
  })),
);

const BlogHomePage = lazy(() =>
  import('./studio/pages/BlogHomePage').then((m) => ({
    default: m.BlogHomePage,
  })),
);

const BlogArticlePage = lazy(() =>
  import('./studio/pages/BlogArticlePage').then((m) => ({
    default: m.BlogArticlePage,
  })),
);

const NotFoundPage = lazy(() =>
  import('./studio/pages/NotFoundPage').then((m) => ({
    default: m.NotFoundPage,
  })),
);

type RouteMatch =
  | { type: 'home'; urlLang: LangCode | null; basePath: '/' }
  | { type: 'country'; countryCode: string; urlLang: LangCode | null; basePath: string; isStandaloneRoot: boolean }
  | { type: 'studio'; studio: StudioId; urlLang: LangCode | null; basePath: string }
  | { type: 'tool'; slug: string; urlLang: LangCode | null; basePath: string; isBareSlug?: boolean }
  | { type: 'blogIndex'; urlLang: LangCode | null; basePath: '/blog' }
  | { type: 'blogArticle'; slug: string; urlLang: LangCode | null; basePath: string }
  | { type: 'info'; page: 'about' | 'contact' | 'privacy' | 'terms'; urlLang: LangCode | null; basePath: string };

const SITE_ORIGIN = 'https://www.freetoolsnosignup.com';
const LANG_REGEX = new RegExp(`^\\/(${ALL_LANG_CODES.join('|')})(?:\\/(.*))?$`);

function stripLangPrefix(rawPath: string): { urlLang: LangCode | null; strippedPath: string } {
  const cleaned = (rawPath.split('?')[0].split('#')[0] || '/').toLowerCase();
  const normalized = cleaned === '/' ? '/' : cleaned.replace(/\/+$/, '');
  const prefixMatch = normalized.match(LANG_REGEX);
  if (prefixMatch) {
    const candidate = prefixMatch[1];
    if (isSupportedLang(candidate)) {
      const rest = prefixMatch[2] ? `/${prefixMatch[2]}` : '/';
      return { urlLang: candidate, strippedPath: rest };
    }
  }
  return { urlLang: null, strippedPath: normalized || '/' };
}

function matchRoute(pathname: string): RouteMatch {
  const cleaned = (pathname.split('?')[0].split('#')[0] || '/').toLowerCase();
  const normalized = cleaned === '/' ? '/' : cleaned.replace(/\/+$/, '');

  const bareTopSegment = normalized.replace(/^\//, '');
  if (STANDALONE_COUNTRY_ROOTS.has(bareTopSegment) && TOP_COUNTRY_BY_CODE[bareTopSegment]) {
    return {
      type: 'country',
      countryCode: bareTopSegment,
      urlLang: null,
      basePath: `/${bareTopSegment}`,
      isStandaloneRoot: true,
    };
  }

  const { urlLang, strippedPath } = stripLangPrefix(pathname);

  if (strippedPath === '/' || strippedPath === '/index.html') {
    return { type: 'home', urlLang, basePath: '/' };
  }

  const explicitCountryMatch = strippedPath.match(/^\/country\/([a-z]{2})$/);
  if (explicitCountryMatch && TOP_COUNTRY_BY_CODE[explicitCountryMatch[1]]) {
    return {
      type: 'country',
      countryCode: explicitCountryMatch[1],
      urlLang,
      basePath: `/country/${explicitCountryMatch[1]}`,
      isStandaloneRoot: false,
    };
  }

  if (strippedPath === '/pdf-studio' || strippedPath === '/pdf-studio.html') {
    return { type: 'studio', studio: 'pdf', urlLang, basePath: '/pdf-studio' };
  }
  if (strippedPath === '/writing-studio' || strippedPath === '/writing-studio.html') {
    return { type: 'studio', studio: 'writing', urlLang, basePath: '/writing-studio' };
  }
  if (strippedPath === '/gif-studio' || strippedPath === '/gif-studio.html') {
    return { type: 'studio', studio: 'gif', urlLang, basePath: '/gif-studio' };
  }
  if (strippedPath === '/notion-studio' || strippedPath === '/notion-studio.html') {
    return { type: 'studio', studio: 'notion', urlLang, basePath: '/notion-studio' };
  }
  if (strippedPath === '/blog' || strippedPath === '/blog.html') {
    return { type: 'blogIndex', urlLang, basePath: '/blog' };
  }

  const blogMatch = strippedPath.match(/^\/blog\/([a-z0-9-]+)(?:\.html)?$/);
  if (blogMatch) {
    return {
      type: 'blogArticle',
      slug: blogMatch[1],
      urlLang,
      basePath: `/blog/${blogMatch[1]}`,
    };
  }

  if (strippedPath === '/about' || strippedPath === '/about.html') {
    return { type: 'info', page: 'about', urlLang, basePath: '/about' };
  }
  if (strippedPath === '/contact' || strippedPath === '/contact.html') {
    return { type: 'info', page: 'contact', urlLang, basePath: '/contact' };
  }
  if (strippedPath === '/privacy' || strippedPath === '/privacy.html' || strippedPath === '/privacy-policy') {
    return { type: 'info', page: 'privacy', urlLang, basePath: '/privacy' };
  }
  if (strippedPath === '/terms' || strippedPath === '/terms.html' || strippedPath === '/terms-of-service') {
    return { type: 'info', page: 'terms', urlLang, basePath: '/terms' };
  }

  const TOOL_ALIASES: Record<string, string> = {
    'ai-text-to-speech': 'text-to-speech',
    'pdf-protect': 'protect-pdf',
    'pdf-rotate': 'rotate-pdf',
    'pdf-merge': 'merge-pdf',
    'pdf-split': 'split-pdf',
    'pdf-compress': 'compress-pdf',
    'pdf-unlock': 'unlock-pdf',
    'pdf-watermark': 'watermark-pdf',
    'pdf-sign': 'sign-pdf',
    'pdf-edit': 'edit-pdf',
    'pdf-repair': 'repair-pdf',
    'bg-remover': 'background-remover',
    'image-bg-remover': 'background-remover',
    'qr-generator': 'qr-code-generator',
  };

  const toolMatch = strippedPath.match(/^\/(?:tool|tools|t)\/([a-z0-9-]+)(?:\.html)?$/);
  if (toolMatch) {
    const resolvedSlug = TOOL_ALIASES[toolMatch[1]] || toolMatch[1];
    return {
      type: 'tool',
      slug: resolvedSlug,
      urlLang,
      basePath: `/tool/${resolvedSlug}`,
    };
  }

  const bareSlug = strippedPath.replace(/^\//, '').replace(/\.html$/, '');
  if (bareSlug) {
    return {
      type: 'tool',
      slug: bareSlug,
      urlLang,
      basePath: `/tool/${bareSlug}`,
      isBareSlug: true,
    };
  }

  return { type: 'home', urlLang, basePath: '/' };
}

function readSavedLanguage(): LangCode | null {
  try {
    const stored = window.localStorage.getItem('ftns_lang');
    if (isSupportedLang(stored)) return stored;
  } catch {
    // Ignore storage access restrictions
  }
  try {
    const match = document.cookie.match(/(?:^|;\s*)FTNS_LOCALE=([a-z]{2})/);
    if (match && isSupportedLang(match[1])) return match[1];
  } catch {
    // Ignore cookie errors
  }
  return null;
}

function setMetaTag(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalLink(url: string) {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', url);
}

function syncHreflangTags(basePath: string) {
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((node) => node.remove());

  const defaultUrl = `${SITE_ORIGIN}${buildLocalizedPath(basePath, 'en')}`;
  const addLink = (hreflang: string, href: string) => {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', hreflang);
    link.setAttribute('href', href);
    document.head.appendChild(link);
  };

  addLink('x-default', defaultUrl);
  for (const item of LANGUAGES) {
    addLink(item.code, `${SITE_ORIGIN}${buildLocalizedPath(basePath, item.code)}`);
  }
}

function syncJsonLdSchema(payload: object[]) {
  let script = document.getElementById('ftns-jsonld') as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'ftns-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload);
}

const PageSkeleton: React.FC<{ label?: string }> = ({ label }) => (
  <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-16 w-full text-center text-sm text-[#0A1633]/60">
    {label || 'Loading...'}
  </main>
);

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/',
  );

  const initialRoute = matchRoute(pathname);
  const [lang, setLang] = useState<LangCode>(() => {
    if (initialRoute.type === 'country' && initialRoute.isStandaloneRoot) {
      return TOP_COUNTRY_BY_CODE[initialRoute.countryCode]?.lang || 'en';
    }
    if (initialRoute.urlLang) return initialRoute.urlLang;
    return readSavedLanguage() || 'en';
  });
  const [t, setT] = useState<UIStrings>(() => getUiStrings(lang));
  const [detectedCountryName, setDetectedCountryName] = useState<string | null>(null);

  // Route-scoped metadata resolved dynamically so Blog never loads toolsCatalog and Home/Tool never load blogIndex
  const [resolvedToolState, setResolvedToolState] = useState<{
    slug: string;
    tool: StudioTool | null;
    seoTitle: string;
    seoDescription: string;
    displayName: string;
  } | null>(null);
  const [resolvedBlogMeta, setResolvedBlogMeta] = useState<{
    slug: string;
    article: BlogArticleMeta | null;
    seoTitle: string;
    seoDescription: string;
  } | null>(null);

  const route = matchRoute(pathname);

  // Sync URL language prefix or standalone country default language
  useEffect(() => {
    if (route.urlLang && route.urlLang !== lang) {
      setLang(route.urlLang);
    } else if (route.type === 'country' && route.isStandaloneRoot) {
      const countryLang = TOP_COUNTRY_BY_CODE[route.countryCode]?.lang;
      if (countryLang && countryLang !== lang) {
        setLang(countryLang);
      }
    }
  }, [route.type, route.urlLang, route.type === 'country' ? route.countryCode : '', lang]);

  // Dynamically load ONLY the user's current language chunk (never bundle all 40 languages upfront)
  useEffect(() => {
    if (lang === 'en') {
      setT(EN_UI);
      return;
    }
    let cancelled = false;
    Promise.all([loadUiStrings(lang), loadToolNames(lang)]).then(([uiPack]) => {
      if (!cancelled) setT(uiPack);
    });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  // Resolve tool route dynamically (loads toolsCatalog + toolSeoMeta ONLY on /tool/... routes)
  useEffect(() => {
    if (route.type !== 'tool') {
      setResolvedToolState(null);
      return;
    }
    let cancelled = false;
    const targetSlug = route.slug;
    Promise.all([
      import('./studio/toolsCatalog'),
      import('./studio/toolSeoMeta'),
      loadToolNames(lang),
    ])
      .then(([catMod, metaMod]) => {
        if (cancelled) return;
        const found = catMod.getToolBySlug(targetSlug) || null;
        if (!found) {
          setResolvedToolState({
            slug: targetSlug,
            tool: null,
            seoTitle: t.seoHomeTitle,
            seoDescription: t.seoHomeDesc,
            displayName: '',
          });
          return;
        }
        const toolMeta = metaMod.getToolSeoMeta(found, lang);
        setResolvedToolState({
          slug: targetSlug,
          tool: found,
          seoTitle: toolMeta.title,
          seoDescription: toolMeta.description,
          displayName: catMod.getLocalizedToolName(found, lang),
        });
      })
      .catch(() => {
        if (!cancelled) {
          setResolvedToolState({
            slug: targetSlug,
            tool: null,
            seoTitle: t.seoHomeTitle,
            seoDescription: t.seoHomeDesc,
            displayName: '',
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [route.type, route.type === 'tool' ? route.slug : '', lang, t.seoHomeTitle, t.seoHomeDesc]);

  // Resolve blog article route metadata dynamically ONLY on /blog/<slug>
  useEffect(() => {
    if (route.type !== 'blogArticle') {
      setResolvedBlogMeta(null);
      return;
    }
    let cancelled = false;
    const targetSlug = route.slug;
    import('./studio/blog/blogIndex')
      .then((mod) => {
        if (cancelled) return;
        const found = mod.getBlogArticleBySlug(targetSlug) || null;
        if (!found) {
          setResolvedBlogMeta({
            slug: targetSlug,
            article: null,
            seoTitle: `${t.navBlog} | freetoolsnosignup.com`,
            seoDescription: t.seoHomeDesc,
          });
          return;
        }
        const meta = mod.getBlogSeoMeta(found, lang);
        setResolvedBlogMeta({
          slug: targetSlug,
          article: found,
          seoTitle: meta.title,
          seoDescription: meta.description,
        });
      })
      .catch(() => {
        // Ignore
      });
    return () => {
      cancelled = true;
    };
  }, [route.type, route.type === 'blogArticle' ? route.slug : '', lang, t.navBlog, t.seoHomeDesc]);

  // Client defense-in-depth: redirect www subdomain to canonical apex host
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.location.hostname === 'www.freetoolsnosignup.com'
    ) {
      window.location.replace(
        `${SITE_ORIGIN}${window.location.pathname}${window.location.search}${window.location.hash}`,
      );
    }
  }, []);

  // Auto-detect visitor country across 249 countries by IP -> auto-open in one of 40 languages
  useEffect(() => {
    if (
      typeof navigator !== 'undefined' &&
      /bot|crawl|spider|slurp|mediapartners|lighthouse|google-inspectiontool|googleother|adsbot|apis-google|storebot|bingpreview|bingbot|yandex|baiduspider|duckduckbot|applebot/i.test(
        navigator.userAgent,
      )
    ) {
      return;
    }

    let cancelled = false;
    fetch('/api/geo')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (data.countryName) {
          setDetectedCountryName(data.countryName);
        }
        const saved = readSavedLanguage();
        if (!route.urlLang && route.type !== 'country' && !saved && isSupportedLang(data.locale) && data.locale !== 'en') {
          setLang(data.locale);
          const localizedTarget = buildLocalizedPath(route.basePath, data.locale);
          if (window.location.pathname !== localizedTarget) {
            window.history.replaceState({}, '', localizedTarget);
            setPathname(localizedTarget);
          }
        }
      })
      .catch(() => {
        // Keep default language
      });

    return () => {
      cancelled = true;
    };
  }, [route.urlLang, route.type, route.basePath]);

  // Sync <html lang> and <html dir>
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtlLang(lang) ? 'rtl' : 'ltr';
  }, [lang]);

  // Listen for browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const nextPath = window.location.pathname;
      const nextRoute = matchRoute(nextPath);
      if (nextRoute.type === 'country' && nextRoute.isStandaloneRoot) {
        const cLang = TOP_COUNTRY_BY_CODE[nextRoute.countryCode]?.lang;
        if (cLang) setLang(cLang);
      } else if (nextRoute.urlLang) {
        setLang(nextRoute.urlLang);
      }
      setPathname(nextPath);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    const target = nextPath.startsWith('/') ? nextPath : `/${nextPath}`;
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setPathname(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleLanguageChange = useCallback(
    (nextLang: LangCode) => {
      setLang(nextLang);
      try {
        window.localStorage.setItem('ftns_lang', nextLang);
      } catch {
        // Ignore storage errors
      }
      try {
        document.cookie = `FTNS_LOCALE=${nextLang}; Path=/; Max-Age=31536000; SameSite=Lax`;
      } catch {
        // Ignore cookie errors
      }
      if (route.type === 'country') {
        navigate(buildLocalizedPath(`/country/${route.countryCode}`, nextLang));
        return;
      }
      const nextLocalizedUrl = buildLocalizedPath(route.basePath, nextLang);
      navigate(nextLocalizedUrl);
    },
    [route, navigate],
  );

  const activeTool =
    route.type === 'tool' && resolvedToolState?.slug === route.slug ? resolvedToolState.tool : undefined;
  const activeBlogArticle =
    route.type === 'blogArticle' && resolvedBlogMeta?.slug === route.slug ? resolvedBlogMeta.article : undefined;
  const activeCountry: TopCountryConfig | undefined =
    route.type === 'country' ? TOP_COUNTRY_BY_CODE[route.countryCode] : undefined;
  const homeCountryHighlight: TopCountryConfig | null =
    route.type === 'home' && route.urlLang && TOP_COUNTRY_BY_CODE[route.urlLang]
      ? TOP_COUNTRY_BY_CODE[route.urlLang]
      : null;

  // Dynamic localized Title, Meta Description, OpenGraph, Canonical, 40-Language Hreflang, and JSON-LD Schema
  useEffect(() => {
    const isNotFound =
      (route.type === 'tool' && activeTool === null) ||
      (route.type === 'blogArticle' && activeBlogArticle === null);

    if (isNotFound) {
      const notFoundTitle = '404 Page Not Found | freetoolsnosignup.com';
      const notFoundDesc =
        'This page has moved or no longer exists. Browse 142 free browser-based PDF, Writing, SEO, GIF, and Notion tools on freetoolsnosignup.com.';
      document.title = notFoundTitle;
      setMetaTag('meta[name="robots"]', 'name', 'robots', 'noindex, nofollow');
      setMetaTag('meta[name="description"]', 'name', 'description', notFoundDesc);
      setMetaTag('meta[property="og:title"]', 'property', 'og:title', notFoundTitle);
      setMetaTag('meta[property="og:description"]', 'property', 'og:description', notFoundDesc);
      setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', notFoundTitle);
      setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', notFoundDesc);
      document.querySelector('link[rel="canonical"]')?.remove();
      document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((node) => node.remove());
      document.getElementById('ftns-jsonld')?.remove();
      return;
    }

    setMetaTag('meta[name="robots"]', 'name', 'robots', 'index, follow');

    const currentBasePath = route.basePath;

    const canonicalPath =
      route.type === 'country' && route.isStandaloneRoot
        ? `/${route.countryCode}/`
        : buildLocalizedPath(currentBasePath, lang);
    const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;

    let title = t.seoHomeTitle;
    let description = t.seoHomeDesc;
    let appName = 'freetoolsnosignup.com — 4-in-1 Online Tools Studio';
    let ogType = 'website';

    if (route.type === 'home' && homeCountryHighlight) {
      title = homeCountryHighlight.seoTitle;
      description = homeCountryHighlight.seoDescription;
      appName = `freetoolsnosignup.com — ${homeCountryHighlight.countryName}`;
    } else if (route.type === 'country' && activeCountry) {
      title = activeCountry.seoTitle;
      description = activeCountry.seoDescription;
      appName = `freetoolsnosignup.com — ${activeCountry.countryName}`;
    } else if (route.type === 'studio') {
      const studioInfo = t.studios[route.studio];
      title = `${studioInfo.title} — ${t.freeBadge} | freetoolsnosignup.com`;
      description = `${studioInfo.subtitle}. ${studioInfo.description}`;
      appName = `${studioInfo.title} — freetoolsnosignup.com`;
    } else if (route.type === 'tool' && resolvedToolState?.tool) {
      title = resolvedToolState.seoTitle;
      description = resolvedToolState.seoDescription;
      appName = `${resolvedToolState.displayName} — freetoolsnosignup.com`;
    } else if (route.type === 'blogIndex') {
      title = `${t.navBlog} — Free Online Tool Guides & How-To Tutorials | freetoolsnosignup.com`;
      description =
        'Read 30 step-by-step free guides for compressing PDFs, checking plagiarism, writing SEO content, creating GIFs, and trimming video online without signup.';
      appName = `freetoolsnosignup.com ${t.navBlog}`;
    } else if (route.type === 'blogArticle' && resolvedBlogMeta?.article) {
      title = resolvedBlogMeta.seoTitle;
      description = resolvedBlogMeta.seoDescription;
      appName = resolvedBlogMeta.article.title;
      ogType = 'article';
    } else if (route.type === 'info') {
      const labelMap = {
        about: t.footerAbout,
        contact: t.footerContact,
        privacy: t.footerPrivacy,
        terms: t.footerTerms,
      };
      const descMap = {
        about: 'Learn about freetoolsnosignup.com — 142 fast, private, browser-based PDF, Writing, SEO, GIF, and Notion tools with zero signup required.',
        contact: 'Contact freetoolsnosignup.com for support, feedback, bug reports, or business inquiries. Fast response without registration.',
        privacy: 'Read the freetoolsnosignup.com Privacy Policy. All PDF, image, video, and text tools process files locally in your browser.',
        terms: 'Review the Terms of Service for using freetoolsnosignup.com free browser-based online tools and guides.',
      };
      title = `${labelMap[route.page]} | freetoolsnosignup.com`;
      description = descMap[route.page];
    }

    const ogImage =
      route.type === 'blogArticle' && activeBlogArticle
        ? `${SITE_ORIGIN}${activeBlogArticle.coverImage}`
        : `${SITE_ORIGIN}/og-image.png`;

    document.title = title;
    setMetaTag('meta[name="description"]', 'name', 'description', description);
    setMetaTag('meta[property="og:type"]', 'property', 'og:type', ogType);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImage);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);
    setCanonicalLink(canonicalUrl);
    if (route.type === 'info') {
      document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((node) => node.remove());
    } else {
      syncHreflangTags(route.type === 'country' ? `/country/${route.countryCode}` : currentBasePath);
    }

    syncJsonLdSchema([
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'freetoolsnosignup.com',
        url: `${SITE_ORIGIN}${buildLocalizedPath('/', lang)}`,
        inLanguage: lang,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_ORIGIN}/?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: appName,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'All',
        inLanguage: lang,
        url: canonicalUrl,
        description,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
    ]);
  }, [
    route,
    activeTool,
    activeBlogArticle,
    resolvedToolState,
    resolvedBlogMeta,
    activeCountry,
    homeCountryHighlight,
    lang,
    t,
  ]);

  const handleOpenStudio = useCallback(
    (studio: StudioId) => {
      const pathMap: Record<StudioId, string> = {
        pdf: '/pdf-studio',
        writing: '/writing-studio',
        gif: '/gif-studio',
        notion: '/notion-studio',
      };
      navigate(buildLocalizedPath(pathMap[studio], lang));
    },
    [navigate, lang],
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#0A1633]">
      <SiteHeader
        lang={lang}
        t={t}
        onChangeLang={handleLanguageChange}
        onNavigate={navigate}
      />

      {/* AdSense Top Banner Placeholder (728x90) after Header */}
      <AdSlot variant="top-banner" label={t.advertisement} />

      {route.type === 'home' && (
        <Suspense fallback={<PageSkeleton label={t.processingButton} />}>
          <HomePage
            lang={lang}
            t={t}
            onOpenStudio={handleOpenStudio}
            onNavigate={navigate}
            detectedCountryName={detectedCountryName}
            countryHighlight={homeCountryHighlight}
          />
        </Suspense>
      )}

      {route.type === 'country' && activeCountry && (
        <Suspense fallback={<PageSkeleton label={t.processingButton} />}>
          <CountryLandingPage
            country={activeCountry}
            lang={lang}
            t={t}
            onOpenStudio={handleOpenStudio}
            onNavigate={navigate}
          />
        </Suspense>
      )}

      {route.type === 'studio' && (
        <Suspense fallback={<PageSkeleton label={t.processingButton} />}>
          <StudioPage
            studio={route.studio}
            lang={lang}
            t={t}
            onNavigate={navigate}
          />
        </Suspense>
      )}

      {route.type === 'tool' && activeTool === undefined && (
        <PageSkeleton label={t.processingButton} />
      )}

      {route.type === 'tool' && activeTool && (
        <Suspense fallback={<PageSkeleton label={t.processingButton} />}>
          <ToolWorkspacePage
            key={activeTool.slug}
            tool={activeTool}
            lang={lang}
            t={t}
            onNavigate={navigate}
          />
        </Suspense>
      )}

      {route.type === 'tool' && activeTool === null && (
        <Suspense fallback={<PageSkeleton label={t.processingButton} />}>
          <NotFoundPage
            lang={lang}
            t={t}
            onNavigate={navigate}
            requestedPath={pathname}
          />
        </Suspense>
      )}

      {route.type === 'blogIndex' && (
        <Suspense fallback={<PageSkeleton label={t.processingButton} />}>
          <BlogHomePage lang={lang} t={t} onNavigate={navigate} />
        </Suspense>
      )}

      {route.type === 'blogArticle' && activeBlogArticle === undefined && (
        <PageSkeleton label={t.processingButton} />
      )}

      {route.type === 'blogArticle' && activeBlogArticle && (
        <Suspense fallback={<PageSkeleton label={t.processingButton} />}>
          <BlogArticlePage
            key={route.slug}
            slug={route.slug}
            lang={lang}
            t={t}
            onNavigate={navigate}
          />
        </Suspense>
      )}

      {route.type === 'blogArticle' && activeBlogArticle === null && (
        <Suspense fallback={<PageSkeleton label={t.processingButton} />}>
          <NotFoundPage
            lang={lang}
            t={t}
            onNavigate={navigate}
            requestedPath={pathname}
          />
        </Suspense>
      )}

      {route.type === 'info' && (
        <Suspense fallback={<PageSkeleton label={t.processingButton} />}>
          <InfoPages page={route.page} lang={lang} t={t} onNavigate={navigate} />
        </Suspense>
      )}

      {/* AdSense Bottom Banner Placeholder before Footer */}
      <AdSlot variant="bottom-banner" label={t.advertisement} />

      <SiteFooter lang={lang} t={t} onNavigate={navigate} />
    </div>
  );
}
