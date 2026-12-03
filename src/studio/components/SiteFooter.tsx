import React from 'react';
import type { UIStrings } from '../i18n';

interface SiteFooterProps {
  t: UIStrings;
  onNavigate: (path: string) => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ t, onNavigate }) => {
  const links = [
    { label: t.footerAbout, path: '/about' },
    { label: t.footerContact, path: '/contact' },
    { label: t.footerPrivacy, path: '/privacy' },
    { label: t.footerTerms, path: '/terms' },
  ];

  return (
    <footer className="bg-[#0A1633] text-white/80 border-t border-white/10 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-sm font-medium text-white/90">
          © {new Date().getFullYear()} {t.footerCopyright}
        </div>
        <nav aria-label="Footer" className="flex items-center gap-6 text-sm">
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
