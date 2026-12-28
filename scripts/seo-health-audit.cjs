/**
 * Read-only SEO Health & Content Freshness Audit for freetoolsnosignup.com
 * Safe CLI: inspects sitemaps, catalog duplicates, blog integrity, freshness queue,
 * and SSR HTML output without auto-modifying any factual site content.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DOMAIN = 'https://www.freetoolsnosignup.com';

const errors = [];
const warnings = [];

console.log('=== freetoolsnosignup.com SEO Health Audit ===\n');

// 1. Sitemap Index & Chunk Verification
const sitemapIndexPath = path.join(PUBLIC_DIR, 'sitemap-index.xml');
const sitemapXmlPath = path.join(PUBLIC_DIR, 'sitemap.xml');
let totalSitemapUrls = 0;
let sitemapChunkCount = 0;
const allLocs = new Set();
let nonWwwUrls = 0;
let duplicateUrls = 0;

if (!fs.existsSync(sitemapIndexPath)) {
  errors.push('Missing public/sitemap-index.xml');
} else {
  const indexContent = fs.readFileSync(sitemapIndexPath, 'utf8');
  const locMatches = [...indexContent.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  sitemapChunkCount = locMatches.length;
  console.log(`[Sitemaps] Index references ${sitemapChunkCount} chunk file(s).`);

  for (const loc of locMatches) {
    const filename = path.basename(loc);
    const chunkPath = path.join(PUBLIC_DIR, filename);
    if (!fs.existsSync(chunkPath)) {
      errors.push(`Missing sitemap chunk referenced in index: public/${filename}`);
      continue;
    }
    const stat = fs.statSync(chunkPath);
    const sizeMb = stat.size / (1024 * 1024);
    if (sizeMb >= 5) {
      errors.push(`Sitemap chunk exceeds 5MB limit: ${filename} (${sizeMb.toFixed(2)} MB)`);
    }
    const xml = fs.readFileSync(chunkPath, 'utf8');
    const urls = [...xml.matchAll(/<url><loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    totalSitemapUrls += urls.length;
    for (const u of urls) {
      if (!u.startsWith(`${DOMAIN}/`)) nonWwwUrls++;
      if (allLocs.has(u)) duplicateUrls++;
      allLocs.add(u);
    }
    console.log(`  - ${filename}: ${urls.length} URLs (${sizeMb.toFixed(2)} MB)`);
  }
  if (!fs.existsSync(sitemapXmlPath)) {
    warnings.push('Missing public/sitemap.xml mirror');
  }
  if (nonWwwUrls > 0) errors.push(`Found ${nonWwwUrls} non-www or non-HTTPS sitemap URLs`);
  if (duplicateUrls > 0) errors.push(`Found ${duplicateUrls} duplicate URLs across sitemap chunks`);
  console.log(`[Sitemaps] Total unique canonical URLs: ${allLocs.size} (non-www: ${nonWwwUrls}, duplicates: ${duplicateUrls})\n`);
}

// 2. robots.txt & llms.txt checks
for (const file of ['robots.txt', 'llms.txt', 'og-image.png']) {
  const fp = path.join(PUBLIC_DIR, file);
  if (!fs.existsSync(fp)) {
    warnings.push(`Missing public/${file}`);
  } else {
    console.log(`[Public] OK: public/${file} (${fs.statSync(fp).size} bytes)`);
  }
}
console.log('');

// 3. Tool Catalog Duplicate Slug Check
const catalogPath = path.join(ROOT, 'src/studio/toolsCatalog.ts');
const catalogRaw = fs.readFileSync(catalogPath, 'utf8');
const seenToolSlugs = new Map();
const dupToolSlugs = [];
catalogRaw.split('\n').forEach((line, idx) => {
  const m = line.match(/\bslug:\s*'([a-z0-9-]+)'/);
  if (m) {
    const slug = m[1];
    if (seenToolSlugs.has(slug)) dupToolSlugs.push(`${slug} (lines ${seenToolSlugs.get(slug)} & ${idx + 1})`);
    else seenToolSlugs.set(slug, idx + 1);
  }
});
if (dupToolSlugs.length > 0) {
  warnings.push(`Duplicate tool slugs in toolsCatalog.ts: ${dupToolSlugs.join(', ')}`);
}
console.log(`[Catalog] Unique tool slugs: ${seenToolSlugs.size} (duplicates: ${dupToolSlugs.length})\n`);

// 4. Blog Integrity & Content Freshness Queue (>90 days)
const blogIndexPath = path.join(ROOT, 'src/studio/blog/blogIndex.ts');
const blogRaw = fs.readFileSync(blogIndexPath, 'utf8');
const blogSlugs = [];
const dupBlogSlugs = [];
const seenBlogs = new Set();
let missingImages = 0;
let brokenToolRefs = 0;
const staleArticles = [];
const nowMs = Date.now();
const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;

const articleBlocks = blogRaw.split(/\n\s*\{/).slice(1);
for (const block of articleBlocks) {
  const slugMatch = block.match(/["']?slug["']?\s*:\s*["']([^"']+)["']/);
  if (!slugMatch) continue;
  const slug = slugMatch[1];
  if (seenBlogs.has(slug)) dupBlogSlugs.push(slug);
  seenBlogs.add(slug);
  blogSlugs.push(slug);

  const imgMatch = block.match(/["']?coverImage["']?\s*:\s*["']([^"']+)["']/);
  if (imgMatch) {
    const imgPath = path.join(PUBLIC_DIR, imgMatch[1].replace(/^\//, ''));
    if (!fs.existsSync(imgPath)) {
      missingImages++;
      errors.push(`Missing blog cover image for ${slug}: ${imgMatch[1]}`);
    }
  }
  const toolMatch = block.match(/["']?mainToolSlug["']?\s*:\s*["']([^"']+)["']/);
  if (toolMatch && !seenToolSlugs.has(toolMatch[1])) {
    brokenToolRefs++;
    warnings.push(`Blog ${slug} references unknown mainToolSlug: ${toolMatch[1]}`);
  }
  const dateMatch = block.match(/["']?updatedDate["']?\s*:\s*["'](\d{4}-\d{2}-\d{2})["']/);
  if (dateMatch) {
    const ageMs = nowMs - Date.parse(`${dateMatch[1]}T00:00:00Z`);
    if (ageMs > NINETY_DAYS_MS) {
      staleArticles.push(`${slug} (${dateMatch[1]})`);
    }
  }
}
console.log(
  `[Blog] Articles: ${blogSlugs.length} | Missing images: ${missingImages} | Broken tool refs: ${brokenToolRefs} | Duplicate slugs: ${dupBlogSlugs.length} | Stale (>90d): ${staleArticles.length}`,
);
if (dupBlogSlugs.length > 0) errors.push(`Duplicate blog slugs: ${dupBlogSlugs.join(', ')}`);
if (staleArticles.length > 0) {
  warnings.push(`${staleArticles.length} blog article(s) older than 90 days queued for review`);
}
console.log('');

// 5. SSR Route Smoke Verification (requires api/_ssrEngine.cjs & api/_indexTemplate.cjs)
const ssrEnginePath = path.join(ROOT, 'api/_ssrEngine.cjs');
const indexTemplatePath = path.join(ROOT, 'api/_indexTemplate.cjs');
if (fs.existsSync(ssrEnginePath) && fs.existsSync(indexTemplatePath)) {
  const ssr = require(ssrEnginePath);
  const baseHtml = require(indexTemplatePath);
  const samplePaths = [
    '/',
    '/fr/',
    '/ar/',
    '/pdf-studio',
    '/calculator-studio',
    '/business-studio',
    '/tool/gif-maker',
    '/vi/tool/video-compressor',
    '/ja/tool/video-to-gif',
    '/tool/salary-calculator',
    '/blog',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
  ];
  if (blogSlugs.length > 0) {
    samplePaths.push(`/blog/${blogSlugs[0]}`);
  }

  console.log(`[SSR] Checking ${samplePaths.length} representative routes:`);
  for (const p of samplePaths) {
    const ev = ssr.evaluateSpaRoute(p);
    if (ev.status !== 200) {
      errors.push(`SSR route ${p} returned status ${ev.status} (expected 200)`);
      continue;
    }
    const { html } = ssr.injectSsrSeoHtml(baseHtml, ev, p);
    const h1Count = (html.match(/<h1\b/gi) || []).length;
    const hasCanonical = /<link rel="canonical" href="https:\/\/www\.freetoolsnosignup\.com\/[^"]*"/i.test(html);
    const hasOrg = /"@type":"Organization"/.test(html);
    const ldScripts = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    let ldErrors = 0;
    const schemaTypes = [];
    for (const s of ldScripts) {
      try {
        const parsed = JSON.parse(s[1]);
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        for (const item of arr) {
          if (item && item['@type']) schemaTypes.push(item['@type']);
        }
      } catch {
        ldErrors++;
      }
    }
    const hasNoindex = /content="[^"]*noindex/i.test(html);
    const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
    const bodyText = (mainMatch ? mainMatch[1] : '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const words = bodyText ? bodyText.split(' ').length : 0;

    if (h1Count !== 1) errors.push(`SSR ${p}: expected 1 <h1>, got ${h1Count}`);
    if (!hasCanonical) errors.push(`SSR ${p}: missing self-referencing www canonical`);
    if (!hasOrg) errors.push(`SSR ${p}: missing Organization JSON-LD`);
    if (ldErrors > 0) errors.push(`SSR ${p}: ${ldErrors} invalid JSON-LD block(s)`);
    if (hasNoindex) errors.push(`SSR ${p}: unexpected noindex directive on indexable route`);
    if (words < 40) warnings.push(`SSR ${p}: low visible word count (${words})`);

    console.log(
      `  - ${p} | 200 | H1:${h1Count} | words:${words} | LD:${schemaTypes.join(',')} | ldErr:${ldErrors}`,
    );
  }
  console.log('');
} else {
  warnings.push('Skipped SSR smoke check (run npm run build / node scripts/build-vercel-ssr.cjs first)');
}

// 6. Check for placeholder GA4 fetch in index.html
const indexHtmlRaw = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
if (/googletagmanager\.com\/gtag\/js\?id=G-X+/i.test(indexHtmlRaw)) {
  errors.push('index.html still fetches placeholder GA4 measurement ID G-XXXXXXXXXX');
} else {
  console.log('[Analytics] OK: No fake G-XXXXXXXXXX network fetch in index.html\n');
}

// Summary
console.log('=== Audit Summary ===');
console.log(`Errors: ${errors.length} | Warnings: ${warnings.length}`);
if (warnings.length) {
  console.log('Warnings:');
  for (const w of warnings) console.log(`  [WARN] ${w}`);
}
if (errors.length) {
  console.error('Errors:');
  for (const e of errors) console.error(`  [ERROR] ${e}`);
  process.exit(1);
}
console.log('All SEO health checks passed.');
