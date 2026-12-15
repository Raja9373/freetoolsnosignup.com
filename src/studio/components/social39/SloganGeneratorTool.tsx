import React, { useMemo, useState } from 'react';
import { Award, Check, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './social39Export';

interface SloganItem {
  id: number;
  category: 'Rhyme' | 'Benefit' | 'Action';
  text: string;
}

function getRhymePair(keyword: string): [string, string] {
  const clean = keyword.trim().toLowerCase();
  const lastWord = clean.split(/\s+/).pop() || clean;
  if (/(ea|ee|y)$/.test(lastWord)) return ['clarity', 'energy'];
  if (/(ay|ai)$/.test(lastWord)) return ['your way', 'every day'];
  if (/(ight|ite)$/.test(lastWord)) return ['bright', 'just right'];
  if (/(ow|oe)$/.test(lastWord)) return ['grow', 'flow'];
  if (/(in|en)$/.test(lastWord)) return ['win', 'within'];
  if (/(ore|or)$/.test(lastWord)) return ['more', 'your core'];
  return ['made right', 'shining bright'];
}

export const SloganGeneratorTool: React.FC = () => {
  const [brand, setBrand] = useState<string>('BrightLeaf');
  const [keyword, setKeyword] = useState<string>('organic tea');
  const [copiedId, setCopiedId] = useState<number | 'all' | null>(null);

  const slogans = useMemo<SloganItem[]>(() => {
    const b = brand.trim() || 'YourBrand';
    const k = keyword.trim() || 'everyday quality';
    const kCap = k.charAt(0).toUpperCase() + k.slice(1);
    const [rhymeA, rhymeB] = getRhymePair(k);

    return [
      { id: 1, category: 'Rhyme', text: `${b}: Pure ${k} for ${rhymeA} and ${rhymeB}.` },
      { id: 2, category: 'Rhyme', text: `Choose ${b} today — better ${k}, every single way.` },
      { id: 3, category: 'Rhyme', text: `Real ${k}, zero delay — that's the ${b} way.` },
      { id: 4, category: 'Benefit', text: `${b} — Smarter ${k}, crafted for everyday life.` },
      { id: 5, category: 'Benefit', text: `More joy in every moment of ${k}, powered by ${b}.` },
      { id: 6, category: 'Benefit', text: `${kCap} made effortless. Trusted by people who choose ${b}.` },
      { id: 7, category: 'Benefit', text: `Where modern quality meets authentic ${k} — ${b}.` },
      { id: 8, category: 'Action', text: `Elevate your ${k} with ${b}.` },
      { id: 9, category: 'Action', text: `Switch to ${b}. Taste the difference in ${k}.` },
      { id: 10, category: 'Action', text: `Own your day with ${b} ${k}.` },
    ];
  }, [brand, keyword]);

  const exportText = useMemo(
    () =>
      [
        `Brand Slogans for ${brand.trim() || 'Brand'} (${keyword.trim() || 'Keyword'})`,
        '====================================================',
        ...slogans.map((s) => `${s.id}. [${s.category}] ${s.text}`),
      ].join('\n'),
    [slogans, brand, keyword],
  );

  const handleCopyOne = async (item: SloganItem) => {
    const ok = await copyTextToClipboard(item.text);
    if (ok) setCopiedId(item.id);
  };

  const handleCopyAll = async () => {
    const ok = await copyTextToClipboard(exportText);
    if (ok) setCopiedId('all');
  };

  const handleDownload = () => {
    downloadTextFile('brand-slogans.txt', exportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-600" />
            Slogan & Tagline Generator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Generate 10 catchy slogans across Rhyme, Benefit, and Action marketing templates from your brand and keyword.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="slogan-brand" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Brand Name
            </label>
            <input
              id="slogan-brand"
              type="text"
              value={brand}
              onChange={(e) => {
                setBrand(e.target.value);
                setCopiedId(null);
              }}
              placeholder="e.g. BrightLeaf"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="slogan-keyword" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Core Product / Keyword
            </label>
            <input
              id="slogan-keyword"
              type="text"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setCopiedId(null);
              }}
              placeholder="e.g. organic tea, cloud storage, running shoes"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
          >
            {copiedId === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedId === 'all' ? 'Copied All 10' : 'Copy All 10'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {slogans.map((item) => {
            const badgeStyle =
              item.category === 'Rhyme'
                ? 'bg-purple-50 text-purple-700 border-purple-200'
                : item.category === 'Benefit'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-indigo-50 text-indigo-700 border-indigo-200';
            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 flex items-start justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <span className={`inline-block text-[11px] font-bold uppercase px-2 py-0.5 rounded border ${badgeStyle}`}>
                    {item.category}
                  </span>
                  <p className="text-sm font-bold text-slate-900 leading-snug">{item.text}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyOne(item)}
                  className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700"
                >
                  {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === item.id ? 'Copied' : 'Copy'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
