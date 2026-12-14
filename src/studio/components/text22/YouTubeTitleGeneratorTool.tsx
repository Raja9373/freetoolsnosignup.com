import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { downloadTxtFile } from './text22Export';

interface GeneratedTitle {
  id: number;
  style: 'How-To' | 'List' | 'Question' | 'Curiosity / Shock';
  title: string;
}

function toDisplayCase(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';
  return cleaned
    .split(' ')
    .map((w) => (w.length > 0 ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

export const YouTubeTitleGeneratorTool: React.FC = () => {
  const [keyword, setKeyword] = useState('Python Programming');
  const [audience, setAudience] = useState('Beginners');
  const [copiedId, setCopiedId] = useState<number | 'all' | null>(null);

  const titles = useMemo<GeneratedTitle[]>(() => {
    const kw = toDisplayCase(keyword);
    if (!kw) return [];
    const aud = toDisplayCase(audience) || 'Beginners';

    return [
      {
        id: 1,
        style: 'How-To',
        title: `How to Master ${kw} in 15 Minutes (Step-by-Step Guide)`,
      },
      {
        id: 2,
        style: 'How-To',
        title: `How to Learn ${kw} Fast for ${aud} Without Wasting Months`,
      },
      {
        id: 3,
        style: 'How-To',
        title: `How I Use ${kw} Every Day to Get 2x Faster Results`,
      },
      {
        id: 4,
        style: 'List',
        title: `7 ${kw} Mistakes ${aud} Make (And How to Fix Them)`,
      },
      {
        id: 5,
        style: 'List',
        title: `10 Proven ${kw} Tips You Can Apply Today`,
      },
      {
        id: 6,
        style: 'List',
        title: `5 Best ${kw} Strategies That Actually Work in 2026`,
      },
      {
        id: 7,
        style: 'Question',
        title: `Is ${kw} Still Worth Learning in 2026? Honest Breakdown`,
      },
      {
        id: 8,
        style: 'Question',
        title: `Why Do Most ${aud} Fail at ${kw}? Here Is the Truth`,
      },
      {
        id: 9,
        style: 'Curiosity / Shock',
        title: `Stop Doing ${kw} the Hard Way — Try This One Simple Shift`,
      },
      {
        id: 10,
        style: 'Curiosity / Shock',
        title: `I Tested Every ${kw} Method for 30 Days (Unexpected Results)`,
      },
    ];
  }, [keyword, audience]);

  useEffect(() => {
    setCopiedId(null);
  }, [keyword, audience]);

  const allText = useMemo(
    () => titles.map((t, idx) => `${idx + 1}. [${t.style}] ${t.title} (${t.title.length} chars)`).join('\n'),
    [titles],
  );

  const handleCopyOne = async (item: GeneratedTitle) => {
    try {
      await navigator.clipboard.writeText(item.title);
      setCopiedId(item.id);
    } catch {
      setCopiedId(null);
    }
  };

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(titles.map((t) => t.title).join('\n'));
      setCopiedId('all');
    } catch {
      setCopiedId(null);
    }
  };

  const handleDownload = () => {
    const content = [
      `=== YOUTUBE TITLE GENERATOR (${keyword.trim()}) ===`,
      `Audience: ${audience.trim() || 'General'}`,
      `Titles Generated: ${titles.length}`,
      '',
      allText,
    ].join('\n');
    downloadTxtFile('youtube-titles.txt', content);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Live Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Titles Generated</p>
          <p data-testid="yt-title-count" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {titles.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">CTR Styles Covered</p>
          <p className="mt-1 text-lg font-extrabold text-[#7C3AED]">
            How-To · List · Q · Shock
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5 col-span-2 sm:col-span-1">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Under 65 Chars</p>
          <p className="mt-1 text-2xl font-extrabold text-[#16A34A] tabular-nums">
            {titles.filter((t) => t.title.length <= 65).length} / {titles.length}
          </p>
        </div>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[#0A1633]">Video Topic or Keyword</span>
          <input
            type="text"
            aria-label="YouTube Video Keyword"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. Home Coffee Brewing, Excel Formulas, Video Editing"
            className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633]"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[#0A1633]">Target Audience (Optional)</span>
          <input
            type="text"
            aria-label="Target Audience"
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            placeholder="e.g. Beginners, Freelancers, Creators"
            className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633]"
          />
        </label>
      </div>

      {/* Generated Titles List */}
      <div className="space-y-2">
        <p className="text-sm font-bold text-[#0A1633]">10 CTR-Focused YouTube Titles</p>
        <div
          data-testid="yt-titles-output"
          className="rounded-xl border border-[#0A1633]/12 divide-y divide-[#0A1633]/10 overflow-hidden"
        >
          {titles.length > 0 ? (
            titles.map((item) => (
              <div
                key={item.id}
                className="p-3.5 bg-white hover:bg-[#FAF8F3] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs text-[#0A1633]/60 tabular-nums">
                    <span className="font-bold text-[#7C3AED]">{item.style}</span>
                    <span aria-hidden="true"> · </span>
                    <span className={item.title.length <= 65 ? 'text-[#16A34A] font-semibold' : 'text-amber-700 font-semibold'}>
                      {item.title.length} chars
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#0A1633] leading-snug">{item.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyOne(item)}
                  className="self-start sm:self-center shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FAF8F3] border border-[#0A1633]/15 hover:border-[#7C3AED] text-xs font-bold text-[#0A1633] cursor-pointer whitespace-nowrap"
                >
                  {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            ))
          ) : (
            <p className="p-4 text-xs text-[#0A1633]/60">Enter a video topic above to generate 10 YouTube titles.</p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopyAll()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copiedId === 'all' ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copiedId === 'all' ? 'All 10 Titles Copied' : 'Copy All 10 Titles'}</span>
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
