import React, { useState, useEffect, useCallback, Suspense, lazy, useRef } from 'react';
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
import {
  REGIONAL_HUBS,
  REGIONAL_HREFLANG_MAP,
  getRegionalHubByLang,
  getRegionalHubByPath,
  type RegionalHubConfig,
} from './studio/regionalHubs';
import type { StudioId, StudioTool } from './studio/toolsCatalog';
import { CATEGORY_BY_ID, type CategoryId } from './studio/categories';
import { getTier1StudioHubCopy, TIER1_FINANCE_TOOL_SLUGS } from './studio/tier1FinanceSeo';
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

const RegionalHubPage = lazy(() =>
  import('./studio/pages/RegionalHubPage').then((m) => ({
    default: m.RegionalHubPage,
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
  | { type: 'regionalHub'; hub: RegionalHubConfig; urlLang: LangCode; basePath: string }
  | { type: 'country'; countryCode: string; urlLang: LangCode | null; basePath: string; isStandaloneRoot: boolean }
  | { type: 'studio'; studio: CategoryId; urlLang: LangCode | null; basePath: string }
  | { type: 'tool'; slug: string; urlLang: LangCode | null; basePath: string; isBareSlug?: boolean }
  | { type: 'blogIndex'; urlLang: LangCode | null; basePath: '/blog' }
  | { type: 'blogArticle'; slug: string; urlLang: LangCode | null; basePath: string }
  | { type: 'info'; page: 'about' | 'contact' | 'privacy' | 'terms'; urlLang: LangCode | null; basePath: string };

const SITE_ORIGIN = 'https://www.freetoolsnosignup.com';
const LANG_REGEX = new RegExp(`^\\/(${ALL_LANG_CODES.join('|')})(?:\\/(.*))?$`);

function isTier1FinancePath(basePath: string): boolean {
  if (basePath === '/calculator-studio' || basePath === '/business-studio') return true;
  if (basePath.startsWith('/tool/')) {
    return TIER1_FINANCE_TOOL_SLUGS.has(basePath.slice('/tool/'.length));
  }
  return false;
}

function stripLangPrefix(rawPath: string): { urlLang: LangCode | null; strippedPath: string } {
  const cleaned = (rawPath.split('?')[0].split('#')[0] || '/').toLowerCase();
  const normalized = cleaned === '/' ? '/' : cleaned.replace(/\/+$/, '');

  const enGbMatch = normalized.match(/^\/en-gb(?:\/(.*))?$/);
  if (enGbMatch) {
    const rest = enGbMatch[1] ? `/${enGbMatch[1]}` : '/';
    return { urlLang: isTier1FinancePath(rest) ? 'uk' : 'en', strippedPath: rest };
  }

  const usSubMatch = normalized.match(/^\/us\/(.+)$/);
  if (usSubMatch) {
    return { urlLang: 'en', strippedPath: `/${usSubMatch[1]}` };
  }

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

  const regionalHub = getRegionalHubByPath(normalized);
  if (regionalHub) {
    return {
      type: 'regionalHub',
      hub: regionalHub,
      urlLang: regionalHub.lang,
      basePath: regionalHub.path,
    };
  }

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

  const STUDIO_ROUTE_MAP: Record<string, CategoryId> = {
    '/pdf-studio': 'pdf',
    '/image-studio': 'image',
    '/video-studio': 'video',
    '/gif-studio': 'video',
    '/audio-studio': 'audio',
    '/writing-studio': 'writing',
    '/converter-studio': 'converter',
    '/calculator-studio': 'calculator',
    '/dev-studio': 'dev',
    '/business-studio': 'business',
    '/notion-studio': 'business',
    '/fun-studio': 'fun',
  };
  const studioKey = strippedPath.replace(/\.html$/, '');
  if (studioKey in STUDIO_ROUTE_MAP) {
    const catId = STUDIO_ROUTE_MAP[studioKey];
    return { type: 'studio', studio: catId, urlLang, basePath: CATEGORY_BY_ID[catId].path };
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
    'compress-image': 'image-compressor',
    'resize-image': 'image-resizer',
    'convert-image': 'image-converter',
    'crop-image': 'image-cropper',
    'remove-watermark': 'watermark-remover',
    'qr-generator': 'qr-code-generator',
    'mp3-cutter': 'audio-cutter',
    'audio-converter': 'wav-to-mp3',
    'temperature-converter': 'temperature-converter-global',
    'timezone-converter': 'time-converter',
    'emi-calculator': 'emi-loan-calculator',
    'qr-scanner': 'qr-code-scanner',
    'json-validator': 'json-formatter',
    'json-beautifier': 'json-formatter',
    'base64-encoder': 'base64-encoder-decoder',
    'base64-decoder': 'base64-encoder-decoder',
    'url-encoder-decoder': 'url-encoder',
    'speed-test': 'internet-speed-test',
    'invoice-generator-pro': 'invoice-generator-pro-gst',
    'invoice-generator': 'invoice-generator-pro-gst',
    'resume-builder': 'resume-builder-pro',
    'business-idea-generator': 'business-idea-generator-pro',
    'youtube-video-ideas': 'youtube-video-ideas-pro',
    'study-helper': 'study-helper-pro',
    translator: 'translator-pro',
    'basic-translator': 'translator-pro',
    'age-calculator-pro': 'age-calculator',
    'password-generator-fun': 'password-generator',
    'loan-calculator': 'emi-loan-calculator',
    'discount-calculator': 'discount-calculator-pro',
    'gst-calculator': 'gst-tax-calculator',
    'tip-calculator': 'tip-calculator-global',
    'income-tax-calculator-india': 'income-tax-calculator',
    'rotate-image': 'image-rotator',
    'flip-image': 'image-flipper',
    'sharpen-image': 'image-sharpener',
    'blur-image': 'image-blur',
    'image-blur-tool': 'image-blur',
    'grayscale-image': 'image-grayscale',
    'black-and-white-image': 'image-grayscale',
    'sepia-image': 'image-sepia',
    'brightness-contrast': 'image-brightness-contrast',
    'image-border': 'image-border-frame',
    'add-border-to-image': 'image-border-frame',
    'round-corners-image': 'image-round-corner',
    'rounded-corners-image': 'image-round-corner',
    'watermark-image': 'image-watermark',
    'add-watermark-image': 'image-watermark',
    'image-transparency': 'image-opacity',
    'transparent-image': 'image-opacity',
    'hue-saturation': 'image-hue-saturation',
    'image-hue': 'image-hue-saturation',
    'invert-image': 'image-invert-colors',
    'invert-image-colors': 'image-invert-colors',
    'negative-image': 'image-invert-colors',
    'pixelate-image': 'image-pixelate',
    'vignette-image': 'image-vignette',
    'add-vignette': 'image-vignette',
    'exif-viewer': 'image-exif-viewer',
    'exif-metadata-viewer': 'image-exif-viewer',
    'dpi-changer': 'image-dpi-changer',
    'change-image-dpi': 'image-dpi-changer',
    'aspect-ratio-crop': 'image-aspect-ratio-crop',
    'aspect-ratio-cropper': 'image-aspect-ratio-crop',
    'split-image': 'image-splitter',
    'photo-grid-splitter': 'image-splitter',
    'collage-maker': 'image-collage-maker',
    'photo-collage-maker': 'image-collage-maker',
    'add-text-to-image': 'image-add-text',
    'text-on-image': 'image-add-text',
    'sticker-overlay': 'image-sticker-overlay',
    'add-sticker-to-image': 'image-sticker-overlay',
    'add-emoji-to-image': 'image-sticker-overlay',
    'image-background-color-changer': 'background-changer',
    'change-image-background-color': 'background-changer',
    'image-denoise': 'image-noise-remover',
    'remove-image-noise': 'image-noise-remover',
    'image-grain-remover': 'image-noise-remover',
    'mirror-image': 'image-mirror-advanced',
    'image-mirror': 'image-mirror-advanced',
    'tilt-shift-image': 'image-tilt-shift',
    'miniature-tilt-shift': 'image-tilt-shift',
    'duotone-image': 'image-duotone',
    'two-tone-photo': 'image-duotone',
    'posterize-image': 'image-posterize',
    'solarize-image': 'image-solarize',
    'sabattier-effect': 'image-solarize',
    'emboss-image': 'image-emboss',
    'image-relief': 'image-emboss',
    'edge-detector': 'image-edge-detector',
    'sobel-edge-detector': 'image-edge-detector',
    'image-mosaic-tile': 'image-mosaic',
    'mosaic-image': 'image-mosaic',
    'kaleidoscope-image': 'image-kaleidoscope',
    'glitch-image': 'image-glitch',
    'image-glitch-effect': 'image-glitch',
    'black-and-white-film': 'image-bw-film',
    'image-black-white-film': 'image-bw-film',
    'vintage-photo-filter': 'image-vintage-retro',
    'image-vintage': 'image-vintage-retro',
    'hdr-image-effect': 'image-hdr-effect',
    'image-hdr': 'image-hdr-effect',
    'cartoon-photo-effect': 'image-cartoon-effect',
    'image-cartoon': 'image-cartoon-effect',
    'oil-painting-effect': 'image-oil-painting',
    'pencil-sketch-effect': 'image-pencil-sketch',
    'watercolor-effect': 'image-watercolor',
    'pop-art-effect': 'image-pop-art',
    'neon-glow-effect': 'image-neon-glow',
    'thermal-camera-effect': 'image-heatmap-thermal',
    'image-thermal': 'image-heatmap-thermal',
    'image-heatmap': 'image-heatmap-thermal',
    'youtube-thumbnail-1280x640': 'youtube-thumbnail-maker',
    'instagram-post-1080': 'instagram-post-resizer',
    'instagram-story-1080x1920': 'instagram-story-resizer',
    'fb-cover-maker': 'facebook-cover-maker',
    'whatsapp-profile-dp': 'whatsapp-dp-maker',
    'passport-photo-sheet': 'passport-photo-sheet-maker',
    'online-signature-maker': 'signature-maker',
    'images-to-pdf-a4': 'image-to-pdf',
    'pdf-to-jpg-pages': 'pdf-to-jpg-canvas',
    'convert-jpg-to-png': 'jpg-to-png',
    'pdf-merger': 'pdf-merger-pro',
    'pdf-splitter': 'pdf-splitter-pro',
    'pdf-compressor': 'pdf-compressor-pro',
    'pdf-password-protect': 'pdf-password-protector',
    'pdf-password-remove': 'pdf-password-remover',
    'pdf-page-deleter': 'delete-pages',
    'pdf-page-rotator': 'rotate-pdf',
    'pdf-page-numbers': 'add-page-numbers',
    'edit-pdf-metadata': 'pdf-metadata-editor',
    'pdf-to-text-extractor': 'pdf-to-text',
    'excel-to-pdf': 'xlsx-to-pdf-pro',
    'pdf-signer': 'sign-pdf',
    'fill-pdf-form': 'pdf-form-filler',
    'redact-pdf': 'pdf-redactor',
    'crop-pdf': 'pdf-cropper',
    'pdf-unlocker': 'pdf-unlocker-pro',
    'owner-unlock-pdf': 'pdf-unlocker-pro',
    'emi-calculator-suite': 'emi-calculator-pro',
    'age-calculator-exact-days': 'age-calculator-exact',
    'bmi-calculator-gauge': 'bmi-calculator-pro',
    'percentage-calculator-3mode': 'percentage-calculator-pro',
    'sip-calculator-chart': 'sip-calculator-pro',
    'fd-calculator-quarterly': 'fd-calculator-pro',
    'tax-calculator-india': 'tax-calculator-india-pro',
    'discount-calculator-bulk': 'discount-calculator-suite',
    'unit-converter-calc': 'unit-converter-calculator',
    'compound-interest-calc': 'compound-interest-calculator',
    'simple-interest-calc': 'simple-interest-calculator',
    'gst-calculator-india': 'gst-calculator-india-pro',
    'ctc-to-inhand-calculator': 'salary-calculator-india-pro',
    'retirement-calculator': 'retirement-calculator-pro',
    'home-loan-prepayment-calculator': 'home-loan-calculator-pro',
    'car-loan-calculator': 'car-loan-calculator-pro',
    'pregnancy-timeline-calculator': 'pregnancy-due-date-calculator-pro',
    'tdee-calorie-calculator': 'calorie-tdee-calculator-pro',
    'working-days-calculator': 'date-difference-calculator',
    'case-converter-pro': 'text-case-transformer',
    'text-to-slug': 'url-slug-generator',
    'slug-generator': 'url-slug-generator',
    'password-generator-pro': 'secure-password-maker',
    'random-name-generator': 'random-name-generator-pro',
    'similarity-checker': 'text-similarity-checker',
    'essay-rewriter': 'essay-rewriter-paraphraser',
    'ai-detector-basic': 'ai-pattern-heuristic-checker',
    'readability-grade': 'readability-grade-checker',
    'hashtag-studio': 'hashtag-generator-studio',
    'meta-description-maker': 'seo-meta-description-maker',
    'resume-bullets': 'resume-bullet-generator',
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
  addLink('en-US', defaultUrl);
  addLink(
    'en-GB',
    `${SITE_ORIGIN}${buildLocalizedPath(basePath, isTier1FinancePath(basePath) ? 'uk' : 'en')}`,
  );
  for (const item of LANGUAGES) {
    addLink(item.code, `${SITE_ORIGIN}${buildLocalizedPath(basePath, item.code)}`);
  }
  for (const [regionalCode, targetLang] of Object.entries(REGIONAL_HREFLANG_MAP)) {
    addLink(regionalCode, `${SITE_ORIGIN}${buildLocalizedPath(basePath, targetLang)}`);
  }
}

function syncRegionalHubHreflangTags() {
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((node) => node.remove());

  const addLink = (hreflang: string, href: string) => {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', hreflang);
    link.setAttribute('href', href);
    document.head.appendChild(link);
  };

  addLink('x-default', `${SITE_ORIGIN}/`);
  for (const hub of REGIONAL_HUBS) {
    const hubUrl = `${SITE_ORIGIN}${hub.path}`;
    for (const code of hub.hreflangs) {
      addLink(code, hubUrl);
    }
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

  // Sync URL language prefix ONCE using ref to prevent any infinite loops
  const hasSyncedLangRef = useRef(false);
  useEffect(() => {
    if (hasSyncedLangRef.current) return;
    if (route.urlLang && route.urlLang !== lang) {
      setLang(route.urlLang);
      hasSyncedLangRef.current = true;
    } else if (route.type === 'country' && route.isStandaloneRoot) {
      const countryLang = TOP_COUNTRY_BY_CODE[route.countryCode]?.lang;
      if (countryLang && countryLang !== lang) {
        setLang(countryLang);
        hasSyncedLangRef.current = true;
      }
    }
  }, [route.type, route.urlLang, route.type === 'country' ? route.countryCode : '']);

  // Dynamically load ONLY the user's current language chunk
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

  // Resolve blog article route metadata dynamically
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



  // Auto-detect visitor country across 249 countries by IP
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
    const htmlLang = lang === 'uk' && isTier1FinancePath(route.basePath) ? 'en-GB' : lang;
    document.documentElement.lang = htmlLang;
    document.documentElement.dir = isRtlLang(lang) ? 'rtl' : 'ltr';
  }, [lang, route.basePath]);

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
      if (route.type === 'regionalHub') {
        const nextHub = getRegionalHubByLang(nextLang);
        navigate(nextHub ? nextHub.path : buildLocalizedPath('/', nextLang));
        return;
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

  useEffect(() => {
    const isNotFound =
      (route.type === 'tool' && activeTool === null) ||
      (route.type === 'blogArticle' && activeBlogArticle === null);

    if (isNotFound) {
      const notFoundTitle = '404 Page Not Found | freetoolsnosignup.com';
      const notFoundDesc =
        'This page has moved or no longer exists. Browse 475+ free browser-based PDF, Writing, SEO, GIF, Video, Image, and Business tools on freetoolsnosignup.com.';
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

    const isThinCountryRoute = route.type === 'country' && !route.isStandaloneRoot;
    const hasLeakedKeywordQuery =
      typeof window !== 'undefined' &&
      /\bkeyword-(?!research\b|density\b|planner\b|generator\b|finder\b|tracker\b|checker\b|tool\b)[a-z0-9]{8}\b(?!-)/i.test(
        window.location.search || '',
      );

    setMetaTag(
      'meta[name="robots"]',
      'name',
      'robots',
      isThinCountryRoute || hasLeakedKeywordQuery ? 'noindex, follow' : 'index, follow',
    );

    const currentBasePath = route.basePath;

    const canonicalPath =
      route.type === 'regionalHub'
        ? route.hub.path
        : route.type === 'country'
        ? `/${route.countryCode}/`
        : buildLocalizedPath(currentBasePath, lang);
    const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;

    let title = t.seoHomeTitle;
    let description = t.seoHomeDesc;
    let appName = 'freetoolsnosignup.com — 475+ Free Browser Tools (No Signup)';
    let ogType = 'website';

    if (route.type === 'regionalHub') {
      title = route.hub.seoTitle;
      description = route.hub.metaDescription;
      appName = route.hub.h1;
    } else if (route.type === 'home' && homeCountryHighlight) {
      title = homeCountryHighlight.seoTitle;
      description = homeCountryHighlight.seoDescription;
      appName = `freetoolsnosignup.com — ${homeCountryHighlight.countryName}`;
    } else if (route.type === 'country' && activeCountry) {
      title = activeCountry.seoTitle;
      description = activeCountry.seoDescription;
      appName = `freetoolsnosignup.com — ${activeCountry.countryName}`;
    } else if (route.type === 'studio') {
      const catInfo = CATEGORY_BY_ID[route.studio];
      if (route.studio === 'calculator' || route.studio === 'business') {
        const hubCopy = getTier1StudioHubCopy(route.studio, lang);
        title = hubCopy.seoTitle;
        description = hubCopy.metaDescription;
        appName = hubCopy.h1;
      } else {
        title = `${catInfo.title} — ${t.freeBadge} | freetoolsnosignup.com`;
        description = `${catInfo.subtitle}. Free browser-based tools with zero signup on freetoolsnosignup.com.`;
        appName = `${catInfo.title} — freetoolsnosignup.com`;
      }
    } else if (route.type === 'tool' && resolvedToolState?.tool) {
      title = resolvedToolState.seoTitle;
      description = resolvedToolState.seoDescription;
      appName = `${resolvedToolState.displayName} — freetoolsnosignup.com`;
    } else if (route.type === 'blogIndex') {
      title = `${t.navBlog} — Free Online Tool Guides & How-To Tutorials (No Signup)`;
      description =
        'Read step-by-step free guides for compressing PDFs, checking SEO scores, converting MP4 to MP3, compressing GIFs, and signing PDFs online without signup.';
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
        about: 'Learn about freetoolsnosignup.com — 475+ fast, private, browser-based tools with zero signup required.',
        contact: 'Contact freetoolsnosignup.com for support, feedback, bug reports, or business inquiries.',
        privacy: 'Read the freetoolsnosignup.com Privacy Policy. All tools process files locally in your browser.',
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
    if (route.type === 'info' || isThinCountryRoute) {
      document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((node) => node.remove());
    } else if (route.type === 'regionalHub') {
      syncRegionalHubHreflangTags();
    } else if (route.type === 'country') {
      syncHreflangTags('/');
    } else {
      syncHreflangTags(currentBasePath);
    }

    const websiteSchema = {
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
    };

    // On tool, regionalHub, and Tier-1 finance/business studio routes, those pages render rich CollectionPage / SoftwareApplication / FAQPage JSON-LD
    const hasCustomRichSchema =
      route.type === 'tool' ||
      route.type === 'regionalHub' ||
      (route.type === 'studio' && (route.studio === 'calculator' || route.studio === 'business'));
    if (hasCustomRichSchema) {
      syncJsonLdSchema([websiteSchema]);
    } else {
      syncJsonLdSchema([
        websiteSchema,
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
    }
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
    (studio: StudioId | CategoryId) => {
      const pathMap: Record<StudioId | CategoryId, string> = {
        pdf: '/pdf-studio',
        image: '/image-studio',
        video: '/video-studio',
        gif: '/video-studio',
        audio: '/audio-studio',
        writing: '/writing-studio',
        converter: '/converter-studio',
        calculator: '/calculator-studio',
        dev: '/dev-studio',
        business: '/business-studio',
        notion: '/business-studio',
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

      {route.type === 'regionalHub' && (
        <Suspense fallback={null}>
          <RegionalHubPage
            hub={route.hub}
            lang={lang}
            t={t}
            onNavigate={navigate}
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

      {route.type === 'tool' && activeTool === undefined && null}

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

      {route.type === 'blogArticle' && activeBlogArticle === undefined && null}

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
