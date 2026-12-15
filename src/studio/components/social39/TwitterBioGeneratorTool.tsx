import React, { useMemo, useState } from 'react';
import { AtSign, Check, Copy, Download } from 'lucide-react';
import { clampChars, copyTextToClipboard, downloadTextFile } from './social39Export';

interface TwitterBioOption {
  id: number;
  angle: string;
  text: string;
}

const MAX_TWITTER_CHARS = 160;

export const TwitterBioGeneratorTool: React.FC = () => {
  const [name, setName] = useState<string>('Rohan Kapoor');
  const [niche, setNiche] = useState<string>('Indie SaaS & Web Performance');
  const [copiedId, setCopiedId] = useState<number | 'all' | null>(null);

  const bios = useMemo<TwitterBioOption[]>(() => {
    const cleanName = name.trim() || 'Your Name';
    const cleanNiche = niche.trim() || 'Tech & Startups';

    const templates: Array<{ angle: string; raw: string }> = [
      {
        angle: 'Builder / Maker',
        raw: `${cleanName} — Building in public around ${cleanNiche}. Sharing real lessons, tools & experiments every week.`,
      },
      {
        angle: 'Punchy Minimal',
        raw: `${cleanName} | ${cleanNiche}. Short threads, practical playbooks, zero fluff.`,
      },
      {
        angle: 'Community & Value',
        raw: `Hi, I'm ${cleanName}. Writing daily notes on ${cleanNiche} to help you work smarter and ship faster.`,
      },
      {
        angle: 'Authority & Insights',
        raw: `${cleanName} • Deep dives on ${cleanNiche}, teardown threads & actionable frameworks. DMs open for collabs.`,
      },
      {
        angle: 'Conversational',
        raw: `${cleanName}. Obsessed with ${cleanNiche}. Turning complex ideas into simple checklists you can actually use.`,
      },
    ];

    return templates.map((t, idx) => ({
      id: idx + 1,
      angle: t.angle,
      text: clampChars(t.raw, MAX_TWITTER_CHARS),
    }));
  }, [name, niche]);

  const exportText = useMemo(
    () =>
      bios
        .map((b) => `${b.id}. [${b.angle}] (${b.text.length}/${MAX_TWITTER_CHARS} chars)\n${b.text}`)
        .join('\n\n'),
    [bios],
  );

  const handleCopyOne = async (item: TwitterBioOption) => {
    const ok = await copyTextToClipboard(item.text);
    if (ok) setCopiedId(item.id);
  };

  const handleCopyAll = async () => {
    const ok = await copyTextToClipboard(exportText);
    if (ok) setCopiedId('all');
  };

  const handleDownload = () => {
    downloadTextFile('twitter-x-bios.txt', exportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <AtSign className="w-5 h-5 text-indigo-600" />
            Twitter / X Bio Generator (≤160 Characters)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Generate 5 sharp X (Twitter) bios tailored to your name and niche, strictly within the 160-character limit.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="tw-name" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Your Name / Handle
            </label>
            <input
              id="tw-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setCopiedId(null);
              }}
              placeholder="e.g. Rohan Kapoor"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="tw-niche" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Niche / Topic Focus
            </label>
            <input
              id="tw-niche"
              type="text"
              value={niche}
              onChange={(e) => {
                setNiche(e.target.value);
                setCopiedId(null);
              }}
              placeholder="e.g. AI Engineering, Personal Finance, Design"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
          >
            {copiedId === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedId === 'all' ? 'Copied All 5' : 'Copy All'}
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

        <div className="space-y-3">
          {bios.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                  Option {item.id} — {item.angle}
                </span>
                <span className="text-xs font-mono font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                  {item.text.length} / {MAX_TWITTER_CHARS} chars
                </span>
              </div>
              <p className="text-sm font-medium text-slate-900 bg-white border border-slate-200 rounded-lg p-3 leading-relaxed">
                {item.text}
              </p>
              <div className="flex items-center justify-between gap-3">
                <progress
                  value={item.text.length}
                  max={MAX_TWITTER_CHARS}
                  className="flex-1 h-2 rounded-full overflow-hidden accent-indigo-600"
                />
                <button
                  type="button"
                  onClick={() => handleCopyOne(item)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700"
                >
                  {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === item.id ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
