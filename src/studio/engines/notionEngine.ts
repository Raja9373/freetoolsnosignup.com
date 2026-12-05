import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export interface NotionTodoItem {
  id: string;
  text: string;
  done: boolean;
}

export interface NotionToolInput {
  templateCategory: 'Student' | 'Blogger' | 'Business' | 'To-Do' | 'Habit Tracker' | 'Content Calendar';
  notionTitle: string;
  heading1: string;
  heading2: string;
  heading3: string;
  checklistItems: string;
  coverColor: 'navy' | 'gold' | 'purple' | 'blue';
  coverSubtitle: string;
  todoItems: NotionTodoItem[];
  habits: string[];
  monthName: string;
  plannerDate: string;
  timeSlots: string;
  plannerTasks: string;
  platform: 'YouTube' | 'Instagram' | 'Blog';
  contentTopic: string;
  resumeName: string;
  resumeRole: string;
  resumeSkills: string;
  resumeExperience: string;
  studySubjects: string;
  examDate: string;
  studyHours: number;
  monthlyIncome: number;
  currency: string;
  expensesText: string;
}

export interface NotionPreviewBlock {
  type: 'heading' | 'callout' | 'checklist' | 'table' | 'paragraph';
  text?: string;
  checked?: boolean;
  headers?: string[];
  rows?: string[][];
}

export interface NotionToolResult {
  summary: string;
  outputText: string;
  metrics?: { label: string; value: string }[];
  previewTitle?: string;
  previewSubtitle?: string;
  previewBlocks?: NotionPreviewBlock[];
  previewUrl?: string;
  previewKind?: 'image';
  downloadBlob?: Blob;
  downloadFilename?: string;
  downloadMime?: string;
}

const COVER_THEMES: Record<
  NotionToolInput['coverColor'],
  { bg1: string; bg2: string; accent: string; text: string; sub: string; grid: string; label: string }
> = {
  navy: {
    bg1: '#0A1633',
    bg2: '#162B5C',
    accent: '#C9A227',
    text: '#FFFFFF',
    sub: '#CBD5E1',
    grid: 'rgba(255, 255, 255, 0.06)',
    label: 'Royal Navy',
  },
  gold: {
    bg1: '#B88912',
    bg2: '#E3B93C',
    accent: '#0A1633',
    text: '#0A1633',
    sub: '#1E293B',
    grid: 'rgba(10, 22, 51, 0.07)',
    label: 'Royal Gold',
  },
  purple: {
    bg1: '#4C1D95',
    bg2: '#7C3AED',
    accent: '#FDE68A',
    text: '#FFFFFF',
    sub: '#EDE9FE',
    grid: 'rgba(255, 255, 255, 0.07)',
    label: 'Studio Purple',
  },
  blue: {
    bg1: '#1E3A8A',
    bg2: '#1D4ED8',
    accent: '#93C5FD',
    text: '#FFFFFF',
    sub: '#DBEAFE',
    grid: 'rgba(255, 255, 255, 0.07)',
    label: 'Studio Blue',
  },
};

const TEMPLATE_PRESETS: Record<
  NotionToolInput['templateCategory'],
  { title: string; subtitle: string; markdown: string; blocks: NotionPreviewBlock[] }
> = {
  Student: {
    title: 'Student Semester Hub',
    subtitle: 'Courses, assignments, exam countdowns, and weekly study checklist',
    markdown: `# Student Semester Hub\n\n> Tip: Keep all lecture notes, deadlines, and revision topics in one page.\n\n## 1. Active Courses & Credits\n| Course | Schedule | Professor | Target Grade |\n| --- | --- | --- | --- |\n| Data Structures | Mon / Wed 10:00 AM | Dr. R. Sharma | A |\n| Economics 201 | Tue / Thu 02:00 PM | Prof. L. Carter | A- |\n| Technical Writing | Fri 11:00 AM | Prof. A. Mehta | A |\n\n## 2. Weekly Assignment Checklist\n- [ ] Review Chapter 3 lecture slides\n- [ ] Submit problem set #4 before Friday 5 PM\n- [ ] Outline midterm research paper\n- [ ] Complete 30-minute flashcard recall session\n\n## 3. Exam Revision Log\n- Focus Topic 1: Core definitions and solved examples\n- Focus Topic 2: Past paper timed practice\n- Focus Topic 3: Summary formula sheet\n`,
    blocks: [
      { type: 'callout', text: 'Keep all lecture notes, assignment deadlines, and exam countdowns organized in one workspace.' },
      { type: 'heading', text: '1. Active Courses & Schedule' },
      {
        type: 'table',
        headers: ['Course', 'Schedule', 'Target Grade'],
        rows: [
          ['Data Structures', 'Mon / Wed 10:00 AM', 'A'],
          ['Economics 201', 'Tue / Thu 02:00 PM', 'A-'],
          ['Technical Writing', 'Fri 11:00 AM', 'A'],
        ],
      },
      { type: 'heading', text: '2. Weekly Assignment Checklist' },
      { type: 'checklist', text: 'Review Chapter 3 lecture slides', checked: true },
      { type: 'checklist', text: 'Submit problem set #4 before Friday 5 PM', checked: false },
      { type: 'checklist', text: 'Outline midterm research paper', checked: false },
      { type: 'checklist', text: 'Complete 30-minute flashcard recall session', checked: false },
    ],
  },
  Blogger: {
    title: 'Blogger Editorial & SEO Workspace',
    subtitle: 'Keyword research pipeline, draft checklist, and publishing calendar',
    markdown: `# Blogger Editorial & SEO Workspace\n\n> Workflow: Keyword -> Outline -> Draft -> On-Page SEO Check -> Publish\n\n## 1. Content Pipeline\n| Article Title | Primary Keyword | Status | Target Date |\n| --- | --- | --- | --- |\n| How to Compress PDF Free | compress pdf online | Published | Week 1 |\n| Best Free Writing Tools | free writing tools | Drafting | Week 2 |\n| Fast GIF Workflow Guide | convert video to gif | Outlining | Week 3 |\n\n## 2. Pre-Publish SEO Checklist\n- [ ] Title under 60 characters with primary keyword\n- [ ] Meta description between 120–155 characters\n- [ ] Internal links to 3 related pages\n- [ ] Custom compressed cover image with descriptive alt text\n\n## 3. Traffic & Backlink Notes\n- Share guide on newsletter and social profiles\n- Monitor Google Search Console impressions after 14 days\n`,
    blocks: [
      { type: 'callout', text: 'Editorial Workflow: Keyword -> Outline -> Draft -> On-Page SEO Check -> Publish.' },
      { type: 'heading', text: '1. Content Pipeline' },
      {
        type: 'table',
        headers: ['Article Title', 'Keyword', 'Status'],
        rows: [
          ['How to Compress PDF Free', 'compress pdf online', 'Published'],
          ['Best Free Writing Tools', 'free writing tools', 'Drafting'],
          ['Fast GIF Workflow Guide', 'convert video to gif', 'Outlining'],
        ],
      },
      { type: 'heading', text: '2. Pre-Publish SEO Checklist' },
      { type: 'checklist', text: 'Title under 60 characters with primary keyword', checked: true },
      { type: 'checklist', text: 'Meta description between 120–155 characters', checked: false },
      { type: 'checklist', text: 'Internal links to 3 related pages', checked: false },
    ],
  },
  Business: {
    title: 'Small Business Operations Hub',
    subtitle: 'Client tracker, weekly priorities, invoices, and SOPs',
    markdown: `# Small Business Operations Hub\n\n> Weekly Goal: Close open proposals, deliver client milestones, and send invoices on Friday.\n\n## 1. Active Client Projects\n| Client | Deliverable | Owner | Status |\n| --- | --- | --- | --- |\n| Northstar Co. | Website Redesign | Design Team | In Progress |\n| Oakridge Studio | Q4 SEO Audit | Growth Lead | Review |\n| Horizon Retail | Product Launch Kit | Ops | Completed |\n\n## 2. Weekly Executive Checklist\n- [ ] Review cashflow and pending invoices\n- [ ] Follow up with 3 warm leads\n- [ ] Host Monday 15-minute team standup\n- [ ] Update SOP documentation for onboarding\n\n## 3. Key Metrics Snapshot\n- Monthly Revenue Target: $12,000\n- Active Retainers: 4 Clients\n`,
    blocks: [
      { type: 'callout', text: 'Weekly Goal: Deliver client milestones, follow up on proposals, and keep invoicing on schedule.' },
      { type: 'heading', text: '1. Active Client Projects' },
      {
        type: 'table',
        headers: ['Client', 'Deliverable', 'Status'],
        rows: [
          ['Northstar Co.', 'Website Redesign', 'In Progress'],
          ['Oakridge Studio', 'Q4 SEO Audit', 'Review'],
          ['Horizon Retail', 'Product Launch Kit', 'Completed'],
        ],
      },
      { type: 'heading', text: '2. Weekly Operations Checklist' },
      { type: 'checklist', text: 'Review cashflow and pending invoices', checked: true },
      { type: 'checklist', text: 'Follow up with 3 warm leads', checked: false },
      { type: 'checklist', text: 'Host Monday 15-minute team standup', checked: false },
    ],
  },
  'To-Do': {
    title: 'Clean Daily To-Do & Priorities',
    subtitle: 'Top 3 must-do outcomes plus quick inbox tasks',
    markdown: `# Clean Daily To-Do & Priorities\n\n> Rule of 3: Finish your Top 3 deep-work tasks before checking messages.\n\n## 1. Top 3 Priorities Today\n- [ ] Priority 1: Ship primary client or study deliverable\n- [ ] Priority 2: Complete 60-minute focused work sprint\n- [ ] Priority 3: Review tomorrow’s calendar before 6 PM\n\n## 2. Quick Tasks (Under 10 Minutes)\n- [ ] Clear unread inbox replies\n- [ ] Backup project folder\n- [ ] Drink 2L water and stretch\n\n## 3. End-of-Day Reflection\n- Win of the day:\n- Carry over to tomorrow:\n`,
    blocks: [
      { type: 'callout', text: 'Rule of 3: Finish your Top 3 deep-work priorities before checking email or social feeds.' },
      { type: 'heading', text: '1. Top 3 Priorities Today' },
      { type: 'checklist', text: 'Priority 1: Ship primary deliverable', checked: false },
      { type: 'checklist', text: 'Priority 2: Complete 60-minute focus sprint', checked: false },
      { type: 'checklist', text: 'Priority 3: Review tomorrow’s calendar', checked: false },
      { type: 'heading', text: '2. Quick Wins (< 10 mins)' },
      { type: 'checklist', text: 'Clear unread inbox replies', checked: true },
      { type: 'checklist', text: 'Backup project folder', checked: false },
    ],
  },
  'Habit Tracker': {
    title: '30-Day Habit & Routine Tracker',
    subtitle: 'Daily consistency checklist across health, focus, and learning',
    markdown: `# 30-Day Habit & Routine Tracker\n\n> Consistency Rule: Never miss two days in a row.\n\n## Daily Core Habits\n| Habit | Target | Week 1 | Week 2 | Week 3 | Week 4 |\n| --- | --- | --- | --- | --- | --- |\n| Morning Walk | 30 mins | [ ] [ ] [ ] [ ] [ ] [ ] [ ] | [ ] [ ] [ ] [ ] [ ] [ ] [ ] | [ ] [ ] [ ] [ ] [ ] [ ] [ ] | [ ] [ ] [ ] [ ] [ ] [ ] [ ] |\n| Deep Work | 90 mins | [ ] [ ] [ ] [ ] [ ] [ ] [ ] | [ ] [ ] [ ] [ ] [ ] [ ] [ ] | [ ] [ ] [ ] [ ] [ ] [ ] [ ] | [ ] [ ] [ ] [ ] [ ] [ ] [ ] |\n| Reading | 20 pages | [ ] [ ] [ ] [ ] [ ] [ ] [ ] | [ ] [ ] [ ] [ ] [ ] [ ] [ ] | [ ] [ ] [ ] [ ] [ ] [ ] [ ] | [ ] [ ] [ ] [ ] [ ] [ ] [ ] |\n| Hydration | 2.5 Liters | [ ] [ ] [ ] [ ] [ ] [ ] [ ] | [ ] [ ] [ ] [ ] [ ] [ ] [ ] | [ ] [ ] [ ] [ ] [ ] [ ] [ ] | [ ] [ ] [ ] [ ] [ ] [ ] [ ] |\n\n## Weekly Review Notes\n- What triggered skipped days?\n- Reward for 80%+ completion:\n`,
    blocks: [
      { type: 'callout', text: 'Consistency Rule: Never skip two days in a row. Track progress cleanly week by week.' },
      { type: 'heading', text: 'Core Daily Habits' },
      {
        type: 'table',
        headers: ['Habit', 'Daily Target', 'Weekly Goal'],
        rows: [
          ['Morning Walk', '30 minutes', '6 / 7 days'],
          ['Deep Focus Block', '90 minutes', '5 / 7 days'],
          ['Reading', '20 pages', '7 / 7 days'],
          ['Hydration', '2.5 Liters', '7 / 7 days'],
        ],
      },
    ],
  },
  'Content Calendar': {
    title: 'Monthly Creator Content Calendar',
    subtitle: 'Batch ideas, hooks, filming dates, and publishing statuses',
    markdown: `# Monthly Creator Content Calendar\n\n> Batch Schedule: Script Mondays · Record Wednesdays · Publish Tue/Thu/Sat\n\n## Weekly Publishing Grid\n| Day | Platform | Content Pillar | Hook / Working Title | Status |\n| --- | --- | --- | --- | --- |\n| Monday | YouTube | Tutorial | 5 Free Tools That Save 3 Hours Daily | Scripted |\n| Wednesday | Instagram | Reel | Quick Design Trick in 30 Seconds | Filmed |\n| Friday | Blog | SEO Guide | Complete Step-by-Step Workflow | Scheduled |\n| Saturday | Newsletter | Roundup | Best Links & Resources This Week | Idea |\n\n## Creator Checklist\n- [ ] Thumbnail or cover drafted before publishing\n- [ ] Clear CTA linking to main resource\n- [ ] Repurpose long video into 2 short clips\n`,
    blocks: [
      { type: 'callout', text: 'Batch Schedule: Script Mondays · Record Wednesdays · Publish Tue/Thu/Sat.' },
      { type: 'heading', text: 'Weekly Publishing Grid' },
      {
        type: 'table',
        headers: ['Day', 'Platform', 'Hook / Working Title', 'Status'],
        rows: [
          ['Monday', 'YouTube', '5 Free Tools That Save Hours', 'Scripted'],
          ['Wednesday', 'Instagram', 'Quick Design Workflow Trick', 'Filmed'],
          ['Friday', 'Blog', 'Complete Step-by-Step Guide', 'Scheduled'],
        ],
      },
    ],
  },
};

async function createCoverPng(title: string, subtitle: string, colorKey: NotionToolInput['coverColor']): Promise<{ blob: Blob; url: string }> {
  const theme = COVER_THEMES[colorKey] || COVER_THEMES.navy;
  const width = 1500;
  const height = 600;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable.');

  // Gradient background
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, theme.bg1);
  grad.addColorStop(1, theme.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural grid lines
  ctx.strokeStyle = theme.grid;
  ctx.lineWidth = 1;
  for (let x = 60; x < width; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 60; y < height; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Geometric accent border frame & top rule
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(44, 44, width - 88, height - 88);

  // Accent bar above title
  ctx.fillStyle = theme.accent;
  ctx.fillRect(width / 2 - 48, 175, 96, 6);

  // Main Cover Title (auto-wrapped cleanly)
  const cleanTitle = (title.trim() || 'My Notion Workspace').slice(0, 80);
  ctx.fillStyle = theme.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 68px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';

  const words = cleanTitle.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > width - 260 && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const visibleLines = lines.slice(0, 3);
  const lineHeight = 82;
  const startY = 278 - ((visibleLines.length - 1) * lineHeight) / 2;
  visibleLines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, startY + idx * lineHeight);
  });

  // Subtitle
  const cleanSub = (subtitle.trim() || '1500 x 600 Cover · freetoolsnosignup.com').slice(0, 90);
  ctx.fillStyle = theme.sub;
  ctx.font = '500 28px "DM Sans", system-ui, -apple-system, sans-serif';
  ctx.fillText(cleanSub, width / 2, startY + visibleLines.length * lineHeight + 28);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Failed to export PNG image.'))), 'image/png');
  });
  const url = URL.createObjectURL(blob);
  return { blob, url };
}

async function createDailyPlannerPdf(
  dateStr: string,
  slots: string[],
  tasks: string[],
): Promise<Blob> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Header band
  page.drawRectangle({
    x: 0,
    y: 750,
    width: 595.28,
    height: 91.89,
    color: rgb(0.06, 0.09, 0.2),
  });

  page.drawText('DAILY PLANNER', {
    x: 42,
    y: 800,
    size: 20,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText(`Date: ${dateStr || new Date().toISOString().slice(0, 10)}`, {
    x: 42,
    y: 774,
    size: 11,
    font: fontRegular,
    color: rgb(0.85, 0.72, 0.25),
  });

  // Left Column: Schedule Time Slots
  page.drawText('TIME SCHEDULE', {
    x: 42,
    y: 716,
    size: 12,
    font: fontBold,
    color: rgb(0.06, 0.09, 0.2),
  });

  let ySlot = 692;
  slots.slice(0, 16).forEach((slot) => {
    page.drawRectangle({
      x: 42,
      y: ySlot - 8,
      width: 290,
      height: 28,
      borderColor: rgb(0.85, 0.87, 0.9),
      borderWidth: 1,
    });
    page.drawText(slot.slice(0, 44), {
      x: 50,
      y: ySlot + 2,
      size: 10,
      font: fontRegular,
      color: rgb(0.1, 0.14, 0.25),
    });
    ySlot -= 34;
  });

  // Right Column: Priority Tasks Checklist
  page.drawText('TOP TASKS & PRIORITIES', {
    x: 356,
    y: 716,
    size: 12,
    font: fontBold,
    color: rgb(0.06, 0.09, 0.2),
  });

  let yTask = 692;
  tasks.slice(0, 14).forEach((task) => {
    page.drawRectangle({
      x: 356,
      y: yTask,
      width: 11,
      height: 11,
      borderColor: rgb(0.06, 0.09, 0.2),
      borderWidth: 1.2,
    });
    page.drawText(task.slice(0, 32), {
      x: 374,
      y: yTask + 1,
      size: 10,
      font: fontRegular,
      color: rgb(0.1, 0.14, 0.25),
    });
    yTask -= 28;
  });

  page.drawText('Generated free at freetoolsnosignup.com — Notion Studio', {
    x: 42,
    y: 28,
    size: 9,
    font: fontRegular,
    color: rgb(0.45, 0.48, 0.55),
  });

  const bytes = await pdfDoc.save();
  return new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
}

export async function runNotionTool(
  slug: string,
  input: NotionToolInput,
): Promise<NotionToolResult> {
  switch (slug) {
    case 'notion-template-generator': {
      const preset = TEMPLATE_PRESETS[input.templateCategory] || TEMPLATE_PRESETS.Student;
      return {
        summary: `Ready ${input.templateCategory} Notion template generated. Copy Markdown and paste directly into any Notion page.`,
        outputText: preset.markdown,
        previewTitle: preset.title,
        previewSubtitle: `${input.templateCategory} Template · Ready to Paste in Notion`,
        previewBlocks: preset.blocks,
        metrics: [
          { label: 'Category', value: input.templateCategory },
          { label: 'Sections', value: String(preset.blocks.filter((b) => b.type === 'heading').length) },
          { label: 'Format', value: 'Markdown' },
        ],
        downloadFilename: `notion-${input.templateCategory.toLowerCase().replace(/\s+/g, '-')}-template.md`,
        downloadMime: 'text/markdown;charset=utf-8',
      };
    }

    case 'notion-page-maker': {
      const title = input.notionTitle.trim() || 'Weekly Focus & Project Hub';
      const headings = [
        input.heading1.trim() || '1. Goals & Outcomes',
        input.heading2.trim() || '2. Weekly Action Plan',
        input.heading3.trim() || '3. Notes & Links',
      ];
      const checks = input.checklistItems
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12);
      const effectiveChecks = checks.length
        ? checks
        : [
            'Define top project goal',
            'Review calendar deadlines',
            'Finish deep-work sprint',
            'Update team notes',
            'Archive completed items',
          ];

      const md = [
        `# ${title}`,
        '',
        `> Created cleanly with Notion Page Maker — ready to paste into Notion.`,
        '',
        `## ${headings[0]}`,
        ...effectiveChecks.slice(0, 2).map((c) => `- [ ] ${c}`),
        '',
        `## ${headings[1]}`,
        ...effectiveChecks.slice(2).map((c) => `- [ ] ${c}`),
        '',
        `## ${headings[2]}`,
        '- Add supporting links, meeting notes, or embedded media here.',
        '',
      ].join('\n');

      return {
        summary: `Notion page "${title}" generated with ${headings.length} headings and ${effectiveChecks.length} checklist items.`,
        outputText: md,
        previewTitle: title,
        previewSubtitle: 'Notion-Style Document Preview',
        previewBlocks: [
          { type: 'callout', text: 'Paste the copied Markdown directly into any blank Notion page to auto-format headings and checkboxes.' },
          { type: 'heading', text: headings[0] },
          ...effectiveChecks.slice(0, 2).map((c) => ({ type: 'checklist' as const, text: c, checked: false })),
          { type: 'heading', text: headings[1] },
          ...effectiveChecks.slice(2).map((c) => ({ type: 'checklist' as const, text: c, checked: false })),
          { type: 'heading', text: headings[2] },
          { type: 'paragraph', text: 'Add supporting links, meeting notes, or reference files under this heading.' },
        ],
        metrics: [
          { label: 'Headings', value: String(headings.length) },
          { label: 'Checkboxes', value: String(effectiveChecks.length) },
          { label: 'Format', value: '.md' },
        ],
        downloadFilename: `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36) || 'notion-page'}.md`,
        downloadMime: 'text/markdown;charset=utf-8',
      };
    }

    case 'notion-cover-maker': {
      const title = input.notionTitle.trim() || 'My Notion Hub';
      const subtitle = input.coverSubtitle.trim() || 'Structured Planning & Daily Focus';
      const { blob, url } = await createCoverPng(title, subtitle, input.coverColor);
      const themeLabel = COVER_THEMES[input.coverColor]?.label || 'Navy';
      return {
        summary: `Generated crisp 1500 x 600px ${themeLabel} Notion cover PNG (${(blob.size / 1024).toFixed(1)} KB).`,
        outputText: `Cover Title: ${title}\nSubtitle: ${subtitle}\nTheme: ${themeLabel}\nDimensions: 1500 x 600 px (PNG)\nTip: In Notion, click "Change cover" -> "Upload" and select your downloaded PNG.`,
        previewUrl: url,
        previewKind: 'image',
        downloadBlob: blob,
        downloadFilename: `notion-cover-${input.coverColor}-1500x600.png`,
        metrics: [
          { label: 'Dimensions', value: '1500x600' },
          { label: 'Theme', value: themeLabel },
          { label: 'File Size', value: `${(blob.size / 1024).toFixed(1)} KB` },
        ],
      };
    }

    case 'todo-list-maker': {
      const items = input.todoItems.length
        ? input.todoItems
        : [
            { id: '1', text: 'Finish high-priority task first', done: false },
            { id: '2', text: 'Review emails and calendar', done: true },
          ];
      const completed = items.filter((i) => i.done).length;
      const md = [
        `# ${input.notionTitle.trim() || 'Daily To-Do List'}`,
        '',
        `Completed: ${completed} / ${items.length}`,
        '',
        ...items.map((item) => `- [${item.done ? 'x' : ' '}] ${item.text}`),
        '',
      ].join('\n');

      return {
        summary: `To-Do list ready (${completed} of ${items.length} tasks checked). Download Markdown or Print cleanly.`,
        outputText: md,
        previewTitle: input.notionTitle.trim() || 'Daily To-Do List',
        previewSubtitle: `${completed} / ${items.length} Completed`,
        previewBlocks: items.map((item) => ({
          type: 'checklist',
          text: item.text,
          checked: item.done,
        })),
        metrics: [
          { label: 'Total Tasks', value: String(items.length) },
          { label: 'Completed', value: String(completed) },
          { label: 'Remaining', value: String(items.length - completed) },
        ],
        downloadFilename: 'todo-list.md',
        downloadMime: 'text/markdown;charset=utf-8',
      };
    }

    case 'habit-tracker-maker': {
      const activeHabits = input.habits
        .map((h) => h.trim())
        .filter(Boolean)
        .slice(0, 7);
      const habits = activeHabits.length
        ? activeHabits
        : ['Morning Walk', 'Deep Work', 'Read 20 Pages', 'Drink 2L Water', 'No Sugar', 'Journal', 'Sleep 8h'];
      const days = Array.from({ length: 30 }, (_, i) => String(i + 1));
      const monthLabel = input.monthName || 'This Month';

      const csvRows = [
        ['Habit', ...days.map((d) => `Day ${d}`)].join(','),
        ...habits.map((h) => [`"${h.replace(/"/g, '""')}"`, ...days.map(() => '[ ]')].join(',')),
      ];
      const csvText = csvRows.join('\n');

      const mdTable = [
        `# 30-Day Habit Tracker — ${monthLabel}`,
        '',
        `| Habit | ${days.join(' | ')} |`,
        `| --- | ${days.map(() => '---').join(' | ')} |`,
        ...habits.map((h) => `| ${h} | ${days.map(() => ' ').join(' | ')} |`),
      ].join('\n');

      return {
        summary: `Generated 30-day Habit Tracker table for ${habits.length} habits (${monthLabel}).`,
        outputText: mdTable,
        previewTitle: `30-Day Habit Tracker — ${monthLabel}`,
        previewSubtitle: `${habits.length} Daily Habits · 30 Days`,
        previewBlocks: [
          { type: 'callout', text: 'Print this 30-day grid or import the downloaded CSV directly into a Notion Table database.' },
          {
            type: 'table',
            headers: ['Habit', ...Array.from({ length: 15 }, (_, i) => String(i + 1))],
            rows: habits.map((h) => [h, ...Array.from({ length: 15 }, () => '☐')]),
          },
          {
            type: 'table',
            headers: ['Habit (Days 16–30)', ...Array.from({ length: 15 }, (_, i) => String(i + 16))],
            rows: habits.map((h) => [h, ...Array.from({ length: 15 }, () => '☐')]),
          },
        ],
        metrics: [
          { label: 'Habits', value: String(habits.length) },
          { label: 'Days Tracked', value: '30' },
          { label: 'Checkboxes', value: String(habits.length * 30) },
        ],
        downloadBlob: new Blob([csvText], { type: 'text/csv;charset=utf-8' }),
        downloadFilename: `habit-tracker-30-days.csv`,
      };
    }

    case 'daily-planner-maker': {
      const dateStr = input.plannerDate || new Date().toISOString().slice(0, 10);
      const slots = input.timeSlots
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const effectiveSlots = slots.length
        ? slots
        : [
            '07:00 AM — Morning Routine & Breakfast',
            '09:00 AM — Deep Work Block 1',
            '11:00 AM — Meetings / Messages',
            '01:00 PM — Lunch & Short Walk',
            '02:30 PM — Deep Work Block 2',
            '05:00 PM — Wrap Up & Plan Tomorrow',
          ];
      const tasks = input.plannerTasks
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const effectiveTasks = tasks.length
        ? tasks
        : ['Complete primary daily deliverable', 'Review budget & inbox', '30 minutes exercise or walk'];

      const pdfBlob = await createDailyPlannerPdf(dateStr, effectiveSlots, effectiveTasks);
      const md = [
        `# Daily Planner — ${dateStr}`,
        '',
        '## Time Schedule',
        ...effectiveSlots.map((s) => `- **${s}**`),
        '',
        '## Top Tasks',
        ...effectiveTasks.map((t) => `- [ ] ${t}`),
      ].join('\n');

      return {
        summary: `Daily Planner PDF ready for ${dateStr} (${effectiveSlots.length} time slots, ${effectiveTasks.length} tasks).`,
        outputText: md,
        previewTitle: `Daily Planner — ${dateStr}`,
        previewSubtitle: 'Time-Blocked Schedule + Priority Tasks',
        previewBlocks: [
          { type: 'heading', text: 'Hourly Schedule' },
          {
            type: 'table',
            headers: ['Time Block / Activity'],
            rows: effectiveSlots.map((s) => [s]),
          },
          { type: 'heading', text: 'Priority Tasks' },
          ...effectiveTasks.map((t) => ({ type: 'checklist' as const, text: t, checked: false })),
        ],
        metrics: [
          { label: 'Date', value: dateStr },
          { label: 'Time Slots', value: String(effectiveSlots.length) },
          { label: 'Tasks', value: String(effectiveTasks.length) },
        ],
        downloadBlob: pdfBlob,
        downloadFilename: `daily-planner-${dateStr}.pdf`,
      };
    }

    case 'content-calendar-maker': {
      const month = input.monthName || 'January';
      const platform = input.platform || 'YouTube';
      const topic = input.contentTopic.trim() || 'Productivity & Workflow';

      const themesByPlatform: Record<NotionToolInput['platform'], string[]> = {
        YouTube: ['Step-by-Step Tutorial', 'Beginner Mistakes Breakdown', 'Tool Comparison Review', '5-Minute Speed Workflow', 'Case Study & Results'],
        Instagram: ['Quick Carousel Tip', '30-Sec Reel Hook', 'Before vs After Breakdown', 'Mini Checklist Graphic', 'Behind-the-Scenes Story'],
        Blog: ['Complete How-To Guide', 'Best Free Alternatives List', 'Checklist & Template Post', 'FAQ Deep Dive', 'Case Study Walkthrough'],
      };

      const formats = themesByPlatform[platform];
      const calendarRows: string[][] = [];
      for (let day = 1; day <= 30; day++) {
        const format = formats[(day - 1) % formats.length];
        const titleIdea = `${topic}: ${format} (Part ${Math.ceil(day / 5)})`;
        const status = day <= 5 ? 'Scripted' : day <= 15 ? 'Scheduled' : 'Idea';
        calendarRows.push([`${month} ${day}`, platform, format, titleIdea, status]);
      }

      const csv = [
        ['Date', 'Platform', 'Format', 'Working Title', 'Status'].join(','),
        ...calendarRows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')),
      ].join('\n');

      const md = [
        `# 30-Day ${platform} Content Calendar — ${month}`,
        `> Focus Niche: ${topic}`,
        '',
        '| Date | Platform | Format | Working Title | Status |',
        '| --- | --- | --- | --- | --- |',
        ...calendarRows.map((r) => `| ${r.join(' | ')} |`),
      ].join('\n');

      return {
        summary: `Generated 30-day ${platform} Content Calendar for ${month} (${topic}).`,
        outputText: md,
        previewTitle: `${month} ${platform} Content Calendar`,
        previewSubtitle: `30 Planned Posts · Topic: ${topic}`,
        previewBlocks: [
          {
            type: 'table',
            headers: ['Date', 'Platform', 'Format', 'Working Title', 'Status'],
            rows: calendarRows.slice(0, 12),
          },
          { type: 'paragraph', text: 'Showing first 12 days in preview — download CSV or copy Markdown for the complete 30-day calendar.' },
        ],
        metrics: [
          { label: 'Month', value: month },
          { label: 'Platform', value: platform },
          { label: 'Planned Days', value: '30' },
        ],
        downloadBlob: new Blob([csv], { type: 'text/csv;charset=utf-8' }),
        downloadFilename: `content-calendar-${platform.toLowerCase()}-${month.toLowerCase()}.csv`,
      };
    }

    case 'resume-template-maker': {
      const name = input.resumeName.trim() || 'Alex Rivera';
      const role = input.resumeRole.trim() || 'Product Designer & Frontend Developer';
      const skills = (input.resumeSkills.trim() || 'TypeScript, React, UI/UX Design, SEO, Figma')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const expLines = input.resumeExperience
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const effectiveExp = expLines.length
        ? expLines
        : [
            'Senior Specialist — Built fast web workflows serving 50,000+ monthly users',
            'Project Lead — Improved customer onboarding completion by 32%',
            'Collaborated across design and engineering to launch core product features',
          ];

      const md = [
        `# ${name}`,
        `**${role}**`,
        '',
        '## Core Skills',
        skills.map((s) => `- ${s}`).join('\n'),
        '',
        '## Experience & Highlights',
        ...effectiveExp.map((e) => `- ${e}`),
        '',
        '## Education & Certifications',
        '- Bachelor’s Degree / Relevant Certification (Update Year & Institution)',
        '',
      ].join('\n');

      return {
        summary: `Clean Notion-style resume template generated for ${name}. Copy Markdown or Download / Print.`,
        outputText: md,
        previewTitle: name,
        previewSubtitle: role,
        previewBlocks: [
          { type: 'heading', text: 'Core Skills' },
          { type: 'paragraph', text: skills.join(' · ') },
          { type: 'heading', text: 'Experience & Key Achievements' },
          ...effectiveExp.map((e) => ({ type: 'paragraph' as const, text: `• ${e}` })),
          { type: 'heading', text: 'Education' },
          { type: 'paragraph', text: '• Add degree, university, and graduation year cleanly.' },
        ],
        metrics: [
          { label: 'Skills Listed', value: String(skills.length) },
          { label: 'Highlights', value: String(effectiveExp.length) },
          { label: 'Format', value: 'ATS Clean' },
        ],
        downloadFilename: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'resume'}-notion-template.md`,
        downloadMime: 'text/markdown;charset=utf-8',
      };
    }

    case 'study-planner-maker': {
      const subjects = (input.studySubjects.trim() || 'Mathematics, Physics, English')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const targetDate = input.examDate ? new Date(input.examDate) : new Date(Date.now() + 14 * 86400000);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const diffDays = Math.max(3, Math.min(30, Math.ceil((targetDate.getTime() - today.getTime()) / 86400000)));
      const hours = Math.max(1, Math.min(14, Number(input.studyHours) || 3));

      const planRows: string[][] = [];
      for (let d = 1; d <= diffDays; d++) {
        const subj = subjects[(d - 1) % subjects.length];
        const phase = d > diffDays - 2 ? 'Full Mock Test & Review' : d % 4 === 0 ? 'Active Recall & Past Paper' : 'Core Concept Study & Notes';
        planRows.push([`Day ${d}`, subj, `${hours} hrs`, phase]);
      }

      const csv = [
        ['Day', 'Subject', 'Duration', 'Focus Session'].join(','),
        ...planRows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')),
      ].join('\n');

      const md = [
        `# Study Planner — Exam Date: ${targetDate.toISOString().slice(0, 10)}`,
        `> Daily Target: ${hours} hours across ${subjects.join(', ')}`,
        '',
        '| Day | Subject | Duration | Focus Session |',
        '| --- | --- | --- | --- |',
        ...planRows.map((r) => `| ${r.join(' | ')} |`),
      ].join('\n');

      return {
        summary: `Generated ${diffDays}-day Study Plan (${hours} hrs/day) across ${subjects.length} subject(s).`,
        outputText: md,
        previewTitle: `Exam Study Plan (${diffDays} Days)`,
        previewSubtitle: `Exam Target: ${targetDate.toISOString().slice(0, 10)} · ${hours} hrs/day`,
        previewBlocks: [
          {
            type: 'table',
            headers: ['Day', 'Subject', 'Duration', 'Focus Session'],
            rows: planRows.slice(0, 14),
          },
        ],
        metrics: [
          { label: 'Subjects', value: String(subjects.length) },
          { label: 'Study Days', value: String(diffDays) },
          { label: 'Total Hours', value: `${diffDays * hours}h` },
        ],
        downloadBlob: new Blob([csv], { type: 'text/csv;charset=utf-8' }),
        downloadFilename: 'study-planner.csv',
      };
    }

    case 'budget-planner-maker': {
      const income = Math.max(0, Number(input.monthlyIncome) || 0);
      const curr = input.currency || '$';
      const parsedExpenses = input.expensesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const match = line.match(/^(.*?)[\s:=-]+(\d+(?:\.\d+)?)\s*$/);
          if (match) {
            return { category: match[1].trim() || 'Expense', amount: Number(match[2]) };
          }
          const num = parseFloat(line.replace(/[^\d.]/g, ''));
          return { category: line.replace(/[\d.]/g, '').trim() || 'Item', amount: Number.isFinite(num) ? num : 0 };
        });

      const items = parsedExpenses.length
        ? parsedExpenses
        : [
            { category: 'Housing / Rent', amount: 1200 },
            { category: 'Groceries', amount: 400 },
            { category: 'Utilities & Internet', amount: 150 },
            { category: 'Transport', amount: 120 },
          ];

      const totalExpenses = items.reduce((sum, item) => sum + item.amount, 0);
      const balance = income - totalExpenses;
      const savingsPct = income > 0 ? Math.round((balance / income) * 100) : 0;

      const tableRows = items.map((i) => [
        i.category,
        `${curr}${i.amount.toLocaleString()}`,
        income > 0 ? `${((i.amount / income) * 100).toFixed(1)}%` : '—',
      ]);
      tableRows.push(['Total Expenses', `${curr}${totalExpenses.toLocaleString()}`, income > 0 ? `${((totalExpenses / income) * 100).toFixed(1)}%` : '—']);
      tableRows.push(['Net Balance / Savings', `${curr}${balance.toLocaleString()}`, `${savingsPct}%`]);

      const csv = [
        ['Category', 'Amount', 'Share of Income'].join(','),
        ...tableRows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')),
      ].join('\n');

      const md = [
        `# Monthly Budget Planner`,
        `**Monthly Income:** ${curr}${income.toLocaleString()}`,
        '',
        '| Category | Amount | % of Income |',
        '| --- | --- | --- |',
        ...tableRows.map((r) => `| ${r.join(' | ')} |`),
      ].join('\n');

      return {
        summary: `Monthly budget calculated: ${curr}${totalExpenses.toLocaleString()} expenses vs ${curr}${income.toLocaleString()} income (${savingsPct}% saved).`,
        outputText: md,
        previewTitle: 'Monthly Budget Summary',
        previewSubtitle: `Income: ${curr}${income.toLocaleString()} · Net Balance: ${curr}${balance.toLocaleString()}`,
        previewBlocks: [
          {
            type: 'table',
            headers: ['Category', 'Amount', '% of Income'],
            rows: tableRows,
          },
        ],
        metrics: [
          { label: 'Income', value: `${curr}${income.toLocaleString()}` },
          { label: 'Expenses', value: `${curr}${totalExpenses.toLocaleString()}` },
          { label: 'Balance', value: `${curr}${balance.toLocaleString()}` },
          { label: 'Savings Rate', value: `${savingsPct}%` },
        ],
        downloadBlob: new Blob([csv], { type: 'text/csv;charset=utf-8' }),
        downloadFilename: 'monthly-budget-planner.csv',
      };
    }

    default:
      throw new Error(`Notion tool "${slug}" is not configured.`);
  }
}
