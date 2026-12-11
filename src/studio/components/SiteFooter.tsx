import React from 'react';
import { Globe } from 'lucide-react';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import { REGIONAL_HUBS } from '../regionalHubs';

interface SiteFooterProps {
  lang: LangCode;
  t: UIStrings;
  onNavigate: (path: string) => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ lang, t, onNavigate }) => {
  const links = [
    { label: t.navBlog, path: buildLocalizedPath('/blog', lang) },
    { label: t.footerAbout, path: buildLocalizedPath('/about', lang) },
    { label: t.footerContact, path: buildLocalizedPath('/contact', lang) },
    { label: t.footerPrivacy, path: buildLocalizedPath('/privacy', lang) },
    { label: t.footerTerms, path: buildLocalizedPath('/terms', lang) },
  ];

  return (
    <footer className="bg-[#0A1633] text-white/80 border-t border-white/10 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-7 pb-5 border-b border-white/10">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E5C158] mb-3">
          <Globe className="w-3.5 h-3.5 shrink-0" />
          <span>Popular Regional Tool Hubs</span>
        </div>
        <nav aria-label="Popular Regional Tool Hubs" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
          {REGIONAL_HUBS.map((hub) => (
            <a
              key={hub.path}
              href={hub.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(hub.path);
              }}
              className="text-white/75 hover:text-[#E5C158] transition-colors truncate py-1"
            >
              {hub.footerLabel}
            </a>
          ))}
        </nav>
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-sm font-medium text-white/90">
          © {new Date().getFullYear()} {t.footerCopyright}
        </div>
        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-5 sm:gap-6 text-sm">
          {links.map((item) => (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.path);
              }}
              className="text-white/75 hover:text-[#C9A227] transition-colors whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
};
