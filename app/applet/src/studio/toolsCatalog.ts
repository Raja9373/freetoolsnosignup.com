import type { LangCode } from './i18n';

export type StudioId = 'pdf' | 'writing' | 'gif' | 'notion';
export type WritingGroup = 'writing' | 'seo' | 'text' | 'social';
export type ToolInputMode = 'file' | 'files' | 'text' | 'form' | 'recorder';

export interface StudioTool {
  slug: string;
  studio: StudioId;
  group?: WritingGroup;
  name: string;
  hiName: string;
  shortDesc: string;
  hiShortDesc: string;
  icon: string;
  inputMode: ToolInputMode;
  accept?: string;
  multiple?: boolean;
  keywords: string[];
}

export const STUDIO_TOOL_COUNTS: Record<StudioId, number> = {
  pdf: 37,
  writing: 61,
  gif: 51,
  notion: 11,
};

export async function getToolsByStudio(studio: StudioId): Promise<StudioTool[]> {
  if (studio === 'pdf') {
    const mod = await import('./pdf-tools');
    return mod.PDF_TOOLS;
  }
  if (studio === 'gif') {
    const mod = await import('./video-tools');
    return mod.VIDEO_TOOLS;
  }
  if (studio === 'writing') {
    const mod = await import('./writing-tools');
    return mod.WRITING_TOOLS;
  }
  if (studio === 'notion') {
    const mod = await import('./converter-tools');
    return mod.CONVERTER_TOOLS;
  }
  return [];
}

export async function getToolBySlug(slug: string): Promise<StudioTool | undefined> {
  for (const studio of ['pdf', 'gif', 'writing', 'notion'] as StudioId[]) {
    const tools = await getToolsByStudio(studio);
    const found = tools.find((t) => t.slug === slug);
    if (found) return found;
  }
  return undefined;
}

export function getLocalizedToolName(tool: StudioTool, lang: LangCode): string {
  if (lang === 'hi' && tool.hiName) return tool.hiName;
  return tool.name;
}

export function getLocalizedToolDesc(tool: StudioTool, lang: LangCode): string {
  if (lang === 'hi' && tool.hiShortDesc) return tool.hiShortDesc;
  return tool.shortDesc;
}
