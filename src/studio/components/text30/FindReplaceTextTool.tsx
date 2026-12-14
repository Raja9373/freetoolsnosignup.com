import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Replace, RotateCcw } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './text30Export';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const SAMPLE_FIND_TEXT =
  'The quick brown fox jumps over the lazy dog. Another fox watched the first fox run across the quiet meadow.';

export const FindReplaceTextTool: React.FC = () => {
  const [text, setText] = useState<string>(SAMPLE_FIND_TEXT);
  const [history, setHistory] = useState<string[]>([]);
  const [findQuery, setFindQuery] = useState<string>('fox');
  const [replaceWith, setReplaceWith] = useState<string>('wolf');
  const [caseSensitive, setCaseSensitive] = useState<boolean>(false);
  const [wholeWord, setWholeWord] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const computed = useMemo(() => {
    if (!findQuery) {
      return {
        replaced: text,
        matchCount: 0,
        segments: [{ text, isMatch: false }],
      };
    }

    const escaped = escapeRegex(findQuery);
    const pattern = wholeWord ? `\\b${escaped}\\b` : escaped;
    const flags = caseSensitive ? 'g' : 'gi';
    const regex = new RegExp(pattern, flags);

    const segments: Array<{ text: string; isMatch: boolean }> = [];
    let lastIdx = 0;
    let matchCount = 0;
    let m: RegExpExecArray | null;

    while ((m = regex.exec(text)) !== null) {
      if (m[0].length === 0) {
        regex.lastIndex++;
        continue;
      }
      if (m.index > lastIdx) {
        segments.push({ text: text.slice(lastIdx, m.index), isMatch: false });
      }
      segments.push({ text: m[0], isMatch: true });
      matchCount += 1;
      lastIdx = m.index + m[0].length;
    }

    if (lastIdx < text.length) {
      segments.push({ text: text.slice(lastIdx), isMatch: false });
    }

    const replaced = text.replace(new RegExp(pattern, flags), () => replaceWith);

    return {
      replaced,
      matchCount,
      segments,
    };
  }, [text, findQuery, replaceWith, caseSensitive, wholeWord]);

  useEffect(() => {
    setCopied(false);
  }, [computed.replaced]);

  const handleApplyToInput = () => {
    if (computed.matchCount === 0) return;
    setHistory((prev) => [...prev, text]);
    setText(computed.replaced);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prevText = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setText(prevText);
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(computed.replaced);
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile('find-replace-output.txt', computed.replaced);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Replace className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Find &amp; Replace Text</h2>
              <p className="text-xs text-slate-500">Live match highlighting, case-sensitive &amp; whole-word options, with Undo</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-45"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Undo ({history.length})
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Output'}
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

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label htmlFor="fr-find" className="mb-1 block text-xs font-semibold text-slate-700">
              Find Text
            </label>
            <input
              id="fr-find"
              type="text"
              value={findQuery}
              onChange={(e) => setFindQuery(e.target.value)}
              placeholder="Word or phrase to find..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="fr-replace" className="mb-1 block text-xs font-semibold text-slate-700">
              Replace With
            </label>
            <input
              id="fr-replace"
              type="text"
              value={replaceWith}
              onChange={(e) => setReplaceWith(e.target.value)}
              placeholder="Replacement text..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-[#0A1633]">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={caseSensitive}
                onChange={(e) => setCaseSensitive(e.target.checked)}
                className="h-4 w-4 rounded accent-[#0A1633]"
              />
              Case sensitive
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={wholeWord}
                onChange={(e) => setWholeWord(e.target.checked)}
                className="h-4 w-4 rounded accent-[#0A1633]"
              />
              Whole word only
            </label>
          </div>

          <div className="flex items-center gap-3">
            <span
              data-testid="fr-count"
              className="rounded-lg bg-[#0A1633] px-3 py-1.5 text-xs font-bold text-[#E5C158]"
            >
              {computed.matchCount} {computed.matchCount === 1 ? 'replacement' : 'replacements'}
            </span>
            <button
              type="button"
              onClick={handleApplyToInput}
              disabled={computed.matchCount === 0}
              className="rounded-lg bg-[#16A34A] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#15803D] disabled:opacity-45"
            >
              Apply to Input
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="fr-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Source Text
            </label>
            <textarea
              id="fr-input"
              rows={7}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste text to search and replace..."
              className="w-full rounded-xl border border-slate-300 p-3.5 text-sm leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-700">Live Replaced Output</p>
            <pre
              data-testid="fr-output"
              className="min-h-[178px] whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5 font-sans text-sm leading-relaxed text-[#0A1633]"
            >
              {computed.replaced || 'Replaced text will appear here...'}
            </pre>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-2 text-sm font-bold text-[#0A1633]">Highlighted Matches in Source Text</h3>
        <div
          data-testid="fr-highlight"
          className="whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800"
        >
          {computed.segments.map((seg, i) =>
            seg.isMatch ? (
              <mark
                key={i}
                className="rounded bg-[#E5C158] px-1 py-0.5 font-bold text-[#0A1633]"
              >
                {seg.text}
              </mark>
            ) : (
              <React.Fragment key={i}>{seg.text}</React.Fragment>
            ),
          )}
        </div>
      </div>
    </div>
  );
};
