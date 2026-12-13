import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, Download, Search, Trash2 } from 'lucide-react';
import { analyzeKeywordDensity } from '../../engines/writingBatch8Engine';

const SAMPLE_SEO_TEXT =
  'Search engine optimization helps businesses attract organic traffic without paying for every click. Good search engine optimization balances helpful content, fast page speed, and clean heading hierarchy. When you track keyword density carefully, search engine optimization stays natural for readers while clearly signaling page relevance to search engines.';

export const KeywordDensityCheckerTool: React.FC = () => {
  const [text, setText] = useState(SAMPLE_SEO_TEXT);
  const [targetKeyword, setTargetKeyword] = useState('search engine optimization');
  const [activeTab, setActiveTab] = useState<'1word' | '2word' | '3word'>('1word');
  const [copied, setCopied] = useState(false);

  const analysis = useMemo(
    () => analyzeKeywordDensity(text, targetKeyword),
    [text, targetKeyword],
  );

  const activeRows =
    activeTab === '1word'
      ? analysis.oneWord
      : activeTab === '2word'
        ? analysis.twoWord
        : analysis.threeWord;

  const statusStyle =
    analysis.targetStatus === 'Optimal'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
      : analysis.targetStatus === 'Stuffing'
        ? 'bg-rose-100 text-rose-800 border-rose-200'
        : analysis.targetStatus === 'High'
          ? 'bg-amber-100 text-amber-800 border-amber-200'
          : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/15';

  const handleCopyCsv = async () => {
    const csv = [
      'Phrase,Count,Density (%)',
      ...activeRows.map((r) => `"${r.phrase}",${r.count},${r.density}`),
    ].join('\n');
    await navigator.clipboard.writeText(csv);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownloadReport = () => {
    const lines = [
      'Keyword Density Report',
      '======================',
      `Total Words: ${analysis.totalWords}`,
      `Unique Words: ${analysis.uniqueWords}`,
      `Target Keyword: ${analysis.targetKeyword || '(none)'}`,
      `Target Count: ${analysis.targetCount}`,
      `Target Density: ${analysis.targetDensity}% (${analysis.targetStatus})`,
      '',
      'Top 1-Word Phrases:',
      ...analysis.oneWord.map((r) => `- ${r.phrase}: ${r.count} (${r.density}%)`),
      '',
      'Top 2-Word Phrases:',
      ...analysis.twoWord.map((r) => `- ${r.phrase}: ${r.count} (${r.density}%)`),
      '',
      'Top 3-Word Phrases:',
      ...analysis.threeWord.map((r) => `- ${r.phrase}: ${r.count} (${r.density}%)`),
    ].join('\n');
    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'keyword-density-report.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Target Keyword Input */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <label className="block text-xs lg:col-span-2">
          <span className="font-semibold text-[#0A1633]">Target Keyword or Phrase</span>
          <div className="relative mt-1">
            <Search className="w-4 h-4 text-[#0A1633]/45 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={targetKeyword}
              onChange={(e) => setTargetKeyword(e.target.value)}
              placeholder="e.g. search engine optimization, pdf compressor..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm text-[#0A1633]"
            />
          </div>
        </label>

        <div className={`rounded-xl border px-4 py-2.5 flex flex-col justify-center ${statusStyle}`}>
          <div className="text-[11px] font-bold uppercase tracking-wider opacity-75">
            Target Keyword Density
          </div>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span data-testid="kd-density" className="text-xl font-extrabold tabular-nums">
              {analysis.targetDensity}%
            </span>
            <span data-testid="kd-count" className="text-xs font-bold tabular-nums">
              ({analysis.targetCount} {analysis.targetCount === 1 ? 'match' : 'matches'})
            </span>
          </div>
          <div className="text-[11px] font-semibold mt-0.5 flex items-center gap-1">
            {analysis.targetStatus === 'Stuffing' && <AlertTriangle className="w-3.5 h-3.5" />}
            <span>
              {analysis.targetStatus === 'Optimal'
                ? 'Optimal SEO Range (0.5% – 2.5%)'
                : analysis.targetStatus === 'Stuffing'
                  ? 'Warning: Possible Keyword Stuffing (>3.5%)'
                  : analysis.targetStatus === 'High'
                    ? 'Slightly High (2.5% – 3.5%)'
                    : analysis.targetStatus === 'Underused'
                      ? 'Low / Not Found (<0.5%)'
                      : 'Enter a target keyword above'}
            </span>
          </div>
        </div>
      </div>

      {/* Content Textarea */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="kd-text-input" className="text-xs font-bold uppercase tracking-wider text-[#0A1633]">
            Paste Page Copy or Article
          </label>
          <div className="flex items-center gap-3 text-xs text-[#0A1633]/70 tabular-nums">
            <span>
              Total Words: <strong className="text-[#0A1633]">{analysis.totalWords}</strong>
            </span>
            <span>
              Unique Words: <strong className="text-[#0A1633]">{analysis.uniqueWords}</strong>
            </span>
            <button
              type="button"
              onClick={() => setText('')}
              disabled={!text}
              className="inline-flex items-center gap-1 font-semibold hover:text-rose-700 disabled:opacity-40 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          </div>
        </div>
        <textarea
          id="kd-text-input"
          rows={7}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your blog post, landing page copy, or product description..."
          className="w-full rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/60 p-4 text-sm leading-relaxed text-[#0A1633] focus:bg-white focus:border-[#7C3AED] focus:outline-none"
        />
      </div>

      {/* N-Gram Phrase Frequency Table */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: '1word', label: '1-Word Keywords' },
                { id: '2word', label: '2-Word Phrases' },
                { id: '3word', label: '3-Word Phrases' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#0A1633] text-white border-[#0A1633]'
                    : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCsv}
              disabled={activeRows.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white text-xs font-semibold cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#E5C158]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied CSV!' : 'Copy Table CSV'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadReport}
              disabled={analysis.totalWords === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C9A227] hover:bg-[#B8911E] disabled:opacity-45 text-[#0A1633] text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Report</span>
            </button>
          </div>
        </div>

        {activeRows.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#FAF8F3] text-[#0A1633]/70 uppercase text-[11px] font-bold">
                <tr>
                  <th className="px-4 py-2.5">Keyword / Phrase</th>
                  <th className="px-4 py-2.5 text-right">Count</th>
                  <th className="px-4 py-2.5 text-right">Density %</th>
                  <th className="px-4 py-2.5 w-36">Distribution</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0A1633]/10">
                {activeRows.map((row) => (
                  <tr key={row.phrase} className="hover:bg-[#FAF8F3]/60">
                    <td className="px-4 py-2.5 font-semibold text-[#0A1633]">{row.phrase}</td>
                    <td className="px-4 py-2.5 text-right font-bold text-[#0A1633] tabular-nums">{row.count}</td>
                    <td className="px-4 py-2.5 text-right font-bold text-[#7C3AED] tabular-nums">{row.density}%</td>
                    <td className="px-4 py-2.5">
                      <div className="h-2 w-full rounded-full bg-[#0A1633]/10 overflow-hidden">
                        <div
                          className="h-full bg-[#C9A227]"
                          style={{ width: `${Math.min(100, Math.round(row.density * 12))}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#0A1633]/20 p-6 text-center text-xs text-[#0A1633]/65">
            Paste at least a few sentences to analyze phrase frequency.
          </div>
        )}
      </div>
    </div>
  );
};
