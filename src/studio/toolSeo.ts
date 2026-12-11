import type { LangCode } from './i18n';
import type { StudioTool } from './toolsCatalog';
import { getTranslatedToolName } from './toolNames';
import { getToolKeywords } from './toolSeoMeta';
import { getLocalizedPaaFaqs } from './highCtrSeo';
import { getNativeHighRpmToolOverride } from './regionalHubs';
import { getTier1ToolSeoOverride, type EditorialGuideSection } from './tier1FinanceSeo';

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

  const introParagraph =
    tier1Override?.editorialIntro ||
    nativeOverride?.editorialIntro ||
    (lang === 'hi'
      ? `${name} (${kw1}) एक तेज़ और सुरक्षित ऑनलाइन टूल है जो सीधे आपके ब्राउज़र में काम करता है। अगर आप ${kw2} या ${kw3} बिना किसी सॉफ्टवेयर इंस्टॉल किए करना चाहते हैं, तो यह टूल आपकी फ़ाइलों को सेकंडों में प्रोसेस करता है। यहाँ ${kw4} और ${kw5} की पूरी सुविधा मिलती है—न कोई ईमेल लॉगिन, न ही कोई वॉटरमार्क। चाहे आप मोबाइल पर काम कर रहे हों या डेस्कटॉप पर, आपका डेटा हमेशा आपके डिवाइस पर ही सुरक्षित रहता है।`
      : `Need a fast, dependable ${kw1} experience right in your browser? Our ${name} utility makes it effortless to ${kw2} without downloading heavy desktop software or creating an account. Designed for speed, clarity, and privacy, this ${kw3} processes everything locally on your device so confidential files never leave your screen. Whether you want to ${kw4} on desktop or mobile, you get instant, accurate results with ${kw5}—clean output, zero daily quotas, and zero watermarks.`);

  const editorialGuide = tier1Override
    ? { title: tier1Override.guideTitle, sections: tier1Override.guideSections }
    : undefined;

  const isTextOrForm = tool.inputMode === 'text' || tool.inputMode === 'form';
  const stepPack = HOW_TO_CACHE[lang] || HOW_TO_EN;

  const howToSteps: HowToStepItem[] = [
    {
      stepNumber: 1,
      stepLabel: `${stepPack.stepWord} 1`,
      kind: 'upload',
      title: isTextOrForm ? stepPack.s1TextTitle : stepPack.s1FileTitle,
      description: (isTextOrForm ? stepPack.s1TextDesc : stepPack.s1FileDesc).replace('{tool}', name),
    },
    {
      stepNumber: 2,
      stepLabel: `${stepPack.stepWord} 2`,
      kind: 'configure',
      title: stepPack.s2Title,
      description: stepPack.s2Desc,
    },
    {
      stepNumber: 3,
      stepLabel: `${stepPack.stepWord} 3`,
      kind: 'process',
      title: stepPack.s3Title,
      description: stepPack.s3Desc,
    },
    {
      stepNumber: 4,
      stepLabel: `${stepPack.stepWord} 4`,
      kind: 'download',
      title: stepPack.s4Title,
      description: stepPack.s4Desc,
    },
  ];

  const studioFeatures: Record<string, string[]> = {
    pdf: [
      `Fast local PDF engine with clean document structure preservation`,
      `Works across desktop, Android, iPhone, and tablet browsers`,
      `Zero file size paywalls, zero watermarks, and zero account prompts`,
      `Instant preview summary and clean download output`,
      `100% private browser-only handling — files stay on your device`,
    ],
    writing: [
      `Instant browser-based analysis and structured content generation`,
      `Natural keyword balance, readability scores, and copy-ready formatting`,
      `Works smoothly for English and international scripts across 40 languages`,
      `One-click Copy Output and TXT/HTML export options`,
      `No word-count paywalls or mandatory email registration`,
    ],
    gif: [
      `Client-side Canvas and WebAssembly media processing with zero server lag`,
      `Clean frame rendering with sharp color accuracy and custom dimensions`,
      `Built-in interactive previews (Before/After slider, backdrop picker, video player)`,
      `Zero watermarks on any exported GIF, PNG, JPG, MP3, or MP4/WebM clip`,
      `Instant restart for batch creative workflows`,
    ],
    notion: [
      `Exports ready-to-paste Notion Markdown, HTML, CSV, or printable layouts`,
      `Minimalist black-and-white clean typography aligned with Notion workspaces`,
      `Instant live block preview before downloading or printing`,
      `Customizable headings, checklists, schedules, and photo print grids`,
      `Zero Notion login or API authorization required`,
    ],
  };

  const whyUseReasons = [
    `100% Privacy-First: Files and text stay in your own browser tab and clear immediately when you reset or leave.`,
    `Truly No Signup & No Limits: Start using ${name} right away without email verification or credit card trials.`,
    `Zero Watermarks: Every exported document, image, GIF, or template is clean and ready for professional sharing.`,
    `Fast Mobile-First Speed: Lightweight assets ensure smooth performance even on cellular networks worldwide.`,
  ];

  let faqs: ToolFaqItem[];
  const localizedPaa = getLocalizedPaaFaqs(tool.slug, name, lang, !isTextOrForm);

  if (tier1Override?.faqs?.length) {
    faqs = tier1Override.faqs;
  } else if (nativeOverride?.faqs?.length) {
    faqs = nativeOverride.faqs;
  } else if (localizedPaa && localizedPaa.length >= 4) {
    faqs = localizedPaa;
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
        question: 'How to compress PDF for email attachment?',
        answer: 'Most email providers cap attachments at 10MB–25MB. Drop your oversized PDF above, run compression, and download the lighter file immediately for fast Gmail, Outlook, or portal submission.',
      },
      {
        question: 'Can I compress PDF on mobile phone?',
        answer: 'Yes. Open freetoolsnosignup.com on Chrome, Safari, or any Android/iOS browser, tap Choose File to select a document from Files or Drive, and download the compressed PDF directly.',
      },
      {
        question: 'Does PDF compression reduce text quality?',
        answer: 'No. Standard structural PDF compression optimizes internal cross-reference tables and stream objects while keeping digital text searchable, selectable, and print-sharp.',
      },
    ];
  } else if (tool.slug === 'merge-pdf') {
    faqs = [
      { question: 'How do I merge multiple PDF files into one?', answer: 'Select two or more PDF files in the upload box above, check the file list order, and click Process Now to download a single combined PDF.' },
      { question: 'Is there a limit on how many PDFs I can combine?', answer: 'There are no daily limits or paywalls. Because merging happens locally in your device memory, you can combine dozens of pages freely.' },
      { question: 'Does merging PDF files reduce page quality?', answer: 'No. Original page dimensions, embedded fonts, hyperlinks, and crisp vector graphics stay identical in the merged PDF.' },
      { question: 'Can I merge PDFs on iPhone or Android without an app?', answer: 'Yes. The browser-based PDF merger works directly on mobile Safari and Chrome with no app installation required.' },
      { question: 'Are merged documents stored on your server?', answer: 'Never. Merging executes client-side right in your browser tab so private invoices and academic records stay strictly on your device.' },
      { question: 'Can I also combine JPG images with PDF files?', answer: 'Yes. Use our dedicated Merge PDF + Images tool in PDF Studio whenever you need photos and PDFs inside one combined document.' },
    ];
  } else if (tool.studio === 'pdf') {
    faqs = [
      { question: `Is ${name} free without signup or email?`, answer: `Yes. You can use ${name} 100% free with zero account registration, zero subscription prompts, and zero watermarks.` },
      { question: `Is it safe to process confidential PDFs with ${name}?`, answer: `Yes. All PDF operations run locally inside your browser using modern client-side processing so private documents stay on your device.` },
      { question: `Does ${name} work on mobile phones and tablets?`, answer: `Yes. Both Android and iOS browsers are fully supported, allowing instant uploads from your phone storage.` },
      { question: `Will ${name} preserve original fonts and formatting?`, answer: `Whenever structurally possible, embedded fonts, crisp text layers, and original page aspect ratios are carefully retained.` },
      { question: `Are there any file count or daily limits?`, answer: `No. You can repeat tasks as many times as needed with zero daily caps.` },
      { question: `Can I combine ${name} with other PDF Studio tools?`, answer: `Yes. After downloading your result, you can chain directly into Compress PDF, Merge PDF, Sign PDF, or Protect PDF below.` },
    ];
  } else if (tool.studio === 'writing') {
    faqs = [
      { question: `How accurate is ${name} for students and SEO writers?`, answer: `${name} runs structured linguistic, lexical, and on-page SEO checks directly in your browser so you get immediate, actionable metrics and clean copy.` },
      { question: `Does ${name} store or index my essays or articles?`, answer: `No. Your text is processed locally inside your browser session and is never saved, published, or added to any shared database.` },
      { question: `Is there a word limit or signup required?`, answer: `No signup is required, and you can paste full articles, blog drafts, or marketing pages freely.` },
      { question: `Does ${name} work for languages other than English?`, answer: `Yes. Multilingual Unicode character sets across all 40 supported global languages work smoothly.` },
      { question: `Can I copy or download the output in one click?`, answer: `Yes. Use the Copy Output button or Download button right below the result box.` },
      { question: `Can I pair ${name} with Grammar Checker or Word Counter?`, answer: `Yes. Check the Related Tools section below to run follow-up readability, plagiarism, or meta-tag checks in seconds.` },
    ];
  } else if (tool.studio === 'gif') {
    faqs = [
      { question: `Does ${name} add any watermark to exported GIFs or videos?`, answer: `Never. Every GIF, PNG, WebP, audio track, and video export is 100% watermark-free.` },
      { question: `Do I need to upload large videos to a remote server?`, answer: `No. Processing occurs directly on your device using HTML5 Canvas and WebAssembly codecs for fast turnaround and total privacy.` },
      { question: `Can I adjust FPS, resolution, or quality before exporting?`, answer: `Yes. Use the custom width, height, FPS, speed, or sensitivity controls above before clicking Process Now.` },
      { question: `Does ${name} work on iPhone, Android, Mac, and Windows?`, answer: `Yes. Any modern browser handles GIF, JPG, PNG, WebP, and MP4/WebM clips smoothly.` },
      { question: `How do I shrink an oversized GIF for WhatsApp or Discord?`, answer: `After creating or trimming your animation, run GIF Compress or lower the FPS slightly to fit strict chat upload limits.` },
      { question: `Are there any signup walls before downloading?`, answer: `No. Your finished file downloads immediately with one tap.` },
    ];
  } else {
    faqs = [
      { question: `Do I need a paid Notion account to use ${name}?`, answer: `No. Generate, customize, preview, and copy clean Markdown templates or print-ready layouts without logging into Notion.` },
      { question: `How do I import the generated template into Notion?`, answer: `Click Copy Output or download the Markdown (.md) file, then paste directly into any Notion page—headings, checklists, callouts, and tables format automatically.` },
      { question: `Can I print or save the planner as PDF?`, answer: `Yes. Click Print / Save PDF to export an A4 or Letter clean printable sheet right from your browser.` },
      { question: `Is my personal schedule, budget, or resume data stored anywhere?`, answer: `No. All details you enter stay privately inside your browser memory and vanish once you close or reset the tab.` },
      { question: `Are custom dimensions supported in Passport Photo & Cover tools?`, answer: `Yes. Standard international print sizes (35x45mm, 2x2 inch, 51x51mm) and Notion cover aspect ratios are built in.` },
      { question: `Can I generate unlimited templates or planners free?`, answer: `Yes. Customize and export as many versions as you need for study, content creation, or work.` },
    ];
  }

  return {
    introParagraph,
    editorialGuide,
    features: studioFeatures[tool.studio] || studioFeatures.pdf,
    whyUseReasons,
    howToSteps,
    faqs,
  };
}
