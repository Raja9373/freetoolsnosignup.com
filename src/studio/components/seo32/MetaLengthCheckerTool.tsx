import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, FileText, Globe, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './seo32Export';

const DEFAULT_META =
  'Check your SEO meta description length in real time, preview Google SERP truncation at 160 characters, and copy or download clean metadata with zero signup.';
const DEFAULT_TITLE = 'Meta Description Length Checker & Live Google SERP Preview';

type MetaStatus = 'Too Short' | 'Good' | 'Truncated';

export const MetaLengthCheckerTool: React.FC = () => {
  const [meta, setMeta] = useState<string>(DEFAULT_META);
  const [pageTitle, setPageTitle] = useState<string>(DEFAULT_TITLE);
  const [copied, setCopied] = useState<boolean>(false);

  const metrics = useMemo(() => {
    const chars = meta.length;
    const trimmedLen = meta.trim().length;
    const words = meta.trim() ? meta.trim().split(/\s+/).length : 0;

    let status: MetaStatus = 'Good';
    if (trimmedLen < 110) status = 'Too Short';
    else if (trimmedLen > 160) status = 'Truncated';

    const truncated160 =
      chars > 160
        ? `${meta.slice(0, 157).trimEnd()}...`
        : meta || 'Your meta description snippet will appear here in search results.';

    return { chars, trimmedLen, words, status, truncated160 };
  }, [meta]);

  useEffect(() => {
    setCopied(false);
  }, [meta, pageTitle]);

  const buildReport = () =>
    [
      'META DESCRIPTION LENGTH REPORT',
      `Meta Description: ${meta}`,
      `Character Count: ${metrics.chars} chars`,
      `Word Count: ${metrics.words} words`,
      `Status: ${metrics.status} (Optimal: 110–160 characters)`,
      `160-Char Truncated Preview: ${metrics.truncated160}`,
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(meta || buildReport());
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile('meta-length-report.txt', buildReport());
  };

  const statusColors =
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
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Meta Description Length Checker</h2>
              <p className="text-xs text-slate-500">Too Short (&lt;110) • Good (110–160) • Truncated (&gt;160) with live 160-char SERP preview</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMeta('')}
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
              {copied ? 'Copied' : 'Copy Meta'}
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
            <label htmlFor="meta-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Meta Description
            </label>
            <textarea
              id="meta-input"
              rows={4}
              value={meta}
              onChange={(e) => setMeta(e.target.value)}
              placeholder="Write a compelling 110–160 character meta description..."
              className="w-full rounded-xl border border-slate-300 p-3.5 text-sm leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="meta-title-opt" className="mb-1 block text-xs font-medium text-slate-600">
              SERP Preview Title (optional)
            </label>
            <input
              id="meta-title-opt"
              type="text"
              value={pageTitle}
              onChange={(e) => setPageTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-700 focus:border-[#0A1633] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Character Length</p>
            <p data-testid="meta-chars" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {metrics.chars} / 160
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">{metrics.words} words</p>
          </div>
          <div className={`rounded-xl border p-4 ${statusColors}`}>
            <p className="text-xs font-semibold opacity-80">Length Status</p>
            <p data-testid="meta-status" className="mt-1 text-2xl font-extrabold">
              {metrics.status}
            </p>
            <p className="mt-0.5 text-[11px]">
              {metrics.status === 'Good'
                ? 'Ideal 110–160 char window'
                : metrics.status === 'Too Short'
                  ? 'Expand to at least 110 chars'
                  : `${metrics.chars - 160} chars over 160 limit`}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Remaining Capacity</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {metrics.chars <= 160 ? `${160 - metrics.chars} left` : `-${metrics.chars - 160} over`}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">Standard Google desktop snippet</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
          Live Google SERP Truncated Preview (160-Char Cutoff)
        </p>
        <div className="max-w-2xl rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Globe className="h-4 w-4 text-slate-400" />
            <span>https://www.freetoolsnosignup.com/tool/meta-length-checker</span>
          </div>
          <p className="mt-1 text-lg font-medium text-[#1a0dab]">{pageTitle || 'Sample Page Title'}</p>
          <p data-testid="meta-serp-preview" className="mt-1 text-sm leading-relaxed text-slate-700">
            {metrics.truncated160}
          </p>
        </div>
      </div>
    </div>
  );
};
