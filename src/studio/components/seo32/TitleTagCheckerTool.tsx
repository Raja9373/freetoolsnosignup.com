import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Globe, Search, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './seo32Export';

const DEFAULT_TITLE = 'Free Online SEO Tools — No Signup Required | FreeToolsNoSignup';
const DEFAULT_URL = 'https://www.freetoolsnosignup.com/tool/title-tag-checker';

type TitleStatus = 'Too Short' | 'Good' | 'Too Long';

export const TitleTagCheckerTool: React.FC = () => {
  const [title, setTitle] = useState<string>(DEFAULT_TITLE);
  const [previewUrl, setPreviewUrl] = useState<string>(DEFAULT_URL);
  const [copied, setCopied] = useState<boolean>(false);

  const metrics = useMemo(() => {
    const trimmed = title.trim();
    const chars = title.length;
    const trimmedChars = trimmed.length;
    const pixels = Math.round(chars * 6);
    const words = trimmed ? trimmed.split(/\s+/).length : 0;

    let status: TitleStatus = 'Good';
    if (trimmedChars < 30) status = 'Too Short';
    else if (trimmedChars > 60) status = 'Too Long';

    const serpTitle =
      chars > 60 ? `${title.slice(0, 57).trimEnd()}...` : title || 'Your Page Title Appears Here';

    return { chars, trimmedChars, pixels, words, status, serpTitle };
  }, [title]);

  useEffect(() => {
    setCopied(false);
  }, [title, previewUrl]);

  const buildReport = () =>
    [
      'TITLE TAG CHECKER REPORT',
      `Title: ${title}`,
      `Character Length: ${metrics.chars} chars`,
      `Estimated Pixel Width (chars × 6): ${metrics.pixels}px (recommended <= 360–580px / 30–60 chars)`,
      `Word Count: ${metrics.words}`,
      `Status: ${metrics.status}`,
      `SERP Display Preview: ${metrics.serpTitle}`,
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(title || buildReport());
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile('title-tag-report.txt', buildReport());
  };

  const badgeClass =
    metrics.status === 'Good'
      ? 'bg-[#16A34A]/15 text-[#15803D] border-[#16A34A]/30'
      : metrics.status === 'Too Short'
        ? 'bg-amber-100 text-amber-800 border-amber-300'
        : 'bg-red-100 text-red-700 border-red-300';

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Search className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">SEO Title Tag Length &amp; SERP Checker</h2>
              <p className="text-xs text-slate-500">Live character count, pixel estimate (chars × 6), and Google SERP preview</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTitle('')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Title'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .txt
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="title-tag-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Page Title Tag
            </label>
            <input
              id="title-tag-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter your SEO page title (recommended 30–60 chars)..."
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="title-url-input" className="mb-1 block text-xs font-medium text-slate-600">
              Display URL for SERP Preview (optional)
            </label>
            <input
              id="title-url-input"
              type="text"
              value={previewUrl}
              onChange={(e) => setPreviewUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-700 focus:border-[#0A1633] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Character Count</p>
            <p data-testid="title-chars" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {metrics.chars}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">Target: 30–60 chars</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Pixel Estimate</p>
            <p data-testid="title-pixels" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {metrics.pixels}px
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">chars × 6px</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Word Count</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0A1633]">{metrics.words}</p>
            <p className="mt-0.5 text-[11px] text-slate-500">Keywords in title</p>
          </div>
          <div className={`rounded-xl border p-4 ${badgeClass}`}>
            <p className="text-xs font-semibold opacity-80">SEO Length Status</p>
            <p data-testid="title-status" className="mt-1 text-2xl font-extrabold">
              {metrics.status}
            </p>
            <p className="mt-0.5 text-[11px]">
              {metrics.status === 'Good'
                ? 'Fits desktop & mobile SERPs'
                : metrics.status === 'Too Short'
                  ? 'Add descriptive keywords'
                  : 'May truncate past 60 chars'}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
          Live Google SERP Preview
        </p>
        <div className="max-w-2xl rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Globe className="h-4 w-4 text-slate-400" />
            <span className="truncate">{previewUrl || 'https://example.com/page'}</span>
          </div>
          <p
            data-testid="title-serp-preview"
            className="mt-1.5 text-xl font-medium leading-snug text-[#1a0dab]"
          >
            {metrics.serpTitle}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            This live snippet simulates how search engines render your page title alongside your canonical URL and meta description.
          </p>
        </div>
      </div>
    </div>
  );
};
