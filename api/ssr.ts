import fs from 'fs';
import path from 'path';
import {
  buildErrorHtml,
  ensureSsrLocalizationReady,
  evaluateSpaRoute,
  injectSsrSeoHtml,
  SITE_ORIGIN,
} from '../src/server/ssrRouteEngine';

let cachedHtmlTemplate: string | null = null;

function loadHtmlTemplate(): string {
  if (cachedHtmlTemplate) return cachedHtmlTemplate;
  const candidates = [
    path.join(process.cwd(), 'dist', 'index.html'),
    path.join(process.cwd(), 'index.html'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      cachedHtmlTemplate = fs.readFileSync(candidate, 'utf-8');
      return cachedHtmlTemplate;
    }
  }
  return `<!DOCTYPE html><html lang="en" dir="ltr"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>freetoolsnosignup.com</title><meta name="description" content="" /><meta property="og:title" content="" /><meta property="og:description" content="" /><meta property="og:url" content="${SITE_ORIGIN}/" /><meta name="twitter:title" content="" /><meta name="twitter:description" content="" /><script id="ftns-jsonld" type="application/ld+json">[]</script></head><body><div id="root"></div></body></html>`;
}

export default async function handler(req: any, res: any) {
  await ensureSsrLocalizationReady();

  const rawHostHeader = req?.headers?.['x-forwarded-host'] || req?.headers?.host || '';
  const rawHost = String(rawHostHeader).split(',')[0].split(':')[0].trim().toLowerCase();
  const isApexHost = rawHost === 'freetoolsnosignup.com';

  // Recover original pathname from Vercel rewrite (?__path=/...) or req.url
  const queryPath = typeof req?.query?.__path === 'string' ? req.query.__path : null;
  const rawUrl = typeof req?.url === 'string' ? req.url : '/';
  const parsedUrl = new URL(rawUrl, SITE_ORIGIN);
  parsedUrl.searchParams.delete('__path');
  const qs = parsedUrl.search || '';

  let pathname = queryPath || parsedUrl.pathname || '/';
  if (!pathname.startsWith('/')) pathname = `/${pathname}`;
  pathname = pathname.replace(/\/{2,}/g, '/');

  const evaluated = evaluateSpaRoute(pathname);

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
    res.end(buildErrorHtml(evaluated.status, pathname));
    return;
  }

  const template = loadHtmlTemplate();
  const { html, robotsDirective } = injectSsrSeoHtml(template, evaluated, `${pathname}${qs}`);

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Robots-Tag', robotsDirective || 'index, follow');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.end(html);
}
