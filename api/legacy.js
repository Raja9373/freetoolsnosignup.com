const VALID_TOOL_SLUGS = new Set([
  'merge-pdf', 'split-pdf', 'compress-pdf', 'edit-pdf', 'pdf-to-word',
  'word-to-pdf', 'jpg-to-pdf', 'pdf-to-jpg', 'rotate-pdf', 'delete-pages',
  'extract-pages', 'sign-pdf', 'protect-pdf', 'unlock-pdf', 'watermark-pdf',
  'pdf-to-excel', 'pdf-to-ppt', 'pdf-to-text', 'add-page-numbers', 'repair-pdf',
  'ocr-pdf', 'pdf-to-png', 'png-to-pdf', 'grayscale-pdf', 'flatten-pdf',
  'add-header-footer', 'add-watermark-bulk', 'remove-images-pdf', 'extract-images-pdf', 'pdf-to-html',
  'html-to-pdf', 'split-pdf-by-pages', 'split-pdf-by-size', 'merge-pdf-images', 'compare-2-pdfs',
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
  'video-to-gif', 'gif-maker', 'gif-editor', 'gif-crop', 'gif-resize',
  'gif-compress', 'gif-to-mp4', 'mp4-to-gif', 'video-trimmer', 'video-compressor',
  'video-to-mp3', 'meme-generator', 'add-text-to-gif', 'gif-reverser', 'gif-speed-changer',
  'video-rotator', 'video-merger', 'video-to-webp', 'webp-to-gif', 'screen-recorder',
  'background-remover', 'image-upscaler', 'ai-profile-picture-maker',
  'gif-splitter', 'gif-loop-counter', 'gif-rotate', 'gif-flip', 'gif-to-png',
  'gif-to-jpg', 'gif-boomerang', 'video-speed-changer', 'video-to-jpg', 'video-mute',
  'video-cropper', 'audio-cutter',
  'notion-template-generator', 'notion-page-maker', 'notion-cover-maker', 'todo-list-maker', 'habit-tracker-maker',
  'daily-planner-maker', 'content-calendar-maker', 'resume-template-maker', 'study-planner-maker', 'budget-planner-maker', 'passport-photo-maker',
]);

const TOOL_SLUG_ALIASES = {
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

const VALID_LANGS = new Set([
  'en', 'hi', 'es', 'pt', 'fr', 'de', 'ar', 'id', 'ja', 'ru',
  'bn', 'ta', 'te', 'mr', 'ur', 'pa', 'vi', 'th', 'ko', 'tr',
  'it', 'nl', 'pl', 'uk', 'ro', 'cs', 'hu', 'el', 'he', 'fa',
  'sw', 'ha', 'am', 'ne', 'si', 'km', 'lo', 'my', 'ms', 'tl',
]);

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sendGoneResponse(res, rawPath) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
  res.statusCode = 410;
  res.end(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>410 Gone — freetoolsnosignup.com</title>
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
    <div class="badge">410 Gone</div>
    <h1>This legacy page has been permanently removed</h1>
    <p>The URL <code>${escapeHtml(rawPath)}</code> is no longer available on freetoolsnosignup.com. Visit our homepage to access 142 free browser-based tools with zero signup.</p>
    <a class="btn" href="https://www.freetoolsnosignup.com/">Go to freetoolsnosignup.com</a>
  </div>
</body>
</html>`);
}

export default function handler(req, res) {
  const kind = typeof req.query?.kind === 'string' ? req.query.kind : 'gone';
  const rawLang = typeof req.query?.lang === 'string' ? req.query.lang.toLowerCase() : '';
  const rawSlug = typeof req.query?.slug === 'string' ? req.query.slug : '';

  const cleanSlug = rawSlug.split('?')[0].replace(/\/+$/, '').replace(/\.html$/i, '').toLowerCase();
  const resolvedSlug = TOOL_SLUG_ALIASES[cleanSlug] || cleanSlug;
  const langPrefix = rawLang && VALID_LANGS.has(rawLang) && rawLang !== 'en' ? `/${rawLang}` : '';

  if ((kind === 'tools' || kind === 'tool') && resolvedSlug && VALID_TOOL_SLUGS.has(resolvedSlug)) {
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.writeHead(301, {
      Location: `https://www.freetoolsnosignup.com${langPrefix}/tool/${resolvedSlug}`,
    });
    res.end();
    return;
  }

  sendGoneResponse(res, req.url || `/${cleanSlug}`);
}
