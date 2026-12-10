import React, { useState } from 'react';
import { FileText, PenLine, Film, LayoutTemplate, ArrowRight, Flame, TrendingUp, Globe } from 'lucide-react';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import { getToolsByStudio, getLocalizedToolName, getLocalizedToolDesc, getToolBySlug, type StudioId } from '../toolsCatalog';
import { getTopPopularTools, TRENDING_SEARCHES } from '../analytics';
import { TOP_COUNTRIES, type TopCountryConfig } from '../topCountries';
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
  const [displayCount, setDisplayCount] = useState<number>(12);

  const boxes: {
    id: StudioId;
    path: string;
    count: number;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    accentBg: string;
    accentBorder: string;
    accentText: string;
    badgeClass: string;
    topRule: string;
  }[] = [
    {
      id: 'pdf',
      path: buildLocalizedPath('/pdf-studio', lang),
      count: getToolsByStudio('pdf').length,
      title: t.studios.pdf.title,
      subtitle: t.studios.pdf.subtitle,
      icon: <FileText className="w-5 h-5 sm:w-6 sm:h-6" />,
      accentBg: 'bg-[#1D4ED8]/10 text-[#1D4ED8]',
      accentBorder: 'hover:border-[#1D4ED8]/55',
      accentText: 'text-[#1D4ED8]',
      badgeClass: 'bg-[#1D4ED8]/10 text-[#1D4ED8] border-[#1D4ED8]/20',
      topRule: 'bg-[#1D4ED8]',
    },
    {
      id: 'writing',
      path: buildLocalizedPath('/writing-studio', lang),
      count: getToolsByStudio('writing').length,
      title: t.studios.writing.title,
      subtitle: t.studios.writing.subtitle,
      icon: <PenLine className="w-5 h-5 sm:w-6 sm:h-6" />,
      accentBg: 'bg-[#C9A227]/15 text-[#9A7812]',
      accentBorder: 'hover:border-[#C9A227]/75',
      accentText: 'text-[#9A7812]',
      badgeClass: 'bg-[#C9A227]/15 text-[#7F620A] border-[#C9A227]/35',
      topRule: 'bg-[#C9A227]',
    },
    {
      id: 'gif',
      path: buildLocalizedPath('/gif-studio', lang),
      count: getToolsByStudio('gif').length,
      title: t.studios.gif.title,
      subtitle: t.studios.gif.subtitle,
      icon: <Film className="w-5 h-5 sm:w-6 sm:h-6" />,
      accentBg: 'bg-[#7C3AED]/10 text-[#7C3AED]',
      accentBorder: 'hover:border-[#7C3AED]/55',
      accentText: 'text-[#7C3AED]',
      badgeClass: 'bg-[#7C3AED]/10 text-[#6D28D9] border-[#7C3AED]/20',
      topRule: 'bg-[#7C3AED]',
    },
    {
      id: 'notion',
      path: buildLocalizedPath('/notion-studio', lang),
      count: getToolsByStudio('notion').length,
      title: t.studios.notion.title,
      subtitle: t.studios.notion.subtitle,
      icon: <LayoutTemplate className="w-5 h-5 sm:w-6 sm:h-6" />,
      accentBg: 'bg-[#111111] text-white',
      accentBorder: 'hover:border-[#111111]',
      accentText: 'text-[#111111]',
      badgeClass: 'bg-[#111111] text-white border-[#111111]',
      topRule: 'bg-[#111111]',
    },
  ];

  const allPopularTools = React.useMemo(() => getTopPopularTools(48), []);
  const popularTools = React.useMemo(() => allPopularTools.slice(0, displayCount), [allPopularTools, displayCount]);

  const activeCountryLabel = countryHighlight?.countryName || detectedCountryName || null;

  const go = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(path);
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
          <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-white/75 max-w-2xl mx-auto leading-relaxed">
            {countryHighlight ? countryHighlight.heroIntro : t.heroSubtitle}
          </p>
          {activeCountryLabel && (
            <p className="mt-3 text-xs sm:text-sm font-semibold text-[#E5C158] flex items-center justify-center gap-1.5">
              <Globe className="w-4 h-4 shrink-0" />
              <span>{t.geoCountryBanner.replace('{country}', activeCountryLabel)}</span>
            </p>
          )}
        </div>
      </section>

      {/* 4 SMALL STUDIO BOXES */}
      <section className="max-w-6xl mx-auto px-3 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6 items-stretch">
          {boxes.map((box) => (
            <a
              key={box.id}
              href={box.path}
              onClick={(e) => {
                e.preventDefault();
                onOpenStudio(box.id);
              }}
              className={`studio-card group flex flex-col justify-between bg-white rounded-2xl border border-[#0A1633]/12 ${box.accentBorder} shadow-sm hover:shadow-lg overflow-hidden text-start focus-visible:outline-2 focus-visible:outline-offset-2`}
            >
              <div>
                <div className={`h-1.5 w-full ${box.topRule}`} />
                <div className="p-4 sm:p-5 lg:p-6">
                  <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center ${box.accentBg}`}>
                    {box.icon}
                  </div>
                  <h2 className="mt-3 sm:mt-4 font-display font-bold text-base sm:text-lg text-[#0A1633] group-hover:text-[#1D4ED8] transition-colors">
                    {box.title}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#0A1633]/70 line-clamp-2">
                    {box.subtitle}
                  </p>
                </div>
              </div>
              <div className="p-4 sm:p-5 lg:p-6 pt-0 flex items-center justify-between border-t border-[#0A1633]/6 mt-2">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${box.badgeClass}`}>
                  {box.count} Tools
                </span>
                <span className={`inline-flex items-center text-xs font-bold ${box.accentText} group-hover:translate-x-1 transition-transform`}>
                  <span>Explore</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* POPULAR TOOLS GRID (LAZY LOADED 12 AT A TIME) */}
      <section className="max-w-6xl mx-auto px-3 sm:px-6 py-6 sm:py-10">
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
                  <p className="mt-0.5 text-xs text-[#0A1633]/65 line-clamp-2">
                    {toolDesc}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#0A1633]/30 group-hover:text-[#1D4ED8] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
              </a>
            );
          })}
        </div>

        {displayCount < allPopularTools.length && (
          <div className="mt-8 text-center">
            <button
              onClick={() => setDisplayCount((prev) => Math.min(allPopularTools.length, prev + 12))}
              className="px-6 py-3 bg-[#0A1633] text-white hover:bg-[#13254D] font-display font-bold text-sm rounded-xl shadow-md transition-all inline-flex items-center gap-2"
            >
              <span>Load More Tools</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>

      {/* TRENDING SEARCH KEYWORDS */}
      <section className="max-w-6xl mx-auto px-3 sm:px-6 py-8 sm:py-12 border-t border-[#0A1633]/10 mt-6">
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
