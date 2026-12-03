import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import {
  TRANSLATIONS,
  isSupportedLang,
  type LangCode,
} from './studio/i18n';
import {
  getToolBySlug,
  getLocalizedToolName,
  getLocalizedToolDesc,
  type StudioId,
} from './studio/toolsCatalog';
import { SiteHeader } from './studio/components/SiteHeader';
import { SiteFooter } from './studio/components/SiteFooter';
import { HomePage } from './studio/pages/HomePage';
import { StudioPage } from './studio/pages/StudioPage';

const ToolWorkspacePage = lazy(() =>
  import('./studio/pages/ToolWorkspacePage').then((m) => ({
    default: m.ToolWorkspacePage,
  })),
);

const InfoPages = lazy(() =>
  import('./studio/pages/InfoPages').then((m) => ({
    default: m.InfoPages,
  })),
);

type RouteMatch =
  | { type: 'home' }
  | { type: 'studio'; studio: StudioId }
  | { type: 'tool'; slug: string }
  | { type: 'info'; page: 'about' | 'contact' | 'privacy' | 'terms' };

function normalizePath(rawPath: string): string {
  if (!rawPath) return '/';
  const cleaned = rawPath.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  return cleaned.toLowerCase();
}

function matchRoute(pathname: string): RouteMatch {
  const path = normalizePath(pathname);

  if (path === '/' || path === '/index.html') {
    return { type: 'home' };
  }
  if (path === '/pdf-studio' || path === '/pdf-studio.html') {
    return { type: 'studio', studio: 'pdf' };
  }
  if (path === '/writing-studio' || path === '/writing-studio.html') {
    return { type: 'studio', studio: 'writing' };
  }
  if (path === '/gif-studio' || path === '/gif-studio.html') {
    return { type: 'studio', studio: 'gif' };
  }
  if (path === '/about' || path === '/about.html') {
    return { type: 'info', page: 'about' };
  }
  if (path === '/contact' || path === '/contact.html') {
    return { type: 'info', page: 'contact' };
  }
  if (path === '/privacy' || path === '/privacy.html' || path === '/privacy-policy') {
    return { type: 'info', page: 'privacy' };
  }
  if (path === '/terms' || path === '/terms.html' || path === '/terms-of-service') {
    return { type: 'info', page: 'terms' };
  }

  const toolMatch = path.match(/^\/(?:tool|tools|t)\/([a-z0-9-]+)(?:\.html)?$/);
  if (toolMatch) {
    return { type: 'tool', slug: toolMatch[1] };
  }

  // Direct slug fallback (e.g., /merge-pdf)
  const bareSlug = path.replace(/^\//, '').replace(/\.html$/, '');
  if (bareSlug && getToolBySlug(bareSlug)) {
    return { type: 'tool', slug: bareSlug };
  }

  return { type: 'home' };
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

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/',
  );
  const [lang, setLang] = useState<LangCode>(() => readSavedLanguage() || 'en');

  // Auto-detect visitor country by IP on first visit if user has not manually chosen a language
  useEffect(() => {
    const saved = readSavedLanguage();
    if (saved) return;

    let cancelled = false;
    fetch('/api/geo')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (isSupportedLang(data.locale)) {
          setLang(data.locale);
        }
      })
      .catch(() => {
        // Keep default Pure English
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Sync <html lang> and <html dir> for Arabic RTL support
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Listen for browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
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

  const handleLanguageChange = useCallback((nextLang: LangCode) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem('ftns_lang', nextLang);
    } catch {
      // Ignore storage access errors
    }
    try {
      document.cookie = `FTNS_LOCALE=${nextLang}; Path=/; Max-Age=31536000; SameSite=Lax`;
    } catch {
      // Ignore cookie errors
    }
  }, []);

  const route = matchRoute(pathname);
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const activeTool = route.type === 'tool' ? getToolBySlug(route.slug) : undefined;

  // Update localized SEO title, meta description, OpenGraph, and canonical URL on every route/language change
  useEffect(() => {
    const origin = 'https://freetoolsnosignup.com';
    let title = t.seoHomeTitle;
    let description = t.seoHomeDesc;
    let canonical = `${origin}/`;

    if (route.type === 'studio') {
      const studioInfo = t.studios[route.studio];
      const studioSlug =
        route.studio === 'pdf'
          ? '/pdf-studio'
          : route.studio === 'writing'
          ? '/writing-studio'
          : '/gif-studio';
      title = `${studioInfo.title} — ${t.freeBadge} | freetoolsnosignup.com`;
      description = `${studioInfo.subtitle}. ${studioInfo.description}`;
      canonical = `${origin}${studioSlug}`;
    } else if (route.type === 'tool' && activeTool) {
      const toolName = getLocalizedToolName(activeTool, lang);
      const toolDesc = getLocalizedToolDesc(activeTool, lang);
      title = `${toolName} — ${t.seoToolTitleSuffix}`;
      description = `${t.seoToolDescPrefix} ${toolName}: ${toolDesc} ${t.seoToolDescSuffix}`;
      canonical = `${origin}/tool/${activeTool.slug}`;
    } else if (route.type === 'info') {
      const labelMap = {
        about: t.footerAbout,
        contact: t.footerContact,
        privacy: t.footerPrivacy,
        terms: t.footerTerms,
      };
      title = `${labelMap[route.page]} | freetoolsnosignup.com`;
      description = t.seoHomeDesc;
      canonical = `${origin}/${route.page}`;
    }

    document.title = title;
    setMetaTag('meta[name="description"]', 'name', 'description', description);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonical);
    setCanonicalLink(canonical);
  }, [route, activeTool, lang, t]);

  const handleOpenStudio = useCallback(
    (studio: StudioId) => {
      const pathMap: Record<StudioId, string> = {
        pdf: '/pdf-studio',
        writing: '/writing-studio',
        gif: '/gif-studio',
      };
      navigate(pathMap[studio]);
    },
    [navigate],
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#0A1633]">
      <SiteHeader
        lang={lang}
        t={t}
        onChangeLang={handleLanguageChange}
        onNavigate={navigate}
      />

      {route.type === 'home' && (
        <HomePage t={t} onOpenStudio={handleOpenStudio} />
      )}

      {route.type === 'studio' && (
        <StudioPage
          studio={route.studio}
          lang={lang}
          t={t}
          onNavigate={navigate}
        />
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
        <HomePage t={t} onOpenStudio={handleOpenStudio} />
      )}

      {route.type === 'info' && (
        <Suspense
          fallback={
            <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-16 w-full text-center text-sm text-[#0A1633]/60">
              {t.processingButton}
            </main>
          }
        >
          <InfoPages page={route.page} t={t} onNavigate={navigate} />
        </Suspense>
      )}

      <SiteFooter t={t} onNavigate={navigate} />
    </div>
  );
}
