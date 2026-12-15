import React, { useMemo, useState } from 'react';
import { BookOpen, Check, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high49Export';

type Theme = 'Adventure' | 'Mystery' | 'Sci-Fi' | 'Fantasy' | 'Motivational';
type Length = 'short' | 'medium' | 'long';

interface StoryVariant {
  id: string;
  title: string;
  intro: string;
  conflict: string;
  twist: string;
  end: string;
  fullText: string;
  wordCount: number;
}

const THEME_MOTIFS: Record<
  Theme,
  { artifact: string; obstacle: string; secret: string; reward: string }
> = {
  Adventure: {
    artifact: 'a brass compass etched with forgotten coordinates',
    obstacle: 'a sudden monsoon flood cutting off the only bridge',
    secret: 'the old map was drawn backwards to guard a hidden valley',
    reward: 'a safe passage that reconnected two isolated towns',
  },
  Mystery: {
    artifact: 'an unsigned letter tucked inside a locked clocktower ledger',
    obstacle: 'every witness giving the exact same rehearsed alibi',
    secret: 'the missing heirloom had been hidden in plain sight on the town crest',
    reward: 'the truth restored and a decade-old accusation cleared',
  },
  'Sci-Fi': {
    artifact: 'a dormant relay beacon broadcasting from beneath the surface',
    obstacle: 'a solar storm scrambling every navigation satellite overhead',
    secret: 'the signal was not a distress call—it was an archive sent by their own future colony',
    reward: 'a clean power blueprint that saved the entire outpost',
  },
  Fantasy: {
    artifact: 'a lantern whose flame burned silver whenever lies were spoken',
    obstacle: 'an ancient stone gate sealed by three forgotten riddles',
    secret: 'the guardian spirit was waiting for someone willing to give rather than take',
    reward: 'the return of spring rain across the parched kingdom',
  },
  Motivational: {
    artifact: 'a worn notebook filled with half-finished sketches and bold goals',
    obstacle: 'three consecutive rejections that nearly ended the dream',
    secret: 'the toughest critic had quietly kept the very first prototype on their desk',
    reward: 'a community workshop that inspired dozens of new creators',
  },
};

export const AiStoryGeneratorTool: React.FC = () => {
  const [hero, setHero] = useState<string>('Aarav');
  const [place, setPlace] = useState<string>('Jaipur');
  const [theme, setTheme] = useState<Theme>('Adventure');
  const [length, setLength] = useState<Length>('medium');
  const [copiedId, setCopiedId] = useState<string>('');

  const variants = useMemo<StoryVariant[]>(() => {
    const h = hero.trim() || 'Maya';
    const p = place.trim() || 'the harbor city';
    const m = THEME_MOTIFS[theme];

    const extraMid =
      length === 'short'
        ? ''
        : length === 'medium'
          ? ` Along the narrow lanes of ${p}, ${h} paused to weigh every clue before taking the next decisive step.`
          : ` Along the narrow lanes of ${p}, ${h} paused to weigh every clue, remembering old stories told by elders at dusk. Every lantern cast long shadows, yet clarity arrived the moment ${h} stopped rushing and began observing the smallest details.`;

    const extraClose =
      length === 'long'
        ? ` Months later, travelers visiting ${p} still spoke of how calm resolve turned an impossible afternoon into a lasting legend.`
        : '';

    const rawList = [
      {
        id: 'classic',
        title: `Variant 1: Classic ${theme} Arc`,
        intro: `At sunrise in ${p}, ${h} discovered ${m.artifact}, unaware that the quiet morning was about to change forever.`,
        conflict: `Before noon, ${h} faced ${m.obstacle}, forcing an urgent choice between turning back and trusting an untested instinct.${extraMid}`,
        twist: `Just when every path seemed blocked, ${h} realized ${m.secret}.`,
        end: `By nightfall, ${h} walked back into ${p} carrying ${m.reward}.${extraClose}`,
      },
      {
        id: 'first-person',
        title: `Variant 2: First-Person Journal`,
        intro: `My name is ${h}, and I never expected an ordinary day in ${p} to begin with ${m.artifact}.`,
        conflict: `Within hours, I ran straight into ${m.obstacle}. Everyone told me to wait for safer conditions, yet I knew waiting meant losing our only chance.${extraMid}`,
        twist: `Then came the breakthrough I almost missed: ${m.secret}.`,
        end: `Looking out over ${p} tonight, I can still hardly believe we came home with ${m.reward}.${extraClose}`,
      },
      {
        id: 'cinematic',
        title: `Variant 3: Cinematic Fast-Paced Scene`,
        intro: `Rain tapped against the rooftops of ${p} as ${h} lifted ${m.artifact} into the light.`,
        conflict: `No time to hesitate—ahead lay ${m.obstacle}, and the clock was already running down.${extraMid}`,
        twist: `One sharp glance changed everything: ${m.secret}.`,
        end: `With a steady breath, ${h} sealed the victory, leaving ${p} with ${m.reward}.${extraClose}`,
      },
    ];

    return rawList.map((v) => {
      const fullText = `${v.title}\n\n[Intro]\n${v.intro}\n\n[Conflict]\n${v.conflict}\n\n[Twist]\n${v.twist}\n\n[End]\n${v.end}`;
      const wordCount = fullText.trim().split(/\s+/).filter(Boolean).length;
      return { ...v, fullText, wordCount };
    });
  }, [hero, place, theme, length]);

  const handleCopy = async (id: string, text: string) => {
    if (await copyTextToClipboard(text)) setCopiedId(id);
  };

  const handleDownloadAll = () => {
    const content = variants.map((v) => v.fullText).join('\n\n==============================\n\n');
    downloadTextFile('generated-stories.txt', content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            Story Generator (3 Structured Narrative Variants)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Build complete stories with clear Intro, Conflict, Twist, and Ending slots customized to your hero, setting, theme, and length.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="asg-hero" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Hero Name
            </label>
            <input
              id="asg-hero"
              type="text"
              value={hero}
              onChange={(e) => {
                setHero(e.target.value);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="asg-place" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Setting / Place
            </label>
            <input
              id="asg-place"
              type="text"
              value={place}
              onChange={(e) => {
                setPlace(e.target.value);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="asg-theme" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Story Theme
            </label>
            <select
              id="asg-theme"
              value={theme}
              onChange={(e) => {
                setTheme(e.target.value as Theme);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {(['Adventure', 'Mystery', 'Sci-Fi', 'Fantasy', 'Motivational'] as Theme[]).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="asg-length" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Story Length
            </label>
            <select
              id="asg-length"
              value={length}
              onChange={(e) => {
                setLength(e.target.value as Length);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              <option value="short">Short</option>
              <option value="medium">Medium</option>
              <option value="long">Long</option>
            </select>
          </div>
        </div>

        <div className="space-y-4" data-testid="asg-variants">
          {variants.map((v) => (
            <div key={v.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  {v.title} <span className="text-xs font-normal text-slate-500">({v.wordCount} words)</span>
                </h3>
                <button
                  type="button"
                  onClick={() => handleCopy(v.id, v.fullText)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  {copiedId === v.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === v.id ? 'Copied' : 'Copy Story'}
                </button>
              </div>
              <div className="space-y-1.5 text-sm text-slate-800 leading-relaxed">
                <p>
                  <strong className="text-indigo-700">Intro:</strong> {v.intro}
                </p>
                <p>
                  <strong className="text-indigo-700">Conflict:</strong> {v.conflict}
                </p>
                <p>
                  <strong className="text-indigo-700">Twist:</strong> {v.twist}
                </p>
                <p>
                  <strong className="text-indigo-700">End:</strong> {v.end}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() =>
              handleCopy('all', variants.map((v) => v.fullText).join('\n\n---\n\n'))
            }
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copiedId === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedId === 'all' ? 'Copied All 3 Stories' : 'Copy All 3 Variants'}
          </button>
          <button
            type="button"
            onClick={handleDownloadAll}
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
