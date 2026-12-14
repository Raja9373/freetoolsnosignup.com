import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTxtFile } from './textExportHelper';

export const RemoveExtraSpacesTool: React.FC = () => {
  const [input, setInput] = useState(
    '   Hello    world!   This   text  has    extra   spaces.\n\n\n   Line two   also   has\t\ttabs   and trailing spaces.   \n   ',
  );
  const [collapseSpaces, setCollapseSpaces] = useState(true);
  const [trimEachLine, setTrimEachLine] = useState(true);
  const [removeEmptyLines, setRemoveEmptyLines] = useState(true);
  const [singleLineJoin, setSingleLineJoin] = useState(false);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const rawLines = input.split(/\r?\n/);
    let emptyLinesRemoved = 0;
    const processedLines: string[] = [];

    for (const line of rawLines) {
      let next = line;
      if (collapseSpaces) next = next.replace(/[ \t]+/g, ' ');
      if (trimEachLine) next = next.trim();
      if (removeEmptyLines && next.trim().length === 0) {
        emptyLinesRemoved += 1;
        continue;
      }
      processedLines.push(next);
    }

    const cleaned = singleLineJoin
      ? processedLines.join(' ').replace(/[ \t]+/g, ' ').trim()
      : processedLines.join('\n');

    const charsRemoved = Math.max(0, input.length - cleaned.length);
    return {
      originalChars: input.length,
      cleanedChars: cleaned.length,
      charsRemoved,
      emptyLinesRemoved,
      output: cleaned,
    };
  }, [input, collapseSpaces, trimEachLine, removeEmptyLines, singleLineJoin]);

  useEffect(() => {
    setCopied(false);
  }, [result.output]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.output);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    downloadTxtFile('cleaned-text-no-extra-spaces.txt', result.output);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Original Chars</p>
          <p data-testid="space-orig-chars" className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {result.originalChars}
          </p>
        </div>
        <div className="rounded-xl bg-[#0A1633] text-white p-4">
          <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Cleaned Chars</p>
          <p data-testid="space-clean-chars" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {result.cleanedChars}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Chars Removed</p>
          <p data-testid="space-diff" className="mt-1 text-2xl font-extrabold text-[#16A34A] tabular-nums">
            {result.charsRemoved}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Blank Lines Cut</p>
          <p data-testid="space-blank-lines" className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {result.emptyLinesRemoved}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 text-xs font-semibold text-[#0A1633]">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={collapseSpaces}
            onChange={(e) => setCollapseSpaces(e.target.checked)}
            className="w-4 h-4 accent-[#7C3AED]"
          />
          <span>Collapse Multiple Spaces &amp; Tabs</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={trimEachLine}
            onChange={(e) => setTrimEachLine(e.target.checked)}
            className="w-4 h-4 accent-[#7C3AED]"
          />
          <span>Trim Start/End of Each Line</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={removeEmptyLines}
            onChange={(e) => setRemoveEmptyLines(e.target.checked)}
            className="w-4 h-4 accent-[#7C3AED]"
          />
          <span>Remove Empty Lines</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={singleLineJoin}
            onChange={(e) => setSingleLineJoin(e.target.checked)}
            className="w-4 h-4 accent-[#7C3AED]"
          />
          <span>Join Into Single Line</span>
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <label className="block space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#0A1633]">Messy Input Text</span>
            <button
              type="button"
              onClick={() => setInput('')}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
          <textarea
            rows={7}
            aria-label="Extra Spaces Input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste text with double spaces, tabs, or blank lines..."
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm font-mono text-[#0A1633]"
          />
        </label>

        <div className="space-y-2">
          <span className="text-sm font-bold text-[#0A1633] block">Cleaned Output</span>
          <textarea
            rows={7}
            readOnly
            data-testid="space-output"
            aria-label="Extra Spaces Output"
            value={result.output}
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-white text-sm font-mono text-[#0A1633]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Cleaned Text Copied' : 'Copy Cleaned Text'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download .txt</span>
        </button>
      </div>
    </div>
  );
};
