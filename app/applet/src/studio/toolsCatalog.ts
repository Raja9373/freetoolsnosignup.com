import type { LangCode } from './i18n';

export type StudioId = 'pdf' | 'image' | 'video' | 'audio' | 'writing' | 'converter' | 'calculator' | 'dev' | 'business' | 'fun';
export type WritingGroup = 'writing' | 'seo' | 'text' | 'social';

export interface StudioTool {
  slug: string;
  studio: StudioId;
  name: string;
  hiName: string;
  shortDesc: string;
  hiShortDesc: string;
  icon: string;
  inputMode: 'file' | 'files' | 'text' | 'form' | 'recorder';
  accept?: string;
  multiple?: boolean;
  group?: string;
  keywords: string[];
}

export const STUDIO_TOOL_COUNTS: Record<StudioId, number> = {
  pdf: 37,
  image: 51,
  video: 45,
  audio: 25,
  writing: 61,
  converter: 50,
  calculator: 65,
  dev: 40,
  business: 45,
  fun: 36,
};

export async function getToolsByStudio(studio: StudioId): Promise<StudioTool[]> {
  if (studio === 'pdf') {
    const mod = await import('./pdf-tools');
    return mod.PDF_TOOLS;
  }
  if (studio === 'image') {
    const mod = await import('./image-tools');
    return mod.IMAGE_TOOLS;
  }
  if (studio === 'video') {
    const mod = await import('./video-tools');
    return mod.VIDEO_TOOLS;
  }
  if (studio === 'audio') {
    const mod = await import('./audio-tools');
    return mod.AUDIO_TOOLS;
  }
  if (studio === 'writing') {
    const mod = await import('./writing-tools');
    return mod.WRITING_TOOLS;
  }
  if (studio === 'converter') {
    const mod = await import('./converter-tools');
    return mod.CONVERTER_TOOLS;
  }
  if (studio === 'calculator') {
    const mod = await import('./calculator-tools');
    return mod.CALCULATOR_TOOLS;
  }
  if (studio === 'dev') {
    const mod = await import('./dev-tools');
    return mod.DEV_TOOLS;
  }
  if (studio === 'business') {
    const mod = await import('./business-tools');
    return mod.BUSINESS_TOOLS;
  }
  if (studio === 'fun') {
    const mod = await import('./fun-tools');
    return mod.FUN_TOOLS;
  }
  return [];
}

export async function getToolBySlug(slug: string): Promise<StudioTool | undefined> {
  for (const studio of ['pdf', 'image', 'video', 'audio', 'writing', 'converter', 'calculator', 'dev', 'business', 'fun'] as StudioId[]) {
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
