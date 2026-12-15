import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Hash, MessageSquare } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high49Export';

type Mood = 'Inspiring' | 'Witty' | 'Aesthetic' | 'Travel' | 'Cozy' | 'Bold';

const MOOD_META: Record<Mood, { emoji: string; tags: string[] }> = {
  Inspiring: { emoji: '✨', tags: ['DailyInspiration', 'MindsetShift', 'KeepGrowing', 'GoodEnergy', 'MakeItCount'] },
  Witty: { emoji: '😄', tags: ['GoodVibesOnly', 'MoodToday', 'JustForLaughs', 'RealTalk', 'Relatable'] },
  Aesthetic: { emoji: '🤍', tags: ['MinimalAesthetic', 'VisualDiary', 'SoftTones', 'SlowLiving', 'CuratedLife'] },
  Travel: { emoji: '🌍', tags: ['Wanderlust', 'ExploreMore', 'TravelDiaries', 'PostcardMoment', 'RoamFree'] },
  Cozy: { emoji: '☕', tags: ['CozyVibes', 'SimpleJoys', 'WeekendMood', 'WarmMoments', 'HomeVibes'] },
  Bold: { emoji: '🔥', tags: ['MainCharacter', 'Unstoppable', 'LevelUp', 'OwnTheDay', 'NoLimits'] },
};

function slugHashtag(word: string): string {
  return word
    .replace(/[^a-zA-Z0-9]/g, '')
    .replace(/^./, (c) => c.toUpperCase());
}

export const AiCaptionGeneratorTool: React.FC = () => {
  const [topic, setTopic] = useState<string>('Sunset coffee by the beach');
  const [mood, setMood] = useState<Mood>('Aesthetic');
  const [includeEmoji, setIncludeEmoji] = useState<boolean>(true);
  const [copiedId, setCopiedId] = useState<string>('');

  const data = useMemo(() => {
    const t = topic.trim() || 'this moment';
    const meta = MOOD_META[mood];
    const em = includeEmoji ? ` ${meta.emoji}` : '';

    const captions = [
      `Chasing simple moments like ${t.toLowerCase()}.${em}`,
      `Nothing beats ${t.toLowerCase()} when the day slows down.${em}`,
      `Proof that ${t.toLowerCase()} is always a good idea.${em}`,
      `Collecting memories, starting with ${t.toLowerCase()}.${em}`,
      `POV: You paused everything just to enjoy ${t.toLowerCase()}.${em}`,
      `Less rush, more ${t.toLowerCase()}.${em}`,
      `How would you rate ${t.toLowerCase()} from 1 to 10? Drop it below!${em}`,
      `Saved this frame of ${t.toLowerCase()} for rainy days.${em}`,
      `Here for the ${mood.toLowerCase()} energy and ${t.toLowerCase()}.${em}`,
      `Bookmark this reminder to make time for ${t.toLowerCase()} this week.${em}`,
    ];

    const topicWords = t
      .split(/\s+/)
      .map(slugHashtag)
      .filter((w) => w.length >= 3);

    const combinedTopicTag = topicWords.slice(0, 2).join('');
    const dynamicTags = [
      combinedTopicTag,
      ...topicWords.slice(0, 4),
      `${topicWords[0] || 'Daily'}Vibes`,
      ...meta.tags,
      'PhotoOfTheDay',
      'InstaDaily',
      'ContentCreator',
    ]
      .filter(Boolean)
      .filter((tag, idx, arr) => arr.findIndex((x) => x.toLowerCase() === tag.toLowerCase()) === idx)
      .slice(0, 10)
      .map((tag) => `#${tag}`);

    return { captions, hashtags: dynamicTags, hashtagLine: dynamicTags.join(' ') };
  }, [topic, mood, includeEmoji]);

  const handleCopy = async (id: string, text: string) => {
    if (await copyTextToClipboard(text)) setCopiedId(id);
  };

  const handleDownload = () => {
    const content = [
      `Photo Topic: ${topic}`,
      `Mood: ${mood}`,
      '',
      '--- 10 CAPTIONS ---',
      ...data.captions.map((c, i) => `${i + 1}. ${c}`),
      '',
      '--- 10 HASHTAGS ---',
      data.hashtagLine,
    ].join('\n');
    downloadTextFile('social-captions-and-hashtags.txt', content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-indigo-600" />
            Caption & Hashtag Generator (10 Captions + 10 Hashtags)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter your photo topic and mood to generate 10 ready-to-post social captions and 10 matched hashtags instantly.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div className="sm:col-span-2">
            <label htmlFor="acg-topic" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Photo Topic
            </label>
            <input
              id="acg-topic"
              type="text"
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              placeholder="e.g. Mountain road trip, Morning gym session..."
            />
          </div>
          <div>
            <label htmlFor="acg-mood" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Mood
            </label>
            <select
              id="acg-mood"
              value={mood}
              onChange={(e) => {
                setMood(e.target.value as Mood);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {(Object.keys(MOOD_META) as Mood[]).map((m) => (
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

        <div className="space-y-2" data-testid="acg-captions">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            10 Generated Captions
          </h3>
          {data.captions.map((cap, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
            >
              <p className="text-sm text-slate-800">
                <span className="font-mono text-xs font-bold text-slate-400 mr-2">{idx + 1}.</span>
                {cap}
              </p>
              <button
                type="button"
                onClick={() => handleCopy(`c-${idx}`, `${cap}\n\n${data.hashtagLine}`)}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {copiedId === `c-${idx}` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedId === `c-${idx}` ? 'Copied' : 'Copy'}
              </button>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase text-indigo-800 flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5" />
              10 Matched Hashtags
            </h3>
            <button
              type="button"
              onClick={() => handleCopy('tags', data.hashtagLine)}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              {copiedId === 'tags' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedId === 'tags' ? 'Copied Hashtags' : 'Copy Hashtags'}
            </button>
          </div>
          <p className="text-sm font-mono text-indigo-900 break-words" data-testid="acg-hashtags">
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
            {copiedId === 'all' ? 'Copied All' : 'Copy All Captions & Hashtags'}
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
