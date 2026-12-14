import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTxtFile } from './textExportHelper';

export const RemoveDuplicateLinesTool: React.FC = () => {
  const [input, setInput] = useState(
    'apple@example.com\nbanana@example.com\nApple@Example.com\ncherry@example.com\napple@example.com\ndate@example.com',
  );
  const [caseInsensitive, setCaseInsensitive] = useState(true);
  const [trimLines, setTrimLines] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(false);
  const [sortAlphabetical, setSortAlphabetical] = useState(false);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const rawLines = input.length === 0 ? [] : input.split(/\r?\n/);
    const seen = new Set<string>();
    const kept: string[] = [];
    let duplicatesRemoved = 0;
    let emptyRemoved = 0;

    for (const raw of rawLines) {
      const candidate = trimLines ? raw.trim() : raw;
      if (removeEmpty && candidate.length === 0) {
        emptyRemoved += 1;
        continue;
      }
      const key = caseInsensitive ? candidate.toLowerCase() : candidate;
      if (seen.has(key)) {
        duplicatesRemoved += 1;
      } else {
        seen.add(key);
        kept.push(candidate);
      }
    }

    const finalLines = sortAlphabetical
      ? [...kept].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: caseInsensitive ? 'base' : 'variant' }))
      : kept;

    return {
      originalCount: rawLines.length,
      uniqueCount: finalLines.length,
      duplicatesRemoved,
      emptyRemoved,
      output: finalLines.join('\n'),
    };
  }, [input, caseInsensitive, trimLines, removeEmpty, sortAlphabetical]);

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
    downloadTxtFile('unique-lines.txt', result.output);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Live Counts */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Original Lines</p>
          <p data-testid="dedup-original" className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {result.originalCount}
          </p>
        </div>
        <div className="rounded-xl bg-[#0A1633] text-white p-4">
          <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Unique Kept</p>
          <p data-testid="dedup-unique" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {result.uniqueCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Duplicates Removed</p>
          <p data-testid="dedup-removed" className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {result.duplicatesRemoved}
          </p>
        </div>
      </div>

      {/* Options */}
      <div className="flex flex-wrap gap-4 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 text-xs font-semibold text-[#0A1633]">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={caseInsensitive}
            onChange={(e) => setCaseInsensitive(e.target.checked)}
            className="w-4 h-4 accent-[#7C3AED]"
          />
          <span>Case-Insensitive Matching</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={trimLines}
            onChange={(e) => setTrimLines(e.target.checked)}
            className="w-4 h-4 accent-[#7C3AED]"
          />
          <span>Trim Spaces Before Comparing</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={removeEmpty}
            onChange={(e) => setRemoveEmpty(e.target.checked)}
            className="w-4 h-4 accent-[#7C3AED]"
          />
          <span>Drop Blank Lines</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={sortAlphabetical}
            onChange={(e) => setSortAlphabetical(e.target.checked)}
            className="w-4 h-4 accent-[#7C3AED]"
          />
          <span>Sort A–Z</span>
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <label className="block space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#0A1633]">Input Lines</span>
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
            rows={8}
            aria-label="Duplicate Lines Input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste one item per line..."
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm font-mono text-[#0A1633]"
          />
        </label>

        <div className="space-y-2">
          <span className="text-sm font-bold text-[#0A1633] block">Deduplicated Output</span>
          <textarea
            rows={8}
            readOnly
            data-testid="dedup-output"
            aria-label="Deduplicated Output"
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
          <span>{copied ? 'Output Copied' : 'Copy Unique Lines'}</span>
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
