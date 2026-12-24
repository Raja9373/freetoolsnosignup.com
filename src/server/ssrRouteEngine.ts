import {
  ALL_LANG_CODES,
  buildLocalizedPath,
  getUiStrings,
  isRtlLang,
  loadUiStrings,
  type LangCode,
} from '../studio/i18n';
import {
  STUDIO_TOOLS,
  AUXILIARY_TOOLS,
  getToolBySlug,
  type StudioTool,
} from '../studio/toolsCatalog';
import { CATEGORY_BY_ID, CATEGORIES_10, getToolsByCategory, type CategoryId } from '../studio/categories';
import { getToolSeoMeta } from '../studio/toolSeoMeta';
import { getTranslatedToolName, preloadAllToolNames } from '../studio/toolNames';
import { getToolSeoContent } from '../studio/toolSeo';
import { TOOL_SLUG_ALIASES } from '../studio/toolAliases';
import {
  BLOG_ARTICLES,
  getBlogArticleBySlug,
  getBlogSeoMeta,
  type BlogArticleMeta,
} from '../studio/blog/blogIndex';
import { TOP_COUNTRY_BY_CODE, STANDALONE_COUNTRY_ROOTS } from '../studio/topCountries';
import { REGIONAL_HUBS, REGIONAL_HREFLANG_MAP, getRegionalHubByPath } from '../studio/regionalHubs';
import { getTier1StudioHubCopy, TIER1_FINANCE_TOOL_SLUGS } from '../studio/tier1FinanceSeo';
import { getHighValueFinanceDirectory } from '../studio/tier1DeepGuides';
import { TRENDING_GSC_TOOLS_2026 } from '../studio/gscPrioritySeo2026';

export const SITE_ORIGIN = 'https://www.freetoolsnosignup.com';

const VALID_LANG_SET = new Set<string>(ALL_LANG_CODES);
const NON_DEFAULT_LANG_SET = new Set<string>(ALL_LANG_CODES.filter((c) => c !== 'en'));
export const VALID_TOOL_SLUGS = new Set<string>([
  ...STUDIO_TOOLS.map((item) => item.slug),
  ...AUXILIARY_TOOLS.map((item) => item.slug),
]);
const VALID_BLOG_SLUGS = new Set<string>(BLOG_ARTICLES.map((item) => item.slug));

const LEGACY_GONE_PATHS = new Set([
  '/notion-builder',
  '/calculators',
  '/job-ats',
  '/pdf-tools',
  '/image-tools',
  '/ai-study',
  '/dev-tools',
  '/notion-template-builder',
  '/backlinks',
  '/partners',
  '/launch',
  '/chrome-extension',
]);

export const LEAKED_KEYWORD_PATH_RE =
  /(?:^|\/|=)keyword-(?!research\b|density\b|planner\b|generator\b|finder\b|tracker\b|checker\b|tool\b)[a-z0-9]{8}(?:$|\/|\.html|&)/i;

// Permanently deleted legacy programmatic slug patterns (0 false positives across active catalog).
// Returning 410 Gone tells Googlebot to drop them from "Crawled - currently not indexed" fast.
export const LEGACY_PROGRAMMATIC_GONE_SLUG_RE =
  /^(?:(?:us|uk|ca|au|in|de|es|jp|bc|hl|ms)-calc-\d+|(?:job-ats|ai-study|notion|dev-pro)-.+-\d+|(?:pdf|image)-[a-z0-9-]+-\d+|calculator-[a-z0-9-]+-(?:sensitivity-analysis-model|rule-of-72-estimator|dividend-reinvestment-modeler|margin-of-safety-analyzer|depreciation-calculator|cost-of-living-indexer|yield-to-maturity-analyzer|cash-flow-simulator|tax-bracket-optimizer|payoff-accelerated-estimator|amortization-schedule-planner|future-value-projector|asset-allocation-balancer|annuity-payout-calculator|risk-reward-metric-solver)-\d+)$/;

const VALID_STUDIO_PATHS = new Set([
  '/pdf-studio',
  '/image-studio',
  '/video-studio',
  '/gif-studio',
  '/audio-studio',
  '/writing-studio',
  '/converter-studio',
  '/calculator-studio',
  '/dev-studio',
  '/business-studio',
  '/notion-studio',
  '/fun-studio',
]);

const STUDIO_ALIAS_CATEGORY: Record<string, CategoryId> = {
  '/pdf-studio': 'pdf',
  '/image-studio': 'image',
  '/video-studio': 'video',
  '/gif-studio': 'video',
  '/audio-studio': 'audio',
  '/writing-studio': 'writing',
  '/converter-studio': 'converter',
  '/calculator-studio': 'calculator',
  '/dev-studio': 'dev',
  '/business-studio': 'business',
  '/notion-studio': 'business',
  '/fun-studio': 'fun',
};

const LANG_PREFIX_RE = new RegExp(`^\\/(${ALL_LANG_CODES.join('|')})(?:\\/(.*))?$`);

let localizationReadyPromise: Promise<void> | null = null;
export function ensureSsrLocalizationReady(): Promise<void> {
  if (!localizationReadyPromise) {
    localizationReadyPromise = Promise.all([
      preloadAllToolNames().catch(() => undefined),
      Promise.all(ALL_LANG_CODES.map((l) => loadUiStrings(l).catch(() => undefined))),
    ])
      .then(() => undefined)
      .catch((err) => {
        console.error('[ssr] localization preload warning:', err);
      });
  }
  return localizationReadyPromise;
}

export function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isTier1FinanceRoute(p: string): boolean {
  if (p === '/calculator-studio' || p === '/business-studio') return true;
  if (p.startsWith('/tool/')) {
    return TIER1_FINANCE_TOOL_SLUGS.has(p.slice('/tool/'.length));
  }
  return false;
}

export type EvaluatedSpaRoute =
  | {
      status: 200;
      lang: LangCode;
      canonicalPath: string;
      hreflangBasePath: string | null;
      robots?: string;
      title?: string;
      description?: string;
      isRegionalHub?: boolean;
      toolSchemaPayload?: object[];
      articleSchemaPayload?: object[];
      ssrBodyHtml: string;
    }
  | { status: 301; location: string }
  | { status: 404 | 410 };

function renderSsrShell(lang: LangCode, canonicalPath: string, mainInnerHtml: string): string {
  const ui = getUiStrings(lang);
  const homeUrl = buildLocalizedPath('/', lang);
  const calcUrl = buildLocalizedPath('/calculator-studio', lang);
  const bizUrl = buildLocalizedPath('/business-studio', lang);
  const pdfUrl = buildLocalizedPath('/pdf-studio', lang);
  const blogUrl = buildLocalizedPath('/blog', lang);

  return `<div class="min-h-screen flex flex-col bg-[#FAF8F3] text-[#0A1633]">
  <header class="bg-[#0A1633] text-white border-b border-white/10">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
      <a href="${escapeHtml(homeUrl)}" class="font-display font-extrabold text-base text-white">freetoolsnosignup.com</a>
      <nav aria-label="Main navigation" class="hidden sm:flex items-center gap-4 text-xs font-semibold text-white/85">
        <a href="${escapeHtml(pdfUrl)}">PDF Studio</a>
        <a href="${escapeHtml(calcUrl)}">Calculator Studio</a>
        <a href="${escapeHtml(bizUrl)}">Business Studio</a>
        <a href="${escapeHtml(blogUrl)}">${escapeHtml(ui.navBlog)}</a>
      </nav>
    </div>
  </header>
  ${mainInnerHtml}
  <footer class="bg-[#0A1633] text-white/80 border-t border-white/10 mt-auto">
    <div class="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs">
      <span>© ${new Date().getFullYear()} ${escapeHtml(ui.footerCopyright)}</span>
      <nav aria-label="Footer" class="flex flex-wrap gap-4">
        <a href="${escapeHtml(buildLocalizedPath('/about', lang))}">${escapeHtml(ui.footerAbout)}</a>
        <a href="${escapeHtml(buildLocalizedPath('/contact', lang))}">${escapeHtml(ui.footerContact)}</a>
        <a href="${escapeHtml(buildLocalizedPath('/privacy', lang))}">${escapeHtml(ui.footerPrivacy)}</a>
        <a href="${escapeHtml(buildLocalizedPath('/terms', lang))}">${escapeHtml(ui.footerTerms)}</a>
      </nav>
    </div>
    <link rel="bookmark" href="${SITE_ORIGIN}${escapeHtml(canonicalPath)}" />
  </footer>
</div>`;
}

function renderToolSsrBody(toolObj: StudioTool, lang: LangCode, canonicalPath: string): string {
  const ui = getUiStrings(lang);
  const toolMeta = getToolSeoMeta(toolObj, lang);
  const toolSeo = getToolSeoContent(toolObj, lang);
  const localToolName = getTranslatedToolName(toolObj, lang);
  const studioCat = CATEGORY_BY_ID[toolObj.studio === 'gif' ? 'video' : toolObj.studio === 'notion' ? 'business' : (toolObj.studio as CategoryId)] || CATEGORY_BY_ID.pdf;
  const studioUrl = buildLocalizedPath(studioCat.path, lang);
  const homeUrl = buildLocalizedPath('/', lang);
  const faqLimit = toolSeo.faqCount ?? (toolSeo.isTier1Flagship ? 5 : 4);
  const visibleFaqs = toolSeo.faqs.slice(0, faqLimit);
  const related = getToolsByCategory(studioCat.id)
    .filter((item) => item.slug !== toolObj.slug)
    .slice(0, 6);
  const highValueDir = toolSeo.isTier1Flagship ? getHighValueFinanceDirectory(lang) : null;
  const guideTitle = toolSeo.editorialGuide?.title || toolSeo.guideToggleTitle;

  const workedExamplesHtml =
    toolSeo.workedExamples && toolSeo.workedExamples.length > 0
      ? `<section class="mt-6 bg-white rounded-xl border border-[#0A1633]/12 p-5">
          <h2 class="font-display font-bold text-lg text-[#0A1633]">${escapeHtml(toolSeo.examplesHeading || 'Worked Examples')}</h2>
          <div class="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
            ${toolSeo.workedExamples
              .map(
                (ex) => `<article class="rounded-lg border border-[#0A1633]/10 p-4 bg-[#FAF8F3]/60">
                  <div class="text-xs font-bold text-[#0A1633]/65">${escapeHtml(ex.regionLabel)}</div>
                  <h3 class="mt-1 font-bold text-sm text-[#0A1633]">${escapeHtml(ex.scenarioTitle)}</h3>
                  <p class="mt-1 text-xs text-[#0A1633]/75">${escapeHtml(ex.inputsSummary)}</p>
                  <p class="mt-2 font-bold text-sm text-[#0A1633] tabular-nums">${escapeHtml(ex.resultHighlight)}</p>
                  <p class="mt-1 text-xs text-[#0A1633]/70">${escapeHtml(ex.breakdownNote)}</p>
                </article>`,
              )
              .join('\n')}
          </div>
        </section>`
      : '';

  const comparisonHtml = toolSeo.comparisonTable
    ? `<section class="mt-6 bg-white rounded-xl border border-[#0A1633]/12 p-5 overflow-x-auto">
        <h2 class="font-display font-bold text-lg text-[#0A1633]">${escapeHtml(toolSeo.comparisonTable.heading)}</h2>
        <p class="mt-1 text-xs text-[#0A1633]/70">${escapeHtml(toolSeo.comparisonTable.subtitle)}</p>
        <table class="mt-3 w-full text-left text-xs border-collapse tabular-nums">
          <thead>
            <tr class="border-b border-[#0A1633]/15">
              ${toolSeo.comparisonTable.columns.map((c) => `<th class="py-2 pr-3 font-bold">${escapeHtml(c)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${toolSeo.comparisonTable.rows
              .map(
                (r) => `<tr class="border-b border-[#0A1633]/8">
                  <td class="py-2 pr-3 font-semibold">${escapeHtml(r.country)}</td>
                  <td class="py-2 pr-3">${escapeHtml(r.standardRule)}</td>
                  <td class="py-2 pr-3">${escapeHtml(r.authorityOrId)}</td>
                  <td class="py-2 pr-3 font-semibold">${escapeHtml(r.benchmark2026)}</td>
                </tr>`,
              )
              .join('\n')}
          </tbody>
        </table>
      </section>`
    : '';

  const highValueCrossLinksHtml = highValueDir
    ? `<section class="mt-6 bg-white rounded-xl border border-[#0A1633]/12 p-5">
        <h2 class="font-display font-bold text-base text-[#0A1633]">${escapeHtml(highValueDir.heading)}</h2>
        <p class="mt-1 text-xs text-[#0A1633]/70">${escapeHtml(highValueDir.subtitle)}</p>
        <ul class="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          ${highValueDir.items
            .map(
              (item) => `<li><a class="block p-3 rounded-lg border border-[#0A1633]/10 font-semibold text-[#0A1633]" href="${escapeHtml(buildLocalizedPath(`/tool/${item.slug}`, lang))}">${escapeHtml(item.label)}</a></li>`,
            )
            .join('\n')}
        </ul>
      </section>`
    : '';

  const mainHtml = `<main class="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-8">
    <nav aria-label="Breadcrumb" class="text-xs text-[#0A1633]/65 mb-4">
      <a href="${escapeHtml(homeUrl)}">${escapeHtml(ui.backHome)}</a> /
      <a href="${escapeHtml(studioUrl)}">${escapeHtml(studioCat.title)}</a> /
      <span>${escapeHtml(localToolName)}</span>
    </nav>

    <section class="bg-[#0A1633] text-white rounded-2xl p-6 sm:p-8">
      <h1 class="font-display font-extrabold text-2xl sm:text-3xl text-white">${escapeHtml(toolMeta.h1)}</h1>
      ${toolSeo.quickAnswer
        ? `<div role="region" aria-label="Quick Answer" class="mt-3 rounded-xl bg-white/10 border border-[#C9A227]/45 p-3.5 sm:p-4 text-xs sm:text-sm text-white/95 leading-relaxed">
            <div class="text-[11px] font-bold uppercase tracking-wider text-[#E5C158] mb-1">Quick Answer</div>
            <p>${escapeHtml(toolSeo.quickAnswer)}</p>
          </div>`
        : `<p class="mt-2.5 text-sm text-white/85 leading-relaxed">${escapeHtml(toolMeta.description)}</p>`}
      <p class="mt-2 text-xs text-[#E5C158] font-semibold">${escapeHtml(ui.freeBadge)} · ${escapeHtml(guideTitle)}</p>
    </section>

    <section class="mt-6 bg-white rounded-xl border border-[#0A1633]/12 p-5">
      <h2 class="font-display font-bold text-lg text-[#0A1633]">${escapeHtml(guideTitle)}</h2>
      <p class="mt-2 text-sm text-[#0A1633]/80 leading-relaxed">${escapeHtml(toolSeo.introParagraph)}</p>
      ${toolSeo.editorialGuide?.sections?.length
        ? `<div class="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            ${toolSeo.editorialGuide.sections
              .map(
                (sec) => `<article class="rounded-lg border border-[#0A1633]/10 p-3.5 bg-[#FAF8F3]/60">
                  <h3 class="font-bold text-sm text-[#0A1633]">${escapeHtml(sec.heading)}</h3>
                  <p class="mt-1 text-xs text-[#0A1633]/75 leading-relaxed">${escapeHtml(sec.body)}</p>
                </article>`,
              )
              .join('\n')}
          </div>`
        : ''}
      <h2 class="mt-5 font-display font-bold text-lg text-[#0A1633]">${escapeHtml(toolSeo.howToHeading)}</h2>
      <ol class="mt-3 space-y-2.5 list-decimal list-inside text-sm text-[#0A1633]/85">
        ${toolSeo.howToSteps
          .map(
            (s) => `<li id="step-${s.stepNumber}"><strong>${escapeHtml(s.title)}</strong>: ${escapeHtml(s.description)}</li>`,
          )
          .join('\n')}
      </ol>
    </section>

    ${workedExamplesHtml}
    ${comparisonHtml}

    <section class="mt-6 bg-white rounded-xl border border-[#0A1633]/12 p-5">
      <h2 class="font-display font-bold text-lg text-[#0A1633]">${escapeHtml(toolSeo.gscGuideHeading || toolSeo.faqHeading)}</h2>
      <div class="mt-3 space-y-3">
        ${visibleFaqs
          .map((faq) =>
            toolSeo.isGscPriority
              ? `<details open class="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 p-4">
                  <summary class="font-bold text-sm text-[#0A1633]">${escapeHtml(faq.question)}</summary>
                  <p class="mt-1.5 text-xs sm:text-sm text-[#0A1633]/75 leading-relaxed">${escapeHtml(faq.answer)}</p>
                </details>`
              : `<article class="border-b border-[#0A1633]/8 pb-3 last:border-b-0">
                  <h3 class="font-bold text-sm text-[#0A1633]">${escapeHtml(faq.question)}</h3>
                  <p class="mt-1 text-xs sm:text-sm text-[#0A1633]/75 leading-relaxed">${escapeHtml(faq.answer)}</p>
                </article>`,
          )
          .join('\n')}
      </div>
    </section>

    ${highValueCrossLinksHtml}

    <section class="mt-6 bg-white rounded-xl border border-[#0A1633]/12 p-5">
      <h2 class="font-display font-bold text-base text-[#0A1633]">${escapeHtml(toolSeo.relatedHeading)}</h2>
      <ul class="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
        ${related
          .map(
            (rel) => `<li><a class="block p-3 rounded-lg border border-[#0A1633]/10 font-semibold text-[#0A1633]" href="${escapeHtml(buildLocalizedPath(`/tool/${rel.slug}`, lang))}">${escapeHtml(getTranslatedToolName(rel, lang))}</a></li>`,
          )
          .join('\n')}
      </ul>
    </section>
  </main>`;

  return renderSsrShell(lang, canonicalPath, mainHtml);
}

function renderHomeSsrBody(lang: LangCode, canonicalPath: string, title: string, description: string): string {
  const dir = getHighValueFinanceDirectory(lang);
  const studioLinks = CATEGORIES_10.map(
    (c) => `<li><a href="${escapeHtml(buildLocalizedPath(c.path, lang))}">${escapeHtml(c.title)} (${getToolsByCategory(c.id).length} Tools)</a></li>`,
  ).join('\n');
  const mainHtml = `<main class="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8">
    <section class="bg-[#0A1633] text-white rounded-2xl p-6 sm:p-10">
      <h1 class="font-display font-extrabold text-2xl sm:text-4xl text-white">${escapeHtml(title)}</h1>
      <p class="mt-3 text-sm sm:text-base text-white/80">${escapeHtml(description)}</p>
      <div class="mt-6">
        <h2 class="text-xs font-bold uppercase tracking-wider text-[#E5C158]">${escapeHtml(dir.heading)}</h2>
        <ul class="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          ${dir.items
            .map(
              (item) => `<li><a class="block p-3 rounded-xl bg-white/10 border border-white/15 text-white font-semibold" href="${escapeHtml(buildLocalizedPath(`/tool/${item.slug}`, lang))}">${escapeHtml(item.label)}</a></li>`,
            )
            .join('\n')}
        </ul>
      </div>
    </section>
    <section class="mt-6 bg-white rounded-xl border border-[#0A1633]/12 p-5">
      <h2 class="font-display font-bold text-lg text-[#0A1633]">Trending Tools</h2>
      <ul class="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs font-semibold">
        ${TRENDING_GSC_TOOLS_2026.map(
          (item) =>
            `<li><a class="block p-3 rounded-xl border border-[#0A1633]/10 text-[#0A1633]" href="${escapeHtml(`${SITE_ORIGIN}${buildLocalizedPath(`/tool/${item.slug}`, lang)}`)}">${escapeHtml(item.label)}</a></li>`,
        ).join('\n')}
      </ul>
    </section>
    <section class="mt-6 bg-white rounded-xl border border-[#0A1633]/12 p-5">
      <h2 class="font-display font-bold text-lg text-[#0A1633]">All 10 Free Online Tool Studios</h2>
      <ul class="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-semibold">${studioLinks}</ul>
    </section>
  </main>`;
  return renderSsrShell(lang, canonicalPath, mainHtml);
}

function renderStudioSsrBody(studioClean: string, lang: LangCode, canonicalPath: string): string {
  const catId = STUDIO_ALIAS_CATEGORY[studioClean] || 'pdf';
  const catMeta = CATEGORY_BY_ID[catId] || CATEGORY_BY_ID.pdf;
  const tools = getToolsByCategory(catMeta.id);
  const isTier1 = catMeta.id === 'calculator' || catMeta.id === 'business';
  const hubCopy = isTier1 ? getTier1StudioHubCopy(catMeta.id as 'calculator' | 'business', lang) : null;
  const dir = isTier1 ? getHighValueFinanceDirectory(lang) : null;

  const mainHtml = `<main class="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8">
    <section class="bg-[#0A1633] text-white rounded-2xl p-6 sm:p-8">
      <h1 class="font-display font-extrabold text-2xl sm:text-3xl text-white">${escapeHtml(hubCopy ? hubCopy.h1 : catMeta.title)}</h1>
      <p class="mt-2 text-sm text-white/80">${escapeHtml(hubCopy ? hubCopy.subtitle : catMeta.subtitle)}</p>
    </section>
    ${
      dir
        ? `<section class="mt-6 bg-white rounded-xl border border-[#0A1633]/12 p-5">
            <h2 class="font-display font-bold text-base text-[#0A1633]">${escapeHtml(dir.heading)}</h2>
            <ul class="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              ${dir.items
                .map(
                  (item) => `<li><a class="block p-3 rounded-lg border border-[#0A1633]/10 font-semibold text-[#0A1633]" href="${escapeHtml(buildLocalizedPath(`/tool/${item.slug}`, lang))}">${escapeHtml(item.label)}</a></li>`,
                )
                .join('\n')}
            </ul>
          </section>`
        : ''
    }
    <section class="mt-6 bg-white rounded-xl border border-[#0A1633]/12 p-5">
      <h2 class="font-display font-bold text-lg text-[#0A1633]">${escapeHtml(catMeta.title)} (${tools.length} Tools)</h2>
      <ul class="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
        ${tools
          .slice(0, 60)
          .map(
            (tool) => `<li><a class="block p-3 rounded-lg border border-[#0A1633]/10 font-semibold text-[#0A1633]" href="${escapeHtml(buildLocalizedPath(`/tool/${tool.slug}`, lang))}">${escapeHtml(getTranslatedToolName(tool, lang))}</a></li>`,
          )
          .join('\n')}
      </ul>
    </section>
    ${
      hubCopy
        ? `<section class="mt-6 bg-white rounded-xl border border-[#0A1633]/12 p-5">
            <h2 class="font-display font-bold text-lg text-[#0A1633]">Frequently Asked Questions</h2>
            <div class="mt-3 space-y-3">
              ${hubCopy.faqs
                .map(
                  (f) => `<article><h3><strong>${escapeHtml(f.question)}</strong></h3><p class="text-xs text-[#0A1633]/75">${escapeHtml(f.answer)}</p></article>`,
                )
                .join('\n')}
            </div>
          </section>`
        : ''
    }
  </main>`;
  return renderSsrShell(lang, canonicalPath, mainHtml);
}

function renderBlogIndexSsrBody(lang: LangCode, canonicalPath: string, heading: string, summary: string): string {
  const mainHtml = `<main class="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-8">
    <section class="bg-[#0A1633] text-white rounded-2xl p-6 sm:p-8">
      <h1 class="font-display font-extrabold text-2xl sm:text-3xl text-white">${escapeHtml(heading)}</h1>
      <p class="mt-3 text-sm text-white/80 leading-relaxed">${escapeHtml(summary)}</p>
    </section>
    <section class="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      ${BLOG_ARTICLES.map((art) => {
        const meta = getBlogSeoMeta(art, lang);
        const title = lang === 'en' ? art.title : meta.h1;
        return `<article class="bg-white rounded-xl border border-[#0A1633]/12 p-4">
          <h2 class="font-display font-bold text-base text-[#0A1633]">
            <a class="hover:underline" href="${escapeHtml(buildLocalizedPath(`/blog/${art.slug}`, lang))}">${escapeHtml(title)}</a>
          </h2>
          <p class="mt-1.5 text-xs text-[#0A1633]/75 leading-relaxed">${escapeHtml(lang === 'en' ? art.summary : meta.description)}</p>
        </article>`;
      }).join('\n')}
    </section>
  </main>`;
  return renderSsrShell(lang, canonicalPath, mainHtml);
}

function renderBlogSsrBody(
  article: BlogArticleMeta,
  lang: LangCode,
  canonicalPath: string,
  meta: ReturnType<typeof getBlogSeoMeta>,
  mainToolObj: StudioTool | undefined,
  toolSeo: ReturnType<typeof getToolSeoContent> | undefined,
): string {
  const heading = lang === 'en' ? article.title : meta.h1;
  const lead = lang === 'en' ? article.summary : meta.description;
  const relatedToolObjs = [article.mainToolSlug, ...article.relatedToolSlugs]
    .map((slug) => getToolBySlug(slug))
    .filter((t): t is StudioTool => Boolean(t));
  const siblingArticles = [
    ...BLOG_ARTICLES.filter((a) => a.slug !== article.slug && a.category === article.category),
    ...BLOG_ARTICLES.filter((a) => a.slug !== article.slug && a.category !== article.category),
  ].slice(0, 6);
  const visibleFaqs = toolSeo ? toolSeo.faqs.slice(0, Math.min(toolSeo.faqs.length, 4)) : [];

  const mainHtml = `<main class="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-8">
    <article class="bg-white rounded-2xl border border-[#0A1633]/12 overflow-hidden">
      <div class="bg-[#0A1633] text-white p-6 sm:p-8">
        <p class="text-xs font-semibold text-[#E5C158] uppercase tracking-wider">${escapeHtml(article.category.toUpperCase())} • ${article.readMinutes} min • ${escapeHtml(article.updatedDate)}</p>
        <h1 class="mt-2 font-display font-extrabold text-2xl sm:text-3xl text-white">${escapeHtml(heading)}</h1>
        <p class="mt-3 text-sm sm:text-base text-white/85 leading-relaxed">${escapeHtml(lead)}</p>
        ${
          mainToolObj
            ? `<div class="mt-5">
                <a class="inline-flex items-center px-4 py-2.5 rounded-xl bg-[#E5C158] text-[#0A1633] font-bold text-sm" href="${escapeHtml(buildLocalizedPath(`/tool/${mainToolObj.slug}`, lang))}">${escapeHtml(getTranslatedToolName(mainToolObj, lang))} →</a>
              </div>`
            : ''
        }
      </div>
      <div class="p-6 sm:p-8 space-y-6">
        <img src="${escapeHtml(article.coverImage)}" alt="${escapeHtml(heading)}" width="1200" height="630" loading="eager" class="w-full h-auto rounded-xl border border-[#0A1633]/10" />
        ${
          toolSeo
            ? `<section>
                <p class="text-sm text-[#0A1633]/85 leading-relaxed">${escapeHtml(toolSeo.quickAnswer || toolSeo.introParagraph)}</p>
                <h2 class="mt-6 font-display font-bold text-lg text-[#0A1633]">${escapeHtml(toolSeo.howToHeading)}</h2>
                <ol class="mt-3 space-y-2.5 list-decimal list-inside text-sm text-[#0A1633]/85">
                  ${toolSeo.howToSteps
                    .map(
                      (s) => `<li><strong>${escapeHtml(s.title)}</strong>: ${escapeHtml(s.description)}</li>`,
                    )
                    .join('\n')}
                </ol>
              </section>`
            : ''
        }
        ${
          visibleFaqs.length > 0 && toolSeo
            ? `<section>
                <h2 class="font-display font-bold text-lg text-[#0A1633]">${escapeHtml(toolSeo.faqHeading)}</h2>
                <div class="mt-3 space-y-3">
                  ${visibleFaqs
                    .map(
                      (faq) => `<div class="border-b border-[#0A1633]/8 pb-3 last:border-b-0">
                        <h3 class="font-bold text-sm text-[#0A1633]">${escapeHtml(faq.question)}</h3>
                        <p class="mt-1 text-xs sm:text-sm text-[#0A1633]/75 leading-relaxed">${escapeHtml(faq.answer)}</p>
                      </div>`,
                    )
                    .join('\n')}
                </div>
              </section>`
            : ''
        }
      </div>
    </article>
    ${
      relatedToolObjs.length > 0
        ? `<section class="mt-6 bg-white rounded-xl border border-[#0A1633]/12 p-5">
            <h2 class="font-display font-bold text-base text-[#0A1633]">${escapeHtml(toolSeo?.relatedHeading || 'Related Free Tools')}</h2>
            <ul class="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              ${relatedToolObjs
                .map(
                  (t) => `<li><a class="block p-3 rounded-lg border border-[#0A1633]/10 font-semibold text-[#0A1633]" href="${escapeHtml(buildLocalizedPath(`/tool/${t.slug}`, lang))}">${escapeHtml(getTranslatedToolName(t, lang))}</a></li>`,
                )
                .join('\n')}
            </ul>
          </section>`
        : ''
    }
    <section class="mt-6 bg-white rounded-xl border border-[#0A1633]/12 p-5">
      <h2 class="font-display font-bold text-base text-[#0A1633]">More Guides</h2>
      <ul class="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
        ${siblingArticles
          .map((sib) => {
            const sibMeta = getBlogSeoMeta(sib, lang);
            return `<li><a class="block p-3 rounded-lg border border-[#0A1633]/10 font-semibold text-[#0A1633]" href="${escapeHtml(buildLocalizedPath(`/blog/${sib.slug}`, lang))}">${escapeHtml(lang === 'en' ? sib.title : sibMeta.h1)}</a></li>`;
          })
          .join('\n')}
      </ul>
    </section>
  </main>`;
  return renderSsrShell(lang, canonicalPath, mainHtml);
}

function renderGenericSsrBody(lang: LangCode, canonicalPath: string, heading: string, summary: string): string {
  const mainHtml = `<main class="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-8">
    <section class="bg-white rounded-2xl border border-[#0A1633]/12 p-6 sm:p-8">
      <h1 class="font-display font-extrabold text-2xl sm:text-3xl text-[#0A1633]">${escapeHtml(heading)}</h1>
      <p class="mt-3 text-sm text-[#0A1633]/80 leading-relaxed">${escapeHtml(summary)}</p>
    </section>
  </main>`;
  return renderSsrShell(lang, canonicalPath, mainHtml);
}

export function evaluateSpaRoute(rawPathname: string, depth = 0): EvaluatedSpaRoute {
  const preClean = (rawPathname.split('?')[0].split('#')[0] || '/').toLowerCase();
  const rawClean = preClean.replace(/\/{2,}/g, '/');

  const resolveFinalRedirect = (candidate: string): EvaluatedSpaRoute => {
    if (depth < 4) {
      const inner = evaluateSpaRoute(candidate, depth + 1);
      if (inner.status === 301) return inner;
      if (inner.status === 200) return { status: 301, location: inner.canonicalPath };
    }
    return { status: 301, location: candidate };
  };

  if (preClean !== rawClean) {
    return resolveFinalRedirect(rawClean);
  }

  // Known spam/leaked keyword queries -> 410 Gone
  if (LEAKED_KEYWORD_PATH_RE.test(rawClean)) {
    return { status: 410 };
  }

  // Single-hop /vn -> /vi normalization
  if (/^\/vn(\/|$)/.test(rawClean)) {
    const rest = rawClean.slice(3).replace(/^\/+|\/+$/g, '');
    return resolveFinalRedirect(rest ? `/vi/${rest}` : '/vi/');
  }

  // Single-hop /en -> / normalization
  if (rawClean === '/en' || rawClean === '/en/') {
    return { status: 301, location: '/' };
  }
  if (rawClean.startsWith('/en/')) {
    const rest = rawClean.slice(3).replace(/^\/+|\/+$/g, '');
    return resolveFinalRedirect(rest ? `/${rest}` : '/');
  }

  // /en-gb -> /uk or /
  const enGbMatch = rawClean.match(/^\/en-gb(?:\/(.*))?$/);
  if (enGbMatch) {
    const cleanBody = (enGbMatch[1] || '').replace(/^\/+|\/+$/g, '');
    const cleanRest = cleanBody ? `/${cleanBody}` : '/';
    return resolveFinalRedirect(
      isTier1FinanceRoute(cleanRest) ? `/uk${cleanRest === '/' ? '/' : cleanRest}` : cleanRest,
    );
  }

  // /us/* -> /*
  const usSubMatch = rawClean.match(/^\/us\/(.+)$/);
  if (usSubMatch) {
    const cleanRest = usSubMatch[1].replace(/^\/+|\/+$/g, '');
    return resolveFinalRedirect(cleanRest ? `/${cleanRest}` : '/');
  }

  // Add trailing slash on 2-letter language or country roots (/fr -> /fr/, /us -> /us/)
  const rootNoSlashMatch = rawClean.match(/^\/([a-z]{2})$/);
  if (
    rootNoSlashMatch &&
    (NON_DEFAULT_LANG_SET.has(rootNoSlashMatch[1]) ||
      STANDALONE_COUNTRY_ROOTS.has(rootNoSlashMatch[1]))
  ) {
    return { status: 301, location: `/${rootNoSlashMatch[1]}/` };
  }

  // Strip trailing slash from ANY non-root, non-2-letter-root path in one hop
  const isTwoLetterRootWithSlash = /^\/[a-z]{2}\/$/.test(rawClean);
  if (rawClean !== '/' && !isTwoLetterRootWithSlash && rawClean.endsWith('/')) {
    const strippedSlash = rawClean.replace(/\/+$/, '');
    return resolveFinalRedirect(strippedSlash);
  }

  const normalized = rawClean === '/' ? '/' : rawClean.replace(/\/+$/, '');

  const regionalHub = getRegionalHubByPath(normalized);
  if (regionalHub) {
    return {
      status: 200,
      lang: regionalHub.lang,
      canonicalPath: regionalHub.path,
      hreflangBasePath: null,
      title: regionalHub.seoTitle,
      description: regionalHub.metaDescription,
      isRegionalHub: true,
      ssrBodyHtml: renderGenericSsrBody(
        regionalHub.lang,
        regionalHub.path,
        regionalHub.h1,
        regionalHub.metaDescription,
      ),
    };
  }

  const bareTop = normalized.replace(/^\//, '');
  if (STANDALONE_COUNTRY_ROOTS.has(bareTop) && TOP_COUNTRY_BY_CODE[bareTop]) {
    const cConfig = TOP_COUNTRY_BY_CODE[bareTop];
    const canonicalPath = `/${bareTop}/`;
    return {
      status: 200,
      lang: cConfig.lang,
      canonicalPath,
      hreflangBasePath: '/',
      title: cConfig.seoTitle,
      description: cConfig.seoDescription,
      ssrBodyHtml: renderHomeSsrBody(
        cConfig.lang,
        canonicalPath,
        cConfig.heroTitle,
        cConfig.heroIntro,
      ),
    };
  }

  let urlLang: LangCode | null = null;
  let strippedPath = normalized || '/';
  const langMatch = normalized.match(LANG_PREFIX_RE);
  if (langMatch && VALID_LANG_SET.has(langMatch[1])) {
    urlLang = langMatch[1] as LangCode;
    strippedPath = langMatch[2] ? `/${langMatch[2]}` : '/';
  }
  const activeLang: LangCode = urlLang || 'en';
  const langPrefix = urlLang && urlLang !== 'en' ? `/${urlLang}` : '';
  const toCanonical = (base: string) =>
    base === '/' ? (langPrefix ? `${langPrefix}/` : '/') : `${langPrefix}${base}`;
  const uiPack = getUiStrings(activeLang);

  if (strippedPath === '/' || strippedPath === '/index.html') {
    if (strippedPath === '/index.html') {
      return { status: 301, location: toCanonical('/') };
    }
    const canonicalPath = toCanonical('/');
    return {
      status: 200,
      lang: activeLang,
      canonicalPath,
      hreflangBasePath: '/',
      title: uiPack.seoHomeTitle,
      description: uiPack.seoHomeDesc,
      ssrBodyHtml: renderHomeSsrBody(
        activeLang,
        canonicalPath,
        uiPack.heroTitle,
        uiPack.seoHomeDesc,
      ),
    };
  }

  const studioClean = strippedPath.replace(/\.html$/, '');
  if (VALID_STUDIO_PATHS.has(studioClean)) {
    const mappedCatId = STUDIO_ALIAS_CATEGORY[studioClean];
    const canonicalStudioBase = (mappedCatId && CATEGORY_BY_ID[mappedCatId]?.path) || studioClean;
    if (strippedPath.endsWith('.html')) {
      return { status: 301, location: toCanonical(canonicalStudioBase) };
    }
    const canonicalPath = toCanonical(canonicalStudioBase);
    if (canonicalStudioBase === '/calculator-studio' || canonicalStudioBase === '/business-studio') {
      const hubCopy = getTier1StudioHubCopy(
        canonicalStudioBase === '/calculator-studio' ? 'calculator' : 'business',
        activeLang,
      );
      return {
        status: 200,
        lang: activeLang,
        canonicalPath,
        hreflangBasePath: canonicalStudioBase,
        title: hubCopy.seoTitle,
        description: hubCopy.metaDescription,
        ssrBodyHtml: renderStudioSsrBody(canonicalStudioBase, activeLang, canonicalPath),
      };
    }
    return {
      status: 200,
      lang: activeLang,
      canonicalPath,
      hreflangBasePath: canonicalStudioBase,
      ssrBodyHtml: renderStudioSsrBody(canonicalStudioBase, activeLang, canonicalPath),
    };
  }

  if (strippedPath === '/blog' || strippedPath === '/blog.html') {
    if (strippedPath === '/blog.html') {
      return { status: 301, location: toCanonical('/blog') };
    }
    const canonicalPath = toCanonical('/blog');
    return {
      status: 200,
      lang: activeLang,
      canonicalPath,
      hreflangBasePath: '/blog',
      title: `${uiPack.navBlog} — freetoolsnosignup.com`,
      description: uiPack.seoHomeDesc,
      ssrBodyHtml: renderBlogIndexSsrBody(
        activeLang,
        canonicalPath,
        uiPack.navBlog,
        uiPack.seoHomeDesc,
      ),
    };
  }

  if (strippedPath === '/about' || strippedPath === '/about.html') {
    if (strippedPath.endsWith('.html')) return { status: 301, location: toCanonical('/about') };
    const canonicalPath = toCanonical('/about');
    return {
      status: 200,
      lang: activeLang,
      canonicalPath,
      hreflangBasePath: '/about',
      title: `${uiPack.footerAbout} | freetoolsnosignup.com`,
      ssrBodyHtml: renderGenericSsrBody(activeLang, canonicalPath, uiPack.footerAbout, uiPack.seoHomeDesc),
    };
  }

  if (strippedPath === '/contact' || strippedPath === '/contact.html') {
    if (strippedPath.endsWith('.html')) return { status: 301, location: toCanonical('/contact') };
    const canonicalPath = toCanonical('/contact');
    return {
      status: 200,
      lang: activeLang,
      canonicalPath,
      hreflangBasePath: '/contact',
      title: `${uiPack.footerContact} | freetoolsnosignup.com`,
      ssrBodyHtml: renderGenericSsrBody(activeLang, canonicalPath, uiPack.footerContact, uiPack.seoHomeDesc),
    };
  }

  if (strippedPath === '/privacy' || strippedPath === '/privacy.html' || strippedPath === '/privacy-policy') {
    if (strippedPath !== '/privacy') return { status: 301, location: toCanonical('/privacy') };
    const canonicalPath = toCanonical('/privacy');
    return {
      status: 200,
      lang: activeLang,
      canonicalPath,
      hreflangBasePath: '/privacy',
      title: `${uiPack.footerPrivacy} | freetoolsnosignup.com`,
      ssrBodyHtml: renderGenericSsrBody(activeLang, canonicalPath, uiPack.footerPrivacy, uiPack.seoHomeDesc),
    };
  }

  if (strippedPath === '/terms' || strippedPath === '/terms.html' || strippedPath === '/terms-of-service') {
    if (strippedPath !== '/terms') return { status: 301, location: toCanonical('/terms') };
    const canonicalPath = toCanonical('/terms');
    return {
      status: 200,
      lang: activeLang,
      canonicalPath,
      hreflangBasePath: '/terms',
      title: `${uiPack.footerTerms} | freetoolsnosignup.com`,
      ssrBodyHtml: renderGenericSsrBody(activeLang, canonicalPath, uiPack.footerTerms, uiPack.seoHomeDesc),
    };
  }

  // Thin /country/[code] & /[lang]/country/[code] routes -> single-hop 301 to canonical /[code]/
  const countryMatch = strippedPath.match(/^\/country\/([a-z]{2})$/);
  if (countryMatch && TOP_COUNTRY_BY_CODE[countryMatch[1]]) {
    return { status: 301, location: `/${countryMatch[1]}/` };
  }

  const blogMatch = strippedPath.match(/^\/blog\/([a-z0-9-]+)(?:\.html)?$/);
  if (blogMatch) {
    if (strippedPath.endsWith('.html') && VALID_BLOG_SLUGS.has(blogMatch[1])) {
      return { status: 301, location: toCanonical(`/blog/${blogMatch[1]}`) };
    }
    if (!VALID_BLOG_SLUGS.has(blogMatch[1])) return { status: 404 };
    const article = getBlogArticleBySlug(blogMatch[1]);
    const meta = article ? getBlogSeoMeta(article, activeLang) : undefined;
    const mainToolObj = article ? getToolBySlug(article.mainToolSlug) : undefined;
    const mainToolSeo = mainToolObj ? getToolSeoContent(mainToolObj, activeLang) : undefined;
    const canonicalPath = toCanonical(`/blog/${blogMatch[1]}`);
    const canonicalFull = `${SITE_ORIGIN}${canonicalPath}`;
    const articleSchemaPayload =
      article && meta
        ? [
            {
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: activeLang === 'en' ? article.title : meta.h1,
              description: meta.description,
              image: `${SITE_ORIGIN}${article.coverImage}`,
              dateModified: article.updatedDate,
              datePublished: article.publishedAt || article.updatedDate,
              inLanguage: activeLang,
              mainEntityOfPage: canonicalFull,
              publisher: {
                '@type': 'Organization',
                name: 'freetoolsnosignup.com',
                url: `${SITE_ORIGIN}/`,
              },
            },
            ...(mainToolSeo && mainToolSeo.faqs.length > 0
              ? [
                  {
                    '@context': 'https://schema.org',
                    '@type': 'FAQPage',
                    mainEntity: mainToolSeo.faqs.slice(0, 4).map((faq) => ({
                      '@type': 'Question',
                      name: faq.question,
                      acceptedAnswer: {
                        '@type': 'Answer',
                        text: faq.answer,
                      },
                    })),
                  },
                ]
              : []),
          ]
        : undefined;
    return {
      status: 200,
      lang: activeLang,
      canonicalPath,
      hreflangBasePath: `/blog/${blogMatch[1]}`,
      title: meta?.title,
      description: meta?.description,
      articleSchemaPayload,
      ssrBodyHtml:
        article && meta
          ? renderBlogSsrBody(article, activeLang, canonicalPath, meta, mainToolObj, mainToolSeo)
          : renderGenericSsrBody(
              activeLang,
              canonicalPath,
              uiPack.navBlog,
              uiPack.seoHomeDesc,
            ),
    };
  }

  const legacyToolMatch = strippedPath.match(/^\/(?:tools|t)\/([a-z0-9-]+)(?:\.html)?$/);
  if (legacyToolMatch) {
    const resolved = TOOL_SLUG_ALIASES[legacyToolMatch[1]] || legacyToolMatch[1];
    if (VALID_TOOL_SLUGS.has(resolved)) {
      return { status: 301, location: `${langPrefix}/tool/${resolved}` };
    }
    if (LEGACY_PROGRAMMATIC_GONE_SLUG_RE.test(legacyToolMatch[1])) {
      return { status: 410 };
    }
    return { status: 404 };
  }

  const toolMatch = strippedPath.match(/^\/tool\/([a-z0-9-]+)(?:\.html)?$/);
  if (toolMatch) {
    const resolved = TOOL_SLUG_ALIASES[toolMatch[1]] || toolMatch[1];
    if ((resolved !== toolMatch[1] || strippedPath.endsWith('.html')) && VALID_TOOL_SLUGS.has(resolved)) {
      return { status: 301, location: `${langPrefix}/tool/${resolved}` };
    }
    if (LEGACY_PROGRAMMATIC_GONE_SLUG_RE.test(toolMatch[1])) {
      return { status: 410 };
    }
    // Unmatched slug -> true HTTP 404 (prevents Soft 404 rejection)
    if (!VALID_TOOL_SLUGS.has(resolved)) return { status: 404 };

    const toolObj = getToolBySlug(resolved);
    if (!toolObj) return { status: 404 };

    const toolMeta = getToolSeoMeta(toolObj, activeLang);
    const toolSeo = getToolSeoContent(toolObj, activeLang);
    const localToolName = getTranslatedToolName(toolObj, activeLang);
    const canonicalPath = toCanonical(`/tool/${resolved}`);
    const canonicalFull = `${SITE_ORIGIN}${canonicalPath}`;
    const toolSchemaPayload = [
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: toolMeta.h1,
        alternateName: localToolName,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        url: canonicalFull,
        inLanguage: activeLang,
        isAccessibleForFree: true,
        description: toolMeta.description,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        publisher: {
          '@type': 'Organization',
          name: 'freetoolsnosignup.com',
          url: `${SITE_ORIGIN}/`,
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: toolSeo.howToHeading,
        description: toolMeta.description,
        step: toolSeo.howToSteps.map((s) => ({
          '@type': 'HowToStep',
          position: s.stepNumber,
          name: s.title,
          text: s.description,
          url: `${canonicalFull}#step-${s.stepNumber}`,
        })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: toolSeo.faqs
          .slice(0, toolSeo.faqCount ?? (toolSeo.isTier1Flagship ? 5 : 4))
          .map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ];
    return {
      status: 200,
      lang: activeLang,
      canonicalPath,
      hreflangBasePath: `/tool/${resolved}`,
      title: toolMeta.title,
      description: toolMeta.description,
      toolSchemaPayload,
      ssrBodyHtml: renderToolSsrBody(toolObj, activeLang, canonicalPath),
    };
  }

  if (LEGACY_GONE_PATHS.has(strippedPath)) {
    return { status: 410 };
  }

  const bareSlug = strippedPath.replace(/^\//, '').replace(/\.html$/, '');
  const resolvedBare = TOOL_SLUG_ALIASES[bareSlug] || bareSlug;
  if (VALID_TOOL_SLUGS.has(resolvedBare)) {
    return { status: 301, location: `${langPrefix}/tool/${resolvedBare}` };
  }

  // Everything else (including invalid locale prefixes like /zz/tool/...) -> true HTTP 404
  return { status: 404 };
}

function buildHreflangTagsHtml(basePath: string | null, isRegionalHub?: boolean): string {
  if (isRegionalHub) {
    return [
      `    <link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}/" />`,
      ...REGIONAL_HUBS.flatMap((hub) =>
        hub.hreflangs.map(
          (code) => `    <link rel="alternate" hreflang="${code}" href="${SITE_ORIGIN}${hub.path}" />`,
        ),
      ),
    ].join('\n');
  }
  if (!basePath) return '';
  const defaultUrl = `${SITE_ORIGIN}${buildLocalizedPath(basePath, 'en')}`;
  const enGbUrl = `${SITE_ORIGIN}${buildLocalizedPath(
    basePath,
    isTier1FinanceRoute(basePath) ? 'uk' : 'en',
  )}`;
  const lines = [
    `    <link rel="alternate" hreflang="x-default" href="${defaultUrl}" />`,
    `    <link rel="alternate" hreflang="en-US" href="${defaultUrl}" />`,
    `    <link rel="alternate" hreflang="en-GB" href="${enGbUrl}" />`,
    ...ALL_LANG_CODES.map(
      (code) =>
        `    <link rel="alternate" hreflang="${code}" href="${SITE_ORIGIN}${buildLocalizedPath(basePath, code)}" />`,
    ),
    ...Object.entries(REGIONAL_HREFLANG_MAP).map(
      ([regCode, targetLang]) =>
        `    <link rel="alternate" hreflang="${regCode}" href="${SITE_ORIGIN}${buildLocalizedPath(basePath, targetLang)}" />`,
    ),
  ];
  return lines.join('\n');
}

export function injectSsrSeoHtml(
  baseHtml: string,
  evaluated: Extract<EvaluatedSpaRoute, { status: 200 }>,
  reqOriginalUrl: string,
): { html: string; robotsDirective: string } {
  const robotsDirective =
    evaluated.robots ||
    (LEAKED_KEYWORD_PATH_RE.test(reqOriginalUrl || '') ? 'noindex, follow' : 'index, follow');
  const canonicalFull = `${SITE_ORIGIN}${evaluated.canonicalPath}`;
  const hreflangHtml = buildHreflangTagsHtml(evaluated.hreflangBasePath, evaluated.isRegionalHub);
  const htmlLang =
    evaluated.lang === 'uk' && isTier1FinanceRoute(evaluated.hreflangBasePath || '')
      ? 'en-GB'
      : evaluated.lang;
  const htmlDir = isRtlLang(evaluated.lang) ? 'rtl' : 'ltr';

  let html = baseHtml
    .replace(/<html\s+lang="[^"]*"\s+dir="[^"]*"\s*>/i, `<html lang="${htmlLang}" dir="${htmlDir}">`)
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/gi, '')
    .replace(/<link\s+rel="alternate"\s+hreflang="[^"]*"\s+href="[^"]*"\s*\/?>/gi, '')
    .replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/gi, '')
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${canonicalFull}" />`,
    );

  const headCanonicalBlock = hreflangHtml
    ? `<link rel="canonical" href="${canonicalFull}" />\n${hreflangHtml}`
    : `<link rel="canonical" href="${canonicalFull}" />`;
  html = html.replace('</head>', `    ${headCanonicalBlock}\n  </head>`);
  html = html.replace(
    '<meta name="viewport"',
    `<meta name="robots" content="${robotsDirective}" />\n    <meta name="viewport"`,
  );

  if (evaluated.title) {
    const safeTitle = escapeHtml(evaluated.title);
    html = html
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
      .replace(
        /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
        `<meta property="og:title" content="${safeTitle}" />`,
      )
      .replace(
        /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
        `<meta name="twitter:title" content="${safeTitle}" />`,
      );
  }

  if (evaluated.description) {
    const safeDesc = escapeHtml(evaluated.description);
    html = html
      .replace(
        /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
        `<meta name="description" content="${safeDesc}" />`,
      )
      .replace(
        /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
        `<meta property="og:description" content="${safeDesc}" />`,
      )
      .replace(
        /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
        `<meta name="twitter:description" content="${safeDesc}" />`,
      );
  }

  const safeJsonStringify = (obj: unknown) => JSON.stringify(obj).replace(/</g, '\\u003c');
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'freetoolsnosignup.com',
    url: `${SITE_ORIGIN}${buildLocalizedPath('/', evaluated.lang)}`,
    inLanguage: evaluated.lang,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_ORIGIN}/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
  const defaultAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: evaluated.title || 'freetoolsnosignup.com — 511 Free Online Tools',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    url: canonicalFull,
    inLanguage: evaluated.lang,
    description:
      evaluated.description ||
      'Free browser-based tools across PDF, SEO, Writing, GIF, Video, Image, Audio, Converter, Calculator, and Business studios.',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  if (evaluated.toolSchemaPayload) {
    html = html.replace(
      /<script id="ftns-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script id="ftns-jsonld" type="application/ld+json">${safeJsonStringify([websiteSchema])}</script>\n    <script id="ftns-tool-schema" type="application/ld+json">${safeJsonStringify(evaluated.toolSchemaPayload)}</script>`,
    );
  } else if (evaluated.articleSchemaPayload) {
    html = html.replace(
      /<script id="ftns-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script id="ftns-jsonld" type="application/ld+json">${safeJsonStringify([websiteSchema])}</script>\n    <script id="ftns-article-schema" type="application/ld+json">${safeJsonStringify(evaluated.articleSchemaPayload)}</script>`,
    );
  } else {
    html = html.replace(
      /<script id="ftns-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script id="ftns-jsonld" type="application/ld+json">${safeJsonStringify([websiteSchema, defaultAppSchema])}</script>`,
    );
  }

  // Populate semantic SSR HTML body inside #root so Googlebot / non-JS crawlers see H1, description, guide & FAQs
  if (evaluated.ssrBodyHtml) {
    html = html.replace(/<div id="root"><\/div>/i, `<div id="root">${evaluated.ssrBodyHtml}</div>`);
  }

  return { html, robotsDirective };
}

export function buildErrorHtml(status: 404 | 410, reqPath: string): string {
  const label = status === 410 ? '410 Gone' : '404 Not Found';
  const heading =
    status === 410 ? 'This legacy page has been permanently removed' : 'Page not found';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>${label} — freetoolsnosignup.com</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #FAF8F3; color: #0A1633; margin: 0; padding: 48px 20px; text-align: center; }
    .card { max-width: 600px; margin: 0 auto; background: #fff; border: 1px solid rgba(10,22,51,0.12); border-radius: 16px; padding: 40px 28px; }
    .badge { color: #C9A227; font-weight: 700; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; }
    h1 { font-size: 28px; margin: 10px 0 14px; }
    p { font-size: 15px; line-height: 1.6; color: rgba(10,22,51,0.75); }
    .btn { display: inline-block; margin-top: 20px; padding: 12px 22px; background: #0A1633; color: #fff; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 14px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">${label}</div>
    <h1>${heading}</h1>
    <p>The URL <code>${escapeHtml(reqPath)}</code> is not an active page on freetoolsnosignup.com. Explore our free browser-based tools on our homepage.</p>
    <a class="btn" href="https://www.freetoolsnosignup.com/">Go to freetoolsnosignup.com</a>
  </div>
</body>
</html>`;
}
