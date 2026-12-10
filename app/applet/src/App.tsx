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

const HomePage = lazy(() =>
  import('./studio/pages/HomePage').then((m) => ({ default: m.HomePage })),
);

const StudioPage = lazy(() =>
  import('./studio/pages/StudioPage').then((m) => ({ default: m.StudioPage })),
);

const ToolWorkspacePage = lazy(() =>
  import('./studio/pages/ToolWorkspacePage').then((m) => ({ default: m.ToolWorkspacePage })),
);

const CountryLandingPage = lazy(() =>
  import('./studio/pages/CountryLandingPage').then((m) => ({ default: m.CountryLandingPage })),
);

const InfoPages = lazy(() =>
  import('./studio/pages/InfoPages').then((m) => ({ default: m.InfoPages })),
);

const BlogHomePage = lazy(() =>
  import('./studio/pages/BlogHomePage').then((m) => ({ default: m.BlogHomePage })),
);

const BlogArticlePage = lazy(() =>
  import('./studio/pages/BlogArticlePage').then((m) => ({ default: m.BlogArticlePage })),
);

const NotFoundPage = lazy(() =>
  import('./studio/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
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
  if (strippedPath === '/image-studio' || strippedPath === '/image-studio.html') {
    return { type: 'studio', studio: 'image', urlLang, basePath: '/image-studio' };
  }
  if (strippedPath === '/video-studio' || strippedPath === '/video-studio.html' || strippedPath === '/gif-studio') {
    return { type: 'studio', studio: 'video', urlLang, basePath: '/video-studio' };
  }
  if (strippedPath === '/audio-studio' || strippedPath === '/audio-studio.html') {
    return { type: 'studio', studio: 'audio', urlLang, basePath: '/audio-studio' };
  }
  if (strippedPath === '/writing-studio' || strippedPath === '/writing-studio.html') {
    return { type: 'studio', studio: 'writing', urlLang, basePath: '/writing-studio' };
  }
  if (strippedPath === '/converter-studio' || strippedPath === '/converter-studio.html' || strippedPath === '/notion-studio') {
    return { type: 'studio', studio: 'converter', urlLang, basePath: '/converter-studio' };
  }
  if (strippedPath === '/calculator-studio' || strippedPath === '/calculator-studio.html') {
    return { type: 'studio', studio: 'calculator', urlLang, basePath: '/calculator-studio' };
  }
  if (strippedPath === '/dev-studio' || strippedPath === '/dev-studio.html') {
    return { type: 'studio', studio: 'dev', urlLang, basePath: '/dev-studio' };
  }
  if (strippedPath === '/business-studio' || strippedPath === '/business-studio.html') {
    return { type: 'studio', studio: 'business', urlLang, basePath: '/business-studio' };
  }
  if (strippedPath === '/fun-studio' || strippedPath === '/fun-studio.html') {
    return { type: 'studio', studio: 'fun', urlLang, basePath: '/fun-studio' };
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
    return {
      type: 'tool',
      slug: toolMatch[1],
      urlLang,
      basePath: `/tool/${toolMatch[1]}`,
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

function readSavedLanguage(): LangCode {
  try {
    const stored = window.localStorage.getItem('ftns_lang');
    if (isSupportedLang(stored)) return stored;
  } catch {}
  return 'en';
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
    return readSavedLanguage();
  });

  const [t, setT] = useState<UIStrings>(() => getUiStrings(lang));
  const [detectedCountryName, setDetectedCountryName] = useState<string | null>(null);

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

  // Set language ONCE on mount from localStorage / route, no loop
  useEffect(() => {
    if (route.urlLang && route.urlLang !== lang) {
      setLang(route.urlLang);
    }
  }, [route.urlLang]);

  // Load UI strings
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

  // Resolve tool route dynamically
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
      .then(async ([catMod, metaMod]) => {
        if (cancelled) return;
        const found = (await catMod.getToolBySlug(targetSlug)) || null;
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

  // Resolve blog article route metadata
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
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [route.type, route.type === 'blogArticle' ? route.slug : '', lang, t.navBlog, t.seoHomeDesc]);

  // Sync html lang/dir
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtlLang(lang) ? 'rtl' : 'ltr';
  }, [lang]);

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
      } catch {}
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

  const handleOpenStudio = useCallback(
    (studio: StudioId) => {
      const pathMap: Record<StudioId, string> = {
        pdf: '/pdf-studio',
        image: '/image-studio',
        video: '/video-studio',
        audio: '/audio-studio',
        writing: '/writing-studio',
        converter: '/converter-studio',
        calculator: '/calculator-studio',
        dev: '/dev-studio',
        business: '/business-studio',
        fun: '/fun-studio',
      };
      navigate(buildLocalizedPath(pathMap[studio] || '/pdf-studio', lang));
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

      <AdSlot variant="top-banner" label={t.advertisement} />

      {route.type === 'home' && (
        <Suspense fallback={null}>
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
        <Suspense fallback={null}>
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
        <Suspense fallback={null}>
          <StudioPage
            studio={route.studio}
            lang={lang}
            t={t}
            onNavigate={navigate}
          />
        </Suspense>
      )}

      {route.type === 'tool' && activeTool && (
        <Suspense fallback={null}>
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
        <Suspense fallback={null}>
          <NotFoundPage
            lang={lang}
            t={t}
            onNavigate={navigate}
            requestedPath={pathname}
          />
        </Suspense>
      )}

      {route.type === 'blogIndex' && (
        <Suspense fallback={null}>
          <BlogHomePage lang={lang} t={t} onNavigate={navigate} />
        </Suspense>
      )}

      {route.type === 'blogArticle' && activeBlogArticle && (
        <Suspense fallback={null}>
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
        <Suspense fallback={null}>
          <NotFoundPage
            lang={lang}
            t={t}
            onNavigate={navigate}
            requestedPath={pathname}
          />
        </Suspense>
      )}

      {route.type === 'info' && (
        <Suspense fallback={null}>
          <InfoPages page={route.page} lang={lang} t={t} onNavigate={navigate} />
        </Suspense>
      )}

      <AdSlot variant="bottom-banner" label={t.advertisement} />

      <SiteFooter lang={lang} t={t} onNavigate={navigate} />
    </div>
  );
}
