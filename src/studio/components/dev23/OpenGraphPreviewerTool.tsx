import React, { useState } from 'react';
import { Copy, Check, Globe } from 'lucide-react';

export const OpenGraphPreviewerTool: React.FC = () => {
  const [title, setTitle] = useState('Free Online Tools Without Signup');
  const [desc, setDesc] = useState('Access 511 fast browser utilities across PDF, Writing, SEO, and Media studios.');
  const [url, setUrl] = useState('https://www.freetoolsnosignup.com');
  const [image, setImage] = useState('https://www.freetoolsnosignup.com/og-image.png');
  const [copied, setCopied] = useState(false);

  const tagsSnippet = [
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${desc}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join('\n');

  const handleCopy = async () => {
    await navigator.clipboard.writeText(tagsSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0A1633]">Open Graph &amp; Social Previewer</h2>
          <p className="text-xs text-[#0A1633]/70 mt-1">
            Preview live Google SERP, Twitter/X Cards, and Facebook Open Graph cards instantly.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] font-bold text-xs cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied' : 'Copy Meta Tags'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <span className="text-xs font-bold text-[#0A1633]">Page Title</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] text-sm text-[#0A1633]"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-bold text-[#0A1633]">Canonical URL</span>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] font-mono text-sm text-[#0A1633]"
          />
        </label>
        <label className="block space-y-1.5 md:col-span-2">
          <span className="text-xs font-bold text-[#0A1633]">Meta Description</span>
          <textarea
            rows={2}
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            className="w-full p-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] text-sm text-[#0A1633]"
          />
        </label>
      </div>

      {/* Previews */}
      <div className="space-y-4 pt-4 border-t border-[#0A1633]/10">
        <span className="text-xs font-bold uppercase tracking-wider text-[#0A1633]/60">Live Card Previews</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Twitter / X Card */}
          <div className="rounded-2xl border border-[#0A1633]/15 overflow-hidden bg-white shadow-xs">
            <div className="bg-slate-100 h-36 flex items-center justify-center text-slate-400 font-mono text-xs">
              [Social Card Image Preview]
            </div>
            <div className="p-4 space-y-1">
              <span className="text-xs font-bold text-[#0A1633]/50 uppercase">{new URL(url || 'https://example.com').hostname}</span>
              <h3 className="font-extrabold text-sm text-[#0A1633] line-clamp-1">{title}</h3>
              <p className="text-xs text-[#0A1633]/70 line-clamp-2">{desc}</p>
            </div>
          </div>

          {/* Google SERP */}
          <div className="rounded-2xl border border-[#0A1633]/15 p-4 bg-white shadow-xs space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-[#0A1633]/70">
              <Globe className="w-3.5 h-3.5 text-[#0A1633]" />
              <span className="truncate">{url}</span>
            </div>
            <h3 className="font-bold text-base text-[#1A0DAB] hover:underline cursor-pointer line-clamp-1">{title}</h3>
            <p className="text-xs text-[#4D5156] line-clamp-2 leading-relaxed">{desc}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
