import React, { useMemo, useState } from 'react';
import { Building2, Check, Copy, Download, Globe } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high51Export';

type Style = 'Modern' | 'Desi' | 'Premium';

const STYLE_COMBOS: Record<
  Style,
  { prefixes: string[]; suffixes: string[]; tld: string }
> = {
  Modern: {
    prefixes: ['Next', 'Flow', 'Hyper', 'Bright', 'Swift', 'Spark'],
    suffixes: ['ly', 'Hub', 'Labs', 'Stack', 'Wave', 'Mint', 'Nest', 'Core', 'Works'],
    tld: '.io / .com',
  },
  Desi: {
    prefixes: ['Desi', 'Apna', 'Swadeshi', 'Naya', 'Bharati', 'Shubh'],
    suffixes: ['Bazaar', 'Kart', 'wala', 'Sathi', 'Ghar', 'Mitra', 'Mart', 'Setu', 'Seva'],
    tld: '.in / .co.in',
  },
  Premium: {
    prefixes: ['Atelier', 'Aurelia', 'Velvet', 'Crown', 'Monarch', 'Sovereign'],
    suffixes: ['Co.', 'House', 'Studio', 'Collective', 'Atelier', 'Reserve', 'Guild', 'Lux', 'Ventures'],
    tld: '.com / .luxury',
  },
};

function cleanRootWord(input: string): string {
  const lettersOnly = input.trim().replace(/[^a-zA-Z0-9\s]/g, '');
  const first = lettersOnly.split(/\s+/)[0] || 'Nova';
  return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
}

export const BusinessNameGeneratorTool: React.FC = () => {
  const [keyword, setKeyword] = useState<string>('Craft');
  const [style, setStyle] = useState<Style>('Modern');
  const [copiedId, setCopiedId] = useState<string>('');

  const names = useMemo(() => {
    const root = cleanRootWord(keyword);
    const cfg = STYLE_COMBOS[style];

    const list: Array<{ name: string; domainHint: string }> = [];

    for (let i = 0; i < cfg.suffixes.length; i++) {
      const suf = cfg.suffixes[i];
      const name = suf.startsWith('l') && style === 'Modern' ? `${root}${suf}` : `${root}${suf}`;
      const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '');
      list.push({ name, domainHint: `${slug}.com` });
    }

    for (let i = 0; i < cfg.prefixes.length; i++) {
      const pre = cfg.prefixes[i];
      const name = `${pre}${root}`;
      const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '');
      list.push({ name, domainHint: `${slug}${style === 'Desi' ? '.in' : '.com'}` });
    }

    return list.slice(0, 15);
  }, [keyword, style]);

  const handleCopy = async (id: string, text: string) => {
    if (await copyTextToClipboard(text)) setCopiedId(id);
  };

  const handleDownload = () => {
    const content = [
      `Business Name Ideas — Keyword: "${keyword}" (${style} Style)`,
      'Note: Check live domain availability with your preferred registrar before registering.',
      '',
      ...names.map((item, i) => `${i + 1}. ${item.name} — Domain hint: ${item.domainHint}`),
    ].join('\n');
    downloadTextFile('business-name-ideas.txt', content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-indigo-600" />
            Business Name Generator (15 Brand &amp; Domain Ideas)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Combine your core keyword with Modern, Desi, or Premium naming patterns to generate 15 memorable brand names and domain hints.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="bng-key" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Business Keyword
            </label>
            <input
              id="bng-key"
              type="text"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setCopiedId('');
              }}
              placeholder="e.g. Coffee, Pixel, Spice, Loom..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Brand Style
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['Modern', 'Desi', 'Premium'] as Style[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setStyle(s);
                    setCopiedId('');
                  }}
                  className={`rounded-xl py-2 text-xs font-bold border transition-colors ${
                    style === s
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-600">
          <Globe className="w-4 h-4 text-indigo-600 shrink-0" />
          <span>
            Suggested domain patterns shown below are offline naming hints — verify real availability at a domain registrar before purchasing.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5" data-testid="bng-names">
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
                  Check domain: {item.domainHint}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(`n-${idx}`, item.name)}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {copiedId === `n-${idx}` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedId === `n-${idx}` ? 'Copied' : 'Copy'}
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
