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
      pageSchemaPayload?: object[];
      ssrBodyHtml: string;
    }
  | { status: 301; location: string }
  | { status: 404 | 410 };

function buildBreadcrumbSchema(items: Array<{ name: string; url: string }>): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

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
        <a href="/about">${escapeHtml(ui.footerAbout)}</a>
        <a href="/contact">${escapeHtml(ui.footerContact)}</a>
        <a href="/privacy">${escapeHtml(ui.footerPrivacy)}</a>
        <a href="/terms">${escapeHtml(ui.footerTerms)}</a>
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

const TIER1_HUB_LOCALES = new Set<string>(['en', 'uk', 'de', 'fr', 'ja']);

const LOCALIZED_HUB_LABELS: Record<string, { calc: string; biz: string; freeTag: string; toolsWord: string }> = {
  fr: { calc: 'Calculatrices en Ligne Gratuites', biz: 'Outils Business et Factures', freeTag: 'Gratuit en Ligne, Sans Inscription', toolsWord: 'outils' },
  de: { calc: 'Kostenlose Online-Rechner', biz: 'Business-Tools & Rechnungen', freeTag: 'Kostenlos, Ohne Anmeldung', toolsWord: 'Tools' },
  uk: { calc: 'Безкоштовні Онлайн Калькулятори', biz: 'Бізнес Інструменти та Рахунки', freeTag: 'Безкоштовно, Без Реєстрації', toolsWord: 'інструментів' },
  ja: { calc: '無料オンライン計算ツール', biz: '無料ビジネス・請求書ツール', freeTag: '無料オンライン・登録不要', toolsWord: 'ツール' },
  es: { calc: 'Calculadoras Online Gratis', biz: 'Herramientas de Negocios y Facturas', freeTag: 'Gratis Online, Sin Registro', toolsWord: 'herramientas' },
  pt: { calc: 'Calculadoras Online Grátis', biz: 'Ferramentas de Negócios e Faturas', freeTag: 'Grátis Online, Sem Cadastro', toolsWord: 'ferramentas' },
  ru: { calc: 'Онлайн Калькуляторы Бесплатно', biz: 'Бизнес Инструменты и Счета', freeTag: 'Бесплатно, Без Регистрации', toolsWord: 'инструментов' },
  ar: { calc: 'حاسبات أونلاين مجانية', biz: 'أدوات الأعمال والفواتير المجانية', freeTag: 'مجاني أونلاين بدون تسجيل', toolsWord: 'أداة' },
  nl: { calc: 'Gratis Online Calculators', biz: 'Zakelijke Tools & Factuurmaker', freeTag: 'Gratis Online, Zonder Registratie', toolsWord: 'tools' },
  pl: { calc: 'Darmowe Kalkulatory Online', biz: 'Narzędzia Biznesowe i Faktury', freeTag: 'Za Darmo, Bez Rejestracji', toolsWord: 'narzędzi' },
  it: { calc: 'Calcolatori Online Gratis', biz: 'Strumenti Business e Fatture', freeTag: 'Gratis Online, Senza Registrazione', toolsWord: 'strumenti' },
  tr: { calc: 'Ücretsiz Online Hesap Makineleri', biz: 'İşletme Araçları ve Fatura Oluşturucu', freeTag: 'Ücretsiz, Kayıtsız', toolsWord: 'araç' },
  vi: { calc: 'Công Cụ Tính Toán Miễn Phí', biz: 'Công Cụ Kinh Doanh & Hóa Đơn', freeTag: 'Miễn Phí, Không Đăng Ký', toolsWord: 'công cụ' },
  ko: { calc: '무료 온라인 계산기 모음', biz: '무료 비즈니스 및 송장 도구', freeTag: '무료 온라인, 가입 불필요', toolsWord: '개 도구' },
  hi: { calc: 'मुफ़्त ऑनलाइन कैलकुलेटर', biz: 'बिज़नेस टूल और इनवॉइस मेकर', freeTag: 'मुफ़्त ऑनलाइन, बिना साइनअप', toolsWord: 'टूल' },
  id: { calc: 'Kalkulator Online Gratis', biz: 'Alat Bisnis & Generator Faktur', freeTag: 'Gratis Online, Tanpa Daftar', toolsWord: 'alat' },
  th: { calc: 'เครื่องคิดเลขออนไลน์ฟรี', biz: 'เครื่องมือธุรกิจและใบแจ้งหนี้ฟรี', freeTag: 'ฟรีออนไลน์ ไม่ต้องสมัคร', toolsWord: 'เครื่องมือ' },
  cs: { calc: 'Online Kalkulačky Zdarma', biz: 'Obchodní Nástroje a Faktury', freeTag: 'Zdarma, Bez Registrace', toolsWord: 'nástrojů' },
  hu: { calc: 'Ingyenes Online Kalkulátorok', biz: 'Üzleti Eszközök és Számlakészítő', freeTag: 'Ingyenes, Regisztráció Nélkül', toolsWord: 'eszköz' },
  ro: { calc: 'Calculatoare Online Gratuite', biz: 'Instrumente Business și Facturi', freeTag: 'Gratuit, Fără Cont', toolsWord: 'instrumente' },
  el: { calc: 'Δωρεάν Υπολογιστές Online', biz: 'Εργαλεία Επιχειρήσεων & Τιμολογίων', freeTag: 'Δωρεάν, Χωρίς Εγγραφή', toolsWord: 'εργαλεία' },
  he: { calc: 'מחשבונים אונליין חינם', biz: 'כלי עסקים וחשבוניות חינם', freeTag: 'חינם אונליין ללא הרשמה', toolsWord: 'כלים' },
  fa: { calc: 'ماشین‌حساب‌های آنلاین رایگان', biz: 'ابزارهای کسب‌وکار و فاکتور رایگان', freeTag: 'رایگان بدون ثبت‌نام', toolsWord: 'ابزار' },
  ur: { calc: 'مفت آن لائن کیلکولیٹرز', biz: 'مفت بزنس اور انوائس ٹولز', freeTag: 'مفت آن لائن بغیر سائن اپ', toolsWord: 'ٹولز' },
  tl: { calc: 'Libreng Online Calculators', biz: 'Libreng Business at Invoice Tools', freeTag: 'Libre Online, Walang Signup', toolsWord: 'mga tool' },
  ms: { calc: 'Kalkulator Dalam Talian Percuma', biz: 'Alat Perniagaan & Invois Percuma', freeTag: 'Percuma, Tanpa Daftar', toolsWord: 'alat' },
  sw: { calc: 'Vikokotoo vya Bure Mtandaoni', biz: 'Zana za Biashara na Ankara Bure', freeTag: 'Bure Mtandaoni, Bila Usajili', toolsWord: 'zana' },
  ha: { calc: 'Kalkuleta Kyauta Online', biz: 'Kayan Aikin Kasuwanci Kyauta', freeTag: 'Kyauta Online, Ba Rijista', toolsWord: 'kayan aiki' },
  am: { calc: 'ነጻ ኦንላይን ካልኩሌተሮች', biz: 'ነጻ የቢዝነስ እና ደረሰኝ መሳሪያዎች', freeTag: 'ነጻ ያለ ምዝገባ', toolsWord: 'መሳሪያዎች' },
  bn: { calc: 'বিনামূল্যে অনলাইন ক্যালকুলেটর', biz: 'ফ্রি বিজনেস ও ইনভয়েস টুলস', freeTag: 'ফ্রি, সাইনআপ ছাড়া', toolsWord: 'টুলস' },
  ta: { calc: 'இலவச ஆன்லைன் கால்குலேட்டர்கள்', biz: 'இலவச வணிகம் & பில் கருவிகள்', freeTag: 'இலவசம், பதிவு இல்லை', toolsWord: 'கருவிகள்' },
  te: { calc: 'ఉచిత ఆన్‌లైన్ కాలిక్యులేటర్లు', biz: 'ఉచిత బిజినెస్ & ఇన్‌వాయిస్ టూల్స్', freeTag: 'ఉచితం, సైన్అప్ లేదు', toolsWord: 'టూల్స్' },
  mr: { calc: 'मोफत ऑनलाइन कॅल्क्युलेटर', biz: 'मोफत बिझनेस व इनव्हॉइस साधने', freeTag: 'मोफत, साइनअप शिवाय', toolsWord: 'साधने' },
  pa: { calc: 'ਮੁਫ਼ਤ ਔਨਲਾਈਨ ਕੈਲਕੁਲੇਟਰ', biz: 'ਮੁਫ਼ਤ ਬਿਜ਼ਨਸ ਅਤੇ ਇਨਵੌਇਸ ਟੂਲ', freeTag: 'ਮੁਫ਼ਤ, ਬਿਨਾਂ ਸਾਈਨਅਪ', toolsWord: 'ਟੂਲ' },
  ne: { calc: 'निःशुल्क अनलाइन क्याल्कुलेटर', biz: 'निःशुल्क व्यापार र इनभ्वाइस टुल', freeTag: 'निःशुल्क, साइनअप बिना', toolsWord: 'टुल' },
  si: { calc: 'නොමිලේ ඔන්ලයින් ගණක යන්ත්‍ර', biz: 'නොමිලේ ව්‍යාපාරික හා ඉන්වොයිස් මෙවලම්', freeTag: 'නොමිලේ, ලියාපදිංචිය නැත', toolsWord: 'මෙවලම්' },
  km: { calc: 'ម៉ាស៊ីនគិតលេខអនឡាញឥតគិតថ្លៃ', biz: 'ឧបករណ៍អាជីវកម្ម និងវិក្កយបត្រឥតគិតថ្លៃ', freeTag: 'ឥតគិតថ្លៃ គ្មានការចុះឈ្មោះ', toolsWord: 'ឧបករណ៍' },
  lo: { calc: 'ເຄື່ອງຄິດເລກອອນໄລນ໌ຟຣີ', biz: 'ເຄື່ອງມືທຸລະກິດ ແລະ ໃບແຈ້ງໜີ້ຟຣີ', freeTag: 'ຟຣີ ບໍ່ຕ້ອງລົງທະບຽນ', toolsWord: 'ເຄື່ອງມື' },
  my: { calc: 'အခမဲ့ အွန်လိုင်းဂဏန်းတွက်စက်များ', biz: 'အခမဲ့ စီးပွားရေးနှင့် ပြေစာကိရိယာများ', freeTag: 'အခမဲ့ အကောင့်မလို', toolsWord: 'ကိရိယာ' },
};

function resolveLocalizedStudioSeo(studioClean: string, lang: LangCode) {
  const catId = STUDIO_ALIAS_CATEGORY[studioClean] || 'pdf';
  const catMeta = CATEGORY_BY_ID[catId] || CATEGORY_BY_ID.pdf;
  const tools = getToolsByCategory(catMeta.id);
  const uiPack = getUiStrings(lang);
  const isTier1 = catMeta.id === 'calculator' || catMeta.id === 'business';
  const hasNativeTier1Hub = isTier1 && TIER1_HUB_LOCALES.has(lang);

  if (hasNativeTier1Hub) {
    const hubCopy = getTier1StudioHubCopy(catMeta.id as 'calculator' | 'business', lang);
    return {
      catMeta,
      tools,
      isTier1: true,
      hubCopy,
      title: hubCopy.seoTitle,
      description: hubCopy.metaDescription,
      h1: hubCopy.h1,
      subtitle: hubCopy.subtitle,
    };
  }

  const labelPack = LOCALIZED_HUB_LABELS[lang];
  const baseHeading =
    lang === 'en'
      ? catMeta.title
      : catMeta.id === 'calculator' && labelPack
        ? labelPack.calc
        : catMeta.id === 'business' && labelPack
          ? labelPack.biz
          : catMeta.title;
  const freeSuffix = labelPack?.freeTag || 'Free Online, No Signup';
  const toolsWord = labelPack?.toolsWord || 'Tools';
  const title =
    lang === 'en'
      ? `${catMeta.title} (${tools.length} Free Tools) — No Signup | freetoolsnosignup.com`
      : `${baseHeading} (${tools.length} ${toolsWord}) — ${freeSuffix}`;
  const subtitle = lang === 'en' ? catMeta.subtitle : uiPack.seoHomeDesc;
  const description = lang === 'en' ? catMeta.subtitle : `${baseHeading}: ${uiPack.seoHomeDesc}`;

  return {
    catMeta,
    tools,
    isTier1,
    hubCopy: null,
    title,
    description,
    h1: baseHeading,
    subtitle,
  };
}

function renderStudioSsrBody(studioClean: string, lang: LangCode, canonicalPath: string): string {
  const { tools, isTier1, hubCopy, h1, subtitle } = resolveLocalizedStudioSeo(studioClean, lang);
  const dir = isTier1 && TIER1_HUB_LOCALES.has(lang) ? getHighValueFinanceDirectory(lang) : null;

  const mainHtml = `<main class="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8">
    <section class="bg-[#0A1633] text-white rounded-2xl p-6 sm:p-8">
      <h1 class="font-display font-extrabold text-2xl sm:text-3xl text-white">${escapeHtml(h1)}</h1>
      <p class="mt-2 text-sm text-white/80">${escapeHtml(subtitle)}</p>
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
      <h2 class="font-display font-bold text-lg text-[#0A1633]">${escapeHtml(h1)} (${tools.length})</h2>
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

function renderTrustSsrBody(
  page: 'about' | 'contact' | 'privacy' | 'terms',
  canonicalPath: string,
  heading: string,
  summary: string,
): string {
  const sectionsByPage: Record<'about' | 'contact' | 'privacy' | 'terms', string> = {
    about: `
      <section>
        <h2 class="font-display font-bold text-lg text-[#0A1633]">Platform Mission &amp; Architecture</h2>
        <p class="mt-2 text-sm text-[#0A1633]/80 leading-relaxed">freetoolsnosignup.com provides ${VALID_TOOL_SLUGS.size} free browser-based utilities organized across 10 studios (PDF, Image, Video &amp; GIF, Audio, Writing &amp; SEO, Converter, Calculator, Developer, Business, and Fun) in 40 languages. Core document, image, video, audio, and calculator utilities process files locally inside your browser using HTML5 Canvas, WebAssembly, pdf-lib, Web Audio, and Web Crypto so no account, signup wall, or watermark is required.</p>
      </section>
      <section>
        <h2 class="font-display font-bold text-lg text-[#0A1633]">Editorial Policy &amp; Accuracy Standards</h2>
        <p class="mt-2 text-sm text-[#0A1633]/80 leading-relaxed">Every tool page and guide is reviewed against real browser behavior and standard mathematical formulas. Financial, tax, SEO, and text-analysis outputs are clearly presented as informational estimates rather than certified legal, financial, or medical advice. When browser APIs, regional tax rules, or search best practices change, we update the affected tool instructions and publish the revision date.</p>
      </section>
      <section>
        <h2 class="font-display font-bold text-lg text-[#0A1633]">Ownership, Transparency &amp; Contact</h2>
        <p class="mt-2 text-sm text-[#0A1633]/80 leading-relaxed">freetoolsnosignup.com is independently published by Alok Mohan Sharma and the freetoolsnosignup.com Editorial Team. The platform is kept free through non-intrusive display advertising (Google AdSense) clearly separated from tool controls. Questions, bug reports, or correction requests can be sent to <a class="text-[#1D4ED8] underline" href="mailto:hello@freetoolsnosignup.com">hello@freetoolsnosignup.com</a>.</p>
      </section>`,
    contact: `
      <section>
        <h2 class="font-display font-bold text-lg text-[#0A1633]">How to Reach Our Team</h2>
        <p class="mt-2 text-sm text-[#0A1633]/80 leading-relaxed">Send tool feedback, bug reports, translation corrections, data privacy inquiries, or partnership questions directly to <a class="text-[#1D4ED8] underline" href="mailto:hello@freetoolsnosignup.com">hello@freetoolsnosignup.com</a> or use the interactive contact form on this page once loaded.</p>
      </section>
      <section>
        <h2 class="font-display font-bold text-lg text-[#0A1633]">Helpful Details for Bug Reports</h2>
        <ul class="mt-2 list-disc list-inside space-y-1.5 text-sm text-[#0A1633]/80">
          <li>The tool URL (for example, <code>/tool/merge-pdf</code>) and selected language.</li>
          <li>Your browser name and operating system (for example, Chrome on Android or Safari on macOS).</li>
          <li>A brief summary of what happened and the expected result — never email confidential or sensitive files.</li>
        </ul>
      </section>`,
    privacy: `
      <section>
        <h2 class="font-display font-bold text-lg text-[#0A1633]">Client-Side Processing &amp; Zero File Storage</h2>
        <p class="mt-2 text-sm text-[#0A1633]/80 leading-relaxed">We do not require user accounts, passwords, or email registration to use any utility. Most PDF, image, video, GIF, audio, and calculator tools process data locally inside your browser memory. Temporary file buffers are released when you finish processing or close the browser tab.</p>
      </section>
      <section>
        <h2 class="font-display font-bold text-lg text-[#0A1633]">Cookies, Local Preferences &amp; Advertising Disclosures</h2>
        <p class="mt-2 text-sm text-[#0A1633]/80 leading-relaxed">We store minimal local preferences (such as language selection via <code>FTNS_LOCALE</code> and recent tool shortcuts) on your device. Third-party advertising partners, including Google AdSense (Publisher ID <code>pub-9048615701580913</code>), may use cookies to serve relevant ads based on visits to this and other websites. Users can manage personalized ad preferences at <a class="text-[#1D4ED8] underline" href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google Ads Settings</a> or <a class="text-[#1D4ED8] underline" href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">aboutads.info</a>.</p>
      </section>
      <section>
        <h2 class="font-display font-bold text-lg text-[#0A1633]">Privacy Rights &amp; Contact</h2>
        <p class="mt-2 text-sm text-[#0A1633]/80 leading-relaxed">For GDPR, CCPA/CPRA, or general privacy questions, contact <a class="text-[#1D4ED8] underline" href="mailto:hello@freetoolsnosignup.com">hello@freetoolsnosignup.com</a>.</p>
      </section>`,
    terms: `
      <section>
        <h2 class="font-display font-bold text-lg text-[#0A1633]">Permitted Use &amp; Ownership</h2>
        <p class="mt-2 text-sm text-[#0A1633]/80 leading-relaxed">All ${VALID_TOOL_SLUGS.size} tools across our 10 studios are provided free of charge for personal, educational, and commercial workflows without signup. You retain full ownership and copyright of files and text you process and must hold the legal right to edit or convert any submitted media.</p>
      </section>
      <section>
        <h2 class="font-display font-bold text-lg text-[#0A1633]">Informational Output Disclaimers</h2>
        <p class="mt-2 text-sm text-[#0A1633]/80 leading-relaxed">Financial calculators, tax estimators, ATS resume scores, SEO checks, and AI/plagiarism heuristics are provided &ldquo;as is&rdquo; for informational purposes only and do not constitute certified legal, financial, tax, or academic integrity rulings. Synthetic test generators must not be used for fraud or unauthorized account creation.</p>
      </section>
      <section>
        <h2 class="font-display font-bold text-lg text-[#0A1633]">Fair Usage &amp; Policy Updates</h2>
        <p class="mt-2 text-sm text-[#0A1633]/80 leading-relaxed">Do not run abusive automated scrapers or denial-of-service traffic against our CDN or endpoints. We may revise these Terms periodically. Questions may be directed to <a class="text-[#1D4ED8] underline" href="mailto:hello@freetoolsnosignup.com">hello@freetoolsnosignup.com</a>.</p>
      </section>`,
  };

  const mainHtml = `<main class="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-8">
    <nav aria-label="Breadcrumb" class="text-xs text-[#0A1633]/65 mb-4">
      <a href="/">Home</a> / <span>${escapeHtml(heading)}</span>
    </nav>
    <article class="bg-white rounded-2xl border border-[#0A1633]/12 p-6 sm:p-8 space-y-6">
      <header class="border-b border-[#0A1633]/10 pb-4">
        <h1 class="font-display font-extrabold text-2xl sm:text-3xl text-[#0A1633]">${escapeHtml(heading)}</h1>
        <p class="mt-2 text-sm text-[#0A1633]/80 leading-relaxed">${escapeHtml(summary)}</p>
        <p class="mt-2 text-xs text-[#0A1633]/60">Last updated: December 2026 · Canonical URL: ${SITE_ORIGIN}${escapeHtml(canonicalPath)}</p>
      </header>
      ${sectionsByPage[page]}
      <nav aria-label="Trust and policy pages" class="pt-4 border-t border-[#0A1633]/10 flex flex-wrap gap-4 text-xs font-semibold text-[#1D4ED8]">
        <a href="/about">About Us</a>
        <a href="/contact">Contact Us</a>
        <a href="/privacy">Privacy Policy</a>
        <a href="/terms">Terms of Service</a>
        <a href="/blog">How-To Guides</a>
      </nav>
    </article>
  </main>`;
  return renderSsrShell('en', canonicalPath, mainHtml);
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
    const canonicalFull = `${SITE_ORIGIN}${canonicalPath}`;
    const studioSeo = resolveLocalizedStudioSeo(canonicalStudioBase, activeLang);
    const pageSchemaPayload = [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: studioSeo.h1,
        description: studioSeo.description,
        url: canonicalFull,
        inLanguage: activeLang,
      },
      buildBreadcrumbSchema([
        { name: 'Home', url: `${SITE_ORIGIN}${buildLocalizedPath('/', activeLang)}` },
        { name: studioSeo.h1, url: canonicalFull },
      ]),
    ];
    return {
      status: 200,
      lang: activeLang,
      canonicalPath,
      hreflangBasePath: canonicalStudioBase,
      title: studioSeo.title,
      description: studioSeo.description,
      pageSchemaPayload,
      ssrBodyHtml: renderStudioSsrBody(canonicalStudioBase, activeLang, canonicalPath),
    };
  }

  if (strippedPath === '/blog' || strippedPath === '/blog.html') {
    if (strippedPath === '/blog.html') {
      return { status: 301, location: toCanonical('/blog') };
    }
    const canonicalPath = toCanonical('/blog');
    const canonicalFull = `${SITE_ORIGIN}${canonicalPath}`;
    const pageSchemaPayload = [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: uiPack.navBlog,
        description: uiPack.seoHomeDesc,
        url: canonicalFull,
        inLanguage: activeLang,
      },
      buildBreadcrumbSchema([
        { name: 'Home', url: `${SITE_ORIGIN}${buildLocalizedPath('/', activeLang)}` },
        { name: uiPack.navBlog, url: canonicalFull },
      ]),
    ];
    return {
      status: 200,
      lang: activeLang,
      canonicalPath,
      hreflangBasePath: '/blog',
      title: `${uiPack.navBlog} — freetoolsnosignup.com`,
      description: uiPack.seoHomeDesc,
      pageSchemaPayload,
      ssrBodyHtml: renderBlogIndexSsrBody(
        activeLang,
        canonicalPath,
        uiPack.navBlog,
        uiPack.seoHomeDesc,
      ),
    };
  }

  if (strippedPath === '/about' || strippedPath === '/about.html') {
    if (activeLang !== 'en' || strippedPath.endsWith('.html')) return { status: 301, location: '/about' };
    const desc =
      'Learn about freetoolsnosignup.com — 820+ free, privacy-first browser utilities across 10 studios with editorial standards, zero signup, and transparent monetization.';
    const pageSchemaPayload = [
      {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: 'About freetoolsnosignup.com',
        description: desc,
        url: `${SITE_ORIGIN}/about`,
        inLanguage: 'en',
      },
      buildBreadcrumbSchema([
        { name: 'Home', url: `${SITE_ORIGIN}/` },
        { name: 'About Us', url: `${SITE_ORIGIN}/about` },
      ]),
    ];
    return {
      status: 200,
      lang: 'en',
      canonicalPath: '/about',
      hreflangBasePath: null,
      title: 'About Us | freetoolsnosignup.com',
      description: desc,
      pageSchemaPayload,
      ssrBodyHtml: renderTrustSsrBody('about', '/about', 'About freetoolsnosignup.com', desc),
    };
  }

  if (strippedPath === '/contact' || strippedPath === '/contact.html') {
    if (activeLang !== 'en' || strippedPath.endsWith('.html')) return { status: 301, location: '/contact' };
    const desc =
      'Contact the freetoolsnosignup.com team for feedback, bug reports, translation improvements, or partnership inquiries regarding our 820+ free browser tools.';
    const pageSchemaPayload = [
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: 'Contact freetoolsnosignup.com',
        description: desc,
        url: `${SITE_ORIGIN}/contact`,
        inLanguage: 'en',
      },
      buildBreadcrumbSchema([
        { name: 'Home', url: `${SITE_ORIGIN}/` },
        { name: 'Contact Us', url: `${SITE_ORIGIN}/contact` },
      ]),
    ];
    return {
      status: 200,
      lang: 'en',
      canonicalPath: '/contact',
      hreflangBasePath: null,
      title: 'Contact Us | freetoolsnosignup.com',
      description: desc,
      pageSchemaPayload,
      ssrBodyHtml: renderTrustSsrBody('contact', '/contact', 'Contact freetoolsnosignup.com', desc),
    };
  }

  if (strippedPath === '/privacy' || strippedPath === '/privacy.html' || strippedPath === '/privacy-policy') {
    if (activeLang !== 'en' || strippedPath !== '/privacy') return { status: 301, location: '/privacy' };
    const desc =
      'Privacy Policy for freetoolsnosignup.com. Most PDF, image, video, and calculator tools process files locally in your browser with zero uploads or accounts.';
    const pageSchemaPayload = [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Privacy Policy — freetoolsnosignup.com',
        description: desc,
        url: `${SITE_ORIGIN}/privacy`,
        inLanguage: 'en',
      },
      buildBreadcrumbSchema([
        { name: 'Home', url: `${SITE_ORIGIN}/` },
        { name: 'Privacy Policy', url: `${SITE_ORIGIN}/privacy` },
      ]),
    ];
    return {
      status: 200,
      lang: 'en',
      canonicalPath: '/privacy',
      hreflangBasePath: null,
      title: 'Privacy Policy | freetoolsnosignup.com',
      description: desc,
      pageSchemaPayload,
      ssrBodyHtml: renderTrustSsrBody('privacy', '/privacy', 'Privacy Policy', desc),
    };
  }

  if (strippedPath === '/terms' || strippedPath === '/terms.html' || strippedPath === '/terms-of-service') {
    if (activeLang !== 'en' || strippedPath !== '/terms') return { status: 301, location: '/terms' };
    const desc =
      'Terms of Service for freetoolsnosignup.com covering fair use of our 820+ free online browser utilities, client-side processing, and disclaimers.';
    const pageSchemaPayload = [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Terms of Service — freetoolsnosignup.com',
        description: desc,
        url: `${SITE_ORIGIN}/terms`,
        inLanguage: 'en',
      },
      buildBreadcrumbSchema([
        { name: 'Home', url: `${SITE_ORIGIN}/` },
        { name: 'Terms of Service', url: `${SITE_ORIGIN}/terms` },
      ]),
    ];
    return {
      status: 200,
      lang: 'en',
      canonicalPath: '/terms',
      hreflangBasePath: null,
      title: 'Terms of Service | freetoolsnosignup.com',
      description: desc,
      pageSchemaPayload,
      ssrBodyHtml: renderTrustSsrBody('terms', '/terms', 'Terms of Service', desc),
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
              author: {
                '@type': 'Organization',
                name: 'freetoolsnosignup.com Editorial Team',
                url: `${SITE_ORIGIN}/about`,
              },
              publisher: {
                '@type': 'Organization',
                name: 'freetoolsnosignup.com',
                url: `${SITE_ORIGIN}/`,
                logo: {
                  '@type': 'ImageObject',
                  url: `${SITE_ORIGIN}/og-image.png`,
                  width: 1200,
                  height: 630,
                },
              },
            },
            buildBreadcrumbSchema([
              { name: 'Home', url: `${SITE_ORIGIN}${buildLocalizedPath('/', activeLang)}` },
              { name: uiPack.navBlog, url: `${SITE_ORIGIN}${buildLocalizedPath('/blog', activeLang)}` },
              { name: activeLang === 'en' ? article.title : meta.h1, url: canonicalFull },
            ]),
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
    const studioCat =
      CATEGORY_BY_ID[
        toolObj.studio === 'gif'
          ? 'video'
          : toolObj.studio === 'notion'
            ? 'business'
            : (toolObj.studio as CategoryId)
      ] || CATEGORY_BY_ID.pdf;
    const toolSchemaPayload = [
      buildBreadcrumbSchema([
        { name: 'Home', url: `${SITE_ORIGIN}${buildLocalizedPath('/', activeLang)}` },
        { name: studioCat.title, url: `${SITE_ORIGIN}${buildLocalizedPath(studioCat.path, activeLang)}` },
        { name: localToolName, url: canonicalFull },
      ]),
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
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'freetoolsnosignup.com',
    url: `${SITE_ORIGIN}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_ORIGIN}/og-image.png`,
      width: 1200,
      height: 630,
    },
    email: 'hello@freetoolsnosignup.com',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: 'hello@freetoolsnosignup.com',
      url: `${SITE_ORIGIN}/contact`,
    },
  };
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
    name: evaluated.title || 'freetoolsnosignup.com — 820+ Free Online Tools',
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
      `<script id="ftns-jsonld" type="application/ld+json">${safeJsonStringify([organizationSchema, websiteSchema])}</script>\n    <script id="ftns-tool-schema" type="application/ld+json">${safeJsonStringify(evaluated.toolSchemaPayload)}</script>`,
    );
  } else if (evaluated.articleSchemaPayload) {
    html = html.replace(
      /<script id="ftns-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script id="ftns-jsonld" type="application/ld+json">${safeJsonStringify([organizationSchema, websiteSchema])}</script>\n    <script id="ftns-article-schema" type="application/ld+json">${safeJsonStringify(evaluated.articleSchemaPayload)}</script>`,
    );
  } else if (evaluated.pageSchemaPayload) {
    html = html.replace(
      /<script id="ftns-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script id="ftns-jsonld" type="application/ld+json">${safeJsonStringify([organizationSchema, websiteSchema, ...evaluated.pageSchemaPayload])}</script>`,
    );
  } else {
    html = html.replace(
      /<script id="ftns-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script id="ftns-jsonld" type="application/ld+json">${safeJsonStringify([organizationSchema, websiteSchema, defaultAppSchema])}</script>`,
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
