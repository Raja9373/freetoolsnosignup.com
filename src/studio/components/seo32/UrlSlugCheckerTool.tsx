import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Copy, Download, Link2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './seo32Export';

const SEO_STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'he',
  'in', 'is', 'it', 'its', 'of', 'on', 'or', 'that', 'the', 'to', 'was', 'were', 'will', 'with',
]);

const DEFAULT_SLUG_INPUT = 'https://example.com/How To Make The Best SEO Slug & URLs in 2026!';

function extractTargetPart(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      const path = parsed.pathname.replace(/^\/+|\/+$/g, '');
      const segments = path.split('/').filter(Boolean);
      return segments.length > 0 ? decodeURIComponent(segments[segments.length - 1]) : parsed.hostname;
    } catch {
      return trimmed;
    }
  }
  return trimmed;
}

export const UrlSlugCheckerTool: React.FC = () => {
  const [rawInput, setRawInput] = useState<string>(DEFAULT_SLUG_INPUT);
  const [removeStopwords, setRemoveStopwords] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const analysis = useMemo(() => {
    const target = extractTargetPart(rawInput);
    const hasUppercase = /[A-Z]/.test(target);
    const hasSpaces = /\s/.test(target);
    const hasSpecialChars = /[^a-zA-Z0-9\-\s_/]/.test(target);
    const hasUnderscores = /_/.test(target);

    const rawTokens = target
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    const foundStopwords = rawTokens.filter((t) => SEO_STOPWORDS.has(t));
    const slugTokens = removeStopwords
      ? rawTokens.filter((t) => !SEO_STOPWORDS.has(t))
      : rawTokens;
    const cleanSlug = (slugTokens.length > 0 ? slugTokens : rawTokens).join('-');

    let score = 100;
    const warnings: string[] = [];
    if (hasUppercase) {
      score -= 15;
      warnings.push('Contains uppercase characters (use lowercase only).');
    }
    if (hasSpaces) {
      score -= 15;
      warnings.push('Contains spaces (replace spaces with hyphens "-").');
    }
    if (hasSpecialChars) {
      score -= 15;
      warnings.push('Contains special characters that require percent-encoding.');
    }
    if (hasUnderscores) {
      score -= 10;
      warnings.push('Contains underscores ("_"); search engines prefer hyphens ("-").');
    }
    if (target.length > 60) {
      score -= 15;
      warnings.push(`Slug length (${target.length} chars) exceeds recommended 60 chars.`);
    }
    if (foundStopwords.length > 0 && !removeStopwords) {
      score -= Math.min(20, foundStopwords.length * 5);
      warnings.push(`Contains ${foundStopwords.length} SEO stopword(s): ${foundStopwords.join(', ')}.`);
    }
    if (!target) score = 0;

    return {
      target,
      cleanSlug,
      length: cleanSlug.length,
      rawLength: target.length,
      hasUppercase,
      hasSpaces,
      hasSpecialChars,
      foundStopwords,
      warnings,
      readabilityScore: Math.max(0, score),
    };
  }, [rawInput, removeStopwords]);

  useEffect(() => {
    setCopied(false);
  }, [analysis.cleanSlug]);

  const buildReport = () =>
    [
      'URL SLUG CHECKER REPORT',
      `Input Analyzed: ${analysis.target}`,
      `Clean SEO Slug: ${analysis.cleanSlug}`,
      `Clean Slug Length: ${analysis.length} chars`,
      `Readability Score: ${analysis.readabilityScore}/100`,
      `Detected Stopwords: ${analysis.foundStopwords.length > 0 ? analysis.foundStopwords.join(', ') : 'None'}`,
      `Warnings: ${analysis.warnings.length > 0 ? analysis.warnings.join(' | ') : 'None — clean slug!'}`,
    ].join('\n');

  const handleCopy = async () => {
    if (!analysis.cleanSlug) return;
    const ok = await copyTextToClipboard(analysis.cleanSlug);
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile('url-slug-report.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Link2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">URL Slug &amp; Readability Checker</h2>
              <p className="text-xs text-slate-500">Slugify URLs, detect uppercase/spaces/special chars, and strip SEO stopwords</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!analysis.cleanSlug}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100 disabled:opacity-45"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Clean Slug'}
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

        <label htmlFor="slug-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
          Paste Full URL or Draft Slug
        </label>
        <input
          id="slug-input"
          type="text"
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder="https://example.com/My Blog Post Title!"
          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
        />

        <div className="mt-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0A1633]">
            <input
              id="slug-strip-stop"
              type="checkbox"
              checked={removeStopwords}
              onChange={(e) => setRemoveStopwords(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0A1633]"
            />
            Remove English stopwords (the, and, of, in, to, for...)
          </label>
        </div>

        <div className="mt-5 rounded-xl border border-[#0A1633]/15 bg-[#0A1633] p-4 text-white">
          <p className="text-xs text-slate-300">Clean Slugified Output</p>
          <p data-testid="slug-clean" className="mt-1 break-all font-mono text-lg font-bold text-[#E5C158]">
            /{analysis.cleanSlug}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5">
            <p className="text-xs text-slate-600">Clean Length</p>
            <p data-testid="slug-len" className="mt-1 text-xl font-extrabold text-[#0A1633]">
              {analysis.length} chars
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5">
            <p className="text-xs text-slate-600">Readability Score</p>
            <p data-testid="slug-score" className="mt-1 text-xl font-extrabold text-[#16A34A]">
              {analysis.readabilityScore}/100
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5">
            <p className="text-xs text-slate-600">Stopwords Found</p>
            <p className="mt-1 text-xl font-extrabold text-[#0A1633]">{analysis.foundStopwords.length}</p>
            <p className="truncate text-[11px] text-slate-500">
              {analysis.foundStopwords.join(', ') || 'None'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5">
            <p className="text-xs text-slate-600">Warnings</p>
            <p data-testid="slug-warn-count" className="mt-1 text-xl font-extrabold text-amber-600">
              {analysis.warnings.length}
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-2">
          {analysis.warnings.length === 0 ? (
            <div className="flex items-center gap-2 rounded-xl border border-[#16A34A]/25 bg-[#16A34A]/10 px-4 py-3 text-xs font-semibold text-[#15803D]">
              <CheckCircle2 className="h-4 w-4" />
              No slug formatting warnings detected.
            </div>
          ) : (
            analysis.warnings.map((w, i) => (
              <div
                key={i}
                className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                {w}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
