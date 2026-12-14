import React, { useEffect, useMemo, useState } from 'react';
import { Check, CheckSquare, Copy, Download, Gauge } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './seo32Export';

interface ChecklistItem {
  id: string;
  category: string;
  title: string;
  impact: 'High' | 'Medium';
}

const SPEED_ITEMS: ChecklistItem[] = [
  { id: 'img-compress', category: 'Media', title: 'Compress images and convert to WebP / AVIF', impact: 'High' },
  { id: 'img-dimensions', category: 'Media', title: 'Set explicit width & height attributes on all images (prevent CLS)', impact: 'High' },
  { id: 'lazy-load', category: 'Media', title: 'Add loading="lazy" to below-the-fold images and iframes', impact: 'Medium' },
  { id: 'minify-css-js', category: 'Assets', title: 'Minify CSS and JavaScript bundles in production', impact: 'High' },
  { id: 'remove-unused-js', category: 'Assets', title: 'Tree-shake and defer non-critical third-party JavaScript', impact: 'High' },
  { id: 'critical-css', category: 'Rendering', title: 'Inline critical above-the-fold CSS or avoid render-blocking links', impact: 'Medium' },
  { id: 'compression', category: 'Server', title: 'Enable Brotli or Gzip text compression on server/CDN', impact: 'High' },
  { id: 'cache-headers', category: 'Server', title: 'Set long-lived Cache-Control headers for static hashed assets', impact: 'High' },
  { id: 'cdn', category: 'Network', title: 'Serve static assets through a global edge CDN', impact: 'High' },
  { id: 'preload-lcp', category: 'Rendering', title: 'Preload the Largest Contentful Paint (LCP) hero image or font', impact: 'Medium' },
  { id: 'font-swap', category: 'Typography', title: 'Use font-display: swap and self-host WOFF2 web fonts', impact: 'Medium' },
  { id: 'http2-3', category: 'Network', title: 'Enable HTTP/2 or HTTP/3 multiplexing over HTTPS', impact: 'Medium' },
  { id: 'preconnect', category: 'Network', title: 'Add rel="preconnect" for critical third-party origins', impact: 'Medium' },
  { id: 'ttfb', category: 'Server', title: 'Keep server Time to First Byte (TTFB) under 200ms', impact: 'High' },
  { id: 'dom-size', category: 'Rendering', title: 'Keep DOM node count lean (< 1,500 elements) for fast style calc', impact: 'Medium' },
];

export const PageSpeedChecklistTool: React.FC = () => {
  const [checkedIds, setCheckedIds] = useState<Set<string>>(
    () => new Set(['img-compress', 'minify-css-js', 'compression']),
  );
  const [copied, setCopied] = useState<boolean>(false);

  const stats = useMemo(() => {
    const total = SPEED_ITEMS.length;
    const completed = SPEED_ITEMS.filter((i) => checkedIds.has(i.id));
    const remaining = SPEED_ITEMS.filter((i) => !checkedIds.has(i.id));
    const scorePct = Math.round((completed.length / total) * 100);
    return { total, completed, remaining, scorePct };
  }, [checkedIds]);

  useEffect(() => {
    setCopied(false);
  }, [checkedIds]);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const buildChecklistText = () =>
    [
      'PAGE SPEED OPTIMIZATION CHECKLIST',
      `Completion Score: ${stats.scorePct}% (${stats.completed.length}/${stats.total} completed)`,
      '',
      ...SPEED_ITEMS.map(
        (item) => `[${checkedIds.has(item.id) ? 'x' : ' '}] (${item.category} - ${item.impact}) ${item.title}`,
      ),
      '',
      `Remaining Tasks (${stats.remaining.length}):`,
      ...stats.remaining.map((r, i) => `${i + 1}. ${r.title}`),
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildChecklistText());
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile('page-speed-checklist.txt', buildChecklistText());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Gauge className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Interactive Page Speed Checklist (15 Checks)</h2>
              <p className="text-xs text-slate-500">Live score = checked / 15 • Tracks remaining Core Web Vitals optimizations</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCheckedIds(new Set(SPEED_ITEMS.map((i) => i.id)))}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#16A34A] hover:bg-slate-50"
            >
              Check All
            </button>
            <button
              type="button"
              onClick={() => setCheckedIds(new Set())}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Checklist'}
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

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Checklist Score</p>
            <p data-testid="ps-score" className="mt-1 text-3xl font-extrabold text-[#E5C158]">
              {stats.scorePct}%
            </p>
            <p className="mt-0.5 text-xs text-slate-300">
              {stats.completed.length} of {stats.total} completed
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Completed Items</p>
            <p className="mt-1 text-2xl font-extrabold text-[#16A34A]">{stats.completed.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Remaining Tasks</p>
            <p data-testid="ps-remaining-count" className="mt-1 text-2xl font-extrabold text-amber-600">
              {stats.remaining.length}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {SPEED_ITEMS.map((item) => {
            const isChecked = checkedIds.has(item.id);
            return (
              <label
                key={item.id}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                  isChecked
                    ? 'border-[#16A34A]/30 bg-[#16A34A]/5'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleItem(item.id)}
                    className="h-4 w-4 rounded accent-[#16A34A]"
                  />
                  <span
                    className={`text-sm font-medium ${
                      isChecked ? 'text-slate-500 line-through' : 'text-[#0A1633]'
                    }`}
                  >
                    {item.title}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {item.category}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                      item.impact === 'High'
                        ? 'bg-[#0A1633] text-[#E5C158]'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {item.impact}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {stats.remaining.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <CheckSquare className="h-4 w-4 text-amber-600" />
            <h3 className="text-sm font-bold text-[#0A1633]">
              Remaining Priority Tasks ({stats.remaining.length})
            </h3>
          </div>
          <ul className="list-disc space-y-1.5 pl-5 text-xs text-slate-700">
            {stats.remaining.map((r) => (
              <li key={r.id}>
                <strong>[{r.impact}]</strong> {r.title}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
