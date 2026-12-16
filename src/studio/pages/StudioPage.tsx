import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Globe, Search, ShieldCheck, HelpCircle } from 'lucide-react';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import { getToolBySlug, getLocalizedToolName, getLocalizedToolDesc } from '../toolsCatalog';
import {
  CATEGORIES_10,
  CATEGORY_BY_ID,
  getToolsByCategory,
  type CategoryId,
} from '../categories';
import { getTier1StudioHubCopy, getTier1ToolSeoOverride } from '../tier1FinanceSeo';
import { getHighValueFinanceDirectory } from '../tier1DeepGuides';
import { ToolIcon } from '../components/ToolIcon';
import { AdSlot } from '../components/AdSlot';

interface StudioPageProps {
  studio: CategoryId;
  lang: LangCode;
  t: UIStrings;
  onNavigate: (path: string) => void;
}

const SITE_ORIGIN = 'https://www.freetoolsnosignup.com';

const TIER1_REGIONAL_LINKS: { code: LangCode; label: string; currency: string }[] = [
  { code: 'en', label: 'United States / Global', currency: '$ USD' },
  { code: 'uk', label: 'United Kingdom', currency: '£ GBP' },
  { code: 'de', label: 'Deutschland', currency: '€ EUR' },
  { code: 'fr', label: 'France', currency: '€ EUR' },
  { code: 'ja', label: '日本 (Japan)', currency: '¥ JPY' },
];

export const StudioPage: React.FC<StudioPageProps> = ({ studio, lang, t, onNavigate }) => {
  const [query, setQuery] = useState('');
  const categoryMeta = CATEGORY_BY_ID[studio] || CATEGORY_BY_ID.pdf;
  const isTier1Hub = categoryMeta.id === 'calculator' || categoryMeta.id === 'business';
  const tier1HubCopy = useMemo(
    () =>
      categoryMeta.id === 'calculator' || categoryMeta.id === 'business'
        ? getTier1StudioHubCopy(categoryMeta.id, lang)
        : null,
    [categoryMeta.id, lang],
  );

  const featuredTools = useMemo(() => {
    if (!tier1HubCopy) return [];
    return tier1HubCopy.featuredSlugs
      .map((slug) => getToolBySlug(slug))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [tier1HubCopy]);

  const highValueDir = useMemo(
    () => (isTier1Hub ? getHighValueFinanceDirectory(lang) : null),
    [isTier1Hub, lang],
  );

  const allStudioTools = useMemo(() => getToolsByCategory(categoryMeta.id), [categoryMeta.id]);
  const tools = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allStudioTools;
    return allStudioTools.filter(
      (tool) =>
        tool.name.toLowerCase().includes(q) ||
        getLocalizedToolName(tool, lang).toLowerCase().includes(q) ||
        getLocalizedToolDesc(tool, lang).toLowerCase().includes(q) ||
        tool.slug.includes(q),
    );
  }, [allStudioTools, query, lang]);

  // Inject CollectionPage + SoftwareApplication + FAQPage JSON-LD for Tier-1 Finance & Business Hubs
  useEffect(() => {
    const existing = document.getElementById('ftns-studio-hub-schema');
    if (!tier1HubCopy) {
      existing?.remove();
      return;
    }

    const canonicalUrl = `${SITE_ORIGIN}${buildLocalizedPath(categoryMeta.path, lang)}`;
    const schemaPayload = [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: tier1HubCopy.h1,
        description: tier1HubCopy.metaDescription,
        url: canonicalUrl,
        inLanguage: lang,
        hasPart: featuredTools.map((tool) => ({
          '@type': 'SoftwareApplication',
          name: getTier1ToolSeoOverride(tool.slug, lang)?.h1 || getLocalizedToolName(tool, lang),
          url: `${SITE_ORIGIN}${buildLocalizedPath(`/tool/${tool.slug}`, lang)}`,
          applicationCategory: categoryMeta.id === 'calculator' ? 'FinanceApplication' : 'BusinessApplication',
          operatingSystem: 'Any',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: tier1HubCopy.h1,
        applicationCategory: categoryMeta.id === 'calculator' ? 'FinanceApplication' : 'BusinessApplication',
        operatingSystem: 'Any',
        inLanguage: lang,
        url: canonicalUrl,
        description: tier1HubCopy.metaDescription,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: tier1HubCopy.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ];

    let script = existing as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'ftns-studio-hub-schema';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(schemaPayload);

    return () => {
      document.getElementById('ftns-studio-hub-schema')?.remove();
    };
  }, [tier1HubCopy, categoryMeta.id, categoryMeta.path, featuredTools, lang]);

  const midSplit = tools.length > 20 ? 16 : Math.min(12, Math.ceil(tools.length / 2));
  const firstHalf = tools.slice(0, midSplit);
  const secondHalf = tools.slice(midSplit);

  const renderToolCard = (tool: (typeof tools)[number]) => {
    const toolPath = buildLocalizedPath(`/tool/${tool.slug}`, lang);
    const tier1Override = isTier1Hub ? getTier1ToolSeoOverride(tool.slug, lang) : null;
    return (
      <a
        key={tool.slug}
        href={toolPath}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(toolPath);
        }}
        className={`studio-card group bg-white rounded-xl border border-[#0A1633]/12 ${categoryMeta.accentBorder} p-5 flex flex-col justify-between shadow-xs hover:shadow-md text-start transition-shadow`}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${categoryMeta.accentBg}`}>
              <ToolIcon name={tool.icon} className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-[#0A1633]/30 group-hover:text-[#0A1633] transition-colors" />
          </div>
          <h2 className="mt-4 font-display font-bold text-base text-[#0A1633] leading-snug">
            {tier1Override ? tier1Override.h1 : getLocalizedToolName(tool, lang)}
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[#0A1633]/65 leading-relaxed line-clamp-3">
            {tier1Override ? tier1Override.editorialIntro : getLocalizedToolDesc(tool, lang)}
          </p>
        </div>
      </a>
    );
  };

  return (
    <main className="flex-1">
      {/* Studio Banner */}
      <section className={`bg-[#0A1633] text-white border-b-2 ${categoryMeta.bannerBorder}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onNavigate(buildLocalizedPath('/', lang))}
              className="inline-flex items-center gap-2 text-sm font-semibold text-white/85 hover:text-[#C9A227] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.backHome}</span>
            </button>

            <span className="text-xs font-bold text-[#E5C158]">
              {tier1HubCopy ? tier1HubCopy.heroBadge : t.freeBadge}
            </span>
          </div>

          <div className="mt-5">
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white leading-tight">
              {tier1HubCopy ? tier1HubCopy.h1 : categoryMeta.title}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-white/80 max-w-3xl leading-relaxed">
              {tier1HubCopy
                ? tier1HubCopy.subtitle
                : `${categoryMeta.subtitle} · ${allStudioTools.length} Free Browser Tools`}
            </p>
          </div>

          {/* 10-Studio Switcher Bar */}
          <div className="mt-6 flex flex-wrap items-center gap-1.5 bg-white/8 p-1.5 rounded-xl">
            {CATEGORIES_10.map((cat) => (
              <a
                key={cat.id}
                href={buildLocalizedPath(cat.path, lang)}
                onClick={(e) => {
                  e.preventDefault();
                  setQuery('');
                  onNavigate(buildLocalizedPath(cat.path, lang));
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  cat.id === categoryMeta.id
                    ? cat.activeTab
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                {cat.title}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Tier-1 Finance & Business Featured Hub Showcase + Regional Switcher */}
      {tier1HubCopy && featuredTools.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
          <div className="bg-white rounded-2xl border border-[#0A1633]/12 p-5 sm:p-7 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#0A1633]/10">
              <div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#0A1633]">
                  {tier1HubCopy.featuredHeading}
                </h2>
                <p className="mt-1 text-sm text-[#0A1633]/70">
                  {tier1HubCopy.featuredSubheading}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0A1633]/80">
                <ShieldCheck className="w-4 h-4 text-[#C9A227] shrink-0" />
                <span>{tier1HubCopy.privacyNote}</span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredTools.map((tool) => {
                const toolPath = buildLocalizedPath(`/tool/${tool.slug}`, lang);
                const override = getTier1ToolSeoOverride(tool.slug, lang);
                return (
                  <a
                    key={tool.slug}
                    href={toolPath}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(toolPath);
                    }}
                    className="group rounded-xl border border-[#0A1633]/12 hover:border-[#C9A227] bg-[#FAF8F3]/60 hover:bg-white p-4 sm:p-5 flex flex-col justify-between transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${categoryMeta.accentBg}`}>
                          <ToolIcon name={tool.icon} className="w-4 h-4" />
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#0A1633]/35 group-hover:text-[#0A1633] transition-colors" />
                      </div>
                      <h3 className="mt-3 font-display font-bold text-sm sm:text-base text-[#0A1633] group-hover:text-[#1D4ED8] transition-colors leading-snug">
                        {override ? override.h1 : getLocalizedToolName(tool, lang)}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-[#0A1633]/70 leading-relaxed line-clamp-2">
                        {override ? override.editorialIntro : getLocalizedToolDesc(tool, lang)}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>

            {/* Regional Tier-1 Hub Switcher */}
            <div className="mt-6 pt-5 border-t border-[#0A1633]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]/65">
                <Globe className="w-3.5 h-3.5 text-[#C9A227] shrink-0" />
                <span>{tier1HubCopy.regionalSwitchHeading}</span>
              </div>
              <nav aria-label={tier1HubCopy.regionalSwitchHeading} className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm">
                {TIER1_REGIONAL_LINKS.map((region) => {
                  const targetPath = buildLocalizedPath(categoryMeta.path, region.code);
                  const isActive =
                    (region.code === 'en' && !['uk', 'de', 'fr', 'ja'].includes(lang)) ||
                    lang === region.code;
                  return (
                    <a
                      key={region.code}
                      href={targetPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(targetPath);
                      }}
                      className={`font-semibold transition-colors ${
                        isActive
                          ? 'text-[#0A1633] underline decoration-[#C9A227] decoration-2 underline-offset-4'
                          : 'text-[#0A1633]/70 hover:text-[#1D4ED8]'
                      }`}
                    >
                      {region.label} ({region.currency})
                    </a>
                  );
                })}
                <a
                  href={buildLocalizedPath(
                    categoryMeta.id === 'calculator' ? '/business-studio' : '/calculator-studio',
                    lang,
                  )}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(
                      buildLocalizedPath(
                        categoryMeta.id === 'calculator' ? '/business-studio' : '/calculator-studio',
                        lang,
                      ),
                    );
                  }}
                  className="font-bold text-[#7C3AED] hover:text-[#5B21B6] transition-colors inline-flex items-center gap-1"
                >
                  <span>
                    {categoryMeta.id === 'calculator' ? 'Business Studio' : 'Calculator Studio'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </nav>
            </div>

            {highValueDir && (
              <div className="mt-5 pt-5 border-t border-[#0A1633]/10">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-3">
                  <h3 className="font-display font-bold text-xs sm:text-sm uppercase tracking-wider text-[#0A1633]/75">
                    {highValueDir.heading}
                  </h3>
                  <span className="text-xs text-[#0A1633]/60">{highValueDir.subtitle}</span>
                </div>
                <nav aria-label={highValueDir.heading} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {highValueDir.items.map((item) => {
                    const targetPath = buildLocalizedPath(`/tool/${item.slug}`, lang);
                    return (
                      <a
                        key={item.slug}
                        href={targetPath}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(targetPath);
                        }}
                        className="group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] hover:bg-white border border-[#0A1633]/12 hover:border-[#C9A227] transition-all"
                      >
                        <div className="min-w-0">
                          <div className="font-display font-semibold text-xs sm:text-sm text-[#0A1633] group-hover:text-[#1D4ED8] truncate">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-[#0A1633]/60 truncate">{item.tag}</div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#0A1633]/40 group-hover:text-[#0A1633] shrink-0" />
                      </a>
                    );
                  })}
                </nav>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Instant Search Within This Studio */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-7">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#0A1633]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Filter ${allStudioTools.length} tools in ${categoryMeta.title}...`}
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#0A1633]/15 text-sm text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
          />
        </div>
      </section>

      {/* Tools Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-9">
        {tools.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#0A1633]/12 p-8 text-center text-sm text-[#0A1633]/70">
            No tools matched "{query}" in {categoryMeta.title}.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {firstHalf.map(renderToolCard)}
            </div>

            <AdSlot variant="middle-box" label={t.advertisement} />

            {secondHalf.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {secondHalf.map(renderToolCard)}
              </div>
            )}
          </>
        )}
      </section>

      {/* Tier-1 Studio Hub FAQ Section */}
      {tier1HubCopy && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
          <div className="bg-white rounded-2xl border border-[#0A1633]/12 p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-2.5 mb-5">
              <HelpCircle className="w-5 h-5 text-[#C9A227] shrink-0" />
              <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#0A1633]">
                Frequently Asked Questions — {categoryMeta.title}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {tier1HubCopy.faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/8 p-4 sm:p-5"
                >
                  <h3 className="font-display font-bold text-sm sm:text-base text-[#0A1633]">
                    {faq.question}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#0A1633]/75 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
};

