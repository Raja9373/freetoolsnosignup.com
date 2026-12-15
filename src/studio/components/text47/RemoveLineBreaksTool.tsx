import React, { useMemo, useState } from 'react';
import { AlignJustify, Check, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './text47Export';

type BreakMode = 'space' | 'none' | 'keepParagraph';

const SAMPLE_TEXT = `Line breaks often appear when
copying text from PDF files
or narrow email columns.

This second paragraph should stay
cleanly separated when you pick
the Keep Paragraphs option.`;

export const RemoveLineBreaksTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_TEXT);
  const [mode, setMode] = useState<BreakMode>('keepParagraph');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const normalized = input.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const originalBreaks = (normalized.match(/\n/g) || []).length;

    let output = '';
    if (mode === 'space') {
      output = normalized
        .replace(/[ \t]*\n+[ \t]*/g, ' ')
        .replace(/[ \t]{2,}/g, ' ')
        .trim();
    } else if (mode === 'none') {
      output = normalized.replace(/\n+/g, '');
    } else {
      // Keep double newlines as paragraphs, join single line breaks with a space
      output = normalized
        .split(/\n{2,}/)
        .map((para) =>
          para
            .replace(/[ \t]*\n[ \t]*/g, ' ')
            .replace(/[ \t]{2,}/g, ' ')
            .trim(),
        )
        .filter((p) => p.length > 0)
        .join('\n\n');
    }

    const outputBreaks = (output.match(/\n/g) || []).length;
    return {
      output,
      inputChars: input.length,
      outputChars: output.length,
      removedBreaks: Math.max(0, originalBreaks - outputBreaks),
    };
  }, [input, mode]);

  const handleCopy = async () => {
    if (!calc.output) return;
    if (await copyTextToClipboard(calc.output)) setCopied(true);
  };

  const handleDownload = () => {
    if (!calc.output) return;
    downloadTextFile('cleaned-no-line-breaks.txt', calc.output);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <AlignJustify className="w-5 h-5 text-indigo-600" />
            Remove Line Breaks Online
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Clean unwanted line breaks from PDFs or emails by replacing them with spaces, removing them completely, or preserving paragraph breaks.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {([
            { id: 'space' as const, label: 'Replace with Space' },
            { id: 'none' as const, label: 'Remove Completely (None)' },
            { id: 'keepParagraph' as const, label: 'Keep Paragraphs' },
          ]).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setMode(opt.id);
                setCopied(false);
              }}
              className={`rounded-xl py-2.5 px-3 text-xs font-bold border transition-colors ${
                mode === opt.id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label htmlFor="rlb-in" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Input Text ({calc.inputChars} chars)
            </label>
            <textarea
              id="rlb-in"
              rows={7}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 font-mono focus:border-indigo-500 focus:outline-none"
              placeholder="Paste text with line breaks..."
            />
          </div>
          <div>
            <label htmlFor="rlb-out" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Cleaned Output ({calc.outputChars} chars &middot; {calc.removedBreaks} breaks removed)
            </label>
            <textarea
              id="rlb-out"
              rows={7}
              readOnly
              value={calc.output}
              data-testid="rlb-output"
              className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 text-sm text-slate-900 font-mono focus:outline-none"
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
