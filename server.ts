import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { checkRateLimit, validateSubmission, sendContactEmail } from './src/server/emailService';
import { ALL_LANG_CODES, type LangCode } from './src/studio/i18n';
import { COUNTRY_MAP, getCountryDefaultLocale, getCountryName } from './src/studio/geoCountries';
import { STUDIO_TOOLS } from './src/studio/toolsCatalog';
import { BLOG_ARTICLES } from './src/studio/blog/blogIndex';
import { TOP_COUNTRY_BY_CODE, STANDALONE_COUNTRY_ROOTS } from './src/studio/topCountries';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  const VALID_LANG_SET = new Set<string>(ALL_LANG_CODES);
  const NON_DEFAULT_LANG_SET = new Set<string>(ALL_LANG_CODES.filter((c) => c !== 'en'));
  const VALID_TOOL_SLUGS = new Set<string>(STUDIO_TOOLS.map((item) => item.slug));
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
    'qr-generator': 'qr-code-generator',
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
    <p>The URL <code>${escapeHtml(reqPath)}</code> is not an active page on freetoolsnosignup.com. Explore 142 free browser-based tools on our homepage.</p>
    <a class="btn" href="https://www.freetoolsnosignup.com/">Go to freetoolsnosignup.com</a>
  </div>
</body>
</html>`);
  };

  const evaluateSpaRoute = (
    rawPathname: string,
  ): { status: 200; canonicalPath: string } | { status: 301; location: string } | { status: 404 | 410 } => {
    const rawClean = (rawPathname.split('?')[0].split('#')[0] || '/').toLowerCase();
    const rootNoSlashMatch = rawClean.match(/^\/([a-z]{2})$/);
    if (
      rootNoSlashMatch &&
      (NON_DEFAULT_LANG_SET.has(rootNoSlashMatch[1]) ||
        STANDALONE_COUNTRY_ROOTS.has(rootNoSlashMatch[1]))
    ) {
      return { status: 301, location: `/${rootNoSlashMatch[1]}/` };
    }

    const normalized = rawClean === '/' ? '/' : rawClean.replace(/\/+$/, '');

    const bareTop = normalized.replace(/^\//, '');
    if (STANDALONE_COUNTRY_ROOTS.has(bareTop) && TOP_COUNTRY_BY_CODE[bareTop]) {
      return { status: 200, canonicalPath: `/${bareTop}/` };
    }

    let urlLang: string | null = null;
    let strippedPath = normalized || '/';
    const langMatch = normalized.match(LANG_PREFIX_RE);
    if (langMatch && VALID_LANG_SET.has(langMatch[1])) {
      urlLang = langMatch[1];
      strippedPath = langMatch[2] ? `/${langMatch[2]}` : '/';
    }
    const langPrefix = urlLang && urlLang !== 'en' ? `/${urlLang}` : '';
    const toCanonical = (base: string) =>
      base === '/' ? (langPrefix ? `${langPrefix}/` : '/') : `${langPrefix}${base}`;

    if (strippedPath === '/' || strippedPath === '/index.html') {
      return { status: 200, canonicalPath: toCanonical('/') };
    }
    if (strippedPath === '/pdf-studio' || strippedPath === '/pdf-studio.html') {
      return { status: 200, canonicalPath: toCanonical('/pdf-studio') };
    }
    if (strippedPath === '/writing-studio' || strippedPath === '/writing-studio.html') {
      return { status: 200, canonicalPath: toCanonical('/writing-studio') };
    }
    if (strippedPath === '/gif-studio' || strippedPath === '/gif-studio.html') {
      return { status: 200, canonicalPath: toCanonical('/gif-studio') };
    }
    if (strippedPath === '/notion-studio' || strippedPath === '/notion-studio.html') {
      return { status: 200, canonicalPath: toCanonical('/notion-studio') };
    }
    if (strippedPath === '/blog' || strippedPath === '/blog.html') {
      return { status: 200, canonicalPath: toCanonical('/blog') };
    }
    if (strippedPath === '/about' || strippedPath === '/about.html') {
      return { status: 200, canonicalPath: '/about' };
    }
    if (strippedPath === '/contact' || strippedPath === '/contact.html') {
      return { status: 200, canonicalPath: '/contact' };
    }
    if (strippedPath === '/privacy' || strippedPath === '/privacy.html' || strippedPath === '/privacy-policy') {
      return { status: 200, canonicalPath: '/privacy' };
    }
    if (strippedPath === '/terms' || strippedPath === '/terms.html' || strippedPath === '/terms-of-service') {
      return { status: 200, canonicalPath: '/terms' };
    }

    const countryMatch = strippedPath.match(/^\/country\/([a-z]{2})$/);
    if (countryMatch && TOP_COUNTRY_BY_CODE[countryMatch[1]]) {
      return { status: 200, canonicalPath: `/${countryMatch[1]}/` };
    }

    const blogMatch = strippedPath.match(/^\/blog\/([a-z0-9-]+)(?:\.html)?$/);
    if (blogMatch) {
      return VALID_BLOG_SLUGS.has(blogMatch[1])
        ? { status: 200, canonicalPath: toCanonical(`/blog/${blogMatch[1]}`) }
        : { status: 404 };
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
      if (resolved !== toolMatch[1] && VALID_TOOL_SLUGS.has(resolved)) {
        return { status: 301, location: `${langPrefix}/tool/${resolved}` };
      }
      return VALID_TOOL_SLUGS.has(resolved)
        ? { status: 200, canonicalPath: toCanonical(`/tool/${resolved}`) }
        : { status: 410 };
    }

    if (LEGACY_GONE_PATHS.has(strippedPath)) {
      return { status: 410 };
    }

    const bareSlug = strippedPath.replace(/^\//, '').replace(/\.html$/, '');
    const resolvedBare = TOOL_SLUG_ALIASES[bareSlug] || bareSlug;
    if (VALID_TOOL_SLUGS.has(resolvedBare)) {
      return { status: 200, canonicalPath: toCanonical(`/tool/${resolvedBare}`) };
    }

    return { status: 404 };
  };

  app.use((req, res, next) => {
    const rawHost = (req.headers['x-forwarded-host'] || req.headers.host || '')
      .toString()
      .split(':')[0]
      .toLowerCase();
    if (rawHost === 'freetoolsnosignup.com') {
      return res.redirect(301, `https://www.freetoolsnosignup.com${req.originalUrl}`);
    }
    if (/^\/vn(\/|$)/i.test(req.path)) {
      const newPath = req.path.replace(/^\/vn/i, '/vi');
      return res.redirect(301, `https://www.freetoolsnosignup.com${newPath}${req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''}`);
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

> Free Tools. No Signup. No Limits. 142 real browser-based tools across PDF Studio, Writing & SEO Studio, GIF & Video Studio, and Notion Studio in 40 languages serving 249 countries.

## Studios & Guides
- [PDF Studio](https://www.freetoolsnosignup.com/pdf-studio): 35 browser-based PDF utilities.
- [Writing & SEO Studio](https://www.freetoolsnosignup.com/writing-studio): 61 writing, text, SEO, image-to-prompt, AI TTS, and social utilities.
- [GIF & Video Studio](https://www.freetoolsnosignup.com/gif-studio): 35 GIF, video, audio, background remover, image upscaler, and avatar tools.
- [Notion Studio](https://www.freetoolsnosignup.com/notion-studio): 11 Notion templates, planners, covers, trackers, resumes, and passport photo tools.
- [Blog & How-To Guides](https://www.freetoolsnosignup.com/blog): 30 step-by-step tutorials and FAQs.

## Global Support
40 languages with full RTL support (Arabic, Urdu, Hebrew, Persian) and 249-country automatic geo detection.

## Privacy
All files are processed locally in your browser and deleted after processing.
`);
  });

  // Enforce 301 for valid legacy /tools|t/, /lang root slashes, and 410 Gone for removed legacy URLs
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const p = req.path.toLowerCase();
    const isRootNoSlash = /^\/[a-z]{2}$/.test(p);
    const isLegacyOrToolCheck =
      isRootNoSlash ||
      /^\/(?:[a-z]{2}\/)?(?:tools|t)\//.test(p) ||
      /^\/(?:[a-z]{2}\/)?tool\//.test(p) ||
      LEGACY_GONE_PATHS.has(p.replace(/\/+$/, ''));
    if (!isLegacyOrToolCheck) return next();

    const evaluated = evaluateSpaRoute(req.path);
    if (evaluated.status === 301) {
      return res.redirect(301, evaluated.location);
    }
    if (evaluated.status === 410 || evaluated.status === 404) {
      return sendGoneOrNotFound(res, evaluated.status, req.path);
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
      if (evaluated.status === 410 || evaluated.status === 404) {
        return sendGoneOrNotFound(res, evaluated.status, req.path);
      }
      res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
      if (evaluated.status === 200 && cachedIndexHtml && evaluated.canonicalPath !== '/') {
        const canonicalFull = `https://www.freetoolsnosignup.com${evaluated.canonicalPath}`;
        const html = cachedIndexHtml
          .replace(
            '<link rel="canonical" href="https://www.freetoolsnosignup.com/" />',
            `<link rel="canonical" href="${canonicalFull}" />`,
          )
          .replace(
            '<meta property="og:url" content="https://www.freetoolsnosignup.com/" />',
            `<meta property="og:url" content="${canonicalFull}" />`,
          );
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
