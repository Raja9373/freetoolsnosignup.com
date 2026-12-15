import React, { useMemo, useState } from 'react';
import { BarChart3, Check, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile } from './text47Export';

const SAMPLE_TEXT = `Good writing is clear writing. Clear writing helps readers understand complex ideas quickly.
When readers understand your ideas, your writing builds trust and keeps readers engaged.
Practice clear writing every day to make every idea stronger.`;

const ENGLISH_STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'have',
  'he', 'in', 'is', 'it', 'its', 'of', 'on', 'or', 'that', 'the', 'to', 'was',
  'were', 'will', 'with', 'this', 'these', 'those', 'they', 'them', 'their',
  'we', 'our', 'you', 'your', 'i', 'me', 'my', 'but', 'not', 'can', 'do', 'does',
  'did', 'so', 'if', 'when', 'where', 'who', 'what', 'which', 'how', 'all', 'any',
]);

interface WordRow {
  word: string;
  count: number;
  pct: number;
}

export const WordFrequencyTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_TEXT);
  const [excludeStopwords, setExcludeStopwords] = useState<boolean>(true);
  const [minLength, setMinLength] = useState<number>(2);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const rawTokens = (input.toLowerCase().match(/[a-z0-9']+/g) || [])
      .map((w) => w.replace(/^'+|'+$/g, ''))
      .filter((w) => w.length >= minLength);

    const filtered = excludeStopwords
      ? rawTokens.filter((w) => !ENGLISH_STOPWORDS.has(w))
      : rawTokens;

    const counts = new Map<string, number>();
    for (const word of filtered) {
      counts.set(word, (counts.get(word) || 0) + 1);
    }

    const totalWords = filtered.length;
    const rows: WordRow[] = Array.from(counts.entries())
      .map(([word, count]) => ({
        word,
        count,
        pct: totalWords > 0 ? (count / totalWords) * 100 : 0,
      }))
      .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));

    const maxCount = rows.length > 0 ? rows[0].count : 1;

    return {
      totalWords,
      uniqueWords: rows.length,
      rows,
      top20: rows.slice(0, 20),
      maxCount,
    };
  }, [input, excludeStopwords, minLength]);

  const handleCopyTable = async () => {
    if (calc.rows.length === 0) return;
    const lines = [
      'Rank\tWord\tCount\tShare (%)',
      ...calc.rows.map((r, i) => `${i + 1}\t${r.word}\t${r.count}\t${r.pct.toFixed(2)}%`),
    ];
    if (await copyTextToClipboard(lines.join('\n'))) setCopied(true);
  };

  const handleDownloadCsv = () => {
    if (calc.rows.length === 0) return;
    const csvRows: Array<Array<string | number>> = [
      ['Rank', 'Word', 'Count', 'Share (%)'],
      ...calc.rows.map((r, i) => [i + 1, r.word, r.count, Number(r.pct.toFixed(2))]),
    ];
    downloadCsvFile('word-frequency.csv', csvRows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            Word Frequency Counter
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Analyze word density and repetition with an instant frequency table, optional stopword filter, Top 20 bar chart, and CSV export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={excludeStopwords}
              onChange={(e) => {
                setExcludeStopwords(e.target.checked);
                setCopied(false);
              }}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Exclude common stopwords (the, and, is, to, of...)
          </label>
          <div className="inline-flex items-center gap-2">
            <label htmlFor="wf-min" className="text-xs font-semibold text-slate-700">
              Min word length:
            </label>
            <select
              id="wf-min"
              value={minLength}
              onChange={(e) => {
                setMinLength(Number(e.target.value));
                setCopied(false);
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
            >
              <option value={1}>1+ chars</option>
              <option value={2}>2+ chars</option>
              <option value={3}>3+ chars</option>
              <option value={4}>4+ chars</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="wf-in" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Input Text ({calc.totalWords} counted words &middot; {calc.uniqueWords} unique)
          </label>
          <textarea
            id="wf-in"
            rows={6}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setCopied(false);
            }}
            className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            placeholder="Paste an article, essay, or transcript..."
          />
        </div>

        {calc.top20.length > 0 && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Top {calc.top20.length} Words Frequency Chart
            </h3>
            <div className="space-y-2">
              {calc.top20.map((row) => (
                <div key={row.word} className="grid grid-cols-12 items-center gap-2 text-xs">
                  <span className="col-span-3 sm:col-span-2 font-mono font-semibold text-slate-800 truncate">
                    {row.word}
                  </span>
                  <div className="col-span-6 sm:col-span-8">
                    <progress
                      value={row.count}
                      max={calc.maxCount}
                      aria-label={`${row.word} frequency`}
                      className="w-full h-2.5 rounded-full overflow-hidden accent-indigo-600"
                    />
                  </div>
                  <span className="col-span-3 sm:col-span-2 text-right font-mono text-slate-700">
                    {row.count} ({row.pct.toFixed(1)}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs" data-testid="wf-table">
            <thead className="bg-slate-100 text-slate-700 uppercase">
              <tr>
                <th className="px-3 py-2 font-bold">Rank</th>
                <th className="px-3 py-2 font-bold">Word</th>
                <th className="px-3 py-2 font-bold text-right">Count</th>
                <th className="px-3 py-2 font-bold text-right">Density</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {calc.rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-3 py-4 text-center text-slate-500">
                    Paste text above to see word frequency statistics.
                  </td>
                </tr>
              ) : (
                calc.rows.slice(0, 100).map((row, idx) => (
                  <tr key={row.word} className="hover:bg-slate-50">
                    <td className="px-3 py-2 text-slate-500 font-mono">#{idx + 1}</td>
                    <td className="px-3 py-2 font-mono font-semibold text-slate-900">{row.word}</td>
                    <td className="px-3 py-2 text-right font-mono font-bold text-indigo-700">{row.count}</td>
                    <td className="px-3 py-2 text-right font-mono text-slate-600">{row.pct.toFixed(2)}%</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopyTable}
            disabled={calc.rows.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Table' : 'Copy Table'}
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={calc.rows.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Download CSV
          </button>
        </div>
      </div>
    </div>
  );
};
