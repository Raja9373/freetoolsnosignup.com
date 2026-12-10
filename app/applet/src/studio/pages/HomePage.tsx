import React from 'react';
import { FileText, PenLine, Film, LayoutTemplate, ArrowRight, Globe } from 'lucide-react';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import { STUDIO_TOOL_COUNTS, type StudioId } from '../toolsCatalog';
import { type TopCountryConfig } from '../topCountries';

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
    </main>
  );
};
