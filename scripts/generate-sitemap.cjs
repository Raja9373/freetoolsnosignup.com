const fs = require('fs');
const path = require('path');

const domain = 'https://freetoolsnosignup.com';
const lastmod = new Date().toISOString().split('T')[0];

const languages = [
  'en', 'hi', 'es', 'pt', 'fr', 'de', 'ar', 'id', 'ja', 'ru',
  'bn', 'ta', 'te', 'mr', 'ur', 'pa', 'vi', 'th', 'ko', 'tr',
  'it', 'nl', 'pl', 'uk', 'ro', 'cs', 'hu', 'el', 'he', 'fa',
  'sw', 'ha', 'am', 'ne', 'si', 'km', 'lo', 'my', 'ms', 'tl',
];

const topCountryRoots = [
  'us', 'in', 'br', 'id', 'mx', 'ng', 'pk', 'bd', 'ph', 'eg',
  'tr', 'th', 'vn', 'de', 'fr', 'es', 'it', 'jp', 'kr', 'ru',
];

function localizedUrl(basePath, lang) {
  if (lang === 'en') {
    return `${domain}${basePath}`;
  }
  return basePath === '/' ? `${domain}/${lang}/` : `${domain}/${lang}${basePath}`;
}

const studioPaths = [
  { basePath: '/pdf-studio', priority: '0.95', changefreq: 'weekly' },
  { basePath: '/writing-studio', priority: '0.95', changefreq: 'weekly' },
  { basePath: '/gif-studio', priority: '0.95', changefreq: 'weekly' },
  { basePath: '/notion-studio', priority: '0.95', changefreq: 'weekly' },
];

const infoPages = [
  { basePath: '/about', priority: '0.6', changefreq: 'monthly' },
  { basePath: '/contact', priority: '0.6', changefreq: 'monthly' },
  { basePath: '/privacy', priority: '0.5', changefreq: 'monthly' },
  { basePath: '/terms', priority: '0.5', changefreq: 'monthly' },
];

const toolSlugs = [
  // PDF Studio (35)
  'merge-pdf', 'split-pdf', 'compress-pdf', 'edit-pdf', 'pdf-to-word',
  'word-to-pdf', 'jpg-to-pdf', 'pdf-to-jpg', 'rotate-pdf', 'delete-pages',
  'extract-pages', 'sign-pdf', 'protect-pdf', 'unlock-pdf', 'watermark-pdf',
  'pdf-to-excel', 'pdf-to-ppt', 'pdf-to-text', 'add-page-numbers', 'repair-pdf',
  'ocr-pdf', 'pdf-to-png', 'png-to-pdf', 'grayscale-pdf', 'flatten-pdf',
  'add-header-footer', 'add-watermark-bulk', 'remove-images-pdf', 'extract-images-pdf', 'pdf-to-html',
  'html-to-pdf', 'split-pdf-by-pages', 'split-pdf-by-size', 'merge-pdf-images', 'compare-2-pdfs',
  // Writing & SEO Studio (61)
  'plagiarism-checker', 'paraphrase-tool', 'ai-writer', 'grammar-checker', 'word-counter',
  'article-rewriter', 'text-to-speech', 'ai-detector', 'backlink-checker', 'keyword-density-checker',
  'meta-tag-generator', 'sitemap-generator', 'robots-txt-generator', 'seo-score-checker', 'domain-authority-checker',
  'youtube-title-generator', 'hashtag-generator', 'case-converter', 'lorem-ipsum-generator', 'password-generator',
  'text-summarizer', 'essay-writer', 'email-writer', 'caption-generator', 'story-generator',
  'blog-ideas-generator', 'sentence-rewriter', 'paragraph-rewriter', 'readability-checker', 'tone-checker',
  'keyword-research-tool', 'rank-checker', 'website-speed-checker', 'broken-link-checker', 'xml-sitemap-checker',
  'google-serp-checker', 'page-speed-insights', 'mobile-friendly-test', 'schema-generator', 'open-graph-generator',
  'remove-duplicate-lines', 'sort-text-lines', 'reverse-text', 'random-word-generator', 'fake-name-generator',
  'fake-address-generator', 'text-to-binary', 'binary-to-text', 'url-encoder', 'url-decoder',
  'youtube-thumbnail-downloader', 'youtube-description-generator', 'youtube-tags-generator', 'instagram-caption-generator', 'tiktok-hashtag-generator',
  'twitter-character-counter', 'facebook-post-generator', 'linkedin-post-generator', 'bio-generator', 'qr-code-generator', 'image-to-prompts',
  // GIF & Video Studio (35)
  'video-to-gif', 'gif-maker', 'gif-editor', 'gif-crop', 'gif-resize',
  'gif-compress', 'gif-to-mp4', 'mp4-to-gif', 'video-trimmer', 'video-compressor',
  'video-to-mp3', 'meme-generator', 'add-text-to-gif', 'gif-reverser', 'gif-speed-changer',
  'video-rotator', 'video-merger', 'video-to-webp', 'webp-to-gif', 'screen-recorder',
  'background-remover', 'image-upscaler', 'ai-profile-picture-maker',
  'gif-splitter', 'gif-loop-counter', 'gif-rotate', 'gif-flip', 'gif-to-png',
  'gif-to-jpg', 'gif-boomerang', 'video-speed-changer', 'video-to-jpg', 'video-mute',
  'video-cropper', 'audio-cutter',
  // Notion Studio (11)
  'notion-template-generator', 'notion-page-maker', 'notion-cover-maker', 'todo-list-maker', 'habit-tracker-maker',
  'daily-planner-maker', 'content-calendar-maker', 'resume-template-maker', 'study-planner-maker', 'budget-planner-maker', 'passport-photo-maker',
];

const blogSlugs = [
  // Top 10 PDF Guides
  'how-to-compress-pdf-without-losing-quality',
  'how-to-merge-pdf-files-online-free',
  'how-to-convert-pdf-to-word-free',
  'how-to-sign-pdf-online-free',
  'how-to-split-pdf-into-separate-pages',
  'how-to-protect-pdf-with-password',
  'how-to-convert-jpg-to-pdf-free',
  'how-to-edit-pdf-online-free',
  'how-to-remove-pages-from-pdf',
  'how-to-reduce-pdf-file-size-for-email',
  // Top 10 Writing & SEO Guides
  'how-to-check-plagiarism-free',
  'best-free-paraphrasing-tool-online',
  'how-to-write-seo-friendly-article',
  'how-to-check-website-seo-score',
  'how-to-generate-meta-tags-for-seo',
  'how-to-count-words-in-essay',
  'how-to-remove-ai-detection-from-text',
  'best-youtube-title-generator-free',
  'how-to-generate-hashtags-for-instagram',
  'how-to-write-email-in-1-minute-using-ai',
  // Top 10 GIF & Video Guides
  'how-to-convert-video-to-gif-free',
  'how-to-make-meme-online-free',
  'how-to-compress-gif-without-losing-quality',
  'how-to-convert-gif-to-mp4',
  'how-to-make-webp-animation-free',
  'how-to-trim-video-online-free',
  'how-to-convert-mp4-to-mp3-free',
  'how-to-make-gif-from-images',
  'how-to-change-gif-speed',
  'how-to-resize-gif-for-whatsapp-status',
];

const entries = [];

// 1. Homepage (40 languages = 40 URLs)
for (const lang of languages) {
  entries.push({
    loc: localizedUrl('/', lang),
    basePath: '/',
    priority: lang === 'en' ? '1.0' : '0.9',
    changefreq: 'daily',
    includeAlternates: true,
  });
}

// 2. Top 20 Country Landing Pages (/us/, /in/, /br/, ... = 20 URLs)
for (const cc of topCountryRoots) {
  entries.push({
    loc: `${domain}/${cc}/`,
    basePath: `/country/${cc}`,
    priority: '0.92',
    changefreq: 'weekly',
    includeAlternates: false,
  });
}

// 3. 4 Studio pages (all 40 languages = 160 URLs)
for (const studio of studioPaths) {
  for (const lang of languages) {
    entries.push({
      loc: localizedUrl(studio.basePath, lang),
      basePath: studio.basePath,
      priority: studio.priority,
      changefreq: studio.changefreq,
      includeAlternates: true,
    });
  }
}

// 4. All 142 tools x 40 languages = 5,680 URLs
for (const slug of toolSlugs) {
  const basePath = `/tool/${slug}`;
  for (const lang of languages) {
    entries.push({
      loc: localizedUrl(basePath, lang),
      basePath,
      priority: lang === 'en' ? '0.85' : '0.8',
      changefreq: 'weekly',
      includeAlternates: true,
    });
  }
}

// 5. Blog Homepage (/blog across 40 languages = 40 URLs)
for (const lang of languages) {
  entries.push({
    loc: localizedUrl('/blog', lang),
    basePath: '/blog',
    priority: lang === 'en' ? '0.9' : '0.8',
    changefreq: 'weekly',
    includeAlternates: true,
  });
}

// 6. All 30 SEO Blog Articles x 40 languages = 1,200 URLs
for (const slug of blogSlugs) {
  const basePath = `/blog/${slug}`;
  for (const lang of languages) {
    entries.push({
      loc: localizedUrl(basePath, lang),
      basePath,
      priority: lang === 'en' ? '0.8' : '0.75',
      changefreq: 'monthly',
      includeAlternates: true,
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
    includeAlternates: false,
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
  if (item.includeAlternates) {
    sitemapXml += `    <xhtml:link rel="alternate" hreflang="x-default" href="${localizedUrl(item.basePath, 'en')}" />\n`;
    for (const altLang of languages) {
      sitemapXml += `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${localizedUrl(item.basePath, altLang)}" />\n`;
    }
  }
  sitemapXml += `  </url>\n`;
}

sitemapXml += `</urlset>\n`;

fs.writeFileSync(path.join(__dirname, '../public/sitemap.xml'), sitemapXml, 'utf-8');

const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap>\n    <loc>${domain}/sitemap.xml</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>\n</sitemapindex>\n`;

fs.writeFileSync(path.join(__dirname, '../public/sitemap-index.xml'), sitemapIndexXml, 'utf-8');

console.log(`Generated sitemap.xml with ${entries.length} URLs (${toolSlugs.length} tools x ${languages.length} = ${toolSlugs.length * languages.length} tool URLs + ${blogSlugs.length} blog articles x ${languages.length} = ${blogSlugs.length * languages.length} article URLs + ${languages.length} blog index URLs + ${studioPaths.length * languages.length} studio URLs + ${languages.length} home URLs + ${topCountryRoots.length} country landing URLs + ${infoPages.length} info URLs).`);
