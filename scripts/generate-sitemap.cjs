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
  // New Clideo, FreeConvert, and Remove.bg Tools (16)
  'add-subtitles-to-video', 'auto-subtitle-generator', 'slideshow-maker', 'loop-video', 'add-text-to-video', 'video-translator',
  'heic-to-jpg', 'webp-to-jpg-png', 'epub-to-pdf', 'svg-to-png', 'mov-to-mp4', 'zip-extractor',
  'background-changer', 'photo-enhancer', 'blur-background', 'object-eraser',
  // New Kapwing-style Video Tools (5)
  'resize-video-reels', 'add-audio-to-video', 'video-editor-timeline', 'meme-generator-pro', 'add-emoji-to-video',
  // New Canva Design Tools (6)
  'youtube-thumbnail-maker', 'poster-maker', 'resume-maker-canva', 'invitation-card-maker', 'logo-maker', 'instagram-post-maker',
  // New Calculator Tools (6)
  'age-calculator', 'emi-loan-calculator', 'bmi-calculator', 'percentage-calculator', 'date-calculator', 'gst-tax-calculator',
  // New QR & Utility Tools (3)
  'barcode-generator', 'url-shortener-display', 'color-picker-palette',
  // New 24 Converter Tools (24)
  'mp3-to-wav', 'wav-to-mp3', 'mp3-to-ogg', 'm4a-to-mp3',
  'png-to-jpg', 'jpg-to-png', 'bmp-to-jpg', 'tiff-to-jpg',
  'mp4-to-avi', 'avi-to-mp4', 'mkv-to-mp4', 'webm-to-mp4',
  'docx-to-txt', 'txt-to-docx', 'xlsx-to-csv', 'csv-to-xlsx',
  'epub-to-mobi', 'mobi-to-epub', 'pdf-to-epub', 'epub-to-txt',
  'zip-viewer', 'rar-viewer', '7z-extractor', 'tar-extractor',
  // New Quillbot Writing Tools (5)
  'paraphraser-rewriter', 'summarizer', 'translator-pro', 'ai-detector-estimate', 'essay-letter-writer',
  // New 30 Tools Batch (YouTube, Social, Developer, SEO, Time)
  'youtube-thumbnail-downloader', 'youtube-title-generator', 'youtube-tag-generator', 'hashtag-generator', 'youtube-channel-id-finder', 'video-duration-calculator',
  'instagram-caption-generator', 'instagram-bio-generator', 'username-generator', 'stylish-font-generator', 'emoji-picker-copy', 'follower-growth-calculator',
  'json-formatter', 'base64-encoder-decoder', 'html-minifier', 'css-minifier', 'js-minifier', 'password-strength-uuid-generator',
  'meta-tag-generator', 'sitemap-generator', 'robots-txt-generator', 'keyword-density-checker', 'backlink-checker', 'website-speed-checker',
  'stopwatch-online', 'countdown-timer-tool', 'world-clock-tool', 'alarm-clock-tool', 'pomodoro-timer-tool', 'random-name-number-picker',
  // New 30 Tools Batch (Health, Finance, Education, Games, Travel)
  'love-calculator', 'calorie-calculator', 'water-intake-calculator', 'sleep-calculator', 'pregnancy-due-date-calculator', 'blood-group-compatibility',
  'sip-calculator', 'fd-calculator', 'ppf-calculator', 'salary-calculator', 'currency-converter', 'gst-discount-calculator',
  'scientific-calculator', 'unit-converter', 'percentage-to-marks-calculator', 'cgpa-to-percentage-calculator', 'table-generator-pahada', 'random-quiz-generator',
  'tic-tac-toe-game', 'memory-game', 'rock-paper-scissors', 'daily-horoscope', 'name-numerology', 'coin-toss-dice-roller',
  'distance-calculator', 'fuel-cost-calculator', 'train-bus-fare-estimator', 'packing-checklist-generator', 'birthday-countdown', 'pincode-ifsc-checker',
  // New 24 Tools Batch (Food, Pet/Baby, Color/Design, Text)
  'recipe-finder-ingredients', 'cooking-unit-converter', 'food-calorie-finder', 'meal-planner', 'expiry-date-calculator', 'baby-food-chart',
  'baby-name-generator', 'pet-name-generator', 'baby-age-calculator', 'pet-age-calculator', 'baby-height-weight-chart', 'pet-food-calculator',
  'color-palette-generator', 'gradient-generator', 'color-contrast-checker', 'image-color-picker', 'random-color-generator', 'hex-to-rgb-converter',
  'remove-extra-spaces', 'find-replace-text',
  // New 18 Tools Batch (Generators, Global IDs, Languages)
  'fake-name-generator', 'fake-address-generator', 'fake-company-name-generator', 'random-quote-generator', 'random-date-generator', 'spin-wheel-decision-maker',
  'global-id-number-checker', 'global-tax-id-checker', 'global-bank-code-checker', 'global-phone-number-checker', 'global-postal-code-checker', 'global-passport-number-checker',
  'global-language-translator', 'language-detector', 'roman-to-hindi-converter', 'hindi-to-roman-converter', 'text-to-speech-40-langs', 'name-in-different-languages',
  // New 42 Tools Batch (Festivals, Sports, Home, Vehicle, Shopping, Weather, Business)
  'festival-calendar-global', 'public-holiday-checker', 'countdown-to-festival', 'zodiac-star-sign-finder', 'chinese-zodiac-finder', 'birthstone-finder',
  'cricket-run-rate-calculator', 'cricket-points-table-maker', 'football-points-table-maker', 'tournament-bracket-maker', 'team-name-generator', 'match-countdown',
  'area-converter-global', 'rent-vs-buy-calculator', 'home-loan-emi-calculator', 'paint-calculator', 'floor-tile-calculator', 'room-size-planner',
  'car-loan-emi-calculator-global', 'bike-loan-emi-calculator', 'mileage-calculator', 'fuel-cost-trip-global', 'speed-converter', 'car-resale-value-estimator',
  'price-per-unit-calculator-global', 'discount-calculator-pro', 'tip-calculator-global', 'split-bill-calculator', 'profit-margin-calculator', 'currency-price-converter-global',
  'temperature-converter-global', 'weather-outfit-suggester', 'wind-chill-calculator', 'heat-index-calculator', 'moon-phase-finder', 'sunrise-sunset-calculator',
  'invoice-generator-global', 'salary-slip-generator', 'quotation-generator', 'business-name-generator', 'visiting-card-maker', 'loan-comparison',
  // New 120 Tools Batch (Music, AI Prompts, Safety, Science, Mega Matrix 2-5)
  'bpm-finder-tap-tempo', 'guitar-tuner', 'metronome', 'song-name-generator', 'lyrics-finder-mood', 'piano-online',
  'ai-prompt-generator', 'ai-image-prompt-generator', 'ai-video-prompt-generator', 'ai-business-idea-generator', 'ai-story-generator', 'ai-caption-hashtag-generator',
  'password-leak-checker', 'link-safety-checker', 'email-format-checker', 'fake-website-checker', 'otp-code-generator', 'secure-note-locker',
  'file-size-converter', 'internet-speed-estimator', 'periodic-table-finder', 'chemical-formula-finder', 'maths-formula-finder', 'science-quiz-generator',
  // Mega Matrix Part 2 (24)
  'gif-to-mp4-pro', 'mp4-to-gif-pro', 'jpg-to-webp', 'png-to-webp',
  'mp3-to-m4a', 'm4a-to-wav', 'wav-to-ogg', 'ogg-to-mp3',
  'mp4-to-mov', 'mov-to-webm', 'mkv-to-avi', 'avi-to-webm',
  'pdf-to-docx-pro', 'docx-to-pdf-pro', 'pdf-to-xlsx-pro', 'xlsx-to-pdf-pro',
  'txt-to-pdf', 'pdf-to-txt-pro', 'html-to-txt', 'md-to-html',
  'zip-to-7z-viewer', '7z-to-zip-viewer', 'rar-extractor-pro', 'tar-viewer-pro',
  // Mega Matrix Part 3 (24)
  'bmp-to-png', 'png-to-bmp', 'tiff-to-png', 'ico-to-png',
  'aac-to-mp3', 'mp3-to-aac', 'flac-to-mp3', 'mp3-to-flac',
  'mp4-to-wmv', 'wmv-to-mp4', 'flv-to-mp4', 'mp4-to-flv',
  'doc-to-pdf', 'pdf-to-doc', 'ppt-to-pdf', 'pdf-to-ppt',
  'xls-to-xlsx', 'xlsx-to-xls', 'csv-to-json', 'json-to-csv',
  'html-to-markdown', 'markdown-to-html', 'json-to-xml', 'xml-to-json',
  // Mega Matrix Part 4 (24)
  'webp-to-png', 'png-to-webp-pro', 'jpg-to-bmp', 'bmp-to-jpg-pro',
  'wav-to-flac', 'flac-to-wav', 'ogg-to-wav', 'wav-to-ogg-pro',
  '3gp-to-mp4', 'mp4-to-3gp', 'mts-to-mp4', 'mp4-to-mts',
  'odt-to-pdf', 'pdf-to-odt', 'rtf-to-pdf', 'pdf-to-rtf',
  'mobi-to-pdf', 'pdf-to-mobi', 'azw3-to-epub', 'epub-to-azw3',
  'yaml-to-json', 'json-to-yaml', 'tsv-to-csv', 'csv-to-tsv',
  // Mega Matrix Part 5 (24)
  'svg-to-jpg', 'jpg-to-svg-trace', 'heic-to-png-pro', 'png-to-heic-view',
  'mp3-to-mp4-audio-video', 'mp4-to-mp3-pro', 'amr-to-mp3', 'mp3-to-amr',
  'mp4-to-gif-mega', 'gif-to-webm', 'webm-to-gif', 'avi-to-gif',
  'html-to-pdf-mega', 'pdf-to-html-mega', 'epub-to-html', 'html-to-epub',
  'ttf-to-woff', 'woff-to-ttf', 'css-to-scss', 'scss-to-css',
  'bin-to-hex', 'hex-to-bin', 'decimal-to-binary', 'binary-to-decimal',
];

function readBlogSlugsFromIndex() {
  const indexPath = path.join(__dirname, '../src/studio/blog/blogIndex.ts');
  const raw = fs.readFileSync(indexPath, 'utf8');
  const slugs = new Set();
  const re = /"slug":\s*"([^"]+)"|slug:\s*'([^']+)'/g;
  let m;
  while ((m = re.exec(raw)) !== null) {
    const val = m[1] || m[2];
    if (val) slugs.add(val);
  }
  return Array.from(slugs);
}

const blogSlugs = readBlogSlugsFromIndex();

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
