import React, { useEffect, useMemo, useState } from 'react';
import { CaseSensitive, Check, Copy, Download, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './text30Export';

type CaseMode = 'upper' | 'lower' | 'title' | 'sentence' | 'alternating' | 'capitalize';

const MINOR_TITLE_WORDS = new Set([
  'a', 'an', 'the', 'and', 'but', 'or', 'for', 'nor', 'on', 'at', 'to', 'from', 'by', 'in', 'of', 'with',
]);

function toTitleCase(input: string): string {
  return input
    .split(/(\r?\n)/)
    .map((segment) => {
      if (/^\r?\n$/.test(segment)) return segment;
      const tokens = segment.split(/(\s+)/);
      const wordIndices = tokens
        .map((t, i) => (/\S/.test(t) ? i : -1))
        .filter((i) => i >= 0);
      const firstIdx = wordIndices[0];
      const lastIdx = wordIndices[wordIndices.length - 1];

      return tokens
        .map((tok, i) => {
          if (!/\S/.test(tok)) return tok;
          const lower = tok.toLowerCase();
          const bare = lower.replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '');
          if (i !== firstIdx && i !== lastIdx && MINOR_TITLE_WORDS.has(bare)) {
            return lower;
          }
          return lower.replace(/[a-z]/i, (ch) => ch.toUpperCase());
        })
        .join('');
    })
    .join('');
}

function toSentenceCase(input: string): string {
  const lower = input.toLowerCase();
  return lower.replace(/(^|[.!?]\s+|\n+)([a-z])/g, (_, prefix: string, ch: string) => {
    return `${prefix}${ch.toUpperCase()}`;
  });
}

function toAlternatingCase(input: string): string {
  let toggle = false;
  return Array.from(input)
    .map((ch) => {
      if (/[a-zA-Z]/.test(ch)) {
        const out = toggle ? ch.toUpperCase() : ch.toLowerCase();
        toggle = !toggle;
        return out;
      }
      return ch;
    })
    .join('');
}

function toCapitalizeEachWord(input: string): string {
  return input.toLowerCase().replace(/(^|[\s\-/("'])([a-z])/g, (_, sep: string, ch: string) => {
    return `${sep}${ch.toUpperCase()}`;
  });
}

const CASE_TABS: Array<{ id: CaseMode; label: string; desc: string }> = [
  { id: 'upper', label: 'UPPER', desc: 'Convert every letter to uppercase' },
  { id: 'lower', label: 'lower', desc: 'Convert every letter to lowercase' },
  { id: 'title', label: 'Title Case', desc: 'Smart headline capitalization' },
  { id: 'sentence', label: 'Sentence case', desc: 'Capitalize the start of every sentence' },
  { id: 'alternating', label: 'aLtErNaTiNg', desc: 'Alternate lowercase and uppercase letters' },
  { id: 'capitalize', label: 'Capitalize Each Word', desc: 'Capitalize the first letter of every word' },
];

export const TextCaseAdvancedTool: React.FC = () => {
  const [text, setText] = useState<string>(
    'the quick brown fox jumps over the lazy dog. welcome to advanced text case conversion!',
  );
  const [activeTab, setActiveTab] = useState<CaseMode>('title');
  const [copiedMode, setCopiedMode] = useState<string | null>(null);

  const outputs = useMemo<Record<CaseMode, string>>(() => {
    return {
      upper: text.toUpperCase(),
      lower: text.toLowerCase(),
      title: toTitleCase(text),
      sentence: toSentenceCase(text),
      alternating: toAlternatingCase(text),
      capitalize: toCapitalizeEachWord(text),
    };
  }, [text]);

  useEffect(() => {
    setCopiedMode(null);
  }, [text]);

  const handleCopyCase = async (mode: CaseMode) => {
    const ok = await copyTextToClipboard(outputs[mode]);
    if (ok) setCopiedMode(mode);
  };

  const handleDownloadActive = () => {
    downloadTextFile(`text-case-${activeTab}.txt`, outputs[activeTab]);
  };

  const handleDownloadAll = () => {
    const all = CASE_TABS.map((t) => `=== ${t.label} ===\n${outputs[t.id]}`).join('\n\n');
    downloadTextFile('text-case-all-variants.txt', all);
  };

  const activeMeta = CASE_TABS.find((t) => t.id === activeTab) ?? CASE_TABS[0];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <CaseSensitive className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Advanced Text Case Converter</h2>
              <p className="text-xs text-slate-500">6 live case styles in tabs — copy individual styles or download .txt</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setText('')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={() => handleCopyCase(activeTab)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copiedMode === activeTab ? (
                <Check className="h-4 w-4 text-[#16A34A]" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copiedMode === activeTab ? 'Copied' : `Copy ${activeMeta.label}`}
            </button>
            <button
              type="button"
              onClick={handleDownloadActive}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .txt
            </button>
          </div>
        </div>

        <label htmlFor="case-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
          Input Text
        </label>
        <textarea
          id="case-input"
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste any text to transform..."
          className="w-full rounded-xl border border-slate-300 p-4 text-sm leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
        />

        <div className="mt-5 flex flex-wrap gap-2 border-b border-slate-200 pb-3" role="tablist">
          {CASE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#0A1633] text-[#E5C158]'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-600">
              {activeMeta.label} — <span className="font-normal text-slate-500">{activeMeta.desc}</span>
            </p>
            <button
              type="button"
              onClick={handleDownloadAll}
              className="text-xs font-semibold text-[#7C3AED] hover:underline"
            >
              Download All 6 Cases (.txt)
            </button>
          </div>
          <pre
            data-testid="case-active-output"
            className="min-h-[100px] whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-[#FAF8F3] p-4 font-sans text-sm leading-relaxed text-[#0A1633]"
          >
            {outputs[activeTab] || 'Converted output will appear here...'}
          </pre>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-sm font-bold text-[#0A1633]">All 6 Live Previews (Quick Copy)</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {CASE_TABS.map((tab) => (
            <div key={tab.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-bold text-[#0A1633]">{tab.label}</span>
                <button
                  type="button"
                  onClick={() => handleCopyCase(tab.id)}
                  className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  {copiedMode === tab.id ? (
                    <Check className="h-3 w-3 text-[#16A34A]" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copiedMode === tab.id ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="line-clamp-2 text-xs text-slate-700">{outputs[tab.id] || '—'}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
