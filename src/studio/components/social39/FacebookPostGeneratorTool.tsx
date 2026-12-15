import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, MessageSquare } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, toHashtags } from './social39Export';

type PostTone = 'Fun' | 'Professional' | 'Emotional';

interface FacebookPostVariant {
  id: number;
  format: string;
  body: string;
  hashtags: string;
  fullText: string;
}

const TONES: PostTone[] = ['Fun', 'Professional', 'Emotional'];

export const FacebookPostGeneratorTool: React.FC = () => {
  const [topic, setTopic] = useState<string>('Launching our weekend community coding workshop');
  const [tone, setTone] = useState<PostTone>('Fun');
  const [copiedId, setCopiedId] = useState<number | 'all' | null>(null);

  const posts = useMemo<FacebookPostVariant[]>(() => {
    const cleanTopic = topic.trim() || 'our latest community update';
    const baseTags = toHashtags(cleanTopic.replace(/\s+/g, ', '), 5);
    const toneTag =
      tone === 'Fun'
        ? '#GoodVibes #CommunityFun'
        : tone === 'Professional'
          ? '#Leadership #GrowthMindset'
          : '#Gratitude #HeartfeltStories';
    const hashtagLine = [...baseTags, ...toneTag.split(' ')].slice(0, 7).join(' ');

    const byTone: Record<PostTone, Array<{ format: string; body: string }>> = {
      Fun: [
        {
          format: 'Playful Announcement',
          body: `Big smile alert! 🎉 We are officially diving into ${cleanTopic}, and trust us — you are going to love what is coming.\n\nGrab a cup of coffee, bring a friend along, and tell us in the comments: what are you most excited to see first? 👇`,
        },
        {
          format: 'Quick 3-Point List',
          body: `3 quick reasons why ${cleanTopic} is the highlight of our week:\n1️⃣ Zero boring lectures — pure hands-on energy\n2️⃣ Awesome people sharing real ideas\n3️⃣ Plenty of surprises along the way\n\nDrop a 🙌 below if you're in!`,
        },
        {
          format: 'Engagement Poll Prompt',
          body: `Be honest — when it comes to ${cleanTopic}, are you Team "Jump right in" or Team "Take notes first"? 😄\n\nVote in the comments and tag a friend who needs to join us!`,
        },
      ],
      Professional: [
        {
          format: 'Key Update & Value',
          body: `We are pleased to share an important milestone: ${cleanTopic}.\n\nOur focus remains on delivering practical value, measurable outcomes, and clear guidance for everyone involved. Learn how you can participate and share your perspective in the comments below.`,
        },
        {
          format: 'Actionable Takeaways',
          body: `As we prepare for ${cleanTopic}, here are three core priorities guiding our approach:\n• Clarity: Simple steps anyone can apply immediately\n• Quality: Tested methods backed by real experience\n• Collaboration: Open Q&A and peer feedback\n\nWhat key question would you like us to address?`,
        },
        {
          format: 'Thought Leadership Prompt',
          body: `One insight we keep seeing around ${cleanTopic}: consistent execution beats overcomplication every single time.\n\nWe would love to hear from our network — what has worked best for your team lately?`,
        },
      ],
      Emotional: [
        {
          format: 'Heartfelt Story',
          body: `Sometimes the smallest beginnings turn into the moments we remember most. Today, seeing ${cleanTopic} come to life means more to us than words can express. ❤️\n\nThank you to everyone who believed in this journey from day one. Tell us a memory or milestone you're proud of this month.`,
        },
        {
          format: 'Gratitude & Community',
          body: `Behind ${cleanTopic} are real people, late nights, encouraging messages, and a shared belief that we grow stronger together.\n\nIf someone has supported your dreams recently, tag them below to say thank you today. 🌟`,
        },
        {
          format: 'Inspiring Reflection',
          body: `If you've been waiting for a sign to take the next step, let ${cleanTopic} be that reminder: progress starts the moment you decide to show up.\n\nShare this with someone who could use a little encouragement today.`,
        },
      ],
    };

    return byTone[tone].map((item, idx) => {
      const fullText = `${item.body}\n\n${hashtagLine}`;
      return {
        id: idx + 1,
        format: item.format,
        body: item.body,
        hashtags: hashtagLine,
        fullText,
      };
    });
  }, [topic, tone]);

  const exportText = useMemo(
    () =>
      posts
        .map((p) => `[Variant ${p.id} — ${tone} / ${p.format}]\n${p.fullText}`)
        .join('\n\n====================================\n\n'),
    [posts, tone],
  );

  const handleCopyOne = async (post: FacebookPostVariant) => {
    const ok = await copyTextToClipboard(post.fullText);
    if (ok) setCopiedId(post.id);
  };

  const handleCopyAll = async () => {
    const ok = await copyTextToClipboard(exportText);
    if (ok) setCopiedId('all');
  };

  const handleDownload = () => {
    downloadTextFile(`facebook-posts-${tone.toLowerCase()}.txt`, exportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-indigo-600" />
            Facebook Post Generator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter your topic and select a tone (Fun, Professional, or Emotional) to generate 3 ready-to-publish Facebook posts with hashtags.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div className="md:col-span-2">
            <label htmlFor="fb-topic" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Post Topic / Announcement
            </label>
            <input
              id="fb-topic"
              type="text"
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value);
                setCopiedId(null);
              }}
              placeholder="e.g. Opening our new neighborhood bakery this Saturday"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">Tone</span>
            <div className="grid grid-cols-3 gap-1.5">
              {TONES.map((tOption) => (
                <button
                  key={tOption}
                  type="button"
                  onClick={() => {
                    setTone(tOption);
                    setCopiedId(null);
                  }}
                  className={`rounded-xl py-2 px-2 text-xs font-bold border transition-colors ${
                    tone === tOption
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {tOption}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
          >
            {copiedId === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedId === 'all' ? 'Copied All 3' : 'Copy All'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>

        <div className="space-y-4">
          {posts.map((post) => (
            <div
              key={post.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                  Variant {post.id} — {tone} ({post.format})
                </span>
                <span className="text-xs font-mono text-slate-500">
                  {post.fullText.length} chars
                </span>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-sm text-slate-900 bg-white border border-slate-200 rounded-lg p-3.5 leading-relaxed">
                {post.body}
              </pre>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-indigo-700">{post.hashtags}</span>
                <button
                  type="button"
                  onClick={() => handleCopyOne(post)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700"
                >
                  {copiedId === post.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === post.id ? 'Copied' : 'Copy Post'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
