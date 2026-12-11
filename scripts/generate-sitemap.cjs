const fs = require('fs');
const path = require('path');

const domain = 'https://www.freetoolsnosignup.com';
const lastmod = new Date().toISOString().split('T')[0];

const languages = [
  'en', 'hi', 'es', 'pt', 'fr', 'de', 'ar', 'id', 'ja', 'ru',
  'bn', 'ta', 'te', 'mr', 'ur', 'pa', 'vi', 'th', 'ko', 'tr',
  'it', 'nl', 'pl', 'uk', 'ro', 'cs', 'hu', 'el', 'he', 'fa',
  'sw', 'ha', 'am', 'ne', 'si', 'km', 'lo', 'my', 'ms', 'tl',
];

const topCountryRoots = [
  'us', 'in', 'br', 'id', 'mx', 'ng', 'pk', 'bd', 'ph', 'eg',
  'tr', 'th', 'de', 'fr', 'es', 'it', 'jp', 'kr', 'ru',
];

function localizedUrl(basePath, lang) {
  if (lang === 'en') {
    return `${domain}${basePath}`;
  }
  return basePath === '/' ? `${domain}/${lang}/` : `${domain}/${lang}${basePath}`;
}

const studioPaths = [
  { basePath: '/pdf-studio', priority: '0.95', changefreq: 'weekly' },
  { basePath: '/image-studio', priority: '0.95', changefreq: 'weekly' },
  { basePath: '/video-studio', priority: '0.95', changefreq: 'weekly' },
  { basePath: '/audio-studio', priority: '0.95', changefreq: 'weekly' },
  { basePath: '/writing-studio', priority: '0.95', changefreq: 'weekly' },
  { basePath: '/converter-studio', priority: '0.95', changefreq: 'weekly' },
  { basePath: '/calculator-studio', priority: '0.95', changefreq: 'weekly' },
  { basePath: '/dev-studio', priority: '0.95', changefreq: 'weekly' },
  { basePath: '/business-studio', priority: '0.95', changefreq: 'weekly' },
  { basePath: '/fun-studio', priority: '0.95', changefreq: 'weekly' },
];

const infoPages = [
  { basePath: '/about', priority: '0.6', changefreq: 'monthly' },
  { basePath: '/contact', priority: '0.6', changefreq: 'monthly' },
  { basePath: '/privacy', priority: '0.5', changefreq: 'monthly' },
  { basePath: '/terms', priority: '0.5', changefreq: 'monthly' },
];

const LEAKED_KEYWORD_RE = /^keyword-(?!research$|density$|planner$|generator$|finder$|tracker$|checker$|tool$)[a-z0-9]{8}$/i;

function readToolSlugsFromCatalog() {
  const catalogPath = path.join(__dirname, '../src/studio/toolsCatalog.ts');
  const raw = fs.readFileSync(catalogPath, 'utf8');
  const slugs = new Set();
  const re = /\bslug:\s*'([a-z0-9-]+)'/g;
  let m;
  while ((m = re.exec(raw)) !== null) {
    const val = m[1];
    if (val && !LEAKED_KEYWORD_RE.test(val)) {
      slugs.add(val);
    }
  }
  return Array.from(slugs);
}

function readBlogSlugsFromIndex() {
  const indexPath = path.join(__dirname, '../src/studio/blog/blogIndex.ts');
  const raw = fs.readFileSync(indexPath, 'utf8');
  const slugs = new Set();
  const re = /"slug":\s*"([^"]+)"|slug:\s*'([^']+)'/g;
  let m;
  while ((m = re.exec(raw)) !== null) {
    const val = m[1] || m[2];
    if (val && !LEAKED_KEYWORD_RE.test(val)) slugs.add(val);
  }
  return Array.from(slugs);
}

const toolSlugs = readToolSlugsFromCatalog();
const blogSlugs = readBlogSlugsFromIndex();

const priorityLanguages = [
  'en', 'fr', 'de', 'es', 'pt', 'ru', 'ja', 'ar', 'nl', 'pl',
  'it', 'tr', 'vi', 'uk', 'cs', 'ko', 'hi', 'id', 'th',
];

const regionalHreflangExtras = [
  ['fr-FR', 'fr'],
  ['de-DE', 'de'],
  ['es-ES', 'es'],
  ['es-MX', 'es'],
  ['ja-JP', 'ja'],
  ['ru-RU', 'ru'],
  ['pt-BR', 'pt'],
];

const regionalHubs = [
  { path: '/fr/outils-gratuits-sans-inscription', hreflangs: ['fr', 'fr-FR'] },
  { path: '/de/kostenlose-online-tools-ohne-anmeldung', hreflangs: ['de', 'de-DE'] },
  { path: '/es/herramientas-gratis-sin-registro', hreflangs: ['es', 'es-ES', 'es-MX'] },
  { path: '/ja/muryou-online-tools-touroku-fuyou', hreflangs: ['ja', 'ja-JP'] },
  { path: '/ru/besplatnye-onlayn-instrumenty-bez-registracii', hreflangs: ['ru', 'ru-RU'] },
  { path: '/pt/ferramentas-gratis-sem-cadastro', hreflangs: ['pt', 'pt-BR'] },
];

const regionalHubAlternates = [
  { hreflang: 'x-default', href: `${domain}/` },
  ...regionalHubs.flatMap((hub) =>
    hub.hreflangs.map((code) => ({ hreflang: code, href: `${domain}${hub.path}` })),
  ),
];

const tier1FinanceToolSlugs = [
  'emi-loan-calculator',
  'home-loan-emi-calculator',
  'car-loan-emi-calculator-global',
  'sip-calculator',
  'salary-calculator',
  'gst-tax-calculator',
  'invoice-generator-global',
  'salary-slip-generator',
  'global-tax-id-checker',
];

const tier1FinancePaths = new Set([
  '/calculator-studio',
  '/business-studio',
  ...tier1FinanceToolSlugs.map((slug) => `/tool/${slug}`),
]);

const topHighRpmToolSlugs = new Set([
  'seo-score-checker', 'google-serp-checker', 'keyword-research-tool',
  'backlink-checker', 'rank-checker', 'website-speed-checker', 'domain-authority-checker',
  'gif-maker', 'gif-to-mp4', 'gif-compress', 'screen-recorder', 'video-to-mp3',
  'delete-pages', 'sign-pdf', 'ocr-pdf', 'pdf-to-word', 'merge-pdf', 'split-pdf', 'compare-2-pdfs',
  ...tier1FinanceToolSlugs,
  'resume-builder-pro',
  'ai-detector', 'plagiarism-checker', 'paraphrase-tool', 'essay-writer',
  'resume-template-maker', 'todo-list-maker', 'daily-planner-maker', 'budget-planner-maker',
]);

const entries = [];

// 1. Homepage (all 40 languages = 40 URLs with full 40-language + regional alternates)
for (const lang of languages) {
  entries.push({
    loc: localizedUrl('/', lang),
    basePath: '/',
    priority: lang === 'en' ? '1.0' : '0.9',
    changefreq: 'daily',
    alternateLangs: languages,
  });
}

// 1b. Dedicated High-RPM International Landing Hubs (FR, DE, ES, JA, RU, PT) with reciprocal regional hreflang
for (const hub of regionalHubs) {
  entries.push({
    loc: `${domain}${hub.path}`,
    basePath: hub.path,
    priority: '0.96',
    changefreq: 'weekly',
    alternateLangs: null,
    customAlternates: regionalHubAlternates,
  });
}

// 2. Canonical Top Country Root Landing Pages (/us/, /in/, /br/, ... — excludes thin /country/[code] routes)
for (const cc of topCountryRoots) {
  entries.push({
    loc: `${domain}/${cc}/`,
    basePath: `/${cc}/`,
    priority: '0.92',
    changefreq: 'weekly',
    alternateLangs: null,
  });
}

// 3. All 10 Studio pages x 19 priority languages = 190 URLs
for (const studio of studioPaths) {
  for (const lang of priorityLanguages) {
    entries.push({
      loc: localizedUrl(studio.basePath, lang),
      basePath: studio.basePath,
      priority: studio.priority,
      changefreq: studio.changefreq,
      alternateLangs: priorityLanguages,
    });
  }
}

// 4. All unique tools from toolsCatalog.ts x 19 priority languages
for (const slug of toolSlugs) {
  const basePath = `/tool/${slug}`;
  const isHighRpm = topHighRpmToolSlugs.has(slug);
  for (const lang of priorityLanguages) {
    entries.push({
      loc: localizedUrl(basePath, lang),
      basePath,
      priority: isHighRpm ? (lang === 'en' ? '0.95' : '0.9') : (lang === 'en' ? '0.85' : '0.8'),
      changefreq: 'weekly',
      alternateLangs: isHighRpm ? priorityLanguages : null,
    });
  }
}

// 5. Blog Homepage (/blog across 19 priority languages)
for (const lang of priorityLanguages) {
  entries.push({
    loc: localizedUrl('/blog', lang),
    basePath: '/blog',
    priority: lang === 'en' ? '0.9' : '0.8',
    changefreq: 'weekly',
    alternateLangs: priorityLanguages,
  });
}

// 6. All SEO Blog Articles x 19 priority languages
for (const slug of blogSlugs) {
  const basePath = `/blog/${slug}`;
  for (const lang of priorityLanguages) {
    entries.push({
      loc: localizedUrl(basePath, lang),
      basePath,
      priority: lang === 'en' ? '0.85' : '0.8',
      changefreq: 'monthly',
      alternateLangs: priorityLanguages,
    });
  }
}

// 7. Core Legal / Info Pages
for (const page of infoPages) {
  entries.push({
    loc: localizedUrl(page.basePath, 'en'),
    basePath: page.basePath,
    priority: page.priority,
    changefreq: page.changefreq,
    alternateLangs: null,
  });
}

let sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
sitemapXml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n`;

for (const item of entries) {
  sitemapXml += `  <url>\n`;
  sitemapXml += `    <loc>${item.loc}</loc>\n`;
  sitemapXml += `    <lastmod>${lastmod}</lastmod>\n`;
  sitemapXml += `    <changefreq>${item.changefreq}</changefreq>\n`;
  sitemapXml += `    <priority>${item.priority}</priority>\n`;
  if (item.customAlternates) {
    for (const alt of item.customAlternates) {
      sitemapXml += `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}" />\n`;
    }
  } else if (item.alternateLangs) {
    const langSet = new Set(item.alternateLangs);
    const isTier1Finance = tier1FinancePaths.has(item.basePath);
    sitemapXml += `    <xhtml:link rel="alternate" hreflang="x-default" href="${localizedUrl(item.basePath, 'en')}" />\n`;
    if (langSet.has('en')) {
      sitemapXml += `    <xhtml:link rel="alternate" hreflang="en-US" href="${localizedUrl(item.basePath, 'en')}" />\n`;
      sitemapXml += `    <xhtml:link rel="alternate" hreflang="en-GB" href="${localizedUrl(item.basePath, isTier1Finance && langSet.has('uk') ? 'uk' : 'en')}" />\n`;
    }
    for (const altLang of item.alternateLangs) {
      sitemapXml += `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${localizedUrl(item.basePath, altLang)}" />\n`;
    }
    for (const [regionalCode, baseLang] of regionalHreflangExtras) {
      if (langSet.has(baseLang)) {
        sitemapXml += `    <xhtml:link rel="alternate" hreflang="${regionalCode}" href="${localizedUrl(item.basePath, baseLang)}" />\n`;
      }
    }
  }
  sitemapXml += `  </url>\n`;
}

sitemapXml += `</urlset>\n`;

fs.writeFileSync(path.join(__dirname, '../public/sitemap.xml'), sitemapXml, 'utf-8');

const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap>\n    <loc>${domain}/sitemap.xml</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>\n</sitemapindex>\n`;

fs.writeFileSync(path.join(__dirname, '../public/sitemap-index.xml'), sitemapIndexXml, 'utf-8');

console.log(`Generated sitemap.xml with ${entries.length} URLs (${regionalHubs.length} regional hubs + ${toolSlugs.length} unique tools x ${priorityLanguages.length} langs + ${blogSlugs.length} blog articles x ${priorityLanguages.length} langs + ${studioPaths.length} studios x ${priorityLanguages.length} langs + ${languages.length} home URLs + ${topCountryRoots.length} country roots + ${infoPages.length} info URLs).`);

