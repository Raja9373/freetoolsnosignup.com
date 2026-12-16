import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Film, Hash } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high50Export';

type Mood = 'Funny' | 'Trending' | 'Motivational' | 'Storytime' | 'Tutorial' | 'Relatable';

const MOOD_DATA: Record<Mood, { emoji: string; tags: string[] }> = {
  Funny: { emoji: '😂', tags: ['ForYouPage', 'ComedyClips', 'LaughOutLoud', 'DailyHumor', 'MoodToday'] },
  Trending: { emoji: '🔥', tags: ['ViralVideo', 'FYP', 'TrendingNow', 'ExplorePage', 'MustWatch'] },
  Motivational: { emoji: '💪', tags: ['Mindset', 'DailyMotivation', 'KeepPushing', 'GrowthJourney', 'HustleSmart'] },
  Storytime: { emoji: '👀', tags: ['StoryTime', 'WaitTillTheEnd', 'PlotTwist', 'TrueStory', 'WatchThis'] },
  Tutorial: { emoji: '💡', tags: ['LearnOnTikTok', 'QuickTips', 'HowToGuide', 'LifeHacks', 'CreatorTips'] },
  Relatable: { emoji: '😅', tags: ['Relatable', 'RealTalk', 'EverydayLife', 'SoTrue', 'POV'] },
};

function cleanTag(word: string): string {
  return word.replace(/[^a-zA-Z0-9]/g, '').replace(/^./, (c) => c.toUpperCase());
}

export const TiktokCaptionGeneratorTool: React.FC = () => {
  const [topic, setTopic] = useState<string>('5-second morning productivity hack');
  const [mood, setMood] = useState<Mood>('Tutorial');
  const [includeEmoji, setIncludeEmoji] = useState<boolean>(true);
  const [copiedId, setCopiedId] = useState<string>('');

  const data = useMemo(() => {
    const t = topic.trim() || 'this clip';
    const meta = MOOD_DATA[mood];
    const em = includeEmoji ? ` ${meta.emoji}` : '';

    const captions = [
      `Wait for the end — ${t.toLowerCase()} changed everything.${em}`,
      `Trying ${t.toLowerCase()} so you don't have to guess.${em}`,
      `Why didn't anyone tell me about ${t.toLowerCase()} sooner?${em}`,
      `POV: You finally nailed ${t.toLowerCase()}.${em}`,
      `Save this ${t.toLowerCase()} before scrolling past!${em}`,
      `Part 1: Honest breakdown of ${t.toLowerCase()}.${em}`,
      `Would you actually try ${t.toLowerCase()}? Yes or no in comments.${em}`,
      `60 seconds of pure ${mood.toLowerCase()} energy: ${t.toLowerCase()}.${em}`,
      `Send this to someone who needs ${t.toLowerCase()} today.${em}`,
      `No gatekeeping — here is my exact ${t.toLowerCase()} routine.${em}`,
    ];

    const words = t.split(/\s+/).map(cleanTag).filter((w) => w.length >= 3);
    const hashtags = [
      words.slice(0, 2).join(''),
      ...words.slice(0, 3),
      ...meta.tags,
      'TikTokCreator',
      'FYPシ',
      'WatchTillEnd',
    ]
      .filter(Boolean)
      .filter((tag, idx, arr) => arr.findIndex((x) => x.toLowerCase() === tag.toLowerCase()) === idx)
      .slice(0, 10)
      .map((tag) => `#${tag}`);

    return { captions, hashtags, hashtagLine: hashtags.join(' ') };
  }, [topic, mood, includeEmoji]);

  const handleCopy = async (id: string, text: string) => {
    if (await copyTextToClipboard(text)) setCopiedId(id);
  };

  const handleDownload = () => {
    const content = [
      `Video Topic: ${topic}`,
      `Mood: ${mood}`,
      '',
      '--- 10 TIKTOK CAPTIONS ---',
      ...data.captions.map((c, i) => `${i + 1}. ${c}`),
      '',
      '--- 10 HASHTAGS ---',
      data.hashtagLine,
    ].join('\n');
    downloadTextFile('tiktok-captions.txt', content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Film className="w-5 h-5 text-indigo-600" />
            TikTok Caption & Hashtag Generator (10 Hooks + 10 Tags)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter your short-video topic and mood to get 10 high-retention captions plus 10 relevant hashtags ready to copy.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label htmlFor="tcg-topic" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Video Topic
            </label>
            <input
              id="tcg-topic"
              type="text"
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="tcg-mood" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Video Mood
            </label>
            <select
              id="tcg-mood"
              value={mood}
              onChange={(e) => {
                setMood(e.target.value as Mood);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {(Object.keys(MOOD_DATA) as Mood[]).map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={includeEmoji}
            onChange={(e) => {
              setIncludeEmoji(e.target.checked);
              setCopiedId('');
            }}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Include mood emoji
        </label>

        <div className="space-y-2" data-testid="tcg-captions">
          {data.captions.map((cap, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
            >
              <p className="text-sm text-slate-800">
                <span className="font-mono text-xs font-bold text-slate-400 mr-2">{i + 1}.</span>
                {cap}
              </p>
              <button
                type="button"
                onClick={() => handleCopy(`c-${i}`, `${cap}\n\n${data.hashtagLine}`)}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {copiedId === `c-${i}` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedId === `c-${i}` ? 'Copied' : 'Copy'}
              </button>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase text-indigo-800 flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5" />
              10 Viral Hashtags
            </span>
            <button
              type="button"
              onClick={() => handleCopy('tags', data.hashtagLine)}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              {copiedId === 'tags' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedId === 'tags' ? 'Copied Tags' : 'Copy Tags'}
            </button>
          </div>
          <p className="text-sm font-mono text-indigo-900 break-words" data-testid="tcg-hashtags">
            {data.hashtagLine}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() =>
              handleCopy('all', `${data.captions.map((c, i) => `${i + 1}. ${c}`).join('\n')}\n\n${data.hashtagLine}`)
            }
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copiedId === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedId === 'all' ? 'Copied All' : 'Copy All'}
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
