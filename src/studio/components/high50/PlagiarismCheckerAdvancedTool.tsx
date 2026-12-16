import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileSearch, ShieldCheck } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high50Export';

const SAMPLE_PRIMARY = `Cloud computing allows small businesses to scale infrastructure on demand without upfront hardware cost. Teams can collaborate on shared documents from anywhere in the world. Automated backups protect important customer files against accidental loss.`;

const SAMPLE_SOURCE = `Modern software teams rely on distributed storage every day. Cloud computing allows small businesses to scale infrastructure on demand without upfront hardware cost. Regular security reviews keep user accounts safe from common threats. Automated backups protect important customer files against accidental loss.`;

function tokenizeWords(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9']+/g) || []).filter(Boolean);
}

function buildNgrams(words: string[], n: number): Set<string> {
  const grams = new Set<string>();
  if (words.length < n) {
    if (words.length > 0) grams.add(words.join(' '));
    return grams;
  }
  for (let i = 0; i <= words.length - n; i++) {
    grams.add(words.slice(i, i + n).join(' '));
  }
  return grams;
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export const PlagiarismCheckerAdvancedTool: React.FC = () => {
  const [primaryText, setPrimaryText] = useState<string>(SAMPLE_PRIMARY);
  const [sourceText, setSourceText] = useState<string>(SAMPLE_SOURCE);
  const [ngramSize, setNgramSize] = useState<number>(3);
  const [copied, setCopied] = useState<boolean>(false);

  const analysis = useMemo(() => {
    const primarySentences = splitSentences(primaryText);
    const sourceSentences = splitSentences(sourceText);

    const pWords = tokenizeWords(primaryText);
    const sWords = tokenizeWords(sourceText);
    const pGrams = buildNgrams(pWords, ngramSize);
    const sGrams = buildNgrams(sWords, ngramSize);

    let matchedGrams = 0;
    for (const g of pGrams) {
      if (sGrams.has(g)) matchedGrams++;
    }

    const overlapPct = pGrams.size > 0 ? Math.round((matchedGrams / pGrams.size) * 1000) / 10 : 0;
    const uniquePct = Math.max(0, Math.round((100 - overlapPct) * 10) / 10);

    const sentenceResults = primarySentences.map((sentence) => {
      const words = tokenizeWords(sentence);
      const grams = buildNgrams(words, ngramSize);
      let hits = 0;
      for (const g of grams) {
        if (sGrams.has(g)) hits++;
      }
      const ratio = grams.size > 0 ? hits / grams.size : 0;
      const exactMatch = sourceSentences.some(
        (ss) => ss.toLowerCase().replace(/\s+/g, ' ') === sentence.toLowerCase().replace(/\s+/g, ' '),
      );
      return {
        sentence,
        matchPct: Math.round(ratio * 100),
        isMatched: exactMatch || ratio >= 0.45,
      };
    });

    const matchedSentenceCount = sentenceResults.filter((s) => s.isMatched).length;

    return {
      totalNgrams: pGrams.size,
      matchedGrams,
      overlapPct,
      uniquePct,
      sentenceResults,
      matchedSentenceCount,
    };
  }, [primaryText, sourceText, ngramSize]);

  const buildReport = () =>
    [
      'Plagiarism & Text Similarity Report (Internal Comparison Only — Not Web Check)',
      `N-gram Window: ${ngramSize}-word phrases`,
      `Similarity / Overlap: ${analysis.overlapPct}% (${analysis.matchedGrams}/${analysis.totalNgrams} n-grams)`,
      `Unique Content: ${analysis.uniquePct}%`,
      `Matched Sentences: ${analysis.matchedSentenceCount}/${analysis.sentenceResults.length}`,
      '',
      'Sentence-by-Sentence Breakdown:',
      ...analysis.sentenceResults.map(
        (s, i) =>
          `${i + 1}. [${s.isMatched ? `MATCHED ${s.matchPct}%` : `UNIQUE (${s.matchPct}% overlap)`}] ${s.sentence}`,
      ),
    ].join('\n');

  const handleCopy = async () => {
    if (await copyTextToClipboard(buildReport())) setCopied(true);
  };

  const handleDownload = () => {
    downloadTextFile('internal-similarity-report.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileSearch className="w-5 h-5 text-indigo-600" />
            Plagiarism & Similarity Checker (Side-by-Side N-Gram Comparison)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare your draft against a reference or source text using real N-gram phrase overlap, unique percentage scoring, and sentence-level highlighting.
          </p>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
          <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            <strong>Internal comparison, not web check:</strong> This tool compares the two texts you provide directly inside your browser and does not search the public internet.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-slate-700">N-gram Match Sensitivity:</span>
          {[2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => {
                setNgramSize(n);
                setCopied(false);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold border transition-colors ${
                ngramSize === n
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {n}-Word Phrases
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label htmlFor="pca-primary" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Your Draft Text
            </label>
            <textarea
              id="pca-primary"
              rows={7}
              value={primaryText}
              onChange={(e) => {
                setPrimaryText(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              placeholder="Paste the text you want to inspect..."
            />
          </div>
          <div>
            <label htmlFor="pca-source" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Comparison Source Text
            </label>
            <textarea
              id="pca-source"
              rows={7}
              value={sourceText}
              onChange={(e) => {
                setSourceText(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              placeholder="Paste comparison source text here..."
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4">
            <p className="text-[11px] font-semibold uppercase text-rose-700">N-Gram Overlap</p>
            <p className="mt-1 text-2xl font-black font-mono text-rose-900" data-testid="pca-overlap">
              {analysis.overlapPct}%
            </p>
            <p className="text-[11px] text-rose-700">
              {analysis.matchedGrams} / {analysis.totalNgrams} {ngramSize}-grams matched
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <p className="text-[11px] font-semibold uppercase text-emerald-700">Unique Content</p>
            <p className="mt-1 text-2xl font-black font-mono text-emerald-900" data-testid="pca-unique">
              {analysis.uniquePct}%
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Matched Sentences</p>
            <p className="mt-1 text-2xl font-black font-mono text-slate-900">
              {analysis.matchedSentenceCount} / {analysis.sentenceResults.length}
            </p>
          </div>
        </div>

        <div className="space-y-2" data-testid="pca-sentences">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Highlighted Sentence Comparison
          </h3>
          {analysis.sentenceResults.length === 0 ? (
            <p className="text-xs text-slate-500">Enter text above to run similarity comparison.</p>
          ) : (
            analysis.sentenceResults.map((item, idx) => (
              <div
                key={idx}
                className={`rounded-xl border px-3.5 py-2.5 text-sm ${
                  item.isMatched
                    ? 'border-rose-300 bg-rose-50 text-rose-950'
                    : 'border-emerald-200 bg-emerald-50/40 text-slate-800'
                }`}
              >
                <span
                  className={`mr-2 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                    item.isMatched ? 'bg-rose-200 text-rose-900' : 'bg-emerald-200 text-emerald-900'
                  }`}
                >
                  {item.isMatched ? `Matched (${item.matchPct}%)` : 'Unique'}
                </span>
                {item.sentence}
              </div>
            ))
          )}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Report' : 'Copy Report'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>
      </div>
    </div>
  );
};
