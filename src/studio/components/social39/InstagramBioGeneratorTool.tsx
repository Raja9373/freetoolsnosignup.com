import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Sparkles } from 'lucide-react';
import { clampChars, copyTextToClipboard, downloadTextFile } from './social39Export';

interface BioVariant {
  id: number;
  style: string;
  text: string;
}

const MAX_IG_CHARS = 150;

export const InstagramBioGeneratorTool: React.FC = () => {
  const [name, setName] = useState<string>('Aanya Verma');
  const [niche, setNiche] = useState<string>('Digital Marketing & Reels');
  const [includeEmojis, setIncludeEmojis] = useState<boolean>(true);
  const [copiedId, setCopiedId] = useState<number | 'all' | null>(null);

  const variants = useMemo<BioVariant[]>(() => {
    const cleanName = name.trim() || 'Your Name';
    const cleanNiche = niche.trim() || 'Content Creator';
    const e = (icon: string) => (includeEmojis ? `${icon} ` : '');

    const rawTemplates: Array<{ style: string; lines: string[] }> = [
      {
        style: 'Creator & Value',
        lines: [
          `${e('✨')}${cleanName}`,
          `${e('🎯')}${cleanNiche}`,
          `${e('📌')}Daily tips, guides & real results`,
          `${e('👇')}Start here`,
        ],
      },
      {
        style: 'Minimal Aesthetic',
        lines: [
          `${cleanName} | ${cleanNiche}`,
          `${e('🌿')}Simple ideas that actually work`,
          `${e('📩')}DM for collabs`,
        ],
      },
      {
        style: 'Authority & Growth',
        lines: [
          `${e('🚀')}${cleanName}`,
          `Helping you master ${cleanNiche}`,
          `${e('💡')}Actionable playbooks every week`,
          `${e('🔗')}Free resources below`,
        ],
      },
      {
        style: 'Personal Brand',
        lines: [
          `${e('👋')}Hi, I'm ${cleanName}`,
          `${e('🔥')}Sharing my journey in ${cleanNiche}`,
          `${e('🤝')}Building a community of doers`,
        ],
      },
      {
        style: 'Punchy & Direct',
        lines: [
          `${cleanName} ${includeEmojis ? '• ⚡' : '•'} ${cleanNiche}`,
          `${e('📈')}No fluff — just practical takeaways`,
          `${e('👇')}Tap the link`,
        ],
      },
    ];

    return rawTemplates.map((tpl, idx) => ({
      id: idx + 1,
      style: tpl.style,
      text: clampChars(tpl.lines.join('\n'), MAX_IG_CHARS),
    }));
  }, [name, niche, includeEmojis]);

  const allText = useMemo(
    () =>
      variants
        .map((v) => `[${v.id}] ${v.style} (${v.text.length}/${MAX_IG_CHARS} chars)\n${v.text}`)
        .join('\n\n---\n\n'),
    [variants],
  );

  const handleCopyOne = async (variant: BioVariant) => {
    const ok = await copyTextToClipboard(variant.text);
    if (ok) setCopiedId(variant.id);
  };

  const handleCopyAll = async () => {
    const ok = await copyTextToClipboard(allText);
    if (ok) setCopiedId('all');
  };

  const handleDownload = () => {
    downloadTextFile('instagram-bios.txt', allText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            Instagram Bio Generator (≤150 Characters)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter your name and niche to build 5 profile-ready Instagram bios capped strictly at 150 characters.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ig-name" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Name / Brand
            </label>
            <input
              id="ig-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setCopiedId(null);
              }}
              placeholder="e.g. Aanya Verma"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="ig-niche" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Niche / Specialty
            </label>
            <input
              id="ig-niche"
              type="text"
              value={niche}
              onChange={(e) => {
                setNiche(e.target.value);
                setCopiedId(null);
              }}
              placeholder="e.g. Fitness Coach, Tech Reviews, Home Baking"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={includeEmojis}
              onChange={(e) => {
                setIncludeEmojis(e.target.checked);
                setCopiedId(null);
              }}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Include Emojis in Bios
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyAll}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 transition-colors"
            >
              {copiedId === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copiedId === 'all' ? 'Copied All 5' : 'Copy All'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 transition-colors"
            >
              <Download className="w-4 h-4" />
              Download .txt
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {variants.map((variant) => (
            <div
              key={variant.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                    Option {variant.id} — {variant.style}
                  </span>
                  <span className="text-xs font-mono font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                    {variant.text.length} / {MAX_IG_CHARS} chars
                  </span>
                </div>
                <pre className="whitespace-pre-wrap font-sans text-sm text-slate-900 bg-white border border-slate-200 rounded-lg p-3 leading-relaxed">
                  {variant.text}
                </pre>
              </div>
              <div className="flex items-center justify-between gap-3">
                <progress
                  value={variant.text.length}
                  max={MAX_IG_CHARS}
                  className="flex-1 h-2 rounded-full overflow-hidden accent-indigo-600"
                />
                <button
                  type="button"
                  onClick={() => handleCopyOne(variant)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
                >
                  {copiedId === variant.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === variant.id ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
