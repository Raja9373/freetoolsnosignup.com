import React, { useEffect, useMemo, useState } from 'react';
import { AlignLeft, Check, Copy, Download, Trash2 } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  extractParagraphs,
  extractSentences,
  extractWords,
} from './text30Export';

const DEFAULT_SAMPLE = `Clear writing starts with well-structured paragraphs. Each paragraph should express one focused idea so readers can scan quickly without losing track of the main argument.

When editing long articles, breaking dense walls of text into shorter paragraphs improves readability on both desktop and mobile screens. Shorter blocks invite the reader forward.

Paste your own essay, blog draft, or report here to inspect exact paragraph counts, average words per paragraph, sentence counts, and identify your longest paragraph instantly.`;

export const ParagraphCounterTool: React.FC = () => {
  const [text, setText] = useState<string>(DEFAULT_SAMPLE);
  const [copied, setCopied] = useState<boolean>(false);

  const stats = useMemo(() => {
    const paragraphs = extractParagraphs(text);
    const sentences = extractSentences(text);
    const words = extractWords(text);
    const charsWithSpaces = text.length;
    const charsWithoutSpaces = text.replace(/\s/g, '').length;

    const paraDetails = paragraphs.map((p, idx) => {
      const pWords = extractWords(p);
      const pSentences = extractSentences(p);
      return {
        index: idx + 1,
        text: p,
        wordCount: pWords.length,
        sentenceCount: pSentences.length,
        charCount: p.length,
      };
    });

    const avgWordsPerPara =
      paraDetails.length > 0
        ? paraDetails.reduce((acc, p) => acc + p.wordCount, 0) / paraDetails.length
        : 0;

    let longestPara = paraDetails[0] ?? null;
    for (const p of paraDetails) {
      if (!longestPara || p.wordCount > longestPara.wordCount) {
        longestPara = p;
      }
    }

    return {
      paragraphCount: paraDetails.length,
      sentenceCount: sentences.length,
      wordCount: words.length,
      charsWithSpaces,
      charsWithoutSpaces,
      avgWordsPerPara,
      longestPara,
      paraDetails,
    };
  }, [text]);

  useEffect(() => {
    setCopied(false);
  }, [text]);

  const buildReport = () => {
    const lines = [
      'PARAGRAPH COUNTER REPORT',
      `Paragraphs: ${stats.paragraphCount}`,
      `Sentences: ${stats.sentenceCount}`,
      `Words: ${stats.wordCount}`,
      `Characters (with spaces): ${stats.charsWithSpaces}`,
      `Characters (without spaces): ${stats.charsWithoutSpaces}`,
      `Average Words / Paragraph: ${stats.avgWordsPerPara.toFixed(1)}`,
      stats.longestPara
        ? `Longest Paragraph: #${stats.longestPara.index} (${stats.longestPara.wordCount} words, ${stats.longestPara.charCount} chars)`
        : 'Longest Paragraph: None',
      '',
      '--- Paragraph Breakdown ---',
      ...stats.paraDetails.map(
        (p) => `Paragraph ${p.index}: ${p.wordCount} words | ${p.sentenceCount} sentences | ${p.charCount} chars`,
      ),
    ];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile('paragraph-counter-report.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <AlignLeft className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Paragraph Counter</h2>
              <p className="text-xs text-slate-500">Live paragraph, sentence, word, character &amp; density analyzer</p>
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
              {copied ? 'Copied' : 'Copy Report'}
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

        <label htmlFor="para-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
          Paste or type your text (separate paragraphs with a blank line)
        </label>
        <textarea
          id="para-input"
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your article or essay here..."
          className="w-full rounded-xl border border-slate-300 p-4 text-sm leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
        />

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl bg-[#0A1633] p-3.5 text-white">
            <p className="text-xs text-slate-300">Paragraphs</p>
            <p data-testid="para-count" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {stats.paragraphCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5">
            <p className="text-xs text-slate-600">Sentences</p>
            <p data-testid="para-sentences" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {stats.sentenceCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5">
            <p className="text-xs text-slate-600">Words</p>
            <p data-testid="para-words" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {stats.wordCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5">
            <p className="text-xs text-slate-600">Characters</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0A1633]">{stats.charsWithSpaces}</p>
            <p className="text-[11px] text-slate-500">{stats.charsWithoutSpaces} no spaces</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5">
            <p className="text-xs text-slate-600">Avg Words / Para</p>
            <p data-testid="para-avg" className="mt-1 text-2xl font-extrabold text-[#16A34A]">
              {stats.avgWordsPerPara.toFixed(1)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5">
            <p className="text-xs text-slate-600">Longest Para</p>
            <p data-testid="para-longest" className="mt-1 text-2xl font-extrabold text-[#7C3AED]">
              {stats.longestPara ? `${stats.longestPara.wordCount}w` : '0w'}
            </p>
            <p className="text-[11px] text-slate-500">
              {stats.longestPara ? `Paragraph #${stats.longestPara.index}` : '—'}
            </p>
          </div>
        </div>
      </div>

      {stats.longestPara && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-bold text-[#0A1633]">
            Longest Paragraph Highlight (Paragraph #{stats.longestPara.index} — {stats.longestPara.wordCount} words)
          </h3>
          <p className="mt-2 rounded-xl border border-slate-200 bg-[#FAF8F3] p-4 text-sm leading-relaxed text-slate-700">
            {stats.longestPara.text}
          </p>
        </div>
      )}

      {stats.paraDetails.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Paragraph-by-Paragraph Breakdown</h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2.5 font-semibold">#</th>
                  <th className="px-3 py-2.5 font-semibold">Preview</th>
                  <th className="px-3 py-2.5 font-semibold">Words</th>
                  <th className="px-3 py-2.5 font-semibold">Sentences</th>
                  <th className="px-3 py-2.5 font-semibold">Chars</th>
                </tr>
              </thead>
              <tbody>
                {stats.paraDetails.map((p) => (
                  <tr key={p.index} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2 font-bold text-[#0A1633]">P{p.index}</td>
                    <td className="max-w-md truncate px-3 py-2 text-slate-700">{p.text}</td>
                    <td className="px-3 py-2 font-semibold text-[#16A34A]">{p.wordCount}</td>
                    <td className="px-3 py-2 text-slate-700">{p.sentenceCount}</td>
                    <td className="px-3 py-2 text-slate-700">{p.charCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
