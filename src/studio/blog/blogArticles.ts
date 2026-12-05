import { BLOG_ARTICLES, type BlogArticleMeta, type BlogCategory } from './blogIndex';
import type { ArticleSeed } from './seeds/types';

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogStepItem {
  stepNumber: number;
  heading: string;
  paragraphs: string[];
}

export interface BlogArticleSection {
  heading: string;
  paragraphs: string[];
  subsections?: { heading: string; paragraphs: string[] }[];
}

export interface BlogArticleContent {
  meta: BlogArticleMeta;
  introParagraphs: string[];
  whySection: BlogArticleSection;
  stepsTitle: string;
  steps: BlogStepItem[];
  tipsSection: BlogArticleSection;
  mistakesSection: BlogArticleSection;
  faqs: BlogFaqItem[];
  conclusionParagraph: string;
}

// Lazy per-file loaders for automated articles (keeps main & blog bundles ultra-light)
const GENERATED_ARTICLE_LOADERS = import.meta.glob('./generated/*.json') as Record<
  string,
  () => Promise<{ default?: BlogArticleContent } | BlogArticleContent>
>;

const SEED_CACHE: Partial<Record<BlogCategory, Record<string, ArticleSeed>>> = {};
const ARTICLE_CACHE: Record<string, BlogArticleContent> = {};

async function loadCategorySeeds(category: BlogCategory): Promise<Record<string, ArticleSeed>> {
  if (SEED_CACHE[category]) return SEED_CACHE[category] as Record<string, ArticleSeed>;

  let loaded: Record<string, ArticleSeed> = {};
  if (category === 'pdf') {
    loaded = (await import('./seeds/pdfSeeds')).default;
  } else if (category === 'writing') {
    loaded = (await import('./seeds/writingSeeds')).default;
  } else {
    loaded = (await import('./seeds/gifSeeds')).default;
  }
  SEED_CACHE[category] = loaded;
  return loaded;
}

function hydrateSeedArticle(meta: BlogArticleMeta, seed: ArticleSeed): BlogArticleContent {
  const catLabel =
    meta.category === 'pdf'
      ? 'PDF Studio'
      : meta.category === 'writing'
      ? 'Writing & SEO Studio'
      : meta.category === 'notion'
      ? 'Notion Studio'
      : 'GIF & Video Studio';

  const categoryDetailByType: Record<
    BlogArticleMeta['category'],
    {
      privacyParagraph: string;
      mobileHeading: string;
      mobileParagraph: string;
      workflowParagraph: string;
    }
  > = {
    pdf: {
      privacyParagraph: `Unlike legacy cloud converters that hold your PDFs on remote storage servers for hours, ${meta.mainToolName} runs directly inside your local browser tab. Financial statements, identity documents, academic transcripts, and signed agreements stay inside your own device memory and are cleared immediately when you finish or close the tab.`,
      mobileHeading: 'Works Seamlessly on Phones, Tablets, and Laptops',
      mobileParagraph: `You do not need heavy desktop suites or paid mobile apps just to handle quick document tasks while traveling or working from a smartphone. Open ${meta.mainToolName} inside Chrome, Safari, Firefox, or Edge on Android, iPhone, Windows, or Mac, upload straight from your device storage or Downloads folder, and save clean watermark-free results in seconds.`,
      workflowParagraph: `Many PDF jobs involve two quick actions back to back—for example compressing an oversized file after merging pages, deleting blank cover sheets before signing, or converting photos before adding password protection. Pairing ${meta.mainToolName} with related utilities inside ${catLabel} saves time because every tool opens instantly in the exact same clean workspace.`,
    },
    writing: {
      privacyParagraph: `Protecting unpublished articles, essays, business outreach, and technical audits matters just as much as writing quality. With ${meta.mainToolName}, all text checks, word calculations, paraphrasing passes, and HTML generator logic execute directly inside your browser without storing drafts in public AI training logs or creating user accounts.`,
      mobileHeading: 'Built for Writers, Students, Marketers, and Creators Worldwide',
      mobileParagraph: `Whether you are polishing a university essay at a library computer, drafting client emails on a commute, or tuning metadata for an upcoming blog post before launch, ${meta.mainToolName} loads fast even on modest mobile data connections. Clean typography and instant copy buttons make editing painless across desktops and smartphones alike.`,
      workflowParagraph: `Strong content workflows combine clear structure, natural phrasing, verified originality, and clean technical tags. After finishing your main check in ${meta.mainToolName}, switching directly to complementary utilities inside ${catLabel} lets you tighten readability, verify keyword balance, or preview Google search snippet width in under a minute.`,
    },
    gif: {
      privacyParagraph: `Personal videos, family moments, team demos, and unreleased product teasers deserve full privacy. Instead of queuing clips on distant conversion farms, ${meta.mainToolName} processes video frames, canvases, and audio streams right inside your browser so your original files stay safely on your device.`,
      mobileHeading: 'Fast Browser Rendering Without Heavy Desktop Software',
      mobileParagraph: `Installing multi-gigabyte video editors simply to trim five seconds, crop a square reaction meme, or convert a clip into a shareable GIF wastes storage space and patience. ${meta.mainToolName} works cleanly across modern desktop and smartphone browsers with crisp live previews and zero watermark stamps.`,
      workflowParagraph: `Creating smooth, fast-loading visual clips often works best as a quick two-step habit—trimming exact timestamps or cropping margins first, then optimizing frame rate or dimensions so files share effortlessly on WhatsApp, Discord, Instagram, and blogs without lagging or losing sharp edges on mobile screens.`,
    },
    notion: {
      privacyParagraph: `Your personal weekly planners, income budgets, study timetables, resume history, and ID photos stay strictly private inside your own device memory. ${meta.mainToolName} builds clean templates and print sheets locally without requiring any Notion login or cloud storage sync.`,
      mobileHeading: 'Clean Minimalist Templates Ready for Print or Notion',
      mobileParagraph: `Whether you are printing an hourly planner or copying clean Markdown blocks directly into Notion, ${meta.mainToolName} adapts cleanly to phones, tablets, and laptops worldwide.`,
      workflowParagraph: `Many creators pair ${meta.mainToolName} with matching 1500x600 banner covers or printable checklists from ${catLabel} to set up an organized workspace in under five minutes.`,
    },
  };

  const catDetails = categoryDetailByType[meta.category];

  const baseParagraphWords = [
    ...seed.intro,
    ...seed.problemContext,
    seed.browserAdvantage,
    ...seed.useCases.flatMap((u) => [u.title, u.detail]),
    ...seed.step1.detail,
    ...seed.step2.detail,
    ...seed.step3.detail,
    ...seed.bestPractices,
    ...seed.proTuning,
    ...seed.commonMistakes,
    seed.conclusion,
    ...seed.faqs.flatMap((f) => [f.question, f.answer]),
  ]
    .join(' ')
    .trim()
    .split(/\s+/).length;

  const extraSubsections =
    baseParagraphWords < 720
      ? [
          {
            heading: catDetails.mobileHeading,
            paragraphs: [catDetails.mobileParagraph, catDetails.privacyParagraph],
          },
        ]
      : [];

  return {
    meta,
    introParagraphs: [
      ...seed.intro,
      `Every step in this guide uses ${meta.mainToolName} inside ${catLabel} on freetoolsnosignup.com. Everything runs cleanly right in your browser window with zero registration, zero watermarks, and automatic privacy—your files are deleted after processing.`,
    ],
    whySection: {
      heading: `Why Choose Browser-Based ${meta.mainToolName}?`,
      paragraphs: [
        ...seed.problemContext,
        seed.browserAdvantage,
        ...(baseParagraphWords < 760 ? [catDetails.privacyParagraph] : []),
      ],
      subsections: [
        ...seed.useCases.map((uc) => ({
          heading: uc.title,
          paragraphs: [
            uc.detail,
            `Because there are no account paywalls or daily limits blocking your flow, individuals, students, small business owners, and global remote teams can finish tasks smoothly across Windows, macOS, Linux, iOS, and Android browsers alike.`,
          ],
        })),
        ...extraSubsections,
      ],
    },
    stepsTitle: `Step-by-Step Guide: ${meta.title}`,
    steps: [
      {
        stepNumber: 1,
        heading: seed.step1.title,
        paragraphs: seed.step1.detail,
      },
      {
        stepNumber: 2,
        heading: seed.step2.title,
        paragraphs: seed.step2.detail,
      },
      {
        stepNumber: 3,
        heading: seed.step3.title,
        paragraphs: seed.step3.detail,
      },
    ],
    tipsSection: {
      heading: 'Practical Tips for Best Quality and Speed',
      paragraphs: [
        ...seed.bestPractices,
        ...seed.proTuning,
        ...(baseParagraphWords < 780 ? [catDetails.workflowParagraph] : []),
        `Whenever your workflow spans multiple steps, remember that all tools inside ${catLabel} share the exact same clean layout so switching between related utilities takes one click with zero learning curve.`,
      ],
    },
    mistakesSection: {
      heading: 'Common Mistakes to Avoid',
      paragraphs: [
        ...seed.commonMistakes,
        'Taking thirty extra seconds to preview your final result before submitting or publishing prevents embarrassing formatting surprises, broken layouts, or rejected portal uploads.',
      ],
    },
    faqs: seed.faqs,
    conclusionParagraph: seed.conclusion,
  };
}

export function getCachedBlogArticleContent(slug: string): BlogArticleContent | undefined {
  return ARTICLE_CACHE[slug];
}

export async function loadBlogArticleContent(slug: string): Promise<BlogArticleContent | undefined> {
  if (ARTICLE_CACHE[slug]) return ARTICLE_CACHE[slug];

  const generatedKey = `./generated/${slug}.json`;
  if (GENERATED_ARTICLE_LOADERS[generatedKey]) {
    const mod = await GENERATED_ARTICLE_LOADERS[generatedKey]();
    const payload = ('default' in mod && mod.default ? mod.default : mod) as BlogArticleContent;
    if (payload?.meta?.slug) {
      ARTICLE_CACHE[slug] = payload;
      return payload;
    }
  }

  const meta = BLOG_ARTICLES.find((a) => a.slug === slug);
  if (!meta) return undefined;

  const categorySeeds = await loadCategorySeeds(meta.category);
  const seed = categorySeeds[slug];
  if (!seed) return undefined;

  const content = hydrateSeedArticle(meta, seed);
  ARTICLE_CACHE[slug] = content;
  return content;
}
