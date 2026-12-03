import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { LangCode, UIStrings } from '../i18n';
import {
  getToolsByStudio,
  getLocalizedToolName,
  getLocalizedToolDesc,
  type StudioId,
} from '../toolsCatalog';
import { ToolIcon } from '../components/ToolIcon';

interface StudioPageProps {
  studio: StudioId;
  lang: LangCode;
  t: UIStrings;
  onNavigate: (path: string) => void;
}

const STUDIO_STYLES: Record<
  StudioId,
  {
    bannerBorder: string;
    iconBox: string;
    cardHover: string;
    accentText: string;
    activeTab: string;
  }
> = {
  pdf: {
    bannerBorder: 'border-b-[#1D4ED8]/40',
    iconBox: 'bg-[#1D4ED8]/10 text-[#1D4ED8]',
    cardHover: 'hover:border-[#1D4ED8]/50',
    accentText: 'text-[#60A5FA]',
    activeTab: 'bg-[#1D4ED8] text-white',
  },
  writing: {
    bannerBorder: 'border-b-[#C9A227]/50',
    iconBox: 'bg-[#C9A227]/15 text-[#9A7812]',
    cardHover: 'hover:border-[#C9A227]/70',
    accentText: 'text-[#E5C158]',
    activeTab: 'bg-[#C9A227] text-[#0A1633]',
  },
  gif: {
    bannerBorder: 'border-b-[#7C3AED]/45',
    iconBox: 'bg-[#7C3AED]/10 text-[#7C3AED]',
    cardHover: 'hover:border-[#7C3AED]/50',
    accentText: 'text-[#C4B5FD]',
    activeTab: 'bg-[#7C3AED] text-white',
  },
};

export const StudioPage: React.FC<StudioPageProps> = ({ studio, lang, t, onNavigate }) => {
  const tools = getToolsByStudio(studio);
  const info = t.studios[studio];
  const style = STUDIO_STYLES[studio];

  const studioTabs: { id: StudioId; path: string; label: string }[] = [
    { id: 'pdf', path: '/pdf-studio', label: t.studios.pdf.title },
    { id: 'writing', path: '/writing-studio', label: t.studios.writing.title },
    { id: 'gif', path: '/gif-studio', label: t.studios.gif.title },
  ];

  return (
    <main className="flex-1">
      {/* Studio Banner */}
      <section className={`bg-[#0A1633] text-white border-b-2 ${style.bannerBorder}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-2 text-sm text-white/75 hover:text-[#C9A227] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.backHome}</span>
            </button>

            <div className="flex items-center gap-1.5 bg-white/10 p-1 rounded-xl">
              {studioTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onNavigate(tab.path)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    tab.id === studio
                      ? STUDIO_STYLES[tab.id].activeTab
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white">
              {info.title}
            </h1>
            <p className={`mt-2 text-base font-medium ${style.accentText}`}>
              {info.subtitle} · {t.toolsCountLabel} · {t.freeBadge}
            </p>
          </div>
        </div>
      </section>

      {/* All 20 Tools Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {tools.map((tool) => (
            <a
              key={tool.slug}
              href={`/tool/${tool.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/tool/${tool.slug}`);
              }}
              className={`studio-card group bg-white rounded-xl border border-[#0A1633]/12 ${style.cardHover} p-5 flex flex-col justify-between shadow-xs hover:shadow-md text-start`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${style.iconBox}`}>
                    <ToolIcon name={tool.icon} className="w-5 h-5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#0A1633]/30 group-hover:text-[#0A1633] transition-colors" />
                </div>
                <h2 className="mt-4 font-display font-bold text-base text-[#0A1633]">
                  {getLocalizedToolName(tool, lang)}
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-[#0A1633]/65 leading-relaxed">
                  {getLocalizedToolDesc(tool, lang)}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
};
