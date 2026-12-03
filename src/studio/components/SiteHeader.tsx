import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, Globe, X, ArrowRight } from 'lucide-react';
import { LANGUAGES, type LangCode, type UIStrings } from '../i18n';
import { STUDIO_TOOLS, getLocalizedToolName, getLocalizedToolDesc } from '../toolsCatalog';
import { ToolIcon } from './ToolIcon';

interface SiteHeaderProps {
  lang: LangCode;
  t: UIStrings;
  onChangeLang: (lang: LangCode) => void;
  onNavigate: (path: string) => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  lang,
  t,
  onChangeLang,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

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
    if (!q) return [];
    return STUDIO_TOOLS.filter((tool) => {
      const locName = getLocalizedToolName(tool, lang).toLowerCase();
      const locDesc = getLocalizedToolDesc(tool, lang).toLowerCase();
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.shortDesc.toLowerCase().includes(q) ||
        locName.includes(q) ||
        locDesc.includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q))
      );
    }).slice(0, 8);
  }, [query, lang]);

  const studioLabel = (studio: 'pdf' | 'writing' | 'gif') => t.studios[studio].title;

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#0A1633]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group focus-visible:outline-2 focus-visible:outline-offset-2"
          aria-label="freetoolsnosignup.com home"
        >
          <svg
            width="30"
            height="30"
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
          <span className="font-display font-extrabold text-[15px] sm:text-lg tracking-tight text-[#0A1633]">
            freetoolsnosignup<span className="text-[#C9A227]">.com</span>
          </span>
        </a>

        {/* Zone 2: Big Search Bar */}
        <div ref={searchBoxRef} className="relative flex-1 max-w-xl">
          <div className="relative flex items-center">
            <Search
              className="w-4 h-4 text-[#0A1633]/50 absolute start-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onFocus={() => setIsOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full h-10 ps-10 pe-9 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/15 text-sm text-[#0A1633] placeholder:text-[#0A1633]/45 focus:bg-white focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/25 transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute end-2.5 p-1 text-[#0A1633]/50 hover:text-[#0A1633] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {isOpen && query.trim().length > 0 && (
            <div className="absolute top-full mt-2 inset-x-0 bg-white rounded-xl border border-[#0A1633]/12 shadow-xl overflow-hidden z-50">
              {results.length === 0 ? (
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
                          onNavigate(`/tool/${tool.slug}`);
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
                                : 'bg-[#7C3AED]/10 text-[#7C3AED]'
                            }`}
                          >
                            <ToolIcon name={tool.icon} className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#0A1633] truncate">
                              {getLocalizedToolName(tool, lang)}
                            </div>
                            <div className="text-xs text-[#0A1633]/60 truncate">
                              {studioLabel(tool.studio)} · {getLocalizedToolDesc(tool, lang)}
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

        {/* Zone 3: Clean Language Switcher (10 Languages, Zero Duplicates) */}
        <div className="relative flex items-center shrink-0">
          <Globe
            className="w-4 h-4 text-[#0A1633]/60 absolute start-3 pointer-events-none"
            aria-hidden="true"
          />
          <select
            aria-label="Language"
            value={lang}
            onChange={(e) => onChangeLang(e.target.value as LangCode)}
            className="h-10 ps-9 pe-3 rounded-xl bg-white border border-[#0A1633]/15 text-xs sm:text-sm font-medium text-[#0A1633] hover:border-[#0A1633]/35 focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/25 cursor-pointer whitespace-nowrap"
          >
            {LANGUAGES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.nativeName}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  );
};
