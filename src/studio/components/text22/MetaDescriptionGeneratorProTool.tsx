import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { downloadTxtFile } from './text22Export';

interface MetaOption {
  label: string;
  description: string;
}

function clampMeta(raw: string, maxLen = 160): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const base = lastSpace > 90 ? sliced.slice(0, lastSpace) : sliced;
  return `${base.replace(/[.,;:\-\s]+$/, '')}.`;
}

export const MetaDescriptionGeneratorProTool: React.FC = () => {
  const [keyword, setKeyword] = useState('free invoice generator');
  const [topic, setTopic] = useState('create clean PDF invoices for freelance clients without signing up');
  const [cta, setCta] = useState('Try it free now.');
  const [copiedIdx, setCopiedIdx] = useState<number | 'all' | null>(null);

  const options = useMemo<MetaOption[]>(() => {
    const kw = keyword.trim();
    const tp = topic.trim().replace(/\.$/, '');
    const action = cta.trim() || 'Start free today.';
    if (!kw && !tp) return [];

    const kwDisplay = kw || 'this tool';
    const topicDisplay = tp || 'get fast browser-side results with zero signup';

    return [
      {
        label: 'Benefit-First SEO Snippet',
        description: clampMeta(
          `Use our ${kwDisplay} to ${topicDisplay}. Fast, accurate, and private in your browser. ${action}`,
          160,
        ),
      },
      {
        label: 'Action & Guide Snippet',
        description: clampMeta(
          `Looking for a ${kwDisplay}? Easily ${topicDisplay} in seconds with zero account required. ${action}`,
          160,
        ),
      },
      {
        label: 'Direct Value Snippet',
        description: clampMeta(
          `${kwDisplay.charAt(0).toUpperCase() + kwDisplay.slice(1)} built to ${topicDisplay}—instant results, clean exports, and full privacy. ${action}`,
          160,
        ),
      },
    ];
  }, [keyword, topic, cta]);

  useEffect(() => {
    setCopiedIdx(null);
  }, [keyword, topic, cta]);

  const handleCopyOne = async (idx: number, desc: string) => {
    try {
      await navigator.clipboard.writeText(desc);
      setCopiedIdx(idx);
    } catch {
      setCopiedIdx(null);
    }
  };

  const handleCopyAll = async () => {
    try {
      const block = options.map((o, i) => `${i + 1}. [${o.label}] (${o.description.length}/160)\n${o.description}`).join('\n\n');
      await navigator.clipboard.writeText(block);
      setCopiedIdx('all');
    } catch {
      setCopiedIdx(null);
    }
  };

  const handleDownload = () => {
    const content = [
      '=== SEO META DESCRIPTION OPTIONS (STRICTLY <= 160 CHARS) ===',
      `Focus Keyword: ${keyword.trim()}`,
      `Page Topic: ${topic.trim()}`,
      '',
      ...options.flatMap((o, i) => [
        `Option ${i + 1}: ${o.label} (${o.description.length} / 160 chars)`,
        o.description,
        '',
      ]),
    ].join('\n');
    downloadTxtFile('meta-descriptions.txt', content);
  };

  const previewSlug = (keyword.trim() || 'your-page')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[#0A1633]">Target SEO Keyword</span>
          <input
            type="text"
            aria-label="Target SEO Keyword"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. online pdf compressor"
            className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633]"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[#0A1633]">Call to Action</span>
          <select
            aria-label="Call to Action Phrase"
            value={cta}
            onChange={(e) => setCta(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633]"
          >
            <option value="Try it free now.">Try it free now.</option>
            <option value="Get started in seconds.">Get started in seconds.</option>
            <option value="Learn more today.">Learn more today.</option>
            <option value="Compare features now.">Compare features now.</option>
          </select>
        </label>
      </div>

      <label className="block space-y-1.5">
        <span className="text-sm font-bold text-[#0A1633]">Page Topic / Core Benefit</span>
        <textarea
          rows={3}
          aria-label="Page Topic Description"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Describe what the page helps visitors accomplish..."
          className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633] leading-relaxed"
        />
      </label>

      {/* 3 Generated Meta Descriptions with SERP Preview */}
      <div className="space-y-4">
        <p className="text-sm font-bold text-[#0A1633]">3 SEO Meta Descriptions (Enforced ≤ 160 Characters)</p>
        {options.length > 0 ? (
          options.map((opt, idx) => {
            const len = opt.description.length;
            const optimal = len >= 110 && len <= 160;
            return (
              <div key={opt.label} className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="tabular-nums">
                    <span className="font-bold text-[#0A1633]">Option {idx + 1}: {opt.label}</span>
                    <span aria-hidden="true"> · </span>
                    <span className={optimal ? 'font-bold text-[#16A34A]' : 'font-bold text-[#7C3AED]'}>
                      {len} / 160 chars
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyOne(idx, opt.description)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white border border-[#0A1633]/15 hover:border-[#7C3AED] font-bold text-[#0A1633] cursor-pointer whitespace-nowrap"
                  >
                    {copiedIdx === idx ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedIdx === idx ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                {/* Live SERP Snippet Preview */}
                <div className="rounded-lg bg-white border border-[#0A1633]/10 p-3.5 space-y-1">
                  <p className="text-xs text-[#0A1633]/55 font-mono truncate">
                    https://example.com/{previewSlug || 'page'}
                  </p>
                  <p className="text-sm font-bold text-[#1a0dab] leading-snug">
                    {keyword.trim() ? `${keyword.trim().replace(/\b\w/g, (c) => c.toUpperCase())} — Fast Online Guide` : 'Your Page Title'}
                  </p>
                  <p data-testid={`meta-desc-${idx}`} className="text-xs text-[#0A1633]/85 leading-relaxed">
                    {opt.description}
                  </p>
                </div>
              </div>
            );
          })
        ) : (
          <p className="text-xs text-[#0A1633]/60">Enter a target keyword and page topic above.</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopyAll()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copiedIdx === 'all' ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copiedIdx === 'all' ? 'All 3 Options Copied' : 'Copy All 3 Descriptions'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .txt</span>
        </button>
      </div>
    </div>
  );
};
