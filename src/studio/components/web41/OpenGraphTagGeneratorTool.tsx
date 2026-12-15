import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Share2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, escapeHtmlAttr } from './web41Export';

const OG_TYPES = ['website', 'article', 'product', 'profile', 'video.other'] as const;

export const OpenGraphTagGeneratorTool: React.FC = () => {
  const [title, setTitle] = useState<string>('Build Fast Web Tools Without Server Uploads');
  const [description, setDescription] = useState<string>(
    'Explore 400+ client-side calculators, code generators, and converters running directly in your browser.',
  );
  const [url, setUrl] = useState<string>('https://example.com/web-tools');
  const [imageUrl, setImageUrl] = useState<string>('https://example.com/og-preview.png');
  const [ogType, setOgType] = useState<(typeof OG_TYPES)[number]>('website');
  const [imgFailed, setImgFailed] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const hostname = useMemo(() => {
    try {
      return new URL(url.trim()).hostname.replace(/^www\./, '');
    } catch {
      return url.trim() || 'example.com';
    }
  }, [url]);

  const codeSnippet = useMemo(() => {
    const safeTitle = escapeHtmlAttr(title.trim());
    const safeDesc = escapeHtmlAttr(description.trim());
    const safeUrl = escapeHtmlAttr(url.trim());
    const safeImg = escapeHtmlAttr(imageUrl.trim());

    const lines = [
      '<!-- Open Graph / Facebook / LinkedIn -->',
      `<meta property="og:type" content="${escapeHtmlAttr(ogType)}" />`,
      `<meta property="og:url" content="${safeUrl}" />`,
      `<meta property="og:title" content="${safeTitle}" />`,
      `<meta property="og:description" content="${safeDesc}" />`,
    ];
    if (safeImg) {
      lines.push(`<meta property="og:image" content="${safeImg}" />`);
    }

    lines.push(
      '',
      '<!-- Twitter / X Card -->',
      '<meta name="twitter:card" content="summary_large_image" />',
      `<meta name="twitter:url" content="${safeUrl}" />`,
      `<meta name="twitter:title" content="${safeTitle}" />`,
      `<meta name="twitter:description" content="${safeDesc}" />`,
    );
    if (safeImg) {
      lines.push(`<meta name="twitter:image" content="${safeImg}" />`);
    }

    return lines.join('\n');
  }, [title, description, url, imageUrl, ogType]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(codeSnippet);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    downloadTextFile('open-graph-tags.html', `${codeSnippet}\n`, 'text/html;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Share2 className="w-5 h-5 text-indigo-600" />
            Open Graph & Twitter Card Tag Generator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Generate social sharing meta tags (og:* + twitter:*) and inspect a live link-preview card as it appears on social feeds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="og-title" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              OG Title
            </label>
            <input
              id="og-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="og-type" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Content Type (og:type)
            </label>
            <select
              id="og-type"
              value={ogType}
              onChange={(e) => {
                setOgType(e.target.value as (typeof OG_TYPES)[number]);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900"
            >
              {OG_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="og-desc" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              OG Description
            </label>
            <textarea
              id="og-desc"
              rows={2}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="og-url" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Canonical Page URL
            </label>
            <input
              id="og-url"
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="og-img" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Social Image URL (1200×630 recommended)
            </label>
            <input
              id="og-img"
              type="url"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                setImgFailed(false);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Live Social Share Card Preview */}
        <div className="space-y-1.5">
          <span className="block text-xs font-semibold uppercase text-slate-600">
            Live Social Share Card Preview
          </span>
          <div className="max-w-lg rounded-2xl border border-slate-300 overflow-hidden bg-white shadow-sm">
            <div className="h-44 bg-gradient-to-br from-indigo-600 to-sky-500 flex items-center justify-center relative overflow-hidden">
              {imageUrl.trim() && !imgFailed ? (
                <img
                  src={imageUrl.trim()}
                  alt="Open Graph preview"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center px-6 text-white">
                  <p className="text-xs font-bold uppercase tracking-widest opacity-80">1200 × 630 Social Preview</p>
                  <p className="text-base font-extrabold mt-1 line-clamp-2">{title || 'Your Page Title'}</p>
                </div>
              )}
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{hostname}</p>
              <p className="text-sm font-extrabold text-slate-900 line-clamp-2">{title || 'Page Title'}</p>
              <p className="text-xs text-slate-600 line-clamp-2">{description || 'Page description preview.'}</p>
            </div>
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Generated Open Graph + Twitter Card HTML
          </span>
          <pre className="whitespace-pre-wrap font-mono text-xs bg-slate-900 text-sky-300 rounded-xl p-4 overflow-x-auto leading-relaxed">
            {codeSnippet}
          </pre>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied OG + Twitter Tags' : 'Copy Code'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download .html
          </button>
        </div>
      </div>
    </div>
  );
};
