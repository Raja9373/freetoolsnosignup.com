declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export type ToolAnalyticsEvent = 'tool_opened' | 'file_uploaded' | 'file_downloaded';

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
