import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, HelpCircle } from 'lucide-react';
import { buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import {
  getToolBySlug,
  getLocalizedToolName,
  getLocalizedToolDesc,
  type StudioTool,
} from '../toolsCatalog';
import { getBlogArticleContent } from '../blog/blogArticles';
import type { BlogCategory } from '../blog/blogIndex';
import { ToolIcon } from '../components/ToolIcon';
import { AdSlot } from '../components/AdSlot';

interface BlogArticlePageProps {
  slug: string;
  lang: LangCode;
  t: UIStrings;
  onNavigate: (path: string) => void;
}

const STUDIO_BY_CATEGORY: Record<BlogCategory, { studioLabel: string; studioPath: string }> = {
  pdf: { studioLabel: 'PDF Studio', studioPath: '/pdf-studio' },
  writing: { studioLabel: 'Writing & SEO Studio', studioPath: '/writing-studio' },
  gif: { studioLabel: 'GIF & Video Studio', studioPath: '/gif-studio' },
};

export const BlogArticlePage: React.FC<BlogArticlePageProps> = ({
  slug,
  lang,
  t,
  onNavigate,
}) => {
  const article = getBlogArticleContent(slug);

  if (!article) {
    const blogFallbackPath = buildLocalizedPath('/blog', lang);
    return (
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="font-display font-bold text-2xl text-[#0A1633]">Article Not Found</h1>
        <p className="mt-2 text-sm text-[#0A1633]/70">
          Browse all 30 free browser-tool guides in our blog index.
        </p>
        <a
          href={blogFallbackPath}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(blogFallbackPath);
          }}
          className="mt-6 inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0A1633] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Articles</span>
        </a>
      </main>
    );
  }

  const { meta } = article;
  const studioInfo = STUDIO_BY_CATEGORY[meta.category];
  const mainTool = getToolBySlug(meta.mainToolSlug);
  const relatedToolsList = [
    mainTool,
    ...meta.relatedToolSlugs.map((s) => getToolBySlug(s)),
  ].filter((item): item is StudioTool => Boolean(item));

  const homePath = buildLocalizedPath('/', lang);
  const mainToolPath = buildLocalizedPath(`/tool/${meta.mainToolSlug}`, lang);
  const blogHomePath = buildLocalizedPath('/blog', lang);

  useEffect(() => {
    const canonicalUrl = `https://freetoolsnosignup.com${buildLocalizedPath(`/blog/${meta.slug}`, lang)}`;
    const imageUrl = `https://freetoolsnosignup.com${meta.coverImage}`;
    const schemaPayload = [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: meta.title,
        description: meta.metaDescription,
        image: imageUrl,
        dateModified: meta.updatedDate,
        inLanguage: lang,
        mainEntityOfPage: canonicalUrl,
        publisher: {
          '@type': 'Organization',
          name: 'freetoolsnosignup.com',
          url: 'https://freetoolsnosignup.com/',
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: meta.title,
        description: meta.metaDescription,
        image: imageUrl,
        step: article.steps.map((s) => ({
          '@type': 'HowToStep',
          position: s.stepNumber,
          name: s.heading,
          text: s.paragraphs.join(' '),
        })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: article.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ];

    let script = document.getElementById('ftns-article-schema') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'ftns-article-schema';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(schemaPayload);

    return () => {
      document.getElementById('ftns-article-schema')?.remove();
    };
  }, [article, meta, lang]);

  return (
    <main className="flex-1">
      {/* Top Breadcrumb + Prominent Royal Navy Back Button ABOVE Article Title */}
      <div className="bg-[#FAF8F3] border-b border-[#0A1633]/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 space-y-3">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[#0A1633]/70 font-medium"
          >
            <a
              href={homePath}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(homePath);
              }}
              className="hover:text-[#0A1633] hover:underline transition-colors"
            >
              {t.backHome}
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-[#0A1633]/40 shrink-0" aria-hidden="true" />
            <a
              href={blogHomePath}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(blogHomePath);
              }}
              className="hover:text-[#0A1633] hover:underline transition-colors"
            >
              {t.navBlog}
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-[#0A1633]/40 shrink-0" aria-hidden="true" />
            <span className="text-[#0A1633] font-semibold truncate max-w-[240px] sm:max-w-md">
              {meta.title}
            </span>
          </nav>

          <div>
            <a
              href={blogHomePath}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(blogHomePath);
              }}
              className="inline-flex items-center justify-center sm:justify-start gap-2.5 min-h-[44px] w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-sm font-semibold shadow-xs transition-colors"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Back to All Articles</span>
            </a>
          </div>
        </div>
      </div>

      {/* Compact Royal Navy Article Header */}
      <section className="bg-[#0A1633] text-white border-b-2 border-b-[#C9A227]/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-white/75">
            <a
              href={buildLocalizedPath(studioInfo.studioPath, lang)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildLocalizedPath(studioInfo.studioPath, lang));
              }}
              className="text-[#E5C158] font-semibold hover:underline"
            >
              {studioInfo.studioLabel}
            </a>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{meta.readMinutes} min read</span>
            <span aria-hidden="true">·</span>
            <span>{t.freeBadge}</span>
          </div>

          <h1
            className="mt-3 font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white leading-[1.15]"
            style={{ textWrap: 'balance' }}
          >
            {meta.title}
          </h1>

          <p className="mt-4 text-base sm:text-lg text-white/80 leading-relaxed max-w-2xl">
            {meta.summary}
          </p>
        </div>
      </section>

      {/* Main Long-Form SEO Article Body */}
      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm overflow-hidden">
          {/* Unique 1200x630 Editorial Cover Image */}
          <div className="aspect-16/9 w-full bg-[#0A1633]">
            <img
              src={meta.coverImage}
              alt={meta.title}
              width={1200}
              height={630}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-10 space-y-8 text-[#0A1633]/85 text-base leading-[1.75]">
            {/* Introduction */}
            <div className="space-y-4">
              {article.introParagraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            {/* Section 1: Why Browser-Based Tool */}
            <section className="pt-4 border-t border-[#0A1633]/10 space-y-4">
              <h2 className="font-display font-bold text-2xl text-[#0A1633]">
                {article.whySection.heading}
              </h2>
              {article.whySection.paragraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
              {article.whySection.subsections?.map((sub) => (
                <div key={sub.heading} className="pt-2 space-y-2">
                  <h3 className="font-display font-bold text-lg text-[#0A1633]">
                    {sub.heading}
                  </h3>
                  {sub.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              ))}
            </section>

            {/* Section 2: Explicit Step 1 / Step 2 / Step 3 */}
            <section className="pt-4 border-t border-[#0A1633]/10 space-y-6">
              <h2 className="font-display font-bold text-2xl text-[#0A1633]">
                {article.stepsTitle}
              </h2>
              <div className="space-y-6">
                {article.steps.map((step) => (
                  <div
                    key={step.stepNumber}
                    className="p-5 sm:p-6 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 space-y-3"
                  >
                    <h3 className="font-display font-bold text-lg text-[#0A1633] flex items-center gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-[#1D4ED8] shrink-0" />
                      <span>{step.heading}</span>
                    </h3>
                    {step.paragraphs.map((para, idx) => (
                      <p key={idx} className="text-[15px] leading-relaxed">
                        {para}
                      </p>
                    ))}
                    {step.stepNumber === 1 && (
                      <div>
                        <a
                          href={mainToolPath}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(mainToolPath);
                          }}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
                        >
                          <span>Open {meta.mainToolName} in browser</span>
                          <ArrowRight className="w-4 h-4" />
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Section 3: Practical Tips */}
            <section className="pt-4 border-t border-[#0A1633]/10 space-y-4">
              <h2 className="font-display font-bold text-2xl text-[#0A1633]">
                {article.tipsSection.heading}
              </h2>
              {article.tipsSection.paragraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </section>

            {/* Section 4: Common Mistakes */}
            <section className="pt-4 border-t border-[#0A1633]/10 space-y-4">
              <h2 className="font-display font-bold text-2xl text-[#0A1633]">
                {article.mistakesSection.heading}
              </h2>
              {article.mistakesSection.paragraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </section>

            {/* Conclusion + BIG BLUE BUTTON CTA */}
            <section className="pt-6 border-t border-[#0A1633]/10 space-y-6">
              <p className="font-medium text-[#0A1633]">{article.conclusionParagraph}</p>

              <div className="p-6 sm:p-8 rounded-2xl bg-[#FAF8F3] border border-[#0A1633]/12 text-center space-y-4">
                <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0A1633]">
                  Ready to run {meta.mainToolName} right now?
                </h2>
                <p className="text-sm text-[#0A1633]/70 max-w-lg mx-auto">
                  No registration, no watermarks, and automatic browser privacy. Start using {meta.mainToolName} in one click.
                </p>
                <div>
                  <a
                    href={mainToolPath}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(mainToolPath);
                    }}
                    className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-base shadow-sm transition-colors whitespace-nowrap"
                  >
                    <span>Try {meta.mainToolName} Free</span>
                    <ArrowRight className="w-5 h-5" />
                  </a>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Non-Blocking AdSlot Inside Article Page */}
        <AdSlot variant="middle-box" label={t.advertisement} />

        {/* Related Tools Box (3 Tools: Main Tool + 2 Related Tools) */}
        <section className="mt-8 bg-white rounded-2xl border border-[#0A1633]/12 p-6 sm:p-8 shadow-xs">
          <h2 className="font-display font-bold text-xl text-[#0A1633]">
            Related Free Tools
          </h2>
          <p className="mt-1 text-sm text-[#0A1633]/65">
            Run {meta.mainToolName} or try these companion utilities directly in your browser.
          </p>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {relatedToolsList.map((tool) => {
              const toolHref = buildLocalizedPath(`/tool/${tool.slug}`, lang);
              return (
                <a
                  key={tool.slug}
                  href={toolHref}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(toolHref);
                  }}
                  className="group p-4 rounded-xl border border-[#0A1633]/12 hover:border-[#1D4ED8]/50 bg-[#FAF8F3]/60 hover:bg-white transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-[#0A1633] text-[#C9A227] flex items-center justify-center">
                      <ToolIcon name={tool.icon} className="w-5 h-5" />
                    </div>
                    <h3 className="mt-3 font-display font-bold text-base text-[#0A1633] group-hover:text-[#1D4ED8]">
                      {getLocalizedToolName(tool, lang)}
                    </h3>
                    <p className="mt-1 text-xs text-[#0A1633]/65 line-clamp-2">
                      {getLocalizedToolDesc(tool, lang)}
                    </p>
                  </div>
                  <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8]">
                    <span>Open Tool</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* FAQ Section (4 Questions + Answers for Users & Google FAQ Schema) */}
        <section className="mt-8 bg-white rounded-2xl border border-[#0A1633]/12 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-5 h-5 text-[#C9A227]" />
            <h2 className="font-display font-bold text-xl text-[#0A1633]">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="mt-5 divide-y divide-[#0A1633]/10">
            {article.faqs.map((item) => (
              <div key={item.question} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                <h3 className="font-display font-bold text-base text-[#0A1633]">
                  {item.question}
                </h3>
                <p className="text-sm text-[#0A1633]/75 leading-relaxed">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Back to Blog Button */}
        <div className="mt-8 text-center">
          <a
            href={blogHomePath}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(blogHomePath);
            }}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Articles</span>
          </a>
        </div>
      </article>
    </main>
  );
};
