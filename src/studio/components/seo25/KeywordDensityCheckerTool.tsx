import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTextFile } from './seo25Export';

// Exact 100-word sample containing the target keyword "seo" exactly 3 times (3.00% density)
const SAMPLE_TEXT =
  'Modern seo starts with clear writing that answers real reader questions quickly and directly. ' +
  'Every page needs fast loading speed, clean headings, readable paragraphs, and descriptive links so visitors stay engaged from start to finish. ' +
  'When teams plan editorial calendars, thoughtful seo helps articles match search intent without stuffing awkward phrases into every line. ' +
  'Writers should review title tags, meta summaries, internal links, and image alt descriptions before hitting publish. ' +
  'Consistent quality builds trust across organic channels over time. ' +
  'Measuring bounce rates, scroll depth, and natural seo performance ensures each update delivers lasting value for readers and site owners everywhere.';

const SAMPLE_KEYWORD = 'seo';

function extractWords(text: string): string[] {
  const matches = text.toLowerCase().match(/[a-z0-9]+(?:'[a-z0-9]+)*/g);
  return matches ? matches : [];
}

function countPhraseOccurrences(words: string[], phraseWords: string[]): { count: number; firstPos: number | null } {
  if (phraseWords.length === 0 || words.length < phraseWords.length) {
    return { count: 0, firstPos: null };
  }
  let count = 0;
  let firstPos: number | null = null;
  const kLen = phraseWords.length;

  for (let i = 0; i <= words.length - kLen; i += 1) {
    let match = true;
    for (let j = 0; j < kLen; j += 1) {
      if (words[i + j] !== phraseWords[j]) {
        match = false;
        break;
      }
    }
    if (match) {
      count += 1;
      if (firstPos === null) firstPos = i + 1;
    }
  }
  return { count, firstPos };
}

export const KeywordDensityCheckerTool: React.FC = () => {
  const [article, setArticle] = useState(SAMPLE_TEXT);
  const [keyword, setKeyword] = useState(SAMPLE_KEYWORD);
  const [copied, setCopied] = useState(false);

  const analysis = useMemo(() => {
    const words = extractWords(article);
    const totalWords = words.length;
    const kwWords = extractWords(keyword);
    const fullMatch = countPhraseOccurrences(words, kwWords);
    const first100 = words.slice(0, 100);
    const first100Match = countPhraseOccurrences(first100, kwWords);

    const densityPct = totalWords > 0 ? (fullMatch.count / totalWords) * 100 : 0;

    const freq = new Map<string, number>();
    for (const w of words) {
      freq.set(w, (freq.get(w) ?? 0) + 1);
    }

    const top10 = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 10)
      .map(([word, count]) => ({
        word,
        count,
        pct: totalWords > 0 ? (count / totalWords) * 100 : 0,
      }));

    return {
      totalWords,
      keywordCount: fullMatch.count,
      densityPct,
      prominenceCount: first100Match.count,
      firstPosition: fullMatch.firstPos,
      top10,
    };
  }, [article, keyword]);

  useEffect(() => {
    setCopied(false);
  }, [article, keyword]);

  const buildReport = (): string => {
    const lines = [
      'Keyword Density Report',
      '======================',
      `Target Keyword: ${keyword.trim() || '(none)'}`,
      `Total Words: ${analysis.totalWords}`,
      `Keyword Count: ${analysis.keywordCount}`,
      `Keyword Density: ${analysis.densityPct.toFixed(2)}%`,
      `Prominence (First 100 Words): ${analysis.prominenceCount} occurrence(s)${
        analysis.firstPosition !== null ? ` (first at word #${analysis.firstPosition})` : ''
      }`,
      '',
      'Top 10 Repeated Words:',
      ...analysis.top10.map(
        (item, idx) => `${idx + 1}. ${item.word} — ${item.count} (${item.pct.toFixed(2)}%)`,
      ),
    ];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    if (analysis.totalWords === 0) return;
    try {
      await navigator.clipboard.writeText(buildReport());
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    if (analysis.totalWords === 0) return;
    downloadTextFile('keyword-density-report.txt', buildReport());
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Keyword Density</p>
          <p data-testid="kd-density" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {analysis.densityPct.toFixed(2)}%
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Total Words</p>
          <p data-testid="kd-words" className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {analysis.totalWords}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Keyword Count</p>
          <p data-testid="kd-count" className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {analysis.keywordCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">First 100 Words</p>
          <p data-testid="kd-prominence" className="mt-1 text-lg font-extrabold text-[#16A34A] tabular-nums">
            {analysis.prominenceCount > 0
              ? `Found (${analysis.prominenceCount}×)`
              : 'Not in intro'}
          </p>
          {analysis.firstPosition !== null && (
            <p className="text-[11px] text-[#0A1633]/60">First at word #{analysis.firstPosition}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <label className="md:col-span-8 block space-y-1.5">
          <span className="text-sm font-bold text-[#0A1633]">Target Keyword or Phrase</span>
          <input
            type="text"
            aria-label="Target Keyword"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. seo or content marketing"
            className="w-full h-11 px-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm font-semibold text-[#0A1633]"
          />
        </label>
        <div className="md:col-span-4 flex items-center justify-end gap-4 h-11">
          <button
            type="button"
            onClick={() => {
              setArticle(SAMPLE_TEXT);
              setKeyword(SAMPLE_KEYWORD);
            }}
            className="text-xs font-bold text-[#7C3AED] hover:underline cursor-pointer"
          >
            Load 100-Word Sample
          </button>
          <button
            type="button"
            onClick={() => {
              setArticle('');
              setKeyword('');
            }}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      <label className="block space-y-2">
        <span className="text-sm font-bold text-[#0A1633]">Article / Page Content</span>
        <textarea
          rows={7}
          aria-label="Article Text"
          value={article}
          onChange={(e) => setArticle(e.target.value)}
          placeholder="Paste your article or page copy here..."
          className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633] leading-relaxed"
        />
      </label>

      {/* Top 10 Repeated Words */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
        <h3 className="text-sm font-bold text-[#0A1633]">Top 10 Repeated Words</h3>
        {analysis.top10.length > 0 ? (
          <div className="overflow-x-auto">
            <table data-testid="kd-top10-table" className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#0A1633]/15 text-[#0A1633]/70">
                  <th className="py-2 pr-3 font-bold">#</th>
                  <th className="py-2 pr-3 font-bold">Word</th>
                  <th className="py-2 pr-3 font-bold">Count</th>
                  <th className="py-2 font-bold">Density %</th>
                </tr>
              </thead>
              <tbody>
                {analysis.top10.map((row, idx) => (
                  <tr key={row.word} className="border-b border-[#0A1633]/8">
                    <td className="py-2 pr-3 font-mono text-[#0A1633]/60">{idx + 1}</td>
                    <td className="py-2 pr-3 font-bold text-[#0A1633]">{row.word}</td>
                    <td className="py-2 pr-3 font-mono text-[#7C3AED] font-bold">{row.count}</td>
                    <td className="py-2 font-mono text-[#0A1633]">{row.pct.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-[#0A1633]/55">Paste content above to see repeated word distribution.</p>
        )}
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={analysis.totalWords === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Report Copied' : 'Copy Report'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={analysis.totalWords === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .txt</span>
        </button>
      </div>
    </div>
  );
};
