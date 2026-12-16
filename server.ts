import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { checkRateLimit, validateSubmission, sendContactEmail } from './src/server/emailService';
import { ALL_LANG_CODES, buildLocalizedPath, getUiStrings, isRtlLang, loadUiStrings, type LangCode } from './src/studio/i18n';
import { COUNTRY_MAP, getCountryDefaultLocale, getCountryName } from './src/studio/geoCountries';
import { STUDIO_TOOLS, AUXILIARY_TOOLS, getToolBySlug } from './src/studio/toolsCatalog';
import { getToolSeoMeta } from './src/studio/toolSeoMeta';
import { getTranslatedToolName, preloadAllToolNames } from './src/studio/toolNames';
import { getToolSeoContent } from './src/studio/toolSeo';
import { BLOG_ARTICLES, getBlogArticleBySlug, getBlogSeoMeta } from './src/studio/blog/blogIndex';
import { TOP_COUNTRY_BY_CODE, STANDALONE_COUNTRY_ROOTS } from './src/studio/topCountries';
import { REGIONAL_HUBS, REGIONAL_HREFLANG_MAP, getRegionalHubByPath } from './src/studio/regionalHubs';
import { getTier1StudioHubCopy, TIER1_FINANCE_TOOL_SLUGS } from './src/studio/tier1FinanceSeo';

dotenv.config();

async function startServer() {
  await Promise.all([
    preloadAllToolNames(),
    Promise.all(ALL_LANG_CODES.map((l) => loadUiStrings(l))),
  ]);

  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  const VALID_LANG_SET = new Set<string>(ALL_LANG_CODES);
  const NON_DEFAULT_LANG_SET = new Set<string>(ALL_LANG_CODES.filter((c) => c !== 'en'));
  const VALID_TOOL_SLUGS = new Set<string>([
    ...STUDIO_TOOLS.map((item) => item.slug),
    ...AUXILIARY_TOOLS.map((item) => item.slug),
  ]);
  const VALID_BLOG_SLUGS = new Set<string>(BLOG_ARTICLES.map((item) => item.slug));
  const TOOL_SLUG_ALIASES: Record<string, string> = {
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
    'timezone-converter': 'time-converter',
    'emi-calculator': 'emi-loan-calculator',
    'json-validator': 'json-formatter',
    'json-beautifier': 'json-formatter',
    'base64-encoder': 'base64-encoder-decoder',
    'base64-decoder': 'base64-encoder-decoder',
    'speed-test': 'internet-speed-test',
    'invoice-generator-pro': 'invoice-generator-pro-gst',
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
  const LEGACY_GONE_PATHS = new Set([
    '/notion-builder',
    '/calculators',
    '/job-ats',
    '/pdf-tools',
    '/image-tools',
    '/ai-study',
    '/dev-tools',
    '/notion-template-builder',
    '/backlinks',
    '/partners',
    '/launch',
    '/chrome-extension',
  ]);
  const LANG_PREFIX_RE = new RegExp(`^\\/(${ALL_LANG_CODES.join('|')})(?:\\/(.*))?$`);

  const escapeHtml = (str: string): string =>
    str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const sendGoneOrNotFound = (res: express.Response, status: 404 | 410, reqPath: string) => {
    const label = status === 410 ? '410 Gone' : '404 Not Found';
    const heading =
      status === 410 ? 'This legacy page has been permanently removed' : 'Page not found';
    res
      .status(status)
      .setHeader('Content-Type', 'text/html; charset=utf-8')
      .setHeader('X-Robots-Tag', 'noindex, nofollow')
      .setHeader('Cache-Control', 'public, max-age=3600, must-revalidate')
      .send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>${label} — freetoolsnosignup.com</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #FAF8F3; color: #0A1633; margin: 0; padding: 48px 20px; text-align: center; }
    .card { max-width: 600px; margin: 0 auto; background: #fff; border: 1px solid rgba(10,22,51,0.12); border-radius: 16px; padding: 40px 28px; }
    .badge { color: #C9A227; font-weight: 700; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; }
    h1 { font-size: 28px; margin: 10px 0 14px; }
    p { font-size: 15px; line-height: 1.6; color: rgba(10,22,51,0.75); }
    .btn { display: inline-block; margin-top: 20px; padding: 12px 22px; background: #0A1633; color: #fff; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 14px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">${label}</div>
    <h1>${heading}</h1>
    <p>The URL <code>${escapeHtml(reqPath)}</code> is not an active page on freetoolsnosignup.com. Explore 511 free browser-based tools on our homepage.</p>
    <a class="btn" href="https://www.freetoolsnosignup.com/">Go to freetoolsnosignup.com</a>
  </div>
</body>
</html>`);
  };

  const LEAKED_KEYWORD_PATH_RE =
    /(?:^|\/|=)keyword-(?!research\b|density\b|planner\b|generator\b|finder\b|tracker\b|checker\b|tool\b)[a-z0-9]{8}(?:$|\/|\.html|&)/i;
  const VALID_STUDIO_PATHS = new Set([
    '/pdf-studio',
    '/image-studio',
    '/video-studio',
    '/gif-studio',
    '/audio-studio',
    '/writing-studio',
    '/converter-studio',
    '/calculator-studio',
    '/dev-studio',
    '/business-studio',
    '/notion-studio',
    '/fun-studio',
  ]);

  type EvaluatedSpaRoute =
    | {
        status: 200;
        lang: LangCode;
        canonicalPath: string;
        hreflangBasePath: string | null;
        robots?: string;
        title?: string;
        description?: string;
        isRegionalHub?: boolean;
        toolSchemaPayload?: object[];
        articleSchemaPayload?: object[];
      }
    | { status: 301; location: string }
    | { status: 404 | 410 };

  const isTier1FinanceRoute = (p: string): boolean => {
    if (p === '/calculator-studio' || p === '/business-studio') return true;
    if (p.startsWith('/tool/')) {
      return TIER1_FINANCE_TOOL_SLUGS.has(p.slice('/tool/'.length));
    }
    return false;
  };

  const evaluateSpaRoute = (rawPathname: string, depth = 0): EvaluatedSpaRoute => {
    const preClean = (rawPathname.split('?')[0].split('#')[0] || '/').toLowerCase();
    const rawClean = preClean.replace(/\/{2,}/g, '/');

    const resolveFinalRedirect = (candidate: string): EvaluatedSpaRoute => {
      if (depth < 4) {
        const inner = evaluateSpaRoute(candidate, depth + 1);
        if (inner.status === 301) return inner;
        if (inner.status === 200) return { status: 301, location: inner.canonicalPath };
      }
      return { status: 301, location: candidate };
    };

    if (preClean !== rawClean) {
      return resolveFinalRedirect(rawClean);
    }

    // Immediately return 410 Gone for leaked spam keyword-xxxxxxxx paths (never matches valid tool slugs)
    if (LEAKED_KEYWORD_PATH_RE.test(rawClean)) {
      return { status: 410 };
    }

    // Single-hop /vn -> /vi normalization
    if (/^\/vn(\/|$)/.test(rawClean)) {
      const rest = rawClean.slice(3).replace(/^\/+|\/+$/g, '');
      return resolveFinalRedirect(rest ? `/vi/${rest}` : '/vi/');
    }

    // Single-hop /en -> / normalization
    if (rawClean === '/en' || rawClean === '/en/') {
      return { status: 301, location: '/' };
    }
    if (rawClean.startsWith('/en/')) {
      const rest = rawClean.slice(3).replace(/^\/+|\/+$/g, '');
      return resolveFinalRedirect(rest ? `/${rest}` : '/');
    }

    // /en-gb -> /uk or /
    const enGbMatch = rawClean.match(/^\/en-gb(?:\/(.*))?$/);
    if (enGbMatch) {
      const cleanBody = (enGbMatch[1] || '').replace(/^\/+|\/+$/g, '');
      const cleanRest = cleanBody ? `/${cleanBody}` : '/';
      return resolveFinalRedirect(
        isTier1FinanceRoute(cleanRest) ? `/uk${cleanRest === '/' ? '/' : cleanRest}` : cleanRest,
      );
    }

    // /us/* -> /*
    const usSubMatch = rawClean.match(/^\/us\/(.+)$/);
    if (usSubMatch) {
      const cleanRest = usSubMatch[1].replace(/^\/+|\/+$/g, '');
      return resolveFinalRedirect(cleanRest ? `/${cleanRest}` : '/');
    }

    // Add trailing slash on 2-letter language or country roots (/fr -> /fr/, /us -> /us/)
    const rootNoSlashMatch = rawClean.match(/^\/([a-z]{2})$/);
    if (
      rootNoSlashMatch &&
      (NON_DEFAULT_LANG_SET.has(rootNoSlashMatch[1]) ||
        STANDALONE_COUNTRY_ROOTS.has(rootNoSlashMatch[1]))
    ) {
      return { status: 301, location: `/${rootNoSlashMatch[1]}/` };
    }

    // Strip trailing slash from ANY non-root, non-2-letter-root path in one hop
    const isTwoLetterRootWithSlash = /^\/[a-z]{2}\/$/.test(rawClean);
    if (rawClean !== '/' && !isTwoLetterRootWithSlash && rawClean.endsWith('/')) {
      const strippedSlash = rawClean.replace(/\/+$/, '');
      return resolveFinalRedirect(strippedSlash);
    }

    const normalized = rawClean === '/' ? '/' : rawClean.replace(/\/+$/, '');

    const regionalHub = getRegionalHubByPath(normalized);
    if (regionalHub) {
      return {
        status: 200,
        lang: regionalHub.lang,
        canonicalPath: regionalHub.path,
        hreflangBasePath: null,
        title: regionalHub.seoTitle,
        description: regionalHub.metaDescription,
        isRegionalHub: true,
      };
    }

    const bareTop = normalized.replace(/^\//, '');
    if (STANDALONE_COUNTRY_ROOTS.has(bareTop) && TOP_COUNTRY_BY_CODE[bareTop]) {
      const cConfig = TOP_COUNTRY_BY_CODE[bareTop];
      return {
        status: 200,
        lang: cConfig.lang,
        canonicalPath: `/${bareTop}/`,
        hreflangBasePath: '/',
        title: cConfig.seoTitle,
        description: cConfig.seoDescription,
      };
    }

    let urlLang: LangCode | null = null;
    let strippedPath = normalized || '/';
    const langMatch = normalized.match(LANG_PREFIX_RE);
    if (langMatch && VALID_LANG_SET.has(langMatch[1])) {
      urlLang = langMatch[1] as LangCode;
      strippedPath = langMatch[2] ? `/${langMatch[2]}` : '/';
    }
    const activeLang: LangCode = urlLang || 'en';
    const langPrefix = urlLang && urlLang !== 'en' ? `/${urlLang}` : '';
    const toCanonical = (base: string) =>
      base === '/' ? (langPrefix ? `${langPrefix}/` : '/') : `${langPrefix}${base}`;
    const uiPack = getUiStrings(activeLang);

    if (strippedPath === '/' || strippedPath === '/index.html') {
      if (strippedPath === '/index.html') {
        return { status: 301, location: toCanonical('/') };
      }
      return {
        status: 200,
        lang: activeLang,
        canonicalPath: toCanonical('/'),
        hreflangBasePath: '/',
        title: uiPack.seoHomeTitle,
        description: uiPack.seoHomeDesc,
      };
    }

    const studioClean = strippedPath.replace(/\.html$/, '');
    if (VALID_STUDIO_PATHS.has(studioClean)) {
      if (strippedPath.endsWith('.html')) {
        return { status: 301, location: toCanonical(studioClean) };
      }
      if (studioClean === '/calculator-studio' || studioClean === '/business-studio') {
        const hubCopy = getTier1StudioHubCopy(
          studioClean === '/calculator-studio' ? 'calculator' : 'business',
          activeLang,
        );
        return {
          status: 200,
          lang: activeLang,
          canonicalPath: toCanonical(studioClean),
          hreflangBasePath: studioClean,
          title: hubCopy.seoTitle,
          description: hubCopy.metaDescription,
        };
      }
      return {
        status: 200,
        lang: activeLang,
        canonicalPath: toCanonical(studioClean),
        hreflangBasePath: studioClean,
      };
    }
    if (strippedPath === '/blog' || strippedPath === '/blog.html') {
      if (strippedPath === '/blog.html') {
        return { status: 301, location: toCanonical('/blog') };
      }
      return {
        status: 200,
        lang: activeLang,
        canonicalPath: toCanonical('/blog'),
        hreflangBasePath: '/blog',
        title: `${uiPack.navBlog} — freetoolsnosignup.com`,
        description: uiPack.seoHomeDesc,
      };
    }
    if (strippedPath === '/about' || strippedPath === '/about.html') {
      if (strippedPath.endsWith('.html')) return { status: 301, location: toCanonical('/about') };
      return {
        status: 200,
        lang: activeLang,
        canonicalPath: toCanonical('/about'),
        hreflangBasePath: '/about',
        title: `${uiPack.footerAbout} | freetoolsnosignup.com`,
      };
    }
    if (strippedPath === '/contact' || strippedPath === '/contact.html') {
      if (strippedPath.endsWith('.html')) return { status: 301, location: toCanonical('/contact') };
      return {
        status: 200,
        lang: activeLang,
        canonicalPath: toCanonical('/contact'),
        hreflangBasePath: '/contact',
        title: `${uiPack.footerContact} | freetoolsnosignup.com`,
      };
    }
    if (strippedPath === '/privacy' || strippedPath === '/privacy.html' || strippedPath === '/privacy-policy') {
      if (strippedPath !== '/privacy') return { status: 301, location: toCanonical('/privacy') };
      return {
        status: 200,
        lang: activeLang,
        canonicalPath: toCanonical('/privacy'),
        hreflangBasePath: '/privacy',
        title: `${uiPack.footerPrivacy} | freetoolsnosignup.com`,
      };
    }
    if (strippedPath === '/terms' || strippedPath === '/terms.html' || strippedPath === '/terms-of-service') {
      if (strippedPath !== '/terms') return { status: 301, location: toCanonical('/terms') };
      return {
        status: 200,
        lang: activeLang,
        canonicalPath: toCanonical('/terms'),
        hreflangBasePath: '/terms',
        title: `${uiPack.footerTerms} | freetoolsnosignup.com`,
      };
    }

    // Thin /country/[code] & /[lang]/country/[code] routes -> noindex, follow + canonical to /[code]/
    const countryMatch = strippedPath.match(/^\/country\/([a-z]{2})$/);
    if (countryMatch && TOP_COUNTRY_BY_CODE[countryMatch[1]]) {
      return {
        status: 200,
        lang: activeLang,
        canonicalPath: `/${countryMatch[1]}/`,
        hreflangBasePath: null,
        robots: 'noindex, follow',
      };
    }

    const blogMatch = strippedPath.match(/^\/blog\/([a-z0-9-]+)(?:\.html)?$/);
    if (blogMatch) {
      if (strippedPath.endsWith('.html') && VALID_BLOG_SLUGS.has(blogMatch[1])) {
        return { status: 301, location: toCanonical(`/blog/${blogMatch[1]}`) };
      }
      if (!VALID_BLOG_SLUGS.has(blogMatch[1])) return { status: 404 };
      const article = getBlogArticleBySlug(blogMatch[1]);
      const meta = article ? getBlogSeoMeta(article, activeLang) : undefined;
      const canonicalPath = toCanonical(`/blog/${blogMatch[1]}`);
      const canonicalFull = `https://www.freetoolsnosignup.com${canonicalPath}`;
      const articleSchemaPayload = article && meta
        ? [
            {
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: activeLang === 'en' ? article.title : meta.h1,
              description: meta.description,
              image: `https://www.freetoolsnosignup.com${article.coverImage}`,
              dateModified: article.updatedDate,
              datePublished: article.publishedAt || article.updatedDate,
              inLanguage: activeLang,
              mainEntityOfPage: canonicalFull,
              publisher: {
                '@type': 'Organization',
                name: 'freetoolsnosignup.com',
                url: 'https://www.freetoolsnosignup.com/',
              },
            },
          ]
        : undefined;
      return {
        status: 200,
        lang: activeLang,
        canonicalPath,
        hreflangBasePath: `/blog/${blogMatch[1]}`,
        title: meta?.title,
        description: meta?.description,
        articleSchemaPayload,
      };
    }

    const legacyToolMatch = strippedPath.match(/^\/(?:tools|t)\/([a-z0-9-]+)(?:\.html)?$/);
    if (legacyToolMatch) {
      const resolved = TOOL_SLUG_ALIASES[legacyToolMatch[1]] || legacyToolMatch[1];
      if (VALID_TOOL_SLUGS.has(resolved)) {
        return { status: 301, location: `${langPrefix}/tool/${resolved}` };
      }
      return { status: 410 };
    }

    const toolMatch = strippedPath.match(/^\/tool\/([a-z0-9-]+)(?:\.html)?$/);
    if (toolMatch) {
      const resolved = TOOL_SLUG_ALIASES[toolMatch[1]] || toolMatch[1];
      if ((resolved !== toolMatch[1] || strippedPath.endsWith('.html')) && VALID_TOOL_SLUGS.has(resolved)) {
        return { status: 301, location: `${langPrefix}/tool/${resolved}` };
      }
      if (!VALID_TOOL_SLUGS.has(resolved)) return { status: 410 };
      const toolObj = getToolBySlug(resolved);
      const toolMeta = toolObj ? getToolSeoMeta(toolObj, activeLang) : undefined;
      const toolSeo = toolObj ? getToolSeoContent(toolObj, activeLang) : undefined;
      const localToolName = toolObj ? getTranslatedToolName(toolObj, activeLang) : '';
      const canonicalPath = toCanonical(`/tool/${resolved}`);
      const canonicalFull = `https://www.freetoolsnosignup.com${canonicalPath}`;
      const toolSchemaPayload =
        toolObj && toolMeta && toolSeo
          ? [
              {
                '@context': 'https://schema.org',
                '@type': 'SoftwareApplication',
                name: toolMeta.h1,
                alternateName: localToolName,
                applicationCategory: 'UtilitiesApplication',
                operatingSystem: 'Any',
                url: canonicalFull,
                inLanguage: activeLang,
                isAccessibleForFree: true,
                description: toolMeta.description,
                offers: {
                  '@type': 'Offer',
                  price: '0',
                  priceCurrency: 'USD',
                },
                publisher: {
                  '@type': 'Organization',
                  name: 'freetoolsnosignup.com',
                  url: 'https://www.freetoolsnosignup.com/',
                },
              },
              {
                '@context': 'https://schema.org',
                '@type': 'HowTo',
                name: toolSeo.howToHeading,
                description: toolMeta.description,
                step: toolSeo.howToSteps.map((s) => ({
                  '@type': 'HowToStep',
                  position: s.stepNumber,
                  name: s.title,
                  text: s.description,
                  url: `${canonicalFull}#step-${s.stepNumber}`,
                })),
              },
              {
                '@context': 'https://schema.org',
                '@type': 'FAQPage',
                mainEntity: toolSeo.faqs.slice(0, toolSeo.isTier1Flagship ? 5 : 4).map((faq) => ({
                  '@type': 'Question',
                  name: faq.question,
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: faq.answer,
                  },
                })),
              },
            ]
          : undefined;
      return {
        status: 200,
        lang: activeLang,
        canonicalPath,
        hreflangBasePath: `/tool/${resolved}`,
        title: toolMeta?.title,
        description: toolMeta?.description,
        toolSchemaPayload,
      };
    }

    if (LEGACY_GONE_PATHS.has(strippedPath)) {
      return { status: 410 };
    }

    const bareSlug = strippedPath.replace(/^\//, '').replace(/\.html$/, '');
    const resolvedBare = TOOL_SLUG_ALIASES[bareSlug] || bareSlug;
    if (VALID_TOOL_SLUGS.has(resolvedBare)) {
      return { status: 301, location: `${langPrefix}/tool/${resolvedBare}` };
    }

    return { status: 404 };
  };

  const STATIC_FILE_EXT_RE = /\.(?:js|mjs|css|png|jpg|jpeg|webp|svg|ico|woff2?|wasm|json|txt|xml|map)$/i;

  // Single-hop canonical host + path 301 redirect middleware (zero redirect chains or loops)
  app.use((req, res, next) => {
    const rawHost = (req.headers['x-forwarded-host'] || req.headers.host || '')
      .toString()
      .split(':')[0]
      .toLowerCase();
    const isApexHost = rawHost === 'freetoolsnosignup.com';
    const isProdCanonicalHost = isApexHost || rawHost === 'www.freetoolsnosignup.com';
    const queryIdx = req.originalUrl.indexOf('?');
    const qs = queryIdx >= 0 ? req.originalUrl.slice(queryIdx) : '';

    if (req.method === 'GET' || req.method === 'HEAD') {
      const p = req.path;
      const isStaticOrApi =
        p.startsWith('/api/') ||
        p.startsWith('/assets/') ||
        p.startsWith('/@') ||
        p.startsWith('/src/') ||
        p.startsWith('/node_modules/') ||
        p.startsWith('/blog-images/') ||
        STATIC_FILE_EXT_RE.test(p);

      if (!isStaticOrApi) {
        const evaluated = evaluateSpaRoute(p);
        if (evaluated.status === 301) {
          const target = isProdCanonicalHost
            ? `https://www.freetoolsnosignup.com${evaluated.location}${qs}`
            : `${evaluated.location}${qs}`;
          return res.redirect(301, target);
        }
        if (isApexHost) {
          const destPath = evaluated.status === 200 ? evaluated.canonicalPath : p;
          return res.redirect(301, `https://www.freetoolsnosignup.com${destPath}${qs}`);
        }
      } else if (isApexHost) {
        return res.redirect(301, `https://www.freetoolsnosignup.com${req.originalUrl}`);
      }
    } else if (isApexHost) {
      return res.redirect(301, `https://www.freetoolsnosignup.com${req.originalUrl}`);
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    const host = req.headers.host || '';
    if (process.env.NODE_ENV === 'production' && !host.includes('run.app')) {
      res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    }
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (req.path.startsWith('/api/')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }
    next();
  });

  const getClientIp = (req: express.Request): string => {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string') {
      return forwarded.split(',')[0].trim();
    }
    return req.socket?.remoteAddress || '127.0.0.1';
  };

  // All 40 supported global languages mapped from 249 IP country codes
  const SUPPORTED_LOCALES: string[] = ALL_LANG_CODES;

  // IP Country -> Language auto-detection endpoint
  app.get('/api/geo', (req, res) => {
    const cookieHeader = req.headers.cookie || '';
    const cookieMatch = cookieHeader.match(/FTNS_LOCALE=([a-zA-Z-]+)/);
    const cookieLocale = cookieMatch ? cookieMatch[1].split('-')[0].toLowerCase() : null;

    const country = (
      (req.headers['x-vercel-ip-country'] as string) ||
      (req.headers['cf-ipcountry'] as string) ||
      (req.headers['x-country-code'] as string) ||
      (req.headers['x-appengine-country'] as string) ||
      (req.headers['x-client-geo-country'] as string) ||
      ''
    ).trim().toUpperCase();

    const countryName = getCountryName(country);
    let detectedLocale: string = 'en';

    if (cookieLocale && SUPPORTED_LOCALES.includes(cookieLocale)) {
      detectedLocale = cookieLocale;
    } else if (country && COUNTRY_MAP[country]) {
      detectedLocale = getCountryDefaultLocale(country);
    } else {
      const acceptLang = (req.headers['accept-language'] as string) || '';
      const preferred = acceptLang.split(',')[0]?.split('-')[0]?.toLowerCase();
      if (preferred && SUPPORTED_LOCALES.includes(preferred)) {
        detectedLocale = preferred;
      }
    }

    if (!cookieLocale && detectedLocale !== 'en') {
      res.setHeader('Set-Cookie', `FTNS_LOCALE=${detectedLocale}; Path=/; Max-Age=31536000; SameSite=Lax`);
    }

    res.json({
      country: country || null,
      countryName: countryName || null,
      locale: detectedLocale as LangCode,
      cookieLocale: cookieLocale || null,
      ip: getClientIp(req),
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'freetoolsnosignup.com',
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/tts-mp3', async (req, res) => {
    try {
      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const rawLang = typeof req.body?.lang === 'string' ? req.body.lang.trim() : 'en';
      if (!rawText) {
        return res.status(400).json({ error: 'Text is required.' });
      }
      const safeText = rawText.slice(0, 1200);
      const safeLang = /^[a-zA-Z]{2,3}(?:-[a-zA-Z]{2,4})?$/.test(rawLang) ? rawLang : 'en';

      // Split text cleanly into <= 180 character chunks for TTS streaming
      const chunks: string[] = [];
      let remaining = safeText;
      while (remaining.length > 0 && chunks.length < 8) {
        if (remaining.length <= 180) {
          chunks.push(remaining);
          break;
        }
        let splitAt = remaining.lastIndexOf(' ', 180);
        if (splitAt < 40) splitAt = 180;
        chunks.push(remaining.slice(0, splitAt).trim());
        remaining = remaining.slice(splitAt).trim();
      }

      const buffers: Buffer[] = [];
      for (const chunk of chunks) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        try {
          const upstreamUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(safeLang)}&q=${encodeURIComponent(chunk)}`;
          const upstream = await fetch(upstreamUrl, {
            signal: controller.signal,
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            },
          });
          if (!upstream.ok) {
            throw new Error(`Upstream TTS status ${upstream.status}`);
          }
          const arr = new Uint8Array(await upstream.arrayBuffer());
          if (arr.byteLength < 256) {
            throw new Error('Upstream TTS returned empty audio');
          }
          buffers.push(Buffer.from(arr));
        } finally {
          clearTimeout(timer);
        }
      }

      const merged = Buffer.concat(buffers);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', String(merged.byteLength));
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).send(merged);
    } catch {
      return res.status(502).json({ error: 'Upstream TTS unavailable; use client fallback.' });
    }
  });

  const exchangeRateCache = new Map<string, { payload: Record<string, unknown>; expiresAt: number }>();

  app.get('/api/exchange-rates', async (req, res) => {
    try {
      const rawBase = typeof req.query.base === 'string' ? req.query.base.trim().toUpperCase() : 'USD';
      const base = /^[A-Z]{3}$/.test(rawBase) ? rawBase : 'USD';

      const cached = exchangeRateCache.get(base);
      if (cached && cached.expiresAt > Date.now()) {
        res.setHeader('Cache-Control', 'public, max-age=600');
        return res.status(200).json(cached.payload);
      }

      const endpoints = [
        `https://open.er-api.com/v6/latest/${encodeURIComponent(base)}`,
        `https://api.exchangerate-api.com/v4/latest/${encodeURIComponent(base)}`,
      ];

      let lastErr: unknown = null;
      for (const url of endpoints) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        try {
          const upstream = await fetch(url, { signal: controller.signal });
          if (!upstream.ok) throw new Error(`HTTP ${upstream.status}`);
          const data = (await upstream.json()) as {
            base_code?: string;
            base?: string;
            rates?: Record<string, number>;
            time_last_update_utc?: string;
            date?: string;
          };
          if (data && data.rates && Object.keys(data.rates).length > 10) {
            const payload = {
              base: data.base_code || data.base || base,
              rates: data.rates,
              updatedUtc: data.time_last_update_utc || data.date || new Date().toUTCString(),
              provider: 'ExchangeRate-API (Live)',
            };
            exchangeRateCache.set(base, { payload, expiresAt: Date.now() + 10 * 60 * 1000 });
            res.setHeader('Cache-Control', 'public, max-age=600');
            return res.status(200).json(payload);
          }
        } catch (err) {
          lastErr = err;
        } finally {
          clearTimeout(timer);
        }
      }

      console.error('Exchange rate upstream error:', lastErr);
      return res.status(502).json({ error: 'Live exchange rate service is temporarily unreachable.' });
    } catch {
      return res.status(502).json({ error: 'Unable to fetch exchange rates right now.' });
    }
  });

  // Real IP Lookup proxy (avoids browser CORS/adblock issues; strictly validates IP format)
  const IPV4_RE = /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)$/;
  const IPV6_RE = /^[0-9a-fA-F:]{2,45}$/;
  app.get('/api/ip-lookup', async (req, res) => {
    try {
      const requestedIp = typeof req.query.ip === 'string' ? req.query.ip.trim() : '';
      let targetIp = '';
      if (requestedIp) {
        if (!IPV4_RE.test(requestedIp) && (!requestedIp.includes(':') || !IPV6_RE.test(requestedIp))) {
          return res.status(400).json({ error: 'Invalid IPv4 or IPv6 address format.' });
        }
        targetIp = requestedIp;
      } else {
        const clientIp = getClientIp(req);
        const isLocal =
          !clientIp ||
          clientIp === '127.0.0.1' ||
          clientIp === '::1' ||
          clientIp.startsWith('::ffff:127.') ||
          clientIp.startsWith('10.') ||
          clientIp.startsWith('192.168.');
        targetIp = isLocal ? '' : clientIp.replace(/^::ffff:/, '');
      }

      const providers = [
        async () => {
          const url = targetIp ? `https://ipwho.is/${encodeURIComponent(targetIp)}` : 'https://ipwho.is/';
          const ctrl = new AbortController();
          const t = setTimeout(() => ctrl.abort(), 5000);
          try {
            const r = await fetch(url, { signal: ctrl.signal });
            if (!r.ok) throw new Error(`ipwho ${r.status}`);
            const d = (await r.json()) as Record<string, any>;
            if (d.success === false || !d.ip) throw new Error('ipwho failed');
            return {
              ip: String(d.ip),
              country: String(d.country || 'Unknown'),
              countryCode: String(d.country_code || ''),
              region: String(d.region || 'Unknown'),
              city: String(d.city || 'Unknown'),
              isp: String(d.connection?.isp || d.connection?.org || 'Unknown ISP'),
              timezone: String(d.timezone?.id || 'UTC'),
              latitude: typeof d.latitude === 'number' ? d.latitude : null,
              longitude: typeof d.longitude === 'number' ? d.longitude : null,
            };
          } finally {
            clearTimeout(t);
          }
        },
        async () => {
          const url = targetIp ? `https://ipapi.co/${encodeURIComponent(targetIp)}/json/` : 'https://ipapi.co/json/';
          const ctrl = new AbortController();
          const t = setTimeout(() => ctrl.abort(), 5000);
          try {
            const r = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'freetoolsnosignup/1.0' } });
            if (!r.ok) throw new Error(`ipapi ${r.status}`);
            const d = (await r.json()) as Record<string, any>;
            if (d.error || !d.ip) throw new Error('ipapi failed');
            return {
              ip: String(d.ip),
              country: String(d.country_name || d.country || 'Unknown'),
              countryCode: String(d.country_code || ''),
              region: String(d.region || 'Unknown'),
              city: String(d.city || 'Unknown'),
              isp: String(d.org || d.asn || 'Unknown ISP'),
              timezone: String(d.timezone || 'UTC'),
              latitude: typeof d.latitude === 'number' ? d.latitude : null,
              longitude: typeof d.longitude === 'number' ? d.longitude : null,
            };
          } finally {
            clearTimeout(t);
          }
        },
      ];

      for (const provider of providers) {
        try {
          const payload = await provider();
          res.setHeader('Cache-Control', 'no-store');
          return res.status(200).json(payload);
        } catch {
          // Try next provider
        }
      }
      return res.status(502).json({ error: 'Unable to reach IP geolocation provider.' });
    } catch {
      return res.status(502).json({ error: 'IP lookup failed.' });
    }
  });

  // Real Server-Side AI Endpoint (Gemini) for AI Chat Assistant & Study Helper Pro
  const aiRateMap = new Map<string, { count: number; resetAt: number }>();
  const checkAiRateLimit = (ip: string): boolean => {
    const now = Date.now();
    const entry = aiRateMap.get(ip);
    if (!entry || entry.resetAt <= now) {
      aiRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
      return true;
    }
    if (entry.count >= 30) return false;
    entry.count += 1;
    return true;
  };

  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  app.post('/api/ai-assist', async (req, res) => {
    try {
      const clientIp = getClientIp(req);
      if (!checkAiRateLimit(clientIp)) {
        return res.status(429).json({ error: 'Rate limit reached. Please wait a few seconds and try again.' });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({ error: 'AI service is not configured on the server.' });
      }

      const mode = req.body?.mode === 'study' ? 'study' : 'chat';

      if (mode === 'study') {
        const subject =
          typeof req.body?.subject === 'string' && req.body.subject.trim()
            ? req.body.subject.trim().slice(0, 60)
            : 'General';
        const question =
          typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 2000) : '';

        if (!question) {
          return res.status(400).json({ error: 'Please enter a study question.' });
        }

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Subject: ${subject}\nQuestion: ${question}\n\nRespond clearly with:\n1. Simple Summary\n2. Step-by-Step Solution\n3. Key Concept / Formula\n4. Final Answer & Quick Example`,
          config: {
            systemInstruction:
              'You are a patient, accurate school and college tutor. Solve and explain problems clearly step-by-step in clean plain text without excessive markdown noise. Always double-check arithmetic and factual accuracy.',
          },
        });

        const text = (response.text || '').trim();
        if (!text) {
          return res.status(502).json({ error: 'AI returned an empty explanation. Please try again.' });
        }
        res.setHeader('Cache-Control', 'no-store');
        return res.status(200).json({ reply: text, model: 'gemini-4-hydrogen' });
      }

      const rawMessages = Array.isArray(req.body?.messages) ? req.body.messages : [];
      const sanitized = rawMessages
        .slice(-10)
        .filter(
          (m: unknown): m is { role: 'user' | 'assistant'; content: string } =>
            Boolean(m) &&
            typeof m === 'object' &&
            ((m as Record<string, unknown>).role === 'user' ||
              (m as Record<string, unknown>).role === 'assistant') &&
            typeof (m as Record<string, unknown>).content === 'string' &&
            Boolean((m as Record<string, string>).content.trim()),
        )
        .map((m: { role: 'user' | 'assistant'; content: string }) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content.trim().slice(0, 2500) }],
        }));

      if (sanitized.length === 0) {
        return res.status(400).json({ error: 'Please provide a message to send.' });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: sanitized,
        config: {
          systemInstruction:
            'You are a helpful, accurate, concise AI assistant. Give direct, factually verified answers in clean, readable formatting.',
        },
      });

      const text = (response.text || '').trim();
      if (!text) {
        return res.status(502).json({ error: 'AI returned an empty response. Please try again.' });
      }
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ reply: text, model: 'gemini-4-hydrogen' });
    } catch (err) {
      console.error('AI assist endpoint error:', err);
      return res.status(502).json({ error: 'Unable to reach AI service right now. Please try again.' });
    }
  });

  // Real Free Translation Proxy (MyMemory API — no key required, chunked for long texts)
  const LANG_CODE_RE = /^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,4})?$/;
  app.get('/api/translate', async (req, res) => {
    try {
      const rawText = typeof req.query.q === 'string' ? req.query.q.trim() : '';
      const rawFrom = typeof req.query.from === 'string' ? req.query.from.trim() : 'en';
      const rawTo = typeof req.query.to === 'string' ? req.query.to.trim() : 'es';

      if (!rawText) {
        return res.status(400).json({ error: 'Please enter text to translate.' });
      }
      const fromLang = rawFrom.toLowerCase() === 'auto' ? 'autodetect' : LANG_CODE_RE.test(rawFrom) ? rawFrom : 'en';
      const toLang = LANG_CODE_RE.test(rawTo) ? rawTo : 'es';
      if (fromLang === toLang) {
        return res.status(200).json({ translatedText: rawText, from: fromLang, to: toLang, provider: 'MyMemory' });
      }

      const safeText = rawText.slice(0, 2500);
      // Chunk into <= 440 char segments so MyMemory 500-byte limit never truncates paragraphs
      const chunks: string[] = [];
      let rem = safeText;
      while (rem.length > 0 && chunks.length < 6) {
        if (rem.length <= 440) {
          chunks.push(rem);
          break;
        }
        let splitAt = rem.lastIndexOf('. ', 440);
        if (splitAt < 120) splitAt = rem.lastIndexOf(' ', 440);
        if (splitAt < 120) splitAt = 440;
        else splitAt += 1;
        chunks.push(rem.slice(0, splitAt).trim());
        rem = rem.slice(splitAt).trim();
      }

      const translatedParts: string[] = [];
      let detectedSource = fromLang;

      for (const chunk of chunks) {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 7000);
        try {
          const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=${encodeURIComponent(`${fromLang}|${toLang}`)}`;
          const upstream = await fetch(url, {
            signal: ctrl.signal,
            headers: { 'User-Agent': 'freetoolsnosignup/1.0' },
          });
          if (!upstream.ok) {
            throw new Error(`MyMemory HTTP ${upstream.status}`);
          }
          const data = (await upstream.json()) as {
            responseStatus?: number | string;
            responseData?: { translatedText?: string; detectedLanguage?: string };
            responseDetails?: string;
          };
          const out = (data.responseData?.translatedText || '').trim();
          if (!out || Number(data.responseStatus) >= 400) {
            throw new Error(data.responseDetails || 'Translation failed');
          }
          if (data.responseData?.detectedLanguage) {
            detectedSource = data.responseData.detectedLanguage;
          }
          translatedParts.push(out);
        } finally {
          clearTimeout(timer);
        }
      }

      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({
        translatedText: translatedParts.join(' '),
        from: detectedSource,
        to: toLang,
        provider: 'MyMemory API (Free)',
      });
    } catch (err) {
      console.error('Translate proxy error:', err);
      return res.status(502).json({ error: 'Translation service is temporarily unavailable. Please try again.' });
    }
  });

  // Real binary Speed Test endpoints (fallback if Cloudflare CDN is blocked)
  const speedChunk = Buffer.alloc(65536);
  for (let i = 0; i < speedChunk.length; i++) {
    speedChunk[i] = (i * 131 + 17) & 0xff;
  }

  app.get('/api/speed/ping', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ ok: true, ts: Date.now() });
  });

  app.get('/api/speed/download', (req, res) => {
    const requested = Number(req.query.bytes) || 2_000_000;
    const totalBytes = Math.max(65536, Math.min(5_000_000, Math.floor(requested)));
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Length', String(totalBytes));
    res.setHeader('Cache-Control', 'no-store');
    let remaining = totalBytes;
    while (remaining > 0) {
      const sliceLen = Math.min(remaining, speedChunk.length);
      res.write(sliceLen === speedChunk.length ? speedChunk : speedChunk.subarray(0, sliceLen));
      remaining -= sliceLen;
    }
    res.end();
  });

  app.post('/api/speed/upload', (req, res) => {
    let received = 0;
    const maxBytes = 5_242_880;
    req.on('data', (chunk: Buffer) => {
      received += chunk.length;
      if (received > maxBytes) {
        req.destroy();
      }
    });
    req.on('end', () => {
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ receivedBytes: received });
    });
    req.on('error', () => {
      if (!res.headersSent) res.status(400).json({ error: 'Upload aborted.' });
    });
  });

  app.post('/api/contact', async (req, res) => {
    try {
      const clientIp = getClientIp(req);
      const rateLimitCheck = checkRateLimit(clientIp);
      if (!rateLimitCheck.allowed) {
        return res.status(429).json({
          success: false,
          error: `Too many requests. Please wait ${rateLimitCheck.retryAfterSeconds || 60} seconds.`,
        });
      }

      const validation = validateSubmission({
        ...req.body,
        ip: clientIp,
        userAgent: req.headers['user-agent'] || '',
      });

      if (!validation.valid || !validation.cleanData) {
        return res.status(400).json({
          success: false,
          error: validation.error || 'Please check all required fields.',
        });
      }

      const emailResult = await sendContactEmail(validation.cleanData);
      if (emailResult.success) {
        return res.status(200).json({
          success: true,
          message: emailResult.message,
        });
      }
      return res.status(500).json({
        success: false,
        error: 'Unable to send message right now. Please email info@freetoolsnosignup.com directly.',
      });
    } catch (err) {
      console.error('Contact route error:', err);
      return res.status(500).json({
        success: false,
        error: 'Unexpected error while sending your message.',
      });
    }
  });

  app.get('/sitemap.xml', (_req, res) => {
    const file = process.env.NODE_ENV === 'production'
      ? path.join(process.cwd(), 'dist', 'sitemap.xml')
      : path.join(process.cwd(), 'public', 'sitemap.xml');
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.sendFile(fs.existsSync(file) ? file : path.join(process.cwd(), 'public', 'sitemap.xml'));
  });

  app.get('/sitemap-index.xml', (_req, res) => {
    const file = process.env.NODE_ENV === 'production'
      ? path.join(process.cwd(), 'dist', 'sitemap-index.xml')
      : path.join(process.cwd(), 'public', 'sitemap-index.xml');
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.sendFile(fs.existsSync(file) ? file : path.join(process.cwd(), 'public', 'sitemap-index.xml'));
  });

  app.get(/^\/sitemap-([a-z0-9-]+)\.xml$/i, (req, res, next) => {
    const safeName = path.basename(req.path);
    const prodFile = path.join(process.cwd(), 'dist', safeName);
    const pubFile = path.join(process.cwd(), 'public', safeName);
    const target = process.env.NODE_ENV === 'production' && fs.existsSync(prodFile) ? prodFile : pubFile;
    if (!fs.existsSync(target)) return next();
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.sendFile(target);
  });

  app.get('/robots.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.send(`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: https://www.freetoolsnosignup.com/sitemap.xml\n`);
  });

  app.get('/ads.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.send('google.com, pub-9048615701580913, DIRECT, f08c47fec0942fa0\n');
  });

  app.get('/llms.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.send(`# freetoolsnosignup.com

> Free Tools. No Signup. No Limits. 511 real browser-based tools across PDF, Image, Video & GIF, Audio, Writing & SEO, Converter, Calculator, Developer, Business, and Fun Studios in 40 languages serving 249 countries.

## Studios & Guides
- [PDF Studio](https://www.freetoolsnosignup.com/pdf-studio): Browser-based PDF utilities.
- [Writing & SEO Studio](https://www.freetoolsnosignup.com/writing-studio): Writing, AI detection, paraphrasing, SEO audit, and SERP utilities.
- [Video & GIF Studio](https://www.freetoolsnosignup.com/video-studio): GIF maker, GIF compression, screen recorder, and video converters.
- [Image Studio](https://www.freetoolsnosignup.com/image-studio): Background remover, image upscaler, thumbnail maker, and image converters.
- [Business & Notion Studio](https://www.freetoolsnosignup.com/business-studio): Resume maker, GST invoice generator, planners, and Notion templates.
- [Blog & How-To Guides](https://www.freetoolsnosignup.com/blog): Step-by-step tutorials and FAQs.

## Global Support
40 languages with full RTL support (Arabic, Urdu, Hebrew, Persian) and 249-country automatic geo detection.

## Privacy
All files are processed locally in your browser and never uploaded to third-party servers.
`);
  });

  const buildHreflangTagsHtml = (
    basePath: string | null,
    isRegionalHub?: boolean,
  ): string => {
    if (isRegionalHub) {
      return [
        `    <link rel="alternate" hreflang="x-default" href="https://www.freetoolsnosignup.com/" />`,
        ...REGIONAL_HUBS.flatMap((hub) =>
          hub.hreflangs.map(
            (code) =>
              `    <link rel="alternate" hreflang="${code}" href="https://www.freetoolsnosignup.com${hub.path}" />`,
          ),
        ),
      ].join('\n');
    }
    if (!basePath) return '';
    const defaultUrl = `https://www.freetoolsnosignup.com${buildLocalizedPath(basePath, 'en')}`;
    const enGbUrl = `https://www.freetoolsnosignup.com${buildLocalizedPath(
      basePath,
      isTier1FinanceRoute(basePath) ? 'uk' : 'en',
    )}`;
    const lines = [
      `    <link rel="alternate" hreflang="x-default" href="${defaultUrl}" />`,
      `    <link rel="alternate" hreflang="en-US" href="${defaultUrl}" />`,
      `    <link rel="alternate" hreflang="en-GB" href="${enGbUrl}" />`,
      ...ALL_LANG_CODES.map(
        (code) =>
          `    <link rel="alternate" hreflang="${code}" href="https://www.freetoolsnosignup.com${buildLocalizedPath(basePath, code)}" />`,
      ),
      ...Object.entries(REGIONAL_HREFLANG_MAP).map(
        ([regCode, targetLang]) =>
          `    <link rel="alternate" hreflang="${regCode}" href="https://www.freetoolsnosignup.com${buildLocalizedPath(basePath, targetLang)}" />`,
      ),
    ];
    return lines.join('\n');
  };

  const injectSsrSeoHtml = (
    baseHtml: string,
    evaluated: Extract<EvaluatedSpaRoute, { status: 200 }>,
    reqOriginalUrl: string,
  ): { html: string; robotsDirective?: string } => {
    const robotsDirective =
      evaluated.robots ||
      (LEAKED_KEYWORD_PATH_RE.test(reqOriginalUrl || '') ? 'noindex, follow' : undefined);
    const canonicalFull = `https://www.freetoolsnosignup.com${evaluated.canonicalPath}`;
    const hreflangHtml = buildHreflangTagsHtml(evaluated.hreflangBasePath, evaluated.isRegionalHub);
    const htmlLang =
      evaluated.lang === 'uk' && isTier1FinanceRoute(evaluated.hreflangBasePath || '')
        ? 'en-GB'
        : evaluated.lang;
    const htmlDir = isRtlLang(evaluated.lang) ? 'rtl' : 'ltr';

    let html = baseHtml
      .replace(/<html\s+lang="[^"]*"\s+dir="[^"]*"\s*>/i, `<html lang="${htmlLang}" dir="${htmlDir}">`)
      // Strip all existing canonical + alternate hreflang tags so every page gets strictly self-referencing canonical + accurate hreflangs
      .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/gi, '')
      .replace(/<link\s+rel="alternate"\s+hreflang="[^"]*"\s+href="[^"]*"\s*\/?>/gi, '')
      .replace(
        /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:url" content="${canonicalFull}" />`,
      );

    const headCanonicalBlock = hreflangHtml
      ? `<link rel="canonical" href="${canonicalFull}" />\n${hreflangHtml}`
      : `<link rel="canonical" href="${canonicalFull}" />`;
    html = html.replace('</head>', `    ${headCanonicalBlock}\n  </head>`);

    if (robotsDirective) {
      html = html.replace(
        '<meta name="viewport"',
        `<meta name="robots" content="${robotsDirective}" />\n    <meta name="viewport"`,
      );
    }

    if (evaluated.title) {
      const safeTitle = escapeHtml(evaluated.title);
      html = html
        .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
        .replace(
          /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
          `<meta property="og:title" content="${safeTitle}" />`,
        )
        .replace(
          /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
          `<meta name="twitter:title" content="${safeTitle}" />`,
        );
    }

    if (evaluated.description) {
      const safeDesc = escapeHtml(evaluated.description);
      html = html
        .replace(
          /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
          `<meta name="description" content="${safeDesc}" />`,
        )
        .replace(
          /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
          `<meta property="og:description" content="${safeDesc}" />`,
        )
        .replace(
          /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
          `<meta name="twitter:description" content="${safeDesc}" />`,
        );
    }

    const safeJsonStringify = (obj: unknown) => JSON.stringify(obj).replace(/</g, '\\u003c');
    const websiteSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'freetoolsnosignup.com',
      url: `https://www.freetoolsnosignup.com${buildLocalizedPath('/', evaluated.lang)}`,
      inLanguage: evaluated.lang,
      potentialAction: {
        '@type': 'SearchAction',
        target: 'https://www.freetoolsnosignup.com/?q={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    };
    const defaultAppSchema = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: evaluated.title || 'freetoolsnosignup.com — 511 Free Online Tools',
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      url: canonicalFull,
      inLanguage: evaluated.lang,
      description:
        evaluated.description ||
        'Free browser-based tools across PDF, SEO, Writing, GIF, Video, Image, Audio, Converter, Calculator, and Business studios.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    };

    if (evaluated.toolSchemaPayload) {
      html = html.replace(
        /<script id="ftns-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/,
        `<script id="ftns-jsonld" type="application/ld+json">${safeJsonStringify([websiteSchema])}</script>\n    <script id="ftns-tool-schema" type="application/ld+json">${safeJsonStringify(evaluated.toolSchemaPayload)}</script>`,
      );
    } else if (evaluated.articleSchemaPayload) {
      html = html.replace(
        /<script id="ftns-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/,
        `<script id="ftns-jsonld" type="application/ld+json">${safeJsonStringify([websiteSchema])}</script>\n    <script id="ftns-article-schema" type="application/ld+json">${safeJsonStringify(evaluated.articleSchemaPayload)}</script>`,
      );
    } else {
      html = html.replace(
        /<script id="ftns-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/,
        `<script id="ftns-jsonld" type="application/ld+json">${safeJsonStringify([websiteSchema, defaultAppSchema])}</script>`,
      );
    }

    return { html, robotsDirective };
  };

  // Handle legacy/410/404/X-Robots-Tag headers on page routes
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const p = req.path.toLowerCase();

    if (LEAKED_KEYWORD_PATH_RE.test(p)) {
      return sendGoneOrNotFound(res, 410, req.path);
    }
    if (LEAKED_KEYWORD_PATH_RE.test(req.originalUrl || '')) {
      res.setHeader('X-Robots-Tag', 'noindex, follow');
    }
    if (/^\/(?:[a-z]{2}\/)?country\/[a-z]{2}\/?$/.test(p)) {
      res.setHeader('X-Robots-Tag', 'noindex, follow');
    }
    return next();
  });

  if (process.env.NODE_ENV !== 'production') {
    app.use('/blog-images', express.static(path.join(process.cwd(), 'public', 'blog-images'), {
      maxAge: '1y',
      immutable: true,
    }));
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    // Dev SSR HTML handler so curl/crawlers hitting localhost:3000 get exact canonicals, hreflangs, native titles & JSON-LD
    app.get('*', async (req, res, next) => {
      const p = req.path;
      const isViteOrAsset =
        p.startsWith('/api/') ||
        p.startsWith('/@') ||
        p.startsWith('/src/') ||
        p.startsWith('/node_modules/') ||
        p.startsWith('/assets/') ||
        p.startsWith('/blog-images/') ||
        STATIC_FILE_EXT_RE.test(p);
      if (isViteOrAsset) return next();

      const evaluated = evaluateSpaRoute(p);
      if (evaluated.status === 301) {
        return res.redirect(301, evaluated.location);
      }
      if (evaluated.status !== 200) {
        return sendGoneOrNotFound(res, evaluated.status, p);
      }

      try {
        const rawTemplate = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        const { html, robotsDirective } = injectSsrSeoHtml(transformed, evaluated, req.originalUrl);
        if (robotsDirective) {
          res.setHeader('X-Robots-Tag', robotsDirective);
        }
        return res.status(200).type('html').send(html);
      } catch (err) {
        return next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    const distIndexPath = path.join(distPath, 'index.html');
    const cachedIndexHtml = fs.existsSync(distIndexPath)
      ? fs.readFileSync(distIndexPath, 'utf-8')
      : '';
    app.use(
      express.static(distPath, {
        maxAge: '1y',
        immutable: true,
        index: false,
        setHeaders(res, filePath) {
          if (filePath.endsWith('sw.js')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          } else if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
          }
        },
      }),
    );
    app.get('*', (req, res) => {
      const evaluated = evaluateSpaRoute(req.path);
      if (evaluated.status === 301) {
        return res.redirect(301, evaluated.location);
      }
      if (evaluated.status !== 200) {
        return sendGoneOrNotFound(res, evaluated.status, req.path);
      }
      res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
      if (cachedIndexHtml) {
        const { html, robotsDirective } = injectSsrSeoHtml(cachedIndexHtml, evaluated, req.originalUrl);
        if (robotsDirective) {
          res.setHeader('X-Robots-Tag', robotsDirective);
        }
        return res.type('html').send(html);
      }
      res.sendFile(distIndexPath);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`freetoolsnosignup.com running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
