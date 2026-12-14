import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Copy, Download, Heading, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './seo32Export';

interface HeadingItem {
  level: number;
  text: string;
}

const DEFAULT_HTML_OR_MD = `<h1>Complete Technical SEO Audit Guide</h1>
<h2>1. Crawlability & Indexing</h2>
<h3>XML Sitemaps & Robots.txt</h3>
<h2>2. On-Page Hierarchy</h2>
<h4>Skipped H3 directly to H4 Example</h4>`;

function extractHeadings(source: string): HeadingItem[] {
  const trimmed = source.trim();
  if (!trimmed) return [];

  // Detect HTML headings if HTML tags exist
  if (/<h[1-6][\s>]/i.test(trimmed)) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(trimmed, 'text/html');
    const nodes = doc.querySelectorAll('h1, h2, h3, h4, h5, h6');
    return Array.from(nodes).map((el) => ({
      level: Number(el.tagName.slice(1)),
      text: (el.textContent ?? '').trim() || '(Empty heading)',
    }));
  }

  // Fallback to Markdown # headings
  const items: HeadingItem[] = [];
  for (const line of trimmed.split(/\r?\n/)) {
    const match = /^(#{1,6})\s+(.+?)\s*#*$/.exec(line.trim());
    if (match) {
      items.push({ level: match[1].length, text: match[2].trim() });
    }
  }
  return items;
}

export const HeadingCheckerTool: React.FC = () => {
  const [input, setInput] = useState<string>(DEFAULT_HTML_OR_MD);
  const [copied, setCopied] = useState<boolean>(false);

  const analysis = useMemo(() => {
    const items = extractHeadings(input);
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    for (const h of items) {
      counts[h.level] = (counts[h.level] ?? 0) + 1;
    }

    const warnings: string[] = [];
    if (items.length > 0 && counts[1] === 0) {
      warnings.push('No H1 heading found. Every page should have one clear H1.');
    }
    if (counts[1] > 1) {
      warnings.push(`Multiple H1 headings detected (${counts[1]}). Prefer a single primary H1.`);
    }

    for (let i = 1; i < items.length; i++) {
      const prev = items[i - 1].level;
      const curr = items[i].level;
      if (curr > prev + 1) {
        warnings.push(
          `Skipped heading level: H${prev} → H${curr} ("${items[i].text.slice(0, 40)}").`,
        );
      }
    }

    return { items, counts, warnings };
  }, [input]);

  useEffect(() => {
    setCopied(false);
  }, [input]);

  const buildReport = () => {
    const lines = [
      'HEADING STRUCTURE & H1–H6 AUDIT REPORT',
      `Total Headings: ${analysis.items.length}`,
      `Counts: H1=${analysis.counts[1]}, H2=${analysis.counts[2]}, H3=${analysis.counts[3]}, H4=${analysis.counts[4]}, H5=${analysis.counts[5]}, H6=${analysis.counts[6]}`,
      `Warnings (${analysis.warnings.length}): ${analysis.warnings.length > 0 ? analysis.warnings.join(' | ') : 'None'}`,
      '',
      '--- Heading Hierarchy Tree ---',
      ...analysis.items.map((h) => `${'  '.repeat(h.level - 1)}[H${h.level}] ${h.text}`),
    ];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile('heading-hierarchy-report.txt', buildReport());
  };

  const indentClasses = ['pl-0', 'pl-5', 'pl-10', 'pl-14', 'pl-20', 'pl-24'];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Heading className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Heading Structure (H1–H6) Checker</h2>
              <p className="text-xs text-slate-500">Extracts HTML or Markdown headings, flags skipped levels, multiple H1s, or missing H1</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setInput('')}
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
              {copied ? 'Copied' : 'Copy Report'}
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

        <label htmlFor="heading-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
          Paste HTML (&lt;h1&gt;..&lt;h6&gt;) or Markdown (# Heading)
        </label>
        <textarea
          id="heading-input"
          rows={7}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="<h1>Main Title</h1><h2>Section</h2>"
          className="w-full rounded-xl border border-slate-300 p-3.5 font-mono text-xs leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
        />

        <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-6">
          {[1, 2, 3, 4, 5, 6].map((lvl) => (
            <div key={lvl} className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3 text-center">
              <p className="text-xs font-bold text-slate-500">H{lvl}</p>
              <p data-testid={`heading-h${lvl}-count`} className="mt-0.5 text-xl font-extrabold text-[#0A1633]">
                {analysis.counts[lvl]}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5 space-y-2" data-testid="heading-warnings">
          {analysis.items.length === 0 ? null : analysis.warnings.length === 0 ? (
            <div className="flex items-center gap-2 rounded-xl border border-[#16A34A]/25 bg-[#16A34A]/10 px-4 py-3 text-xs font-semibold text-[#15803D]">
              <CheckCircle2 className="h-4 w-4" />
              Clean heading hierarchy! Single H1 and zero skipped levels.
            </div>
          ) : (
            analysis.warnings.map((warn, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                {warn}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">
          Visual Heading Hierarchy Tree ({analysis.items.length} headings)
        </h3>
        {analysis.items.length === 0 ? (
          <p className="text-xs text-slate-500">No headings detected yet.</p>
        ) : (
          <div data-testid="heading-tree" className="space-y-2">
            {analysis.items.map((h, i) => (
              <div key={i} className={`flex items-center gap-2.5 ${indentClasses[h.level - 1]}`}>
                <span
                  className={`rounded px-2 py-0.5 font-mono text-xs font-bold ${
                    h.level === 1
                      ? 'bg-[#0A1633] text-[#E5C158]'
                      : h.level === 2
                        ? 'bg-[#16A34A]/15 text-[#15803D]'
                        : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  H{h.level}
                </span>
                <span className="text-sm font-medium text-[#0A1633]">{h.text}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
