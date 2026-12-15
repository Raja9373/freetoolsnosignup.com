import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Video } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, toHashtags } from './social39Export';

export const YoutubeDescriptionGeneratorTool: React.FC = () => {
  const [title, setTitle] = useState<string>('How to Build a Clean Productivity System in 2025');
  const [keywords, setKeywords] = useState<string>(
    'productivity system, time management, deep work, daily workflow',
  );
  const [cta, setCta] = useState<string>(
    'Subscribe for weekly tutorials and grab the free template in the links below!',
  );
  const [websiteUrl, setWebsiteUrl] = useState<string>('https://yourwebsite.com');
  const [copied, setCopied] = useState<boolean>(false);

  const generated = useMemo(() => {
    const cleanTitle = title.trim() || 'Your Video Title';
    const kwList = keywords
      .split(/[,|\n]+/)
      .map((k) => k.trim())
      .filter(Boolean);
    const primaryKw = kwList[0] || 'this topic';
    const secondaryKw = kwList.slice(1, 4).join(', ') || 'practical strategies and examples';
    const cleanCta = cta.trim() || 'Like, comment, and subscribe for more practical videos!';
    const cleanUrl = websiteUrl.trim() || 'https://yourwebsite.com';
    const hashtags = toHashtags(kwList.length > 0 ? kwList.join(',') : cleanTitle, 6);

    const description = [
      `In this video, we break down ${cleanTitle} step by step so you can master ${primaryKw} without wasting hours on trial and error. We also cover ${secondaryKw} with clear real-world examples you can apply right away.`,
      '',
      `👉 ${cleanCta}`,
      '',
      '⏱️ TIMESTAMPS / CHAPTERS',
      `00:00 Introduction to ${cleanTitle}`,
      `01:15 Why ${primaryKw} Matters Right Now`,
      '03:30 Step-by-Step Setup & Walkthrough',
      '06:10 Common Mistakes to Avoid',
      '08:25 Quick Checklist & Final Takeaway',
      '',
      '🔗 HELPFUL LINKS & RESOURCES',
      `• Official Website & Free Guide: ${cleanUrl}`,
      `• Recommended Tools & Notes: ${cleanUrl}/resources`,
      `• Business & Sponsorship Inquiries: contact@${cleanUrl.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] || 'example.com'}`,
      '',
      '💬 JOIN THE CONVERSATION',
      `What part of ${primaryKw} do you want us to cover next? Drop your question in the comments!`,
      '',
      hashtags.join(' '),
    ].join('\n');

    const words = description.trim().split(/\s+/).filter(Boolean).length;
    return {
      description,
      words,
      chars: description.length,
      hashtags,
    };
  }, [title, keywords, cta, websiteUrl]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(generated.description);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    downloadTextFile('youtube-video-description.txt', generated.description);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Video className="w-5 h-5 text-indigo-600" />
            YouTube Description Generator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Create an SEO-friendly YouTube video description complete with timestamps, CTA, links section, and hashtags.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="yt-title" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Video Title
            </label>
            <input
              id="yt-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setCopied(false);
              }}
              placeholder="Enter your YouTube video title"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="yt-keywords" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Target Keywords (Comma Separated)
            </label>
            <input
              id="yt-keywords"
              type="text"
              value={keywords}
              onChange={(e) => {
                setKeywords(e.target.value);
                setCopied(false);
              }}
              placeholder="e.g. seo tips, youtube growth, video editing"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="yt-cta" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Call to Action (CTA)
            </label>
            <input
              id="yt-cta"
              type="text"
              value={cta}
              onChange={(e) => {
                setCta(e.target.value);
                setCopied(false);
              }}
              placeholder="e.g. Subscribe and download the free workbook!"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="yt-url" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Website / Resource URL
            </label>
            <input
              id="yt-url"
              type="text"
              value={websiteUrl}
              onChange={(e) => {
                setWebsiteUrl(e.target.value);
                setCopied(false);
              }}
              placeholder="https://yourwebsite.com"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-indigo-700">
              Live Description Preview
            </span>
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-indigo-800" data-testid="yt-word-count">
                {generated.words} words
              </span>
              <span className="rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-slate-700">
                {generated.chars} / 5,000 chars
              </span>
            </div>
          </div>

          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-900 bg-white border border-slate-200 rounded-xl p-4">
            {generated.description}
          </pre>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Description' : 'Copy Description'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>
      </div>
    </div>
  );
};
