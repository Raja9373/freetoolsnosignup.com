import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownAZ, Check, Copy, Download, Shuffle, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './text30Export';

type SortMode = 'az' | 'za' | 'length' | 'dedup-az' | 'shuffle';

const SAMPLE_LINES = `Mango
Apple
Banana
Kiwi
Apple
Strawberry
Blueberry
Fig`;

function cryptoShuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const buf = new Uint32Array(1);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(buf);
    } else {
      buf[0] = Math.floor(Math.random() * 0xffffffff);
    }
    const j = buf[0] % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export const SortLinesTool: React.FC = () => {
  const [text, setText] = useState<string>(SAMPLE_LINES);
  const [mode, setMode] = useState<SortMode>('az');
  const [showLineNumbers, setShowLineNumbers] = useState<boolean>(false);
  const [ignoreEmpty, setIgnoreEmpty] = useState<boolean>(true);
  const [caseInsensitive, setCaseInsensitive] = useState<boolean>(true);
  const [shuffledLines, setShuffledLines] = useState<string[] | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const sourceLines = useMemo(() => {
    const raw = text.replace(/\r\n/g, '\n').split('\n');
    return ignoreEmpty ? raw.filter((l) => l.trim().length > 0) : raw;
  }, [text, ignoreEmpty]);

  useEffect(() => {
    setCopied(false);
    if (mode === 'shuffle') {
      setShuffledLines(cryptoShuffle(sourceLines));
    }
  }, [sourceLines, mode]);

  const sortedLines = useMemo(() => {
    const cmp = (a: string, b: string) =>
      a.localeCompare(b, undefined, {
        sensitivity: caseInsensitive ? 'base' : 'variant',
        numeric: true,
      });

    if (mode === 'shuffle') {
      return shuffledLines ?? sourceLines;
    }

    let list = [...sourceLines];

    if (mode === 'dedup-az') {
      const seen = new Set<string>();
      list = list.filter((line) => {
        const key = caseInsensitive ? line.trim().toLowerCase() : line.trim();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      list.sort(cmp);
    } else if (mode === 'az') {
      list.sort(cmp);
    } else if (mode === 'za') {
      list.sort((a, b) => cmp(b, a));
    } else if (mode === 'length') {
      list.sort((a, b) => a.length - b.length || cmp(a, b));
    }

    return list;
  }, [sourceLines, mode, caseInsensitive, shuffledLines]);

  const outputText = useMemo(() => {
    if (!showLineNumbers) return sortedLines.join('\n');
    return sortedLines.map((line, i) => `${i + 1}. ${line}`).join('\n');
  }, [sortedLines, showLineNumbers]);

  useEffect(() => {
    setCopied(false);
  }, [outputText]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(outputText);
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile(`sorted-lines-${mode}.txt`, outputText);
  };

  const handleReshuffle = () => {
    setMode('shuffle');
    setShuffledLines(cryptoShuffle(sourceLines));
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <ArrowDownAZ className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Sort Lines A–Z, Z–A, Length &amp; Shuffle</h2>
              <p className="text-xs text-slate-500">Natural alphabetical sort, deduplicate, crypto-random shuffle &amp; line numbers</p>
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

        <div className="mb-4 flex flex-wrap gap-2">
          {(
            [
              { id: 'az', label: 'Sort A–Z' },
              { id: 'za', label: 'Sort Z–A' },
              { id: 'length', label: 'By Length' },
              { id: 'dedup-az', label: 'Remove Duplicates + A–Z' },
            ] as Array<{ id: SortMode; label: string }>
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setMode(btn.id)}
              className={`rounded-lg px-3 py-2 text-xs font-bold ${
                mode === btn.id
                  ? 'bg-[#0A1633] text-[#E5C158]'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {btn.label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleReshuffle}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold ${
              mode === 'shuffle'
                ? 'bg-[#7C3AED] text-white'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Shuffle className="h-3.5 w-3.5" />
            Shuffle (Crypto Random)
          </button>
        </div>

        <div className="mb-4 flex flex-wrap gap-5 text-xs font-semibold text-[#0A1633]">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={showLineNumbers}
              onChange={(e) => setShowLineNumbers(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0A1633]"
            />
            Add line numbers (1., 2., 3.)
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={ignoreEmpty}
              onChange={(e) => setIgnoreEmpty(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0A1633]"
            />
            Ignore empty lines
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={caseInsensitive}
              onChange={(e) => setCaseInsensitive(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0A1633]"
            />
            Case-insensitive sort
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="sort-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Input Lines ({sourceLines.length} lines)
            </label>
            <textarea
              id="sort-input"
              rows={9}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter one item per line..."
              className="w-full rounded-xl border border-slate-300 p-3.5 font-mono text-xs leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-700">
              Sorted Output ({sortedLines.length} lines)
            </p>
            <pre
              data-testid="sort-output"
              className="min-h-[214px] whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5 font-mono text-xs leading-relaxed text-[#0A1633]"
            >
              {outputText || 'Sorted lines will appear here...'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
