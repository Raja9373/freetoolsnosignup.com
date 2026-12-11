import React from 'react';
import { ArrowLeft, ArrowRight, Globe, Flame, FileText, PenLine, Film, LayoutTemplate } from 'lucide-react';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import { TOP_COUNTRIES, type TopCountryConfig } from '../topCountries';
import { getRegionalHubByCountry } from '../regionalHubs';
import { getToolBySlug, getLocalizedToolName, getLocalizedToolDesc, type StudioId } from '../toolsCatalog';
import { ToolIcon } from '../components/ToolIcon';

interface CountryLandingPageProps {
  country: TopCountryConfig;
  lang: LangCode;
  t: UIStrings;
  onOpenStudio: (studio: StudioId) => void;
  onNavigate: (path: string) => void;
}

export const CountryLandingPage: React.FC<CountryLandingPageProps> = ({
  country,
  lang,
  t,
  onOpenStudio,
  onNavigate,
}) => {
  const popularTools = country.topTools
    .map((slug) => getToolBySlug(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const regionalHub = getRegionalHubByCountry(country.code);

  const studios: { id: StudioId; icon: React.ReactNode; rule: string; accent: string }[] = [
    { id: 'pdf', icon: <FileText className="w-5 h-5" />, rule: 'bg-[#1D4ED8]', accent: 'text-[#1D4ED8] bg-[#1D4ED8]/10' },
    { id: 'writing', icon: <PenLine className="w-5 h-5" />, rule: 'bg-[#C9A227]', accent: 'text-[#9A7812] bg-[#C9A227]/15' },
    { id: 'gif', icon: <Film className="w-5 h-5" />, rule: 'bg-[#7C3AED]', accent: 'text-[#7C3AED] bg-[#7C3AED]/10' },
    { id: 'notion', icon: <LayoutTemplate className="w-5 h-5" />, rule: 'bg-[#111111]', accent: 'text-white bg-[#111111]' },
  ];

  return (
    <main className="flex-1">
      {/* Navy Country Hero */}
      <section className="bg-[#0A1633] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <a
              href={buildLocalizedPath('/', lang)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildLocalizedPath('/', lang));
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-semibold text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.backHome}</span>
            </a>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E5C158]">
              <Globe className="w-4 h-4" />
              <span>{country.localCountryName}</span>
            </span>
          </div>

          <h1 className="mt-5 font-display font-extrabold text-2xl sm:text-4xl text-white max-w-3xl leading-tight">
            {country.heroTitle}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
            {country.heroIntro}
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        {regionalHub && (
          <a
            href={regionalHub.path}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(regionalHub.path);
            }}
            className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#0A1633] via-[#13254D] to-[#1D2F5E] border border-[#C9A227]/45 p-5 sm:p-6 text-white shadow-sm hover:shadow-md transition-all"
          >
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E5C158]">
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span>{regionalHub.heroBadge}</span>
              </div>
              <h2 className="mt-1.5 font-display font-extrabold text-base sm:text-xl text-white leading-snug">
                {regionalHub.ctaBannerTitle}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-white/80 max-w-2xl leading-relaxed">
                {regionalHub.ctaBannerDesc}
              </p>
            </div>
            <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C9A227] group-hover:bg-[#E5C158] text-[#0A1633] font-display font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors">
              <span>{regionalHub.ctaBannerBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </a>
        )}

        {/* 4 Compact Studios Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {studios.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => onOpenStudio(st.id)}
              className="group bg-white rounded-2xl border border-[#0A1633]/12 hover:border-[#0A1633]/35 shadow-xs hover:shadow-md overflow-hidden text-start cursor-pointer transition-all"
            >
              <div className={`h-1.5 w-full ${st.rule}`} />
              <div className="p-4 sm:p-5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${st.accent}`}>
                    {st.icon}
                  </div>
                  <div className="mt-3 font-display font-bold text-sm sm:text-base text-[#0A1633] truncate">
                    {t.studios[st.id].title}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#0A1633]/40 group-hover:text-[#0A1633] shrink-0" />
              </div>
            </button>
          ))}
        </div>

        {/* Top 10 Popular Tools in This Country */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Flame className="w-5 h-5 text-[#C9A227]" />
            <h2 className="font-display font-extrabold text-xl text-[#0A1633]">
              {t.topCountryToolsHeading.replace('{country}', country.countryName)}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {popularTools.map((tool, index) => {
              const targetUrl = buildLocalizedPath(`/tool/${tool.slug}`, lang);
              const iconClass =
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
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(targetUrl);
                  }}
                  className="bg-white rounded-xl border border-[#0A1633]/12 hover:border-[#C9A227] p-4 flex items-start gap-3.5 shadow-2xs hover:shadow-sm transition-all"
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${iconClass}`}>
                    <ToolIcon name={tool.icon} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#0A1633]/45 tabular-nums">
                        #{index + 1}
                      </span>
                      <span className="text-[11px] font-semibold text-[#1D4ED8]">
                        {t.studios[tool.studio].title}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-sm sm:text-base text-[#0A1633] truncate mt-0.5">
                      {getLocalizedToolName(tool, lang)}
                    </h3>
                    <p className="mt-1 text-xs text-[#0A1633]/65 line-clamp-2">
                      {getLocalizedToolDesc(tool, lang)}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        </div>

        {/* Cross-link Top 20 Countries Directory */}
        <div className="pt-6 border-t border-[#0A1633]/10">
          <h2 className="font-display font-bold text-base text-[#0A1633] mb-3">
            {t.globalEditionsTitle}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
            {TOP_COUNTRIES.map((c) => {
              const countryUrl = `/${c.code}/`;
              const isActive = c.code === country.code;
              return (
                <a
                  key={c.code}
                  href={countryUrl}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(countryUrl);
                  }}
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold flex items-center justify-between transition-colors ${
                    isActive
                      ? 'bg-[#0A1633] text-white border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/12 hover:border-[#C9A227]'
                  }`}
                >
                  <span className="truncate">{c.countryName}</span>
                  <span className="text-[10px] opacity-65 uppercase ms-1.5">{c.code}</span>
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
};
