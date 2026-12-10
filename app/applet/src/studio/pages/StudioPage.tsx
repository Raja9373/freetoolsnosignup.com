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
  image: {
    bannerBorder: 'border-b-[#059669]/40',
    iconBox: 'bg-[#059669]/10 text-[#059669]',
    cardHover: 'hover:border-[#059669]/50',
    accentText: 'text-[#34D399]',
    activeTab: 'bg-[#059669] text-white',
  },
  video: {
    bannerBorder: 'border-b-[#7C3AED]/45',
    iconBox: 'bg-[#7C3AED]/10 text-[#7C3AED]',
    cardHover: 'hover:border-[#7C3AED]/50',
    accentText: 'text-[#C4B5FD]',
    activeTab: 'bg-[#7C3AED] text-white',
  },
  audio: {
    bannerBorder: 'border-b-[#0284C7]/40',
    iconBox: 'bg-[#0284C7]/10 text-[#0284C7]',
    cardHover: 'hover:border-[#0284C7]/50',
    accentText: 'text-[#38BDF8]',
    activeTab: 'bg-[#0284C7] text-white',
  },
  writing: {
    bannerBorder: 'border-b-[#C9A227]/50',
    iconBox: 'bg-[#C9A227]/15 text-[#9A7812]',
    cardHover: 'hover:border-[#C9A227]/70',
    accentText: 'text-[#E5C158]',
    activeTab: 'bg-[#C9A227] text-[#0A1633]',
  },
  converter: {
    bannerBorder: 'border-b-[#4F46E5]/40',
    iconBox: 'bg-[#4F46E5]/10 text-[#4F46E5]',
    cardHover: 'hover:border-[#4F46E5]/50',
    accentText: 'text-[#818CF8]',
    activeTab: 'bg-[#4F46E5] text-white',
  },
  calculator: {
    bannerBorder: 'border-b-[#16A34A]/40',
    iconBox: 'bg-[#16A34A]/10 text-[#16A34A]',
    cardHover: 'hover:border-[#16A34A]/50',
    accentText: 'text-[#4ADE80]',
    activeTab: 'bg-[#16A34A] text-white',
  },
  dev: {
    bannerBorder: 'border-b-white/30',
    iconBox: 'bg-[#0A1633]/10 text-[#0A1633]',
    cardHover: 'hover:border-[#0A1633]/50',
    accentText: 'text-white/85',
    activeTab: 'bg-white text-[#0A1633]',
  },
  business: {
    bannerBorder: 'border-b-[#D97706]/40',
    iconBox: 'bg-[#D97706]/10 text-[#D97706]',
    cardHover: 'hover:border-[#D97706]/50',
    accentText: 'text-[#FBBF24]',
    activeTab: 'bg-[#D97706] text-white',
  },
  fun: {
    bannerBorder: 'border-b-[#DB2777]/40',
    iconBox: 'bg-[#DB2777]/10 text-[#DB2777]',
    cardHover: 'hover:border-[#DB2777]/50',
    accentText: 'text-[#F472B6]',
    activeTab: 'bg-[#DB2777] text-white',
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
  const style = STUDIO_STYLES[studio] || STUDIO_STYLES.pdf;

  const studioTabs: { id: StudioId; path: string; label: string }[] = [
    { id: 'pdf', path: buildLocalizedPath('/pdf-studio', lang), label: 'PDF Studio' },
    { id: 'image', path: buildLocalizedPath('/image-studio', lang), label: 'Image Studio' },
    { id: 'video', path: buildLocalizedPath('/video-studio', lang), label: 'Video & GIF' },
    { id: 'audio', path: buildLocalizedPath('/audio-studio', lang), label: 'Audio' },
    { id: 'writing', path: buildLocalizedPath('/writing-studio', lang), label: 'Writing & SEO' },
    { id: 'converter', path: buildLocalizedPath('/converter-studio', lang), label: 'Converter' },
    { id: 'calculator', path: buildLocalizedPath('/calculator-studio', lang), label: 'Calculator' },
    { id: 'dev', path: buildLocalizedPath('/dev-studio', lang), label: 'Developer' },
    { id: 'business', path: buildLocalizedPath('/business-studio', lang), label: 'Business' },
    { id: 'fun', path: buildLocalizedPath('/fun-studio', lang), label: 'Fun & Life' },
  ];

  const studioTitles: Record<StudioId, { title: string; subtitle: string }> = {
    pdf: { title: 'PDF Studio', subtitle: 'Merge, split, compress, sign & convert PDF documents' },
    image: { title: 'Image Studio', subtitle: 'Remove background, compress, resize, crop & convert photos' },
    video: { title: 'Video & GIF Studio', subtitle: 'Resize for reels, compress MP4, make GIFs & trim clips' },
    audio: { title: 'Audio Studio', subtitle: 'Cut MP3, record voice, text-to-speech & audio converters' },
    writing: { title: 'Writing & SEO Studio', subtitle: 'Paraphrase, grammar check, AI writer & SEO tools' },
    converter: { title: 'Converter Studio', subtitle: 'All mega format converters, JSON, CSV, units & encodings' },
    calculator: { title: 'Calculator Studio', subtitle: 'BMI, Loan EMI, percentage, age, tax & financial calculators' },
    dev: { title: 'Developer Studio', subtitle: 'JSON formatter, minifier, JWT decoder, hash generator & QR' },
    business: { title: 'Business & Daily Studio', subtitle: 'Invoice generator, receipt maker, timesheet & business cards' },
    fun: { title: 'Fun & Life Studio', subtitle: 'Spin wheel, coin flip, random pickers, games & generators' },
  };

  const currentStudioInfo = studioTitles[studio] || { title: 'Studio', subtitle: 'Free online browser utilities' };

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
    <main className="flex-1 bg-[#F8FAFC]">
      {/* Studio Banner */}
      <section className={`bg-[#0A1633] text-white border-b-2 ${style.bannerBorder}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <button
              type="button"
              onClick={() => onNavigate(buildLocalizedPath('/', lang))}
              className="inline-flex items-center gap-2 text-sm text-white/75 hover:text-[#C9A227] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.backHome}</span>
            </button>
          </div>

          {/* Studio Tab Pills Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none bg-white/10 p-1 rounded-xl">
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

          <div className="mt-6">
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white">
              {currentStudioInfo.title}
            </h1>
            <p className={`mt-2 text-base font-medium ${style.accentText}`}>
              {currentStudioInfo.subtitle} · {t.toolsCountLabel.replace('{count}', String(allStudioTools.length))} · {t.freeBadge}
            </p>
          </div>
        </div>
      </section>

      {/* Group Filter Pills */}
      {studio === 'writing' && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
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
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 pb-16">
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
