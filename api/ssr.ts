import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const SITE_ORIGIN = 'https://www.freetoolsnosignup.com';

const FALLBACK_HTML = `<!DOCTYPE html><html lang="en" dir="ltr"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>freetoolsnosignup.com — Free Online Tools (No Signup)</title><meta name="description" content="511 free browser-based tools across PDF, Image, Video, Writing, SEO, Calculator, Converter, Developer, and Business studios — zero signup." /><meta property="og:title" content="freetoolsnosignup.com — Free Online Tools (No Signup)" /><meta property="og:description" content="511 free browser-based tools — zero signup." /><meta property="og:url" content="${SITE_ORIGIN}/" /><meta name="twitter:title" content="freetoolsnosignup.com" /><meta name="twitter:description" content="511 free browser-based tools — zero signup." /><script id="ftns-jsonld" type="application/ld+json">[]</script></head><body><div id="root"></div></body></html>`;

interface SsrEngineModule {
  SITE_ORIGIN?: string;
  ensureSsrLocalizationReady: () => Promise<void>;
  evaluateSpaRoute: (rawPathname: string) => any;
  injectSsrSeoHtml: (
    baseHtml: string,
    evaluated: any,
    reqOriginalUrl: string,
  ) => { html: string; robotsDirective: string };
  buildErrorHtml: (status: 404 | 410, reqPath: string) => string;
}

let cachedHtmlTemplate: string | null = null;
let cachedSsrEngine: SsrEngineModule | null = null;

function resolveLocalRequire(): NodeRequire | null {
  try {
    if (typeof import.meta !== 'undefined' && typeof import.meta.url === 'string') {
      return createRequire(import.meta.url);
    }
  } catch {
    // Fallback below
  }
  try {
    return createRequire(`file://${path.join(process.cwd(), 'api', 'ssr.ts')}`);
  } catch {
    return null;
  }
}

function loadSsrEngine(): SsrEngineModule | null {
  if (cachedSsrEngine) return cachedSsrEngine;
  const reqFn = resolveLocalRequire();
  const candidates = [
    './_ssrEngine.cjs',
    path.join(process.cwd(), 'api', '_ssrEngine.cjs'),
  ];
  if (reqFn) {
    for (const id of candidates) {
      try {
        const mod = reqFn(id);
        if (mod && typeof mod.evaluateSpaRoute === 'function') {
          cachedSsrEngine = mod as SsrEngineModule;
          return cachedSsrEngine;
        }
      } catch (err) {
        console.error('[api/ssr] Engine load attempt failed for', id, err);
      }
    }
  }
  return null;
}

function loadHtmlTemplate(): string {
  if (cachedHtmlTemplate) return cachedHtmlTemplate;

  const distPath = path.join(process.cwd(), 'dist', 'index.html');
  try {
    if (fs.existsSync(distPath)) {
      const content = fs.readFileSync(distPath, 'utf-8');
      if (content && content.includes('<div id="root">')) {
        cachedHtmlTemplate = content;
        return cachedHtmlTemplate;
      }
    }
  } catch {
    // Try bundled template next
  }

  const reqFn = resolveLocalRequire();
  const moduleCandidates = [
    './_indexTemplate.cjs',
    path.join(process.cwd(), 'api', '_indexTemplate.cjs'),
  ];
  if (reqFn) {
    for (const modId of moduleCandidates) {
      try {
        const tmpl = reqFn(modId);
        if (typeof tmpl === 'string' && tmpl.includes('<div id="root">')) {
          cachedHtmlTemplate = tmpl;
          return cachedHtmlTemplate;
        }
      } catch {
        // Try next candidate
      }
    }
  }

  const rootPath = path.join(process.cwd(), 'index.html');
  try {
    if (fs.existsSync(rootPath)) {
      const content = fs.readFileSync(rootPath, 'utf-8');
      if (content && content.includes('<div id="root">')) {
        return content;
      }
    }
  } catch {
    // Ignore
  }

  return FALLBACK_HTML;
}

function parseSafeRequestUrl(req: any): { pathname: string; qs: string } {
  const queryPath = typeof req?.query?.__path === 'string' ? req.query.__path : null;
  const rawUrl = typeof req?.url === 'string' ? req.url : '/';
  const safeRaw = rawUrl.startsWith('//') ? `/${rawUrl.replace(/^\/+/, '')}` : rawUrl;

  let pathname = '/';
  let qs = '';

  try {
    const parsedUrl = new URL(safeRaw, SITE_ORIGIN);
    parsedUrl.searchParams.delete('__path');
    qs = parsedUrl.search || '';
    pathname = queryPath || parsedUrl.pathname || '/';
  } catch {
    const qIdx = safeRaw.indexOf('?');
    pathname = queryPath || (qIdx >= 0 ? safeRaw.slice(0, qIdx) : safeRaw) || '/';
    qs = '';
  }

  if (!pathname.startsWith('/')) pathname = `/${pathname}`;
  pathname = pathname.replace(/\/{2,}/g, '/');
  return { pathname, qs };
}

function sendSafeFallbackHtml(res: any, template: string) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Robots-Tag', 'index, follow');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.end(template);
}

export default async function handler(req: any, res: any) {
  const template = loadHtmlTemplate();

  try {
    const rawHostHeader = req?.headers?.['x-forwarded-host'] || req?.headers?.host || '';
    const rawHost = String(rawHostHeader).split(',')[0].split(':')[0].trim().toLowerCase();
    const isApexHost = rawHost === 'freetoolsnosignup.com';

    const { pathname, qs } = parseSafeRequestUrl(req);
    const engine = loadSsrEngine();

    if (!engine) {
      if (isApexHost) {
        res.statusCode = 301;
        res.setHeader('Location', `${SITE_ORIGIN}${pathname}${qs}`);
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.end();
        return;
      }
      sendSafeFallbackHtml(res, template);
      return;
    }

    await engine.ensureSsrLocalizationReady().catch((err) => {
      console.error('[api/ssr] Localization preload error:', err);
    });

    const evaluated = engine.evaluateSpaRoute(pathname);

    if (evaluated.status === 301) {
      res.statusCode = 301;
      res.setHeader('Location', `${SITE_ORIGIN}${evaluated.location}${qs}`);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.end();
      return;
    }

    if (isApexHost) {
      const destPath = evaluated.status === 200 ? evaluated.canonicalPath : pathname;
      res.statusCode = 301;
      res.setHeader('Location', `${SITE_ORIGIN}${destPath}${qs}`);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.end();
      return;
    }

    if (evaluated.status !== 200) {
      res.statusCode = evaluated.status;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
      res.end(engine.buildErrorHtml(evaluated.status, pathname));
      return;
    }

    const { html, robotsDirective } = engine.injectSsrSeoHtml(
      template,
      evaluated,
      `${pathname}${qs}`,
    );

    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('X-Robots-Tag', robotsDirective || 'index, follow');
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.end(html);
  } catch (err) {
    console.error('[api/ssr] Unhandled SSR error, serving safe HTTP 200 fallback:', err);
    sendSafeFallbackHtml(res, template);
  }
}
