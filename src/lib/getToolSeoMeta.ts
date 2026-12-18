import batch2Data from '../data/seo-templates-batch2.json';
import { getToolSEOData } from '../data/toolSEOContent';

export interface SeoMetaResult {
  title: string;
  description: string;
  canonicalUrl: string;
  hreflang: Record<string, string>;
}

export function getToolSeoMeta(slug: string, locale: string = 'en'): SeoMetaResult {
  const supportedLocales = batch2Data.locales || ['en', 'es', 'de', 'fr', 'tr', 'ha'];
  const activeLocale = supportedLocales.includes(locale) ? locale : 'en';

  const toolBatch2 = (batch2Data.tools as Record<string, any>)[slug];

  let title = '';
  let description = '';

  if (toolBatch2) {
    const localeData = toolBatch2[activeLocale] || toolBatch2['en'];
    if (localeData) {
      title = localeData.title;
      description = localeData.description;
    }
  }

  if (!title || !description) {
    const fallbackSeo = getToolSEOData(slug);
    title = fallbackSeo.title;
    description = fallbackSeo.description;
  }

  const baseUrl = 'https://www.freetoolsnosignup.com';
  const canonicalUrl = `${baseUrl}/tool/${slug}`;

  const hreflang: Record<string, string> = {};
  supportedLocales.forEach((loc) => {
    hreflang[loc] = `${baseUrl}/tool/${slug}`;
  });
  hreflang['x-default'] = `${baseUrl}/tool/${slug}`;

  return {
    title,
    description,
    canonicalUrl,
    hreflang,
  };
}
