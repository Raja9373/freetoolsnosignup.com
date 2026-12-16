import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Tag } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high51Export';

export const YoutubeTagGeneratorTool: React.FC = () => {
  const [topic, setTopic] = useState<string>('React TypeScript Tutorial');
  const [yearTag, setYearTag] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const clean = topic.trim() || 'coding tutorial';
    const lower = clean.toLowerCase();
    const words = lower.split(/\s+/).filter((w) => w.length >= 2);
    const mainWord = words[0] || 'video';
    const secWord = words[1] || 'guide';
    const year = String(new Date().getFullYear());

    const rawTags = [
      lower,
      `${lower} for beginners`,
      `how to learn ${lower}`,
      `${lower} step by step`,
      `${lower} full course`,
      `${lower} tips and tricks`,
      `best ${lower}`,
      `${lower} explained`,
      `${lower} project`,
      `${lower} crash course`,
      `${mainWord} tutorial`,
      `${mainWord} ${secWord}`,
      `${mainWord} tips`,
      `learn ${lower}`,
      `${lower} mistakes to avoid`,
      `${lower} guide`,
      `${lower} examples`,
      ...(yearTag
        ? [`${lower} ${year}`, `best ${lower} ${year}`, `${mainWord} roadmap ${year}`]
        : [`${lower} roadmap`, `${lower} workflow`, `${lower} walkthrough`]),
      `${lower} shorts`,
      `free ${lower}`,
    ];

    const uniqueTags: string[] = [];
    const seen = new Set<string>();
    for (const tag of rawTags) {
      const normalized = tag.trim().replace(/\s+/g, ' ');
      if (normalized && !seen.has(normalized)) {
        seen.add(normalized);
        uniqueTags.push(normalized);
      }
      if (uniqueTags.length === 20) break;
    }

    const csvLine = uniqueTags.join(', ');
    return {
      tags: uniqueTags,
      csvLine,
      charCount: csvLine.length,
    };
  }, [topic, yearTag]);

  const handleCopyAll = async () => {
    if (await copyTextToClipboard(calc.csvLine)) setCopied(true);
  };

  const handleDownload = () => {
    const content = [
      `YouTube Video Topic: ${topic}`,
      `20 Tags (Comma-Separated — ${calc.charCount}/500 YouTube studio chars):`,
      calc.csvLine,
      '',
      'Line-by-Line List:',
      ...calc.tags.map((t, i) => `${i + 1}. ${t}`),
    ].join('\n');
    downloadTextFile('youtube-20-tags.txt', content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Tag className="w-5 h-5 text-indigo-600" />
            YouTube Tag Generator (20 SEO Keyword Combinations)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Generate 20 focused YouTube search tags formatted ready for YouTube Studio along with live 500-character limit tracking.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div className="sm:col-span-2">
            <label htmlFor="ytg-topic" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Video Topic / Main Keyword
            </label>
            <input
              id="ytg-topic"
              type="text"
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              placeholder="e.g. Homemade Sourdough Bread, Excel Pivot Tables..."
            />
          </div>
          <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={yearTag}
              onChange={(e) => {
                setYearTag(e.target.checked);
                setCopied(false);
              }}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Include current year tags
          </label>
        </div>

        <div className="flex flex-wrap gap-2" data-testid="ytg-chips">
          {calc.tags.map((tag, idx) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900"
            >
              <span className="text-[10px] font-mono text-indigo-500">{idx + 1}.</span>
              {tag}
            </span>
          ))}
        </div>

        <div>
          <label htmlFor="ytg-out" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Comma-Separated YouTube Studio Tags ({calc.tags.length} tags &middot;{' '}
            <span className={calc.charCount <= 500 ? 'text-emerald-700' : 'text-amber-700'}>
              {calc.charCount}/500 chars
            </span>
            )
          </label>
          <textarea
            id="ytg-out"
            rows={4}
            readOnly
            value={calc.csvLine}
            data-testid="ytg-output"
            className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 text-sm font-mono text-slate-900 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied All 20 Tags' : 'Copy All 20 Tags'}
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
