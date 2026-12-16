import React, { useMemo, useState } from 'react';
import { Baby, Check, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high51Export';

interface BabyNameEntry {
  name: string;
  gender: 'Boy' | 'Girl' | 'Unisex';
  origin: 'Indian' | 'Modern';
  meaning: string;
}

const BABY_NAMES: BabyNameEntry[] = [
  { name: 'Aarav', gender: 'Boy', origin: 'Indian', meaning: 'Peaceful and melodious wisdom' },
  { name: 'Aanya', gender: 'Girl', origin: 'Indian', meaning: 'Graceful, inexhaustible kindness' },
  { name: 'Advait', gender: 'Boy', origin: 'Indian', meaning: 'Unique, unified soul' },
  { name: 'Anaya', gender: 'Girl', origin: 'Indian', meaning: 'Caring and compassionate blessing' },
  { name: 'Arjun', gender: 'Boy', origin: 'Indian', meaning: 'Bright, pure, and courageous' },
  { name: 'Aria', gender: 'Girl', origin: 'Modern', meaning: 'Noble melody or clear air' },
  { name: 'Aryan', gender: 'Boy', origin: 'Indian', meaning: 'Honorable and noble spirit' },
  { name: 'Avery', gender: 'Unisex', origin: 'Modern', meaning: 'Wise counselor and ruler' },
  { name: 'Bhavya', gender: 'Girl', origin: 'Indian', meaning: 'Grand, radiant, and virtuous' },
  { name: 'Bodhi', gender: 'Unisex', origin: 'Indian', meaning: 'Awakened enlightenment' },
  { name: 'Caleb', gender: 'Boy', origin: 'Modern', meaning: 'Faithful and wholehearted' },
  { name: 'Chloe', gender: 'Girl', origin: 'Modern', meaning: 'Fresh green blooming shoot' },
  { name: 'Devansh', gender: 'Boy', origin: 'Indian', meaning: 'Eternal part of the divine' },
  { name: 'Diya', gender: 'Girl', origin: 'Indian', meaning: 'Warm lamp of guiding light' },
  { name: 'Dylan', gender: 'Unisex', origin: 'Modern', meaning: 'Son of the wave and tide' },
  { name: 'Elena', gender: 'Girl', origin: 'Modern', meaning: 'Shining, bright torch of light' },
  { name: 'Ethan', gender: 'Boy', origin: 'Modern', meaning: 'Steadfast, strong, and enduring' },
  { name: 'Ishaan', gender: 'Boy', origin: 'Indian', meaning: 'Sun of prosperity and warmth' },
  { name: 'Inaya', gender: 'Girl', origin: 'Indian', meaning: 'Gift of gentle empathy' },
  { name: 'Kai', gender: 'Unisex', origin: 'Modern', meaning: 'Ocean horizon and keeper' },
  { name: 'Kavya', gender: 'Girl', origin: 'Indian', meaning: 'Poetic grace and beauty in motion' },
  { name: 'Kiara', gender: 'Girl', origin: 'Modern', meaning: 'Clear, bright, and radiant light' },
  { name: 'Kabir', gender: 'Boy', origin: 'Indian', meaning: 'Great, noble philosopher-poet' },
  { name: 'Liam', gender: 'Boy', origin: 'Modern', meaning: 'Resolute protector and guardian' },
  { name: 'Maya', gender: 'Girl', origin: 'Modern', meaning: 'Creative magic and water spring' },
  { name: 'Meera', gender: 'Girl', origin: 'Indian', meaning: 'Devoted, serene, and prosperous' },
  { name: 'Mila', gender: 'Girl', origin: 'Modern', meaning: 'Gracious, dear, and beloved' },
  { name: 'Neha', gender: 'Girl', origin: 'Indian', meaning: 'Affectionate rain of love' },
  { name: 'Noah', gender: 'Boy', origin: 'Modern', meaning: 'Calm rest and peaceful comfort' },
  { name: 'Nolan', gender: 'Boy', origin: 'Modern', meaning: 'Noble and famous champion' },
  { name: 'Nivaan', gender: 'Boy', origin: 'Indian', meaning: 'Pure and sacred spirit' },
  { name: 'Oliver', gender: 'Boy', origin: 'Modern', meaning: 'Olive tree symbol of peace' },
  { name: 'Pari', gender: 'Girl', origin: 'Indian', meaning: 'Graceful fairy-like charm' },
  { name: 'Pranav', gender: 'Boy', origin: 'Indian', meaning: 'Sacred syllable Om of harmony' },
  { name: 'Quinn', gender: 'Unisex', origin: 'Modern', meaning: 'Wise counsel and intelligence' },
  { name: 'Reyansh', gender: 'Boy', origin: 'Indian', meaning: 'First ray of morning sunlight' },
  { name: 'Rhea', gender: 'Girl', origin: 'Modern', meaning: 'Flowing stream of vitality' },
  { name: 'Rohan', gender: 'Boy', origin: 'Indian', meaning: 'Ascending, healing sandalwood' },
  { name: 'Riya', gender: 'Girl', origin: 'Indian', meaning: 'Sweet singer and graceful spirit' },
  { name: 'Rowan', gender: 'Unisex', origin: 'Modern', meaning: 'Protective red-berried tree' },
  { name: 'Saanvi', gender: 'Girl', origin: 'Indian', meaning: 'Radiant grace and knowledge' },
  { name: 'Sage', gender: 'Unisex', origin: 'Modern', meaning: 'Wise and healing herb' },
  { name: 'Samaira', gender: 'Girl', origin: 'Indian', meaning: 'Enchanting evening companion' },
  { name: 'Shaurya', gender: 'Boy', origin: 'Indian', meaning: 'Valorous bravery and courage' },
  { name: 'Sienna', gender: 'Girl', origin: 'Modern', meaning: 'Warm terracotta glow' },
  { name: 'Sofia', gender: 'Girl', origin: 'Modern', meaning: 'Timeless wisdom and insight' },
  { name: 'Tara', gender: 'Girl', origin: 'Indian', meaning: 'Guiding bright star in night sky' },
  { name: 'Vihaan', gender: 'Boy', origin: 'Indian', meaning: 'Dawn of a hopeful new era' },
  { name: 'Vivaan', gender: 'Boy', origin: 'Indian', meaning: 'Rays of the rising sun' },
  { name: 'Zara', gender: 'Girl', origin: 'Modern', meaning: 'Blooming radiance and princess' },
  { name: 'Zayd', gender: 'Boy', origin: 'Modern', meaning: 'Growth, abundance, and prosperity' },
];

const LETTERS = ['All', 'A', 'B', 'C', 'D', 'E', 'I', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'V', 'Z'];

export const BabyNameGeneratorTool: React.FC = () => {
  const [gender, setGender] = useState<'All' | 'Boy' | 'Girl' | 'Unisex'>('All');
  const [origin, setOrigin] = useState<'All' | 'Indian' | 'Modern'>('All');
  const [letter, setLetter] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<string>('');

  const results = useMemo(() => {
    const primary = BABY_NAMES.filter((entry) => {
      const gOk = gender === 'All' || entry.gender === gender || entry.gender === 'Unisex';
      const oOk = origin === 'All' || entry.origin === origin;
      const lOk = letter === 'All' || entry.name.toUpperCase().startsWith(letter);
      return gOk && oOk && lOk;
    });

    if (primary.length >= 20) return primary.slice(0, 20);

    // Fill remaining slots up to 20 with closest matches (same gender/origin) so user always gets up to 20 useful ideas labeled accurately
    const used = new Set(primary.map((p) => p.name));
    const secondary = BABY_NAMES.filter((entry) => {
      if (used.has(entry.name)) return false;
      const gOk = gender === 'All' || entry.gender === gender || entry.gender === 'Unisex';
      const oOk = origin === 'All' || entry.origin === origin;
      return gOk && oOk;
    });
    const combined = [...primary, ...secondary];
    if (combined.length >= 20) return combined.slice(0, 20);

    const rest = BABY_NAMES.filter((e) => !combined.some((c) => c.name === e.name));
    return [...combined, ...rest].slice(0, 20);
  }, [gender, origin, letter]);

  const handleCopy = async (id: string, text: string) => {
    if (await copyTextToClipboard(text)) setCopiedId(id);
  };

  const handleDownload = () => {
    const content = [
      `20 Baby Name Ideas (Gender: ${gender} | Origin: ${origin} | Letter: ${letter})`,
      '',
      ...results.map(
        (r, i) => `${i + 1}. ${r.name} (${r.gender}, ${r.origin}) — ${r.meaning}`,
      ),
    ].join('\n');
    downloadTextFile('baby-names-with-meanings.txt', content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Baby className="w-5 h-5 text-indigo-600" />
            Baby Name Generator (20 Names with Meanings)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Filter curated Indian &amp; Modern baby names by gender, origin, and starting letter with instant Copy and .txt download.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="bng-gender" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Gender
            </label>
            <select
              id="bng-gender"
              value={gender}
              onChange={(e) => {
                setGender(e.target.value as 'All' | 'Boy' | 'Girl' | 'Unisex');
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Genders</option>
              <option value="Boy">Boy (+ Unisex)</option>
              <option value="Girl">Girl (+ Unisex)</option>
              <option value="Unisex">Unisex Only</option>
            </select>
          </div>
          <div>
            <label htmlFor="bng-origin" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Origin
            </label>
            <select
              id="bng-origin"
              value={origin}
              onChange={(e) => {
                setOrigin(e.target.value as 'All' | 'Indian' | 'Modern');
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">Indian &amp; Modern</option>
              <option value="Indian">Indian</option>
              <option value="Modern">Modern / Global</option>
            </select>
          </div>
          <div>
            <label htmlFor="bng-letter" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Starting Letter
            </label>
            <select
              id="bng-letter"
              value={letter}
              onChange={(e) => {
                setLetter(e.target.value);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {LETTERS.map((l) => (
                <option key={l} value={l}>
                  {l === 'All' ? 'Any Letter (A–Z)' : `Starts with "${l}"`}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" data-testid="bng2-list">
          {results.map((entry, idx) => (
            <div
              key={entry.name}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900">
                  {idx + 1}. {entry.name}{' '}
                  <span className="ml-1 text-[10px] font-semibold uppercase text-indigo-700">
                    ({entry.origin} &middot; {entry.gender})
                  </span>
                </p>
                <p className="text-xs text-slate-600 truncate">{entry.meaning}</p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(entry.name, `${entry.name} — ${entry.meaning}`)}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {copiedId === entry.name ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedId === entry.name ? 'Copied' : 'Copy'}
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() =>
              handleCopy(
                'all',
                results.map((r, i) => `${i + 1}. ${r.name} — ${r.meaning}`).join('\n'),
              )
            }
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copiedId === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedId === 'all' ? 'Copied All 20 Names' : 'Copy All 20 Names'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>
      </div>
    </div>
  );
};
