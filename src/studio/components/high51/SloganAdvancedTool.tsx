import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Megaphone } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high51Export';

export const SloganAdvancedTool: React.FC = () => {
  const [brand, setBrand] = useState<string>('BreezePay');
  const [keyword, setKeyword] = useState<string>('instant payments');
  const [copiedId, setCopiedId] = useState<string>('');

  const slogans = useMemo(() => {
    const b = brand.trim() || 'YourBrand';
    const k = keyword.trim() || 'everyday quality';
    const capK = k.charAt(0).toUpperCase() + k.slice(1);

    return [
      // Rhyme / Rhythm (5)
      { id: 's1', type: 'Rhythm', text: `${b}: Smart, fast, and built to last.` },
      { id: 's2', type: 'Rhythm', text: `From first click to final glow, ${b} keeps your ${k} on the go.` },
      { id: 's3', type: 'Rhythm', text: `Less stress, more shine — ${b} makes ${k} right on time.` },
      { id: 's4', type: 'Rhythm', text: `Big goals, zero delay — power ${k} the ${b} way.` },
      { id: 's5', type: 'Rhythm', text: `Pure clarity, bold design — choose ${b} every single time.` },
      // Benefit (5)
      { id: 's6', type: 'Benefit', text: `${capK} made simple with ${b}.` },
      { id: 's7', type: 'Benefit', text: `Everything you need for better ${k}, minus the complexity.` },
      { id: 's8', type: 'Benefit', text: `${b} brings speed, trust, and calm to ${k}.` },
      { id: 's9', type: 'Benefit', text: `Upgrade your daily routine with effortless ${k} from ${b}.` },
      { id: 's10', type: 'Benefit', text: `Built for people who expect more from ${k} — welcome to ${b}.` },
      // Action (5)
      { id: 's11', type: 'Action', text: `Start faster with ${b}. Master ${k} today.` },
      { id: 's12', type: 'Action', text: `Switch to ${b} and feel the difference in every step.` },
      { id: 's13', type: 'Action', text: `Think sharper. Move quicker. Build ${k} with ${b}.` },
      { id: 's14', type: 'Action', text: `Own every moment — power your ${k} using ${b}.` },
      { id: 's15', type: 'Action', text: `Expect excellence. Choose ${b} for ${k}.` },
    ];
  }, [brand, keyword]);

  const handleCopy = async (id: string, text: string) => {
    if (await copyTextToClipboard(text)) setCopiedId(id);
  };

  const handleDownload = () => {
    const content = [
      `Brand Slogans for "${brand}" (${keyword})`,
      '',
      ...slogans.map((s, i) => `${i + 1}. [${s.type}] ${s.text}`),
    ].join('\n');
    downloadTextFile('brand-slogans.txt', content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-indigo-600" />
            Slogan Generator Pro (15 Rhyme, Benefit &amp; Action Taglines)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter your brand name and core benefit keyword to craft 15 catchy taglines across rhyme, benefit, and action styles.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="sa-brand" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Brand Name
            </label>
            <input
              id="sa-brand"
              type="text"
              value={brand}
              onChange={(e) => {
                setBrand(e.target.value);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="sa-kw" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Core Keyword / Benefit
            </label>
            <input
              id="sa-kw"
              type="text"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setCopiedId('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-2" data-testid="sa-slogans">
          {slogans.map((s, idx) => (
            <div
              key={s.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
            >
              <p className="text-sm text-slate-900">
                <span className="mr-2 inline-block rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
                  {s.type}
                </span>
                {idx + 1}. {s.text}
              </p>
              <button
                type="button"
                onClick={() => handleCopy(s.id, s.text)}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {copiedId === s.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedId === s.id ? 'Copied' : 'Copy'}
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => handleCopy('all', slogans.map((s) => s.text).join('\n'))}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copiedId === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedId === 'all' ? 'Copied All 15 Slogans' : 'Copy All 15 Slogans'}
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
