import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, FileSpreadsheet, Lightbulb, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile } from './seo32Export';

type SearchIntent = 'Informational' | 'Commercial' | 'Transactional' | 'Local';

interface KeywordSuggestion {
  index: number;
  keyword: string;
  intent: SearchIntent;
  type: 'Core Modifier' | 'Long-Tail';
}

const MODIFIER_TEMPLATES: Array<{
  format: (s: string) => string;
  intent: SearchIntent;
  type: 'Core Modifier' | 'Long-Tail';
}> = [
  { format: (s) => `how to ${s}`, intent: 'Informational', type: 'Core Modifier' },
  { format: (s) => `best ${s}`, intent: 'Commercial', type: 'Core Modifier' },
  { format: (s) => `${s} near me`, intent: 'Local', type: 'Core Modifier' },
  { format: (s) => `${s} for beginners`, intent: 'Informational', type: 'Core Modifier' },
  { format: (s) => `${s} vs alternatives`, intent: 'Commercial', type: 'Core Modifier' },
  { format: (s) => `${s} price`, intent: 'Transactional', type: 'Core Modifier' },
  { format: (s) => `${s} tools`, intent: 'Commercial', type: 'Core Modifier' },
  { format: (s) => `${s} course`, intent: 'Transactional', type: 'Core Modifier' },
  { format: (s) => `${s} benefits`, intent: 'Informational', type: 'Core Modifier' },
  { format: (s) => `${s} ideas`, intent: 'Informational', type: 'Core Modifier' },
  { format: (s) => `what is ${s} and how does it work`, intent: 'Informational', type: 'Long-Tail' },
  { format: (s) => `best ${s} for small businesses`, intent: 'Commercial', type: 'Long-Tail' },
  { format: (s) => `step by step ${s} guide for beginners`, intent: 'Informational', type: 'Long-Tail' },
  { format: (s) => `affordable ${s} services near me`, intent: 'Local', type: 'Long-Tail' },
  { format: (s) => `${s} cost comparison and pricing`, intent: 'Transactional', type: 'Long-Tail' },
  { format: (s) => `top free ${s} tools online`, intent: 'Commercial', type: 'Long-Tail' },
  { format: (s) => `online ${s} certification course`, intent: 'Transactional', type: 'Long-Tail' },
  { format: (s) => `common ${s} mistakes to avoid`, intent: 'Informational', type: 'Long-Tail' },
  { format: (s) => `daily ${s} routine benefits`, intent: 'Informational', type: 'Long-Tail' },
  { format: (s) => `creative ${s} ideas for home`, intent: 'Informational', type: 'Long-Tail' },
];

export const KeywordSuggestionTool: React.FC = () => {
  const [seed, setSeed] = useState<string>('yoga');
  const [intentFilter, setIntentFilter] = useState<string>('All');
  const [copied, setCopied] = useState<boolean>(false);

  const suggestions = useMemo<KeywordSuggestion[]>(() => {
    const cleaned = seed.trim().replace(/\s+/g, ' ');
    if (!cleaned) return [];
    return MODIFIER_TEMPLATES.map((tpl, idx) => ({
      index: idx + 1,
      keyword: tpl.format(cleaned),
      intent: tpl.intent,
      type: tpl.type,
    }));
  }, [seed]);

  const filtered = useMemo(() => {
    if (intentFilter === 'All') return suggestions;
    return suggestions.filter((item) => item.intent === intentFilter);
  }, [suggestions, intentFilter]);

  useEffect(() => {
    setCopied(false);
  }, [seed, intentFilter]);

  const handleCopyAll = async () => {
    if (filtered.length === 0) return;
    const text = filtered.map((s) => `${s.keyword} [${s.intent} - ${s.type}]`).join('\n');
    const ok = await copyTextToClipboard(text);
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    if (filtered.length === 0) return;
    const rows: Array<Array<string | number>> = [
      ['#', 'Keyword Suggestion', 'Search Intent', 'Variant Type', 'Word Count'],
      ...filtered.map((s) => [s.index, s.keyword, s.intent, s.type, s.keyword.split(/\s+/).length]),
    ];
    downloadCsvFile('keyword-suggestions.csv', rows);
  };

  const intentBadge = (intent: SearchIntent) => {
    if (intent === 'Commercial') return 'bg-amber-100 text-amber-800';
    if (intent === 'Transactional') return 'bg-[#16A34A]/15 text-[#15803D]';
    if (intent === 'Local') return 'bg-purple-100 text-purple-800';
    return 'bg-sky-100 text-sky-800';
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Lightbulb className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">SEO Keyword Suggestion Generator</h2>
              <p className="text-xs text-slate-500">20 instant modifier &amp; long-tail suggestions with search intent labels</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSeed('')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleCopyAll}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100 disabled:opacity-45"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied All' : 'Copy All'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550] disabled:opacity-45"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#E5C158]" />
              Download CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="kw-seed" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Seed Keyword or Topic
            </label>
            <input
              id="kw-seed"
              type="text"
              value={seed}
              onChange={(e) => setSeed(e.target.value)}
              placeholder="e.g. yoga, digital marketing, home coffee..."
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">Filter by Search Intent</span>
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Informational', 'Commercial', 'Transactional', 'Local'].map((intent) => (
                <button
                  key={intent}
                  type="button"
                  onClick={() => setIntentFilter(intent)}
                  className={`rounded-lg px-3 py-2 text-xs font-bold ${
                    intentFilter === intent
                      ? 'bg-[#0A1633] text-[#E5C158]'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {intent}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2.5 font-semibold">#</th>
                <th className="px-3 py-2.5 font-semibold">Suggested Keyword</th>
                <th className="px-3 py-2.5 font-semibold">Type</th>
                <th className="px-3 py-2.5 font-semibold">Search Intent</th>
              </tr>
            </thead>
            <tbody data-testid="kw-suggestions-body">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-3 py-6 text-center text-slate-500">
                    Enter a seed keyword above to generate 20 keyword ideas.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.index} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-bold text-[#0A1633]">{item.index}</td>
                    <td className="px-3 py-2.5 font-semibold text-[#0A1633]">{item.keyword}</td>
                    <td className="px-3 py-2.5 text-slate-600">{item.type}</td>
                    <td className="px-3 py-2.5">
                      <span className={`rounded px-2 py-0.5 text-[11px] font-bold ${intentBadge(item.intent)}`}>
                        {item.intent}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
