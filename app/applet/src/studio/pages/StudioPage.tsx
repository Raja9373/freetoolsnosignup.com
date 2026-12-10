import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import {
  getToolsByStudio,
  getLocalizedToolName,
  getLocalizedToolDesc,
  type StudioId,
  type WritingGroup,
  type StudioTool,
} from '../toolsCatalog';
import { ToolIcon } from '../components/ToolIcon';
import { AdSlot } from '../components/AdSlot';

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
  notion: {
    bannerBorder: 'border-b-white/30',
    iconBox: 'bg-[#111111] text-white',
    cardHover: 'hover:border-[#111111]',
    accentText: 'text-white/85',
    activeTab: 'bg-white text-[#111111]',
  },
};

const WRITING_GROUPS: { id: 'all' | WritingGroup; en: string; hi: string }[] = [
  { id: 'all', en: 'All Tools', hi: 'सभी टूल्स' },
  { id: 'writing', en: 'Writing', hi: 'लेखन टूल्स' },
  { id: 'seo', en: 'SEO & Web', hi: 'एसईओ टूल्स' },
  { id: 'text', en: 'Text & Encoding', hi: 'टेक्स्ट टूल्स' },
  { id: 'social', en: 'YouTube & Social', hi: 'यूट्यूब व सोशल' },
];

export const StudioPage: React.FC<StudioPageProps> = ({ studio, lang, t, onNavigate }) => {
  const [activeGroup, setActiveGroup] = useState<'all' | WritingGroup>('all');
  const [allStudioTools, setAllStudioTools] = useState<StudioTool[]>([]);

  useEffect(() => {
    setActiveGroup('all');
    let cancelled = false;
    getToolsByStudio(studio).then((tools) => {
      if (!cancelled) {
        setAllStudioTools(tools);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [studio]);

  const tools =
    studio === 'writing' && activeGroup !== 'all'
      ? allStudioTools.filter((item) => item.group === activeGroup)
      : allStudioTools;

  const midSplit = tools.length > 20 ? 16 : Math.min(12, Math.ceil(tools.length / 2));
  const firstHalf = tools.slice(0, midSplit);
  const secondHalf = tools.slice(midSplit);
  const info = t.studios[studio];
  const style = STUDIO_STYLES[studio];

  const studioTabs: { id: StudioId; path: string; label: string }[] = [
    { id: 'pdf', path: buildLocalizedPath('/pdf-studio', lang), label: t.studios.pdf.title },
    { id: 'writing', path: buildLocalizedPath('/writing-studio', lang), label: t.studios.writing.title },
    { id: 'gif', path: buildLocalizedPath('/gif-studio', lang), label: t.studios.gif.title },
    { id: 'notion', path: buildLocalizedPath('/notion-studio', lang), label: t.studios.notion.title },
  ];

  const renderToolCard = (tool: (typeof tools)[number]) => {
    const toolPath = buildLocalizedPath(`/tool/${tool.slug}`, lang);
    return (
      <a
        key={tool.slug}
        href={toolPath}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(toolPath);
        }}
        className={`group bg-white rounded-xl border border-[#0A1633]/12 ${style.cardHover} p-5 flex flex-col justify-between shadow-xs hover:shadow-md text-start`}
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
    );
  };

  return (
    <main className="flex-1">
      {/* Studio Banner */}
      <section className={`bg-[#0A1633] text-white border-b-2 ${style.bannerBorder}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onNavigate(buildLocalizedPath('/', lang))}
              className="inline-flex items-center gap-2 text-sm text-white/75 hover:text-[#C9A227] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.backHome}</span>
            </button>

            <div className="flex flex-wrap items-center gap-1.5 bg-white/10 p-1 rounded-xl">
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
              {info.subtitle} · {t.toolsCountLabel.replace('{count}', String(allStudioTools.length))} · {t.freeBadge}
            </p>
          </div>
        </div>
      </section>

      {/* Group Filter Pills */}
      {studio === 'writing' && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
          <div className="flex flex-wrap items-center gap-2">
            {WRITING_GROUPS.map((grp) => {
              const count =
                grp.id === 'all'
                  ? allStudioTools.length
                  : allStudioTools.filter((item) => item.group === grp.id).length;
              const label = lang === 'hi' ? grp.hi : grp.en;
              const isActive = activeGroup === grp.id;
              return (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => setActiveGroup(grp.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#0A1633] text-white border-[#0A1633]'
                      : 'bg-white text-[#0A1633]/80 border-[#0A1633]/15 hover:border-[#C9A227]'
                  }`}
                >
                  {label} ({count})
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Tools Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {firstHalf.length === 0 ? (
          <div className="text-center py-16 text-slate-500 text-sm">Loading tools for this studio...</div>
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
    </main>
  );
};
