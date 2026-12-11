import React, { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Globe,
  HelpCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import {
  getToolBySlug,
  getLocalizedToolName,
  getLocalizedToolDesc,
  type StudioTool,
} from '../toolsCatalog';
import { getToolSeoMeta } from '../toolSeoMeta';
import { REGIONAL_HUBS, type RegionalHubConfig } from '../regionalHubs';
import { ToolIcon } from '../components/ToolIcon';
import { AdSlot } from '../components/AdSlot';

interface RegionalHubPageProps {
  hub: RegionalHubConfig;
  lang: LangCode;
  t: UIStrings;
  onNavigate: (path: string) => void;
}

export const RegionalHubPage: React.FC<RegionalHubPageProps> = ({
  hub,
  lang,
  t,
  onNavigate,
}) => {
  const effectiveLang: LangCode = hub.lang;
  const langHomePath = buildLocalizedPath('/', effectiveLang);

  // Inject CollectionPage + SoftwareApplication + FAQPage JSON-LD
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const canonicalUrl = `https://www.freetoolsnosignup.com${hub.path}`;
    const schemaId = 'ftns-regional-hub-schema';
    let scriptEl = document.getElementById(schemaId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = schemaId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }

    const allTools = hub.suites.flatMap((suite) =>
      suite.toolSlugs
        .map((slug) => getToolBySlug(slug))
        .filter((item): item is StudioTool => Boolean(item)),
    );

    const payload = [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: hub.h1,
        description: hub.metaDescription,
        url: canonicalUrl,
        inLanguage: hub.hreflangs[1] || hub.lang,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: allTools.map((tool, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: getToolSeoMeta(tool, effectiveLang).h1,
            url: `https://www.freetoolsnosignup.com${buildLocalizedPath(`/tool/${tool.slug}`, effectiveLang)}`,
          })),
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: hub.h1,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'All',
        url: canonicalUrl,
        inLanguage: hub.hreflangs[1] || hub.lang,
        isAccessibleForFree: true,
        description: hub.metaDescription,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: hub.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ];

    scriptEl.textContent = JSON.stringify(payload);

    return () => {
      document.getElementById(schemaId)?.remove();
    };
  }, [hub, effectiveLang]);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <main className="flex-1">
      {/* Royal Navy Hero Header */}
      <section className="bg-[#0A1633] text-white border-b-2 border-b-[#C9A227]/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-9 sm:py-14">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <a
              href={langHomePath}
              onClick={(e) => go(e, langHomePath)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-semibold text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>{hub.backToLangHomeLabel}</span>
            </a>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E5C158]">
              <Globe className="w-4 h-4 shrink-0" />
              <span>{hub.heroBadge}</span>
            </span>
          </div>

          <h1
            className="mt-5 font-display font-extrabold text-2xl sm:text-4xl lg:text-5xl text-white max-w-4xl leading-[1.15]"
            style={{ textWrap: 'balance' }}
          >
            {hub.h1}
          </h1>
          <p className="mt-4 text-sm sm:text-lg text-white/80 max-w-3xl leading-relaxed">
            {hub.heroIntro}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs sm:text-sm text-white/85">
            {hub.trustPoints.map((point) => (
              <div key={point} className="inline-flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 text-[#E5C158] shrink-0" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main High-RPM B2B / SEO / PDF / AI Productivity Suites */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-12">
        {hub.suites.map((suite, suiteIdx) => {
          const suiteTools = suite.toolSlugs
            .map((slug) => getToolBySlug(slug))
            .filter((item): item is StudioTool => Boolean(item));

          return (
            <React.Fragment key={suite.id}>
              <section aria-labelledby={`suite-${suite.id}`} className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-[#0A1633]/10">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#9A7812]">
                      <Sparkles className="w-3.5 h-3.5 text-[#C9A227]" />
                      <span>{suite.badge}</span>
                    </div>
                    <h2
                      id={`suite-${suite.id}`}
                      className="mt-1 font-display font-extrabold text-xl sm:text-2xl text-[#0A1633]"
                    >
                      {suite.title}
                    </h2>
                    <p className="mt-1 text-sm text-[#0A1633]/70 max-w-3xl">
                      {suite.subtitle}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {suiteTools.map((tool) => {
                    const toolUrl = buildLocalizedPath(`/tool/${tool.slug}`, effectiveLang);
                    const seoMeta = getToolSeoMeta(tool, effectiveLang);
                    const toolTitle = seoMeta.h1 || getLocalizedToolName(tool, effectiveLang);
                    const toolDesc = seoMeta.description || getLocalizedToolDesc(tool, effectiveLang);

                    return (
                      <a
                        key={tool.slug}
                        href={toolUrl}
                        onClick={(e) => go(e, toolUrl)}
                        className="group bg-white rounded-2xl border border-[#0A1633]/12 hover:border-[#C9A227] shadow-2xs hover:shadow-md overflow-hidden flex flex-col justify-between transition-all"
                      >
                        <div>
                          <div className={`h-1.5 w-full ${suite.accentRule}`} />
                          <div className="p-5">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${suite.accentBg}`}>
                              <ToolIcon name={tool.icon} className="w-5 h-5" />
                            </div>
                            <h3 className="mt-3.5 font-display font-bold text-base text-[#0A1633] group-hover:text-[#1D4ED8] leading-snug">
                              {toolTitle}
                            </h3>
                            <p className="mt-1.5 text-xs sm:text-sm text-[#0A1633]/70 line-clamp-2 leading-relaxed">
                              {toolDesc}
                            </p>
                          </div>
                        </div>
                        <div className="px-5 py-3 bg-[#FAF8F3]/70 border-t border-[#0A1633]/6 flex items-center justify-between text-xs font-bold text-[#0A1633] group-hover:text-[#1D4ED8]">
                          <span>{hub.openToolLabel}</span>
                          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </a>
                    );
                  })}
                </div>
              </section>

              {/* AdSense-safe breathing room between Suite 2 and Suite 3 (well separated from interactive controls) */}
              {suiteIdx === 1 && (
                <div className="py-4">
                  <AdSlot variant="middle-box" label={t.advertisement} />
                </div>
              )}
            </React.Fragment>
          );
        })}

        {/* How It Works (3 Steps) */}
        <section
          aria-labelledby="hub-how-it-works"
          className="bg-white rounded-2xl border border-[#0A1633]/12 p-6 sm:p-8 shadow-2xs"
        >
          <h2
            id="hub-how-it-works"
            className="font-display font-extrabold text-xl sm:text-2xl text-[#0A1633]"
          >
            {hub.howItWorksHeading}
          </h2>
          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {hub.howItWorksSteps.map((step) => (
              <div
                key={step.title}
                className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 p-5 space-y-2"
              >
                <h3 className="font-display font-bold text-base text-[#0A1633] leading-snug">
                  {step.title}
                </h3>
                <p className="text-sm text-[#0A1633]/75 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Privacy & Browser-Only Processing */}
        <section
          aria-labelledby="hub-privacy"
          className="rounded-2xl bg-[#0A1633] text-white border border-[#C9A227]/40 p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-white/10 text-[#E5C158] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h2 id="hub-privacy" className="font-display font-bold text-lg sm:text-xl text-white">
              {hub.privacyHeading}
            </h2>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed">{hub.privacyBody}</p>
          </div>
        </section>

        {/* 4-Question Native FAQ Section */}
        <section
          aria-labelledby="hub-faq"
          className="bg-white rounded-2xl border border-[#0A1633]/12 p-6 sm:p-8 shadow-2xs"
        >
          <div className="flex items-center gap-2 mb-5">
            <HelpCircle className="w-5 h-5 text-[#C9A227] shrink-0" />
            <h2 id="hub-faq" className="font-display font-extrabold text-xl text-[#0A1633]">
              {hub.faqHeading}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hub.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 p-4 space-y-1.5"
              >
                <h3 className="font-display font-bold text-sm sm:text-base text-[#0A1633] leading-snug">
                  {faq.question}
                </h3>
                <p className="text-xs sm:text-sm text-[#0A1633]/75 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Cross-Links to All 6 Popular Regional Tool Hubs */}
        <section className="pt-6 border-t border-[#0A1633]/10">
          <h2 className="font-display font-bold text-base text-[#0A1633] mb-3.5">
            {hub.otherHubsHeading}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {REGIONAL_HUBS.map((item) => {
              const isCurrent = item.path === hub.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => go(e, item.path)}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`px-4 py-3 rounded-xl border text-sm font-semibold flex items-center justify-between gap-2 transition-colors ${
                    isCurrent
                      ? 'bg-[#0A1633] text-white border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/12 hover:border-[#C9A227]'
                  }`}
                >
                  <span className="truncate">{item.footerLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 opacity-75" />
                </a>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
};
