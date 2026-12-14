import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTxtFile } from './text22Export';

const DEFAULT_A = `Browser-based tools protect user privacy by running all processing locally.
Clear writing saves readers time and reduces misunderstandings in remote teams.
Short paragraphs with concrete examples keep technical documentation easy to scan.`;

const DEFAULT_B = `Browser-based tools protect user privacy by running every calculation locally.
Clear writing saves readers time and reduces misunderstandings in remote teams.
Visual diagrams and benchmarks help engineers evaluate system tradeoffs faster.`;

function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^'+|'+$/g, ''))
    .filter(Boolean);
}

function buildShingles(tokens: string[], k = 3): Set<string> {
  const out = new Set<string>();
  if (tokens.length < k) return out;
  for (let i = 0; i <= tokens.length - k; i += 1) {
    out.add(tokens.slice(i, i + k).join(' '));
  }
  return out;
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  let intersection = 0;
  a.forEach((item) => {
    if (b.has(item)) intersection += 1;
  });
  const union = a.size + b.size - intersection;
  return union > 0 ? (intersection / union) * 100 : 0;
}

export const TextSimilarityCheckerTool: React.FC = () => {
  const [textA, setTextA] = useState(DEFAULT_A);
  const [textB, setTextB] = useState(DEFAULT_B);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const tokensA = tokenize(textA);
    const tokensB = tokenize(textB);
    const setA = new Set(tokensA);
    const setB = new Set(tokensB);

    const sharedWords: string[] = [];
    setA.forEach((w) => {
      if (setB.has(w)) sharedWords.push(w);
    });
    sharedWords.sort();

    const wordJaccardPct = jaccard(setA, setB);
    const shinglesA = buildShingles(tokensA, 3);
    const shinglesB = buildShingles(tokensB, 3);
    const hasShingles = shinglesA.size > 0 && shinglesB.size > 0;
    const shingleJaccardPct = hasShingles ? jaccard(shinglesA, shinglesB) : wordJaccardPct;
    const combinedPct = hasShingles
      ? wordJaccardPct * 0.55 + shingleJaccardPct * 0.45
      : wordJaccardPct;

    // Compare each non-empty line of Text A against lines of Text B
    const linesA = textA.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const linesB = textB.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const linesBTokens = linesB.map((line) => ({ line, set: new Set(tokenize(line)) }));

    const lineMatches = linesA.map((line, index) => {
      const lineSet = new Set(tokenize(line));
      let bestScore = 0;
      let bestMatchLine = '';
      for (const candidate of linesBTokens) {
        const score = jaccard(lineSet, candidate.set);
        if (score > bestScore) {
          bestScore = score;
          bestMatchLine = candidate.line;
        }
      }
      return {
        lineNumber: index + 1,
        text: line,
        bestScore,
        bestMatchLine,
        isMatched: bestScore >= 40,
      };
    });

    const matchedLineCount = lineMatches.filter((m) => m.isMatched).length;

    return {
      combinedPct,
      wordJaccardPct,
      shingleJaccardPct,
      overlapCount: sharedWords.length,
      sharedWords,
      sharedSet: new Set(sharedWords),
      lineMatches,
      matchedLineCount,
      wordsA: tokensA.length,
      wordsB: tokensB.length,
    };
  }, [textA, textB]);

  useEffect(() => {
    setCopied(false);
  }, [textA, textB]);

  const buildReport = () =>
    [
      '=== TEXT SIMILARITY COMPARISON REPORT ===',
      `Overall Similarity: ${result.combinedPct.toFixed(1)}%`,
      `Word Overlap (Jaccard): ${result.wordJaccardPct.toFixed(1)}%`,
      `3-Word Phrase Similarity: ${result.shingleJaccardPct.toFixed(1)}%`,
      `Shared Unique Words: ${result.overlapCount}`,
      `Matched Lines (>=40% overlap): ${result.matchedLineCount} / ${result.lineMatches.length}`,
      '',
      'Overlapping Words:',
      result.sharedWords.length > 0 ? result.sharedWords.join(', ') : 'None',
      '',
      'Line-by-Line Match Breakdown:',
      ...result.lineMatches.map(
        (m) => `Line ${m.lineNumber} [${m.bestScore.toFixed(0)}%]: ${m.text}`,
      ),
    ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildReport());
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    downloadTxtFile('text-similarity-report.txt', buildReport());
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Live Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Similarity Score</p>
          <p data-testid="sim-percent" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {result.combinedPct.toFixed(1)}%
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Overlapping Words</p>
          <p data-testid="sim-overlap-words" className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {result.overlapCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">3-Gram Phrase Match</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {result.shingleJaccardPct.toFixed(1)}%
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Matched Lines</p>
          <p className="mt-1 text-2xl font-extrabold text-[#16A34A] tabular-nums">
            {result.matchedLineCount} / {result.lineMatches.length}
          </p>
        </div>
      </div>

      {/* Dual Text Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#0A1633]">
              Text A ({result.wordsA} words)
            </span>
            <button
              type="button"
              onClick={() => setTextA('')}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear A</span>
            </button>
          </div>
          <textarea
            rows={6}
            aria-label="Text A Input"
            value={textA}
            onChange={(e) => setTextA(e.target.value)}
            placeholder="Paste original or reference text here..."
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633] leading-relaxed"
          />
        </label>

        <label className="block space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#0A1633]">
              Text B ({result.wordsB} words)
            </span>
            <button
              type="button"
              onClick={() => setTextB('')}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear B</span>
            </button>
          </div>
          <textarea
            rows={6}
            aria-label="Text B Input"
            value={textB}
            onChange={(e) => setTextB(e.target.value)}
            placeholder="Paste comparison text here..."
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633] leading-relaxed"
          />
        </label>
      </div>

      {/* Highlighted Line-by-Line Match Breakdown */}
      <div className="space-y-2">
        <p className="text-sm font-bold text-[#0A1633]">Matched Lines &amp; Word Overlap Highlight</p>
        <div
          data-testid="sim-matched-lines"
          className="rounded-xl border border-[#0A1633]/12 divide-y divide-[#0A1633]/10 overflow-hidden"
        >
          {result.lineMatches.length > 0 ? (
            result.lineMatches.map((item) => (
              <div
                key={item.lineNumber}
                className={`p-3.5 text-sm leading-relaxed ${item.isMatched ? 'bg-[#FAF8F3]' : 'bg-white'}`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#0A1633]/65 mb-1 tabular-nums">
                  <span className="font-bold text-[#0A1633]">Line {item.lineNumber}</span>
                  <span>
                    {item.isMatched ? 'Matched line' : 'Low overlap'} · {item.bestScore.toFixed(0)}% word overlap
                  </span>
                </div>
                <p className="text-[#0A1633]">
                  {item.text.split(/(\s+)/).map((chunk, idx) => {
                    const clean = chunk.toLowerCase().replace(/[^a-z0-9']/g, '').replace(/^'+|'+$/g, '');
                    if (clean && result.sharedSet.has(clean)) {
                      return (
                        <mark
                          key={idx}
                          className="bg-[#E5C158]/45 text-[#0A1633] rounded px-0.5 font-semibold"
                        >
                          {chunk}
                        </mark>
                      );
                    }
                    return <React.Fragment key={idx}>{chunk}</React.Fragment>;
                  })}
                </p>
              </div>
            ))
          ) : (
            <p className="p-4 text-xs text-[#0A1633]/60">Enter text in both boxes to compare similarity.</p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Report Copied' : 'Copy Comparison Report'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .txt</span>
        </button>
      </div>
    </div>
  );
};
