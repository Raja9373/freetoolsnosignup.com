import React from 'react';
import { FileText, PenLine, Film, LayoutTemplate, ArrowRight, Flame, TrendingUp, Globe } from 'lucide-react';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import { getToolsByStudio, getLocalizedToolName, getLocalizedToolDesc, getToolBySlug, type StudioId } from '../toolsCatalog';
import { getTopPopularTools, TRENDING_SEARCHES } from '../analytics';
import { TOP_COUNTRIES, type TopCountryConfig } from '../geoCountries';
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

  const popularTools = React.useMemo(() => getTopPopularTools(12), []);
  const highlightTools = React.useMemo(() => {
    if (!countryHighlight) return [];
    return countryHighlight.topTools
      .map((s) => getToolBySlug(s))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [countryHighlight]);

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

      {/* 4 SMALL STUDIO BOXES: 2x2 Grid on Mobile & Tablet, 4-in-1 Row on Desktop */}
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

                  <h2 className="mt-3.5 sm:mt-4 font-display font-bold text-sm sm:text-lg lg:text-xl text-[#0A1633] leading-snug truncate">
                    {box.title}
                  </h2>

                  <p className={`mt-1 text-xs sm:text-sm font-medium ${box.accentText} truncate`}>
                    {box.subtitle}
                  </p>
                </div>
              </div>

              <div className="px-4 sm:px-5 lg:px-6 pb-4 sm:pb-5 lg:pb-6 pt-1 flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] sm:text-xs font-semibold tabular-nums whitespace-nowrap ${box.badgeClass}`}
                >
                  {t.toolsCountLabel.replace('{count}', String(box.count))}
                </span>
                <ArrowRight className="w-4 h-4 text-[#0A1633]/45 group-hover:text-[#0A1633] group-hover:translate-x-0.5 transition-all shrink-0" />
              </div>
            </a>
          ))}
        </div>

        {/* Popular Tools This Week (Dynamic Click-Sorted Top 12) */}
        <div className="mt-10 sm:mt-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <h2 className="font-display font-extrabold text-lg sm:text-2xl text-[#0A1633] flex items-center gap-2">
                <Flame className="w-5 h-5 text-[#C9A227] shrink-0" />
                <span>
                  {countryHighlight && highlightTools.length > 0
                    ? t.topCountryToolsHeading.replace('{country}', countryHighlight.countryName)
                    : t.popularToolsTitle}
                </span>
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#0A1633]/65">
                {t.popularToolsSubtitle}
              </p>
            </div>
            <a
              href={buildLocalizedPath('/blog', lang)}
              onClick={(e) => go(e, buildLocalizedPath('/blog', lang))}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
            >
              <span>{t.navBlog} · 30 Guides</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {(countryHighlight && highlightTools.length > 0 ? highlightTools : popularTools).map((tool) => {
              const targetUrl = buildLocalizedPath(`/tool/${tool.slug}`, lang);
              const iconBg =
                tool.studio === 'pdf'
                  ? 'bg-[#1D4ED8]/10 text-[#1D4ED8]'
                  : tool.studio === 'writing'
                  ? 'bg-[#C9A227]/15 text-[#9A7812]'
                  : tool.studio === 'notion'
                  ? 'bg-[#111111] text-white'
                  : 'bg-[#7C3AED]/10 text-[#7C3AED]';
              return (
                <a
                  key={tool.slug}
                  href={targetUrl}
                  onClick={(e) => go(e, targetUrl)}
                  className="bg-white rounded-xl border border-[#0A1633]/10 hover:border-[#C9A227] p-3.5 sm:p-4 flex items-start gap-3 shadow-2xs hover:shadow-sm transition-all"
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}>
                    <ToolIcon name={tool.icon} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-xs sm:text-sm text-[#0A1633] truncate">
                      {getLocalizedToolName(tool, lang)}
                    </div>
                    <p className="mt-0.5 text-[11px] sm:text-xs text-[#0A1633]/60 line-clamp-1">
                      {getLocalizedToolDesc(tool, lang)}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        </div>

        {/* Trending Searches (10 High-Intent Keyword Links — Clean Rectangular UI) */}
        <div className="mt-10 pt-8 border-t border-[#0A1633]/10">
          <h2 className="font-display font-bold text-base sm:text-lg text-[#0A1633] flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-[#1D4ED8] shrink-0" />
            <span>{t.trendingSearchesTitle}</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {TRENDING_SEARCHES.map((item) => {
              const targetUrl = buildLocalizedPath(`/tool/${item.slug}`, lang);
              return (
                <a
                  key={item.slug}
                  href={targetUrl}
                  onClick={(e) => go(e, targetUrl)}
                  className="px-3 py-2.5 rounded-lg bg-white border border-[#0A1633]/12 hover:border-[#1D4ED8] hover:text-[#1D4ED8] text-xs sm:text-sm font-medium text-[#0A1633] flex items-center justify-between gap-2 transition-colors"
                >
                  <span className="truncate capitalize">{item.keyword}</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-45 shrink-0" />
                </a>
              );
            })}
          </div>
        </div>

        {/* Top 20 Country Landing Pages Directory */}
        <div className="mt-10 pt-8 border-t border-[#0A1633]/10">
          <h2 className="font-display font-bold text-base sm:text-lg text-[#0A1633] flex items-center gap-2 mb-4">
            <Globe className="w-4 h-4 text-[#C9A227] shrink-0" />
            <span>{t.globalEditionsTitle}</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
            {TOP_COUNTRIES.map((c) => {
              const countryUrl = `/${c.code}/`;
              return (
                <a
                  key={c.code}
                  href={countryUrl}
                  onClick={(e) => go(e, countryUrl)}
                  className="px-3 py-2 rounded-lg bg-white border border-[#0A1633]/10 hover:border-[#C9A227] text-xs font-semibold text-[#0A1633] flex items-center justify-between transition-colors"
                >
                  <span className="truncate">{c.countryName}</span>
                  <span className="text-[10px] text-[#0A1633]/50 uppercase ms-1.5">{c.code}</span>
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
};
