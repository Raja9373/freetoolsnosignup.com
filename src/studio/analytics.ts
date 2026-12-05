import { STUDIO_TOOLS, getToolBySlug, type StudioId, type StudioTool } from './toolsCatalog';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export type ToolAnalyticsEvent = 'tool_opened' | 'file_uploaded' | 'file_downloaded';

const STORAGE_KEY = 'ftns_tool_clicks_v1';

// Baseline demand scores for top global search magnets
const BASELINE_POPULARITY: Record<string, number> = {
  'compress-pdf': 980,
  'merge-pdf': 940,
  'plagiarism-checker': 910,
  'pdf-to-word': 890,
  'video-to-gif': 870,
  'background-remover': 855,
  'paraphrase-tool': 840,
  'word-counter': 820,
  'jpg-to-pdf': 805,
  'meme-generator': 790,
  'qr-code-generator': 775,
  'passport-photo-maker': 760,
  'image-upscaler': 745,
  'sign-pdf': 730,
  'split-pdf': 715,
  'ai-writer': 700,
  'text-to-speech': 685,
  'notion-template-generator': 670,
  'video-compressor': 655,
  'gif-compress': 640,
};

function readClickCounts(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function incrementClickCount(slug: string, weight: number) {
  if (typeof window === 'undefined') return;
  try {
    const counts = readClickCounts();
    counts[slug] = (counts[slug] || 0) + weight;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(counts));
  } catch {
    // Ignore storage quota / privacy mode restrictions
  }
}

export function trackToolEvent(
  eventName: ToolAnalyticsEvent,
  params: {
    tool_slug: string;
    tool_name: string;
    studio: string;
    language?: string;
    file_count?: number;
    filename?: string;
  },
): void {
  if (typeof window === 'undefined') return;

  const weight = eventName === 'file_downloaded' ? 5 : eventName === 'file_uploaded' ? 3 : 1;
  incrementClickCount(params.tool_slug, weight);

  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, {
        event_category: 'Tool',
        event_label: params.tool_slug,
        ...params,
      });
    }
  } catch {
    // Ignore analytics blockers
  }
}

export function getTopPopularTools(limit = 12): StudioTool[] {
  const clicks = readClickCounts();
  return [...STUDIO_TOOLS]
    .sort((a, b) => {
      const scoreA = (BASELINE_POPULARITY[a.slug] || 100) + (clicks[a.slug] || 0) * 15;
      const scoreB = (BASELINE_POPULARITY[b.slug] || 100) + (clicks[b.slug] || 0) * 15;
      return scoreB - scoreA;
    })
    .slice(0, limit);
}

export interface TrendingSearchItem {
  keyword: string;
  slug: string;
  studio: StudioId;
}

const RAW_TRENDING_SEARCHES: TrendingSearchItem[] = [
  { keyword: 'compress pdf', slug: 'compress-pdf', studio: 'pdf' },
  { keyword: 'plagiarism checker', slug: 'plagiarism-checker', studio: 'writing' },
  { keyword: 'video to gif', slug: 'video-to-gif', studio: 'gif' },
  { keyword: 'pdf to word', slug: 'pdf-to-word', studio: 'pdf' },
  { keyword: 'paraphrase tool', slug: 'paraphrase-tool', studio: 'writing' },
  { keyword: 'background remover', slug: 'background-remover', studio: 'gif' },
  { keyword: 'word counter', slug: 'word-counter', studio: 'writing' },
  { keyword: 'meme generator', slug: 'meme-generator', studio: 'gif' },
  { keyword: 'qr code generator', slug: 'qr-code-generator', studio: 'writing' },
  { keyword: 'notion template generator', slug: 'notion-template-generator', studio: 'notion' },
];

export const TRENDING_SEARCHES: TrendingSearchItem[] = RAW_TRENDING_SEARCHES.filter((item) =>
  Boolean(getToolBySlug(item.slug)),
);
