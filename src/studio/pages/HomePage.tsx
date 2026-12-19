import React, { useMemo, useState } from 'react';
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
} from 'lucide-react';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import {
  getLocalizedToolName,
  getLocalizedToolDesc,
  type StudioId,
} from '../toolsCatalog';
import {
  CATEGORIES_10,
  getToolsByCategory,
  type CategoryId,
} from '../categories';
import { getTopPopularTools, TRENDING_SEARCHES } from '../analytics';
import { type TopCountryConfig } from '../topCountries';
import { REGIONAL_HUBS, getRegionalHubByLang } from '../regionalHubs';
import { getHighValueFinanceDirectory } from '../tier1DeepGuides';
import { TRENDING_GSC_TOOLS_2026 } from '../gscPrioritySeo2026';
import { ToolIcon } from '../components/ToolIcon';

interface HomePageProps {
  lang: LangCode;
  t: UIStrings;
  onOpenStudio: (studio: StudioId | CategoryId) => void;
  onNavigate?: (path: string) => void;
  detectedCountryName?: string | null;
  countryHighlight?: TopCountryConfig | null;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  FileText: <FileText className="w-5 h-5" />,
  Image: <Image className="w-5 h-5" />,
  Film: <Film className="w-5 h-5" />,
  Volume2: <Volume2 className="w-5 h-5" />,
  PenLine: <PenLine className="w-5 h-5" />,
  RefreshCw: <RefreshCw className="w-5 h-5" />,
  Calculator: <Calculator className="w-5 h-5" />,
  Code2: <Code2 className="w-5 h-5" />,
  Briefcase: <Briefcase className="w-5 h-5" />,
  Sparkles: <Sparkles className="w-5 h-5" />,
};

export const HomePage: React.FC<HomePageProps> = ({
  lang,
  t,
  onNavigate,
  detectedCountryName,
  countryHighlight,
}) => {
  const [displayCount, setDisplayCount] = useState<number>(12);

  const studioBoxes = useMemo(
    () =>
      CATEGORIES_10.map((cat) => ({
        ...cat,
        count: getToolsByCategory(cat.id).length,
      })),
    [],
  );

  const allPopularTools = useMemo(() => getTopPopularTools(48), []);
  const popularTools = useMemo(
    () => allPopularTools.slice(0, displayCount),
    [allPopularTools, displayCount],
  );

  const activeCountryLabel = countryHighlight?.countryName || detectedCountryName || null;
  const regionalHub = getRegionalHubByLang(lang);
  const highValueDir = useMemo(() => getHighValueFinanceDirectory(lang), [lang]);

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
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-[#C9A227]/45 text-[#E5C158] text-xs font-display font-bold tracking-wide mb-4">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>511 Free Browser Tools · Zero Signup · 100% Private</span>
          </div>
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
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href={buildLocalizedPath('/calculator-studio', lang)}
              onClick={(e) => go(e, buildLocalizedPath('/calculator-studio', lang))}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#E5C158] text-[#0A1633] font-display font-bold text-xs sm:text-sm transition-colors"
            >
              <Calculator className="w-4 h-4 shrink-0" />
              <span>
                {lang === 'de'
                  ? 'Finanz- & Gehaltsrechner Studio'
                  : lang === 'fr'
                  ? 'Studio Calculatrices Finance & Salaire'
                  : lang === 'ja'
                  ? 'ローン・手取り計算スタジオ'
                  : 'Calculator Studio (Loan, SIP & Tax)'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <a
              href={buildLocalizedPath('/business-studio', lang)}
              onClick={(e) => go(e, buildLocalizedPath('/business-studio', lang))}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/25 text-white font-display font-bold text-xs sm:text-sm transition-colors"
            >
              <Briefcase className="w-4 h-4 text-[#E5C158] shrink-0" />
              <span>
                {lang === 'de'
                  ? 'Rechnung & Gehaltsabrechnung Studio'
                  : lang === 'fr'
                  ? 'Studio Facture, Fiche de Paie & TVA'
                  : lang === 'ja'
                  ? '請求書・給与明細・T番号スタジオ'
                  : 'Business Studio (Invoice, Paystub & VAT)'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="mt-7 pt-6 border-t border-white/12 text-left max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-3">
              <h2 className="font-display font-bold text-xs sm:text-sm uppercase tracking-wider text-[#E5C158]">
                {highValueDir.heading}
              </h2>
              <p className="text-[11px] sm:text-xs text-white/65">{highValueDir.subtitle}</p>
            </div>
            <nav aria-label={highValueDir.heading} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {highValueDir.items.map((item) => {
                const itemPath = buildLocalizedPath(`/tool/${item.slug}`, lang);
                return (
                  <a
                    key={item.slug}
                    href={itemPath}
                    onClick={(e) => go(e, itemPath)}
                    className="group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/6 hover:bg-white/12 border border-white/12 hover:border-[#C9A227]/60 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="font-display font-semibold text-xs sm:text-sm text-white group-hover:text-[#E5C158] truncate transition-colors">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-white/60 truncate">{item.tag}</div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#E5C158]/70 group-hover:text-[#E5C158] shrink-0" />
                  </a>
                );
              })}
            </nav>
          </div>
        </div>
      </section>

      {regionalHub && (
        <section className="max-w-7xl mx-auto px-3 sm:px-6 pt-6 sm:pt-8">
          <a
            href={regionalHub.path}
            onClick={(e) => go(e, regionalHub.path)}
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
              <p className="mt-1 text-xs sm:text-sm text-white/80 max-w-3xl leading-relaxed">
                {regionalHub.ctaBannerDesc}
              </p>
            </div>
            <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C9A227] group-hover:bg-[#E5C158] text-[#0A1633] font-display font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors">
              <span>{regionalHub.ctaBannerBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </a>
        </section>
      )}

      {/* 10 PROFESSIONAL STUDIO BOXES (5 per row Desktop, 2 per row Mobile) */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-5 items-stretch">
          {studioBoxes.map((box) => {
            const boxUrl = buildLocalizedPath(box.path, lang);
            return (
              <a
                key={box.id}
                href={boxUrl}
                onClick={(e) => go(e, boxUrl)}
                className={`group flex flex-col justify-between bg-white rounded-2xl border border-[#0A1633]/12 ${box.accentBorder} shadow-sm hover:shadow-lg overflow-hidden text-start transition-shadow`}
              >
                <div className="w-full">
                  <div className={`h-1.5 w-full ${box.topRule}`} />
                  <div className="p-3.5 sm:p-4 lg:p-5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${box.accentBg}`}
                    >
                      {ICON_MAP[box.iconName]}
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
              </a>
            );
          })}
        </div>
      </section>

      {/* TRENDING TOOLS (TOP 12 UPGRADED CANONICAL PAGES) */}
      <section
        aria-labelledby="trending-tools-heading"
        className="max-w-7xl mx-auto px-3 sm:px-6 pt-2 pb-6 sm:pb-8"
      >
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#0A1633] text-[#E5C158] flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="trending-tools-heading"
                className="font-display font-bold text-lg sm:text-xl text-[#0A1633]"
              >
                Trending Tools
              </h2>
              <p className="text-xs text-[#0A1633]/65">
                Fast, browser-side utilities with zero signup and instant results.
              </p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {TRENDING_GSC_TOOLS_2026.map((item) => {
            const localPath = buildLocalizedPath(`/tool/${item.slug}`, lang);
            const canonicalHref = `https://www.freetoolsnosignup.com${localPath}`;
            return (
              <a
                key={item.slug}
                href={canonicalHref}
                onClick={(e) => go(e, localPath)}
                className="group flex items-center justify-between gap-3 px-4 py-3 bg-white rounded-xl border border-[#0A1633]/12 hover:border-[#C9A227] shadow-xs hover:shadow-sm transition-all"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#9A7812]">
                    {item.clusterLabel}
                  </div>
                  <div className="font-display font-semibold text-sm text-[#0A1633] group-hover:text-[#1D4ED8] truncate transition-colors">
                    {item.label}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#0A1633]/35 group-hover:text-[#1D4ED8] shrink-0" />
              </a>
            );
          })}
        </div>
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
      <section className="max-w-7xl mx-auto px-3 sm:px-6 py-8 sm:py-12 border-t border-[#0A1633]/10 mt-6 space-y-8">
        <div>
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
        </div>

        <div className="pt-6 border-t border-[#0A1633]/10">
          <div className="flex items-center gap-2 mb-3">
            <Globe className="w-4 h-4 text-[#C9A227]" />
            <h4 className="font-display font-bold text-xs sm:text-sm text-[#0A1633]/70 uppercase tracking-wider">
              Popular Regional Tool Hubs
            </h4>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {REGIONAL_HUBS.map((hub) => (
              <a
                key={hub.path}
                href={hub.path}
                onClick={(e) => go(e, hub.path)}
                className="group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-[#0A1633]/10 hover:border-[#C9A227] text-xs font-semibold text-[#0A1633] transition-all"
              >
                <span className="truncate">{hub.footerLabel}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#0A1633]/40 group-hover:text-[#0A1633] shrink-0" />
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};
