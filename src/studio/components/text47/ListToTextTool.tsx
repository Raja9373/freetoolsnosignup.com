import React, { useMemo, useState } from 'react';
import { AlignLeft, Check, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './text47Export';

type JoinType = 'comma' | 'space' | 'semicolon';

const SAMPLE_LIST = `1. Apples
2. Bananas
- Oranges
• Mangoes
- [ ] Grapes`;

export const ListToTextTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_LIST);
  const [joinType, setJoinType] = useState<JoinType>('comma');
  const [stripMarkers, setStripMarkers] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const rawLines = input.replace(/\r\n/g, '\n').split('\n');
    const cleaned = rawLines
      .map((line) => {
        let s = line.trim();
        if (stripMarkers) {
          s = s.replace(/^(?:[-*•◦▪]\s*(?:\[[ xX]\]\s*)?|\d+[.)]\s+)/, '').trim();
        }
        return s;
      })
      .filter((s) => s.length > 0);

    const glue = joinType === 'comma' ? ', ' : joinType === 'semicolon' ? '; ' : ' ';
    const output = cleaned.join(glue);

    return {
      count: cleaned.length,
      output,
    };
  }, [input, joinType, stripMarkers]);

  const handleCopy = async () => {
    if (!calc.output) return;
    if (await copyTextToClipboard(calc.output)) setCopied(true);
  };

  const handleDownload = () => {
    if (!calc.output) return;
    downloadTextFile('joined-list-text.txt', calc.output);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <AlignLeft className="w-5 h-5 text-indigo-600" />
            List to Single-Line Text Joiner
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Join one-per-line items with commas, spaces, or semicolons and optionally strip leading bullets, numbers, or checkboxes.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {([
              { id: 'comma' as const, label: 'Join with Comma (, )' },
              { id: 'space' as const, label: 'Join with Space ( )' },
              { id: 'semicolon' as const, label: 'Join with Semicolon (; )' },
            ]).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setJoinType(opt.id);
                  setCopied(false);
                }}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold border transition-colors ${
                  joinType === opt.id
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={stripMarkers}
              onChange={(e) => {
                setStripMarkers(e.target.checked);
                setCopied(false);
              }}
              className="rounded border-slate-300 text-indigo-600"
            />
            Remove bullets / numbers / checkboxes
          </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ltt-in" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Input List (one item per line)
            </label>
            <textarea
              id="ltt-in"
              rows={7}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="ltt-out" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Joined Output ({calc.count} items &middot; {calc.output.length} chars)
            </label>
            <textarea
              id="ltt-out"
              rows={7}
              readOnly
              value={calc.output}
              data-testid="ltt-output"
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
            {copied ? 'Copied Output' : 'Copy Output'}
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
