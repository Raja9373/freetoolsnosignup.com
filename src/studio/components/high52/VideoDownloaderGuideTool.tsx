import React, { useState } from 'react';
import { BookOpen, Check, Copy, Download, ShieldCheck } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high52Export';

type PlatformKey = 'own' | 'creativecommons' | 'publicdomain';

const PLATFORM_GUIDES: Record<
  PlatformKey,
  { title: string; summary: string; steps: string[] }
> = {
  own: {
    title: '1. Exporting Your Own Videos Across Platforms',
    summary: 'Creators always retain rights to their own original uploads and can archive them via official account exports.',
    steps: [
      'YouTube Studio: Open Content -> pick your own video -> three-dot menu -> Download (MP4 up to 720p) or Google Takeout for original source files.',
      'Instagram & Facebook: Use Meta Accounts Center -> Your Information and Permissions -> Download Your Information to retrieve original MP4 archives.',
      'TikTok: Open Settings & Privacy -> Account -> Download Your Data to export all originally uploaded videos cleanly.',
    ],
  },
  creativecommons: {
    title: '2. Finding & Using Creative Commons (CC BY / CC0) Videos',
    summary: 'Creative Commons licenses let you reuse or remix clips legally when you follow attribution rules.',
    steps: [
      'Filter YouTube search results by Features -> Creative Commons to discover reusable CC-BY clips.',
      'Check Vimeo Creative Commons channels and verify whether Commercial Use is permitted (CC BY vs CC BY-NC).',
      'Always copy the creator credit string (Title, Author, License URL) into your project description before publishing.',
    ],
  },
  publicdomain: {
    title: '3. Public Domain & Royalty-Free Archive Sources',
    summary: 'Public domain archives and open stock libraries offer high-resolution footage free of copyright restrictions.',
    steps: [
      'Internet Archive (archive.org/details/movies) — historical films, Prelinger Archives, and NASA footage.',
      'Wikimedia Commons (commons.wikimedia.org) — educational WebM/OGV clips with explicit license metadata.',
      'Pexels Videos, Pixabay Videos, and NASA Image & Video Library — free HD B-roll for commercial and personal projects.',
    ],
  },
};

const LEGAL_CHECKLIST = [
  'Confirmed the video license (Own Work, CC0, Public Domain, or CC BY)',
  'Recorded attribution credit if using a CC BY licensed clip',
  'Using official studio export / authorized download button only',
  'Verified audio soundtrack in the clip is also cleared for reuse',
];

export const VideoDownloaderGuideTool: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PlatformKey>('own');
  const [checked, setChecked] = useState<boolean[]>([false, false, false, false]);
  const [copied, setCopied] = useState<boolean>(false);

  const current = PLATFORM_GUIDES[activeTab];

  const fullGuideText = Object.values(PLATFORM_GUIDES)
    .map((sec) => `${sec.title}\n${sec.summary}\n${sec.steps.map((s, i) => `  ${i + 1}. ${s}`).join('\n')}`)
    .join('\n\n');

  const handleCopy = async () => {
    if (await copyTextToClipboard(fullGuideText)) setCopied(true);
  };

  const handleDownload = () => {
    downloadTextFile('legal-video-sources-and-export-guide.txt', fullGuideText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            Legal Video Sources &amp; Official Self-Export Guide
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Learn how to legally export your own platform uploads and discover verified Public Domain &amp; Creative Commons video sources.
          </p>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            <strong>Information Guide Only:</strong> This page contains no third-party video downloader and does not fetch external streams. It lists official creator export tools and free public-domain libraries.
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {([
            { id: 'own' as const, label: 'Own Video Exports' },
            { id: 'creativecommons' as const, label: 'Creative Commons (CC)' },
            { id: 'publicdomain' as const, label: 'Public Domain Sources' },
          ]).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setCopied(false);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold border transition-colors ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3" data-testid="vdg-content">
          <h3 className="text-sm font-bold text-slate-900">{current.title}</h3>
          <p className="text-xs text-slate-600">{current.summary}</p>
          <ol className="space-y-2">
            {current.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-800">
                <span className="shrink-0 inline-flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-bold text-white mt-0.5">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
          <p className="text-xs font-bold uppercase text-slate-600">Copyright &amp; Licensing Checklist</p>
          {LEGAL_CHECKLIST.map((item, idx) => (
            <label key={idx} className="flex items-center gap-2 text-xs text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={checked[idx]}
                onChange={(e) =>
                  setChecked((prev) => prev.map((v, i) => (i === idx ? e.target.checked : v)))
                }
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              {item}
            </label>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Full Guide' : 'Copy Full Guide'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download Guide .txt
          </button>
        </div>
      </div>
    </div>
  );
};
