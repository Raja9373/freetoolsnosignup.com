import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, FileSpreadsheet, ListOrdered, Trash2 } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadCsvFile,
  extractSentences,
  extractWords,
} from './text30Export';

const SAMPLE_TEXT =
  'Short sentences punch hard. When you mix concise statements with slightly longer explanations that add context, your writing flows naturally and holds reader attention! Does every sentence earn its place? Check your word count per sentence below.';

export const SentenceCounterTool: React.FC = () => {
  const [text, setText] = useState<string>(SAMPLE_TEXT);
  const [copied, setCopied] = useState<boolean>(false);

  const analysis = useMemo(() => {
    const raw = extractSentences(text);
    const items = raw.map((sentence, idx) => {
      const words = extractWords(sentence);
      return {
        index: idx + 1,
        sentence,
        wordCount: words.length,
        charCount: sentence.length,
      };
    });

    const totalWords = items.reduce((acc, s) => acc + s.wordCount, 0);
    const avgWords = items.length > 0 ? totalWords / items.length : 0;

    let longest = items[0] ?? null;
    let shortest = items[0] ?? null;
    for (const item of items) {
      if (!longest || item.wordCount > longest.wordCount) longest = item;
      if (!shortest || item.wordCount < shortest.wordCount) shortest = item;
    }

    return {
      items,
      totalSentences: items.length,
      totalWords,
      avgWords,
      longest,
      shortest,
    };
  }, [text]);

  useEffect(() => {
    setCopied(false);
  }, [text]);

  const handleCopy = async () => {
    const lines = [
      `Total Sentences: ${analysis.totalSentences} | Avg Words/Sentence: ${analysis.avgWords.toFixed(1)}`,
      '',
      ...analysis.items.map((s) => `${s.index}. [${s.wordCount} words] ${s.sentence}`),
    ].join('\n');
    const ok = await copyTextToClipboard(lines);
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Sentence #', 'Word Count', 'Character Count', 'Sentence Text'],
      ...analysis.items.map((s) => [s.index, s.wordCount, s.charCount, s.sentence]),
    ];
    downloadCsvFile('sentence-counter-list.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <ListOrdered className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Sentence Counter &amp; Length Analyzer</h2>
              <p className="text-xs text-slate-500">Per-sentence word counts, average length, longest &amp; shortest detection</p>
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
              {copied ? 'Copied' : 'Copy List'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#E5C158]" />
              Download CSV
            </button>
          </div>
        </div>

        <label htmlFor="sent-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
          Paste or write text to split and count every sentence
        </label>
        <textarea
          id="sent-input"
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter sentences ending with ., !, or ?..."
          className="w-full rounded-xl border border-slate-300 p-4 text-sm leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
        />

        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Total Sentences</p>
            <p data-testid="sent-total" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {analysis.totalSentences}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Avg Words / Sentence</p>
            <p data-testid="sent-avg" className="mt-1 text-2xl font-extrabold text-[#16A34A]">
              {analysis.avgWords.toFixed(1)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Longest Sentence</p>
            <p data-testid="sent-longest" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {analysis.longest ? `${analysis.longest.wordCount} words` : '0 words'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Shortest Sentence</p>
            <p data-testid="sent-shortest" className="mt-1 text-2xl font-extrabold text-[#7C3AED]">
              {analysis.shortest ? `${analysis.shortest.wordCount} words` : '0 words'}
            </p>
          </div>
        </div>
      </div>

      {analysis.longest && analysis.shortest && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wide text-[#0A1633]">
              Longest (#{analysis.longest.index} — {analysis.longest.wordCount} words)
            </p>
            <p className="mt-2 text-sm text-slate-700">{analysis.longest.sentence}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wide text-[#7C3AED]">
              Shortest (#{analysis.shortest.index} — {analysis.shortest.wordCount} words)
            </p>
            <p className="mt-2 text-sm text-slate-700">{analysis.shortest.sentence}</p>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">
          Sentence List ({analysis.totalSentences})
        </h3>
        {analysis.items.length === 0 ? (
          <p className="text-xs text-slate-500">Enter text above to inspect individual sentences.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2.5 font-semibold">#</th>
                  <th className="px-3 py-2.5 font-semibold">Sentence</th>
                  <th className="px-3 py-2.5 font-semibold">Words</th>
                  <th className="px-3 py-2.5 font-semibold">Chars</th>
                </tr>
              </thead>
              <tbody>
                {analysis.items.map((item) => (
                  <tr key={item.index} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2 font-bold text-[#0A1633]">{item.index}</td>
                    <td className="px-3 py-2 text-slate-700">{item.sentence}</td>
                    <td className="px-3 py-2 font-semibold text-[#16A34A]">{item.wordCount}</td>
                    <td className="px-3 py-2 text-slate-600">{item.charCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
