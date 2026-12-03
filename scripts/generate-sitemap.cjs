const fs = require('fs');
const path = require('path');

const domain = 'https://freetoolsnosignup.com';
const lastmod = new Date().toISOString().split('T')[0];

const corePages = [
  { loc: `${domain}/`, priority: '1.0', changefreq: 'daily' },
  { loc: `${domain}/pdf-studio`, priority: '0.95', changefreq: 'weekly' },
  { loc: `${domain}/writing-studio`, priority: '0.95', changefreq: 'weekly' },
  { loc: `${domain}/gif-studio`, priority: '0.95', changefreq: 'weekly' },
  { loc: `${domain}/about`, priority: '0.6', changefreq: 'monthly' },
  { loc: `${domain}/contact`, priority: '0.6', changefreq: 'monthly' },
  { loc: `${domain}/privacy`, priority: '0.5', changefreq: 'monthly' },
  { loc: `${domain}/terms`, priority: '0.5', changefreq: 'monthly' },
];

const toolSlugs = [
  // PDF Studio (20)
  'merge-pdf', 'split-pdf', 'compress-pdf', 'edit-pdf', 'pdf-to-word',
  'word-to-pdf', 'jpg-to-pdf', 'pdf-to-jpg', 'rotate-pdf', 'delete-pages',
  'extract-pages', 'sign-pdf', 'protect-pdf', 'unlock-pdf', 'watermark-pdf',
  'pdf-to-excel', 'pdf-to-ppt', 'pdf-to-text', 'add-page-numbers', 'repair-pdf',
  // Writing & SEO Studio (20)
  'plagiarism-checker', 'paraphrase-tool', 'ai-writer', 'grammar-checker', 'word-counter',
  'article-rewriter', 'text-to-speech', 'ai-detector', 'backlink-checker', 'keyword-density-checker',
  'meta-tag-generator', 'sitemap-generator', 'robots-txt-generator', 'seo-score-checker', 'domain-authority-checker',
  'youtube-title-generator', 'hashtag-generator', 'case-converter', 'lorem-ipsum-generator', 'password-generator',
  // GIF & Video Studio (20)
  'video-to-gif', 'gif-maker', 'gif-editor', 'gif-crop', 'gif-resize',
  'gif-compress', 'gif-to-mp4', 'mp4-to-gif', 'video-trimmer', 'video-compressor',
  'video-to-mp3', 'meme-generator', 'add-text-to-gif', 'gif-reverser', 'gif-speed-changer',
  'video-rotator', 'video-merger', 'video-to-webp', 'webp-to-gif', 'screen-recorder',
];

const toolUrls = toolSlugs.map((slug) => ({
  loc: `${domain}/tool/${slug}`,
  priority: '0.85',
  changefreq: 'weekly',
}));

const allUrls = [...corePages, ...toolUrls];

let sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
for (const item of allUrls) {
  sitemapXml += `  <url>\n    <loc>${item.loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${item.changefreq}</changefreq>\n    <priority>${item.priority}</priority>\n  </url>\n`;
}
sitemapXml += `</urlset>\n`;

fs.writeFileSync(path.join(__dirname, '../public/sitemap.xml'), sitemapXml, 'utf-8');

const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap>\n    <loc>${domain}/sitemap.xml</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>\n</sitemapindex>\n`;

fs.writeFileSync(path.join(__dirname, '../public/sitemap-index.xml'), sitemapIndexXml, 'utf-8');
console.log(`Generated clean sitemap with ${allUrls.length} URLs (8 core pages + 60 verified tools).`);
