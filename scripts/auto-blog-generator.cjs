#!/usr/bin/env node
// Automated SEO Blog Generator — No Paid API Required
// Runs locally or via GitHub Actions cron every 4 hours (0 */4 * * *).
//
// Usage:
//   node scripts/auto-blog-generator.cjs
//   node scripts/auto-blog-generator.cjs --dry-run

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const QUEUE_PATH = path.join(ROOT, 'src/studio/blog/autoBlogQueue.ts');
const BLOG_INDEX_PATH = path.join(ROOT, 'src/studio/blog/blogIndex.ts');
const CATALOG_PATH = path.join(ROOT, 'src/studio/toolsCatalog.ts');
const GENERATED_DIR = path.join(ROOT, 'src/studio/blog/generated');
const COVERS_DIR = path.join(ROOT, 'public/blog-images');
const LOG_PATH = path.join(ROOT, 'auto-blog-log.json');
const SITEMAP_SCRIPT = path.join(ROOT, 'scripts/generate-sitemap.cjs');

const IS_DRY_RUN = process.argv.includes('--dry-run');

function readFileSafe(filePath, fallback = '') {
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : fallback;
}

function parseAutoBlogQueue() {
  const raw = readFileSafe(QUEUE_PATH);
  const topics = [];
  const blockRegex = /\{\s*slug:\s*'([^']+)'\s*,\s*title:\s*'([^']+)'\s*,\s*keywords:\s*\[([^\]]+)\]\s*,\s*relatedToolSlug:\s*'([^']+)'\s*,\s*category:\s*'([^']+)'\s*,?\s*\}/g;
  let match;
  while ((match = blockRegex.exec(raw)) !== null) {
    const keywords = [...match[3].matchAll(/'([^']+)'/g)].map((k) => k[1]);
    topics.push({
      slug: match[1],
      title: match[2],
      keywords,
      relatedToolSlug: match[4],
      category: match[5],
    });
  }
  return topics;
}

function parseToolsCatalog() {
  const raw = readFileSafe(CATALOG_PATH);
  const tools = [];
  const toolRegex = /\{\s*slug:\s*'([^']+)'[\s\S]*?studio:\s*'([^']+)'[\s\S]*?name:\s*'([^']+)'[\s\S]*?shortDesc:\s*'([^']+)'[\s\S]*?inputMode:\s*'([^']+)'/g;
  let match;
  while ((match = toolRegex.exec(raw)) !== null) {
    tools.push({
      slug: match[1],
      studio: match[2],
      name: match[3],
      shortDesc: match[4],
      inputMode: match[5],
    });
  }
  return tools;
}

function parseExistingBlogEntries() {
  const raw = readFileSafe(BLOG_INDEX_PATH);
  const slugs = new Set([...raw.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]));
  const titles = new Set([...raw.matchAll(/title:\s*'([^']+)'/g)].map((m) => m[1].trim().toLowerCase()));
  const ids = [...raw.matchAll(/id:\s*(\d+)/g)].map((m) => Number(m[1]));
  const maxId = ids.length ? Math.max(...ids) : 30;
  return { raw, slugs, titles, maxId };
}

function readPublishLog() {
  try {
    const raw = readFileSafe(LOG_PATH, '[]');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getCategoryLabel(cat) {
  if (cat === 'pdf') return 'PDF Studio';
  if (cat === 'writing') return 'Writing & SEO Studio';
  if (cat === 'notion') return 'Notion Studio';
  return 'GIF & Video Studio';
}

function getCategoryActionNoun(cat) {
  if (cat === 'pdf') return 'document';
  if (cat === 'writing') return 'draft or URL';
  if (cat === 'notion') return 'template or planner sheet';
  return 'video, GIF, or image';
}

function countWords(article) {
  const bucket = [
    article.meta.title,
    article.meta.summary,
    ...article.introParagraphs,
    article.whySection.heading,
    ...article.whySection.paragraphs,
    ...(article.whySection.subsections || []).flatMap((s) => [s.heading, ...s.paragraphs]),
    article.stepsTitle,
    ...article.steps.flatMap((s) => [s.heading, ...s.paragraphs]),
    article.tipsSection.heading,
    ...article.tipsSection.paragraphs,
    article.mistakesSection.heading,
    ...article.mistakesSection.paragraphs,
    ...article.faqs.flatMap((f) => [f.question, f.answer]),
    article.conclusionParagraph,
  ];
  return bucket.join(' ').trim().split(/\s+/).length;
}

function build800WordArticle({ id, topic, mainTool, companionTools, coverImage, todayStr, nowIso }) {
  const [kw1, kw2, kw3, kw4] = [
    topic.keywords[0] || mainTool.name.toLowerCase(),
    topic.keywords[1] || `${mainTool.name.toLowerCase()} online free`,
    topic.keywords[2] || `${mainTool.name.toLowerCase()} no signup`,
    topic.keywords[3] || `fast ${mainTool.name.toLowerCase()}`,
  ];

  const studioLabel = getCategoryLabel(topic.category);
  const noun = getCategoryActionNoun(topic.category);
  const comp1 = companionTools[0] || mainTool;
  const comp2 = companionTools[1] || mainTool;
  const isTextOrForm = mainTool.inputMode === 'text' || mainTool.inputMode === 'form';

  const summary = `Follow this clear browser-based guide to use ${mainTool.name} (${kw1}) cleanly in seconds—no account registration, no watermarks, and automatic privacy.`;

  const metaDescription = `${topic.title}. Use ${mainTool.name} online free with zero signup or watermarks—${mainTool.shortDesc}`;

  const introParagraphs = [
    `Looking for a dependable way to handle ${kw1} without creating accounts, hitting confusing daily caps, or risking sensitive files on unknown remote servers? Whether you are racing against a deadline on desktop or finishing a quick task from your smartphone, ${topic.title} can be completed cleanly in under a minute using browser-native tools.`,
    `${mainTool.name} inside ${studioLabel} on freetoolsnosignup.com is purpose-built to ${mainTool.shortDesc.charAt(0).toLowerCase() + mainTool.shortDesc.slice(1)} With ${kw2} and ${kw3}, everything executes directly inside your own browser memory—meaning zero login prompts, zero watermark overlays, and automatic local privacy when you finish or start over.`,
  ];

  const categoryPrivacyDetails = {
    pdf: `Contracts, tax records, transcripts, scanned receipts, and signed forms often contain sensitive personal details that should never sit in shared cloud queues. Because ${mainTool.name} performs PDF structural operations right inside your active browser tab, documents remain strictly under your control from start to finish.`,
    writing: `Unpublished client drafts, academic essays, business emails, and technical site checks require both speed and strict confidentiality. ${mainTool.name} analyzes and generates clean output client-side without training public language models on your private writing.`,
    gif: `Waiting for multi-gigabyte video uploads just to crop a square reaction loop, trim a few seconds, or cut out an image backdrop slows down creative teams. ${mainTool.name} renders pixels, frames, and audio tracks right on your device GPU and Canvas API for crisp, immediate results.`,
    notion: `Personal daily schedules, monthly income tables, resume layouts, and printable ID photos belong strictly to you. ${mainTool.name} formats clean Markdown, CSV, PNG, or print-ready sheets locally inside your browser without requiring any Notion login.`,
  };

  const whySection = {
    heading: `Why Choose Browser-Based ${mainTool.name}?`,
    paragraphs: [
      `Traditional tools for ${kw1} force visitors through email verification walls, restrictive free-tier quotas, or heavy desktop installers packed with bloated toolbars. By shifting processing into modern HTML5, Canvas, WebAssembly, and PDF engines, ${mainTool.name} delivers clean results immediately from any browser window.`,
      categoryPrivacyDetails[topic.category] || categoryPrivacyDetails.pdf,
      `Switching seamlessly between ${kw4} tasks saves time across daily workflows. Right after exporting from ${mainTool.name}, you can open companion tools like ${comp1.name} or ${comp2.name} inside the exact same interface without re-learning menus or resetting accounts.`,
    ],
    subsections: [
      {
        heading: `Practical Real-World Use Cases for ${mainTool.name}`,
        paragraphs: [
          `Students, freelancers, digital marketers, teachers, and small business owners rely on ${mainTool.name} to turn slow multi-step chores into one-click routines. Common everyday scenarios include preparing portal-ready uploads, tidying client deliverables before deadlines, polishing drafts for search clarity, or building clean shareable visuals for social platforms.`,
          `Because ${mainTool.name} supports full responsiveness across desktop monitors, tablets, iOS Safari, and Android Chrome, you can handle ${noun} edits cleanly on campus, at the office, or while traveling on mobile data connections.`,
        ],
      },
      {
        heading: 'Consistent Interface Across Desktop and Mobile Devices',
        paragraphs: [
          `Every tool inside ${studioLabel} follows a clean step-by-step workspace layout: upload or paste inputs on top, pick optional settings, click Process Now, and download immediately. Even first-time visitors finish ${kw2} accurately without reading technical manuals.`,
        ],
      },
    ],
  };

  const stepsTitle = `How to Use ${mainTool.name}: Step-by-Step Guide`;
  const steps = [
    {
      stepNumber: 1,
      heading: isTextOrForm
        ? `Step 1: Enter Your Text or Details into ${mainTool.name}`
        : `Step 1: Upload Your File into ${mainTool.name}`,
      paragraphs: [
        isTextOrForm
          ? `Open ${mainTool.name} on freetoolsnosignup.com and paste your draft, URL, keyword list, or configuration fields directly into the clean input area at the top of the workspace.`
          : `Open ${mainTool.name} in any desktop or mobile browser. Drag and drop your ${noun} into the dotted upload area, or click Choose File to pick items straight from your Downloads folder or mobile gallery.`,
      ],
    },
    {
      stepNumber: 2,
      heading: 'Step 2: Choose Options & Click Process Now',
      paragraphs: [
        `Review any optional output preferences—such as tone, target quality, format, aspect dimensions, or sorting mode—to tailor the run for ${kw1}. Click the primary Process Now button to trigger fast browser execution.`,
      ],
    },
    {
      stepNumber: 3,
      heading: 'Step 3: Wait 2 Seconds for Local Processing',
      paragraphs: [
        `Because processing takes place inside your device memory rather than remote queues, ${mainTool.name} typically completes within seconds. You can inspect the output preview, summary badge, or live metrics immediately before saving.`,
      ],
    },
    {
      stepNumber: 4,
      heading: 'Step 4: Download or Copy Your Clean Result',
      paragraphs: [
        `Click Download Result (or Copy Output for text and Markdown tools) to save your finished ${noun} instantly with zero watermarks and zero email gates. Hit Start Over whenever you are ready for the next batch.`,
      ],
    },
  ];

  const tipsSection = {
    heading: `5 Practical Tips for Best Results With ${mainTool.name}`,
    paragraphs: [
      `1. Keep clean source inputs: Whenever possible, start with crisp original exports rather than heavily re-compressed copies from chat apps so ${mainTool.name} delivers maximum visual or structural accuracy.`,
      `2. Double-check target requirements upfront: Before running ${kw4}, confirm portal caps (like MB limits or required aspect dimensions) so you hit the exact threshold on the very first export.`,
      `3. Chain companion tools in one tab: Pair ${mainTool.name} directly with ${comp1.name} or ${comp2.name} inside ${studioLabel} whenever your project needs two quick refinements back to back.`,
      `4. Use the built-in preview check: Always spend ten seconds inspecting generated text, margins, audio playback, or cropped edges inside the workspace preview before sending files to clients or admissions teams.`,
      `5. Bookmark the multilingual edition: freetoolsnosignup.com supports 40 global languages natively—making it effortless for international collaborators and students to run the exact same workflow in their preferred language.`,
    ],
  };

  const mistakesSection = {
    heading: 'Common Mistakes to Avoid',
    paragraphs: [
      `A frequent pitfall when tackling ${kw1} is keeping multiple bloated browser tabs or editing unbacked original files without testing output dimensions first. Always save exported files under clear names (for example adding "-final" or the date) so original backups stay untouched.`,
      `Another common mistake is skipping a quick visual scan on mobile devices. Checking how your finished ${noun} reads or displays on a smaller screen helps catch cropped margins, awkward line breaks, or overlooked typos before publishing.`,
    ],
  };

  const faqs = [
    {
      question: `Is ${mainTool.name} completely free with no signup?`,
      answer: `Yes. Every tool inside ${studioLabel}, including ${mainTool.name}, works 100% free in your browser with zero account creation, zero credit card trials, and zero watermarks.`,
    },
    {
      question: `Are my uploaded files or text saved on external servers?`,
      answer: `No. ${mainTool.name} processes ${noun} inputs directly inside your own browser memory and clears temporary session objects automatically when you reset or close the tab.`,
    },
    {
      question: `Can I use ${mainTool.name} on iPhone or Android without an app?`,
      answer: `Yes. Open freetoolsnosignup.com in Safari, Chrome, Edge, or Firefox on iPhone, Android, Mac, Windows, or Linux to run ${kw1} smoothly without installing any extra app.`,
    },
    {
      question: `Which companion tools pair best with ${mainTool.name}?`,
      answer: `For multi-step projects inside ${studioLabel}, try pairing ${mainTool.name} with ${comp1.name} and ${comp2.name} directly from the Related Free Tools section below.`,
    },
  ];

  const conclusionParagraph = `${topic.title} does not require paid desktop subscriptions, complicated signups, or slow uploads. Open ${mainTool.name} below right now to finish ${kw1} cleanly in seconds and get back to what matters.`;

  return {
    meta: {
      id,
      slug: topic.slug,
      category: topic.category,
      coverImage,
      title: topic.title,
      metaDescription: metaDescription.slice(0, 158),
      summary,
      mainToolSlug: mainTool.slug,
      mainToolName: mainTool.name,
      relatedToolSlugs: [comp1.slug, comp2.slug],
      readMinutes: 5,
      updatedDate: todayStr,
      publishedAt: nowIso,
      isAutoGenerated: true,
    },
    introParagraphs,
    whySection,
    stepsTitle,
    steps,
    tipsSection,
    mistakesSection,
    faqs,
    conclusionParagraph,
  };
}

function generateCoverImage(topic, mainTool, indexId) {
  fs.mkdirSync(COVERS_DIR, { recursive: true });
  const PALETTE = {
    pdf: { bgTop: '#0A1633', accent: '#1D4ED8', accentLight: '#60A5FA', badgeText: '#FFFFFF', highlight: '#DBEAFE' },
    writing: { bgTop: '#0A1633', accent: '#C9A227', accentLight: '#E5C158', badgeText: '#0A1633', highlight: '#FEF3C7' },
    gif: { bgTop: '#0A1633', accent: '#7C3AED', accentLight: '#A78BFA', badgeText: '#FFFFFF', highlight: '#EDE9FE' },
    notion: { bgTop: '#111111', accent: '#C9A227', accentLight: '#FFFFFF', badgeText: '#111111', highlight: '#E5E7EB' },
  };
  const pal = PALETTE[topic.category] || PALETTE.pdf;
  const badgeLabel = `${getCategoryLabel(topic.category).toUpperCase()} GUIDE #${String(indexId).padStart(2, '0')}`;
  const subtitle = mainTool.shortDesc.slice(0, 62);

  const jpgFilename = `${topic.slug}.jpg`;
  const jpgOut = path.join(COVERS_DIR, jpgFilename);
  const fontBold = '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf';
  const fontReg = '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf';

  let useConvert = false;
  try {
    execFileSync('which', ['convert'], { stdio: 'ignore' });
    useConvert = fs.existsSync(fontBold) && fs.existsSync(fontReg);
  } catch {
    useConvert = false;
  }

  if (useConvert) {
    try {
      const motifX = 830 + (indexId % 4) * 12;
      const motifY = 175 + (indexId % 3) * 10;
      const cmdArgs = [
        '-size', '1200x630',
        `xc:${pal.bgTop}`,
        '-fill', pal.accent,
        '-draw', 'circle 1180,40 1180,-260',
        '-fill', pal.bgTop,
        '-draw', 'circle 1180,40 1180,-120',
        '-fill', '#C9A227',
        '-stroke', 'none',
        '-draw', 'roundrectangle 72,82 140,89 3,3',
        // Bespoke studio card illustration on right half
        '-fill', 'rgba(255,255,255,0.06)',
        '-stroke', pal.accentLight,
        '-strokewidth', '3',
        '-draw', `roundrectangle ${motifX - 45},135 1130,505 22,22`,
        '-fill', pal.accent,
        '-stroke', 'none',
        '-draw', `roundrectangle ${motifX - 15},175 ${motifX + 215},215 10,10`,
        '-fill', '#FFFFFF',
        '-draw', `roundrectangle ${motifX - 15},245 1090,340 14,14`,
        '-fill', pal.accentLight,
        '-draw', `roundrectangle ${motifX - 15},365 1030,405 10,10`,
        '-fill', 'rgba(255,255,255,0.18)',
        '-draw', `roundrectangle ${motifX - 15},425 975,460 10,10`,
        '-fill', '#C9A227',
        '-draw', `circle 1060,${motifY + 25} 1060,${motifY}`,
        // Tool Label inside right mockup
        '(',
          '-size', '210x36', '-background', 'none',
          '-fill', pal.badgeText,
          '-font', fontBold,
          '-pointsize', '16',
          '-gravity', 'Center',
          `label:${mainTool.name.slice(0, 22)}`,
        ')',
        '-gravity', 'NorthWest', '-geometry', `+${motifX - 5}+177`, '-composite',
        // Category badge rectangle
        '-fill', pal.accent,
        '-stroke', 'none',
        '-draw', 'roundrectangle 72,115 445,156 10,10',
        '(',
          '-size', '360x38', '-background', 'none',
          '-fill', pal.badgeText,
          '-font', fontBold,
          '-pointsize', '17',
          '-gravity', 'West',
          `label:${badgeLabel}`,
        ')',
        '-gravity', 'NorthWest', '-geometry', '+90+117', '-composite',
        // Wrapped Article Title
        '(',
          '-size', '630x240', '-background', 'none',
          '-fill', '#FFFFFF',
          '-font', fontBold,
          '-pointsize', '42',
          '-interline-spacing', '8',
          '-gravity', 'NorthWest',
          `caption:${topic.title}`,
        ')',
        '-gravity', 'NorthWest', '-geometry', '+72+185', '-composite',
        // Subtitle
        '(',
          '-size', '610x80', '-background', 'none',
          '-fill', pal.highlight,
          '-font', fontReg,
          '-pointsize', '22',
          '-interline-spacing', '4',
          '-gravity', 'NorthWest',
          `caption:${subtitle}`,
        ')',
        '-gravity', 'NorthWest', '-geometry', '+72+415', '-composite',
        // Brand strip
        '-fill', 'rgba(255,255,255,0.10)',
        '-stroke', 'none',
        '-draw', 'roundrectangle 72,502 580,554 12,12',
        '(',
          '-size', '490x44', '-background', 'none',
          '-fill', '#E5C158',
          '-font', fontBold,
          '-pointsize', '20',
          '-gravity', 'West',
          'label:freetoolsnosignup.com  •  Free · No Signup',
        ')',
        '-gravity', 'NorthWest', '-geometry', '+92+506', '-composite',
        '-quality', '90',
        jpgOut,
      ];

      if (!IS_DRY_RUN) {
        execFileSync('convert', cmdArgs, { stdio: 'ignore' });
        const webpOut = path.join(COVERS_DIR, `${topic.slug}.webp`);
        const webp600Out = path.join(COVERS_DIR, `${topic.slug}-600.webp`);
        const jpg600Out = path.join(COVERS_DIR, `${topic.slug}-600.jpg`);
        execFileSync(
          'convert',
          [jpgOut, '-strip', '-quality', '80', '-define', 'webp:method=6', webpOut],
          { stdio: 'ignore' },
        );
        execFileSync(
          'convert',
          [jpgOut, '-resize', '600x315!', '-strip', '-quality', '78', '-define', 'webp:method=6', webp600Out],
          { stdio: 'ignore' },
        );
        execFileSync(
          'convert',
          [jpgOut, '-resize', '600x315!', '-strip', '-interlace', 'Plane', '-sampling-factor', '4:2:0', '-quality', '80', jpg600Out],
          { stdio: 'ignore' },
        );
      }
      return `/blog-images/${jpgFilename}`;
    } catch {
      // Fall through cleanly to crisp SVG generator below
    }
  }

  // Fallback dependency-free crisp 1200x630 editorial SVG cover
  const svgFilename = `${topic.slug}.svg`;
  const svgOut = path.join(COVERS_DIR, svgFilename);
  const esc = (str) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const words = topic.title.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > 28) {
      lines.push(line.trim());
      line = w;
    } else {
      line = (line + ' ' + w).trim();
    }
  }
  if (line.trim()) lines.push(line.trim());

  const titleTspans = lines
    .slice(0, 4)
    .map((ln, idx) => `<tspan x="72" dy="${idx === 0 ? 0 : 54}">${esc(ln)}</tspan>`)
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${pal.bgTop}"/>
  <circle cx="1160" cy="50" r="240" fill="${pal.accent}" opacity="0.24"/>
  <rect x="72" y="82" width="68" height="7" rx="3" fill="#C9A227"/>
  <rect x="72" y="114" width="370" height="42" rx="10" fill="${pal.accent}"/>
  <text x="90" y="141" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="700" fill="${pal.badgeText}">${esc(badgeLabel)}</text>
  <text x="72" y="232" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="800" fill="#FFFFFF">${titleTspans}</text>
  <text x="72" y="458" font-family="system-ui, -apple-system, sans-serif" font-size="22" fill="${pal.highlight}">${esc(subtitle)}</text>
  <rect x="72" y="502" width="510" height="52" rx="12" fill="rgba(255,255,255,0.1)"/>
  <text x="94" y="535" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="700" fill="#E5C158">freetoolsnosignup.com • Free · No Signup</text>
  <rect x="815" y="140" width="310" height="360" rx="22" fill="rgba(255,255,255,0.06)" stroke="${pal.accentLight}" stroke-width="3"/>
  <rect x="845" y="180" width="250" height="44" rx="10" fill="${pal.accent}"/>
  <text x="970" y="208" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="700" fill="${pal.badgeText}">${esc(mainTool.name.slice(0, 22))}</text>
  <rect x="845" y="255" width="250" height="90" rx="14" fill="#FFFFFF"/>
  <rect x="845" y="370" width="190" height="36" rx="10" fill="${pal.accentLight}"/>
  <rect x="845" y="424" width="140" height="30" rx="8" fill="rgba(255,255,255,0.22)"/>
</svg>`;

  if (!IS_DRY_RUN) {
    fs.writeFileSync(svgOut, svg, 'utf8');
  }
  return `/blog-images/${svgFilename}`;
}

function registerEntryInBlogIndex(blogIndexRaw, meta) {
  const marker = 'export const AUTO_GENERATED_BLOG_ENTRIES: BlogArticleMeta[] = [';
  const markerIdx = blogIndexRaw.indexOf(marker);
  if (markerIdx === -1) {
    throw new Error('Could not find AUTO_GENERATED_BLOG_ENTRIES marker inside src/studio/blog/blogIndex.ts');
  }

  const entrySnippet = `\n  ${JSON.stringify(meta, null, 2).replace(/\n/g, '\n  ')},`;
  const insertAt = markerIdx + marker.length;
  return blogIndexRaw.slice(0, insertAt) + entrySnippet + blogIndexRaw.slice(insertAt);
}

function main() {
  const queue = parseAutoBlogQueue();
  if (!queue.length) {
    console.error('Error: autoBlogQueue.ts parsed 0 topics.');
    process.exit(1);
  }

  const tools = parseToolsCatalog();
  const { raw: blogIndexRaw, slugs: existingSlugs, titles: existingTitles, maxId } = parseExistingBlogEntries();
  const publishLog = readPublishLog();
  for (const row of publishLog) {
    if (row.slug) existingSlugs.add(row.slug);
    if (row.title) existingTitles.add(String(row.title).trim().toLowerCase());
  }

  const nextTopic = queue.find((item) => {
    const generatedFile = path.join(GENERATED_DIR, `${item.slug}.json`);
    return (
      !existingSlugs.has(item.slug) &&
      !existingTitles.has(item.title.trim().toLowerCase()) &&
      !fs.existsSync(generatedFile)
    );
  });

  if (!nextTopic) {
    console.log('Queue finished - Add 200 more topics');
    process.exit(0);
  }

  const mainTool = tools.find((t) => t.slug === nextTopic.relatedToolSlug);
  if (!mainTool) {
    console.error(`Related tool slug "${nextTopic.relatedToolSlug}" not found in toolsCatalog.ts`);
    process.exit(1);
  }

  const companionTools = tools
    .filter((t) => t.studio === mainTool.studio && t.slug !== mainTool.slug)
    .slice(0, 2);

  const nextId = maxId + 1;
  const now = new Date();
  const nowIso = now.toISOString();
  const todayStr = nowIso.split('T')[0];

  const coverImage = generateCoverImage(nextTopic, mainTool, nextId);
  const article = build800WordArticle({
    id: nextId,
    topic: nextTopic,
    mainTool,
    companionTools,
    coverImage,
    todayStr,
    nowIso,
  });

  const wordCount = countWords(article);

  if (IS_DRY_RUN) {
    console.log(
      JSON.stringify(
        {
          mode: 'dry-run',
          queueTotal: queue.length,
          nextId,
          slug: nextTopic.slug,
          title: nextTopic.title,
          category: nextTopic.category,
          relatedToolSlug: mainTool.slug,
          coverImage,
          wordCount,
        },
        null,
        2,
      ),
    );
    return;
  }

  fs.mkdirSync(GENERATED_DIR, { recursive: true });
  const articleJsonPath = path.join(GENERATED_DIR, `${nextTopic.slug}.json`);
  fs.writeFileSync(articleJsonPath, `${JSON.stringify(article, null, 2)}\n`, 'utf8');

  const updatedIndex = registerEntryInBlogIndex(blogIndexRaw, article.meta);
  fs.writeFileSync(BLOG_INDEX_PATH, updatedIndex, 'utf8');

  const logEntry = {
    tag: 'Auto-generated',
    status: 'published',
    id: nextId,
    slug: nextTopic.slug,
    title: nextTopic.title,
    category: nextTopic.category,
    relatedToolSlug: mainTool.slug,
    coverImage,
    wordCount,
    publishedAt: nowIso,
  };
  const updatedLog = [logEntry, ...publishLog];
  fs.writeFileSync(LOG_PATH, `${JSON.stringify(updatedLog, null, 2)}\n`, 'utf8');

  execFileSync('node', [SITEMAP_SCRIPT], { cwd: ROOT, stdio: 'inherit' });

  console.log(`Auto-generated article #${nextId}: ${nextTopic.slug} (${wordCount} words) -> ${coverImage}`);
}

main();
