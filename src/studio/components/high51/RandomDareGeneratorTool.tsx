import React, { useState } from 'react';
import { Check, Copy, Download, RefreshCw, Sparkles } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high51Export';

type DareCategory = 'Fun' | 'Family' | 'Friends';

const DARES: Record<DareCategory, string[]> = {
  Fun: [
    'Speak in a dramatic movie-trailer narrator voice for the next two rounds.',
    'Do your best 10-second robot dance without laughing.',
    'Say a tongue twister three times as fast as you can without slipping.',
    'Balance a lightweight spoon on your palm while walking across the room.',
    'Sing the chorus of your favorite upbeat song using only "la-la-la".',
    'Strike a superhero pose and give yourself an epic intro speech.',
    'Act out your morning routine in complete silence while everyone guesses.',
    'Try to whistle your favorite song for 15 seconds straight.',
  ],
  Family: [
    'Give everyone in the room a creative one-sentence compliment.',
    'Share your funniest childhood memory that the whole family still laughs about.',
    'Do 10 jumping jacks while naming 5 fruits alphabetically.',
    'Let the youngest person in the room pick a silly nickname for you for 10 minutes.',
    'Pretend you are a cooking show host and explain how to make tea in 30 seconds.',
    'Swap seats with the person across from you and copy their sitting posture.',
    'Tell a clean knock-knock joke until at least one family member groans or laughs.',
    'Do an impression of a famous cartoon character.',
  ],
  Friends: [
    'Hold a plank for 20 seconds while answering two rapid-fire trivia questions.',
    'Let the group choose a harmless funny emoji status for you for the next hour.',
    'Freestyle a 4-line rap about the last snack you ate.',
    'Try to make the person to your left laugh in under 20 seconds without touching them.',
    'Describe your favorite movie without naming any actor or the title.',
    'Talk only in questions until it is your turn again.',
    'Draw a cat blindfolded on paper (or in the air) in 10 seconds.',
    'Show the group the funniest saved meme in your gallery (family-friendly only!).',
  ],
};

function secureRandomIndex(max: number, exclude?: number): number {
  if (max <= 1) return 0;
  let picked = 0;
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const arr = new Uint32Array(1);
    do {
      crypto.getRandomValues(arr);
      picked = arr[0] % max;
    } while (exclude !== undefined && picked === exclude);
    return picked;
  }
  return exclude === 0 ? 1 : 0;
}

export const RandomDareGeneratorTool: React.FC = () => {
  const [category, setCategory] = useState<DareCategory>('Fun');
  const [index, setIndex] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const list = DARES[category];
  const currentDare = list[index % list.length];

  const handleCategoryChange = (nextCat: DareCategory) => {
    setCategory(nextCat);
    setIndex(secureRandomIndex(DARES[nextCat].length));
    setCopied(false);
  };

  const handleNextDare = () => {
    setIndex((prev) => secureRandomIndex(list.length, prev));
    setCopied(false);
  };

  const handleCopy = async () => {
    if (await copyTextToClipboard(`[${category} Dare] ${currentDare}`)) setCopied(true);
  };

  const handleDownload = () => {
    const content = [
      `Random Dare Generator — Category: ${category}`,
      `Picked Dare: ${currentDare}`,
      '',
      `All ${category} Dares:`,
      ...list.map((d, i) => `${i + 1}. ${d}`),
    ].join('\n');
    downloadTextFile(`random-dares-${category.toLowerCase()}.txt`, content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            Random Dare Generator (Safe Party Prompts via Crypto RNG)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pick a clean Fun, Family, or Friends category and draw an instant dare powered by Web Crypto (crypto.getRandomValues).
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
          {(['Fun', 'Family', 'Friends'] as DareCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-colors ${
                category === cat
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-6 text-center space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
            {category} Challenge #{(index % list.length) + 1}
          </p>
          <p className="text-lg sm:text-xl font-bold text-slate-900 max-w-xl mx-auto" data-testid="rdg-dare">
            {currentDare}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleNextDare}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <RefreshCw className="w-4 h-4" />
            Next Dare
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Dare' : 'Copy Dare'}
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
