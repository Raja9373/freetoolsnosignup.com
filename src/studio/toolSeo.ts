import type { LangCode } from './i18n';
import type { StudioTool } from './toolsCatalog';
import { getTranslatedToolName } from './toolNames';
import { getToolKeywords } from './toolSeoMeta';
import { getLocalizedPaaFaqs } from './highCtrSeo';
import { getNativeHighRpmToolOverride } from './regionalHubs';
import { getTier1ToolSeoOverride, TIER1_FINANCE_TOOL_SLUGS, type EditorialGuideSection } from './tier1FinanceSeo';
import type { Tier1ComparisonTable, Tier1WorkedExample } from './tier1DeepGuides';
import { getNativeHowTo3Steps, getNativeSeoLocalePack } from './nativeSeoLocales';
import { getGscPriorityToolSeo } from './gscPrioritySeo2026';

export { getToolSeoMeta, getToolKeywords, TOOL_KEYWORDS_MAP } from './toolSeoMeta';
export { getTranslatedToolName } from './toolNames';

export interface HowToStepItem {
  stepNumber: number;
  stepLabel?: string;
  title: string;
  description: string;
  kind: 'upload' | 'configure' | 'process' | 'download';
}

export interface ToolFaqItem {
  question: string;
  answer: string;
}

export interface ToolSeoContentBundle {
  introParagraph: string;
  editorialGuide?: {
    title: string;
    sections: EditorialGuideSection[];
  };
  isTier1Flagship?: boolean;
  isGscPriority?: boolean;
  quickAnswer?: string;
  gscGuideHeading?: string;
  faqCount?: number;
  examplesHeading?: string;
  workedExamples?: Tier1WorkedExample[];
  comparisonTable?: Tier1ComparisonTable;
  guideToggleTitle: string;
  howToHeading: string;
  featuresHeading: string;
  privacyHeading: string;
  privacyBody: string;
  faqHeading: string;
  relatedHeading: string;
  features: string[];
  whyUseReasons: string[];
  howToSteps: HowToStepItem[];
  faqs: ToolFaqItem[];
}

export interface HowToLocaleStrings {
  stepWord: string;
  s1FileTitle: string;
  s1FileDesc: string;
  s1TextTitle: string;
  s1TextDesc: string;
  s2Title: string;
  s2Desc: string;
  s3Title: string;
  s3Desc: string;
  s4Title: string;
  s4Desc: string;
}

const HOW_TO_EN: HowToLocaleStrings = {
  stepWord: 'Step',
  s1FileTitle: 'Upload your file',
  s1FileDesc: 'Drop your file into {tool} or tap Choose File.',
  s1TextTitle: 'Enter your text or details',
  s1TextDesc: 'Paste your text, link, or inputs inside {tool}.',
  s2Title: 'Choose settings / Click Process',
  s2Desc: 'Adjust options if needed and click Process Now.',
  s3Title: 'Wait 2 seconds',
  s3Desc: 'Processed safely inside your browser in moments.',
  s4Title: 'Download result',
  s4Desc: 'Save or copy your clean file without watermark.',
};

const HOW_TO_CACHE: Partial<Record<LangCode, HowToLocaleStrings>> = {
  en: HOW_TO_EN,
};

const HOW_TO_LOADERS: Record<Exclude<LangCode, 'en'>, () => Promise<{ default: HowToLocaleStrings }>> = {
  hi: () => import('./how-to-locales/hi'),
  es: () => import('./how-to-locales/es'),
  pt: () => import('./how-to-locales/pt'),
  fr: () => import('./how-to-locales/fr'),
  de: () => import('./how-to-locales/de'),
  ar: () => import('./how-to-locales/ar'),
  id: () => import('./how-to-locales/id'),
  ja: () => import('./how-to-locales/ja'),
  ru: () => import('./how-to-locales/ru'),
  bn: () => import('./how-to-locales/bn'),
  ta: () => import('./how-to-locales/ta'),
  te: () => import('./how-to-locales/te'),
  mr: () => import('./how-to-locales/mr'),
  ur: () => import('./how-to-locales/ur'),
  pa: () => import('./how-to-locales/pa'),
  vi: () => import('./how-to-locales/vi'),
  th: () => import('./how-to-locales/th'),
  ko: () => import('./how-to-locales/ko'),
  tr: () => import('./how-to-locales/tr'),
  it: () => import('./how-to-locales/it'),
  nl: () => import('./how-to-locales/nl'),
  pl: () => import('./how-to-locales/pl'),
  uk: () => import('./how-to-locales/uk'),
  ro: () => import('./how-to-locales/ro'),
  cs: () => import('./how-to-locales/cs'),
  hu: () => import('./how-to-locales/hu'),
  el: () => import('./how-to-locales/el'),
  he: () => import('./how-to-locales/he'),
  fa: () => import('./how-to-locales/fa'),
  sw: () => import('./how-to-locales/sw'),
  ha: () => import('./how-to-locales/ha'),
  am: () => import('./how-to-locales/am'),
  ne: () => import('./how-to-locales/ne'),
  si: () => import('./how-to-locales/si'),
  km: () => import('./how-to-locales/km'),
  lo: () => import('./how-to-locales/lo'),
  my: () => import('./how-to-locales/my'),
  ms: () => import('./how-to-locales/ms'),
  tl: () => import('./how-to-locales/tl'),
};

export async function loadHowToLocale(lang: LangCode): Promise<HowToLocaleStrings> {
  if (lang === 'en') return HOW_TO_EN;
  if (HOW_TO_CACHE[lang]) return HOW_TO_CACHE[lang] as HowToLocaleStrings;
  const loader = HOW_TO_LOADERS[lang];
  if (!loader) return HOW_TO_EN;
  try {
    const mod = await loader();
    const loaded = mod.default || HOW_TO_EN;
    HOW_TO_CACHE[lang] = loaded;
    return loaded;
  } catch {
    return HOW_TO_EN;
  }
}

export function getToolSeoContent(tool: StudioTool, lang: LangCode): ToolSeoContentBundle {
  const name = getTranslatedToolName(tool, lang);
  const [kw1, kw2, kw3, kw4, kw5] = getToolKeywords(tool, lang);
  const tier1Override = getTier1ToolSeoOverride(tool.slug, lang);
  const nativeOverride = getNativeHighRpmToolOverride(tool.slug, lang);
  const pack = getNativeSeoLocalePack(lang);
  const isTextOrForm = tool.inputMode === 'text' || tool.inputMode === 'form';

  const introParagraph =
    tier1Override?.editorialIntro ||
    nativeOverride?.editorialIntro ||
    (lang === 'en'
      ? `Need a fast, dependable ${kw1} experience right in your browser? Our ${name} utility makes it effortless to ${kw2} without downloading heavy desktop software or creating an account. Designed for speed, clarity, and privacy, this ${kw3} processes everything locally on your device so confidential files never leave your screen. Whether you want to ${kw4} on desktop or mobile, you get instant, accurate results with ${kw5}—clean output, zero daily quotas, and zero watermarks.`
      : `${pack.descTemplate.replace(/\{name\}/g, name)} ${pack.privacyBody}`);

  const editorialGuide = tier1Override
    ? { title: tier1Override.guideTitle, sections: tier1Override.guideSections }
    : undefined;

  const howToSteps = getNativeHowTo3Steps(name, lang, !isTextOrForm);
  const features = pack.features4;
  const whyUseReasons = [pack.privacyBody];

  let faqs: ToolFaqItem[];
  let faqCount: number | undefined;
  const localizedPaa = getLocalizedPaaFaqs(tool.slug, name, lang, !isTextOrForm);
  const gscPriority = getGscPriorityToolSeo(tool.slug, lang, name, !isTextOrForm);

  if (tier1Override?.faqs?.length && tier1Override.faqs.length >= 4) {
    faqs = tier1Override.faqs.slice(0, 5);
    faqCount = 5;
  } else if (gscPriority) {
    faqs = gscPriority.faqs.slice(0, 3);
    faqCount = 3;
  } else if (nativeOverride?.faqs?.length && nativeOverride.faqs.length >= 4) {
    faqs = nativeOverride.faqs.slice(0, 4);
    faqCount = 4;
  } else if (localizedPaa && localizedPaa.length >= 4) {
    faqs = localizedPaa.slice(0, 4);
    faqCount = 4;
  } else if (lang !== 'en') {
    faqs = pack.faqs4(name, !isTextOrForm);
    faqCount = 4;
  } else if (tool.slug === 'compress-pdf') {
    faqs = [
      {
        question: 'How to compress PDF to 100KB?',
        answer: 'Upload your PDF file into Compress PDF above and click Process Now. Our clean object-stream optimizer strips redundant metadata and compresses embedded streams locally. For image-heavy scans needing strictly under 100KB, pair compression with Split PDF by Size or Remove Images from PDF.',
      },
      {
        question: 'How to compress PDF without losing quality?',
        answer: 'Text vectors, selectable fonts, and layout margins remain razor-sharp because object-stream optimization removes unused binary bloat rather than pixelating crisp typography.',
      },
      {
        question: 'Is it safe to compress PDF online?',
        answer: 'Yes. Everything runs inside your own browser memory via JavaScript/PDF-lib, so sensitive contracts, bank statements, or ID scans are never uploaded to third-party servers.',
      },
      {
        question: 'Can I compress PDF on mobile phone?',
        answer: 'Yes. Open freetoolsnosignup.com on Chrome, Safari, or any Android/iOS browser, tap Choose File to select a document from Files or Drive, and download the compressed PDF directly.',
      },
    ];
    faqCount = 4;
  } else if (tool.slug === 'merge-pdf') {
    faqs = [
      { question: 'How do I merge multiple PDF files into one?', answer: 'Select two or more PDF files in the upload box above, check the file list order, and click Process Now to download a single combined PDF.' },
      { question: 'Is there a limit on how many PDFs I can combine?', answer: 'There are no daily limits or paywalls. Because merging happens locally in your device memory, you can combine dozens of pages freely.' },
      { question: 'Does merging PDF files reduce page quality?', answer: 'No. Original page dimensions, embedded fonts, hyperlinks, and crisp vector graphics stay identical in the merged PDF.' },
      { question: 'Can I merge PDFs on iPhone or Android without an app?', answer: 'Yes. The browser-based PDF merger works directly on mobile Safari and Chrome with no app installation required.' },
    ];
    faqCount = 4;
  } else {
    faqs = pack.faqs4(name, !isTextOrForm);
    faqCount = 4;
  }

  return {
    introParagraph: gscPriority?.quickAnswer || introParagraph,
    editorialGuide,
    isTier1Flagship: TIER1_FINANCE_TOOL_SLUGS.has(tool.slug),
    isGscPriority: Boolean(gscPriority),
    quickAnswer: gscPriority?.quickAnswer,
    gscGuideHeading: gscPriority?.guideHeading,
    faqCount,
    examplesHeading: tier1Override?.examplesHeading,
    workedExamples: tier1Override?.workedExamples,
    comparisonTable: tier1Override?.comparisonTable,
    guideToggleTitle: pack.guideToggleTitle,
    howToHeading: pack.howToHeading.replace(/\{tool\}/g, name),
    featuresHeading: pack.featuresHeading.replace(/\{tool\}/g, name),
    privacyHeading: pack.privacyHeading,
    privacyBody: pack.privacyBody,
    faqHeading: gscPriority?.guideHeading || pack.faqHeading.replace(/\{tool\}/g, name),
    relatedHeading: pack.relatedHeading,
    features,
    whyUseReasons,
    howToSteps,
    faqs,
  };
}

