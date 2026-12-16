import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Hash } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high52Export';

type Platform = 'Instagram' | 'TikTok' | 'YouTube';

const PLATFORM_BASES: Record<
  Platform,
  { high: string[]; medium: string[]; nicheSuffixes: string[] }
> = {
  Instagram: {
    high: ['InstaDaily', 'ExplorePage', 'ReelsInstagram', 'ContentCreator', 'DailyInspiration', 'ViralReels', 'PhotoOfTheDay', 'InstaGood', 'TrendingNow', 'CreativeLife'],
    medium: ['CreatorCommunity', 'VisualStorytelling', 'LearnOnInstagram', 'BehindTheScenes', 'ReelsTips', 'BuildInPublic', 'DailyRoutine', 'ModernLiving', 'DigitalDiary', 'CuratedFeed'],
    nicheSuffixes: ['Tips', 'Guide', 'Ideas', 'Community', 'Inspo', 'Daily', 'Life', 'Lovers', 'Goals', 'Studio'],
  },
  TikTok: {
    high: ['ForYou', 'FYP', 'TikTokTrending', 'ForYouPage', 'ViralVideo', 'TikTokMadeMe', 'MustWatch', 'TrendingClips', 'WatchTillEnd', 'TikTokCreator'],
    medium: ['LearnOnTikTok', 'QuickHacks', 'CreatorTips', 'StoryTime', 'DailyHacks', 'StepByStep', 'HonestReview', 'TikTokTutorial', 'POV', 'RealTalk'],
    nicheSuffixes: ['Hacks', 'Tok', 'Tips', 'Tutorial', 'Challenge', 'Routine', 'Ideas', 'Vibes', 'Review', 'Secrets'],
  },
  YouTube: {
    high: ['YouTubeShorts', 'Shorts', 'SubscribeNow', 'TrendingVideo', 'YouTubeCreator', 'VideoOfTheDay', 'MustWatch', 'YTShorts', 'NewVideo', 'WatchNow'],
    medium: ['HowToGuide', 'StepByStepTutorial', 'BeginnerFriendly', 'DeepDive', 'CreatorWorkflow', 'ProTips', 'FullCourse', 'Explained', 'TechAndTips', 'CaseStudy'],
    nicheSuffixes: ['Tutorial', 'Course', 'Guide', 'Shorts', 'Tips', 'Walkthrough', 'Masterclass', 'Review', 'Roadmap', 'Explained'],
  },
};

function pascalWord(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9]/g, '').replace(/^./, (c) => c.toUpperCase());
}

export const AiHashtagGeneratorTool: React.FC = () => {
  const [topic, setTopic] = useState<string>('Home Fitness Workout');
  const [platform, setPlatform] = useState<Platform>('Instagram');
  const [copiedKey, setCopiedKey] = useState<string>('');

  const result = useMemo(() => {
    const cleanTopic = topic.trim() || 'Digital Marketing';
    const words = cleanTopic.split(/\s+/).map(pascalWord).filter(Boolean);
    const joined = words.join('') || 'Creative';
    const leadWord = words[0] || 'Daily';
    const base = PLATFORM_BASES[platform];

    const niche = base.nicheSuffixes
      .map((suf, i) => `#${i % 2 === 0 ? joined : leadWord}${suf}`)
      .slice(0, 10);

    const medium = base.medium
      .map((tag, i) => (i < 3 ? `#${leadWord}${tag}` : `#${tag}`))
      .slice(0, 10);

    const high = base.high.map((tag) => `#${tag}`).slice(0, 10);

    const all30 = Array.from(new Set([...high, ...medium, ...niche])).slice(0, 30);
    return {
      high,
      medium,
      niche,
      all30,
      allLine: all30.join(' '),
    };
  }, [topic, platform]);

  const handleCopy = async (key: string, text: string) => {
    if (await copyTextToClipboard(text)) setCopiedKey(key);
  };

  const handleDownload = () => {
    const content = [
      `30 ${platform} Hashtags for "${topic}"`,
      '',
      'All 30 Hashtags:',
      result.allLine,
      '',
      `High-Volume (10): ${result.high.join(' ')}`,
      `Medium-Competition (10): ${result.medium.join(' ')}`,
      `Niche-Targeted (10): ${result.niche.join(' ')}`,
    ].join('\n');
    downloadTextFile(`${platform.toLowerCase()}-30-hashtags.txt`, content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Hash className="w-5 h-5 text-indigo-600" />
            AI Hashtag Generator (30 High / Medium / Niche Mix)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Generate a balanced 30-hashtag set (10 High-Reach + 10 Medium + 10 Niche tags) tailored for Instagram, TikTok, or YouTube.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label htmlFor="ahg-topic" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Post / Video Topic
            </label>
            <input
              id="ahg-topic"
              type="text"
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value);
                setCopiedKey('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Platform
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(['Instagram', 'TikTok', 'YouTube'] as Platform[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setPlatform(p);
                    setCopiedKey('');
                  }}
                  className={`rounded-xl py-2 text-xs font-bold border transition-colors ${
                    platform === p
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3" data-testid="ahg-tiers">
          {[
            { key: 'high', title: 'High Reach (10)', tags: result.high },
            { key: 'medium', title: 'Medium Competition (10)', tags: result.medium },
            { key: 'niche', title: 'Niche Specific (10)', tags: result.niche },
          ].map((tier) => (
            <div key={tier.key} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-indigo-700">{tier.title}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(tier.key, tier.tags.join(' '))}
                  className="text-[11px] font-semibold text-indigo-700 hover:underline"
                >
                  {copiedKey === tier.key ? 'Copied' : 'Copy 10'}
                </button>
              </div>
              <p className="text-xs font-mono text-slate-800 leading-relaxed break-words">
                {tier.tags.join(' ')}
              </p>
            </div>
          ))}
        </div>

        <div>
          <label htmlFor="ahg-all" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            All {result.all30.length} Hashtags Ready to Paste
          </label>
          <textarea
            id="ahg-all"
            rows={4}
            readOnly
            value={result.allLine}
            data-testid="ahg-output"
            className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 text-sm font-mono text-slate-900 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => handleCopy('all', result.allLine)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copiedKey === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedKey === 'all' ? 'Copied All 30 Hashtags' : 'Copy All 30 Hashtags'}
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
