import React, { useState, useEffect } from 'react';
import {
  FileText,
  Image,
  Film,
  Volume2,
  PenLine,
  RefreshCw,
  Calculator,
  Terminal,
  Briefcase,
  Gamepad2,
  ArrowRight,
  Globe,
  Flame,
} from 'lucide-react';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import {
  STUDIO_TOOL_COUNTS,
  getToolsByStudio,
  getLocalizedToolName,
  getLocalizedToolDesc,
  type StudioId,
  type StudioTool,
} from '../toolsCatalog';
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

export const HomePage: React.FC<HomePageProps> = ({
  lang,
  t,
  onOpenStudio,
  onNavigate,
  detectedCountryName,
  countryHighlight,
}) => {
  const [popularTools, setPopularTools] = useState<StudioTool[]>([]);
  const [displayCount, setDisplayCount] = useState<number>(12);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getToolsByStudio('pdf'),
      getToolsByStudio('image'),
      getToolsByStudio('writing'),
    ]).then(([pdf, image, writing]) => {
      if (cancelled) return;
      const combined = [...pdf.slice(0, 4), ...image.slice(0, 4), ...writing.slice(0, 4)];
      setPopularTools(combined);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const studiosList = [
    {
      id: 'pdf' as StudioId,
      path: buildLocalizedPath('/pdf-studio', lang),
      count: STUDIO_TOOL_COUNTS.pdf,
      title: 'PDF Studio',
      subtitle: 'Merge, split, compress, sign & convert PDF documents instantly.',
      icon: <FileText className="w-6 h-6" />,
      accentBg: 'bg-[#1D4ED8]/10 text-[#1D4ED8]',
      accentBorder: 'hover:border-[#1D4ED8]/55',
      accentText: 'text-[#1D4ED8]',
      badgeClass: 'bg-[#1D4ED8]/10 text-[#1D4ED8] border-[#1D4ED8]/20',
      topRule: 'bg-[#1D4ED8]',
    },
    {
      id: 'image' as StudioId,
      path: buildLocalizedPath('/image-studio', lang),
      count: STUDIO_TOOL_COUNTS.image,
      title: 'Image Studio',
      subtitle: 'Remove background, compress, resize, crop & convert photos.',
      icon: <Image className="w-6 h-6" />,
      accentBg: 'bg-[#059669]/10 text-[#059669]',
      accentBorder: 'hover:border-[#059669]/55',
      accentText: 'text-[#059669]',
      badgeClass: 'bg-[#059669]/10 text-[#059669] border-[#059669]/20',
      topRule: 'bg-[#059669]',
    },
    {
      id: 'video' as StudioId,
      path: buildLocalizedPath('/video-studio', lang),
      count: STUDIO_TOOL_COUNTS.video,
      title: 'Video & GIF Studio',
      subtitle: 'Resize for reels, compress MP4, make GIFs & trim clips.',
      icon: <Film className="w-6 h-6" />,
      accentBg: 'bg-[#7C3AED]/10 text-[#7C3AED]',
      accentBorder: 'hover:border-[#7C3AED]/55',
      accentText: 'text-[#7C3AED]',
      badgeClass: 'bg-[#7C3AED]/10 text-[#6D28D9] border-[#7C3AED]/20',
      topRule: 'bg-[#7C3AED]',
    },
    {
      id: 'audio' as StudioId,
      path: buildLocalizedPath('/audio-studio', lang),
      count: STUDIO_TOOL_COUNTS.audio,
      title: 'Audio Studio',
      subtitle: 'Cut MP3, record voice, text-to-speech & audio converters.',
      icon: <Volume2 className="w-6 h-6" />,
      accentBg: 'bg-[#0284C7]/10 text-[#0284C7]',
      accentBorder: 'hover:border-[#0284C7]/55',
      accentText: 'text-[#0284C7]',
      badgeClass: 'bg-[#0284C7]/10 text-[#0284C7] border-[#0284C7]/20',
      topRule: 'bg-[#0284C7]',
    },
    {
      id: 'writing' as StudioId,
      path: buildLocalizedPath('/writing-studio', lang),
      count: STUDIO_TOOL_COUNTS.writing,
      title: 'Writing & SEO Studio',
      subtitle: 'Paraphrase, grammar check, AI writer & SEO tools.',
      icon: <PenLine className="w-6 h-6" />,
      accentBg: 'bg-[#C9A227]/15 text-[#9A7812]',
      accentBorder: 'hover:border-[#C9A227]/75',
      accentText: 'text-[#9A7812]',
      badgeClass: 'bg-[#C9A227]/15 text-[#7F620A] border-[#C9A227]/35',
      topRule: 'bg-[#C9A227]',
    },
    {
      id: 'converter' as StudioId,
      path: buildLocalizedPath('/converter-studio', lang),
      count: STUDIO_TOOL_COUNTS.converter,
      title: 'Converter Studio',
      subtitle: 'All mega format converters, JSON, CSV, units & encodings.',
      icon: <RefreshCw className="w-6 h-6" />,
      accentBg: 'bg-[#4F46E5]/10 text-[#4F46E5]',
      accentBorder: 'hover:border-[#4F46E5]/55',
      accentText: 'text-[#4F46E5]',
      badgeClass: 'bg-[#4F46E5]/10 text-[#4F46E5] border-[#4F46E5]/20',
      topRule: 'bg-[#4F46E5]',
    },
    {
      id: 'calculator' as StudioId,
      path: buildLocalizedPath('/calculator-studio', lang),
      count: STUDIO_TOOL_COUNTS.calculator,
      title: 'Calculator Studio',
      subtitle: 'BMI, Loan EMI, percentage, age, tax & financial calculators.',
      icon: <Calculator className="w-6 h-6" />,
      accentBg: 'bg-[#16A34A]/10 text-[#16A34A]',
      accentBorder: 'hover:border-[#16A34A]/55',
      accentText: 'text-[#16A34A]',
      badgeClass: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/20',
      topRule: 'bg-[#16A34A]',
    },
    {
      id: 'dev' as StudioId,
      path: buildLocalizedPath('/dev-studio', lang),
      count: STUDIO_TOOL_COUNTS.dev,
      title: 'Developer Studio',
      subtitle: 'JSON formatter, minifier, JWT decoder, hash generator & QR.',
      icon: <Terminal className="w-6 h-6" />,
      accentBg: 'bg-[#0A1633]/10 text-[#0A1633]',
      accentBorder: 'hover:border-[#0A1633]/55',
      accentText: 'text-[#0A1633]',
      badgeClass: 'bg-[#0A1633]/10 text-[#0A1633] border-[#0A1633]/20',
      topRule: 'bg-[#0A1633]',
    },
    {
      id: 'business' as StudioId,
      path: buildLocalizedPath('/business-studio', lang),
      count: STUDIO_TOOL_COUNTS.business,
      title: 'Business & Daily Studio',
      subtitle: 'Invoice generator, receipt maker, timesheet & business cards.',
      icon: 'Briefcase',
      accentBg: 'bg-[#D97706]/10 text-[#D97706]',
      accentBorder: 'hover:border-[#D97706]/55',
      accentText: 'text-[#D97706]',
      badgeClass: 'bg-[#D97706]/10 text-[#D97706] border-[#D97706]/20',
      topRule: 'bg-[#D97706]',
    },
    {
      id: 'fun' as StudioId,
      path: buildLocalizedPath('/fun-studio', lang),
      count: STUDIO_TOOL_COUNTS.fun,
      title: 'Fun & Life Studio',
      subtitle: 'Spin wheel, coin flip, random pickers, games & generators.',
      icon: <Gamepad2 className="w-6 h-6" />,
      accentBg: 'bg-[#DB2777]/10 text-[#DB2777]',
      accentBorder: 'hover:border-[#DB2777]/55',
      accentText: 'text-[#DB2777]',
      badgeClass: 'bg-[#DB2777]/10 text-[#DB2777] border-[#DB2777]/20',
      topRule: 'bg-[#DB2777]',
    },
  ];

  const activeCountryLabel = countryHighlight?.countryName || detectedCountryName || null;
  const visiblePopular = popularTools.slice(0, displayCount);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  return (
    <main className="flex-1 bg-[#F8FAFC]">
      {/* Hero Header */}
      <section className="bg-[#0A1633] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 text-center">
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-white max-w-4xl mx-auto leading-tight">
            {countryHighlight ? countryHighlight.heroTitle : '100% Free Online Tools — No Signup Required'}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-white/75 max-w-2xl mx-auto leading-relaxed">
            {countryHighlight ? countryHighlight.heroIntro : 'Ten focused studios for every daily task - PDFs, Images, Video, Audio, Writing, Converters, Calculators, Developers, Business and Fun - zero signup.'}
          </p>
          {activeCountryLabel && (
            <p className="mt-3 text-sm font-semibold text-[#C9A227] flex items-center justify-center gap-1.5">
              <Globe className="w-4 h-4 shrink-0" />
              <span>{t.geoCountryBanner?.replace('{country}', activeCountryLabel) || `Optimized for users in ${activeCountryLabel}`}</span>
            </p>
          )}
        </div>
      </section>

      {/* 10 Professional Category Studios Grid (5 per row on desktop) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-8">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#0A1633]">
            Explore 10 Professional Studios (455 Free Tools)
          </h2>
          <p className="mt-2 text-sm text-[#0A1633]/70">
            Select a studio below to access fast, secure browser utilities instantly. No installation, 100% free.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 items-stretch">
          {studiosList.map((box) => (
            <a
              key={box.id}
              href={box.path}
              onClick={(e) => {
                e.preventDefault();
                onOpenStudio(box.id);
              }}
              className={`group flex flex-col justify-between bg-white rounded-2xl border border-[#0A1633]/12 ${box.accentBorder} shadow-sm hover:shadow-lg overflow-hidden text-start cursor-pointer transition-all`}
            >
              <div>
                <div className={`h-1.5 w-full ${box.topRule}`} />
                <div className="p-5">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${box.accentBg}`}>
                    {box.icon}
                  </div>
                  <h3 className="mt-3 font-display font-bold text-base text-[#0A1633] group-hover:text-[#1D4ED8] transition-colors leading-snug">
                    {box.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#0A1633]/70 line-clamp-2 leading-relaxed">
                    {box.subtitle}
                  </p>
                </div>
              </div>
              <div className="p-5 pt-0 flex items-center justify-between border-t border-[#0A1633]/6 mt-2">
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${box.badgeClass}`}>
                  {box.count} Tools
                </span>
                <span className={`inline-flex items-center text-xs font-bold ${box.accentText} group-hover:translate-x-1 transition-transform`}>
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Popular Tools */}
      {visiblePopular.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-16">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-[#C9A227]/15 text-[#9A7812] flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-xl text-[#0A1633]">
              Most Popular Free Tools
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visiblePopular.map((tool) => {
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
                    <h4 className="font-display font-semibold text-base text-[#0A1633] group-hover:text-[#1D4ED8] transition-colors truncate">
                      {toolName}
                    </h4>
                    <p className="mt-0.5 text-xs text-[#0A1633]/65 line-clamp-2">
                      {toolDesc}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#0A1633]/30 group-hover:text-[#1D4ED8] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                </a>
              );
            })}
          </div>

          {displayCount < popularTools.length && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setDisplayCount((prev) => prev + 12)}
                className="px-6 py-3 bg-[#0A1633] text-white hover:bg-[#13254D] font-display font-bold text-sm rounded-xl shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Load More Tools</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}
    </main>
  );
};
