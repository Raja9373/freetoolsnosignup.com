import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, RefreshCw, Sparkles } from 'lucide-react';
import { generateMetaDescriptions } from '../../engines/writingBatch8Engine';

export const MetaDescriptionGeneratorTool: React.FC = () => {
  const [keyword, setKeyword] = useState('Free Online PDF Compressor');
  const [brand, setBrand] = useState('');
  const [cta, setCta] = useState('Try it free now');
  const [seed, setSeed] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const descriptions = useMemo(
    () => generateMetaDescriptions(keyword, brand, cta, seed),
    [keyword, brand, cta, seed],
  );

  const activeDesc = descriptions[selectedIdx] || descriptions[0];
  const slugPreview = (keyword.trim() || 'page')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const handleCopyOne = async (idx: number, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1400);
  };

  const handleCopyAll = async () => {
    const joined = descriptions
      .map((d, i) => `${i + 1}. [${d.charCount}/160 chars] ${d.description}`)
      .join('\n\n');
    await navigator.clipboard.writeText(joined);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1500);
  };

  const handleDownload = () => {
    const htmlMeta = activeDesc
      ? `<meta name="description" content="${activeDesc.description.replace(/"/g, '&quot;')}" />`
      : '';
    const content = [
      `Meta Description Ideas for "${keyword || 'SEO Page'}" (All under 160 chars)`,
      '=========================================================================',
      `Selected HTML Tag:\n${htmlMeta}`,
      '',
      ...descriptions.map((d, i) => `${i + 1}. [${d.angle} · ${d.charCount}/160 chars]\n${d.description}`),
    ].join('\n\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meta-descriptions-${slugPreview || 'seo'}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Primary Keyword / Page Topic</span>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. Free Online PDF Compressor..."
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm text-[#0A1633]"
          />
        </label>
        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Brand Name (Optional)</span>
          <input
            type="text"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="e.g. AcmeTools"
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm text-[#0A1633]"
          />
        </label>
        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Call-to-Action</span>
          <input
            type="text"
            value={cta}
            onChange={(e) => setCta(e.target.value)}
            placeholder="e.g. Try it free now"
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm text-[#0A1633]"
          />
        </label>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-xs sm:text-sm font-semibold cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#E5C158]" />
          <span>Generate 10 Meta Descriptions</span>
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
          <span>Download TXT + HTML Tag</span>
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

      {/* Live SERP Snippet Preview */}
      {activeDesc && (
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/55">
            Live Google Search Snippet Preview
          </div>
          <div className="rounded-lg bg-white border border-slate-200 p-4 space-y-1">
            <div className="text-xs text-slate-600 truncate">
              https://yourdomain.com/{slugPreview || 'guide'}
            </div>
            <div className="text-base font-medium text-[#1A0DAB]">
              {(keyword.trim() || 'SEO Page Guide').slice(0, 58)}
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {activeDesc.description}
            </p>
            <div className="pt-1 font-mono text-[11px] text-[#0A1633]/70 bg-[#FAF8F3] px-2.5 py-1.5 rounded border border-[#0A1633]/10 overflow-x-auto">
              {`<meta name="description" content="${activeDesc.description}" />`}
            </div>
          </div>
        </div>
      )}

      {/* 10 Meta Description Cards */}
      <div className="space-y-3">
        {descriptions.map((item, idx) => (
          <div
            key={`${item.angle}-${idx}`}
            onClick={() => setSelectedIdx(idx)}
            className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition-colors ${
              selectedIdx === idx
                ? 'border-[#7C3AED] bg-[#7C3AED]/5'
                : 'border-[#0A1633]/12 bg-[#FAF8F3]/60 hover:bg-[#FAF8F3]'
            }`}
          >
            <div className="space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                <span className="text-[#0A1633]/60 tabular-nums">#{idx + 1}</span>
                <span className="text-[#7C3AED] uppercase tracking-wider">{item.angle}</span>
                <span
                  data-testid="meta-desc-len"
                  className={`px-2 py-0.5 rounded tabular-nums ${
                    item.charCount <= 160 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {item.charCount} / 160 chars
                </span>
              </div>
              <p data-testid="meta-desc-text" className="text-sm text-[#0A1633] leading-relaxed">
                {item.description}
              </p>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleCopyOne(idx, item.description);
              }}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-[#0A1633] hover:text-white border border-[#0A1633]/20 text-xs font-semibold text-[#0A1633] transition-colors cursor-pointer"
            >
              {copiedIdx === idx ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedIdx === idx ? 'Copied!' : 'Copy Meta'}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
