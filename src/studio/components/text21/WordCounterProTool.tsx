import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTxtFile } from './textExportHelper';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'are', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'you', 'your', 'our', 'can', 'will',
  'into', 'about', 'than', 'then', 'they', 'their', 'them', 'its', 'his', 'her',
  'she', 'him', 'all', 'any', 'use', 'one', 'two', 'out', 'also', 'more', 'most',
]);

export const WordCounterProTool: React.FC = () => {
  const [text, setText] = useState(
    'Writing clear, concise copy helps readers understand your message faster. Word Counter analyzes words, characters, sentences, paragraphs, reading time, and top keywords live in your browser.',
  );
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const wordsList = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = wordsList.length;
    const charWithSpaces = text.length;
    const charNoSpaces = text.replace(/\s/g, '').length;
    const sentences = trimmed
      ? trimmed.split(/[.!?]+(?:\s|$)/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = trimmed
      ? trimmed.split(/\n\s*\n+/).filter((p) => p.trim().length > 0).length
      : 0;

    const readingSeconds = Math.ceil((wordCount / 200) * 60);
    const readingLabel =
      wordCount === 0
        ? '0 sec'
        : readingSeconds < 60
          ? `${readingSeconds} sec`
          : `${Math.floor(readingSeconds / 60)}m ${readingSeconds % 60}s`;

    const speakingSeconds = Math.ceil((wordCount / 130) * 60);
    const speakingLabel =
      wordCount === 0
        ? '0 sec'
        : speakingSeconds < 60
          ? `${speakingSeconds} sec`
          : `${Math.floor(speakingSeconds / 60)}m ${speakingSeconds % 60}s`;

    const freq = new Map<string, number>();
    for (const raw of wordsList) {
      const clean = raw.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '');
      if (clean.length < 3 || STOP_WORDS.has(clean)) continue;
      freq.set(clean, (freq.get(clean) || 0) + 1);
    }
    const topKeywords = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 10)
      .map(([word, count]) => ({
        word,
        count,
        densityPct: wordCount > 0 ? (count / wordCount) * 100 : 0,
      }));

    return {
      wordCount,
      charWithSpaces,
      charNoSpaces,
      sentences,
      paragraphs,
      readingLabel,
      speakingLabel,
      topKeywords,
    };
  }, [text]);

  useEffect(() => {
    setCopied(false);
  }, [text]);

  const buildReportText = () =>
    [
      '=== WORD COUNTER REPORT ===',
      `Words: ${stats.wordCount}`,
      `Characters (with spaces): ${stats.charWithSpaces}`,
      `Characters (no spaces): ${stats.charNoSpaces}`,
      `Sentences: ${stats.sentences}`,
      `Paragraphs: ${stats.paragraphs}`,
      `Reading Time (200 wpm): ${stats.readingLabel}`,
      `Speaking Time (130 wpm): ${stats.speakingLabel}`,
      '',
      'Top Keywords:',
      ...(stats.topKeywords.length > 0
        ? stats.topKeywords.map((k) => `- ${k.word}: ${k.count} (${k.densityPct.toFixed(1)}%)`)
        : ['- None']),
      '',
      '=== ANALYZED TEXT ===',
      text,
    ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildReportText());
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    downloadTxtFile('word-counter-report.txt', buildReportText());
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Live Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Words</p>
          <p data-testid="wc-words" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {stats.wordCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Characters</p>
          <p data-testid="wc-chars" className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {stats.charWithSpaces}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">No Spaces</p>
          <p data-testid="wc-chars-nospace" className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {stats.charNoSpaces}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Sentences</p>
          <p data-testid="wc-sentences" className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {stats.sentences}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Paragraphs</p>
          <p data-testid="wc-paragraphs" className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {stats.paragraphs}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Read Time</p>
          <p data-testid="wc-readtime" className="mt-1 text-lg font-extrabold text-[#16A34A] tabular-nums">
            {stats.readingLabel}
          </p>
          <p className="text-[10px] text-[#0A1633]/55">Speak: {stats.speakingLabel}</p>
        </div>
      </div>

      {/* Input Area */}
      <label className="block space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-[#0A1633]">Enter or Paste Your Text</span>
          <button
            type="button"
            onClick={() => setText('')}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
        <textarea
          rows={7}
          aria-label="Word Counter Input Text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste any article, essay, or paragraph here..."
          className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633] leading-relaxed"
        />
      </label>

      {/* Top Keywords Table */}
      <div className="space-y-2">
        <p className="text-sm font-bold text-[#0A1633]">Top Keywords &amp; Density</p>
        {stats.topKeywords.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
            <table className="w-full text-xs border-collapse tabular-nums">
              <thead className="bg-[#0A1633] text-[#E5C158]">
                <tr>
                  <th className="px-3 py-2 text-left">Keyword</th>
                  <th className="px-3 py-2 text-right">Occurrences</th>
                  <th className="px-3 py-2 text-right">Density (%)</th>
                </tr>
              </thead>
              <tbody>
                {stats.topKeywords.map((kw) => (
                  <tr key={kw.word} className="odd:bg-white even:bg-[#FAF8F3] border-t border-[#0A1633]/10">
                    <td className="px-3 py-1.5 font-bold text-[#0A1633]">{kw.word}</td>
                    <td className="px-3 py-1.5 text-right font-semibold text-[#7C3AED]">{kw.count}</td>
                    <td className="px-3 py-1.5 text-right">{kw.densityPct.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-[#0A1633]/60 bg-[#FAF8F3] rounded-xl p-3 border border-[#0A1633]/10">
            Enter text with 3+ letter words to see live keyword density.
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Report Copied' : 'Copy Report'}</span>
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
