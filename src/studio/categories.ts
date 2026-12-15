import { STUDIO_TOOLS, type StudioTool } from './toolsCatalog';

export type CategoryId =
  | 'pdf'
  | 'image'
  | 'video'
  | 'audio'
  | 'writing'
  | 'converter'
  | 'calculator'
  | 'dev'
  | 'business'
  | 'fun';

export interface CategoryMeta {
  id: CategoryId;
  path: string;
  title: string;
  subtitle: string;
  iconName: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  badgeClass: string;
  topRule: string;
  bannerBorder: string;
  activeTab: string;
}

export const CATEGORIES_10: CategoryMeta[] = [
  {
    id: 'pdf',
    path: '/pdf-studio',
    title: 'PDF Studio',
    subtitle: 'Merge, split, compress, sign & edit PDFs',
    iconName: 'FileText',
    accentBg: 'bg-[#1D4ED8]/10 text-[#1D4ED8]',
    accentBorder: 'hover:border-[#1D4ED8]/60',
    accentText: 'text-[#1D4ED8]',
    badgeClass: 'bg-[#1D4ED8]/10 text-[#1D4ED8] border-[#1D4ED8]/20',
    topRule: 'bg-[#1D4ED8]',
    bannerBorder: 'border-b-[#1D4ED8]/50',
    activeTab: 'bg-[#1D4ED8] text-white',
  },
  {
    id: 'image',
    path: '/image-studio',
    title: 'Image Studio',
    subtitle: 'BG remover, passport photo, colors & edit',
    iconName: 'Image',
    accentBg: 'bg-[#059669]/10 text-[#059669]',
    accentBorder: 'hover:border-[#059669]/60',
    accentText: 'text-[#059669]',
    badgeClass: 'bg-[#059669]/10 text-[#059669] border-[#059669]/20',
    topRule: 'bg-[#059669]',
    bannerBorder: 'border-b-[#059669]/50',
    activeTab: 'bg-[#059669] text-white',
  },
  {
    id: 'video',
    path: '/video-studio',
    title: 'Video & GIF Studio',
    subtitle: 'Compress video, subtitles, GIFs & reels',
    iconName: 'Film',
    accentBg: 'bg-[#7C3AED]/10 text-[#7C3AED]',
    accentBorder: 'hover:border-[#7C3AED]/60',
    accentText: 'text-[#7C3AED]',
    badgeClass: 'bg-[#7C3AED]/10 text-[#6D28D9] border-[#7C3AED]/20',
    topRule: 'bg-[#7C3AED]',
    bannerBorder: 'border-b-[#7C3AED]/50',
    activeTab: 'bg-[#7C3AED] text-white',
  },
  {
    id: 'audio',
    path: '/audio-studio',
    title: 'Audio Studio',
    subtitle: 'MP3 cutter, TTS, converters & music tools',
    iconName: 'Volume2',
    accentBg: 'bg-[#0284C7]/10 text-[#0284C7]',
    accentBorder: 'hover:border-[#0284C7]/60',
    accentText: 'text-[#0284C7]',
    badgeClass: 'bg-[#0284C7]/10 text-[#0284C7] border-[#0284C7]/20',
    topRule: 'bg-[#0284C7]',
    bannerBorder: 'border-b-[#0284C7]/50',
    activeTab: 'bg-[#0284C7] text-white',
  },
  {
    id: 'writing',
    path: '/writing-studio',
    title: 'Writing & SEO Studio',
    subtitle: 'Paraphrase, grammar, plagiarism & SEO',
    iconName: 'PenLine',
    accentBg: 'bg-[#C9A227]/15 text-[#9A7812]',
    accentBorder: 'hover:border-[#C9A227]/80',
    accentText: 'text-[#9A7812]',
    badgeClass: 'bg-[#C9A227]/15 text-[#7F620A] border-[#C9A227]/35',
    topRule: 'bg-[#C9A227]',
    bannerBorder: 'border-b-[#C9A227]/50',
    activeTab: 'bg-[#C9A227] text-[#0A1633]',
  },
  {
    id: 'converter',
    path: '/converter-studio',
    title: 'Converter Studio',
    subtitle: 'All file, unit, currency & format converters',
    iconName: 'RefreshCw',
    accentBg: 'bg-[#4F46E5]/10 text-[#4F46E5]',
    accentBorder: 'hover:border-[#4F46E5]/60',
    accentText: 'text-[#4F46E5]',
    badgeClass: 'bg-[#4F46E5]/10 text-[#4F46E5] border-[#4F46E5]/20',
    topRule: 'bg-[#4F46E5]',
    bannerBorder: 'border-b-[#4F46E5]/50',
    activeTab: 'bg-[#4F46E5] text-white',
  },
  {
    id: 'calculator',
    path: '/calculator-studio',
    title: 'Calculator Studio',
    subtitle: 'EMI, BMI, age, GST, SIP & math calculators',
    iconName: 'Calculator',
    accentBg: 'bg-[#16A34A]/10 text-[#16A34A]',
    accentBorder: 'hover:border-[#16A34A]/60',
    accentText: 'text-[#16A34A]',
    badgeClass: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/20',
    topRule: 'bg-[#16A34A]',
    bannerBorder: 'border-b-[#16A34A]/50',
    activeTab: 'bg-[#16A34A] text-white',
  },
  {
    id: 'dev',
    path: '/dev-studio',
    title: 'Developer Studio',
    subtitle: 'Minifiers, Base64, JSON, QR & security',
    iconName: 'Code2',
    accentBg: 'bg-[#0A1633]/10 text-[#0A1633]',
    accentBorder: 'hover:border-[#0A1633]/60',
    accentText: 'text-[#0A1633]',
    badgeClass: 'bg-[#0A1633]/10 text-[#0A1633] border-[#0A1633]/20',
    topRule: 'bg-[#0A1633]',
    bannerBorder: 'border-b-white/30',
    activeTab: 'bg-white text-[#0A1633]',
  },
  {
    id: 'business',
    path: '/business-studio',
    title: 'Business & Daily Studio',
    subtitle: 'Invoices, resumes, planners, timers & IDs',
    iconName: 'Briefcase',
    accentBg: 'bg-[#D97706]/10 text-[#B45309]',
    accentBorder: 'hover:border-[#D97706]/60',
    accentText: 'text-[#B45309]',
    badgeClass: 'bg-[#D97706]/10 text-[#B45309] border-[#D97706]/25',
    topRule: 'bg-[#D97706]',
    bannerBorder: 'border-b-[#D97706]/50',
    activeTab: 'bg-[#D97706] text-white',
  },
  {
    id: 'fun',
    path: '/fun-studio',
    title: 'Fun & Life Studio',
    subtitle: 'Spin wheel, games, zodiac, festivals & more',
    iconName: 'Sparkles',
    accentBg: 'bg-[#7C3AED]/10 text-[#6D28D9]',
    accentBorder: 'hover:border-[#7C3AED]/60',
    accentText: 'text-[#6D28D9]',
    badgeClass: 'bg-[#7C3AED]/10 text-[#6D28D9] border-[#7C3AED]/25',
    topRule: 'bg-[#7C3AED]',
    bannerBorder: 'border-b-[#7C3AED]/50',
    activeTab: 'bg-[#7C3AED] text-white',
  },
];

export const CATEGORY_BY_ID: Record<CategoryId, CategoryMeta> = Object.fromEntries(
  CATEGORIES_10.map((c) => [c.id, c]),
) as Record<CategoryId, CategoryMeta>;

const AUDIO_SLUGS = new Set([
  'audio-cutter',
  'audio-merger',
  'voice-recorder',
  'video-to-mp3',
  'text-to-speech',
  'text-to-speech-40-langs',
  'bpm-finder-tap-tempo',
  'guitar-tuner',
  'metronome',
  'piano-online',
  'song-name-generator',
  'lyrics-finder-mood',
  'mp4-to-mp3-pro',
  'audio-trimmer',
  'audio-speed-pitch-changer',
  'audio-volume-booster',
  'audio-metadata-viewer',
]);

const IMAGE_SLUGS = new Set([
  'background-remover',
  'image-upscaler',
  'image-upscaler-pro',
  'ai-image-generator',
  'thumbnail-maker-pro',
  'youtube-thumbnail-maker-pro',
  'ai-profile-picture-maker',
  'passport-photo-maker',
  'background-changer',
  'photo-enhancer',
  'blur-background',
  'object-eraser',
  'meme-generator',
  'meme-generator-pro',
  'youtube-thumbnail-maker',
  'youtube-thumbnail-downloader',
  'poster-maker',
  'invitation-card-maker',
  'logo-maker',
  'instagram-post-maker',
  'notion-cover-maker',
  'color-picker-palette',
  'color-palette-generator',
  'gradient-generator',
  'color-contrast-checker',
  'image-color-picker',
  'random-color-generator',
  'image-to-prompts',
  'ai-image-prompt-generator',
  'heic-to-jpg',
  'heic-to-png-pro',
  'png-to-heic-view',
  'svg-to-png',
  'svg-to-jpg',
  'jpg-to-svg-trace',
  'ico-to-png',
  'image-compressor',
  'image-resizer',
  'image-converter',
  'image-cropper',
  'photo-editor',
  'watermark-remover',
  'image-watermark',
  'image-opacity',
  'image-hue-saturation',
  'image-invert-colors',
  'image-pixelate',
  'image-vignette',
  'image-exif-viewer',
  'image-dpi-changer',
  'image-aspect-ratio-crop',
  'image-splitter',
  'image-collage-maker',
  'image-add-text',
  'image-sticker-overlay',
  'image-noise-remover',
  'image-mirror-advanced',
  'image-tilt-shift',
  'image-duotone',
  'image-posterize',
  'image-solarize',
  'image-emboss',
  'image-edge-detector',
  'image-mosaic',
  'image-kaleidoscope',
  'image-glitch',
  'image-bw-film',
  'image-vintage-retro',
  'image-hdr-effect',
  'image-cartoon-effect',
  'image-oil-painting',
  'image-pencil-sketch',
  'image-watercolor',
  'image-pop-art',
  'image-neon-glow',
  'image-heatmap-thermal',
  'instagram-post-resizer',
  'instagram-story-resizer',
  'facebook-cover-maker',
  'whatsapp-dp-maker',
  'passport-photo-sheet-maker',
  'signature-maker',
  'image-to-pdf',
  'pdf-to-jpg-canvas',
  'jpg-to-png',
  'image-enlarger',
  'image-blur-background',
  'image-border-radius',
  'image-to-icon',
  'image-color-palette',
  'image-average-color',
  'image-dpi-checker',
  'image-aspect-ratio-calculator',
  'image-file-size-reducer',
  'image-format-info',
]);

const PDF_EXTRA_SLUGS = new Set([
  'delete-pages',
  'extract-pages',
  'rotate-pdf',
  'watermark-pdf',
  'add-page-numbers',
  'add-header-footer',
  'add-watermark-bulk',
  'pdf-merger-pro',
  'pdf-splitter-pro',
  'pdf-compressor-pro',
  'pdf-password-protector',
  'pdf-password-remover',
  'pdf-metadata-editor',
  'pdf-to-text',
  'pdf-to-txt-pro',
  'pdf-to-docx-pro',
  'docx-to-pdf-pro',
  'xlsx-to-pdf-pro',
  'pdf-to-excel',
  'pdf-to-xlsx-pro',
  'sign-pdf',
  'pdf-form-filler',
  'pdf-redactor',
  'pdf-cropper',
  'pdf-unlocker-pro',
]);

const PDF_CONVERTER_EXCLUDES = new Set([
  'epub-to-pdf',
  'pdf-to-epub',
  'odt-to-pdf',
  'pdf-to-odt',
  'rtf-to-pdf',
  'pdf-to-rtf',
  'mobi-to-pdf',
  'pdf-to-mobi',
]);

const FUN_SLUGS = new Set([
  'spin-wheel-decision-maker',
  'random-name-number-picker',
  'love-calculator',
  'tic-tac-toe-game',
  'memory-game',
  'rock-paper-scissors',
  'daily-horoscope',
  'name-numerology',
  'coin-toss-dice-roller',
  'birthday-countdown',
  'festival-calendar-global',
  'public-holiday-checker',
  'countdown-to-festival',
  'zodiac-star-sign-finder',
  'chinese-zodiac-finder',
  'birthstone-finder',
  'cricket-points-table-maker',
  'football-points-table-maker',
  'tournament-bracket-maker',
  'team-name-generator',
  'match-countdown',
  'moon-phase-finder',
  'fake-name-generator',
  'fake-address-generator',
  'fake-company-name-generator',
  'random-quote-generator',
  'random-date-generator',
  'random-word-generator',
  'random-quiz-generator',
  'science-quiz-generator',
  'baby-name-generator',
  'pet-name-generator',
  'name-in-different-languages',
  'emoji-picker-copy',
  'stylish-font-generator',
  'username-generator',
  'weather-outfit-suggester',
  'periodic-table-finder',
  'chemical-formula-finder',
  'table-generator-pahada',
  'recipe-finder-ingredients',
  'coin-flip-dice-roller',
]);

const DEV_SLUGS = new Set([
  'html-minifier',
  'css-minifier',
  'js-minifier',
  'base64-encoder-decoder',
  'url-encoder',
  'url-decoder',
  'text-to-binary',
  'binary-to-text',
  'bin-to-hex',
  'hex-to-bin',
  'decimal-to-binary',
  'binary-to-decimal',
  'css-to-scss',
  'scss-to-css',
  'json-to-xml',
  'xml-to-json',
  'yaml-to-json',
  'json-to-yaml',
  'csv-to-json',
  'json-to-csv',
  'html-to-markdown',
  'markdown-to-html',
  'md-to-html',
  'password-generator',
  'password-strength-uuid-generator',
  'password-leak-checker',
  'link-safety-checker',
  'email-format-checker',
  'fake-website-checker',
  'otp-code-generator',
  'secure-note-locker',
  'qr-code-generator',
  'qr-code-scanner',
  'barcode-generator',
  'json-formatter',
  'url-shortener-display',
  'schema-generator',
  'open-graph-generator',
  'meta-tag-generator',
  'sitemap-generator',
  'robots-txt-generator',
  'xml-sitemap-checker',
  'page-speed-insights',
  'mobile-friendly-test',
  'website-speed-checker',
  'broken-link-checker',
  'internet-speed-estimator',
  'password-strength-pro',
  'ip-lookup',
  'internet-speed-test',
  'json-formatter-validator',
  'url-encoder-decoder',
  'html-entity-encoder',
  'regex-tester',
  'jwt-decoder',
  'uuid-generator',
  'hash-generator',
  'color-converter',
  'timestamp-converter',
  'html-formatter',
  'xml-formatter',
  'sql-formatter',
  'cron-expression-builder',
  'password-strength-checker',
  'sitemap-xml-generator',
  'open-graph-preview',
  'favicon-generator',
  'css-formatter',
  'js-formatter',
  'sql-minifier',
  'jwt-encoder',
]);

const BUSINESS_SLUGS = new Set([
  'invoice-generator',
  'gst-invoice-checker',
  'invoice-generator-global',
  'invoice-generator-pro-gst',
  'resume-builder-pro',
  'salary-slip-generator',
  'quotation-generator',
  'business-name-generator',
  'business-name-pro',
  'business-idea-generator-pro',
  'ai-chat-assistant',
  'study-helper-pro',
  'youtube-video-ideas-pro',
  'instagram-bio-generator-pro',
  'visiting-card-maker',
  'ai-business-idea-generator',
  'stopwatch-online',
  'countdown-timer-tool',
  'world-clock-tool',
  'alarm-clock-tool',
  'pomodoro-timer-tool',
  'packing-checklist-generator',
  'pincode-ifsc-checker',
  'meal-planner',
  'baby-food-chart',
  'baby-height-weight-chart',
  'room-size-planner',
  'global-id-number-checker',
  'global-tax-id-checker',
  'global-bank-code-checker',
  'global-phone-number-checker',
  'global-postal-code-checker',
  'global-passport-number-checker',
  'stopwatch-timer',
]);

export function classifyToolToCategory(tool: StudioTool): CategoryId {
  const s = tool.slug;

  if (
    AUDIO_SLUGS.has(s) ||
    /^(mp3|wav|ogg|m4a|aac|flac|amr)-to-(mp3|wav|ogg|m4a|aac|flac|amr|mp4)/.test(s)
  ) {
    return 'audio';
  }

  if (
    s !== 'youtube-video-ideas-pro' &&
    (s.includes('gif') ||
      s.includes('video') ||
      s === 'screen-recorder' ||
    s === 'slideshow-maker' ||
    s === 'add-subtitles-to-video' ||
    s === 'auto-subtitle-generator' ||
    s === 'loop-video' ||
    s === 'add-text-to-video' ||
    s === 'resize-video-reels' ||
    s === 'add-audio-to-video' ||
    s === 'add-emoji-to-video' ||
      s === 'ai-video-prompt-generator' ||
      /^(mov|mp4|avi|mkv|webm|wmv|flv|3gp|mts)-to-(mov|mp4|avi|mkv|webm|wmv|flv|3gp|mts|gif|webp)/.test(s))
  ) {
    return 'video';
  }

  if (IMAGE_SLUGS.has(s)) {
    return 'image';
  }

  if (
    (tool.studio === 'pdf' &&
      s.includes('pdf') &&
      !s.endsWith('-mega') &&
      !PDF_CONVERTER_EXCLUDES.has(s)) ||
    PDF_EXTRA_SLUGS.has(s)
  ) {
    return 'pdf';
  }

  if (FUN_SLUGS.has(s)) {
    return 'fun';
  }

  if (
    s !== 'reading-time-calculator' &&
    s !== 'seo-score-calculator' &&
    (s.includes('calculator') ||
      s.includes('estimator') ||
      s === 'fuel-cost-trip-global' ||
      s === 'loan-comparison' ||
      s === 'maths-formula-finder' ||
      s === 'blood-group-compatibility' ||
      s === 'food-calorie-finder' ||
      s === 'emi-advanced' ||
      s === 'mutual-fund-lumpsum' ||
      s === 'salary-tax-new-vs-old' ||
      s === 'home-loan-emi-prepayment' ||
      s === 'car-emi-down-payment' ||
      s === 'age-in-days-hours' ||
      s === 'loan-eligibility')
  ) {
    return 'calculator';
  }

  if (DEV_SLUGS.has(s)) {
    return 'dev';
  }

  if (
    s !== 'case-converter' &&
    (s.includes('-to-') ||
      s.includes('converter') ||
      s.includes('zip') ||
      s.includes('rar') ||
      s.includes('7z') ||
      s.includes('tar-'))
  ) {
    return 'converter';
  }

  if (tool.studio === 'notion' || BUSINESS_SLUGS.has(s)) {
    return 'business';
  }

  return 'writing';
}

export function getToolsByCategory(cat: CategoryId): StudioTool[] {
  return STUDIO_TOOLS.filter((tool) => classifyToolToCategory(tool) === cat);
}

export function getCategoryForTool(tool: StudioTool): CategoryMeta {
  return CATEGORY_BY_ID[classifyToolToCategory(tool)];
}

export function isCategoryId(value: string): value is CategoryId {
  return value in CATEGORY_BY_ID;
}
