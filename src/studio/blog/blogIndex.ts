import type { LangCode } from '../i18n';
import type { StudioId } from '../toolsCatalog';

export type BlogCategory = 'pdf' | 'writing' | 'gif';

export interface BlogArticleMeta {
  id: number;
  slug: string;
  category: BlogCategory;
  title: string;
  metaDescription: string;
  summary: string;
  mainToolSlug: string;
  mainToolName: string;
  relatedToolSlugs: [string, string];
  readMinutes: number;
  updatedDate: string;
}

export const BLOG_ARTICLES: BlogArticleMeta[] = [
  // =========================================================================
  // TOP 10 PDF ARTICLES
  // =========================================================================
  {
    id: 1,
    slug: 'how-to-compress-pdf-without-losing-quality',
    category: 'pdf',
    title: 'How to Compress PDF Without Losing Quality',
    metaDescription: 'Learn how to compress PDF files online free without losing sharp text or images. Fast browser-based compression with zero signup.',
    summary: 'Shrink large PDF documents for uploads and portals in seconds while keeping fonts crisp and graphics easy to read.',
    mainToolSlug: 'compress-pdf',
    mainToolName: 'Compress PDF',
    relatedToolSlugs: ['split-pdf-by-size', 'remove-images-pdf'],
    readMinutes: 5,
    updatedDate: '2026-12-01',
  },
  {
    id: 2,
    slug: 'how-to-merge-pdf-files-online-free',
    category: 'pdf',
    title: 'How to Merge PDF Files Online Free',
    metaDescription: 'Combine two or more PDF documents into one clean file online free. Arrange page order right in your browser with no signup.',
    summary: 'Join contracts, invoices, notes, and scanned pages into a single organized PDF file without installing heavy software.',
    mainToolSlug: 'merge-pdf',
    mainToolName: 'Merge PDF',
    relatedToolSlugs: ['merge-pdf-images', 'add-page-numbers'],
    readMinutes: 5,
    updatedDate: '2026-12-01',
  },
  {
    id: 3,
    slug: 'how-to-convert-pdf-to-word-free',
    category: 'pdf',
    title: 'How to Convert PDF to Word Free',
    metaDescription: 'Convert PDF documents into editable Word files online free without signup or email verification. Fast local browser processing.',
    summary: 'Extract structured paragraphs and tables from static PDFs into editable Word documents without retyping a single line.',
    mainToolSlug: 'pdf-to-word',
    mainToolName: 'PDF to Word',
    relatedToolSlugs: ['word-to-pdf', 'ocr-pdf'],
    readMinutes: 5,
    updatedDate: '2026-12-01',
  },
  {
    id: 4,
    slug: 'how-to-sign-pdf-online-free',
    category: 'pdf',
    title: 'How to Sign PDF Online Free',
    metaDescription: 'Add your signature to PDF forms and agreements online free in seconds. No account required and files never leave your browser.',
    summary: 'Place clean electronic signatures directly onto leases, offer letters, and permission forms from your laptop or phone.',
    mainToolSlug: 'sign-pdf',
    mainToolName: 'Sign PDF',
    relatedToolSlugs: ['flatten-pdf', 'protect-pdf'],
    readMinutes: 4,
    updatedDate: '2026-12-01',
  },
  {
    id: 5,
    slug: 'how-to-split-pdf-into-separate-pages',
    category: 'pdf',
    title: 'How to Split PDF Into Separate Pages',
    metaDescription: 'Split a multi-page PDF into individual pages or custom page ranges online free without signup. Instant ZIP download.',
    summary: 'Break large reports, chapters, and scanned packets into clean individual PDF files or exact page batches.',
    mainToolSlug: 'split-pdf',
    mainToolName: 'Split PDF',
    relatedToolSlugs: ['split-pdf-by-pages', 'extract-pages'],
    readMinutes: 5,
    updatedDate: '2026-12-01',
  },
  {
    id: 6,
    slug: 'how-to-protect-pdf-with-password',
    category: 'pdf',
    title: 'How to Protect PDF With Password',
    metaDescription: 'Lock confidential PDF documents with strong encryption online free. Protect financial records and private forms with no signup.',
    summary: 'Secure sensitive bank statements, client records, and HR files with reliable password protection before sharing.',
    mainToolSlug: 'protect-pdf',
    mainToolName: 'Protect PDF',
    relatedToolSlugs: ['unlock-pdf', 'watermark-pdf'],
    readMinutes: 5,
    updatedDate: '2026-12-01',
  },
  {
    id: 7,
    slug: 'how-to-convert-jpg-to-pdf-free',
    category: 'pdf',
    title: 'How to Convert JPG to PDF Free',
    metaDescription: 'Turn JPG and JPEG photos into one clean PDF document online free. Preserve sharpness with zero watermarks or registration.',
    summary: 'Combine camera scans, receipts, IDs, and study notes stored as JPG photos into a single printable PDF.',
    mainToolSlug: 'jpg-to-pdf',
    mainToolName: 'JPG to PDF',
    relatedToolSlugs: ['png-to-pdf', 'merge-pdf-images'],
    readMinutes: 4,
    updatedDate: '2026-12-01',
  },
  {
    id: 8,
    slug: 'how-to-edit-pdf-online-free',
    category: 'pdf',
    title: 'How to Edit PDF Online Free',
    metaDescription: 'Edit PDF documents online free by adding text, notes, headers, and dates right in your browser without creating an account.',
    summary: 'Fill out forms, add missing labels, insert review notes, and update PDF pages directly inside any modern browser.',
    mainToolSlug: 'edit-pdf',
    mainToolName: 'Edit PDF',
    relatedToolSlugs: ['add-header-footer', 'sign-pdf'],
    readMinutes: 5,
    updatedDate: '2026-12-01',
  },
  {
    id: 9,
    slug: 'how-to-remove-pages-from-pdf',
    category: 'pdf',
    title: 'How to Remove Pages From PDF',
    metaDescription: 'Delete unwanted blank, cover, or extra pages from any PDF online free without signup. Fast browser-native editing.',
    summary: 'Clean up bloated slide decks and scanned packets by stripping blank or outdated pages in a few clicks.',
    mainToolSlug: 'delete-pages',
    mainToolName: 'Delete Pages',
    relatedToolSlugs: ['extract-pages', 'rotate-pdf'],
    readMinutes: 4,
    updatedDate: '2026-12-01',
  },
  {
    id: 10,
    slug: 'how-to-reduce-pdf-file-size-for-email',
    category: 'pdf',
    title: 'How to Reduce PDF File Size for Email',
    metaDescription: 'Shrink oversized PDF attachments under 10 MB or 25 MB email limits online free. Keep text readable with no signup required.',
    summary: 'Get oversized PDF resumes, portfolios, and forms safely under strict Gmail, Outlook, and portal attachment caps.',
    mainToolSlug: 'compress-pdf',
    mainToolName: 'Compress PDF',
    relatedToolSlugs: ['split-pdf-by-size', 'grayscale-pdf'],
    readMinutes: 5,
    updatedDate: '2026-12-01',
  },

  // =========================================================================
  // TOP 10 WRITING / SEO ARTICLES
  // =========================================================================
  {
    id: 11,
    slug: 'how-to-check-plagiarism-free',
    category: 'writing',
    title: 'How to Check Plagiarism Free',
    metaDescription: 'Check essays, blog drafts, and assignments for duplicate phrases and text overlap online free with zero word caps or signup.',
    summary: 'Spot accidental phrase overlap and repeated sentences before submitting assignments or publishing client articles.',
    mainToolSlug: 'plagiarism-checker',
    mainToolName: 'Plagiarism Checker',
    relatedToolSlugs: ['paraphrase-tool', 'word-counter'],
    readMinutes: 5,
    updatedDate: '2026-12-01',
  },
  {
    id: 12,
    slug: 'best-free-paraphrasing-tool-online',
    category: 'writing',
    title: 'Best Free Paraphrasing Tool Online',
    metaDescription: 'Rewrite sentences and paragraphs clearly in standard, formal, or simple tone online free without limits or signup.',
    summary: 'Refresh repetitive drafts, tighten unclear phrasing, and adapt your writing tone across essays, emails, and articles.',
    mainToolSlug: 'paraphrase-tool',
    mainToolName: 'Paraphrase Tool',
    relatedToolSlugs: ['sentence-rewriter', 'paragraph-rewriter'],
    readMinutes: 5,
    updatedDate: '2026-12-01',
  },
  {
    id: 13,
    slug: 'how-to-write-seo-friendly-article',
    category: 'writing',
    title: 'How to Write SEO Friendly Article',
    metaDescription: 'Learn how to structure, optimize, and score an SEO-friendly article that ranks on Google using free browser SEO tools.',
    summary: 'Follow a repeatable workflow covering search intent, headings, keyword balance, readability, and clean on-page checks.',
    mainToolSlug: 'seo-score-checker',
    mainToolName: 'SEO Score Checker',
    relatedToolSlugs: ['keyword-density-checker', 'readability-checker'],
    readMinutes: 6,
    updatedDate: '2026-12-01',
  },
  {
    id: 14,
    slug: 'how-to-check-website-seo-score',
    category: 'writing',
    title: 'How to Check Website SEO Score',
    metaDescription: 'Run a fast on-page SEO score audit on your title, meta description, keywords, domain signals, and speed without paid subscriptions.',
    summary: 'Identify missing title length, weak meta copy, broken links, and speed bottlenecks holding your web pages back.',
    mainToolSlug: 'seo-score-checker',
    mainToolName: 'SEO Score Checker',
    relatedToolSlugs: ['domain-authority-checker', 'page-speed-insights'],
    readMinutes: 5,
    updatedDate: '2026-12-01',
  },
  {
    id: 15,
    slug: 'how-to-generate-meta-tags-for-seo',
    category: 'writing',
    title: 'How to Generate Meta Tags for SEO',
    metaDescription: 'Create clean HTML meta titles, descriptions, canonical URLs, and Open Graph tags online free to boost click-through rates.',
    summary: 'Build error-free search snippet tags and social preview cards that make your pages stand out in Google results.',
    mainToolSlug: 'meta-tag-generator',
    mainToolName: 'Meta Tag Generator',
    relatedToolSlugs: ['open-graph-generator', 'google-serp-checker'],
    readMinutes: 5,
    updatedDate: '2026-12-01',
  },
  {
    id: 16,
    slug: 'how-to-count-words-in-essay',
    category: 'writing',
    title: 'How to Count Words in Essay',
    metaDescription: 'Count exact words, characters, paragraphs, sentences, and reading time in any essay online free without account signup.',
    summary: 'Hit strict university, scholarship, and editorial word targets accurately with live reading and speaking time estimates.',
    mainToolSlug: 'word-counter',
    mainToolName: 'Word Counter',
    relatedToolSlugs: ['readability-checker', 'grammar-checker'],
    readMinutes: 4,
    updatedDate: '2026-12-01',
  },
  {
    id: 17,
    slug: 'how-to-remove-ai-detection-from-text',
    category: 'writing',
    title: 'How to Remove AI Detection From Text',
    metaDescription: 'Spot robotic AI phrasing patterns, vary sentence burstiness, and make drafts sound genuinely human using free browser tools.',
    summary: 'Replace stiff template phrases with varied sentence lengths and authentic human cadence that reads naturally.',
    mainToolSlug: 'ai-detector',
    mainToolName: 'AI Detector',
    relatedToolSlugs: ['paraphrase-tool', 'tone-checker'],
    readMinutes: 5,
    updatedDate: '2026-12-01',
  },
  {
    id: 18,
    slug: 'best-youtube-title-generator-free',
    category: 'writing',
    title: 'Best YouTube Title Generator Free',
    metaDescription: 'Create high-click YouTube video titles, tags, and SEO descriptions online free with no signup or daily credit limits.',
    summary: 'Turn any video topic into curiosity-driven, search-friendly YouTube headlines that lift impressions and click rates.',
    mainToolSlug: 'youtube-title-generator',
    mainToolName: 'YouTube Title Generator',
    relatedToolSlugs: ['youtube-description-generator', 'youtube-tags-generator'],
    readMinutes: 5,
    updatedDate: '2026-12-01',
  },
  {
    id: 19,
    slug: 'how-to-generate-hashtags-for-instagram',
    category: 'writing',
    title: 'How to Generate Hashtags for Instagram',
    metaDescription: 'Find relevant broad and niche hashtags for Instagram Reels and posts online free to expand reach without signup.',
    summary: 'Pair balanced niche and discovery tags with scroll-stopping captions to reach the right Instagram audience organically.',
    mainToolSlug: 'hashtag-generator',
    mainToolName: 'Hashtag Generator',
    relatedToolSlugs: ['instagram-caption-generator', 'tiktok-hashtag-generator'],
    readMinutes: 4,
    updatedDate: '2026-12-01',
  },
  {
    id: 20,
    slug: 'how-to-write-email-in-1-minute-using-ai',
    category: 'writing',
    title: 'How to Write Email in 1 Minute Using AI',
    metaDescription: 'Draft clear business, follow-up, apology, and cold outreach emails in under a minute online free with zero registration.',
    summary: 'Skip staring at blank drafts and generate polite, clear subject lines and email bodies tailored to any recipient.',
    mainToolSlug: 'email-writer',
    mainToolName: 'Email Writer',
    relatedToolSlugs: ['ai-writer', 'tone-checker'],
    readMinutes: 4,
    updatedDate: '2026-12-01',
  },

  // =========================================================================
  // TOP 10 GIF / VIDEO ARTICLES
  // =========================================================================
  {
    id: 21,
    slug: 'how-to-convert-video-to-gif-free',
    category: 'gif',
    title: 'How to Convert Video to GIF Free',
    metaDescription: 'Turn MP4, WebM, and phone video clips into smooth looping GIFs right in your browser free with no watermark or signup.',
    summary: 'Pick the best moment from any clip and turn it into a lightweight looping GIF ready for chats and social posts.',
    mainToolSlug: 'video-to-gif',
    mainToolName: 'Video to GIF',
    relatedToolSlugs: ['mp4-to-gif', 'gif-compress'],
    readMinutes: 5,
    updatedDate: '2026-12-01',
  },
  {
    id: 22,
    slug: 'how-to-make-meme-online-free',
    category: 'gif',
    title: 'How to Make Meme Online Free',
    metaDescription: 'Create bold top-and-bottom text memes from images or GIFs in your browser online free without watermarks or accounts.',
    summary: 'Add punchy classic captions to reaction photos and looping GIFs in seconds with crisp download quality.',
    mainToolSlug: 'meme-generator',
    mainToolName: 'Meme Generator',
    relatedToolSlugs: ['add-text-to-gif', 'gif-crop'],
    readMinutes: 4,
    updatedDate: '2026-12-01',
  },
  {
    id: 23,
    slug: 'how-to-compress-gif-without-losing-quality',
    category: 'gif',
    title: 'How to Compress GIF Without Losing Quality',
    metaDescription: 'Reduce heavy animated GIF file sizes for Discord, Slack, and blogs online free while keeping smooth motion and crisp colors.',
    summary: 'Cut megabytes off oversized animations by tuning frame cadence and dimensions right inside your browser.',
    mainToolSlug: 'gif-compress',
    mainToolName: 'GIF Compress',
    relatedToolSlugs: ['gif-resize', 'gif-to-mp4'],
    readMinutes: 5,
    updatedDate: '2026-12-01',
  },
  {
    id: 24,
    slug: 'how-to-convert-gif-to-mp4',
    category: 'gif',
    title: 'How to Convert GIF to MP4',
    metaDescription: 'Convert heavy animated GIF files into fast-loading MP4 video files online free for Instagram, WhatsApp, and web performance.',
    summary: 'Turn bulky GIFs into smooth mobile-ready video clips that upload faster and look cleaner on every platform.',
    mainToolSlug: 'gif-to-mp4',
    mainToolName: 'GIF to MP4',
    relatedToolSlugs: ['video-compressor', 'mp4-to-gif'],
    readMinutes: 4,
    updatedDate: '2026-12-01',
  },
  {
    id: 25,
    slug: 'how-to-make-webp-animation-free',
    category: 'gif',
    title: 'How to Make WebP Animation Free',
    metaDescription: 'Create crisp, lightweight WebP visuals and animations from video clips online free for faster websites and better Core Web Vitals.',
    summary: 'Extract sharp WebP visuals from video clips to shrink website page weight without sacrificing visual clarity.',
    mainToolSlug: 'video-to-webp',
    mainToolName: 'Video to WebP',
    relatedToolSlugs: ['webp-to-gif', 'gif-compress'],
    readMinutes: 5,
    updatedDate: '2026-12-01',
  },
  {
    id: 26,
    slug: 'how-to-trim-video-online-free',
    category: 'gif',
    title: 'How to Trim Video Online Free',
    metaDescription: 'Cut exact start and end timestamps from MP4 and mobile videos directly in your browser online free with no signup.',
    summary: 'Remove dead air at the start or end of recordings quickly before posting tutorials or sharing clips.',
    mainToolSlug: 'video-trimmer',
    mainToolName: 'Video Trimmer',
    relatedToolSlugs: ['video-compressor', 'video-merger'],
    readMinutes: 4,
    updatedDate: '2026-12-01',
  },
  {
    id: 27,
    slug: 'how-to-convert-mp4-to-mp3-free',
    category: 'gif',
    title: 'How to Convert MP4 to MP3 Free',
    metaDescription: 'Extract clean audio tracks from MP4 video lectures, interviews, and podcasts online free in your browser with no account.',
    summary: 'Save lightweight audio files from recorded webinars, talks, and music clips cleanly right on your device.',
    mainToolSlug: 'video-to-mp3',
    mainToolName: 'Video to MP3',
    relatedToolSlugs: ['video-trimmer', 'screen-recorder'],
    readMinutes: 4,
    updatedDate: '2026-12-01',
  },
  {
    id: 28,
    slug: 'how-to-make-gif-from-images',
    category: 'gif',
    title: 'How to Make GIF From Images',
    metaDescription: 'Turn a sequence of JPG, PNG, or WebP photos into a smooth custom animated GIF online free with no watermark or signup.',
    summary: 'Stitch product shots, before-and-after frames, or screenshots into a clean slideshow GIF in moments.',
    mainToolSlug: 'gif-maker',
    mainToolName: 'GIF Maker',
    relatedToolSlugs: ['add-text-to-gif', 'gif-speed-changer'],
    readMinutes: 4,
    updatedDate: '2026-12-01',
  },
  {
    id: 29,
    slug: 'how-to-change-gif-speed',
    category: 'gif',
    title: 'How to Change GIF Speed',
    metaDescription: 'Speed up sluggish GIFs or create smooth slow-motion animations from 0.25x to 3x speed online free without signup.',
    summary: 'Tune animated frame pacing for tutorials, reaction loops, and timelapse clips with instant browser playback.',
    mainToolSlug: 'gif-speed-changer',
    mainToolName: 'GIF Speed Changer',
    relatedToolSlugs: ['gif-reverser', 'gif-editor'],
    readMinutes: 4,
    updatedDate: '2026-12-01',
  },
  {
    id: 30,
    slug: 'how-to-resize-gif-for-whatsapp-status',
    category: 'gif',
    title: 'How to Resize GIF for WhatsApp Status',
    metaDescription: 'Resize and optimize animated GIFs to fit WhatsApp Status dimensions and file limits online free with zero signup.',
    summary: 'Adjust GIF aspect dimensions cleanly so your animations share crisply on WhatsApp Status and group chats.',
    mainToolSlug: 'gif-resize',
    mainToolName: 'GIF Resize',
    relatedToolSlugs: ['gif-crop', 'gif-compress'],
    readMinutes: 5,
    updatedDate: '2026-12-01',
  },
];

export function getBlogArticleBySlug(slug: string): BlogArticleMeta | undefined {
  return BLOG_ARTICLES.find((article) => article.slug === slug);
}

export function getRelatedArticlesForTool(
  toolSlug: string,
  studio: StudioId,
  limit = 3,
): BlogArticleMeta[] {
  const exactMain = BLOG_ARTICLES.filter((a) => a.mainToolSlug === toolSlug);
  const directRelated = BLOG_ARTICLES.filter(
    (a) => a.mainToolSlug !== toolSlug && a.relatedToolSlugs.includes(toolSlug),
  );
  const sameCategory = BLOG_ARTICLES.filter(
    (a) =>
      (a.category as StudioId) === studio &&
      a.mainToolSlug !== toolSlug &&
      !a.relatedToolSlugs.includes(toolSlug),
  );

  const combined: BlogArticleMeta[] = [];
  const seen = new Set<string>();
  for (const candidate of [...exactMain, ...directRelated, ...sameCategory, ...BLOG_ARTICLES]) {
    if (!seen.has(candidate.slug)) {
      seen.add(candidate.slug);
      combined.push(candidate);
    }
    if (combined.length >= limit) break;
  }
  return combined;
}

const BLOG_UI_LOCALE_TITLE_PREFIX: Partial<Record<LangCode, string>> = {
  hi: 'गाइड: ',
  es: 'Guía: ',
  pt: 'Guia: ',
  fr: 'Guide : ',
  de: 'Anleitung: ',
  ar: 'دليل: ',
  id: 'Panduan: ',
  ja: 'ガイド: ',
  ru: 'Гайд: ',
};

export function getBlogSeoMeta(article: BlogArticleMeta, lang: LangCode) {
  const prefix = lang === 'en' ? '' : BLOG_UI_LOCALE_TITLE_PREFIX[lang] || '';
  return {
    title: `${prefix}${article.title} | freetoolsnosignup.com`,
    description: article.metaDescription,
  };
}
