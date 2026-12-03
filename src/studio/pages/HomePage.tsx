import React from 'react';
import { FileText, PenLine, Film, ArrowRight } from 'lucide-react';
import type { UIStrings } from '../i18n';
import type { StudioId } from '../toolsCatalog';

interface HomePageProps {
  t: UIStrings;
  onOpenStudio: (studio: StudioId) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ t, onOpenStudio }) => {
  const boxes: {
    id: StudioId;
    path: string;
    title: string;
    subtitle: string;
    description: string;
    icon: React.ReactNode;
    accentBg: string;
    accentBorder: string;
    accentText: string;
    buttonClass: string;
    topRule: string;
  }[] = [
    {
      id: 'pdf',
      path: '/pdf-studio',
      title: t.studios.pdf.title,
      subtitle: t.studios.pdf.subtitle,
      description: t.studios.pdf.description,
      icon: <FileText className="w-7 h-7" />,
      accentBg: 'bg-[#1D4ED8]/10 text-[#1D4ED8]',
      accentBorder: 'hover:border-[#1D4ED8]/50',
      accentText: 'text-[#1D4ED8]',
      buttonClass: 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white',
      topRule: 'bg-[#1D4ED8]',
    },
    {
      id: 'writing',
      path: '/writing-studio',
      title: t.studios.writing.title,
      subtitle: t.studios.writing.subtitle,
      description: t.studios.writing.description,
      icon: <PenLine className="w-7 h-7" />,
      accentBg: 'bg-[#C9A227]/15 text-[#9A7812]',
      accentBorder: 'hover:border-[#C9A227]/70',
      accentText: 'text-[#9A7812]',
      buttonClass: 'bg-[#C9A227] hover:bg-[#B28D1C] text-[#0A1633]',
      topRule: 'bg-[#C9A227]',
    },
    {
      id: 'gif',
      path: '/gif-studio',
      title: t.studios.gif.title,
      subtitle: t.studios.gif.subtitle,
      description: t.studios.gif.description,
      icon: <Film className="w-7 h-7" />,
      accentBg: 'bg-[#7C3AED]/10 text-[#7C3AED]',
      accentBorder: 'hover:border-[#7C3AED]/50',
      accentText: 'text-[#7C3AED]',
      buttonClass: 'bg-[#7C3AED] hover:bg-[#6D28D9] text-white',
      topRule: 'bg-[#7C3AED]',
    },
  ];

  return (
    <main className="flex-1">
      {/* Compact Royal Navy Hero Header */}
      <section className="bg-[#0A1633] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 text-center">
          <h1
            className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-white max-w-3xl mx-auto leading-[1.12]"
            style={{ textWrap: 'balance' }}
          >
            {t.heroTitle}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-white/75 max-w-2xl mx-auto leading-relaxed">
            {t.heroSubtitle}
          </p>
        </div>
      </section>

      {/* ONLY 3 BIG STUDIO BOXES */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 items-stretch">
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
                <div className="p-7 sm:p-8">
                  <div className="flex items-center justify-between gap-4">
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${box.accentBg}`}>
                      {box.icon}
                    </div>
                    <span className="text-xs font-medium text-[#0A1633]/55 tabular-nums">
                      {t.toolsCountLabel}
                    </span>
                  </div>

                  <h2 className="mt-6 font-display font-bold text-2xl text-[#0A1633]">
                    {box.title}
                  </h2>
                  <p className={`mt-1.5 text-sm font-semibold ${box.accentText}`}>
                    {box.subtitle}
                  </p>
                  <p className="mt-4 text-sm text-[#0A1633]/70 leading-relaxed">
                    {box.description}
                  </p>
                </div>
              </div>

              <div className="px-7 sm:px-8 pb-7 sm:pb-8 pt-2">
                <div
                  className={`w-full py-3 px-5 rounded-xl font-semibold text-sm flex items-center justify-between transition-colors ${box.buttonClass}`}
                >
                  <span className="whitespace-nowrap">{t.openStudio}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
};
