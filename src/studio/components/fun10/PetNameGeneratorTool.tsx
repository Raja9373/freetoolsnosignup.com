import React, { useMemo, useState } from 'react';
import { Check, Copy, Heart, PawPrint, RefreshCw, Share2, Sparkles } from 'lucide-react';
import { getPetNames, type PetType, type PetVibe } from '../../engines/funBatch9Engine';

const PET_TYPES: PetType[] = ['Dog', 'Cat', 'Rabbit', 'Bird'];
const PET_VIBES: PetVibe[] = ['Cute', 'Funny', 'Royal', 'Classic'];

export const PetNameGeneratorTool: React.FC = () => {
  const [petType, setPetType] = useState<PetType>('Dog');
  const [vibe, setVibe] = useState<PetVibe>('Cute');
  const [seed, setSeed] = useState(0);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [copiedName, setCopiedName] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const names = useMemo(() => getPetNames(petType, vibe, seed), [petType, vibe, seed]);

  const toggleFavorite = (n: string) => {
    setFavorites((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]));
  };

  const handleCopyOne = async (n: string) => {
    await navigator.clipboard.writeText(n);
    setCopiedName(n);
    setTimeout(() => setCopiedName(null), 1300);
  };

  const handleCopyAll = async () => {
    const out = names.map((item, i) => `${i + 1}. ${item.name} — ${item.tagline}`).join('\n');
    await navigator.clipboard.writeText(out);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1500);
  };

  const handleShare = async () => {
    const pick = favorites.length > 0 ? favorites : names.slice(0, 5).map((n) => n.name);
    const msg = `Top ${vibe} ${petType} Name Ideas: ${pick.join(', ')}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Pet Name Ideas', text: msg });
        return;
      } catch {
        // Fallback
      }
    }
    await navigator.clipboard.writeText(msg);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1500);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <div>
          <span className="block text-xs font-semibold text-[#0A1633] mb-1.5">Pet Type</span>
          <div className="grid grid-cols-4 gap-1.5">
            {PET_TYPES.map((pt) => (
              <button
                key={pt}
                type="button"
                onClick={() => setPetType(pt)}
                className={`h-10 rounded-lg text-xs font-bold border cursor-pointer ${
                  petType === pt
                    ? 'bg-[#0A1633] text-white border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                {pt}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-[#0A1633] mb-1.5">Personality Vibe</span>
          <div className="grid grid-cols-4 gap-1.5">
            {PET_VIBES.map((vb) => (
              <button
                key={vb}
                type="button"
                onClick={() => setVibe(vb)}
                className={`h-10 rounded-lg text-xs font-bold border cursor-pointer ${
                  vibe === vb
                    ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                {vb}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setSeed((s) => s + 3)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-xs sm:text-sm font-semibold cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#E5C158]" />
          <span>Generate 20 {petType} Names</span>
        </button>
        <button
          type="button"
          onClick={handleCopyAll}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#B8911E] text-[#0A1633] text-xs sm:text-sm font-bold cursor-pointer"
        >
          {copiedAll ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{copiedAll ? 'Copied All 20!' : 'Copy All 20'}</span>
        </button>
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 text-xs sm:text-sm font-semibold text-[#0A1633] hover:bg-[#FAF8F3] cursor-pointer"
        >
          <Share2 className="w-4 h-4" />
          <span>Share</span>
        </button>
        <button
          type="button"
          onClick={() => setSeed((s) => s + 5)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 text-xs font-semibold text-[#0A1633] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Shuffle</span>
        </button>
      </div>

      {favorites.length > 0 && (
        <div className="rounded-xl bg-[#7C3AED]/8 border border-[#7C3AED]/25 p-3.5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#6D28D9]">Favorites ({favorites.length}):</span>
          {favorites.map((fav) => (
            <button
              key={fav}
              type="button"
              onClick={() => toggleFavorite(fav)}
              className="px-2.5 py-1 rounded-lg bg-white border border-[#7C3AED]/30 text-xs font-bold text-[#0A1633] cursor-pointer"
            >
              {fav} ×
            </button>
          ))}
        </div>
      )}

      {/* 20 Pet Name Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {names.map((item, idx) => {
          const isFav = favorites.includes(item.name);
          return (
            <div
              key={`${item.name}-${idx}`}
              data-testid="pet-name-card"
              className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3]/75 p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#0A1633] text-[#E5C158] flex items-center justify-center shrink-0 mt-0.5">
                  <PawPrint className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-display font-extrabold text-base text-[#0A1633] truncate">
                    {item.name}
                  </div>
                  <p className="text-xs text-[#0A1633]/75">{item.tagline}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleFavorite(item.name)}
                  aria-label={`Favorite ${item.name}`}
                  className={`p-2 rounded-lg border cursor-pointer transition-colors ${
                    isFav
                      ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                      : 'bg-white text-[#0A1633]/65 border-[#0A1633]/15 hover:text-[#7C3AED]'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyOne(item.name)}
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-white hover:bg-[#0A1633] hover:text-white border border-[#0A1633]/20 text-xs font-semibold text-[#0A1633] transition-colors cursor-pointer"
                >
                  {copiedName === item.name ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedName === item.name ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
