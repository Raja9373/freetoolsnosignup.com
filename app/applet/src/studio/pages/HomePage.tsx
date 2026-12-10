import React, { useState, useEffect } from 'react';
import { FileText, PenLine, Film, LayoutTemplate, ArrowRight, Globe, Flame } from 'lucide-react';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import { STUDIO_TOOL_COUNTS, getToolsByStudio, getLocalizedToolName, getLocalizedToolDesc, type StudioId, type StudioTool } from '../toolsCatalog';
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
      getToolsByStudio('gif'),
      getToolsByStudio('writing'),
    ]).then(([pdf, video, writing]) => {
      if (cancelled) return;
      const combined = [...pdf.slice(0, 4), ...video.slice(0, 4), ...writing.slice(0, 4)];
      setPopularTools(combined);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const boxes = [
    {
      id: 'pdf' as StudioId,
      path: buildLocalizedPath('/pdf-studio', lang),
      count: STUDIO_TOOL_COUNTS.pdf,
      title: t.studios.pdf.title,
      subtitle: t.studios.pdf.subtitle,
      icon: <FileText className="w-6 h-6" />,
      accentBg: 'bg-[#1D4ED8]/10 text-[#1D4ED8]',
      accentBorder: 'hover:border-[#1D4ED8]/55',
      accentText: 'text-[#1D4ED8]',
      badgeClass: 'bg-[#1D4ED8]/10 text-[#1D4ED8] border-[#1D4ED8]/20',
      topRule: 'bg-[#1D4ED8]',
    },
    {
      id: 'writing' as StudioId,
      path: buildLocalizedPath('/writing-studio', lang),
      count: STUDIO_TOOL_COUNTS.writing,
      title: t.studios.writing.title,
      subtitle: t.studios.writing.subtitle,
      icon: <PenLine className="w-6 h-6" />,
      accentBg: 'bg-[#C9A227]/15 text-[#9A7812]',
      accentBorder: 'hover:border-[#C9A227]/75',
      accentText: 'text-[#9A7812]',
      badgeClass: 'bg-[#C9A227]/15 text-[#7F620A] border-[#C9A227]/35',
      topRule: 'bg-[#C9A227]',
    },
    {
      id: 'gif' as StudioId,
      path: buildLocalizedPath('/gif-studio', lang),
      count: STUDIO_TOOL_COUNTS.gif,
      title: t.studios.gif.title,
      subtitle: t.studios.gif.subtitle,
      icon: <Film className="w-6 h-6" />,
      accentBg: 'bg-[#7C3AED]/10 text-[#7C3AED]',
      accentBorder: 'hover:border-[#7C3AED]/55',
      accentText: 'text-[#7C3AED]',
      badgeClass: 'bg-[#7C3AED]/10 text-[#6D28D9] border-[#7C3AED]/20',
      topRule: 'bg-[#7C3AED]',
    },
    {
      id: 'notion' as StudioId,
      path: buildLocalizedPath('/notion-studio', lang),
      count: STUDIO_TOOL_COUNTS.notion,
      title: t.studios.notion.title,
      subtitle: t.studios.notion.subtitle,
      icon: <LayoutTemplate className="w-6 h-6" />,
      accentBg: 'bg-[#111111] text-white',
      accentBorder: 'hover:border-[#111111]',
      accentText: 'text-[#111111]',
      badgeClass: 'bg-[#111111] text-white border-[#111111]',
      topRule: 'bg-[#111111]',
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
    <main className="flex-1">
      {/* Hero Header */}
      <section className="bg-[#0A1633] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 text-center">
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-white max-w-3xl mx-auto leading-tight">
            {countryHighlight ? countryHighlight.heroTitle : t.heroTitle}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-white/75 max-w-2xl mx-auto leading-relaxed">
            {countryHighlight ? countryHighlight.heroIntro : t.heroSubtitle}
          </p>
          {activeCountryLabel && (
            <p className="mt-3 text-sm font-semibold text-[#E5C158] flex items-center justify-center gap-1.5">
              <Globe className="w-4 h-4 shrink-0" />
              <span>{t.geoCountryBanner.replace('{country}', activeCountryLabel)}</span>
            </p>
          )}
        </div>
      </section>

      {/* Studios Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {boxes.map((box) => (
            <a
              key={box.id}
              href={box.path}
              onClick={(e) => {
                e.preventDefault();
                onOpenStudio(box.id);
              }}
              className={`group flex flex-col justify-between bg-white rounded-2xl border border-[#0A1633]/12 ${box.accentBorder} shadow-sm hover:shadow-lg overflow-hidden text-start cursor-pointer`}
            >
              <div>
                <div className={`h-1.5 w-full ${box.topRule}`} />
                <div className="p-6">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${box.accentBg}`}>
                    {box.icon}
                  </div>
                  <h2 className="mt-4 font-display font-bold text-lg text-[#0A1633] group-hover:text-[#1D4ED8] transition-colors">
                    {box.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#0A1633]/70 line-clamp-2">
                    {box.subtitle}
                  </p>
                </div>
              </div>
              <div className="p-6 pt-0 flex items-center justify-between border-t border-[#0A1633]/6 mt-2">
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

      {/* Popular Tools (12 items max initially) */}
      {visiblePopular.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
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
