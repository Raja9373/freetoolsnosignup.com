import React, { useMemo, useState } from 'react';
import { CaseSensitive, Check, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './text47Export';

const SAMPLE_TEXT = 'the quick brown fox jumps over a lazy dog in an open field\nhow to build a guide to the modern web';
const DEFAULT_EXCEPTIONS = 'a, an, the, and, or, of, in, on, to, for, with, at, by';

function titleCaseLine(line: string, exceptionSet: Set<string>): string {
  const tokens = line.split(/(\s+)/);
  const wordIndices: number[] = [];
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].trim().length > 0) wordIndices.push(i);
  }
  const firstIdx = wordIndices[0];
  const lastIdx = wordIndices[wordIndices.length - 1];

  return tokens
    .map((tok, idx) => {
      if (!tok.trim()) return tok;
      const isEdge = idx === firstIdx || idx === lastIdx;
      const lower = tok.toLowerCase();
      const plain = lower.replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '');
      if (!isEdge && exceptionSet.has(plain)) {
        return lower;
      }
      return lower.replace(/[a-z0-9]+/gi, (part, offset) => {
        const partLower = part.toLowerCase();
        if (!isEdge && offset > 0 && exceptionSet.has(partLower)) {
          return partLower;
        }
        return partLower.charAt(0).toUpperCase() + partLower.slice(1);
      });
    })
    .join('');
}

export const CapitalizeEachWordTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_TEXT);
  const [exceptionsStr, setExceptionsStr] = useState<string>(DEFAULT_EXCEPTIONS);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const exceptionSet = new Set(
      exceptionsStr
        .split(/[,\s]+/)
        .map((w) => w.trim().toLowerCase())
        .filter(Boolean),
    );
    const lines = input.replace(/\r\n/g, '\n').split('\n');
    const output = lines.map((line) => titleCaseLine(line, exceptionSet)).join('\n');
    const wordCount = (output.trim().match(/\S+/g) || []).length;
    return { output, wordCount, exceptionCount: exceptionSet.size };
  }, [input, exceptionsStr]);

  const handleCopy = async () => {
    if (!calc.output) return;
    if (await copyTextToClipboard(calc.output)) setCopied(true);
  };

  const handleDownload = () => {
    if (!calc.output) return;
    downloadTextFile('title-case-text.txt', calc.output);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <CaseSensitive className="w-5 h-5 text-indigo-600" />
            Capitalize Each Word (Smart Title Case)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Convert headlines or paragraphs to Title Case while keeping minor exception words (a, an, the, etc.) lowercase unless first or last.
          </p>
        </div>

        <div>
          <label htmlFor="cew-exc" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Lowercase Exceptions List ({calc.exceptionCount} words — comma-separated)
          </label>
          <input
            id="cew-exc"
            type="text"
            value={exceptionsStr}
            onChange={(e) => {
              setExceptionsStr(e.target.value);
              setCopied(false);
            }}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cew-in" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Input Text
            </label>
            <textarea
              id="cew-in"
              rows={6}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="cew-out" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Title Case Output ({calc.wordCount} words)
            </label>
            <textarea
              id="cew-out"
              rows={6}
              readOnly
              value={calc.output}
              data-testid="cew-output"
              className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 text-sm font-medium text-slate-900 focus:outline-none"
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
