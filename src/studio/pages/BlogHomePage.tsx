import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import { BLOG_ARTICLES, type BlogArticleMeta, type BlogCategory } from '../blog/blogIndex';
import { EN_BLOG_UI, loadBlogUiStrings, type BlogUiStrings } from '../blog/blogUiI18n';
import { AdSlot } from '../components/AdSlot';
import { BlogCoverPicture } from '../components/BlogCoverPicture';

interface BlogHomePageProps {
  lang: LangCode;
  t: UIStrings;
  onNavigate: (path: string) => void;
}

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const INITIAL_ARTICLE_COUNT = 9;
const LOAD_MORE_STEP = 9;

function getArticleTimestamp(article: BlogArticleMeta): number {
  const ts = Date.parse(article.publishedAt || article.updatedDate || '');
  return Number.isNaN(ts) ? 0 : ts;
}

function isNewArticle(article: BlogArticleMeta): boolean {
  if (article.publishedAt) {
    const ts = Date.parse(article.publishedAt);
    if (!Number.isNaN(ts)) {
      return Date.now() - ts <= ONE_DAY_MS;
    }
  }
  return false;
}

export const BlogHomePage: React.FC<BlogHomePageProps> = ({ lang, t, onNavigate }) => {
  const [activeCategory, setActiveCategory] = useState<'all' | BlogCategory>('all');
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_ARTICLE_COUNT);
  const [blogUi, setBlogUi] = useState<BlogUiStrings>(EN_BLOG_UI);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const homePath = buildLocalizedPath('/', lang);

  // Load ONLY user's active language UI chunk dynamically (never bundle all 40 languages)
  useEffect(() => {
    let cancelled = false;
    loadBlogUiStrings(lang).then((loaded) => {
      if (!cancelled) setBlogUi(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  const sortedArticles = useMemo(
    () =>
      [...BLOG_ARTICLES].sort((a, b) => {
        const diff = getArticleTimestamp(b) - getArticleTimestamp(a);
        return diff !== 0 ? diff : b.id - a.id;
      }),
    [],
  );

  const categoryMeta: Record<BlogCategory, { label: string; accent: string }> = {
    pdf: { label: t.studios.pdf.title, accent: 'text-[#1D4ED8]' },
    writing: { label: t.studios.writing.title, accent: 'text-[#9A7812]' },
    gif: { label: t.studios.gif.title, accent: 'text-[#7C3AED]' },
    notion: { label: t.studios.notion.title, accent: 'text-[#111111]' },
  };

  const filtered = useMemo(
    () =>
      activeCategory === 'all'
        ? sortedArticles
        : sortedArticles.filter((article) => article.category === activeCategory),
    [activeCategory, sortedArticles],
  );

  // Reset to 9 cards whenever switching category tab
  useEffect(() => {
    setVisibleCount(INITIAL_ARTICLE_COUNT);
  }, [activeCategory]);

  const hasMore = visibleCount < filtered.length;
  const visibleArticles = filtered.slice(0, visibleCount);
  const remainingCount = Math.max(0, filtered.length - visibleArticles.length);

  // Automatic IntersectionObserver Infinite Scroll + fallback Load More button
  useEffect(() => {
    if (!hasMore || typeof IntersectionObserver === 'undefined') return;
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((prev) => Math.min(filtered.length, prev + LOAD_MORE_STEP));
        }
      },
      { rootMargin: '280px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, filtered.length]);

  const firstBatch = visibleArticles.slice(0, Math.min(6, visibleArticles.length));
  const secondBatch = visibleArticles.slice(Math.min(6, visibleArticles.length));

  const categoryTabs: { id: 'all' | BlogCategory; label: string }[] = [
    { id: 'all', label: `${blogUi.allGuidesTab} (${sortedArticles.length})` },
    { id: 'pdf', label: `${t.studios.pdf.title} (${sortedArticles.filter((a) => a.category === 'pdf').length})` },
    { id: 'writing', label: `${t.studios.writing.title} (${sortedArticles.filter((a) => a.category === 'writing').length})` },
    { id: 'gif', label: `${t.studios.gif.title} (${sortedArticles.filter((a) => a.category === 'gif').length})` },
    { id: 'notion', label: `${t.studios.notion.title} (${sortedArticles.filter((a) => a.category === 'notion').length})` },
  ];

  const renderCard = (article: BlogArticleMeta, index: number) => {
    const meta = categoryMeta[article.category];
    const articlePath = buildLocalizedPath(`/blog/${article.slug}`, lang);
    const showNewBadge = isNewArticle(article);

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
            <div className="relative aspect-16/9 w-full bg-[#0A1633] overflow-hidden">
              <BlogCoverPicture
                src={article.coverImage}
                alt={article.title}
                eager={index < 2}
                sizes="(max-width: 768px) 600px, 600px"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              {showNewBadge && (
                <span className="absolute top-3 end-3 px-2.5 py-0.5 rounded-md bg-[#C9A227] text-[#0A1633] text-xs font-extrabold uppercase tracking-wider shadow-xs">
                  {blogUi.newBadge}
                </span>
              )}
            </div>

            <div className="p-6 pb-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#0A1633]/60 font-medium">
                <span className={`font-semibold ${meta.accent}`}>{meta.label}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {article.readMinutes} {blogUi.minRead}
                </span>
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
      {/* Top Mobile-Friendly Royal Navy Back Bar above Blog Title */}
      <div className="bg-[#FAF8F3] border-b border-[#0A1633]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <a
            href={homePath}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(homePath);
            }}
            className="inline-flex items-center justify-center sm:justify-start gap-2.5 min-h-[44px] w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-sm font-semibold shadow-xs transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>{blogUi.backToHome}</span>
          </a>
        </div>
      </div>

      {/* Royal Navy Blog Hero Header */}
      <section className="bg-[#0A1633] text-white border-b-2 border-b-[#C9A227]/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#E5C158] tracking-wide">
              <BookOpen className="w-4 h-4" />
              <span>
                {t.navBlog} · {blogUi.guidesCountBadge.replace('{count}', String(sortedArticles.length))}
              </span>
            </div>
            <h1
              className="mt-2 font-display font-extrabold text-3xl sm:text-5xl text-white leading-[1.12]"
              style={{ textWrap: 'balance' }}
            >
              {blogUi.blogHeroTitle}
            </h1>
            <p className="mt-3 text-base text-white/75 leading-relaxed">
              {blogUi.blogHeroDesc}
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

      {/* Article Cards Grid (9 Initial -> Infinite Scroll + Load More Button) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {firstBatch.map((article, idx) => renderCard(article, idx))}
        </div>

        <AdSlot variant="middle-box" label={t.advertisement} />

        {secondBatch.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {secondBatch.map((article, idx) => renderCard(article, idx + firstBatch.length))}
          </div>
        )}

        {hasMore && (
          <div ref={sentinelRef} className="mt-10 flex flex-col items-center gap-3 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => Math.min(filtered.length, prev + LOAD_MORE_STEP))}
              className="inline-flex items-center gap-2 min-h-[44px] px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <span>Load More Articles ({remainingCount} remaining)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>
    </main>
  );
};
