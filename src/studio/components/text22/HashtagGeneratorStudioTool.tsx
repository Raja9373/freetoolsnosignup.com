import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { downloadTxtFile } from './text22Export';

interface TagItem {
  tag: string;
  tier: 'Popular' | 'Niche' | 'Branded';
}

function sanitizeToken(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export const HashtagGeneratorStudioTool: React.FC = () => {
  const [keyword, setKeyword] = useState('digital marketing');
  const [brand, setBrand] = useState('StudioPro');
  const [deselected, setDeselected] = useState<Set<string>>(() => new Set());
  const [copiedMode, setCopiedMode] = useState<'none' | 'all' | 'selected'>('none');

  const tags = useMemo<TagItem[]>(() => {
    const cleanWords = keyword
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

    if (cleanWords.length === 0) return [];

    const fullSlug = cleanWords.join('');
    const primary = cleanWords[0];
    const secondary = cleanWords.length > 1 ? cleanWords[cleanWords.length - 1] : primary;
    const brandSlug = sanitizeToken(brand);

    const popularCandidates = [
      `#${fullSlug}`,
      `#${fullSlug}tips`,
      `#${fullSlug}2026`,
      `#${fullSlug}guide`,
      `#${fullSlug}daily`,
      `#${primary}trends`,
      `#${secondary}life`,
      `#${fullSlug}ideas`,
      `#${fullSlug}pro`,
    ];

    const nicheCandidates = [
      `#${fullSlug}strategy`,
      `#${fullSlug}forbeginners`,
      `#${fullSlug}workflow`,
      `#${fullSlug}tools`,
      `#${fullSlug}hacks`,
      `#${fullSlug}checklist`,
      `#${fullSlug}mastery`,
      `#${primary}insights`,
      `#${secondary}blueprint`,
    ];

    const brandedCandidates = brandSlug
      ? [
          `#${brandSlug}`,
          `#${brandSlug}${primary}`,
          `#${brandSlug}community`,
          `#${brandSlug}tips`,
          `#${fullSlug}creators`,
          `#learn${fullSlug}`,
          `#${fullSlug}club`,
          `#${brandSlug}official`,
        ]
      : [
          `#${fullSlug}community`,
          `#${fullSlug}creators`,
          `#learn${fullSlug}`,
          `#${fullSlug}club`,
          `#${fullSlug}hub`,
          `#${fullSlug}network`,
          `#${primary}builders`,
          `#${secondary}collective`,
        ];

    const seen = new Set<string>();
    const pickUnique = (list: string[], tier: TagItem['tier'], count: number): TagItem[] => {
      const result: TagItem[] = [];
      for (const candidate of list) {
        if (result.length >= count) break;
        if (candidate.length <= 1 || seen.has(candidate)) continue;
        seen.add(candidate);
        result.push({ tag: candidate, tier });
      }
      return result;
    };

    return [
      ...pickUnique(popularCandidates, 'Popular', 7),
      ...pickUnique(nicheCandidates, 'Niche', 7),
      ...pickUnique(brandedCandidates, 'Branded', 6),
    ];
  }, [keyword, brand]);

  useEffect(() => {
    setDeselected(new Set());
    setCopiedMode('none');
  }, [keyword, brand]);

  const selectedTags = useMemo(
    () => tags.filter((item) => !deselected.has(item.tag)).map((item) => item.tag),
    [tags, deselected],
  );

  const toggleTag = (tag: string) => {
    setCopiedMode('none');
    setDeselected((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  };

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(tags.map((t) => t.tag).join(' '));
      setCopiedMode('all');
    } catch {
      setCopiedMode('none');
    }
  };

  const handleCopySelected = async () => {
    try {
      await navigator.clipboard.writeText(selectedTags.join(' '));
      setCopiedMode('selected');
    } catch {
      setCopiedMode('none');
    }
  };

  const handleDownload = () => {
    const grouped = (tier: TagItem['tier']) =>
      tags
        .filter((t) => t.tier === tier)
        .map((t) => t.tag)
        .join(' ');
    const content = [
      `=== HASHTAG GENERATOR (${keyword.trim()}) ===`,
      `Total Generated: ${tags.length}`,
      `Selected: ${selectedTags.length}`,
      '',
      'Popular (7):',
      grouped('Popular'),
      '',
      'Niche (7):',
      grouped('Niche'),
      '',
      'Branded / Community (6):',
      grouped('Branded'),
      '',
      'Selected Copy-Ready Block:',
      selectedTags.join(' '),
    ].join('\n');
    downloadTxtFile('hashtags-list.txt', content);
  };

  const tiers: Array<{ key: TagItem['tier']; label: string }> = [
    { key: 'Popular', label: 'Popular Reach (7)' },
    { key: 'Niche', label: 'Niche Targeted (7)' },
    { key: 'Branded', label: 'Branded & Community (6)' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Live Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Generated Hashtags</p>
          <p data-testid="hash-total" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {tags.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Selected to Copy</p>
          <p data-testid="hash-selected" className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {selectedTags.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5 col-span-2 sm:col-span-1">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Character Length</p>
          <p className="mt-1 text-2xl font-extrabold text-[#16A34A] tabular-nums">
            {selectedTags.join(' ').length}
          </p>
        </div>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[#0A1633]">Topic or Keyword</span>
          <input
            type="text"
            aria-label="Hashtag Keyword"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. fitness coaching, travel photography, saas growth"
            className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633]"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[#0A1633]">Brand or Handle (Optional)</span>
          <input
            type="text"
            aria-label="Optional Brand Handle"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="e.g. AcmeStudio"
            className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633]"
          />
        </label>
      </div>

      {/* Selectable Hashtag Groups */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold text-[#0A1633]">Click Hashtags to Select or Deselect</p>
          <div className="flex items-center gap-3 text-xs font-bold">
            <button
              type="button"
              onClick={() => setDeselected(new Set())}
              className="text-[#7C3AED] hover:underline cursor-pointer"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={() => setDeselected(new Set(tags.map((t) => t.tag)))}
              className="text-[#0A1633]/65 hover:text-[#0A1633] cursor-pointer"
            >
              Deselect All
            </button>
          </div>
        </div>

        {tiers.map(({ key, label }) => {
          const group = tags.filter((t) => t.tier === key);
          return (
            <div key={key} className="space-y-2">
              <p className="text-xs font-bold text-[#0A1633]/70">{label}</p>
              <div className="flex flex-wrap gap-2">
                {group.map((item) => {
                  const active = !deselected.has(item.tag);
                  return (
                    <button
                      key={item.tag}
                      type="button"
                      onClick={() => toggleTag(item.tag)}
                      aria-pressed={active}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                          : 'bg-[#FAF8F3] text-[#0A1633]/55 border-[#0A1633]/15 hover:border-[#7C3AED]'
                      }`}
                    >
                      {item.tag}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Output Preview */}
      <label className="block space-y-2">
        <span className="text-sm font-bold text-[#0A1633]">Copy-Ready Hashtag Block</span>
        <textarea
          rows={3}
          readOnly
          aria-label="Selected Hashtags Output"
          data-testid="hash-output"
          value={selectedTags.join(' ')}
          className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm font-mono text-[#0A1633] leading-relaxed"
        />
      </label>

      {/* Actions */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopyAll()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copiedMode === 'all' ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copiedMode === 'all' ? 'All 20 Copied' : 'Copy All 20'}</span>
        </button>
        <button
          type="button"
          onClick={() => void handleCopySelected()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/20 hover:border-[#7C3AED] text-[#0A1633] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copiedMode === 'selected' ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copiedMode === 'selected' ? 'Selected Copied' : `Copy Selected (${selectedTags.length})`}</span>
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
