import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, Globe, X, ArrowRight } from 'lucide-react';
import { LANGUAGES, buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import type { StudioId, StudioTool } from '../toolsCatalog';
import { ToolIcon } from './ToolIcon';

interface SiteHeaderProps {
  lang: LangCode;
  t: UIStrings;
  onChangeLang: (lang: LangCode) => void;
  onNavigate: (path: string) => void;
}

type SearchCatalogHelpers = {
  tools: StudioTool[];
  getLocalizedToolName: (tool: StudioTool, lang: LangCode) => string;
  getLocalizedToolDesc: (tool: StudioTool, lang: LangCode) => string;
};

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  lang,
  t,
  onChangeLang,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [catalog, setCatalog] = useState<SearchCatalogHelpers | null>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const ensureSearchCatalogLoaded = () => {
    if (catalog) return;
    import('../toolsCatalog')
      .then((mod) => {
        setCatalog({
          tools: mod.STUDIO_TOOLS,
          getLocalizedToolName: mod.getLocalizedToolName,
          getLocalizedToolDesc: mod.getLocalizedToolDesc,
        });
      })
      .catch(() => {
        // Ignore transient import failure
      });
  };

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || !catalog) return [];
    return catalog.tools
      .filter((tool) => {
        const locName = catalog.getLocalizedToolName(tool, lang).toLowerCase();
        const locDesc = catalog.getLocalizedToolDesc(tool, lang).toLowerCase();
        return (
          tool.name.toLowerCase().includes(q) ||
          tool.shortDesc.toLowerCase().includes(q) ||
          locName.includes(q) ||
          locDesc.includes(q) ||
          tool.keywords.some((k) => k.toLowerCase().includes(q))
        );
      })
      .slice(0, 8);
  }, [query, lang, catalog]);

  const studioLabel = (studio: StudioId) => t.studios[studio].title;

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#0A1633]/10">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2.5 sm:gap-6">
        {/* Zone 1: Brand Wordmark */}
        <a
          href={buildLocalizedPath('/', lang)}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(buildLocalizedPath('/', lang));
          }}
          className="flex items-center gap-2 whitespace-nowrap shrink-0 group focus-visible:outline-2 focus-visible:outline-offset-2"
          aria-label="freetoolsnosignup.com home"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="shrink-0"
            aria-hidden="true"
          >
            <rect width="32" height="32" rx="8" fill="#0A1633" />
            <path d="M9 11H23V14.2H12.6V16.6H20.4V19.6H12.6V23.5H9V11Z" fill="#FFFFFF" />
            <rect x="19" y="20" width="4" height="3.5" rx="0.8" fill="#C9A227" />
          </svg>
          <span className="font-display font-extrabold text-[13px] sm:text-lg tracking-tight text-[#0A1633]">
            freetoolsnosignup<span className="text-[#C9A227]">.com</span>
          </span>
        </a>

        {/* Zone 2: Search Bar (toolsCatalog loads lazily only on focus/type so Blog & Landing stay ultra-fast) */}
        <div ref={searchBoxRef} className="relative flex-1 min-w-0 max-w-xl">
          <div className="relative flex items-center">
            <Search
              className="w-4 h-4 text-[#0A1633]/50 absolute start-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onFocus={() => {
                setIsOpen(true);
                ensureSearchCatalogLoaded();
              }}
              onChange={(e) => {
                ensureSearchCatalogLoaded();
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full h-9 sm:h-10 ps-9 pe-8 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/15 text-xs sm:text-sm text-[#0A1633] placeholder:text-[#0A1633]/45 focus:bg-white focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/25 transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute end-2 p-1 text-[#0A1633]/50 hover:text-[#0A1633] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {isOpen && query.trim().length > 0 && (
            <div className="absolute top-full mt-2 inset-x-0 bg-white rounded-xl border border-[#0A1633]/12 shadow-xl overflow-hidden z-50">
              {!catalog ? (
                <div className="px-4 py-5 text-sm text-[#0A1633]/60 text-center">
                  {t.processingButton}
                </div>
              ) : results.length === 0 ? (
                <div className="px-4 py-5 text-sm text-[#0A1633]/60 text-center">
                  {t.searchNoResults}
                </div>
              ) : (
                <ul className="divide-y divide-[#0A1633]/8 max-h-80 overflow-y-auto">
                  {results.map((tool) => (
                    <li key={tool.slug}>
                      <button
                        type="button"
                        onClick={() => {
                          setIsOpen(false);
                          setQuery('');
                          onNavigate(buildLocalizedPath(`/tool/${tool.slug}`, lang));
                        }}
                        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-start hover:bg-[#FAF8F3] transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              tool.studio === 'pdf'
                                ? 'bg-[#1D4ED8]/10 text-[#1D4ED8]'
                                : tool.studio === 'writing'
                                ? 'bg-[#C9A227]/15 text-[#9A7812]'
                                : tool.studio === 'notion'
                                ? 'bg-[#111111] text-white'
                                : 'bg-[#7C3AED]/10 text-[#7C3AED]'
                            }`}
                          >
                            <ToolIcon name={tool.icon} className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#0A1633] truncate">
                              {catalog.getLocalizedToolName(tool, lang)}
                            </div>
                            <div className="text-xs text-[#0A1633]/60 truncate">
                              {studioLabel(tool.studio)} · {catalog.getLocalizedToolDesc(tool, lang)}
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#0A1633]/40 shrink-0" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Zone 3: Top Menu Studio & Blog Links + Language Switcher */}
        <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-4 shrink-0">
          <a
            href={buildLocalizedPath('/calculator-studio', lang)}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(buildLocalizedPath('/calculator-studio', lang));
            }}
            className="hidden md:inline-flex items-center text-sm font-semibold text-[#0A1633]/85 hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
          >
            {lang === 'de'
              ? 'Rechner'
              : lang === 'fr'
              ? 'Calculatrices'
              : lang === 'ja'
              ? '計算ツール'
              : lang === 'es'
              ? 'Calculadoras'
              : lang === 'pt'
              ? 'Calculadoras'
              : 'Calculators'}
          </a>
          <a
            href={buildLocalizedPath('/business-studio', lang)}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(buildLocalizedPath('/business-studio', lang));
            }}
            className="hidden md:inline-flex items-center text-sm font-semibold text-[#0A1633]/85 hover:text-[#7C3AED] transition-colors whitespace-nowrap shrink-0"
          >
            {lang === 'de'
              ? 'Business'
              : lang === 'fr'
              ? 'Factures & Paie'
              : lang === 'ja'
              ? '請求書・給与'
              : lang === 'es'
              ? 'Negocios'
              : lang === 'pt'
              ? 'Negócios'
              : 'Business'}
          </a>
          <a
            href={buildLocalizedPath('/blog', lang)}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(buildLocalizedPath('/blog', lang));
            }}
            className="px-2.5 sm:px-3.5 h-9 sm:h-10 inline-flex items-center rounded-xl border border-[#0A1633]/12 hover:border-[#C9A227] bg-white text-xs sm:text-sm font-semibold text-[#0A1633] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
          >
            {t.navBlog}
          </a>

          <div className="relative flex items-center shrink-0">
            <Globe
              className="w-4 h-4 text-[#0A1633]/60 absolute start-2.5 pointer-events-none"
              aria-hidden="true"
            />
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => onChangeLang(e.target.value as LangCode)}
              className="h-9 sm:h-10 ps-8 pe-2 sm:pe-3 rounded-xl bg-white border border-[#0A1633]/15 text-xs sm:text-sm font-medium text-[#0A1633] hover:border-[#0A1633]/35 focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/25 cursor-pointer whitespace-nowrap max-w-[92px] sm:max-w-none"
            >
              {LANGUAGES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.nativeName}
                </option>
              ))}
            </select>
          </div>
        </nav>
      </div>
    </header>
  );
};
