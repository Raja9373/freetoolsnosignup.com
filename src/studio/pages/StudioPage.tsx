import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import { getLocalizedToolName, getLocalizedToolDesc } from '../toolsCatalog';
import {
  CATEGORIES_10,
  CATEGORY_BY_ID,
  getToolsByCategory,
  type CategoryId,
} from '../categories';
import { ToolIcon } from '../components/ToolIcon';
import { AdSlot } from '../components/AdSlot';

interface StudioPageProps {
  studio: CategoryId;
  lang: LangCode;
  t: UIStrings;
  onNavigate: (path: string) => void;
}

export const StudioPage: React.FC<StudioPageProps> = ({ studio, lang, t, onNavigate }) => {
  const [query, setQuery] = useState('');
  const categoryMeta = CATEGORY_BY_ID[studio] || CATEGORY_BY_ID.pdf;

  const allStudioTools = useMemo(() => getToolsByCategory(categoryMeta.id), [categoryMeta.id]);
  const tools = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allStudioTools;
    return allStudioTools.filter(
      (tool) =>
        tool.name.toLowerCase().includes(q) ||
        getLocalizedToolDesc(tool, lang).toLowerCase().includes(q) ||
        tool.slug.includes(q),
    );
  }, [allStudioTools, query]);

  const midSplit = tools.length > 20 ? 16 : Math.min(12, Math.ceil(tools.length / 2));
  const firstHalf = tools.slice(0, midSplit);
  const secondHalf = tools.slice(midSplit);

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
        className={`studio-card group bg-white rounded-xl border border-[#0A1633]/12 ${categoryMeta.accentBorder} p-5 flex flex-col justify-between shadow-xs hover:shadow-md text-start transition-shadow`}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${categoryMeta.accentBg}`}>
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

            <span className="text-xs font-bold text-[#E5C158]">{t.freeBadge}</span>
          </div>

          <div className="mt-5">
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white">
              {categoryMeta.title}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-white/75">
              {categoryMeta.subtitle} · {allStudioTools.length} Free Browser Tools
            </p>
          </div>

          {/* 10-Studio Switcher Bar */}
          <div className="mt-6 flex flex-wrap items-center gap-1.5 bg-white/8 p-1.5 rounded-xl">
            {CATEGORIES_10.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setQuery('');
                  onNavigate(buildLocalizedPath(cat.path, lang));
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  cat.id === categoryMeta.id
                    ? cat.activeTab
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                {cat.title}
              </button>
            ))}
          </div>
        </div>
      </section>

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
    </main>
  );
};
