import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Upload } from 'lucide-react';
import { downloadTextFile } from './seo25Export';

const DEFAULT_TITLE = 'Free Browser Tools — No Signup Required';
const DEFAULT_DESC =
  'Convert PDFs, compress images, format code, and test SEO tags 100% locally in your browser with instant downloads.';
const DEFAULT_URL = 'https://www.freetoolsnosignup.com/';
const DEFAULT_IMAGE = 'https://www.freetoolsnosignup.com/og-preview.png';

function escapeAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function extractDomain(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, '');
  } catch {
    return 'example.com';
  }
}

export const OpenGraphPreviewTool: React.FC = () => {
  const [title, setTitle] = useState(DEFAULT_TITLE);
  const [description, setDescription] = useState(DEFAULT_DESC);
  const [url, setUrl] = useState(DEFAULT_URL);
  const [imageUrl, setImageUrl] = useState(DEFAULT_IMAGE);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const displayImage = uploadedPreviewUrl || imageUrl;
  const domain = useMemo(() => extractDomain(url), [url]);

  const metaSnippet = useMemo(() => {
    const safeTitle = escapeAttr(title.trim());
    const safeDesc = escapeAttr(description.trim());
    const safeUrl = escapeAttr(url.trim());
    const safeImg = escapeAttr(imageUrl.trim());
    return [
      `<!-- Primary Meta Tags -->`,
      `<title>${safeTitle}</title>`,
      `<meta name="title" content="${safeTitle}" />`,
      `<meta name="description" content="${safeDesc}" />`,
      ``,
      `<!-- Open Graph / Facebook / LinkedIn -->`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:url" content="${safeUrl}" />`,
      `<meta property="og:title" content="${safeTitle}" />`,
      `<meta property="og:description" content="${safeDesc}" />`,
      `<meta property="og:image" content="${safeImg}" />`,
      ``,
      `<!-- Twitter / X -->`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:url" content="${safeUrl}" />`,
      `<meta name="twitter:title" content="${safeTitle}" />`,
      `<meta name="twitter:description" content="${safeDesc}" />`,
      `<meta name="twitter:image" content="${safeImg}" />`,
    ].join('\n');
  }, [title, description, url, imageUrl]);

  useEffect(() => {
    setCopied(false);
  }, [metaSnippet]);

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(metaSnippet);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    downloadTextFile('open-graph-meta.html', metaSnippet + '\n', 'text/html;charset=utf-8');
  };

  const titleOver = title.length > 60;
  const descOver = description.length > 155;

  const CardImageBox: React.FC<{ aspectClass: string }> = ({ aspectClass }) => (
    <div className={`${aspectClass} w-full bg-[#0A1633] relative overflow-hidden flex items-center justify-center`}>
      {displayImage ? (
        <img
          src={displayImage}
          alt={title || 'Open Graph preview'}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
      ) : null}
      <span className="absolute inset-0 pointer-events-none flex items-center justify-center text-[11px] font-mono text-white/40 px-4 text-center -z-0">
        {domain} · 1200×630 OG Preview
      </span>
    </div>
  );

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#0A1633]">OG Title</span>
            <span
              data-testid="og-title-count"
              className={titleOver ? 'text-red-600' : 'text-[#16A34A]'}
            >
              {title.length} / 60 {titleOver ? '(Too long)' : 'OK'}
            </span>
          </div>
          <input
            type="text"
            aria-label="OG Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Page title (recommended ≤ 60 chars)"
            className="w-full h-10 px-3.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633]"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-bold text-[#0A1633]">Canonical Page URL</span>
          <input
            type="url"
            aria-label="OG URL"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/article"
            className="w-full h-10 px-3.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-xs text-[#0A1633]"
          />
        </label>

        <label className="md:col-span-2 block space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#0A1633]">OG Description</span>
            <span
              data-testid="og-desc-count"
              className={descOver ? 'text-red-600' : 'text-[#16A34A]'}
            >
              {description.length} / 155 {descOver ? '(Too long)' : 'OK'}
            </span>
          </div>
          <textarea
            rows={2}
            aria-label="OG Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Compelling social share summary (recommended ≤ 155 chars)"
            className="w-full p-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633]"
          />
        </label>

        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <label className="sm:col-span-8 block space-y-1.5">
            <span className="text-xs font-bold text-[#0A1633]">Image URL (1200×630 recommended)</span>
            <input
              type="url"
              aria-label="OG Image URL"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                setUploadedPreviewUrl(null);
              }}
              placeholder="https://example.com/og-image.png"
              className="w-full h-10 px-3.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-xs text-[#0A1633]"
            />
          </label>
          <div className="sm:col-span-4 flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadImage}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-10 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] hover:bg-[#0A1633] hover:text-[#E5C158] text-xs font-bold text-[#0A1633] cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Preview Image</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Social Card Previews: Facebook + Twitter/X + LinkedIn */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Facebook Card */}
        <div data-testid="og-preview-facebook" className="space-y-1.5">
          <p className="text-xs font-bold text-[#0A1633]/70 uppercase tracking-wide">Facebook Preview</p>
          <div className="rounded-xl border border-[#0A1633]/15 overflow-hidden bg-[#F0F2F5]">
            <CardImageBox aspectClass="aspect-[1.91/1]" />
            <div className="p-3 space-y-0.5">
              <p className="text-[11px] uppercase tracking-wide text-[#65676B] truncate">{domain}</p>
              <p className="text-sm font-bold text-[#050505] line-clamp-2 leading-snug">
                {title || 'Untitled Page'}
              </p>
              <p className="text-xs text-[#65676B] line-clamp-2">{description || 'No description provided.'}</p>
            </div>
          </div>
        </div>

        {/* Twitter / X Card */}
        <div data-testid="og-preview-twitter" className="space-y-1.5">
          <p className="text-xs font-bold text-[#0A1633]/70 uppercase tracking-wide">Twitter / X Preview</p>
          <div className="rounded-2xl border border-[#0A1633]/15 overflow-hidden bg-white">
            <CardImageBox aspectClass="aspect-[1.91/1]" />
            <div className="p-3 space-y-0.5 border-t border-[#0A1633]/10">
              <p className="text-xs text-[#536471] truncate">{domain}</p>
              <p className="text-sm font-bold text-[#0F1419] line-clamp-1">
                {title || 'Untitled Page'}
              </p>
              <p className="text-xs text-[#536471] line-clamp-2">{description || 'No description provided.'}</p>
            </div>
          </div>
        </div>

        {/* LinkedIn Card */}
        <div data-testid="og-preview-linkedin" className="space-y-1.5">
          <p className="text-xs font-bold text-[#0A1633]/70 uppercase tracking-wide">LinkedIn Preview</p>
          <div className="rounded-lg border border-[#0A1633]/15 overflow-hidden bg-[#EEF3F8]">
            <CardImageBox aspectClass="aspect-[1.91/1]" />
            <div className="p-3 space-y-1">
              <p className="text-sm font-semibold text-[#000000]/90 line-clamp-2 leading-snug">
                {title || 'Untitled Page'}
              </p>
              <p className="text-[11px] text-[#000000]/60 truncate">{domain}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Meta Tag HTML Output */}
      <label className="block space-y-2">
        <span className="text-sm font-bold text-[#0A1633]">Generated Meta Tags HTML</span>
        <textarea
          rows={10}
          readOnly
          aria-label="Open Graph Meta Tags"
          data-testid="og-meta-output"
          value={metaSnippet}
          spellCheck={false}
          className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#0A1633] text-[#FAF8F3] font-mono text-xs leading-relaxed"
        />
      </label>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Meta Tags Copied' : 'Copy Meta Tags'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .html Snippet</span>
        </button>
      </div>
    </div>
  );
};
