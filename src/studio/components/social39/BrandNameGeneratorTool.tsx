import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Globe, Tag } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, slugifyDomainPart } from './social39Export';

type BrandStyle = 'Modern' | 'Desi' | 'Premium';

interface BrandIdea {
  id: number;
  name: string;
  domainHint: string;
  pattern: string;
}

const STYLES: BrandStyle[] = ['Modern', 'Desi', 'Premium'];

function toTitleWord(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9\s]/g, '').split(/\s+/)[0] || 'Spark';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
}

export const BrandNameGeneratorTool: React.FC = () => {
  const [keyword, setKeyword] = useState<string>('Spice');
  const [style, setStyle] = useState<BrandStyle>('Modern');
  const [copiedId, setCopiedId] = useState<number | 'all' | null>(null);

  const ideas = useMemo<BrandIdea[]>(() => {
    const base = toTitleWord(keyword);
    const tld = style === 'Desi' ? '.in' : '.com';

    const recipes: Record<BrandStyle, Array<{ name: string; pattern: string }>> = {
      Modern: [
        { name: `${base}ify`, pattern: 'Verb Suffix' },
        { name: `${base}ly`, pattern: 'Adverb Suffix' },
        { name: `${base}Flow`, pattern: 'Compound' },
        { name: `${base}Labs`, pattern: 'Tech Studio' },
        { name: `${base}Hub`, pattern: 'Platform' },
        { name: `Nova${base}`, pattern: 'Modern Prefix' },
        { name: `Velo${base}`, pattern: 'Speed Prefix' },
        { name: `Get${base}`, pattern: 'Action Prefix' },
        { name: `${base}Spark`, pattern: 'Energy Suffix' },
        { name: `${base}Stack`, pattern: 'SaaS Compound' },
        { name: `Go${base}`, pattern: 'Direct Prefix' },
        { name: `${base}Pulse`, pattern: 'Dynamic Suffix' },
        { name: `Hyper${base}`, pattern: 'Scale Prefix' },
        { name: `${base}Nest`, pattern: 'Home Suffix' },
        { name: `${base}Mint`, pattern: 'Fresh Suffix' },
      ],
      Desi: [
        { name: `${base}Wala`, pattern: 'Classic Desi' },
        { name: `${base}Bazaar`, pattern: 'Marketplace' },
        { name: `${base}Kart`, pattern: 'E-Commerce' },
        { name: `${base}Ghar`, pattern: 'Homestyle' },
        { name: `Desi${base}`, pattern: 'Heritage Prefix' },
        { name: `Swad${base}`, pattern: 'Flavor Prefix' },
        { name: `Nava${base}`, pattern: 'Sanskrit Modern' },
        { name: `${base}Veda`, pattern: 'Wellness Blend' },
        { name: `${base}Mitra`, pattern: 'Friendly Brand' },
        { name: `Kala${base}`, pattern: 'Craft Prefix' },
        { name: `${base}Mandi`, pattern: 'Direct Trade' },
        { name: `Apna${base}`, pattern: 'Community Prefix' },
        { name: `${base}Sutra`, pattern: 'Signature Blend' },
        { name: `Shudh${base}`, pattern: 'Purity Prefix' },
        { name: `${base}Utsav`, pattern: 'Festive Suffix' },
      ],
      Premium: [
        { name: `Maison ${base}`, pattern: 'Atelier Prefix' },
        { name: `${base} Atelier`, pattern: 'Bespoke Craft' },
        { name: `Aurelia ${base}`, pattern: 'Luxury Prefix' },
        { name: `${base} Reserve`, pattern: 'Signature Line' },
        { name: `${base} Studio`, pattern: 'Design House' },
        { name: `Velvet ${base}`, pattern: 'Tactile Prefix' },
        { name: `${base} Collective`, pattern: 'Curated Label' },
        { name: `${base} & Co.`, pattern: 'Heritage Mark' },
        { name: `Sovereign ${base}`, pattern: 'Prestige Prefix' },
        { name: `${base} Craft`, pattern: 'Artisanal Suffix' },
        { name: `Luxe${base}`, pattern: 'Editorial Blend' },
        { name: `${base} Crest`, pattern: 'Emblem Suffix' },
        { name: `Noble ${base}`, pattern: 'Elevated Prefix' },
        { name: `${base} House`, pattern: 'Flagship Style' },
        { name: `${base} Edition`, pattern: 'Limited Label' },
      ],
    };

    return recipes[style].map((r, idx) => ({
      id: idx + 1,
      name: r.name,
      domainHint: `${slugifyDomainPart(r.name)}${tld}`,
      pattern: r.pattern,
    }));
  }, [keyword, style]);

  const exportText = useMemo(
    () =>
      [
        `Brand Name Ideas — Keyword: "${keyword.trim() || 'Spark'}" (${style} Style)`,
        'Note: Domain hints are suggestions only — check registrar availability manually.',
        '==============================================================================',
        ...ideas.map(
          (item) =>
            `${item.id}. ${item.name} [${item.pattern}] — Domain hint: ${item.domainHint} (check manually)`,
        ),
      ].join('\n'),
    [ideas, keyword, style],
  );

  const handleCopyOne = async (item: BrandIdea) => {
    const ok = await copyTextToClipboard(`${item.name} (${item.domainHint})`);
    if (ok) setCopiedId(item.id);
  };

  const handleCopyAll = async () => {
    const ok = await copyTextToClipboard(exportText);
    if (ok) setCopiedId('all');
  };

  const handleDownload = () => {
    downloadTextFile(`brand-names-${style.toLowerCase()}.txt`, exportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Tag className="w-5 h-5 text-indigo-600" />
            Brand Name Generator (15 Ideas + Domain Hints)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Combine your core keyword with Modern, Desi, or Premium naming formulas to generate 15 unique brand name ideas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div>
            <label htmlFor="brand-keyword" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Core Keyword
            </label>
            <input
              id="brand-keyword"
              type="text"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setCopiedId(null);
              }}
              placeholder="e.g. Spice, Cloud, Bloom, Chai"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">Naming Style</span>
            <div className="grid grid-cols-3 gap-2">
              {STYLES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setStyle(st);
                    setCopiedId(null);
                  }}
                  className={`rounded-xl py-2 px-3 text-xs font-bold border transition-colors ${
                    style === st
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs font-medium text-amber-900">
          Domain availability notice: Suggested domains below are pattern hints only. Please verify live domain & trademark availability manually at your preferred registrar.
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
          >
            {copiedId === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedId === 'all' ? 'Copied All 15' : 'Copy All 15'}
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ideas.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-extrabold text-slate-900">{item.name}</span>
                  <span className="text-[10px] font-bold uppercase text-indigo-700 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded">
                    {item.pattern}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-600">
                  <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-mono font-semibold text-slate-700 truncate">{item.domainHint}</span>
                </div>
                <p className="text-[11px] text-amber-700 font-medium">Check availability manually</p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyOne(item)}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700"
              >
                {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedId === item.id ? 'Copied' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
