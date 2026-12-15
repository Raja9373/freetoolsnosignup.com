import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, List } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './text47Export';

type SeparatorType = 'comma' | 'newline';
type ListStyle = 'bullet' | 'numbered' | 'checklist';

const SAMPLE_ITEMS = 'Buy groceries, Finish quarterly report, Call dentist, Book train tickets, Water plants';

export const TextToListTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_ITEMS);
  const [separator, setSeparator] = useState<SeparatorType>('comma');
  const [style, setStyle] = useState<ListStyle>('bullet');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const rawItems =
      separator === 'comma'
        ? input.split(',')
        : input.replace(/\r\n/g, '\n').split('\n');

    const items = rawItems.map((s) => s.trim()).filter((s) => s.length > 0);
    const lines = items.map((item, idx) => {
      if (style === 'bullet') return `• ${item}`;
      if (style === 'numbered') return `${idx + 1}. ${item}`;
      return `- [ ] ${item}`;
    });

    return {
      items,
      output: lines.join('\n'),
    };
  }, [input, separator, style]);

  const handleCopy = async () => {
    if (!calc.output) return;
    if (await copyTextToClipboard(calc.output)) setCopied(true);
  };

  const handleDownload = () => {
    if (!calc.output) return;
    downloadTextFile(`formatted-${style}-list.txt`, calc.output);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <List className="w-5 h-5 text-indigo-600" />
            Text to Formatted List Converter
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Split comma-separated or line-by-line text into clean Bullet Lists, Numbered Lists, or Markdown Checklists.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">Input Separator</span>
            <div className="grid grid-cols-2 gap-2">
              {([
                { id: 'comma' as const, label: 'Comma (,)' },
                { id: 'newline' as const, label: 'Newline (↵)' },
              ]).map((sep) => (
                <button
                  key={sep.id}
                  type="button"
                  onClick={() => {
                    setSeparator(sep.id);
                    setCopied(false);
                  }}
                  className={`rounded-xl py-2.5 text-xs font-bold border transition-colors ${
                    separator === sep.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {sep.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">Output List Style</span>
            <div className="grid grid-cols-3 gap-2">
              {([
                { id: 'bullet' as const, label: 'Bullet' },
                { id: 'numbered' as const, label: 'Numbered' },
                { id: 'checklist' as const, label: 'Checklist' },
              ]).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setStyle(st.id);
                    setCopied(false);
                  }}
                  className={`rounded-xl py-2.5 text-xs font-bold border transition-colors ${
                    style === st.id
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ttl-in" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Raw Input Text
            </label>
            <textarea
              id="ttl-in"
              rows={7}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="ttl-out" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Live List Preview ({calc.items.length} items)
            </label>
            <textarea
              id="ttl-out"
              rows={7}
              readOnly
              value={calc.output}
              data-testid="ttl-output"
              className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 text-sm font-mono text-slate-900 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied List' : 'Copy List'}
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
