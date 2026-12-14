import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTxtFile } from './text22Export';

const FORMULAIC_PHRASES = [
  'in conclusion',
  'furthermore',
  'moreover',
  'it is important to note',
  'in today\'s digital',
  'delve into',
  'additionally',
  'as a result',
  'on the other hand',
  'plays a crucial role',
];

const SAMPLE_PROSE =
  'In today\'s digital landscape, clear communication plays a crucial role in organizational success. Furthermore, teams must evaluate workflow efficiency across distributed environments carefully. Additionally, structured documentation supports consistent onboarding for incoming specialists. Moreover, regular performance reviews provide actionable feedback for continuous improvement. In conclusion, thoughtful planning ensures sustainable outcomes across every department.';

export const AiDetectorBasicTool: React.FC = () => {
  const [text, setText] = useState(SAMPLE_PROSE);
  const [copied, setCopied] = useState(false);

  const metrics = useMemo(() => {
    const trimmed = text.trim();
    if (!trimmed) {
      return {
        score: 0,
        burstiness: 0,
        avgSentenceLen: 0,
        repeatedPhraseRatio: 0,
        lexicalDiversity: 0,
        formulaicHits: 0,
        sentenceCount: 0,
        wordCount: 0,
        label: 'Enter text to analyze',
        reasons: [] as string[],
      };
    }

    const sentences = trimmed
      .split(/[.!?]+(?:\s|$)|\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const sentenceLengths = sentences.map((s) => s.split(/\s+/).filter(Boolean).length);
    const words = trimmed
      .toLowerCase()
      .replace(/[^a-z0-9'\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

    const wordCount = words.length;
    const sentenceCount = sentences.length;
    const avgSentenceLen = sentenceCount > 0 ? wordCount / sentenceCount : 0;

    // Burstiness = coefficient of variation (stdDev / mean) of sentence lengths
    const variance =
      sentenceCount > 0
        ? sentenceLengths.reduce((acc, len) => acc + Math.pow(len - avgSentenceLen, 2), 0) /
          sentenceCount
        : 0;
    const stdDev = Math.sqrt(variance);
    const burstiness = avgSentenceLen > 0 ? stdDev / avgSentenceLen : 0;

    // Repeated 3-gram phrase ratio
    const trigramCounts = new Map<string, number>();
    let totalTrigrams = 0;
    for (let i = 0; i <= words.length - 3; i += 1) {
      const gram = `${words[i]} ${words[i + 1]} ${words[i + 2]}`;
      trigramCounts.set(gram, (trigramCounts.get(gram) || 0) + 1);
      totalTrigrams += 1;
    }
    let repeatedTrigrams = 0;
    trigramCounts.forEach((count) => {
      if (count > 1) repeatedTrigrams += count - 1;
    });
    const repeatedPhraseRatio = totalTrigrams > 0 ? (repeatedTrigrams / totalTrigrams) * 100 : 0;

    // Lexical diversity (unique / total)
    const uniqueCount = new Set(words).size;
    const lexicalDiversity = wordCount > 0 ? (uniqueCount / wordCount) * 100 : 0;

    // Formulaic transition phrase hits
    const lowerText = trimmed.toLowerCase();
    const formulaicHits = FORMULAIC_PHRASES.reduce(
      (acc, phrase) => acc + (lowerText.includes(phrase) ? 1 : 0),
      0,
    );

    // Heuristic uniformity score (0–100): higher = more uniform / templated statistical patterns
    const burstinessPoints = Math.max(0, Math.min(40, (0.55 - burstiness) * 80));
    const lengthUniformPoints = avgSentenceLen >= 11 && avgSentenceLen <= 24 ? 18 : 8;
    const repeatPoints = Math.min(18, repeatedPhraseRatio * 1.8);
    const formulaicPoints = Math.min(24, formulaicHits * 6);
    const score = Math.max(0, Math.min(100, Math.round(burstinessPoints + lengthUniformPoints + repeatPoints + formulaicPoints)));

    const label =
      score >= 65
        ? 'High Pattern Uniformity'
        : score >= 38
          ? 'Mixed Statistical Signals'
          : 'High Human-Like Variation';

    const reasons: string[] = [];
    if (burstiness < 0.25) {
      reasons.push(`Low burstiness (${burstiness.toFixed(2)}): sentences share very similar lengths.`);
    } else {
      reasons.push(`Healthy burstiness (${burstiness.toFixed(2)}): sentence lengths vary naturally.`);
    }
    reasons.push(`Average sentence length is ${avgSentenceLen.toFixed(1)} words across ${sentenceCount} sentence(s).`);
    if (formulaicHits > 0) {
      reasons.push(`Detected ${formulaicHits} stock transition phrase(s) commonly over-represented in templated drafts.`);
    } else {
      reasons.push('No stock transition templates detected.');
    }
    reasons.push(`Lexical diversity is ${lexicalDiversity.toFixed(1)}% with ${repeatedPhraseRatio.toFixed(1)}% repeated 3-word phrases.`);

    return {
      score,
      burstiness,
      avgSentenceLen,
      repeatedPhraseRatio,
      lexicalDiversity,
      formulaicHits,
      sentenceCount,
      wordCount,
      label,
      reasons,
    };
  }, [text]);

  useEffect(() => {
    setCopied(false);
  }, [text]);

  const buildReport = () =>
    [
      '=== HEURISTIC WRITING PATTERN ANALYSIS REPORT ===',
      'Disclaimer: Statistical heuristic estimate only — not a definitive AI authorship detector.',
      '',
      `Pattern Uniformity Score: ${metrics.score} / 100 (${metrics.label})`,
      `Burstiness (StdDev/Mean): ${metrics.burstiness.toFixed(2)}`,
      `Average Sentence Length: ${metrics.avgSentenceLen.toFixed(1)} words`,
      `Repeated 3-Gram Phrases: ${metrics.repeatedPhraseRatio.toFixed(1)}%`,
      `Lexical Diversity: ${metrics.lexicalDiversity.toFixed(1)}%`,
      `Formulaic Transitions Found: ${metrics.formulaicHits}`,
      '',
      'Metric Explanation:',
      ...metrics.reasons.map((r) => `- ${r}`),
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
    downloadTxtFile('ai-pattern-heuristic-report.txt', buildReport());
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Transparent Disclaimer */}
      <div className="rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] px-4 py-3 text-xs text-[#0A1633]/80 leading-relaxed">
        <strong className="text-[#0A1633]">Transparent Heuristic Note:</strong> This tool measures real statistical text patterns locally (sentence burstiness, average length, repeated phrases, and stock transitions). No browser heuristic can prove AI authorship with certainty.
      </div>

      {/* Score Bar & Primary Metric */}
      <div className="rounded-xl bg-[#0A1633] text-white p-5 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-xs text-white/75 font-semibold">Pattern Uniformity Heuristic Score</p>
            <p className="text-sm font-bold text-[#E5C158] mt-0.5">{metrics.label}</p>
          </div>
          <p data-testid="ai-score" className="text-3xl font-extrabold text-[#E5C158] tabular-nums">
            {metrics.score}/100
          </p>
        </div>
        <svg
          role="img"
          aria-label={`Uniformity score ${metrics.score} out of 100`}
          viewBox="0 0 100 4"
          preserveAspectRatio="none"
          className="w-full h-3 rounded-full overflow-hidden"
        >
          <rect x="0" y="0" width="100" height="4" rx="2" fill="rgba(255,255,255,0.16)" />
          <rect
            x="0"
            y="0"
            width={Math.max(0, Math.min(100, metrics.score))}
            height="4"
            rx="2"
            fill={metrics.score >= 65 ? '#E5C158' : metrics.score >= 38 ? '#7C3AED' : '#16A34A'}
          />
        </svg>
        <div className="flex justify-between text-[11px] text-white/65">
          <span>0 · High Variation</span>
          <span>50 · Mixed Patterns</span>
          <span>100 · Highly Uniform</span>
        </div>
      </div>

      {/* Sub-Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Burstiness (CV)</p>
          <p data-testid="ai-burstiness" className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {metrics.burstiness.toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Avg Sentence Len</p>
          <p data-testid="ai-avg-len" className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {metrics.avgSentenceLen.toFixed(1)}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Repeated 3-Grams</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {metrics.repeatedPhraseRatio.toFixed(1)}%
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Lexical Diversity</p>
          <p className="mt-1 text-2xl font-extrabold text-[#16A34A] tabular-nums">
            {metrics.lexicalDiversity.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Input Area */}
      <label className="block space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-[#0A1633]">Paste Text to Analyze ({metrics.wordCount} words)</span>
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
          rows={6}
          aria-label="Text for Pattern Analysis"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste at least 3–5 sentences for meaningful burstiness and phrase repetition analysis..."
          className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633] leading-relaxed"
        />
      </label>

      {/* Explanation List */}
      {metrics.reasons.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-bold text-[#0A1633]">Statistical Breakdown &amp; Explanation</p>
          <ul className="rounded-xl border border-[#0A1633]/12 divide-y divide-[#0A1633]/10 text-xs text-[#0A1633]/85">
            {metrics.reasons.map((reason, idx) => (
              <li key={idx} className="px-4 py-2.5 bg-white">
                {reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Report Copied' : 'Copy Report'}</span>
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
