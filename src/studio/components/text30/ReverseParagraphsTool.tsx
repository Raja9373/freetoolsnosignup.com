import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, Check, Copy, Download, Trash2 } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  extractParagraphs,
  extractSentences,
  extractWords,
} from './text30Export';

type ReverseMode = 'paragraphs' | 'sentences' | 'words' | 'characters';

const SAMPLE_REV_TEXT = `First paragraph introduces the main concept clearly. It sets up the reader for what follows.

Second paragraph adds supporting evidence and practical examples.

Third paragraph summarizes the takeaway cleanly.`;

export const ReverseParagraphsTool: React.FC = () => {
  const [text, setText] = useState<string>(SAMPLE_REV_TEXT);
  const [mode, setMode] = useState<ReverseMode>('paragraphs');
  const [copied, setCopied] = useState<boolean>(false);

  const output = useMemo(() => {
    if (!text) return '';
    if (mode === 'paragraphs') {
      const paras = extractParagraphs(text);
      return paras.reverse().join('\n\n');
    }
    if (mode === 'sentences') {
      const sentences = extractSentences(text);
      return sentences.reverse().join(' ');
    }
    if (mode === 'words') {
      return text
        .replace(/\r\n/g, '\n')
        .split('\n')
        .map((line) => {
          const parts = line.trim().split(/\s+/).filter(Boolean);
          return parts.reverse().join(' ');
        })
        .join('\n');
    }
    // Unicode-safe character reversal
    return Array.from(text).reverse().join('');
  }, [text, mode]);

  const stats = useMemo(
    () => ({
      paragraphs: extractParagraphs(text).length,
      sentences: extractSentences(text).length,
      words: extractWords(text).length,
      chars: Array.from(text).length,
    }),
    [text],
  );

  useEffect(() => {
    setCopied(false);
  }, [output]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(output);
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile(`reversed-${mode}.txt`, output);
  };

  const modes: Array<{ id: ReverseMode; label: string; desc: string }> = [
    { id: 'paragraphs', label: 'Reverse Paragraphs', desc: 'Flip paragraph order (bottom to top)' },
    { id: 'sentences', label: 'Reverse Sentences', desc: 'Reverse sentence sequence' },
    { id: 'words', label: 'Reverse Words', desc: 'Reverse word order on each line' },
    { id: 'characters', label: 'Reverse Characters', desc: 'Mirror every character end-to-end' },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <ArrowUpDown className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Reverse Paragraphs, Sentences, Words &amp; Characters</h2>
              <p className="text-xs text-slate-500">4 real-time reversal modes with instant copy &amp; download</p>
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
              {copied ? 'Copied' : 'Copy Reversed'}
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

        <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`rounded-xl border p-3 text-left transition-colors ${
                mode === m.id
                  ? 'border-[#0A1633] bg-[#0A1633] text-white'
                  : 'border-slate-200 bg-slate-50 text-[#0A1633] hover:bg-slate-100'
              }`}
            >
              <p className={`text-xs font-bold ${mode === m.id ? 'text-[#E5C158]' : 'text-[#0A1633]'}`}>
                {m.label}
              </p>
              <p className={`mt-0.5 text-[11px] ${mode === m.id ? 'text-slate-300' : 'text-slate-500'}`}>
                {m.desc}
              </p>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="rev-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Original Text ({stats.paragraphs} paras • {stats.sentences} sentences • {stats.words} words • {stats.chars} chars)
            </label>
            <textarea
              id="rev-input"
              rows={8}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste paragraphs or text to reverse..."
              className="w-full rounded-xl border border-slate-300 p-3.5 text-sm leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-700">Reversed Output ({mode})</p>
            <pre
              data-testid="rev-output"
              className="min-h-[202px] whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5 font-sans text-sm leading-relaxed text-[#0A1633]"
            >
              {output || 'Reversed text will appear here...'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
