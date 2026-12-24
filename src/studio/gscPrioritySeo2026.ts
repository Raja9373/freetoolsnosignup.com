import type { LangCode } from './i18n';
import type { ToolFaqItem } from './toolSeo';

export const GSC_PRIORITY_LOCALES = [
  'en',
  'fr',
  'de',
  'es',
  'pt',
  'nl',
  'it',
  'ru',
  'uk',
  'ja',
  'vi',
  'ar',
  'pl',
  'tr',
  'id',
  'ko',
  'th',
] as const;

export type GscPriorityLang = (typeof GSC_PRIORITY_LOCALES)[number];

export interface GscPriorityToolEntry {
  cluster: 'seo' | 'media' | 'writing' | 'pdf';
  title: string;
  h1: string;
  description: string;
  quickAnswer: string;
  guideHeading: string;
  faqs: [ToolFaqItem, ToolFaqItem, ToolFaqItem];
}

export interface GscPriorityResolved {
  title: string;
  h1: string;
  description: string;
  quickAnswer: string;
  guideHeading: string;
  faqs: [ToolFaqItem, ToolFaqItem, ToolFaqItem];
  isGscPriority: true;
}

export const GSC_PRIORITY_SLUGS = new Set<string>([
  // SEO & Keyword Cluster (8)
  'keyword-research-tool',
  'seo-score-checker',
  'backlink-checker',
  'google-serp-checker',
  'rank-checker',
  'website-speed-checker',
  'robots-txt-generator',
  'sitemap-generator',
  // GIF & Video Cluster (8)
  'gif-maker',
  'gif-to-mp4',
  'gif-compress',
  'video-to-gif',
  'video-compressor',
  'video-trimmer',
  'gif-reverser',
  'screen-recorder',
  // Writing & AI Cluster (7)
  'plagiarism-checker',
  'ai-detector',
  'essay-writer',
  'paraphrase-tool',
  'sentence-rewriter',
  'grammar-checker',
  'word-counter',
  // PDF Cluster (7)
  'word-to-pdf',
  'grayscale-pdf',
  'sign-pdf',
  'split-pdf',
  'merge-pdf',
  'ocr-pdf',
  'remove-images-pdf',
  // Wave 2 Top GSC Queries & Pages Cluster (12)
  'gif-speed-changer',
  'gif-editor',
  'article-rewriter',
  'paragraph-rewriter',
  'ai-writer',
  'domain-authority-checker',
  'edit-pdf',
  'delete-pages',
  'logo-maker',
  'todo-list-maker',
  'daily-planner-maker',
  'salary-slip-generator',
]);

// Top 16 upgraded canonical URLs for Homepage "Trending Tools" block
export interface TrendingToolLink {
  slug: string;
  label: string;
  clusterLabel: string;
}

export const TRENDING_GSC_TOOLS_2026: TrendingToolLink[] = [
  { slug: 'keyword-research-tool', label: 'Keyword Research Tool', clusterLabel: 'SEO' },
  { slug: 'seo-score-checker', label: 'SEO Score Checker', clusterLabel: 'SEO' },
  { slug: 'backlink-checker', label: 'Backlink Checker', clusterLabel: 'SEO' },
  { slug: 'domain-authority-checker', label: 'Domain Authority Checker', clusterLabel: 'SEO' },
  { slug: 'video-compressor', label: 'Video Compressor Online', clusterLabel: 'Video' },
  { slug: 'video-to-gif', label: 'Video to GIF Converter', clusterLabel: 'GIF' },
  { slug: 'gif-maker', label: 'GIF Maker Online', clusterLabel: 'GIF' },
  { slug: 'gif-speed-changer', label: 'GIF Speed Changer', clusterLabel: 'GIF' },
  { slug: 'gif-compress', label: 'GIF Compressor', clusterLabel: 'GIF' },
  { slug: 'plagiarism-checker', label: 'Plagiarism Checker Free', clusterLabel: 'Writing' },
  { slug: 'ai-detector', label: 'AI Content Detector', clusterLabel: 'Writing' },
  { slug: 'article-rewriter', label: 'Article Rewriter Free', clusterLabel: 'Writing' },
  { slug: 'word-to-pdf', label: 'Word to PDF Converter', clusterLabel: 'PDF' },
  { slug: 'merge-pdf', label: 'Merge PDF Files', clusterLabel: 'PDF' },
  { slug: 'edit-pdf', label: 'Edit PDF Online Free', clusterLabel: 'PDF' },
  { slug: 'sign-pdf', label: 'Sign PDF Online', clusterLabel: 'PDF' },
];

// All 30 GSC Priority Tools — English (Titles 50-60 chars, Meta 140-155 chars, Quick Answer 40-60 words)
export const GSC_PRIORITY_EN: Record<string, GscPriorityToolEntry> = {
  // ===== 1. SEO & KEYWORD CLUSTER (8) =====
  'keyword-research-tool': {
    cluster: 'seo',
    title: 'Free Keyword Research Tool (2026) — No Signup, Ideas',
    h1: 'Free Keyword Research Tool (2026)',
    description:
      'Find high-volume, low-competition keywords in seconds with our 2026 free keyword research tool. Zero signup, unlimited searches, instant browser results.',
    quickAnswer:
      'This free keyword research tool helps you discover high-intent, long-tail SEO keywords in seconds without paying for software or creating an account. Enter any seed topic, click generate, and browse grouped keyword ideas by search intent and competition level. Everything runs privately inside your browser with unlimited free CSV exports.',
    guideHeading: 'How to Find Low-Competition SEO Keywords Free (2026)',
    faqs: [
      {
        question: 'Is this keyword research tool really free with no daily limits?',
        answer: 'Yes. Run unlimited keyword searches and export as many CSV lists as you need with zero signup, credit card, or daily quota.',
      },
      {
        question: 'Is my keyword list kept private inside my browser?',
        answer: 'Yes. All keyword expansion and intent grouping runs locally in your browser memory—your niche topics are never stored or shared.',
      },
      {
        question: 'Can I use this tool on mobile and export for Excel or Sheets?',
        answer: 'Yes. It works smoothly on Android, iPhone, and desktop browsers, and exports clean CSV files ready for Excel or Google Sheets.',
      },
    ],
  },
  'seo-score-checker': {
    cluster: 'seo',
    title: 'Check SEO Score Free (2026) — Instant On-Page Audit',
    h1: 'Free Website SEO Score Checker (2026)',
    description:
      'Check SEO score online in seconds with our 2026 instant on-page site audit tool. Inspect titles, headings, and keywords with zero signup right in browser.',
    quickAnswer:
      'Use this free SEO score checker to audit any page title, meta description, heading hierarchy, and keyword usage directly in your browser. Paste your page details and click analyze to get a score out of 100 plus prioritized fixes. It is 100% free, requires no signup, and keeps drafts private.',
    guideHeading: 'How to Check Your Website SEO Score Online Free (2026)',
    faqs: [
      {
        question: 'What SEO checks are included with no signup required?',
        answer: 'The audit scores title length (50–60 chars), meta description length (140–155 chars), H1/H2 structure, keyword placement, and content readability out of 100.',
      },
      {
        question: 'Are my unpublished drafts uploaded to any server?',
        answer: 'No. Every check executes locally inside your browser, so unreleased articles and landing pages stay completely private on your device.',
      },
      {
        question: 'Does the SEO score checker work on mobile devices?',
        answer: 'Yes. Open it in Chrome, Safari, or Edge on any phone or computer to audit unlimited pages with no account needed.',
      },
    ],
  },
  'backlink-checker': {
    cluster: 'seo',
    title: 'Free Backlink Checker (2026) — Analyze Links Instantly',
    h1: 'Free Backlink Checker & Link Analyzer (2026)',
    description:
      'Audit backlinks, referring domains, anchor text, and dofollow links free in 2026. Instant browser-side SEO link analysis with zero signup or paywalls.',
    quickAnswer:
      'This free backlink checker analyzes your referring domains, anchor text diversity, and dofollow versus nofollow link attributes without subscriptions or logins. Paste your HTML snippet or link list and run the scan to receive an instant breakdown and downloadable report. All analysis runs privately inside your browser in seconds.',
    guideHeading: 'How to Check Backlinks and Dofollow Links Free (2026)',
    faqs: [
      {
        question: 'Are there any limits on how many backlinks I can inspect?',
        answer: 'No. Paste and analyze link lists as many times as needed completely free with no daily caps or paywalled reports.',
      },
      {
        question: 'Is my website link data kept private during analysis?',
        answer: 'Yes. HTML parsing and anchor classification run entirely client-side inside your browser—nothing is sent to external tracking servers.',
      },
      {
        question: 'What link formats can I analyze on desktop and mobile?',
        answer: 'You can paste full HTML source code or plain URL lists on any desktop or mobile browser and export clean TXT reports.',
      },
    ],
  },
  'google-serp-checker': {
    cluster: 'seo',
    title: 'Google SERP Checker Free (2026) — Live Snippet Tool',
    h1: 'Free Google SERP Checker & Snippet Preview (2026)',
    description:
      'Preview Google search titles, pixel widths, and meta descriptions free in 2026. Boost CTR before publishing with our zero-signup browser SERP simulator.',
    quickAnswer:
      'Preview exactly how your page looks in Google desktop and mobile search results before you publish. Enter your SEO title, canonical URL, and meta description to measure pixel width and catch truncation instantly. This 2026 SERP checker is 100% free, requires no signup, and processes everything locally in your browser.',
    guideHeading: 'How to Preview Google SERP Snippets & Boost CTR (2026)',
    faqs: [
      {
        question: 'How accurate are the title and description truncation checks?',
        answer: 'The simulator measures both character count (50–60 title, 140–155 meta) and pixel width limits matching modern desktop and mobile Google snippets.',
      },
      {
        question: 'Do you store my unpublished URLs or SEO titles?',
        answer: 'No. Every preview renders locally in browser memory, keeping your upcoming campaigns and client URLs completely confidential.',
      },
      {
        question: 'Can I preview mobile and desktop SERP layouts on a phone?',
        answer: 'Yes. The responsive workspace works smoothly across iPhone, Android, Mac, and Windows browsers with zero downloads.',
      },
    ],
  },
  'rank-checker': {
    cluster: 'seo',
    title: 'Free Keyword Rank Checker (2026) — No Signup Needed',
    h1: 'Free Keyword Rank Checker (2026)',
    description:
      'Check keyword positioning signals and SERP visibility free with our 2026 rank checker. Unlimited browser-side checks, no account, and instant CSV export.',
    quickAnswer:
      'Check your target keyword positioning signals and SERP readiness quickly without paying for monthly SEO trackers. Enter your domain and target keywords to inspect title relevance, ranking opportunities, and instant visibility recommendations. This tool is 100% free, requires no signup, and keeps every domain lookup private inside your browser.',
    guideHeading: 'How to Track Keyword Ranking Signals Free (2026)',
    faqs: [
      {
        question: 'Can I check unlimited keywords without creating an account?',
        answer: 'Yes. Run unlimited keyword ranking checks with zero signup walls, credit cards, or artificial daily query limits.',
      },
      {
        question: 'Is my domain and keyword strategy uploaded anywhere?',
        answer: 'No. All evaluation runs inside your browser so competitor research and target keyword lists stay strictly private.',
      },
      {
        question: 'Does the rank checker work on mobile and support exports?',
        answer: 'Yes. Use it on any mobile or desktop browser and copy or download your keyword check results instantly.',
      },
    ],
  },
  'website-speed-checker': {
    cluster: 'seo',
    title: 'Website Speed Checker Free (2026) — Core Web Vitals',
    h1: 'Free Website Speed Checker & Core Web Vitals (2026)',
    description:
      'Test website load speed, latency, and Core Web Vitals hints free in 2026. Instant browser-side diagnostics with zero signup for faster mobile rankings.',
    quickAnswer:
      'Test your website response speed and uncover actionable Core Web Vitals improvements in seconds without creating an account. Enter your page URL and click run to review load latency, mobile performance tips, and render-blocking recommendations. Everything works free inside your browser with zero software installs or data storage.',
    guideHeading: 'How to Test Website Speed & Core Web Vitals Free (2026)',
    faqs: [
      {
        question: 'Which performance metrics does this speed checker cover?',
        answer: 'It measures reachable response timing and provides practical optimization hints for LCP, INP, CLS, caching headers, and image compression.',
      },
      {
        question: 'Are there any daily scan limits or signup requirements?',
        answer: 'No. Test as many websites and staging URLs as you want completely free without registering an account.',
      },
      {
        question: 'Can I run website speed diagnostics from my phone?',
        answer: 'Yes. It runs cleanly in Chrome, Safari, and Edge on both mobile and desktop devices with instant results.',
      },
    ],
  },
  'robots-txt-generator': {
    cluster: 'seo',
    title: 'Robots.txt Generator Free (2026) — SEO Crawl Rules',
    h1: 'Free Robots.txt Generator Online (2026)',
    description:
      'Create a valid, Google-safe robots.txt file free in 2026. Configure allow/disallow rules and sitemap URLs with zero signup and instant file download.',
    quickAnswer:
      'Generate a clean, Google-compliant robots.txt file in seconds to guide search engine crawlers and protect crawl budget. Choose crawler rules, add disallow paths like /admin/, paste your sitemap URL, and download the ready-to-upload file instantly. This generator is 100% free, requires no signup, and executes locally in your browser.',
    guideHeading: 'How to Generate an SEO-Safe Robots.txt File (2026)',
    faqs: [
      {
        question: 'Does the generated robots.txt support XML sitemaps?',
        answer: 'Yes. Add your canonical sitemap URL (e.g., https://example.com/sitemap.xml) and it formats the exact Sitemap directive automatically.',
      },
      {
        question: 'Are my private admin paths stored on your servers?',
        answer: 'No. Every rule is assembled inside your browser memory so your site structure and disallowed paths remain completely private.',
      },
      {
        question: 'Can I download or copy robots.txt on mobile devices?',
        answer: 'Yes. Tap Copy or Download to get a clean UTF-8 robots.txt file directly from any phone or computer browser.',
      },
    ],
  },
  'sitemap-generator': {
    cluster: 'seo',
    title: 'XML Sitemap Generator Free (2026) — Instant Download',
    h1: 'Free XML Sitemap Generator Online (2026)',
    description:
      'Build a valid Google Search Console XML sitemap free in 2026. Paste URLs, set priority and lastmod, and download instantly with zero signup required.',
    quickAnswer:
      'Create a valid, Google Search Console-ready XML sitemap from any list of URLs in seconds. Paste your canonical links, select update frequency and priority, and download clean sitemap.xml markup immediately. This 2026 XML sitemap generator is 100% free, requires no signup, and processes your URL list privately inside your browser.',
    guideHeading: 'How to Create a Valid XML Sitemap for Google (2026)',
    faqs: [
      {
        question: 'Is there a URL cap or signup paywall for generating sitemaps?',
        answer: 'No. Paste hundreds or thousands of canonical URLs and download valid sitemap.xml output completely free with zero account.',
      },
      {
        question: 'Are my unpublished site URLs kept confidential?',
        answer: 'Yes. XML generation runs strictly client-side in your browser so staging links and new site launches never leave your device.',
      },
      {
        question: 'Will Google Search Console accept the downloaded file?',
        answer: 'Yes. Output follows the official sitemaps.org 0.9 XML schema with clean UTF-8 encoding and valid ISO lastmod dates.',
      },
    ],
  },

  // ===== 2. GIF & VIDEO CLUSTER (8) =====
  'gif-maker': {
    cluster: 'media',
    title: 'Free GIF Maker Online (2026) — No Watermark, Instant',
    h1: 'Free GIF Maker Online (2026)',
    description:
      'Make animated GIFs from images or videos free in 2026. Zero watermark, zero signup, custom FPS and size controls running privately in your browser.',
    quickAnswer:
      'Create smooth, looping animated GIFs from photos or video clips right inside your browser with zero watermarks. Upload your media, pick your preferred frame speed and width, and click generate to download a crisp GIF instantly. It is 100% free, requires no signup, and keeps personal files private on your device.',
    guideHeading: 'How to Make an Animated GIF Online Without Watermark (2026)',
    faqs: [
      {
        question: 'What file formats and sizes work in this GIF maker?',
        answer: 'Upload JPG, PNG, WebP images or MP4/WebM video clips directly from your device with zero artificial watermark or account limits.',
      },
      {
        question: 'Are my videos and photos uploaded to a cloud server?',
        answer: 'No. GIF creation runs locally inside your browser using Canvas/WebAssembly so private clips stay strictly on your device.',
      },
      {
        question: 'Can I make animated GIFs on iPhone and Android?',
        answer: 'Yes. Open the page in Safari or Chrome on any mobile phone or desktop computer—no app download needed.',
      },
    ],
  },
  'gif-to-mp4': {
    cluster: 'media',
    title: 'GIF to MP4 Converter Free (2026) — HD, No Watermark',
    h1: 'Free GIF to MP4 Converter Online (2026)',
    description:
      'Convert GIF to MP4 online in seconds with our 2026 free converter. Smaller HD files ready for Instagram and X, zero watermark, runs right in browser.',
    quickAnswer:
      'Convert heavy animated GIFs into lightweight, high-definition MP4 or WebM videos in seconds without installing software. Upload your GIF, click convert, and download a crisp social-ready video clip that is up to 90% smaller. Everything is 100% free, watermark-free, requires no signup, and runs privately inside your browser.',
    guideHeading: 'How to Convert GIF to MP4 Online Free (2026)',
    faqs: [
      {
        question: 'Does converting GIF to MP4 reduce file size without blur?',
        answer: 'Yes. Modern video compression shrinks animated GIFs by 60–90% while keeping smooth motion and sharp frame quality.',
      },
      {
        question: 'Is it safe to convert private GIF animations here?',
        answer: 'Yes. Processing runs locally inside your browser memory—your GIFs are never uploaded to third-party servers.',
      },
      {
        question: 'Will converted videos work on Instagram, TikTok, and mobile?',
        answer: 'Yes. Clean watermark-free video downloads play smoothly on iPhone, Android, WhatsApp, Discord, Instagram, and X.',
      },
    ],
  },
  'gif-compress': {
    cluster: 'media',
    title: 'Compress GIF Online Free (2026) — Reduce Size, No Loss',
    h1: 'Compress GIF Online Free (2026)',
    description:
      'Shrink GIF file size free in 2026 without losing sharpness. Optimize animated GIFs for Discord, Slack, and web instantly in browser with no signup.',
    quickAnswer:
      'Shrink oversized animated GIFs in seconds so they load fast on websites, Discord, Slack, and WhatsApp without blurry artifacts. Drop your GIF into the workspace, adjust dimensions or compression strength, and download the lighter file right away. This tool is 100% free, watermark-free, requires no signup, and stays completely local.',
    guideHeading: 'How to Compress GIF Size Without Losing Quality (2026)',
    faqs: [
      {
        question: 'How do I compress a GIF under 8MB or 10MB for Discord?',
        answer: 'Upload your GIF, lower width slightly or tighten frame rate, and export a noticeably lighter looping animation in one click.',
      },
      {
        question: 'Do my animated GIFs ever leave my computer or phone?',
        answer: 'No. Every frame is optimized locally in your browser so confidential screen recordings or memes remain completely private.',
      },
      {
        question: 'Does GIF compression work on mobile Safari and Chrome?',
        answer: 'Yes. Compress unlimited GIFs directly on iPhone, Android, Mac, and Windows without installing any app.',
      },
    ],
  },
  'video-to-gif': {
    cluster: 'media',
    title: 'Video to GIF Converter Free (2026) — Fast, No Logo',
    h1: 'Free Video to GIF Converter Online (2026)',
    description:
      'Turn MP4, MOV, or WebM videos into smooth GIFs free in 2026. Custom clip range and FPS, zero watermark, instant browser-side conversion, no signup.',
    quickAnswer:
      'Turn any MP4, MOV, or WebM video clip into a smooth animated GIF right in your browser without watermarks. Upload your video, pick the start time, duration, and frame rate, then export your looping GIF in seconds. It is 100% free, requires no signup, and keeps every video private on your device.',
    guideHeading: 'How to Convert Video to GIF Online Without Watermark (2026)',
    faqs: [
      {
        question: 'Which video formats can I convert to GIF?',
        answer: 'Upload MP4, WebM, MOV, and common mobile video clips. Trim the exact seconds you want for crisp, fast-loading GIFs.',
      },
      {
        question: 'Are my videos uploaded to external servers for processing?',
        answer: 'No. Video decoding and GIF frame encoding execute 100% locally in your browser with zero cloud uploads.',
      },
      {
        question: 'Can I turn a phone video into a GIF with no app?',
        answer: 'Yes. Open this page on iPhone or Android Chrome/Safari to convert clips cleanly with zero watermark.',
      },
    ],
  },
  'video-compressor': {
    cluster: 'media',
    title: 'Video Compressor Online Free (2026) — No Watermark',
    h1: 'Video Compressor Online Free (2026)',
    description:
      'Compress MP4, MOV, and WebM videos online free in 2026 without losing clarity. Fast browser-side shrinking, zero watermark, no uploads, no signup.',
    quickAnswer:
      'Shrink large MP4, MOV, and WebM videos quickly for email, WhatsApp, Discord, or web uploads without sacrificing visual clarity. Select your video file, choose your target quality or resolution, and download the compressed video cleanly with zero watermark. This 2026 compressor is 100% free, requires no signup, and runs privately inside your browser.',
    guideHeading: 'How to Compress Videos Online Without Losing Quality (2026)',
    faqs: [
      {
        question: 'Is there a video file size limit or watermark?',
        answer: 'There are zero watermarks and no paid tiers. Large videos process cleanly within your device browser memory limits.',
      },
      {
        question: 'Are my personal or client videos uploaded anywhere?',
        answer: 'No. Compression executes locally in your browser so private footage never travels across external servers.',
      },
      {
        question: 'Which video formats and mobile browsers are supported?',
        answer: 'MP4, WebM, and MOV clips work directly in Chrome, Safari, Firefox, and Edge on both mobile and desktop.',
      },
    ],
  },
  'video-trimmer': {
    cluster: 'media',
    title: 'Free Video Trimmer Online (2026) — Cut MP4, No Logo',
    h1: 'Free Video Trimmer & Cutter Online (2026)',
    description:
      'Trim and cut MP4, MOV, or WebM videos online free in 2026. Zero watermark, zero signup, instant frame-accurate browser clipping with total privacy.',
    quickAnswer:
      'Cut unwanted intros, pauses, or endings from any MP4, MOV, or WebM clip right in your browser without software installs. Upload your video, set exact start and end timestamps, and export your trimmed clip in seconds with zero watermark. It is 100% free, requires no signup, and keeps footage strictly local.',
    guideHeading: 'How to Trim and Cut MP4 Videos Online Free (2026)',
    faqs: [
      {
        question: 'Will trimming a video add a watermark or reduce clarity?',
        answer: 'Never. Your exported clip stays sharp and clean with zero logos, overlays, or forced signup walls.',
      },
      {
        question: 'Do my videos get uploaded while I cut them?',
        answer: 'No. Trimming runs 100% client-side in your browser so sensitive recordings remain private on your device.',
      },
      {
        question: 'Can I trim MP4 and MOV videos on mobile phones?',
        answer: 'Yes. It runs smoothly on Android, iPhone, Mac, and Windows browsers without installing heavy video editors.',
      },
    ],
  },
  'gif-reverser': {
    cluster: 'media',
    title: 'GIF Reverser Online Free (2026) — Play GIF Backwards',
    h1: 'Free GIF Reverser Online (2026)',
    description:
      'Reverse animated GIF frames online free in 2026. Create smooth backwards or boomerang loops instantly in your browser with no watermark or signup.',
    quickAnswer:
      'Play any animated GIF backwards or build crisp boomerang loops in seconds without desktop editing software. Drop your GIF into the workspace, click process to invert frame order, and download your clean reversed animation immediately. This tool is 100% free, watermark-free, requires no signup, and executes privately inside your browser.',
    guideHeading: 'How to Reverse an Animated GIF Online Free (2026)',
    faqs: [
      {
        question: 'Does reversing a GIF keep original frame timing and quality?',
        answer: 'Yes. Every frame is flipped in order while preserving smooth timing and sharp colors with zero watermark.',
      },
      {
        question: 'Are my GIF files uploaded to an external server?',
        answer: 'No. Frame reversal runs entirely inside your browser memory so your animations remain completely private.',
      },
      {
        question: 'Can I reverse GIFs on mobile browsers like Safari or Chrome?',
        answer: 'Yes. Upload, reverse, and save GIFs cleanly on iPhone, Android, and desktop computers with no app required.',
      },
    ],
  },
  'screen-recorder': {
    cluster: 'media',
    title: 'Free Screen Recorder Online (2026) — Audio, No App',
    h1: 'Free Online Screen Recorder with Audio (2026)',
    description:
      'Record your screen, tab, or window with audio free in 2026. No software install, no watermark, no signup—private browser-based screen recording.',
    quickAnswer:
      'Record your full screen, application window, or browser tab with crisp system or microphone audio directly inside your browser. Click start, choose what to capture, and save your clean video recording immediately when done. This 2026 screen recorder is 100% free, watermark-free, requires zero downloads, and keeps recordings private on your device.',
    guideHeading: 'How to Record Your Screen Online With Audio Free (2026)',
    faqs: [
      {
        question: 'Is there a time limit or watermark on recorded videos?',
        answer: 'No. Record tutorials, demos, or meetings with zero watermarks, zero account login, and no artificial recording caps.',
      },
      {
        question: 'Where are my screen recordings stored?',
        answer: 'Recordings stay 100% local in your browser memory via MediaRecorder until you download them directly to your computer.',
      },
      {
        question: 'Which browsers support screen recording with audio?',
        answer: 'Modern Chrome, Edge, Firefox, and Safari on desktop support native screen capture with optional microphone or tab audio.',
      },
    ],
  },

  // ===== 3. WRITING & AI CLUSTER (7) =====
  'plagiarism-checker': {
    cluster: 'writing',
    title: 'Plagiarism Checker Free (2026) — No Signup, Instant',
    h1: 'Free Plagiarism Checker Online (2026)',
    description:
      'Scan essays, blogs, and drafts for duplicate phrasing free in 2026. Instant browser-side originality report with zero signup and total privacy.',
    quickAnswer:
      'Check your essays, articles, and research drafts for duplicate phrasing and originality signals in seconds without creating an account. Paste your text, click scan, and review flagged repetitive sentences plus an originality score right away. This tool is 100% free, has zero word paywalls, and keeps your drafts private inside your browser.',
    guideHeading: 'How to Check Essays & Articles for Plagiarism Free (2026)',
    faqs: [
      {
        question: 'Is there a word limit or paywall on plagiarism checks?',
        answer: 'No. Check long essays, blog posts, and academic drafts completely free with zero signup walls or credit systems.',
      },
      {
        question: 'Will my essay be stored in a public database?',
        answer: 'Never. All analysis runs locally inside your browser so your unpublished work will never trigger false matches later.',
      },
      {
        question: 'Can students use this checker on mobile phones?',
        answer: 'Yes. Paste text and copy or download your originality report easily on Android, iPhone, Mac, and Windows browsers.',
      },
    ],
  },
  'ai-detector': {
    cluster: 'writing',
    title: 'Free AI Content Detector (2026) — No Signup, Instant',
    h1: 'Free AI Content Detector Online (2026)',
    description:
      'Detect AI-generated writing patterns free in 2026 with sentence-level burstiness checks. Zero signup, unlimited words, 100% private in browser.',
    quickAnswer:
      'Inspect essays, blog drafts, and marketing copy for AI-generated writing patterns using instant burstiness and perplexity scoring. Paste your text and click analyze to get an estimated human-vs-AI score with sentence highlights. This 2026 AI detector is 100% free, requires no signup, and keeps every document private inside your browser.',
    guideHeading: 'How to Detect AI-Generated Text Online Free (2026)',
    faqs: [
      {
        question: 'Can I scan unlimited essays without creating an account?',
        answer: 'Yes. Check as many drafts as you like with zero word quotas, subscription paywalls, or signup screens.',
      },
      {
        question: 'Is my pasted text stored or used to train models?',
        answer: 'No. All pattern analysis executes locally in your browser so confidential essays and client copy never leave your device.',
      },
      {
        question: 'Does it work on mobile browsers and long-form articles?',
        answer: 'Yes. It runs smoothly on phones, tablets, and desktops and analyzes both short paragraphs and full articles instantly.',
      },
    ],
  },
  'essay-writer': {
    cluster: 'writing',
    title: 'Free AI Essay Writer Online (2026) — Fast, No Signup',
    h1: 'Free AI Essay Writer & Outline Builder (2026)',
    description:
      'Draft structured essays with intros, body paragraphs, and conclusions free in 2026. Zero signup, instant browser generation, copy or download clean.',
    quickAnswer:
      'Draft clear, well-structured essays complete with introductions, body paragraphs, and conclusions in seconds without logging in. Enter your topic, select essay style and length, and generate a customizable outline and draft immediately. This 2026 essay writer is 100% free, requires no signup, and runs privately inside your browser.',
    guideHeading: 'How to Draft a Structured Essay Online Free (2026)',
    faqs: [
      {
        question: 'Is this essay writer free for students with no signup?',
        answer: 'Yes. Generate unlimited structured outlines and essay drafts completely free with zero login or subscription walls.',
      },
      {
        question: 'Are my essay topics and drafts kept private?',
        answer: 'Yes. Draft generation happens directly inside your browser so your assignments stay private on your own device.',
      },
      {
        question: 'Can I copy or download my essay on mobile?',
        answer: 'Yes. One-click copy and TXT download work seamlessly on Android, iPhone, Chromebook, Mac, and Windows browsers.',
      },
    ],
  },
  'paraphrase-tool': {
    cluster: 'writing',
    title: 'Paraphrase Tool Free (2026) — Rewrite Text, No Limit',
    h1: 'Free Online Paraphrasing Tool (2026)',
    description:
      'Rewrite sentences and paragraphs clearly free in 2026 with our paraphrasing tool. Unlimited words, zero signup, instant private browser rewrites.',
    quickAnswer:
      'Rewrite awkward sentences, essays, and blog paragraphs into fresh, clear phrasing in seconds without paying for subscriptions. Paste your text, choose a rewriting mode, and copy or download your polished version instantly. This paraphrasing tool is 100% free, has zero word paywalls, requires no signup, and processes everything privately in your browser.',
    guideHeading: 'How to Paraphrase Sentences & Paragraphs Free (2026)',
    faqs: [
      {
        question: 'Are there any word count limits or locked modes?',
        answer: 'No. Rewrite full paragraphs and essays completely free without daily word caps or forced premium upgrades.',
      },
      {
        question: 'Is my pasted writing kept private inside my browser?',
        answer: 'Yes. Text rewriting runs locally in browser memory—confidential emails and academic drafts never leave your screen.',
      },
      {
        question: 'Does the paraphrasing tool work well on smartphones?',
        answer: 'Yes. Paste, rewrite, and copy clean text right from Chrome or Safari on iPhone, Android, and desktop.',
      },
    ],
  },
  'sentence-rewriter': {
    cluster: 'writing',
    title: 'Free Sentence Rewriter Online (2026) — Fast, No Signup',
    h1: 'Free Online Sentence Rewriter (2026)',
    description:
      'Rephrase and improve any sentence online free in 2026 with zero signup. Instant browser-side clarity rewrites for emails, essays, and web copy.',
    quickAnswer:
      'Rephrase stiff or repetitive sentences into crisp, natural writing in seconds right inside your browser. Paste your line, pick your preferred rewrite style, and copy the improved variation with one click. This 2026 sentence rewriter is 100% free, requires zero signup or word credits, and keeps your drafts strictly private.',
    guideHeading: 'How to Rewrite Sentences for Clarity Free (2026)',
    faqs: [
      {
        question: 'How many sentences can I rewrite for free?',
        answer: 'Unlimited. Rewrite individual lines or full paragraphs as often as you need with zero signup or daily limits.',
      },
      {
        question: 'Is my draft uploaded to external servers?',
        answer: 'No. All rewriting runs locally inside your browser so private work messages and drafts stay on your device.',
      },
      {
        question: 'Can I copy rewritten sentences directly on mobile?',
        answer: 'Yes. Tap Copy or Download on any Android, iPhone, Mac, or Windows browser for instant export.',
      },
    ],
  },
  'grammar-checker': {
    cluster: 'writing',
    title: 'Grammar Checker Free Online (2026) — Fix Errors Fast',
    h1: 'Free Online Grammar Checker (2026)',
    description:
      'Fix grammar, spelling, and punctuation mistakes free in 2026. Instant private browser proofreading for emails and essays with zero signup required.',
    quickAnswer:
      'Spot and fix grammar mistakes, typos, spacing glitches, and punctuation errors instantly without installing browser extensions or creating an account. Paste your text, click check, and apply clean corrections right inside your browser. This 2026 grammar checker is 100% free, unlimited, requires no signup, and protects private writing locally.',
    guideHeading: 'How to Check Grammar & Punctuation Online Free (2026)',
    faqs: [
      {
        question: 'Does the grammar checker have a daily document limit?',
        answer: 'No. Proofread unlimited emails, essays, resumes, and articles completely free without registering or upgrading.',
      },
      {
        question: 'Is my private text uploaded while checking grammar?',
        answer: 'No. Grammar and punctuation checks run 100% locally in your browser so confidential documents stay strictly private.',
      },
      {
        question: 'Works on mobile phones without downloading an app?',
        answer: 'Yes. Use it in Chrome, Safari, Edge, or Firefox across phones, tablets, and desktops instantly.',
      },
    ],
  },
  'word-counter': {
    cluster: 'writing',
    title: 'Free Word Counter Online (2026) — Characters & Time',
    h1: 'Free Word & Character Counter Online (2026)',
    description:
      'Count words, characters, sentences, and reading time live online free in 2026. Zero signup, unlimited text, instant private browser-side analysis.',
    quickAnswer:
      'Count exact words, characters (with and without spaces), sentences, paragraphs, and estimated reading time in real time as you type or paste. Perfect for essays, SEO meta descriptions, and social captions. This 2026 word counter is 100% free, requires no signup, and keeps every word completely private inside your browser.',
    guideHeading: 'How to Count Words & Characters Live Online (2026)',
    faqs: [
      {
        question: 'Does it track characters without spaces and reading time?',
        answer: 'Yes. Live metrics show words, characters with/without spaces, sentences, paragraphs, and estimated reading and speaking times.',
      },
      {
        question: 'Is my pasted manuscript saved anywhere online?',
        answer: 'No. Counting executes purely in local browser JavaScript so books, scripts, and confidential drafts never leave your screen.',
      },
      {
        question: 'Can I count words offline or on mobile devices?',
        answer: 'Yes. Once loaded, it updates instantaneously on Android, iPhone, Mac, and Windows without any signup.',
      },
    ],
  },

  // ===== 4. PDF CLUSTER (7) =====
  'word-to-pdf': {
    cluster: 'pdf',
    title: 'Word to PDF Converter Free (2026) — Fast, No Signup',
    h1: 'Free Word to PDF Converter Online (2026)',
    description:
      'Convert DOCX and Word files to clean PDFs free in 2026. Zero watermark, zero signup, instant private browser conversion on mobile and desktop.',
    quickAnswer:
      'Convert Microsoft Word (.docx) or text documents into clean, printable PDF files in seconds without installing software. Drop your document into the box, click convert, and download a crisp PDF with zero watermarks. This 2026 converter is 100% free, requires no signup, and runs privately inside your browser with zero uploads.',
    guideHeading: 'How to Convert Word (DOCX) to PDF Free Online (2026)',
    faqs: [
      {
        question: 'Are there file limits or watermarks on converted PDFs?',
        answer: 'No. Convert unlimited DOCX and text files into spotless, watermark-free PDFs with zero signup required.',
      },
      {
        question: 'Do my confidential contracts leave my computer?',
        answer: 'No. Conversion runs 100% locally in your browser memory—your Word documents are never uploaded to remote servers.',
      },
      {
        question: 'Can I convert Word to PDF on iPhone or Android?',
        answer: 'Yes. Select any DOCX file from Files or Drive inside Safari or Chrome and download your clean PDF immediately.',
      },
    ],
  },
  'grayscale-pdf': {
    cluster: 'pdf',
    title: 'Grayscale PDF Converter Free (2026) — Save Ink Fast',
    h1: 'Convert PDF to Grayscale Online Free (2026)',
    description:
      'Turn color PDFs into crisp black-and-white grayscale free in 2026. Save printer ink and shrink file size with zero watermark or browser upload.',
    quickAnswer:
      'Convert full-color PDF documents into crisp black-and-white grayscale in seconds to save printer ink and reduce file size. Upload your PDF, click process, and download your clean print-ready document immediately. This 2026 tool is 100% free, watermark-free, requires no signup, and processes everything privately right inside your browser.',
    guideHeading: 'How to Convert a Color PDF to Grayscale Free (2026)',
    faqs: [
      {
        question: 'Will text stay readable after converting to grayscale?',
        answer: 'Yes. High-contrast grayscale rendering keeps headings, body copy, and tables crisp for black-and-white laser or inkjet printing.',
      },
      {
        question: 'Is it safe to convert bank statements or ID PDFs?',
        answer: 'Yes. Everything runs locally inside your browser—sensitive financial and personal PDFs never leave your device.',
      },
      {
        question: 'Can I grayscale PDFs on mobile with zero app install?',
        answer: 'Yes. Upload and download clean grayscale PDFs directly in Chrome, Safari, Edge, or Firefox on any device.',
      },
    ],
  },
  'sign-pdf': {
    cluster: 'pdf',
    title: 'Sign PDF Online Free (2026) — E-Signature, No Signup',
    h1: 'Sign PDF Documents Online Free (2026)',
    description:
      'Draw, type, or upload an electronic signature to sign PDFs online free in 2026. Zero watermark, zero signup, 100% private browser-side PDF signing.',
    quickAnswer:
      'Sign contracts, forms, and lease agreements electronically in seconds without printing, scanning, or creating an account. Upload your PDF, draw or type your signature, place it where needed, and download your signed copy cleanly. This 2026 PDF signer is 100% free, watermark-free, requires no signup, and keeps documents private inside your browser.',
    guideHeading: 'How to Electronically Sign a PDF Online Free (2026)',
    faqs: [
      {
        question: 'Can I draw, type, or upload my signature free?',
        answer: 'Yes. Create a crisp signature by drawing, typing, or uploading an image and stamp it cleanly onto any PDF with zero watermark.',
      },
      {
        question: 'Are signed contracts uploaded to third-party servers?',
        answer: 'Never. PDF signing runs 100% locally in browser memory via PDF-lib so legal agreements never leave your device.',
      },
      {
        question: 'Does signing PDFs work on iPhone, iPad, and Android?',
        answer: 'Yes. Draw smoothly with your finger or stylus directly inside mobile Safari or Chrome and download instantly.',
      },
    ],
  },
  'split-pdf': {
    cluster: 'pdf',
    title: 'Split PDF Online Free (2026) — Extract Pages Quickly',
    h1: 'Split PDF & Extract Pages Online Free (2026)',
    description:
      'Split PDFs into individual pages or custom ranges online free in 2026. Zero watermark, zero signup, instant private browser-side PDF splitting.',
    quickAnswer:
      'Separate any multi-page PDF into single pages or custom page ranges in seconds without Adobe Acrobat or logins. Upload your PDF, click process, and download neatly organized individual files in a clean ZIP archive. This 2026 PDF splitter is 100% free, watermark-free, requires no signup, and executes privately inside your browser.',
    guideHeading: 'How to Split PDF Pages Online Free Without Limits (2026)',
    faqs: [
      {
        question: 'Is there a page limit or daily cap when splitting PDFs?',
        answer: 'No. Split large multi-page PDFs into individual pages freely with zero watermarks, paywalls, or signup prompts.',
      },
      {
        question: 'Are my split PDF files stored on external servers?',
        answer: 'No. Splitting happens entirely client-side inside your browser, keeping tax returns and legal packets completely private.',
      },
      {
        question: 'Does splitting keep original fonts and crisp resolution?',
        answer: 'Yes. Vector text, embedded fonts, hyperlinks, and page dimensions stay identical in every extracted PDF page.',
      },
    ],
  },
  'merge-pdf': {
    cluster: 'pdf',
    title: 'Merge PDF Online Free (2026) — Combine PDF, No Signup',
    h1: 'Merge PDF Files Online Free (2026)',
    description:
      'Combine multiple PDF files into one document free in 2026. Zero watermark, zero signup, unlimited pages, 100% private browser-based merging.',
    quickAnswer:
      'Combine two or more PDF files into one organized document in seconds right inside your browser. Select your files, confirm the order, and click merge to download a single spotless PDF with zero watermarks. This 2026 PDF merger is 100% free, has no daily caps, requires no signup, and keeps every file private on your device.',
    guideHeading: 'How to Merge Multiple PDF Files Into One Free (2026)',
    faqs: [
      {
        question: 'How many PDF files can I combine with no signup?',
        answer: 'Combine dozens of PDFs freely with zero daily quotas, watermarks, or forced accounts—limited only by device memory.',
      },
      {
        question: 'Does merging PDFs lower image or text quality?',
        answer: 'No. Original page dimensions, vector typography, hyperlinks, and sharp graphics remain lossless in the merged PDF.',
      },
      {
        question: 'Can I merge PDFs on Android or iPhone without an app?',
        answer: 'Yes. Select files from your phone storage, Google Drive, or iCloud in any mobile browser and download immediately.',
      },
    ],
  },
  'ocr-pdf': {
    cluster: 'pdf',
    title: 'OCR PDF Online Free (2026) — Extract Text, No Signup',
    h1: 'Free Online OCR PDF to Text Converter (2026)',
    description:
      'Extract editable text from scanned PDFs with free 2026 online OCR. Zero signup, private browser-side recognition, instant copy or TXT download.',
    quickAnswer:
      'Turn scanned PDFs and image-based documents into selectable, copyable text in seconds without paid OCR software. Upload your scanned PDF, run recognition, and copy the extracted text or download a clean TXT file immediately. This 2026 OCR PDF tool is 100% free, requires no signup, and runs privately inside your browser.',
    guideHeading: 'How to Extract Text From Scanned PDFs With Free OCR (2026)',
    faqs: [
      {
        question: 'Is OCR PDF free with no daily page limit?',
        answer: 'Yes. Extract text from scanned documents completely free with zero account login, credit fees, or watermarks.',
      },
      {
        question: 'Are scanned IDs and receipts uploaded to a server?',
        answer: 'No. Text extraction executes inside your local browser session so confidential scans remain strictly on your device.',
      },
      {
        question: 'Can I copy extracted text on both mobile and desktop?',
        answer: 'Yes. Copy text with one click or download a clean UTF-8 .txt file on any phone or computer browser.',
      },
    ],
  },
  'remove-images-pdf': {
    cluster: 'pdf',
    title: 'Remove Images from PDF Free (2026) — Shrink PDF Size',
    h1: 'Remove Images from PDF Online Free (2026)',
    description:
      'Strip heavy images from PDFs free in 2026 to cut file size fast. Keep crisp selectable text with zero watermark, no uploads, and zero signup.',
    quickAnswer:
      'Strip bulky embedded photos and background graphics from any PDF to slash file size while keeping readable text intact. Upload your PDF, click process, and download a lightweight clean document in seconds. This 2026 tool is 100% free, watermark-free, requires no signup, and processes sensitive PDFs privately right inside your browser.',
    guideHeading: 'How to Remove Images From PDF to Shrink Size (2026)',
    faqs: [
      {
        question: 'How much smaller will my PDF be without images?',
        answer: 'Image-heavy presentations and brochures often drop by 70–95% in size once embedded photos are stripped cleanly.',
      },
      {
        question: 'Do my private PDF files leave my browser?',
        answer: 'No. Image stripping runs locally via PDF-lib in your browser memory—nothing is uploaded to external servers.',
      },
      {
        question: 'Does this keep text crisp on mobile and desktop viewers?',
        answer: 'Yes. Output downloads cleanly with zero watermark and opens smoothly on Adobe Reader, Chrome, Safari, and mobile apps.',
      },
    ],
  },
  // ===== 5. WAVE 2 TOP GSC QUERIES & PAGES CLUSTER (12) =====
  'gif-speed-changer': {
    cluster: 'media',
    title: 'GIF Speed Changer (2026) — Speed Up or Slow Down GIF',
    h1: 'Free GIF Speed Changer Online (2026)',
    description:
      'Speed up or slow down animated GIFs from 0.25x to 4x free in 2026. Change GIF frame rate with zero watermark, no uploads, and instant download.',
    quickAnswer:
      'Adjust animated GIF playback speed from 0.25x slow motion up to 4x fast forward directly inside your browser without quality loss. Upload any GIF, drag the speed slider or set exact frame delay milliseconds, preview the loop live, and download a watermark-free GIF free with zero signup.',
    guideHeading: 'How to Speed Up, Slow Down, or Change GIF Frame Rate (2026)',
    faqs: [
      {
        question: 'How do I make a GIF faster or slower without losing quality?',
        answer: 'This tool updates frame delay timings directly instead of re-encoding colors, so your animation stays sharp at 0.5x, 1.5x, 2x, or custom speeds.',
      },
      {
        question: 'Does changing GIF speed add a watermark or upload my file?',
        answer: 'No. Speed adjustment runs locally inside your browser tab with zero watermark, file caps, or server uploads.',
      },
      {
        question: 'Can I change animated GIF frame rate on iPhone or Android?',
        answer: 'Yes. Open this page in Safari, Chrome, or Edge on any mobile device to adjust GIF speed and save the updated file immediately.',
      },
    ],
  },
  'gif-editor': {
    cluster: 'media',
    title: 'Free GIF Editor Online (2026) — Edit, Speed & Resize',
    h1: 'Free Online GIF Editor (2026)',
    description:
      'Edit animated GIFs online free in 2026: change speed, crop frames, add text, and optimize size. Zero watermark, no signup, instant browser export.',
    quickAnswer:
      'Edit animated GIFs directly in your browser without installing heavy desktop software or paying for subscriptions. Upload any GIF to adjust playback speed, trim frame order, resize dimensions, add clean caption text, and export a sharp, watermark-free GIF in seconds with zero account required.',
    guideHeading: 'How to Edit Animated GIFs Online Free Without Watermarks (2026)',
    faqs: [
      {
        question: 'Can I edit a GIF online without adding a watermark?',
        answer: 'Yes. Every edited GIF exports cleanly without any branding logo, signup wall, or daily export limit.',
      },
      {
        question: 'Are my personal GIF clips uploaded to a remote server?',
        answer: 'No. Frame decoding, adjustments, and rendering happen directly inside your browser memory so files stay completely private.',
      },
      {
        question: 'Does this GIF editor work on mobile phones and tablets?',
        answer: 'Yes. You can load, tweak, preview, and download animated GIFs smoothly on Android, iOS, Windows, and macOS browsers.',
      },
    ],
  },
  'article-rewriter': {
    cluster: 'writing',
    title: 'Free Article Rewriter (2026) — No Signup, Human Tone',
    h1: 'Free Online Article Rewriter (2026)',
    description:
      'Rewrite articles and blog drafts into fresh, plagiarism-free wording in 2026. Zero signup, unlimited words, natural human tone right in your browser.',
    quickAnswer:
      'Transform existing articles, drafts, or blog sections into clear, original phrasing while preserving your core meaning and keywords. Paste your text, choose your rewrite mode, and copy clean, natural sentences instantly. This 2026 article rewriter is free, requires no account, and keeps drafts private.',
    guideHeading: 'How to Rewrite Articles Free With Natural Readability (2026)',
    faqs: [
      {
        question: 'Will rewritten articles pass readability and plagiarism checks?',
        answer: 'Yes. The rewriter restructures phrasing and varies sentence rhythm so your revised draft reads smoothly and avoids repetitive copy.',
      },
      {
        question: 'Is there a daily word limit or login requirement?',
        answer: 'No. Rewrite unlimited articles, blog posts, and web copy free with zero signup, credit card, or paywall.',
      },
      {
        question: 'Are my unpublished articles stored or used for training?',
        answer: 'No. Text rewriting executes locally inside your browser session without saving or sharing your content.',
      },
    ],
  },
  'paragraph-rewriter': {
    cluster: 'writing',
    title: 'Free Paragraph Rewriter (2026) — Clear, Fresh Copy',
    h1: 'Free Paragraph Rewriter Online (2026)',
    description:
      'Paraphrase and rewrite paragraphs for clarity, tone, and originality in 2026. Zero signup, unlimited rewrites, instant copy right in your browser.',
    quickAnswer:
      'Rewrite any paragraph in seconds to improve flow, fix clunky wording, and eliminate repetition while keeping every key fact intact. Paste your paragraph, select a tone style, and copy your polished version immediately. Everything runs free inside your browser with zero signup or word caps.',
    guideHeading: 'How to Rewrite a Paragraph Without Changing Its Meaning (2026)',
    faqs: [
      {
        question: 'Does the paragraph rewriter preserve original meaning and tone?',
        answer: 'Yes. It restructures wording while keeping your intended message, technical terms, and main point accurately intact.',
      },
      {
        question: 'Can I rewrite essays, emails, and blog paragraphs for free?',
        answer: 'Yes. Students, writers, and marketers can rewrite unlimited paragraphs with zero registration or subscription fees.',
      },
      {
        question: 'Does it work on smartphones without installing an app?',
        answer: 'Yes. Paste, rewrite, and one-tap copy directly in Chrome, Safari, or Edge on Android and iPhone.',
      },
    ],
  },
  'ai-writer': {
    cluster: 'writing',
    title: 'Free AI Writer Online (2026) — No Signup, Draft Fast',
    h1: 'Free Online AI Writer (2026)',
    description:
      'Draft blog posts, emails, outlines, and marketing copy free in 2026 with zero signup. Instant browser writing assistant with clean editable output.',
    quickAnswer:
      'Generate clear blog outlines, emails, product descriptions, and article drafts in seconds without creating an account or paying monthly fees. Enter your topic, pick your format and tone, and receive structured copy ready to edit, check, and publish straight from your browser.',
    guideHeading: 'How to Draft SEO-Friendly Copy With a Free AI Writer (2026)',
    faqs: [
      {
        question: 'Do I need to sign up or enter a credit card to use AI Writer?',
        answer: 'No. Draft articles, outlines, emails, and social copy completely free with zero account login or trial expiration.',
      },
      {
        question: 'Can I edit and polish generated drafts for SEO before publishing?',
        answer: 'Yes. Pair your draft with our Word Counter, Readability Checker, and AI Detector to fine-tune tone and structure.',
      },
      {
        question: 'Does this online writing tool work on mobile devices?',
        answer: 'Yes. Generate and copy clean drafts effortlessly on phones, tablets, laptops, and desktop browsers.',
      },
    ],
  },
  'domain-authority-checker': {
    cluster: 'seo',
    title: 'Domain Authority Checker (2026) — Free Trust Score',
    h1: 'Free Domain Authority & Trust Checker (2026)',
    description:
      'Check domain trust, authority signals, and SEO readiness free in 2026. Zero signup, fast instant verdict for any domain right inside your browser.',
    quickAnswer:
      'Check your website domain authority signals, backlink health readiness, and technical trust score in seconds without paid SEO subscriptions. Enter any domain name, run the instant diagnostic, and get a clear verdict plus actionable steps to strengthen rankings. Free forever with zero signup.',
    guideHeading: 'How to Check Domain Authority and Website Trust Free (2026)',
    faqs: [
      {
        question: 'What is a good domain authority score in 2026?',
        answer: 'New sites typically start between 1 and 15, growing blogs range from 25 to 45, and established authority brands score 60 or higher.',
      },
      {
        question: 'Can I check competitor domains without logging in?',
        answer: 'Yes. Run unlimited domain checks for your own sites or competitors completely free with zero registration.',
      },
      {
        question: 'How can I improve my domain trust score faster?',
        answer: 'Earn relevant editorial backlinks, fix broken links, tighten page speed, and publish helpful topic-cluster guides consistently.',
      },
    ],
  },
  'edit-pdf': {
    cluster: 'pdf',
    title: 'Edit PDF Online Free (2026) — No Watermark, No Signup',
    h1: 'Free Online PDF Editor (2026)',
    description:
      'Edit PDF text, add annotations, signatures, and shapes free in 2026. Zero watermark, no account required, private local processing in your browser.',
    quickAnswer:
      'Edit PDF documents online free without installing Adobe Acrobat or uploading private paperwork to remote servers. Upload your PDF, add text notes, highlights, checkmarks, or signatures, and download a crisp watermark-free file in seconds. Everything processes locally in your browser with zero signup.',
    guideHeading: 'How to Edit a PDF File Online Free Without Acrobat (2026)',
    faqs: [
      {
        question: 'Does this free PDF editor stamp a watermark on saved files?',
        answer: 'No. Your edited PDF downloads completely clean and watermark-free with zero account or payment needed.',
      },
      {
        question: 'Are contracts and tax PDFs safe in this browser editor?',
        answer: 'Yes. File editing executes locally in your browser memory—sensitive documents are never uploaded to external servers.',
      },
      {
        question: 'Can I fill and edit PDFs from my phone browser?',
        answer: 'Yes. Annotate, type notes, sign, and save PDFs smoothly inside Safari, Chrome, and Edge on Android and iOS.',
      },
    ],
  },
  'delete-pages': {
    cluster: 'pdf',
    title: 'Delete Pages from PDF Free (2026) — Remove Fast',
    h1: 'Remove Pages from PDF Online Free (2026)',
    description:
      'Delete unwanted or blank pages from any PDF free in 2026. Zero watermark, no signup, instant private browser processing with crisp output.',
    quickAnswer:
      'Remove blank, duplicate, or unwanted pages from any PDF file in seconds without paid software. Upload your document, enter or pick the page numbers to delete, and download the cleaned PDF immediately. This 2026 tool is 100% free, watermark-free, private, and requires no signup.',
    guideHeading: 'How to Delete Specific or Blank Pages From a PDF Free (2026)',
    faqs: [
      {
        question: 'Can I delete multiple PDF pages or a range at once?',
        answer: 'Yes. Specify individual pages like 2, 5 or ranges like 4–7 to strip multiple unwanted pages in one quick export.',
      },
      {
        question: 'Will deleting pages lower the quality of remaining pages?',
        answer: 'No. Kept pages retain their exact original text vectors, embedded images, hyperlinks, and layout sharpness.',
      },
      {
        question: 'Are my PDFs kept private during page removal?',
        answer: 'Yes. All page deletion executes locally inside your browser tab with zero server uploads or file retention.',
      },
    ],
  },
  'logo-maker': {
    cluster: 'media',
    title: 'Free Logo Maker Online (2026) — No Signup, HD Export',
    h1: 'Free Online Logo Maker — No Signup (2026)',
    description:
      'Design clean brand logos online free in 2026 with zero signup or watermark. Customize fonts, icons, and colors and download crisp PNG or SVG.',
    quickAnswer:
      'Create a crisp, professional business or YouTube logo in minutes without hiring a designer or creating an account. Type your brand name, pick clean typography, icon marks, and color palettes, preview live, and download high-resolution PNG or vector SVG files free with zero watermark.',
    guideHeading: 'How to Create a Business Logo Free Without Signup (2026)',
    faqs: [
      {
        question: 'Can I download my logo free with no watermark or signup?',
        answer: 'Yes. Export clean, high-resolution logos directly to your device with zero login wall, watermark, or checkout fee.',
      },
      {
        question: 'Can I use the logo for websites, YouTube, and business cards?',
        answer: 'Yes. High-res exports work cleanly across websites, social avatars, print cards, invoices, and mobile apps.',
      },
      {
        question: 'Can I customize fonts, layout, and brand colors on mobile?',
        answer: 'Yes. The logo studio runs smoothly on phone, tablet, and desktop browsers with instant live previews.',
      },
    ],
  },
  'todo-list-maker': {
    cluster: 'writing',
    title: 'Free Online To-Do List Maker (2026) — No Signup',
    h1: 'Free Online To-Do List Maker (2026)',
    description:
      'Organize daily tasks, priorities, and checklists free in 2026 with no signup. Autosaves locally in your browser with instant print and export.',
    quickAnswer:
      'Build a distraction-free daily to-do list and task checklist right inside your browser with zero account registration. Add tasks, set priority levels, check off completed items, and print or save cleanly. Tasks autosave locally on your device so your checklist stays private and ready anytime.',
    guideHeading: 'How to Create a Daily To-Do List Online Without Signup (2026)',
    faqs: [
      {
        question: 'Do my tasks save if I close or refresh the browser tab?',
        answer: 'Yes. Your checklist automatically saves inside your device local storage so tasks remain waiting when you return.',
      },
      {
        question: 'Is this to-do list maker completely free with no account?',
        answer: 'Yes. Create unlimited checklists, mark priorities, and print neat sheets without signing up or paying.',
      },
      {
        question: 'Can I use it on mobile as a quick daily planner?',
        answer: 'Yes. It loads fast on Android and iPhone browsers and supports quick touch editing for tasks on the go.',
      },
    ],
  },
  'daily-planner-maker': {
    cluster: 'writing',
    title: 'Free Daily Planner Maker (2026) — Printable & Online',
    h1: 'Free Online Daily Planner Maker (2026)',
    description:
      'Create clean hourly schedules and printable daily planners free in 2026. Zero signup, private browser saves, and one-click PDF or print export.',
    quickAnswer:
      'Plan your workday, study blocks, and top priorities with a clean online daily planner that requires zero signup. Fill in time-blocked tasks, goals, and notes, then save locally in your browser or print a crisp one-page sheet ready for desk or tablet use.',
    guideHeading: 'How to Make a Printable Daily Schedule Online Free (2026)',
    faqs: [
      {
        question: 'Can I print or save my daily planner as a PDF?',
        answer: 'Yes. Export a crisp, print-ready A4 or US Letter daily schedule with one click and zero watermark.',
      },
      {
        question: 'Is my schedule kept private on my device?',
        answer: 'Yes. Everything saves strictly inside your browser storage—no account, cloud sync, or email address required.',
      },
      {
        question: 'Does this planner work well for students and remote workers?',
        answer: 'Yes. Time-blocking sections, priority tasks, and notes adapt cleanly to classes, meetings, and deep-work routines.',
      },
    ],
  },
  'salary-slip-generator': {
    cluster: 'writing',
    title: 'Free Salary Slip Generator (2026) — Instant Paystub PDF',
    h1: 'Free Salary Slip & Paystub Generator (2026)',
    description:
      'Create clean salary slips and paystubs free in 2026 with automatic tax and net pay math. Zero signup, no watermark, instant PDF download.',
    quickAnswer:
      'Generate accurate, print-ready salary slips and employee paystubs in minutes without accounting software or login walls. Enter company details, basic pay, allowances, and deductions to auto-calculate gross and net salary, then download a clean watermark-free PDF privately inside your browser.',
    guideHeading: 'How to Make a Free Salary Slip / Paystub PDF Online (2026)',
    faqs: [
      {
        question: 'Does this salary slip generator calculate gross and net pay automatically?',
        answer: 'Yes. Add earnings and deductions and totals update immediately so net take-home pay is calculated accurately.',
      },
      {
        question: 'Is employee payroll data uploaded to any external server?',
        answer: 'No. All paystub fields and PDF rendering run locally inside your browser—nothing is stored or transmitted.',
      },
      {
        question: 'Can I download a clean watermark-free PDF without signing up?',
        answer: 'Yes. Print or export crisp paystub PDFs directly with zero branding watermark, account registration, or fees.',
      },
    ],
  },
};

// Natural localized overrides for ALL 16 non-English priority locales
interface LocaleMetaPack {
  yearSuffix: string;
  descLead: string;
  descTail: string;
  quickAnswerTpl: (name: string, isFile: boolean) => string;
  guideHeadingTpl: (name: string) => string;
  faqs3: (name: string, isFile: boolean) => [ToolFaqItem, ToolFaqItem, ToolFaqItem];
}

const LOCALE_META_PACKS: Record<Exclude<GscPriorityLang, 'en'>, LocaleMetaPack> = {
  fr: {
    yearSuffix: '(2026) — Gratuit, Sans Inscription',
    descLead: 'Utilisez',
    descTail: '100 % gratuit, sans inscription ni filigrane, traitement rapide et privé directement dans votre navigateur.',
    quickAnswerTpl: (n, f) =>
      `Cet outil ${n} gratuit vous permet d’obtenir un résultat propre en quelques secondes sans créer de compte ni installer de logiciel. ${f ? 'Importez simplement votre fichier' : 'Collez votre texte ou vos données'}, lancez le traitement et téléchargez ou copiez le résultat instantanément. Tout fonctionne localement dans votre navigateur : 100 % gratuit, privé et sans filigrane.`,
    guideHeadingTpl: (n) => `Comment utiliser ${n} en ligne gratuitement (2026)`,
    faqs3: (n, f) => [
      { question: `${n} est-il vraiment gratuit et sans limite quotidienne ?`, answer: `Oui. Utilisez ${n} autant de fois que nécessaire sans inscription, sans paiement et sans filigrane.` },
      { question: `Mes ${f ? 'fichiers' : 'données'} restent-ils privés dans le navigateur ?`, answer: `Oui. Le traitement s’exécute localement sur votre appareil : vos fichiers ne sont jamais envoyés sur un serveur externe.` },
      { question: `${n} fonctionne-t-il sur mobile (Android et iPhone) ?`, answer: `Oui. Il fonctionne directement dans Chrome, Safari et Edge sur téléphone, tablette et ordinateur.` },
    ],
  },
  de: {
    yearSuffix: '(2026) — Kostenlos, Ohne Anmeldung',
    descLead: 'Nutzen Sie',
    descTail: '100 % kostenlos, ohne Anmeldung, ohne Wasserzeichen — schnelle und private Verarbeitung direkt im Browser.',
    quickAnswerTpl: (n, f) =>
      `Mit diesem kostenlosen ${n} erzielen Sie in Sekunden präzise Ergebnisse ohne Software-Download oder Registrierung. ${f ? 'Laden Sie einfach Ihre Datei hoch' : 'Fügen Sie Ihren Text oder Ihre Daten ein'}, starten Sie die Verarbeitung und laden oder kopieren Sie das Ergebnis sofort. Alles läuft 100 % privat, lokal und ohne Wasserzeichen direkt in Ihrem Browser.`,
    guideHeadingTpl: (n) => `${n} online kostenlos nutzen — Anleitung (2026)`,
    faqs3: (n, f) => [
      { question: `Ist ${n} komplett kostenlos und ohne Tageslimit?`, answer: `Ja. Nutzen Sie ${n} unbegrenzt ohne Konto, ohne Wasserzeichen und ohne versteckte Gebühren.` },
      { question: `Bleiben meine ${f ? 'Dateien' : 'Texte'} privat und sicher?`, answer: `Ja. Alle Berechnungen laufen lokal in Ihrem Browser, sodass vertrauliche Daten Ihr Gerät nicht verlassen.` },
      { question: `Läuft ${n} auf Smartphone, Mac und Windows?`, answer: `Ja. Öffnen Sie das Tool einfach in Chrome, Safari oder Edge auf jedem mobilen oder Desktop-Gerät.` },
    ],
  },
  es: {
    yearSuffix: '(2026) — Gratis, Sin Registro',
    descLead: 'Usa',
    descTail: '100 % gratis, sin registro ni marca de agua, procesamiento rápido y privado directo en tu navegador.',
    quickAnswerTpl: (n, f) =>
      `Esta herramienta gratuita de ${n} te ofrece resultados limpios en segundos sin crear cuenta ni instalar programas. ${f ? 'Sube tu archivo directamente' : 'Pega tu texto o información'}, ejecuta el proceso y descarga o copia el resultado al instante. Todo funciona de forma 100 % privada y local en tu navegador, sin marcas de agua.`,
    guideHeadingTpl: (n) => `Cómo usar ${n} online gratis en 2026`,
    faqs3: (n, f) => [
      { question: `¿${n} es realmente gratis y sin límites?`, answer: `Sí. Puedes usar ${n} sin límite diario, sin registrarte y sin marcas de agua en tus descargas.` },
      { question: `¿Mis ${f ? 'archivos' : 'datos'} están seguros y privados?`, answer: `Sí. Todo el proceso corre localmente en tu navegador para que tus datos nunca salgan de tu dispositivo.` },
      { question: `¿Funciona ${n} en Android, iPhone y PC?`, answer: `Sí. Funciona al instante en Chrome, Safari y Edge desde cualquier móvil, tableta o computadora.` },
    ],
  },
  pt: {
    yearSuffix: '(2026) — Grátis, Sem Cadastro',
    descLead: 'Use',
    descTail: '100% grátis, sem cadastro e sem marca d’água, processamento rápido e privado direto no navegador.',
    quickAnswerTpl: (n, f) =>
      `Esta ferramenta gratuita de ${n} entrega resultados rápidos em segundos sem login nem instalação de programas. ${f ? 'Envie seu arquivo diretamente' : 'Cole seu texto ou dados'}, clique em processar e baixe ou copie o resultado limpo na hora. Tudo roda localmente no seu navegador: 100% grátis, privado e sem marca d’água.`,
    guideHeadingTpl: (n) => `Como usar ${n} online grátis em 2026`,
    faqs3: (n, f) => [
      { question: `${n} é totalmente grátis e sem limite diário?`, answer: `Sim. Use quantas vezes quiser sem criar conta, sem pagar e sem marca d’água.` },
      { question: `Meus ${f ? 'arquivos' : 'dados'} ficam privados no navegador?`, answer: `Sim. Todo o processamento ocorre localmente no seu dispositivo, sem envio para servidores externos.` },
      { question: `Funciona no celular Android, iPhone e computador?`, answer: `Sim. Funciona diretamente no Chrome, Safari e Edge em qualquer aparelho sem baixar aplicativo.` },
    ],
  },
  nl: {
    yearSuffix: '(2026) — Gratis, Zonder Registratie',
    descLead: 'Gebruik',
    descTail: '100% gratis, zonder registratie of watermerk — snelle en privéverwerking direct in je browser.',
    quickAnswerTpl: (n, f) =>
      `Met deze gratis ${n} krijg je binnen enkele seconden een schoon resultaat zonder account of software-installatie. ${f ? 'Upload je bestand' : 'Plak je tekst of gegevens'}, start de verwerking en download of kopieer het resultaat direct. Alles draait 100% lokaal en privé in je browser zonder watermerk of dagelijkse limieten.`,
    guideHeadingTpl: (n) => `Hoe gebruik je ${n} gratis online (2026)?`,
    faqs3: (n, f) => [
      { question: `Is ${n} echt gratis en onbeperkt?`, answer: `Ja. Gebruik ${n} onbeperkt zonder inloggen, kosten of watermerken.` },
      { question: `Blijven mijn ${f ? 'bestanden' : 'gegevens'} privé?`, answer: `Ja. Alle verwerking gebeurt lokaal in je browser zodat je bestanden op je eigen apparaat blijven.` },
      { question: `Werkt ${n} op mobiel en desktop?`, answer: `Ja. Direct bruikbaar in Chrome, Safari en Edge op iPhone, Android, Mac en Windows.` },
    ],
  },
  it: {
    yearSuffix: '(2026) — Gratis, Senza Registrazione',
    descLead: 'Usa',
    descTail: '100% gratis, senza registrazione e senza filigrana: elaborazione rapida e privata nel browser.',
    quickAnswerTpl: (n, f) =>
      `Questo strumento gratuito di ${n} ti permette di ottenere risultati precisi in pochi secondi senza account né programmi da installare. ${f ? 'Carica il tuo file' : 'Incolla il testo o i dati'}, avvia l’elaborazione e scarica o copia subito il risultato. Tutto funziona localmente nel browser: 100% gratuito, privato e senza filigrana.`,
    guideHeadingTpl: (n) => `Come usare ${n} online gratis (2026)`,
    faqs3: (n, f) => [
      { question: `${n} è davvero gratis e senza limiti giornalieri?`, answer: `Sì. Puoi usarlo senza limiti, senza registrazione e senza alcuna filigrana.` },
      { question: `I miei ${f ? 'file' : 'dati'} restano privati?`, answer: `Sì. L’elaborazione avviene interamente nel browser, così i tuoi contenuti non lasciano il dispositivo.` },
      { question: `Funziona su iPhone, Android e PC?`, answer: `Sì. È pronto all’uso su Chrome, Safari ed Edge da smartphone, tablet e computer.` },
    ],
  },
  ru: {
    yearSuffix: '(2026) — Бесплатно, Без Регистрации',
    descLead: 'Используйте',
    descTail: '100% бесплатно, без регистрации и водяных знаков — быстрая и приватная обработка прямо в браузере.',
    quickAnswerTpl: (n, f) =>
      `Этот бесплатный инструмент ${n} даёт точный результат за секунды без установки программ и создания аккаунта. ${f ? 'Загрузите файл' : 'Вставьте текст или данные'}, запустите обработку и сразу скачайте или скопируйте готовый результат. Всё выполняется локально в вашем браузере: 100% бесплатно, приватно и без водяных знаков.`,
    guideHeadingTpl: (n) => `Как использовать ${n} онлайн бесплатно (2026)`,
    faqs3: (n, f) => [
      { question: `Есть ли лимиты или платная подписка в ${n}?`, answer: `Нет. Инструмент полностью бесплатный, без ограничений по числу запусков, без регистрации и водяных знаков.` },
      { question: `Остаются ли мои ${f ? 'файлы' : 'данные'} конфиденциальными?`, answer: `Да. Обработка идёт локально прямо в браузере, файлы не отправляются на сторонние серверы.` },
      { question: `Работает ли ${n} на телефоне и компьютере?`, answer: `Да. Запускается напрямую в Chrome, Safari и Edge на Android, iPhone, Windows и Mac.` },
    ],
  },
  uk: {
    yearSuffix: '(2026) — Безкоштовно, Без Реєстрації',
    descLead: 'Використовуйте',
    descTail: '100% безкоштовно, без реєстрації та водяних знаків — швидка приватна обробка прямо у браузері.',
    quickAnswerTpl: (n, f) =>
      `Цей безкоштовний інструмент ${n} дає чистий результат за секунди без встановлення програм і реєстрації. ${f ? 'Завантажте файл' : 'Вставте текст або дані'}, натисніть кнопку запуску та миттєво збережіть або скопіюйте результат. Усе працює локально у вашому браузері: 100% безкоштовно, конфіденційно та без водяних знаків.`,
    guideHeadingTpl: (n) => `Як користуватися ${n} онлайн безкоштовно (2026)`,
    faqs3: (n, f) => [
      { question: `Чи справді ${n} безкоштовний без денних лімітів?`, answer: `Так. Використовуйте скільки завгодно разів без акаунту, оплати та водяних знаків.` },
      { question: `Чи залишаються мої ${f ? 'файли' : 'дані'} приватними?`, answer: `Так. Обробка відбувається локально у браузері, тож файли не потрапляють на сторонні сервери.` },
      { question: `Чи працює ${n} на iPhone, Android та ПК?`, answer: `Так. Працює у Chrome, Safari та Edge на будь-якому смартфоні чи комп’ютері.` },
    ],
  },
  ja: {
    yearSuffix: '(2026) — 無料・登録不要',
    descLead: '無料の',
    descTail: '2026年版・登録不要・透かしなし。ブラウザ内で安全かつ高速にすぐ処理できます。',
    quickAnswerTpl: (n, f) =>
      `この${n}は、ソフトのインストールや会員登録なしで数秒で完了する完全無料ツールです。${f ? 'ファイルを選択してアップロードし' : 'テキストや情報を入力し'}、処理ボタンを押すだけですぐにダウンロード・コピーできます。処理はすべてブラウザ内でローカル実行されるため、個人情報や大切なファイルも安全に保たれます。`,
    guideHeadingTpl: (n) => `${n}をオンラインで無料利用する方法（2026年）`,
    faqs3: (n, f) => [
      { question: `${n}は本当に無料・回数無制限ですか？`, answer: `はい。会員登録や透かしなしで、何度でも完全無料でご利用いただけます。` },
      { question: `アップロードした${f ? 'ファイル' : 'テキスト'}は安全ですか？`, answer: `はい。すべてお使いのブラウザ内でローカル処理されるため、外部サーバーに保存されません。` },
      { question: `スマホ（iPhone・Android）でも使えますか？`, answer: `はい。アプリ不要で、スマホ・PCのChromeやSafariからそのまま利用できます。` },
    ],
  },
  vi: {
    yearSuffix: '(2026) — Miễn Phí, Không Đăng Ký',
    descLead: 'Dùng',
    descTail: 'miễn phí 100% năm 2026, không đăng ký, không đóng dấu mờ, xử lý nhanh và riêng tư ngay trên trình duyệt.',
    quickAnswerTpl: (n, f) =>
      `Công cụ ${n} miễn phí giúp bạn hoàn thành công việc chỉ trong vài giây mà không cần tạo tài khoản hay cài phần mềm. ${f ? 'Chỉ cần tải tệp lên' : 'Chỉ cần dán văn bản hoặc dữ liệu'}, nhấn xử lý và tải xuống hoặc sao chép kết quả ngay lập tức. Mọi thao tác chạy hoàn toàn trên trình duyệt, bảo mật và không watermark.`,
    guideHeadingTpl: (n) => `Cách sử dụng ${n} trực tuyến miễn phí (2026)`,
    faqs3: (n, f) => [
      { question: `${n} có thực sự miễn phí và không giới hạn lượt dùng?`, answer: `Có. Bạn có thể sử dụng hoàn toàn miễn phí, không cần tài khoản và không chèn logo mờ.` },
      { question: `${f ? 'Tệp' : 'Dữ liệu'} của tôi có được bảo mật riêng tư không?`, answer: `Có. Quá trình xử lý diễn ra trực tiếp trên trình duyệt nên dữ liệu không rời khỏi thiết bị của bạn.` },
      { question: `Có dùng được ${n} trên điện thoại Android và iPhone không?`, answer: `Có. Mở ngay trên Chrome hoặc Safari để dùng mượt mà trên cả điện thoại và máy tính.` },
    ],
  },
  ar: {
    yearSuffix: '(2026) — مجاني بدون تسجيل',
    descLead: 'استخدم أداة',
    descTail: 'مجاناً 100% لعام 2026 بدون تسجيل وبدون علامة مائية — معالجة فورية وخاصة داخل المتصفح.',
    quickAnswerTpl: (n, f) =>
      `تمنحك أداة ${n} المجانية نتائج دقيقة خلال ثوانٍ دون الحاجة لإنشاء حساب أو تحميل برامج. ${f ? 'ارفع ملفك مباشرة' : 'ألصق النص أو البيانات'} واضغط للبدء ثم احفظ أو انسخ النتيجة فوراً. تتم جميع العمليات محلياً داخل متصفحك بخصوصية تامة وبدون أي علامة مائية أو حدود يومية.`,
    guideHeadingTpl: (n) => `طريقة استخدام ${n} أونلاين مجاناً (2026)`,
    faqs3: (n, f) => [
      { question: `هل أداة ${n} مجانية تماماً وبدون حدود؟`, answer: `نعم، استخدام غير محدود مجاناً 100% بدون حساب أو علامة مائية.` },
      { question: `هل تبقى ${f ? 'ملفاتي' : 'بياناتي'} آمنة وخاصة؟`, answer: `نعم، تتم المعالجة محلياً في متصفحك دون رفع ملفاتك إلى خوادم خارجية.` },
      { question: `هل تعمل على الهاتف والكمبيوتر؟`, answer: `نعم، تعمل بسلاسة على أندرويد وآيفون وجميع متصفحات الكمبيوتر.` },
    ],
  },
  pl: {
    yearSuffix: '(2026) — Za Darmo, Bez Rejestracji',
    descLead: 'Użyj',
    descTail: 'za darmo w 2026 — bez rejestracji, bez znaku wodnego, szybkie i prywatne działanie w przeglądarce.',
    quickAnswerTpl: (n, f) =>
      `To darmowe narzędzie ${n} daje gotowy wynik w kilka sekund bez zakładania konta i instalacji programów. ${f ? 'Prześlij swój plik' : 'Wklej tekst lub dane'}, uruchom przetwarzanie i od razu pobierz lub skopiuj efekt. Wszystko działa lokalnie w Twojej przeglądarce — w 100% prywatnie i bez znaku wodnego.`,
    guideHeadingTpl: (n) => `Jak używać ${n} online za darmo (2026)`,
    faqs3: (n, f) => [
      { question: `Czy ${n} jest naprawdę darmowy bez limitów?`, answer: `Tak. Możesz korzystać bez ograniczeń, bez logowania i bez znaku wodnego.` },
      { question: `Czy moje ${f ? 'pliki' : 'dane'} pozostają prywatne?`, answer: `Tak. Przetwarzanie odbywa się lokalnie w przeglądarce bez wysyłania plików na serwery.` },
      { question: `Czy narzędzie działa na telefonie i komputerze?`, answer: `Tak. Działa bezpośrednio w Chrome, Safari i Edge na Androidzie, iPhone, Windows i Mac.` },
    ],
  },
  tr: {
    yearSuffix: '(2026) — Ücretsiz, Üyeliksiz',
    descLead: 'Ücretsiz',
    descTail: '2026 sürümüyle üyeliksiz ve filigransız kullanın. Tarayıcınızda hızlı, güvenli ve anında sonuç.',
    quickAnswerTpl: (n, f) =>
      `Bu ücretsiz ${n} aracı, program indirmeden ve hesap açmadan saniyeler içinde temiz sonuç almanızı sağlar. ${f ? 'Dosyanızı yükleyin' : 'Metin veya bilgilerinizi girin'}, işlemi başlatın ve sonucu hemen indirin veya kopyalayın. Tüm işlemler tarayıcınızda yerel olarak yapılır: %100 ücretsiz, gizli ve filigransız.`,
    guideHeadingTpl: (n) => `${n} Online Ücretsiz Nasıl Kullanılır? (2026)`,
    faqs3: (n, f) => [
      { question: `${n} gerçekten ücretsiz ve limitsiz mi?`, answer: `Evet. Günlük kota, üyelik veya filigran olmadan sınırsız kullanabilirsiniz.` },
      { question: `${f ? 'Dosyalarım' : 'Verilerim'} gizli ve güvende mi?`, answer: `Evet. İşlem doğrudan tarayıcınızda yerel olarak gerçekleşir ve dış sunuculara gönderilmez.` },
      { question: `Telefon (Android / iPhone) ve bilgisayarda çalışır mı?`, answer: `Evet. Uygulama indirmeden Chrome, Safari ve Edge tarayıcılarında sorunsuz çalışır.` },
    ],
  },
  id: {
    yearSuffix: '(2026) — Gratis, Tanpa Daftar',
    descLead: 'Gunakan',
    descTail: '100% gratis di 2026, tanpa daftar, tanpa watermark, proses cepat dan aman langsung di browser.',
    quickAnswerTpl: (n, f) =>
      `Alat ${n} gratis ini memberi hasil cepat dalam hitungan detik tanpa instal aplikasi atau membuat akun. ${f ? 'Unggah file Anda' : 'Tempel teks atau data Anda'}, jalankan prosesnya, lalu unduh atau salin hasilnya seketika. Semua berjalan 100% lokal di browser sehingga privasi tetap terjaga tanpa watermark.`,
    guideHeadingTpl: (n) => `Cara Menggunakan ${n} Online Gratis (2026)`,
    faqs3: (n, f) => [
      { question: `Apakah ${n} benar-benar gratis tanpa batas harian?`, answer: `Ya. Gunakan sepuasnya tanpa daftar, tanpa biaya, dan tanpa watermark.` },
      { question: `Apakah ${f ? 'file' : 'data'} saya aman dan pribadi?`, answer: `Ya. Seluruh proses berjalan lokal di browser perangkat Anda tanpa diunggah ke server.` },
      { question: `Bisa dipakai di HP Android, iPhone, dan laptop?`, answer: `Ya. Berjalan lancar langsung di Chrome, Safari, dan Edge tanpa mengunduh aplikasi.` },
    ],
  },
  ko: {
    yearSuffix: '(2026) — 무료, 회원가입 없음',
    descLead: '무료',
    descTail: '2026년 최신 버전 · 회원가입 없음 · 워터마크 없음. 브라우저에서 빠르고 안전하게 바로 처리하세요.',
    quickAnswerTpl: (n, f) =>
      `이 무료 ${n} 도구는 별도 프로그램 설치나 회원가입 없이 몇 초 만에 깔끔한 결과를 만들어 줍니다. ${f ? '파일을 업로드한 뒤' : '텍스트나 정보를 입력한 뒤'} 실행 버튼을 눌러 결과를 즉시 다운로드하거나 복사하세요. 모든 처리는 브라우저 내부에서 로컬로 진행되어 개인정보가 안전합니다.`,
    guideHeadingTpl: (n) => `${n} 온라인 무료 사용 방법 (2026)`,
    faqs3: (n, f) => [
      { question: `${n} 도구는 정말 무료이며 횟수 제한이 없나요?`, answer: `네. 계정 생성이나 워터마크 없이 언제든지 무료로 무제한 이용할 수 있습니다.` },
      { question: `올린 ${f ? '파일' : '텍스트'}은 안전하게 보호되나요?`, answer: `네. 모든 작업이 브라우저 내에서 로컬로 처리되므로 외부 서버로 전송되지 않습니다.` },
      { question: `모바일(아이폰·안드로이드)에서도 작동하나요?`, answer: `네. 앱 설치 없이 모바일과 PC 브라우저에서 바로 사용할 수 있습니다.` },
    ],
  },
  th: {
    yearSuffix: '(2026) — ฟรี ไม่ต้องสมัคร',
    descLead: 'ใช้งาน',
    descTail: 'ฟรี 100% ปี 2026 ไม่ต้องสมัครสมาชิก ไม่มีลายน้ำ ประมวลผลเร็วและปลอดภัยบนเบราว์เซอร์โดยตรง',
    quickAnswerTpl: (n, f) =>
      `เครื่องมือ ${n} ฟรีนี้ช่วยให้คุณได้ผลลัพธ์อย่างรวดเร็วในไม่กี่วินาทีโดยไม่ต้องสมัครสมาชิกหรือติดตั้งโปรแกรม ${f ? 'อัปโหลดไฟล์ของคุณ' : 'วางข้อความหรือข้อมูล'} กดประมวลผล และดาวน์โหลดหรือคัดลอกได้ทันที ทุกขั้นตอนทำงานภายในเบราว์เซอร์อย่างเป็นส่วนตัว ไม่มีลายน้ำ`,
    guideHeadingTpl: (n) => `วิธีใช้งาน ${n} ออนไลน์ฟรี (2026)`,
    faqs3: (n, f) => [
      { question: `${n} ใช้งานฟรีไม่จำกัดจริงหรือไม่?`, answer: `จริง ใช้งานได้ฟรี 100% ไม่มีลายน้ำ ไม่ต้องสมัครสมาชิก และไม่จำกัดโควตาต่อวัน` },
      { question: `${f ? 'ไฟล์' : 'ข้อมูล'}ของฉันปลอดภัยหรือไม่?`, answer: `ปลอดภัย เพราะการประมวลผลเกิดขึ้นภายในเบราว์เซอร์บนอุปกรณ์ของคุณโดยตรง` },
      { question: `ใช้งานบนมือถือ iPhone และ Android ได้ไหม?`, answer: `ได้ รองรับ Chrome, Safari และ Edge ทั้งบนมือถือและคอมพิวเตอร์ทันที` },
    ],
  },
};

// Natural high-CTR per-tool localized titles for the highest-impression GSC queries
const NATURAL_LOCALIZED_TITLES_2026: Partial<Record<Exclude<GscPriorityLang, 'en'>, Record<string, string>>> = {
  vi: {
    'video-compressor': 'Giảm Dung Lượng Video Trực Tuyến (2026) — Miễn Phí',
    'video-to-gif': 'Chuyển Video Sang GIF Miễn Phí (2026) — Không Logo Mờ',
    'gif-maker': 'Tạo Ảnh GIF Trực Tuyến Miễn Phí (2026) — Không Logo',
    'gif-compress': 'Nén Dung Lượng GIF Miễn Phí (2026) — Nhanh & Nét',
    'gif-to-mp4': 'Chuyển GIF Sang MP4 Miễn Phí (2026) — Full HD',
    'video-trimmer': 'Cắt Video Online Miễn Phí (2026) — Không Logo Mờ',
    'word-to-pdf': 'Chuyển Word Sang PDF Miễn Phí (2026) — Nhanh Gọn',
    'merge-pdf': 'Ghép File PDF Online Miễn Phí (2026) — Không Đăng Ký',
    'split-pdf': 'Tách Trang PDF Online Miễn Phí (2026) — Nhanh & Sạch',
    'sign-pdf': 'Ký PDF Online Miễn Phí (2026) — Chữ Ký Điện Tử',
    'ocr-pdf': 'OCR PDF Sang Văn Bản Miễn Phí (2026) — Chính Xác',
    'keyword-research-tool': 'Nghiên Cứu Từ Khóa SEO Miễn Phí (2026) — Nhanh',
    'seo-score-checker': 'Kiểm Tra Điểm SEO Miễn Phí (2026) — Audit Nhanh',
    'backlink-checker': 'Kiểm Tra Backlink Miễn Phí (2026) — Không Đăng Ký',
    'plagiarism-checker': 'Kiểm Tra Đạo Văn Miễn Phí (2026) — Không Giới Hạn',
    'ai-detector': 'Kiểm Tra Nội Dung AI Miễn Phí (2026) — Chuẩn Xác',
    'gif-speed-changer': 'Chỉnh Tốc Độ GIF Trực Tuyến (2026) — Miễn Phí',
    'article-rewriter': 'Viết Lại Bài Viết Miễn Phí (2026) — Tự Nhiên',
  },
  ja: {
    'video-to-gif': '動画をGIFにする無料ツール (2026) — 登録不要',
    'video-compressor': '動画圧縮 オンライン無料 (2026) — 高画質・登録不要',
    'gif-maker': '無料GIF作成ツール (2026) — 透かしなし・登録不要',
    'gif-compress': 'GIF圧縮 オンライン無料 (2026) — 画質維持',
    'gif-to-mp4': 'GIFをMP4に変換 無料 (2026) — 高画質・登録不要',
    'gif-speed-changer': 'GIF速度変更ツール 無料 (2026) — 倍速・スロー対応',
    'gif-reverser': 'GIF・動画逆再生サイト 無料 (2026) — 登録不要',
    'video-trimmer': '動画カット・トリミング無料 (2026) — 登録不要',
    'word-to-pdf': 'WordをPDFに変換 無料 (2026) — 透かしなし',
    'grayscale-pdf': 'PDF白黒変換 オンライン無料 (2026) — 登録不要',
    'merge-pdf': 'PDF結合 オンライン無料 (2026) — 登録不要',
    'split-pdf': 'PDF分割 オンライン無料 (2026) — 高速・登録不要',
    'sign-pdf': 'PDF電子署名 無料オンライン (2026) — 登録不要',
    'ocr-pdf': 'PDF OCR 文字起こし無料 (2026) — 登録不要',
    'keyword-research-tool': '無料キーワード調査ツール (2026) — 登録不要',
    'seo-score-checker': '無料SEOスコア診断ツール (2026) — 即時監査',
    'sitemap-generator': 'サイトマップ生成ツール 無料 (2026) — XML出力',
    'backlink-checker': '無料被リンクチェッカー (2026) — 登録不要',
    'plagiarism-checker': '無料コピペ・剽窃チェック (2026) — 登録不要',
    'ai-detector': '無料AI文章チェッカー (2026) — 登録不要',
  },
  fr: {
    'video-compressor': 'Compresser une Vidéo en Ligne (2026) — Gratuit',
    'video-to-gif': 'Convertir Vidéo en GIF Gratuit (2026) — Sans Filigrane',
    'gif-maker': 'Créateur de GIF Gratuit (2026) — Sans Filigrane',
    'gif-speed-changer': 'Changer la Vitesse d’un GIF (2026) — Gratuit',
    'keyword-research-tool': 'Générateur de Mots-Clés Gratuit (2026) — Sans Inscription',
    'seo-score-checker': 'Test Score SEO Gratuit (2026) — Audit Instantané',
    'backlink-checker': 'Vérifier Backlinks Gratuit (2026) — Sans Inscription',
    'plagiarism-checker': 'Détecteur de Plagiat Gratuit (2026) — Sans Inscription',
    'word-to-pdf': 'Convertir Word en PDF Gratuit (2026) — Sans Filigrane',
    'merge-pdf': 'Fusionner PDF en Ligne Gratuit (2026) — Sans Inscription',
  },
  de: {
    'video-compressor': 'Video komprimieren online (2026) — Kostenlos',
    'video-to-gif': 'Video in GIF umwandeln (2026) — Ohne Wasserzeichen',
    'gif-maker': 'GIF erstellen online (2026) — Kostenlos & Schnell',
    'gif-speed-changer': 'GIF Geschwindigkeit ändern (2026) — Kostenlos',
    'keyword-research-tool': 'Keyword-Recherche Tool kostenlos (2026) — Ohne Anmeldung',
    'seo-score-checker': 'SEO-Score testen kostenlos (2026) — Sofort-Audit',
    'backlink-checker': 'Backlinks prüfen kostenlos (2026) — Ohne Anmeldung',
    'plagiarism-checker': 'Plagiatsprüfung kostenlos (2026) — Ohne Anmeldung',
    'word-to-pdf': 'Word in PDF umwandeln kostenlos (2026) — Ohne Wasserzeichen',
    'merge-pdf': 'PDF zusammenfügen kostenlos (2026) — Ohne Anmeldung',
  },
  es: {
    'video-compressor': 'Comprimir Video Online Gratis (2026) — Sin Registro',
    'video-to-gif': 'Convertir Video a GIF Gratis (2026) — Sin Marca de Agua',
    'gif-maker': 'Creador de GIF Online Gratis (2026) — Sin Marca',
    'gif-speed-changer': 'Cambiar Velocidad de GIF Gratis (2026) — Sin Marca',
    'keyword-research-tool': 'Herramienta Palabras Clave Gratis (2026) — Sin Registro',
    'seo-score-checker': 'Comprobar Puntuación SEO Gratis (2026) — Auditoría',
    'backlink-checker': 'Ver Backlinks de una Web Gratis (2026) — Sin Registro',
    'ai-detector': 'Detector de IA Gratis (2026) — Sin Registro',
    'plagiarism-checker': 'Detector de Plagio Gratis (2026) — Sin Registro',
    'word-to-pdf': 'Convertir Word a PDF Gratis (2026) — Sin Marca',
    'merge-pdf': 'Unir PDF Online Gratis (2026) — Sin Registro',
  },
  pt: {
    'video-compressor': 'Comprimir Vídeo Online Grátis (2026) — Sem Cadastro',
    'video-to-gif': 'Converter Vídeo para GIF Grátis (2026) — Sem Marca',
    'gif-speed-changer': 'Mudar Velocidade de GIF Grátis (2026) — Sem Marca',
    'keyword-research-tool': 'Pesquisa de Palavras-Chave Grátis (2026) — Sem Cadastro',
    'backlink-checker': 'Verificar Backlinks Grátis (2026) — Sem Cadastro',
    'plagiarism-checker': 'Detector de Plágio Grátis (2026) — Sem Cadastro',
    'word-to-pdf': 'Converter Word para PDF Grátis (2026) — Sem Marca',
    'merge-pdf': 'Juntar PDF Online Grátis (2026) — Sem Cadastro',
  },
  ru: {
    'grayscale-pdf': 'Конвертировать PDF в черно-белый онлайн (2026) — Бесплатно',
    'backlink-checker': 'Проверка обратных ссылок онлайн (2026) — Бесплатно',
    'gif-speed-changer': 'Изменить скорость GIF онлайн (2026) — Бесплатно',
    'plagiarism-checker': 'Проверка на плагиат онлайн (2026) — Бесплатно',
  },
  it: {
    'backlink-checker': 'Controllo Backlink Gratis (2026) — Senza Registrazione',
    'seo-score-checker': 'Test Punteggio SEO Gratis (2026) — Audit Istantaneo',
    'gif-speed-changer': 'Cambiare Velocità GIF Gratis (2026) — Senza Filigrana',
  },
};

function isGscPriorityLang(lang: LangCode): lang is GscPriorityLang {
  return (GSC_PRIORITY_LOCALES as readonly string[]).includes(lang);
}

function clampDesc(text: string, maxLen = 155): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 100 ? sliced.slice(0, lastSpace) : sliced).replace(/[,:;—–-]+$/, '').trim()}.`;
}

export function getGscPriorityToolSeo(
  slug: string,
  lang: LangCode,
  localToolName: string,
  isFileTool: boolean,
): GscPriorityResolved | null {
  const enEntry = GSC_PRIORITY_EN[slug];
  if (!enEntry) return null;

  if (lang === 'en') {
    return {
      ...enEntry,
      isGscPriority: true,
    };
  }

  if (!isGscPriorityLang(lang)) return null;

  const pack = LOCALE_META_PACKS[lang];
  const customTitle = NATURAL_LOCALIZED_TITLES_2026[lang]?.[slug];
  const title = customTitle || `${localToolName} ${pack.yearSuffix}`;
  const cleanH1 = title.replace(/\s*[—–-]\s*[^—–-]+$/, '').trim() || `${localToolName} (2026)`;
  const description = clampDesc(`${pack.descLead} ${localToolName} — ${pack.descTail}`, 155);

  return {
    title,
    h1: cleanH1,
    description,
    quickAnswer: pack.quickAnswerTpl(localToolName, isFileTool),
    guideHeading: pack.guideHeadingTpl(localToolName),
    faqs: pack.faqs3(localToolName, isFileTool),
    isGscPriority: true,
  };
}
