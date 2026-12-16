import React, { useMemo, useState } from 'react';
import { Baby, Check, Copy, Download, Sparkles } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high51Export';

type GenderChoice = 'Boy' | 'Girl' | 'Surprise';

const BOY_SUGGESTIONS = ['Aarav', 'Vivaan', 'Noah', 'Reyansh', 'Liam', 'Kabir', 'Rohan', 'Ethan'];
const GIRL_SUGGESTIONS = ['Aanya', 'Kiara', 'Maya', 'Saanvi', 'Aria', 'Meera', 'Zara', 'Diya'];
const UNISEX_SUGGESTIONS = ['Rowan', 'Bodhi', 'Quinn', 'Kai', 'Sage', 'Avery', 'Dylan', 'Shai'];

const TRAITS = [
  'Curious little explorer who asks 100 creative questions a day',
  'Warm-hearted storyteller with an infectious laugh',
  'Future builder who loves puzzles, music, and starry nights',
  'Calm, observant dreamer with a big caring heart',
  'Fearless adventurer who turns every rainy day into a game',
  'Bright leader who brings smiles to every room',
];

const HOBBIES = [
  'painting galaxies and building blanket forts',
  'strumming tiny guitars and rescuing stray puppies',
  'inventing backyard obstacle courses and baking cookies',
  'collecting shiny seashells and reading adventure books',
];

function deterministicHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const FutureBabyPredictorTool: React.FC = () => {
  const [parent1, setParent1] = useState<string>('Vikram');
  const [parent2, setParent2] = useState<string>('Nandini');
  const [genderChoice, setGenderChoice] = useState<GenderChoice>('Surprise');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const p1 = parent1.trim();
    const p2 = parent2.trim();
    const ready = p1.length > 0 && p2.length > 0;
    if (!ready) {
      return { ready: false, nameIdea: '', blended: '', trait: '', hobby: '', shareText: '' };
    }

    const normalizedSeed = `${[p1.toLowerCase(), p2.toLowerCase()].sort().join('+')}|${genderChoice}`;
    const h = deterministicHash(normalizedSeed);

    const pool =
      genderChoice === 'Boy'
        ? BOY_SUGGESTIONS
        : genderChoice === 'Girl'
          ? GIRL_SUGGESTIONS
          : UNISEX_SUGGESTIONS;

    const nameIdea = pool[h % pool.length];
    const trait = TRAITS[(h >> 3) % TRAITS.length];
    const hobby = HOBBIES[(h >> 6) % HOBBIES.length];

    // Fun blend nickname from parent initials/syllables
    const part1 = p1.slice(0, Math.min(3, p1.length));
    const part2 = p2.slice(-Math.min(3, p2.length)).toLowerCase();
    const blended = `${part1.charAt(0).toUpperCase()}${part1.slice(1).toLowerCase()}${part2}`;

    const shareText = `Future Baby Fun Prediction for ${p1} & ${p2} (${genderChoice}): Suggested Name "${nameIdea}" (Blend nickname: "${blended}") — ${trait}! Loves ${hobby}. (Just for fun!)`;

    return { ready: true, nameIdea, blended, trait, hobby, shareText };
  }, [parent1, parent2, genderChoice]);

  const handleCopy = async () => {
    if (!calc.shareText) return;
    if (await copyTextToClipboard(calc.shareText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!calc.ready) return;
    const content = [
      'Future Baby Predictor (Just for fun — Entertainment Only!)',
      `Parents: ${parent1.trim()} & ${parent2.trim()}`,
      `Choice: ${genderChoice}`,
      `Suggested Name: ${calc.nameIdea} (Fun Parent Blend Nickname: ${calc.blended})`,
      `Personality Trait: ${calc.trait}`,
      `Favorite Hobby: ${calc.hobby}`,
    ].join('\n');
    downloadTextFile('future-baby-prediction.txt', content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Baby className="w-5 h-5 text-pink-500" />
            Future Baby Name &amp; Trait Predictor
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter both parent names and pick Boy, Girl, or Surprise to generate a deterministic fun name suggestion, blend nickname, and personality trait.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-xl border border-pink-200 bg-pink-50 px-3 py-1.5 text-xs font-semibold text-pink-800">
          <Sparkles className="w-3.5 h-3.5" />
          Just for fun — entertainment only!
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="fbp-p1" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Parent 1 Name
            </label>
            <input
              id="fbp-p1"
              type="text"
              value={parent1}
              onChange={(e) => {
                setParent1(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-pink-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="fbp-p2" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Parent 2 Name
            </label>
            <input
              id="fbp-p2"
              type="text"
              value={parent2}
              onChange={(e) => {
                setParent2(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-pink-500 focus:outline-none"
            />
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Gender Choice
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(['Boy', 'Girl', 'Surprise'] as GenderChoice[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setGenderChoice(g);
                    setCopied(false);
                  }}
                  className={`rounded-xl py-2 text-xs font-bold border transition-colors ${
                    genderChoice === g
                      ? 'bg-pink-600 text-white border-pink-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </div>

        {calc.ready ? (
          <div className="rounded-2xl border border-pink-200 bg-pink-50/50 p-5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-pink-200 bg-white p-3.5">
                <p className="text-[11px] font-semibold uppercase text-pink-700">Suggested Name</p>
                <p className="mt-1 text-2xl font-black text-slate-900" data-testid="fbp-name">
                  {calc.nameIdea}
                </p>
                <p className="text-xs text-slate-500">Cute parent blend: {calc.blended}</p>
              </div>
              <div className="rounded-xl border border-pink-200 bg-white p-3.5">
                <p className="text-[11px] font-semibold uppercase text-pink-700">Future Superpower Trait</p>
                <p className="mt-1 text-sm font-bold text-slate-900" data-testid="fbp-trait">
                  {calc.trait}
                </p>
                <p className="text-xs text-slate-500 mt-1">Will love: {calc.hobby}</p>
              </div>
            </div>
            <p className="text-xs font-mono text-slate-700 bg-white rounded-lg border border-pink-100 px-3 py-2">
              {calc.shareText}
            </p>
          </div>
        ) : (
          <p className="text-xs text-slate-500">Enter both parent names above to see your fun prediction.</p>
        )}

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!calc.ready}
            className="inline-flex items-center gap-2 rounded-xl bg-pink-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-pink-700 disabled:opacity-50"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Share Text' : 'Copy Share Text'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!calc.ready}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>
      </div>
    </div>
  );
};
