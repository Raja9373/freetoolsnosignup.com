import React from 'react';
import { ArrowLeft, FileWarning, Home, Sparkles } from 'lucide-react';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';

interface NotFoundPageProps {
  lang: LangCode;
  t: UIStrings;
  onNavigate: (path: string) => void;
  requestedPath?: string;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  lang,
  t,
  onNavigate,
  requestedPath,
}) => {
  const studios = [
    { label: t.studios.pdf.title, path: '/pdf-studio', badge: '35 Tools' },
    { label: t.studios.writing.title, path: '/writing-studio', badge: '61 Tools' },
    { label: t.studios.gif.title, path: '/gif-studio', badge: '35 Tools' },
    { label: t.studios.notion.title, path: '/notion-studio', badge: '11 Tools' },
  ];

  return (
    <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-14 sm:py-20 w-full">
      <div className="bg-white border border-[#0A1633]/12 rounded-2xl p-8 sm:p-12 shadow-sm text-center">
        <div className="w-14 h-14 mx-auto mb-5 rounded-xl bg-[#0A1633] text-[#C9A227] flex items-center justify-center">
          <FileWarning className="w-7 h-7" />
        </div>

        <p className="text-xs font-bold uppercase tracking-widest text-[#C9A227] mb-2">
          404 / 410 — Page Not Found
        </p>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0A1633] tracking-tight mb-4">
          This page has moved or no longer exists
        </h1>

        <p className="text-sm sm:text-base text-[#0A1633]/75 max-w-xl mx-auto mb-6 leading-relaxed">
          {requestedPath ? (
            <>
              The address <code className="px-1.5 py-0.5 rounded bg-[#FAF8F3] text-[#0A1633] text-xs font-mono">{requestedPath}</code> is not an active tool or article on freetoolsnosignup.com.
            </>
          ) : (
            'The requested URL is not an active tool or article on freetoolsnosignup.com.'
          )}{' '}
          Explore our 142 free browser-based tools below with zero signup.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
          <button
            type="button"
            onClick={() => onNavigate(buildLocalizedPath('/', lang))}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0A1633] text-white font-semibold text-sm hover:bg-[#132552] transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4 text-[#C9A227]" />
            <span>{t.backHome || 'Back to Home'}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate(buildLocalizedPath('/blog', lang))}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] text-[#0A1633] font-semibold text-sm hover:border-[#C9A227] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.navBlog || 'Blog & Guides'}</span>
          </button>
        </div>

        <div className="border-t border-[#0A1633]/10 pt-8">
          <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]/60 mb-4">
            <Sparkles className="w-3.5 h-3.5 text-[#C9A227]" />
            <span>Browse Active Studios</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {studios.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => onNavigate(buildLocalizedPath(item.path, lang))}
                className="p-3.5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3]/70 hover:bg-[#FAF8F3] hover:border-[#C9A227] text-left transition-colors cursor-pointer"
              >
                <div className="text-sm font-bold text-[#0A1633]">{item.label}</div>
                <div className="text-xs font-medium text-[#C9A227] mt-1">{item.badge}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
};
