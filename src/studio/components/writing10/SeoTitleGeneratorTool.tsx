import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, RefreshCw, Sparkles } from 'lucide-react';
import { generateSeoTitles } from '../../engines/writingBatch8Engine';

type TitleTone = 'Balanced' | 'Action' | 'Guide' | 'Commercial';

export const SeoTitleGeneratorTool: React.FC = () => {
  const [keyword, setKeyword] = useState('Home Workout Plan');
  const [brand, setBrand] = useState('');
  const [tone, setTone] = useState<TitleTone>('Balanced');
  const [seed, setSeed] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const titles = useMemo(
    () => generateSeoTitles(keyword, brand, tone, seed),
    [keyword, brand, tone, seed],
  );

  const previewTitle = titles[selectedIdx] || titles[0];
  const slugPreview = (keyword.trim() || 'seo-guide')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const handleCopyOne = async (idx: number, title: string) => {
    await navigator.clipboard.writeText(title);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1400);
  };

  const handleCopyAll = async () => {
    const text = titles.map((t, i) => `${i + 1}. ${t.title} (${t.charCount} chars)`).join('\n');
    await navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1500);
  };

  const handleDownload = () => {
    const text = [
      `SEO Title Ideas for "${keyword || 'SEO Strategy'}" (All under 60 chars)`,
      '====================================================================',
      ...titles.map((t, i) => `${i + 1}. [${t.angle}] ${t.title} (${t.charCount}/60 chars, ~${t.estPixels}px)`),
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `seo-titles-${slugPreview || 'ideas'}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Target Keyword / Topic</span>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. Home Workout Plan, Best Budget Laptop..."
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm text-[#0A1633]"
          />
        </label>
        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Brand Name (Optional)</span>
          <input
            type="text"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="e.g. FitHub"
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm text-[#0A1633]"
          />
        </label>
        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Headline Tone</span>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value as TitleTone)}
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm text-[#0A1633]"
          >
            {(['Balanced', 'Action', 'Guide', 'Commercial'] as const).map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-xs sm:text-sm font-semibold cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#E5C158]" />
          <span>Generate 10 SEO Titles</span>
        </button>
        <button
          type="button"
          onClick={handleCopyAll}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#B8911E] text-[#0A1633] text-xs sm:text-sm font-bold cursor-pointer"
        >
          {copiedAll ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{copiedAll ? 'Copied All 10!' : 'Copy All 10'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 text-xs sm:text-sm font-semibold text-[#0A1633] hover:bg-[#FAF8F3] cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download TXT</span>
        </button>
        <button
          type="button"
          onClick={() => setSeed((s) => s + 3)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 text-xs font-semibold text-[#0A1633] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Shuffle</span>
        </button>
      </div>

      {/* Live Google SERP Preview */}
      {previewTitle && (
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/55">
            Google Desktop Search Preview (Click any title below to preview)
          </div>
          <div className="rounded-lg bg-white border border-slate-200 p-4 space-y-1">
            <div className="text-xs text-slate-600 truncate">
              https://yourdomain.com/{slugPreview || 'guide'}
            </div>
            <div className="text-lg font-medium text-[#1A0DAB] leading-snug">
              {previewTitle.title}
            </div>
            <div className="text-xs text-slate-600">
              Length: <strong className="text-emerald-700 tabular-nums">{previewTitle.charCount} / 60 chars</strong> · Est. width:{' '}
              <strong className="tabular-nums">{previewTitle.estPixels}px / 580px</strong> (No truncation)
            </div>
          </div>
        </div>
      )}

      {/* 10 SEO Title Cards */}
      <div className="space-y-2.5">
        {titles.map((item, idx) => (
          <div
            key={`${item.title}-${idx}`}
            onClick={() => setSelectedIdx(idx)}
            className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition-colors ${
              selectedIdx === idx
                ? 'border-[#7C3AED] bg-[#7C3AED]/5'
                : 'border-[#0A1633]/12 bg-[#FAF8F3]/60 hover:bg-[#FAF8F3]'
            }`}
          >
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                <span className="text-[#0A1633]/60 tabular-nums">#{idx + 1}</span>
                <span className="text-[#7C3AED] uppercase tracking-wider">{item.angle}</span>
                <span
                  data-testid="seo-title-len"
                  className={`px-2 py-0.5 rounded tabular-nums ${
                    item.charCount <= 60 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {item.charCount} / 60 chars
                </span>
                <span className="text-[#0A1633]/55 tabular-nums">~{item.estPixels}px</span>
              </div>
              <div data-testid="seo-title-text" className="font-display font-bold text-sm sm:text-base text-[#0A1633]">
                {item.title}
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleCopyOne(idx, item.title);
              }}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-[#0A1633] hover:text-white border border-[#0A1633]/20 text-xs font-semibold text-[#0A1633] transition-colors cursor-pointer"
            >
              {copiedIdx === idx ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedIdx === idx ? 'Copied!' : 'Copy Title'}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
