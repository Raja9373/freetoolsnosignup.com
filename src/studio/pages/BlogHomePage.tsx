import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import pdfCoverImg from '../../assets/images/blog_pdf_studio_1796454040370.jpg';
import writingCoverImg from '../../assets/images/blog_writing_seo_1796454042112.jpg';
import gifCoverImg from '../../assets/images/blog_gif_video_1796454041384.jpg';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import { BLOG_ARTICLES, type BlogCategory } from '../blog/blogIndex';
import { AdSlot } from '../components/AdSlot';

interface BlogHomePageProps {
  lang: LangCode;
  t: UIStrings;
  onNavigate: (path: string) => void;
}

const CATEGORY_COVER: Record<BlogCategory, { src: string; alt: string; label: string; accent: string }> = {
  pdf: {
    src: pdfCoverImg,
    alt: 'Document and PDF workflow editorial illustration',
    label: 'PDF Studio',
    accent: 'text-[#1D4ED8]',
  },
  writing: {
    src: writingCoverImg,
    alt: 'Writing and SEO analytics notebook editorial illustration',
    label: 'Writing & SEO Studio',
    accent: 'text-[#9A7812]',
  },
  gif: {
    src: gifCoverImg,
    alt: 'GIF and video motion frames editorial illustration',
    label: 'GIF & Video Studio',
    accent: 'text-[#7C3AED]',
  },
};

export const BlogHomePage: React.FC<BlogHomePageProps> = ({ lang, t, onNavigate }) => {
  const [activeCategory, setActiveCategory] = useState<'all' | BlogCategory>('all');

  const filtered =
    activeCategory === 'all'
      ? BLOG_ARTICLES
      : BLOG_ARTICLES.filter((article) => article.category === activeCategory);

  const midSplit = Math.min(12, Math.ceil(filtered.length / 2));
  const firstBatch = filtered.slice(0, midSplit);
  const secondBatch = filtered.slice(midSplit);

  const categoryTabs: { id: 'all' | BlogCategory; label: string }[] = [
    { id: 'all', label: `All Guides (${BLOG_ARTICLES.length})` },
    { id: 'pdf', label: `PDF Guides (${BLOG_ARTICLES.filter((a) => a.category === 'pdf').length})` },
    { id: 'writing', label: `Writing & SEO (${BLOG_ARTICLES.filter((a) => a.category === 'writing').length})` },
    { id: 'gif', label: `GIF & Video (${BLOG_ARTICLES.filter((a) => a.category === 'gif').length})` },
  ];

  const renderCard = (article: (typeof BLOG_ARTICLES)[number]) => {
    const cover = CATEGORY_COVER[article.category];
    const articlePath = buildLocalizedPath(`/blog/${article.slug}`, lang);

    return (
      <article
        key={article.slug}
        className="studio-card group bg-white rounded-2xl border border-[#0A1633]/12 hover:border-[#C9A227]/80 overflow-hidden shadow-xs hover:shadow-md flex flex-col justify-between"
      >
        <a
          href={articlePath}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(articlePath);
          }}
          className="flex flex-col h-full text-start focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <div>
            <div className="relative aspect-16/9 w-full bg-linear-to-br from-[#0A1633] via-[#13254D] to-[#0A1633] overflow-hidden">
              <img
                src={cover.src}
                alt={article.title}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>

            <div className="p-6 pb-3">
              <div className="flex items-center gap-2 text-xs text-[#0A1633]/60 font-medium">
                <span className={cover.accent}>{cover.label}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{article.readMinutes} min read</span>
              </div>

              <h2 className="mt-2.5 font-display font-bold text-lg text-[#0A1633] leading-snug group-hover:text-[#1D4ED8] transition-colors">
                {article.title}
              </h2>

              <p className="mt-2 text-sm text-[#0A1633]/70 leading-relaxed line-clamp-2">
                {article.summary}
              </p>
            </div>
          </div>

          <div className="px-6 pb-6 pt-3 mt-auto flex items-center justify-between text-sm font-semibold text-[#1D4ED8]">
            <span>{t.readMoreLabel || 'Read More'}</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </div>
        </a>
      </article>
    );
  };

  return (
    <main className="flex-1">
      {/* Royal Navy Blog Hero Header */}
      <section className="bg-[#0A1633] text-white border-b-2 border-b-[#C9A227]/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <button
            type="button"
            onClick={() => onNavigate(buildLocalizedPath('/', lang))}
            className="inline-flex items-center gap-2 text-sm text-white/75 hover:text-[#C9A227] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.backHome}</span>
          </button>

          <div className="mt-6 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#E5C158] tracking-wide">
              <BookOpen className="w-4 h-4" />
              <span>{t.navBlog} · 30 Step-by-Step Guides</span>
            </div>
            <h1
              className="mt-2 font-display font-extrabold text-3xl sm:text-5xl text-white leading-[1.12]"
              style={{ textWrap: 'balance' }}
            >
              Free Online Tool Guides &amp; How-To Tutorials
            </h1>
            <p className="mt-3 text-base text-white/75 leading-relaxed">
              Clear step-by-step guides to compress PDFs, optimize articles for search, create GIFs, and get everyday work done right in your browser without signup.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Category Tabs */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
        <div className="flex flex-wrap items-center gap-2">
          {categoryTabs.map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#0A1633] text-white border-[#0A1633]'
                    : 'bg-white text-[#0A1633]/80 border-[#0A1633]/15 hover:border-[#C9A227]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* 30 Article Cards Grid with Middle Ad Slot */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {firstBatch.map(renderCard)}
        </div>

        <AdSlot variant="middle-box" label={t.advertisement} />

        {secondBatch.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {secondBatch.map(renderCard)}
          </div>
        )}
      </section>
    </main>
  );
};
