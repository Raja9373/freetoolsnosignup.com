import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Tv } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high52Export';

type Niche = 'Tech & Coding' | 'Finance & Career' | 'Gaming' | 'Cooking & Lifestyle' | 'Education & Study';

const NICHE_PATTERNS: Record<Niche, { prefixes: string[]; suffixes: string[] }> = {
  'Tech & Coding': {
    prefixes: ['CodeWith', 'Dev', 'Byte', 'Next', 'Pixel', 'Build', 'Stack'],
    suffixes: ['Lab', 'Decoded', 'HQ', 'Studio', 'Bytes', 'Daily', 'Simplified', 'Hub'],
  },
  'Finance & Career': {
    prefixes: ['Smart', 'Wealth', 'Clear', 'Rising', 'Practical', 'Capital', 'True'],
    suffixes: ['Blueprint', 'Playbook', 'Pulse', 'Ledger', 'Academy', 'Matters', 'Mentor', 'Guide'],
  },
  Gaming: {
    prefixes: ['Hyper', 'Clutch', 'Shadow', 'Pixel', 'Arena', 'Boss', 'Turbo'],
    suffixes: ['Plays', 'GG', 'Zone', 'Nation', 'Arcade', 'Live', 'Quest', 'Squad'],
  },
  'Cooking & Lifestyle': {
    prefixes: ['Cozy', 'Fresh', 'Spice', 'Home', 'Sunny', 'Everyday', 'Golden'],
    suffixes: ['Kitchen', 'Table', 'Bites', 'Vibes', 'Journal', 'Corner', 'Pantry', 'Diary'],
  },
  'Education & Study': {
    prefixes: ['Bright', 'Quick', 'Master', 'Study', 'Clear', 'Concept', 'Deep'],
    suffixes: ['Academy', 'Notes', 'Explained', 'Campus', 'Vault', 'Path', 'Prep', 'Mind'],
  },
};

function pascal(input: string): string {
  const words = input
    .trim()
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'Spark';
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('');
}

export const YoutubeChannelNameGeneratorTool: React.FC = () => {
  const [niche, setNiche] = useState<Niche>('Tech & Coding');
  const [keyword, setKeyword] = useState<string>('React');
  const [copiedId, setCopiedId] = useState<string>('');

  const names = useMemo(() => {
    const core = pascal(keyword);
    const cfg = NICHE_PATTERNS[niche];
    const items: Array<{ name: string; handleHint: string }> = [];

    for (let i = 0; i < cfg.suffixes.length; i++) {
      const name = `${core} ${cfg.suffixes[i]}`;
      const handle = `@${name.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
      items.push({ name, handleHint: handle });
    }
    for (let i = 0; i < cfg.prefixes.length; i++) {
      const name = `${cfg.prefixes[i]} ${core}`;
      const handle = `@${name.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
      items.push({ name, handleHint: handle });
    }
    return items.slice(0, 15);
  }, [niche, keyword]);

  const handleCopy = async (id: string, text: string) => {
    if (await copyTextToClipboard(text)) setCopiedId(id);
  };

  const handleDownload = () => {
    const content = [
      `15 YouTube Channel Names — Niche: ${niche} | Keyword: "${keyword}"`,
      'Note: Check @handle availability inside YouTube Studio before finalizing.',
      '',
      ...names.map((n, i) => `${i + 1}. ${n.name} — Handle hint: ${n.handleHint}`),
    ].join('\n');
    downloadTextFile('youtube-channel-names.txt', content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Tv className="w-5 h-5 text-indigo-600" />
            YouTube Channel Name Generator (15 Brand &amp; @Handle Ideas)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Combine your YouTube niche and topic keyword into 15 memorable channel names with suggested @handle hints.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="ycn-niche" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Channel Niche
            </label>
            <select
              id="ycn-niche"
              value={niche}
              onChange={(e) => {
                setNiche(e.target.value as Niche);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {(Object.keys(NICHE_PATTERNS) as Niche[]).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ycn-kw" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Core Keyword
            </label>
            <input
              id="ycn-kw"
              type="text"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              placeholder="e.g. React, Budget, Masala, Study..."
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5" data-testid="ycn-names">
          {names.map((item, idx) => (
            <div
              key={`${item.name}-${idx}`}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">
                  {idx + 1}. {item.name}
                </p>
                <p className="text-[11px] font-mono text-indigo-700 truncate">
                  Check handle: {item.handleHint}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(`c-${idx}`, item.name)}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {copiedId === `c-${idx}` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedId === `c-${idx}` ? 'Copied' : 'Copy'}
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => handleCopy('all', names.map((n) => n.name).join('\n'))}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copiedId === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedId === 'all' ? 'Copied All 15 Names' : 'Copy All 15 Names'}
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
