import React from 'react';
import { FileText, PenLine, Film, LayoutTemplate, ArrowRight } from 'lucide-react';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import { getToolsByStudio, type StudioId } from '../toolsCatalog';

interface HomePageProps {
  lang: LangCode;
  t: UIStrings;
  onOpenStudio: (studio: StudioId) => void;
  onNavigate?: (path: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ lang, t, onOpenStudio, onNavigate }) => {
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

  return (
    <main className="flex-1">
      {/* Compact Royal Navy Hero Header */}
      <section className="bg-[#0A1633] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 text-center">
          <h1
            className="font-display font-extrabold text-2xl sm:text-5xl tracking-tight text-white max-w-3xl mx-auto leading-[1.12]"
            style={{ textWrap: 'balance' }}
          >
            {t.heroTitle}
          </h1>
          <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-white/75 max-w-2xl mx-auto leading-relaxed">
            {t.heroSubtitle}
          </p>
        </div>
      </section>

      {/* 4 SMALL STUDIO BOXES: 2x2 Grid on Mobile & Tablet, 4-in-1 Row on Desktop */}
      <section className="max-w-6xl mx-auto px-3 sm:px-6 py-8 sm:py-14">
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

        <div className="mt-8 sm:mt-10 text-center">
          <a
            href={buildLocalizedPath('/blog', lang)}
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate(buildLocalizedPath('/blog', lang));
              }
            }}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0A1633]/80 hover:text-[#1D4ED8] transition-colors"
          >
            <span>{t.navBlog} · 30 How-To Guides</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>
    </main>
  );
};
