import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import {
  ALL_LANG_CODES,
  LANGUAGES,
  TRANSLATIONS,
  buildLocalizedPath,
  isRtlLang,
  isSupportedLang,
  type LangCode,
} from './studio/i18n';
import {
  TOP_COUNTRY_BY_CODE,
  STANDALONE_COUNTRY_ROOTS,
  type TopCountryConfig,
} from './studio/geoCountries';
import {
  getToolBySlug,
  getLocalizedToolName,
  type StudioId,
} from './studio/toolsCatalog';
import { getToolSeoMeta } from './studio/toolSeo';
import { getBlogArticleBySlug, getBlogSeoMeta } from './studio/blog/blogIndex';
import { SiteHeader } from './studio/components/SiteHeader';
import { SiteFooter } from './studio/components/SiteFooter';
import { AdSlot } from './studio/components/AdSlot';
import { HomePage } from './studio/pages/HomePage';

// Code splitting: heavy workspaces and secondary pages are loaded only when needed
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

type RouteMatch =
  | { type: 'home'; urlLang: LangCode | null; basePath: '/' }
  | { type: 'country'; countryCode: string; urlLang: LangCode | null; basePath: string; isStandaloneRoot: boolean }
  | { type: 'studio'; studio: StudioId; urlLang: LangCode | null; basePath: string }
  | { type: 'tool'; slug: string; urlLang: LangCode | null; basePath: string }
  | { type: 'blogIndex'; urlLang: LangCode | null; basePath: '/blog' }
  | { type: 'blogArticle'; slug: string; urlLang: LangCode | null; basePath: string }
  | { type: 'info'; page: 'about' | 'contact' | 'privacy' | 'terms'; urlLang: LangCode | null; basePath: string };

const SITE_ORIGIN = 'https://freetoolsnosignup.com';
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

  // Check explicit non-colliding Top Country root slugs first (/us, /in, /br, /mx, /ng, /pk, /bd, /ph, /eg, /vn, /jp, /kr)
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

  const toolMatch = strippedPath.match(/^\/(?:tool|tools|t)\/([a-z0-9-]+)(?:\.html)?$/);
  if (toolMatch) {
    const resolvedSlug = toolMatch[1] === 'ai-text-to-speech' ? 'text-to-speech' : toolMatch[1];
    return {
      type: 'tool',
      slug: resolvedSlug,
      urlLang,
      basePath: `/tool/${resolvedSlug}`,
    };
  }

  const bareSlug = strippedPath.replace(/^\//, '').replace(/\.html$/, '');
  if (bareSlug && getToolBySlug(bareSlug)) {
    return {
      type: 'tool',
      slug: bareSlug,
      urlLang,
      basePath: `/tool/${bareSlug}`,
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
  const [detectedCountryName, setDetectedCountryName] = useState<string | null>(null);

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

  // Auto-detect visitor country across 249 countries by IP -> auto-open in one of 40 languages
  useEffect(() => {
    if (
      typeof navigator !== 'undefined' &&
      /bot|crawl|spider|slurp|mediapartners|lighthouse/i.test(navigator.userAgent)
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

  // Sync <html lang> and <html dir> (full RTL support for Arabic, Urdu, Hebrew, Persian)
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

  // Language switcher works on EVERY page and updates the localized URL cleanly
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

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const activeTool = route.type === 'tool' ? getToolBySlug(route.slug) : undefined;
  const activeBlogArticle =
    route.type === 'blogArticle' ? getBlogArticleBySlug(route.slug) : undefined;
  const activeCountry: TopCountryConfig | undefined =
    route.type === 'country' ? TOP_COUNTRY_BY_CODE[route.countryCode] : undefined;
  const homeCountryHighlight: TopCountryConfig | null =
    route.type === 'home' && route.urlLang && TOP_COUNTRY_BY_CODE[route.urlLang]
      ? TOP_COUNTRY_BY_CODE[route.urlLang]
      : null;

  // Dynamic localized Title, Meta Description, OpenGraph, Canonical, 40-Language Hreflang, and JSON-LD Schema
  useEffect(() => {
    const currentBasePath =
      route.type === 'tool' && !activeTool
        ? '/'
        : route.type === 'blogArticle' && !activeBlogArticle
        ? '/blog'
        : route.basePath;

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
    } else if (route.type === 'tool' && activeTool) {
      const toolMeta = getToolSeoMeta(activeTool, lang);
      title = toolMeta.title;
      description = toolMeta.description;
      appName = `${getLocalizedToolName(activeTool, lang)} — freetoolsnosignup.com`;
    } else if (route.type === 'blogIndex') {
      title = `${t.navBlog} — Free Online Tool Guides & How-To Tutorials | freetoolsnosignup.com`;
      description =
        'Read 30 step-by-step free guides for compressing PDFs, checking plagiarism, writing SEO content, creating GIFs, and trimming video online without signup.';
      appName = `freetoolsnosignup.com ${t.navBlog}`;
    } else if (route.type === 'blogArticle' && activeBlogArticle) {
      const blogMeta = getBlogSeoMeta(activeBlogArticle, lang);
      title = blogMeta.title;
      description = blogMeta.description;
      appName = activeBlogArticle.title;
      ogType = 'article';
    } else if (route.type === 'info') {
      const labelMap = {
        about: t.footerAbout,
        contact: t.footerContact,
        privacy: t.footerPrivacy,
        terms: t.footerTerms,
      };
      title = `${labelMap[route.page]} | freetoolsnosignup.com`;
      description = t.seoHomeDesc;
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
    syncHreflangTags(route.type === 'country' ? `/country/${route.countryCode}` : currentBasePath);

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
  }, [route, activeTool, activeBlogArticle, activeCountry, homeCountryHighlight, lang, t]);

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
        <HomePage
          lang={lang}
          t={t}
          onOpenStudio={handleOpenStudio}
          onNavigate={navigate}
          detectedCountryName={detectedCountryName}
          countryHighlight={homeCountryHighlight}
        />
      )}

      {route.type === 'country' && activeCountry && (
        <Suspense
          fallback={
            <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-16 w-full text-center text-sm text-[#0A1633]/60">
              {t.processingButton}
            </main>
          }
        >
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
        <Suspense
          fallback={
            <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-16 w-full text-center text-sm text-[#0A1633]/60">
              {t.processingButton}
            </main>
          }
        >
          <StudioPage
            studio={route.studio}
            lang={lang}
            t={t}
            onNavigate={navigate}
          />
        </Suspense>
      )}

      {route.type === 'tool' && activeTool && (
        <Suspense
          fallback={
            <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-16 w-full text-center text-sm text-[#0A1633]/60">
              {t.processingButton}
            </main>
          }
        >
          <ToolWorkspacePage
            key={activeTool.slug}
            tool={activeTool}
            lang={lang}
            t={t}
            onNavigate={navigate}
          />
        </Suspense>
      )}

      {route.type === 'tool' && !activeTool && (
        <HomePage
          lang={lang}
          t={t}
          onOpenStudio={handleOpenStudio}
          onNavigate={navigate}
          detectedCountryName={detectedCountryName}
        />
      )}

      {route.type === 'blogIndex' && (
        <Suspense
          fallback={
            <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-16 w-full text-center text-sm text-[#0A1633]/60">
              {t.processingButton}
            </main>
          }
        >
          <BlogHomePage lang={lang} t={t} onNavigate={navigate} />
        </Suspense>
      )}

      {route.type === 'blogArticle' && (
        <Suspense
          fallback={
            <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-16 w-full text-center text-sm text-[#0A1633]/60">
              {t.processingButton}
            </main>
          }
        >
          <BlogArticlePage
            key={route.slug}
            slug={route.slug}
            lang={lang}
            t={t}
            onNavigate={navigate}
          />
        </Suspense>
      )}

      {route.type === 'info' && (
        <Suspense
          fallback={
            <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-16 w-full text-center text-sm text-[#0A1633]/60">
              {t.processingButton}
            </main>
          }
        >
          <InfoPages page={route.page} lang={lang} t={t} onNavigate={navigate} />
        </Suspense>
      )}

      {/* AdSense Bottom Banner Placeholder before Footer */}
      <AdSlot variant="bottom-banner" label={t.advertisement} />

      <SiteFooter lang={lang} t={t} onNavigate={navigate} />
    </div>
  );
}
