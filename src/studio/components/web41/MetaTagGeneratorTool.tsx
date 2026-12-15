import React, { useMemo, useState } from 'react';
import { Check, Code2, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, escapeHtmlAttr } from './web41Export';

export const MetaTagGeneratorTool: React.FC = () => {
  const [title, setTitle] = useState<string>('Free Online Web & Productivity Tools');
  const [description, setDescription] = useState<string>(
    'Fast, private browser-side calculators, code generators, and converters with zero uploads required.',
  );
  const [keywords, setKeywords] = useState<string>('web tools, css generator, html meta tags, browser utilities');
  const [author, setAuthor] = useState<string>('Editorial Team');
  const [ogTitle, setOgTitle] = useState<string>('Free Online Web & Productivity Tools');
  const [ogImage, setOgImage] = useState<string>('https://example.com/images/social-card.png');
  const [robots, setRobots] = useState<string>('index, follow');
  const [copied, setCopied] = useState<boolean>(false);

  const metaSnippet = useMemo(() => {
    const lines = [
      '<!-- Primary SEO Meta Tags -->',
      '<meta charset="UTF-8" />',
      '<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    ];
    if (title.trim()) {
      lines.push(`<title>${escapeHtmlAttr(title.trim())}</title>`);
      lines.push(`<meta name="title" content="${escapeHtmlAttr(title.trim())}" />`);
    }
    if (description.trim()) {
      lines.push(`<meta name="description" content="${escapeHtmlAttr(description.trim())}" />`);
    }
    if (keywords.trim()) {
      lines.push(`<meta name="keywords" content="${escapeHtmlAttr(keywords.trim())}" />`);
    }
    if (author.trim()) {
      lines.push(`<meta name="author" content="${escapeHtmlAttr(author.trim())}" />`);
    }
    lines.push(`<meta name="robots" content="${escapeHtmlAttr(robots)}" />`);

    lines.push('', '<!-- Open Graph / Social Meta Tags -->');
    lines.push('<meta property="og:type" content="website" />');
    if ((ogTitle || title).trim()) {
      lines.push(`<meta property="og:title" content="${escapeHtmlAttr((ogTitle || title).trim())}" />`);
    }
    if (description.trim()) {
      lines.push(`<meta property="og:description" content="${escapeHtmlAttr(description.trim())}" />`);
    }
    if (ogImage.trim()) {
      lines.push(`<meta property="og:image" content="${escapeHtmlAttr(ogImage.trim())}" />`);
    }

    return lines.join('\n');
  }, [title, description, keywords, author, ogTitle, ogImage, robots]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(metaSnippet);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    downloadTextFile('meta-tags-snippet.html', `${metaSnippet}\n`, 'text/html;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Code2 className="w-5 h-5 text-indigo-600" />
            HTML SEO & Open Graph Meta Tag Generator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Fill in page title, meta description, keywords, author, and Open Graph fields to generate properly escaped HTML meta tags.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between text-xs font-semibold uppercase text-slate-600 mb-1">
              <label htmlFor="mt-title">Page Title</label>
              <span className="font-mono text-indigo-700">{title.length} chars</span>
            </div>
            <input
              id="mt-title"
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
            <label htmlFor="mt-author" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Author
            </label>
            <input
              id="mt-author"
              type="text"
              value={author}
              onChange={(e) => {
                setAuthor(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <div className="flex justify-between text-xs font-semibold uppercase text-slate-600 mb-1">
              <label htmlFor="mt-desc">Meta Description</label>
              <span className="font-mono text-indigo-700">{description.length} chars</span>
            </div>
            <textarea
              id="mt-desc"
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
            <label htmlFor="mt-keywords" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Keywords (Comma Separated)
            </label>
            <input
              id="mt-keywords"
              type="text"
              value={keywords}
              onChange={(e) => {
                setKeywords(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="mt-robots" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Robots Directive
            </label>
            <select
              id="mt-robots"
              value={robots}
              onChange={(e) => {
                setRobots(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900"
            >
              <option value="index, follow">index, follow</option>
              <option value="noindex, follow">noindex, follow</option>
              <option value="index, nofollow">index, nofollow</option>
              <option value="noindex, nofollow">noindex, nofollow</option>
            </select>
          </div>

          <div>
            <label htmlFor="mt-ogtitle" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              OG Title (Social Share Title)
            </label>
            <input
              id="mt-ogtitle"
              type="text"
              value={ogTitle}
              onChange={(e) => {
                setOgTitle(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="mt-ogimg" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              OG Image URL
            </label>
            <input
              id="mt-ogimg"
              type="url"
              value={ogImage}
              onChange={(e) => {
                setOgImage(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Live HTML Meta Tags Code
          </span>
          <pre className="whitespace-pre-wrap font-mono text-xs bg-slate-900 text-sky-300 rounded-xl p-4 overflow-x-auto leading-relaxed">
            {metaSnippet}
          </pre>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Meta Tags' : 'Copy All Tags'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download .html Snippet
          </button>
        </div>
      </div>
    </div>
  );
};
