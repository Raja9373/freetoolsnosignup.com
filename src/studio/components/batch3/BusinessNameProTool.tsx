import React, { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Sparkles, Star } from 'lucide-react';

type IndustryType = 'Food' | 'Tech' | 'Fashion' | 'Fitness' | 'Finance';
type NameStyleType = 'Modern' | 'Classic' | 'Fun' | 'Luxury';

const INDUSTRY_ROOTS: Record<IndustryType, { prefixes: string[]; suffixes: string[] }> = {
  Food: {
    prefixes: ['Fresh', 'Taste', 'Spice', 'Urban', 'Golden', 'Daily', 'Chef', 'Pure', 'Roast', 'Bite'],
    suffixes: ['Nest', 'ora', 'ly', 'Loop', 'Kitchen', 'Bowl', 'Craft', 'House', 'Box', 'Co'],
  },
  Tech: {
    prefixes: ['Cloud', 'Sync', 'Next', 'Hyper', 'Byte', 'Smart', 'Core', 'Nova', 'Apex', 'Pulse'],
    suffixes: ['Flow', 'ify', 'ly', 'Labs', 'Stack', 'Loop', 'Grid', 'Base', 'Mind', 'HQ'],
  },
  Fashion: {
    prefixes: ['Velvet', 'Vogue', 'Aura', 'Loom', 'Chic', 'Silk', 'True', 'Moda', 'Pure', 'Studio'],
    suffixes: ['Wear', 'ora', 'elle', 'Thread', 'Atelier', 'Label', 'Aura', 'Club', 'House', 'Co'],
  },
  Fitness: {
    prefixes: ['Peak', 'Iron', 'Pulse', 'Flex', 'Core', 'Vital', 'Stride', 'Titan', 'True', 'Active'],
    suffixes: ['Fit', 'Lab', 'Zone', 'Gym', 'Fuel', 'Pulse', 'Motion', 'Forge', 'Club', 'Pro'],
  },
  Finance: {
    prefixes: ['Trust', 'Prime', 'Wealth', 'Clear', 'Summit', 'Ledger', 'Safe', 'Mint', 'Capital', 'Bright'],
    suffixes: ['Vault', 'Pay', 'Fund', 'Wise', 'Edge', 'Bridge', 'Flow', 'Shield', 'Partners', 'HQ'],
  },
};

const STYLE_ADDONS: Record<NameStyleType, string[]> = {
  Modern: ['ly', 'ora', 'Nest', 'Loop', 'Flow', 'ify'],
  Classic: ['& Co', 'Brothers', 'Heritage', 'House', 'Group', 'Guild'],
  Fun: ['Pop', 'Boom', 'Joy', 'Buddy', 'Zing', 'Spark'],
  Luxury: ['Maison', 'Atelier', 'Luxe', 'Royale', 'Reserve', 'Prive'],
};

function cleanTitleWord(str: string): string {
  const letters = str.trim().replace(/[^a-zA-Z0-9]/g, '');
  if (!letters) return 'Brand';
  return letters.charAt(0).toUpperCase() + letters.slice(1);
}

export const BusinessNameProTool: React.FC = () => {
  const [keyword, setKeyword] = useState('Coffee');
  const [industry, setIndustry] = useState<IndustryType>('Food');
  const [style, setStyle] = useState<NameStyleType>('Modern');
  const [seed, setSeed] = useState(0);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [copiedName, setCopiedName] = useState<string | null>(null);

  const names = useMemo(() => {
    const base = cleanTitleWord(keyword);
    const ind = INDUSTRY_ROOTS[industry];
    const stAddons = STYLE_ADDONS[style];

    const candidates: string[] = [];
    // 1. Keyword + Style Addons (6)
    stAddons.forEach((add) => {
      if (add.startsWith('&') || add === 'Brothers' || add === 'Group' || add === 'Maison' || add === 'Atelier') {
        candidates.push(`${base} ${add}`.trim());
      } else {
        candidates.push(`${base}${add}`);
      }
    });
    // 2. Keyword + Industry Suffixes (8)
    ind.suffixes.forEach((suf) => {
      candidates.push(`${base}${suf}`);
    });
    // 3. Industry Prefix + Keyword (8)
    ind.prefixes.forEach((pre) => {
      candidates.push(`${pre}${base}`);
    });
    // 4. Short blend root + Suffixes
    const shortRoot = base.length > 4 ? base.slice(0, 4) : base;
    ['ora', 'ify', 'Zen', 'Nova', 'Craft'].forEach((s) => {
      candidates.push(`${shortRoot}${s}`);
    });

    const unique = Array.from(new Set(candidates));
    // Deterministic rotate with seed when user clicks Generate again
    const offset = (seed * 3) % Math.max(1, unique.length);
    const rotated = [...unique.slice(offset), ...unique.slice(0, offset)];
    return rotated.slice(0, 20);
  }, [keyword, industry, style, seed]);

  const toggleFavorite = (n: string) => {
    setFavorites((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]));
  };

  const handleCopy = async (n: string) => {
    await navigator.clipboard.writeText(n);
    setCopiedName(n);
    setTimeout(() => setCopiedName(null), 1300);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Core Keyword</span>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. coffee, pixel, yoga..."
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          />
        </label>

        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Industry</span>
          <select
            value={industry}
            onChange={(e) => setIndustry(e.target.value as IndustryType)}
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          >
            {(['Food', 'Tech', 'Fashion', 'Fitness', 'Finance'] as const).map((ind) => (
              <option key={ind} value={ind}>{ind}</option>
            ))}
          </select>
        </label>

        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Brand Style</span>
          <select
            value={style}
            onChange={(e) => setStyle(e.target.value as NameStyleType)}
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          >
            {(['Modern', 'Classic', 'Fun', 'Luxury'] as const).map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-semibold text-sm cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#E5C158]" />
          <span>Generate 20 Business Names</span>
        </button>
        {favorites.length > 0 && (
          <span className="text-xs font-bold text-[#9A7812]">
            ★ {favorites.length} Starred Favorites
          </span>
        )}
      </div>

      {/* 20 Name Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {names.map((nameItem) => {
          const isFav = favorites.includes(nameItem);
          const domainSlug = nameItem.toLowerCase().replace(/[^a-z0-9]/g, '');
          const namecheapUrl = `https://www.namecheap.com/domains/registration/results/?domain=${encodeURIComponent(domainSlug)}.com`;

          return (
            <div
              key={nameItem}
              className={`rounded-xl border p-4 flex items-center justify-between gap-2 transition-colors ${
                isFav
                  ? 'bg-[#C9A227]/10 border-[#C9A227]'
                  : 'bg-[#FAF8F3]/75 border-[#0A1633]/12'
              }`}
            >
              <div className="min-w-0">
                <div className="font-display font-bold text-base text-[#0A1633] truncate">
                  {nameItem}
                </div>
                <div className="text-[11px] font-mono text-[#0A1633]/55 truncate">
                  {domainSlug}.com
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleFavorite(nameItem)}
                  aria-label="Favorite name"
                  className={`p-2 rounded-lg border cursor-pointer ${
                    isFav
                      ? 'bg-[#C9A227] text-[#0A1633] border-[#C9A227]'
                      : 'bg-white text-[#0A1633]/55 border-[#0A1633]/15'
                  }`}
                >
                  <Star className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(nameItem)}
                  aria-label="Copy name"
                  className="p-2 rounded-lg bg-white border border-[#0A1633]/15 text-[#0A1633] cursor-pointer"
                >
                  {copiedName === nameItem ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
                <a
                  href={namecheapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-[#0A1633] text-white text-[11px] font-semibold"
                >
                  <span>Domain</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
