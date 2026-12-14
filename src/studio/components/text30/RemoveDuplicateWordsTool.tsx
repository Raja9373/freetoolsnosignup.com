import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, FilterX, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, extractWords } from './text30Export';

const SAMPLE_DUP_TEXT =
  'Free online tools help writers write faster and write better. Tools that stay free in the browser keep data safe and private.';

export const RemoveDuplicateWordsTool: React.FC = () => {
  const [text, setText] = useState<string>(SAMPLE_DUP_TEXT);
  const [caseInsensitive, setCaseInsensitive] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    const beforeWords = extractWords(text);
    const seen = new Set<string>();
    const removedList: string[] = [];
    const removedFreq = new Map<string, number>();

    // Split text into word tokens vs non-word separators while preserving line breaks
    const tokens = text.split(/([\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*)/gu);
    const keptTokens: string[] = [];

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (!tok) continue;
      const isWord = /^[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*$/u.test(tok);
      if (isWord) {
        const key = caseInsensitive ? tok.toLowerCase() : tok;
        if (seen.has(key)) {
          removedList.push(tok);
          removedFreq.set(key, (removedFreq.get(key) ?? 0) + 1);
          // Skip immediately preceding horizontal space if we just dropped a word
          if (keptTokens.length > 0 && /^[ \t]+$/.test(keptTokens[keptTokens.length - 1])) {
            keptTokens.pop();
          }
        } else {
          seen.add(key);
          keptTokens.push(tok);
        }
      } else {
        keptTokens.push(tok);
      }
    }

    const cleanedText = keptTokens
      .join('')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/ +([,.;:!?])/g, '$1')
      .replace(/^[ \t]+|[ \t]+$/gm, '')
      .trim();

    const afterWords = extractWords(cleanedText);
    const removedSummary = Array.from(removedFreq.entries())
      .map(([word, count]) => ({ word, count }))
      .sort((a, b) => b.count - a.count);

    return {
      cleanedText,
      beforeCount: beforeWords.length,
      afterCount: afterWords.length,
      removedCount: removedList.length,
      removedSummary,
    };
  }, [text, caseInsensitive]);

  useEffect(() => {
    setCopied(false);
  }, [text, caseInsensitive]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(result.cleanedText);
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile('deduplicated-words.txt', result.cleanedText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <FilterX className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Remove Duplicate Words</h2>
              <p className="text-xs text-slate-500">Keeps first occurrence of every word • Lists all removed duplicates live</p>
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
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Cleaned'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .txt
            </button>
          </div>
        </div>

        <div className="mb-4 flex items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0A1633]">
            <input
              type="checkbox"
              checked={caseInsensitive}
              onChange={(e) => setCaseInsensitive(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-[#0A1633]"
            />
            Case-insensitive matching (treat &quot;Tools&quot; and &quot;tools&quot; as duplicates)
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="dedup-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Original Text
            </label>
            <textarea
              id="dedup-input"
              rows={7}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste text containing repeated words..."
              className="w-full rounded-xl border border-slate-300 p-3.5 text-sm leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-700">Cleaned Output (Unique Words Only)</p>
            <pre
              data-testid="dedup-output"
              className="min-h-[178px] whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5 font-sans text-sm leading-relaxed text-[#0A1633]"
            >
              {result.cleanedText || 'Cleaned output appears here...'}
            </pre>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5">
            <p className="text-xs text-slate-600">Before Words</p>
            <p data-testid="dedup-before" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {result.beforeCount}
            </p>
          </div>
          <div className="rounded-xl bg-[#0A1633] p-3.5 text-white">
            <p className="text-xs text-slate-300">After Words</p>
            <p data-testid="dedup-after" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {result.afterCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5">
            <p className="text-xs text-slate-600">Duplicates Removed</p>
            <p data-testid="dedup-removed" className="mt-1 text-2xl font-extrabold text-[#16A34A]">
              {result.removedCount}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">
          Removed Duplicate Words ({result.removedSummary.length} unique)
        </h3>
        {result.removedSummary.length === 0 ? (
          <p className="text-xs text-slate-500">No duplicate words detected.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {result.removedSummary.map((item) => (
              <span
                key={item.word}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-[#0A1633]"
              >
                {item.word} <span className="text-[#16A34A]">×{item.count}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
