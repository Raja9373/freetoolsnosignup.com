import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadCsvFile } from './seo25Export';

const SAMPLE_TEXT =
  'Search engine optimization requires clear content strategy and consistent technical audits. ' +
  'A strong content strategy focuses on helpful content, clean site architecture, and fast page speed. ' +
  'When teams run technical audits every month, technical audits reveal broken links, slow scripts, and missing headings. ' +
  'Helpful content earns organic traffic, and organic traffic compounds when internal links connect related guides clearly.';

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'but', 'by', 'for', 'from', 'has', 'have', 'he',
  'her', 'his', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'of', 'on', 'or', 'our', 'she',
  'so', 'that', 'the', 'their', 'them', 'there', 'these', 'they', 'this', 'to', 'was', 'we',
  'were', 'when', 'where', 'which', 'who', 'will', 'with', 'you', 'your', 'not', 'can', 'all',
]);

function extractWords(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9]+(?:'[a-z0-9]+)*/g) ?? [];
}

export const WordDensityAnalyzerTool: React.FC = () => {
  const [text, setText] = useState(SAMPLE_TEXT);
  const [excludeStopwords, setExcludeStopwords] = useState(true);
  const [copied, setCopied] = useState(false);

  const analysis = useMemo(() => {
    const allWords = extractWords(text);
    const totalWords = allWords.length;
    const uniqueWords = new Set(allWords).size;

    const filteredWords = excludeStopwords
      ? allWords.filter((w) => !STOPWORDS.has(w) && w.length > 1)
      : allWords;

    const wordCounts = new Map<string, number>();
    for (const w of filteredWords) {
      wordCounts.set(w, (wordCounts.get(w) ?? 0) + 1);
    }

    const top20Words = Array.from(wordCounts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 20)
      .map(([word, count]) => ({
        word,
        count,
        pct: totalWords > 0 ? (count / totalWords) * 100 : 0,
      }));

    const bigramCounts = new Map<string, number>();
    for (let i = 0; i < allWords.length - 1; i += 1) {
      const w1 = allWords[i];
      const w2 = allWords[i + 1];
      if (excludeStopwords && (STOPWORDS.has(w1) || STOPWORDS.has(w2))) continue;
      const phrase = `${w1} ${w2}`;
      bigramCounts.set(phrase, (bigramCounts.get(phrase) ?? 0) + 1);
    }

    const totalBigrams = Math.max(1, allWords.length - 1);
    const top10Bigrams = Array.from(bigramCounts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 10)
      .map(([phrase, count]) => ({
        phrase,
        count,
        pct: totalWords > 1 ? (count / totalBigrams) * 100 : 0,
      }));

    return {
      totalWords,
      uniqueWords,
      diversityPct: totalWords > 0 ? (uniqueWords / totalWords) * 100 : 0,
      top20Words,
      top10Bigrams,
    };
  }, [text, excludeStopwords]);

  useEffect(() => {
    setCopied(false);
  }, [text, excludeStopwords]);

  const handleCopy = async () => {
    if (analysis.totalWords === 0) return;
    const summary = [
      `Total Words: ${analysis.totalWords} | Unique Words: ${analysis.uniqueWords}`,
      '',
      'Top 20 Words:',
      ...analysis.top20Words.map((w, i) => `${i + 1}. ${w.word}: ${w.count} (${w.pct.toFixed(2)}%)`),
      '',
      'Top 10 Two-Word Phrases:',
      ...analysis.top10Bigrams.map((b, i) => `${i + 1}. ${b.phrase}: ${b.count} (${b.pct.toFixed(2)}%)`),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadCsv = () => {
    if (analysis.totalWords === 0) return;
    const rows: Array<Array<string | number>> = [
      ['Type', 'Rank', 'Term', 'Count', 'Density %'],
      ...analysis.top20Words.map((w, idx) => ['Single Word', idx + 1, w.word, w.count, w.pct.toFixed(2)]),
      ...analysis.top10Bigrams.map((b, idx) => ['2-Word Phrase', idx + 1, b.phrase, b.count, b.pct.toFixed(2)]),
    ];
    downloadCsvFile('word-density-analysis.csv', rows);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Total Words</p>
          <p data-testid="wda-total" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {analysis.totalWords}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Unique Words</p>
          <p data-testid="wda-unique" className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {analysis.uniqueWords}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Vocabulary Richness</p>
          <p className="mt-1 text-2xl font-extrabold text-[#16A34A] tabular-nums">
            {analysis.diversityPct.toFixed(1)}%
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Top Term</p>
          <p className="mt-1 text-lg font-extrabold text-[#0A1633] truncate">
            {analysis.top20Words[0]?.word ?? '—'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
        <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A1633] cursor-pointer">
          <input
            type="checkbox"
            checked={excludeStopwords}
            onChange={(e) => setExcludeStopwords(e.target.checked)}
            className="w-4 h-4 accent-[#7C3AED]"
          />
          <span>Exclude common stopwords (the, and, is, of, to…)</span>
        </label>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setText(SAMPLE_TEXT)}
            className="text-xs font-bold text-[#7C3AED] hover:underline cursor-pointer"
          >
            Load Sample
          </button>
          <button
            type="button"
            onClick={() => setText('')}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      <label className="block space-y-2">
        <span className="text-sm font-bold text-[#0A1633]">Paste Text to Analyze</span>
        <textarea
          rows={6}
          aria-label="Analyzer Text Input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your article, blog post, or landing page copy..."
          className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633] leading-relaxed"
        />
      </label>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
          <h3 className="text-sm font-bold text-[#0A1633]">Top 20 Words</h3>
          {analysis.top20Words.length > 0 ? (
            <div className="overflow-x-auto max-h-72 overflow-y-auto">
              <table data-testid="wda-words-table" className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#0A1633]/15 text-[#0A1633]/70">
                    <th className="py-1.5 pr-2">#</th>
                    <th className="py-1.5 pr-2">Word</th>
                    <th className="py-1.5 pr-2">Count</th>
                    <th className="py-1.5">%</th>
                  </tr>
                </thead>
                <tbody>
                  {analysis.top20Words.map((row, idx) => (
                    <tr key={row.word} className="border-b border-[#0A1633]/8">
                      <td className="py-1.5 pr-2 font-mono text-[#0A1633]/55">{idx + 1}</td>
                      <td className="py-1.5 pr-2 font-bold text-[#0A1633]">{row.word}</td>
                      <td className="py-1.5 pr-2 font-mono font-bold text-[#7C3AED]">{row.count}</td>
                      <td className="py-1.5 font-mono text-[#0A1633]">{row.pct.toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-[#0A1633]/55">No words to display.</p>
          )}
        </div>

        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
          <h3 className="text-sm font-bold text-[#0A1633]">Top 10 Two-Word Phrases</h3>
          {analysis.top10Bigrams.length > 0 ? (
            <div className="overflow-x-auto max-h-72 overflow-y-auto">
              <table data-testid="wda-bigrams-table" className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#0A1633]/15 text-[#0A1633]/70">
                    <th className="py-1.5 pr-2">#</th>
                    <th className="py-1.5 pr-2">2-Word Phrase</th>
                    <th className="py-1.5 pr-2">Count</th>
                    <th className="py-1.5">%</th>
                  </tr>
                </thead>
                <tbody>
                  {analysis.top10Bigrams.map((row, idx) => (
                    <tr key={row.phrase} className="border-b border-[#0A1633]/8">
                      <td className="py-1.5 pr-2 font-mono text-[#0A1633]/55">{idx + 1}</td>
                      <td className="py-1.5 pr-2 font-bold text-[#0A1633]">{row.phrase}</td>
                      <td className="py-1.5 pr-2 font-mono font-bold text-[#7C3AED]">{row.count}</td>
                      <td className="py-1.5 font-mono text-[#0A1633]">{row.pct.toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-[#0A1633]/55">Enter at least two non-stopword terms to view phrases.</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={analysis.totalWords === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied Analysis' : 'Copy Analysis'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadCsv}
          disabled={analysis.totalWords === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download CSV</span>
        </button>
      </div>
    </div>
  );
};
