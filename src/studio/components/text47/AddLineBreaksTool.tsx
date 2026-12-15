import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, WrapText } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './text47Export';

const SAMPLE_TEXT =
  'Word wrapping at a fixed character width keeps plain-text emails, markdown comments, terminal README files, and code documentation readable across every screen without breaking words mid-syllable.';

function wrapParagraphAtWordBoundary(paragraph: string, maxChars: number): string {
  const words = paragraph.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';

  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.join('\n');
}

export const AddLineBreaksTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_TEXT);
  const [charsPerLineStr, setCharsPerLineStr] = useState<string>('60');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const width = Math.round(parseFloat(charsPerLineStr));
    if (!Number.isFinite(width) || width < 10 || width > 500) {
      return { error: 'Enter a line width between 10 and 500 characters.', output: '', lineCount: 0, maxLineLen: 0 };
    }

    const normalized = input.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const paragraphs = normalized.split(/\n{2,}/);
    const wrapped = paragraphs
      .map((p) => wrapParagraphAtWordBoundary(p, width))
      .join('\n\n');

    const lines = wrapped ? wrapped.split('\n') : [];
    const maxLineLen = lines.reduce((m, l) => Math.max(m, l.length), 0);

    return {
      error: null,
      output: wrapped,
      lineCount: lines.length,
      maxLineLen,
    };
  }, [input, charsPerLineStr]);

  const handleCopy = async () => {
    if (!calc.output) return;
    if (await copyTextToClipboard(calc.output)) setCopied(true);
  };

  const handleDownload = () => {
    if (!calc.output) return;
    downloadTextFile('wrapped-text.txt', calc.output);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <WrapText className="w-5 h-5 text-indigo-600" />
            Add Line Breaks (Word-Boundary Text Wrapper)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Wrap long text cleanly at exact word boundaries using any target character width per line (e.g. 60 or 80 chars).
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="w-44">
            <label htmlFor="alb-width" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Chars Per Line
            </label>
            <input
              id="alb-width"
              type="number"
              min="10"
              max="500"
              value={charsPerLineStr}
              onChange={(e) => {
                setCharsPerLineStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[40, 60, 80, 100].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setCharsPerLineStr(String(preset));
                  setCopied(false);
                }}
                className={`rounded-xl px-3 py-2.5 text-xs font-bold border transition-colors ${
                  Number(charsPerLineStr) === preset
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {preset} chars
              </button>
            ))}
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label htmlFor="alb-in" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Source Text
              </label>
              <textarea
                id="alb-in"
                rows={7}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setCopied(false);
                }}
                className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 font-mono focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="alb-out" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Wrapped Output ({calc.lineCount} lines &middot; max {calc.maxLineLen} chars)
              </label>
              <textarea
                id="alb-out"
                rows={7}
                readOnly
                value={calc.output}
                data-testid="alb-output"
                className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 text-sm text-slate-900 font-mono focus:outline-none"
              />
            </div>
          </div>
        )}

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
