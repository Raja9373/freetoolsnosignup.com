import React, { useMemo, useRef, useState } from 'react';
import {
  FileText,
  Image,
  Film,
  Volume2,
  PenLine,
  RefreshCw,
  Calculator,
  Code2,
  Briefcase,
  Sparkles,
  ArrowRight,
  Flame,
  TrendingUp,
  Globe,
  X,
} from 'lucide-react';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import {
  STUDIO_TOOLS,
  getLocalizedToolName,
  getLocalizedToolDesc,
  type StudioId,
  type StudioTool,
} from '../toolsCatalog';
import { getTopPopularTools, TRENDING_SEARCHES } from '../analytics';
import { type TopCountryConfig } from '../topCountries';
import { ToolIcon } from '../components/ToolIcon';

interface HomePageProps {
  lang: LangCode;
  t: UIStrings;
  onOpenStudio: (studio: StudioId) => void;
  onNavigate?: (path: string) => void;
  detectedCountryName?: string | null;
  countryHighlight?: TopCountryConfig | null;
}

type HomeCategoryId =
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

const AUDIO_SLUGS = new Set([
  'audio-cutter',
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
]);

const IMAGE_SLUGS = new Set([
  'background-remover',
  'image-upscaler',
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
]);

const PDF_EXTRA_SLUGS = new Set([
  'delete-pages',
  'extract-pages',
  'add-page-numbers',
  'add-header-footer',
  'add-watermark-bulk',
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
  'barcode-generator',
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
]);

const BUSINESS_SLUGS = new Set([
  'invoice-generator-global',
  'salary-slip-generator',
  'quotation-generator',
  'business-name-generator',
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
]);

function classifyToolToCategory(tool: StudioTool): HomeCategoryId {
  const s = tool.slug;

  // 1. Audio Studio
  if (
    AUDIO_SLUGS.has(s) ||
    /^(mp3|wav|ogg|m4a|aac|flac|amr)-to-(mp3|wav|ogg|m4a|aac|flac|amr|mp4)/.test(s)
  ) {
    return 'audio';
  }

  // 2. Video & GIF Studio
  if (
    s.includes('gif') ||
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
    /^(mov|mp4|avi|mkv|webm|wmv|flv|3gp|mts)-to-(mov|mp4|avi|mkv|webm|wmv|flv|3gp|mts|gif|webp)/.test(s)
  ) {
    return 'video';
  }

  // 3. Image Studio
  if (IMAGE_SLUGS.has(s)) {
    return 'image';
  }

  // 4. PDF Studio
  if (
    (tool.studio === 'pdf' &&
      s.includes('pdf') &&
      !s.endsWith('-mega') &&
      !PDF_CONVERTER_EXCLUDES.has(s)) ||
    PDF_EXTRA_SLUGS.has(s)
  ) {
    return 'pdf';
  }

  // 5. Fun & Life Studio
  if (FUN_SLUGS.has(s)) {
    return 'fun';
  }

  // 6. Calculator Studio
  if (
    s.includes('calculator') ||
    s.includes('estimator') ||
    s === 'fuel-cost-trip-global' ||
    s === 'loan-comparison' ||
    s === 'maths-formula-finder' ||
    s === 'blood-group-compatibility' ||
    s === 'food-calorie-finder'
  ) {
    return 'calculator';
  }

  // 7. Developer Studio
  if (DEV_SLUGS.has(s)) {
    return 'dev';
  }

  // 8. Converter Studio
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

  // 9. Business & Daily Studio (includes Notion planners/templates)
  if (tool.studio === 'notion' || BUSINESS_SLUGS.has(s)) {
    return 'business';
  }

  // 10. Writing & SEO Studio
  return 'writing';
}

export const HomePage: React.FC<HomePageProps> = ({
  lang,
  t,
  onNavigate,
  detectedCountryName,
  countryHighlight,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<HomeCategoryId | null>(null);
  const [categoryVisibleCount, setCategoryVisibleCount] = useState<number>(12);
  const [displayCount, setDisplayCount] = useState<number>(12);
  const categoryPanelRef = useRef<HTMLElement | null>(null);

  const toolsByCategory = useMemo(() => {
    const grouped: Record<HomeCategoryId, StudioTool[]> = {
      pdf: [],
      image: [],
      video: [],
      audio: [],
      writing: [],
      converter: [],
      calculator: [],
      dev: [],
      business: [],
      fun: [],
    };
    for (const tool of STUDIO_TOOLS) {
      grouped[classifyToolToCategory(tool)].push(tool);
    }
    return grouped;
  }, []);

  const studioBoxes: {
    id: HomeCategoryId;
    count: number;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    accentBg: string;
    accentBorder: string;
    accentText: string;
    badgeClass: string;
    topRule: string;
  }[] = useMemo(
    () => [
      {
        id: 'pdf',
        count: toolsByCategory.pdf.length,
        title: 'PDF Studio',
        subtitle: 'Merge, split, compress, sign & edit PDFs',
        icon: <FileText className="w-5 h-5" />,
        accentBg: 'bg-[#1D4ED8]/10 text-[#1D4ED8]',
        accentBorder: 'hover:border-[#1D4ED8]/60',
        accentText: 'text-[#1D4ED8]',
        badgeClass: 'bg-[#1D4ED8]/10 text-[#1D4ED8] border-[#1D4ED8]/20',
        topRule: 'bg-[#1D4ED8]',
      },
      {
        id: 'image',
        count: toolsByCategory.image.length,
        title: 'Image Studio',
        subtitle: 'BG remover, passport photo, colors & edit',
        icon: <Image className="w-5 h-5" />,
        accentBg: 'bg-[#059669]/10 text-[#059669]',
        accentBorder: 'hover:border-[#059669]/60',
        accentText: 'text-[#059669]',
        badgeClass: 'bg-[#059669]/10 text-[#059669] border-[#059669]/20',
        topRule: 'bg-[#059669]',
      },
      {
        id: 'video',
        count: toolsByCategory.video.length,
        title: 'Video & GIF Studio',
        subtitle: 'Compress video, subtitles, GIFs & reels',
        icon: <Film className="w-5 h-5" />,
        accentBg: 'bg-[#7C3AED]/10 text-[#7C3AED]',
        accentBorder: 'hover:border-[#7C3AED]/60',
        accentText: 'text-[#7C3AED]',
        badgeClass: 'bg-[#7C3AED]/10 text-[#6D28D9] border-[#7C3AED]/20',
        topRule: 'bg-[#7C3AED]',
      },
      {
        id: 'audio',
        count: toolsByCategory.audio.length,
        title: 'Audio Studio',
        subtitle: 'MP3 cutter, TTS, converters & music tools',
        icon: <Volume2 className="w-5 h-5" />,
        accentBg: 'bg-[#0284C7]/10 text-[#0284C7]',
        accentBorder: 'hover:border-[#0284C7]/60',
        accentText: 'text-[#0284C7]',
        badgeClass: 'bg-[#0284C7]/10 text-[#0284C7] border-[#0284C7]/20',
        topRule: 'bg-[#0284C7]',
      },
      {
        id: 'writing',
        count: toolsByCategory.writing.length,
        title: 'Writing & SEO Studio',
        subtitle: 'Paraphrase, grammar, plagiarism & SEO',
        icon: <PenLine className="w-5 h-5" />,
        accentBg: 'bg-[#C9A227]/15 text-[#9A7812]',
        accentBorder: 'hover:border-[#C9A227]/80',
        accentText: 'text-[#9A7812]',
        badgeClass: 'bg-[#C9A227]/15 text-[#7F620A] border-[#C9A227]/35',
        topRule: 'bg-[#C9A227]',
      },
      {
        id: 'converter',
        count: toolsByCategory.converter.length,
        title: 'Converter Studio',
        subtitle: 'All file, unit, currency & format converters',
        icon: <RefreshCw className="w-5 h-5" />,
        accentBg: 'bg-[#4F46E5]/10 text-[#4F46E5]',
        accentBorder: 'hover:border-[#4F46E5]/60',
        accentText: 'text-[#4F46E5]',
        badgeClass: 'bg-[#4F46E5]/10 text-[#4F46E5] border-[#4F46E5]/20',
        topRule: 'bg-[#4F46E5]',
      },
      {
        id: 'calculator',
        count: toolsByCategory.calculator.length,
        title: 'Calculator Studio',
        subtitle: 'EMI, BMI, age, GST, SIP & math calculators',
        icon: <Calculator className="w-5 h-5" />,
        accentBg: 'bg-[#16A34A]/10 text-[#16A34A]',
        accentBorder: 'hover:border-[#16A34A]/60',
        accentText: 'text-[#16A34A]',
        badgeClass: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/20',
        topRule: 'bg-[#16A34A]',
      },
      {
        id: 'dev',
        count: toolsByCategory.dev.length,
        title: 'Developer Studio',
        subtitle: 'Minifiers, Base64, JSON, QR & security',
        icon: <Code2 className="w-5 h-5" />,
        accentBg: 'bg-[#0A1633]/10 text-[#0A1633]',
        accentBorder: 'hover:border-[#0A1633]/60',
        accentText: 'text-[#0A1633]',
        badgeClass: 'bg-[#0A1633]/10 text-[#0A1633] border-[#0A1633]/20',
        topRule: 'bg-[#0A1633]',
      },
      {
        id: 'business',
        count: toolsByCategory.business.length,
        title: 'Business & Daily Studio',
        subtitle: 'Invoices, resumes, planners, timers & IDs',
        icon: <Briefcase className="w-5 h-5" />,
        accentBg: 'bg-[#D97706]/10 text-[#B45309]',
        accentBorder: 'hover:border-[#D97706]/60',
        accentText: 'text-[#B45309]',
        badgeClass: 'bg-[#D97706]/10 text-[#B45309] border-[#D97706]/25',
        topRule: 'bg-[#D97706]',
      },
      {
        id: 'fun',
        count: toolsByCategory.fun.length,
        title: 'Fun & Life Studio',
        subtitle: 'Spin wheel, games, zodiac, festivals & more',
        icon: <Sparkles className="w-5 h-5" />,
        accentBg: 'bg-[#7C3AED]/10 text-[#6D28D9]',
        accentBorder: 'hover:border-[#7C3AED]/60',
        accentText: 'text-[#6D28D9]',
        badgeClass: 'bg-[#7C3AED]/10 text-[#6D28D9] border-[#7C3AED]/25',
        topRule: 'bg-[#7C3AED]',
      },
    ],
    [toolsByCategory],
  );

  const allPopularTools = useMemo(() => getTopPopularTools(48), []);
  const popularTools = useMemo(
    () => allPopularTools.slice(0, displayCount),
    [allPopularTools, displayCount],
  );

  const activeCategoryMeta = useMemo(
    () => (selectedCategory ? studioBoxes.find((b) => b.id === selectedCategory) || null : null),
    [selectedCategory, studioBoxes],
  );

  const activeCategoryTools = useMemo(
    () => (selectedCategory ? toolsByCategory[selectedCategory] : []),
    [selectedCategory, toolsByCategory],
  );

  const activeCountryLabel = countryHighlight?.countryName || detectedCountryName || null;

  const go = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  const handleSelectStudioBox = (catId: HomeCategoryId) => {
    setSelectedCategory(catId);
    setCategoryVisibleCount(12);
    if (categoryPanelRef.current) {
      categoryPanelRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <main className="flex-1">
      {/* Compact Royal Navy Hero Header */}
      <section className="bg-[#0A1633] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 text-center">
          <h1
            className="font-display font-extrabold text-2xl sm:text-5xl tracking-tight text-white max-w-3xl mx-auto leading-[1.12]"
            style={{ textWrap: 'balance' }}
          >
            {countryHighlight ? countryHighlight.heroTitle : t.heroTitle}
          </h1>
          <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-white/75 max-w-3xl mx-auto leading-relaxed">
            {countryHighlight
              ? countryHighlight.heroIntro
              : 'Ten focused studios for every daily task - PDFs, Images, Video, Audio, Writing, Converters, Calculators, Developers, Business and Fun - zero signup.'}
          </p>
          {activeCountryLabel && (
            <p className="mt-3 text-xs sm:text-sm font-semibold text-[#E5C158] flex items-center justify-center gap-1.5">
              <Globe className="w-4 h-4 shrink-0" />
              <span>{t.geoCountryBanner.replace('{country}', activeCountryLabel)}</span>
            </p>
          )}
        </div>
      </section>

      {/* 10 PROFESSIONAL STUDIO BOXES (5 per row Desktop, 2 per row Mobile) */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-5 items-stretch">
          {studioBoxes.map((box) => {
            const isSelected = selectedCategory === box.id;
            return (
              <button
                key={box.id}
                type="button"
                onClick={() => handleSelectStudioBox(box.id)}
                className={`group flex flex-col justify-between bg-white rounded-2xl border ${
                  isSelected
                    ? 'border-[#C9A227] ring-2 ring-[#C9A227]/30 shadow-md'
                    : `border-[#0A1633]/12 ${box.accentBorder} shadow-sm hover:shadow-lg`
                } overflow-hidden text-start cursor-pointer transition-shadow`}
              >
                <div className="w-full">
                  <div className={`h-1.5 w-full ${box.topRule}`} />
                  <div className="p-3.5 sm:p-4 lg:p-5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${box.accentBg}`}
                    >
                      {box.icon}
                    </div>
                    <h2 className="mt-3 font-display font-bold text-sm sm:text-base text-[#0A1633] group-hover:text-[#1D4ED8] transition-colors leading-snug">
                      {box.title}
                    </h2>
                    <p className="mt-1 text-xs text-[#0A1633]/70 line-clamp-2 leading-relaxed">
                      {box.subtitle}
                    </p>
                  </div>
                </div>
                <div className="w-full px-3.5 sm:px-4 lg:px-5 pb-3.5 sm:pb-4 pt-2.5 flex items-center justify-between border-t border-[#0A1633]/6">
                  <span
                    className={`text-[11px] sm:text-xs font-bold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border ${box.badgeClass}`}
                  >
                    {box.count} Tools
                  </span>
                  <span
                    className={`inline-flex items-center text-[11px] sm:text-xs font-bold ${box.accentText}`}
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ACTIVE STUDIO CATEGORY TOOLS PANEL */}
      <section ref={categoryPanelRef} className="max-w-7xl mx-auto px-3 sm:px-6">
        {activeCategoryMeta && (
          <div className="mb-10 bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#0A1633]/10">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${activeCategoryMeta.accentBg}`}
                >
                  {activeCategoryMeta.icon}
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg sm:text-xl text-[#0A1633]">
                    {activeCategoryMeta.title}{' '}
                    <span className="text-sm font-semibold text-[#0A1633]/60">
                      ({activeCategoryTools.length} Tools)
                    </span>
                  </h3>
                  <p className="text-xs sm:text-sm text-[#0A1633]/65">
                    {activeCategoryMeta.subtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0A1633]/15 text-xs font-semibold text-[#0A1633]/80 hover:bg-[#0A1633] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {activeCategoryTools.slice(0, categoryVisibleCount).map((tool, idx) => {
                const toolUrl = buildLocalizedPath(`/tool/${tool.slug}`, lang);
                const toolName = getLocalizedToolName(tool, lang);
                const toolDesc = getLocalizedToolDesc(tool, lang);
                return (
                  <a
                    key={`${tool.slug}-${idx}`}
                    href={toolUrl}
                    onClick={(e) => go(e, toolUrl)}
                    className="group p-4 bg-[#FAF8F3]/60 hover:bg-white rounded-xl border border-[#0A1633]/10 hover:border-[#C9A227] shadow-xs hover:shadow-md transition-all flex items-start gap-3.5"
                  >
                    <div
                      className={`w-10 h-10 rounded-lg shrink-0 flex items-center justify-center ${activeCategoryMeta.accentBg}`}
                    >
                      <ToolIcon name={tool.icon} className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-display font-semibold text-sm sm:text-base text-[#0A1633] group-hover:text-[#1D4ED8] transition-colors truncate">
                        {toolName}
                      </h4>
                      <p className="mt-0.5 text-xs text-[#0A1633]/65 line-clamp-2">{toolDesc}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#0A1633]/30 group-hover:text-[#1D4ED8] shrink-0 mt-1" />
                  </a>
                );
              })}
            </div>

            {categoryVisibleCount < activeCategoryTools.length && (
              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={() =>
                    setCategoryVisibleCount((prev) =>
                      Math.min(activeCategoryTools.length, prev + 12),
                    )
                  }
                  className="px-6 py-2.5 bg-[#0A1633] text-white hover:bg-[#13254D] font-display font-bold text-sm rounded-xl shadow-sm transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>
                    Load More {activeCategoryMeta.title} ({activeCategoryTools.length - categoryVisibleCount} left)
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* POPULAR TOOLS GRID (LAZY LOADED 12 AT A TIME) */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#C9A227]/15 text-[#9A7812] flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-lg sm:text-xl text-[#0A1633]">
              Most Popular Free Tools
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {popularTools.map((tool) => {
            const toolUrl = buildLocalizedPath(`/tool/${tool.slug}`, lang);
            const toolName = getLocalizedToolName(tool, lang);
            const toolDesc = getLocalizedToolDesc(tool, lang);
            return (
              <a
                key={tool.slug}
                href={toolUrl}
                onClick={(e) => go(e, toolUrl)}
                className="group p-4 bg-white rounded-xl border border-[#0A1633]/10 hover:border-[#1D4ED8]/40 shadow-sm hover:shadow-md transition-all flex items-start gap-3.5"
              >
                <div className="w-10 h-10 rounded-lg bg-[#0A1633]/5 text-[#0A1633] group-hover:bg-[#1D4ED8]/10 group-hover:text-[#1D4ED8] shrink-0 flex items-center justify-center transition-colors">
                  <ToolIcon name={tool.icon} className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-display font-semibold text-sm sm:text-base text-[#0A1633] group-hover:text-[#1D4ED8] transition-colors truncate">
                    {toolName}
                  </h4>
                  <p className="mt-0.5 text-xs text-[#0A1633]/65 line-clamp-2">{toolDesc}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#0A1633]/30 group-hover:text-[#1D4ED8] shrink-0 mt-1" />
              </a>
            );
          })}
        </div>

        {displayCount < allPopularTools.length && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() =>
                setDisplayCount((prev) => Math.min(allPopularTools.length, prev + 12))
              }
              className="px-6 py-3 bg-[#0A1633] text-white hover:bg-[#13254D] font-display font-bold text-sm rounded-xl shadow-md transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Load More Tools</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>

      {/* TRENDING SEARCH KEYWORDS */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 py-8 sm:py-12 border-t border-[#0A1633]/10 mt-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-[#C9A227]" />
          <h4 className="font-display font-bold text-xs sm:text-sm text-[#0A1633]/70 uppercase tracking-wider">
            Trending Global Searches
          </h4>
        </div>
        <div className="flex flex-wrap gap-2">
          {TRENDING_SEARCHES.map((item) => {
            const targetUrl = buildLocalizedPath(`/tool/${item.slug}`, lang);
            return (
              <a
                key={item.slug}
                href={targetUrl}
                onClick={(e) => go(e, targetUrl)}
                className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white border border-[#0A1633]/10 text-[#0A1633]/80 hover:bg-[#0A1633] hover:text-white transition-colors"
              >
                {item.keyword}
              </a>
            );
          })}
        </div>
      </section>
    </main>
  );
};
