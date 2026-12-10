import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, Download, ShieldAlert, Sparkles } from 'lucide-react';

export interface SentenceDetectionItem {
  text: string;
  aiScore: number;
  reasons: string[];
}

export interface AiDetectionReport {
  overallAiScore: number;
  verdictLabel: string;
  wordCount: number;
  sentenceCount: number;
  metrics: {
    label: string;
    score: number;
    detail: string;
  }[];
  matchedAiPhrases: string[];
  sentences: SentenceDetectionItem[];
}

export const AI_PHRASE_WEIGHTS: Record<string, number> = {
  'in today\'s fast-paced world': 26,
  'in today\'s digital age': 24,
  'it is important to note': 22,
  'it is worth noting': 20,
  'delve into': 24,
  'delve': 18,
  'moreover': 14,
  'furthermore': 15,
  'additionally': 12,
  'crucial role': 20,
  'crucial': 13,
  'pivotal': 18,
  'tapestry': 24,
  'testament to': 22,
  'ever-evolving': 20,
  'landscape': 14,
  'realm': 18,
  'unlock the potential': 22,
  'elevate your': 18,
  'seamless integration': 20,
  'leverage': 14,
  'utilize': 14,
  'comprehensive guide': 18,
  'in conclusion': 15,
  'to summarize': 15,
  'underscore the importance': 22,
  'game-changer': 18,
  'foster innovation': 20,
  'not only': 9,
  'but also': 9,
};

export function analyzeTextForAiSignals(rawText: string): AiDetectionReport {
  const clean = rawText.trim();
  const words = clean.split(/\s+/).filter(Boolean).slice(0, 2000);
  const limitedText = words.join(' ');
  const sentencesRaw = limitedText
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const sentenceLengths = sentencesRaw.map((s) => s.split(/\s+/).filter(Boolean).length);
  const avgLen =
    sentenceLengths.reduce((acc, n) => acc + n, 0) / Math.max(1, sentenceLengths.length);
  const variance =
    sentenceLengths.reduce((acc, n) => acc + Math.pow(n - avgLen, 2), 0) /
    Math.max(1, sentenceLengths.length);
  const stdDev = Math.sqrt(variance);

  // 1. Sentence Length Uniformity (lower stdDev => more uniform => higher AI likelihood)
  const uniformityScore =
    sentencesRaw.length < 3
      ? 45
      : Math.max(10, Math.min(95, Math.round(92 - stdDev * 6.5)));

  // 2. Burstiness (variation across adjacent sentence lengths & punctuation energy)
  let adjDiffSum = 0;
  for (let i = 1; i < sentenceLengths.length; i++) {
    adjDiffSum += Math.abs(sentenceLengths[i] - sentenceLengths[i - 1]);
  }
  const avgJump = sentenceLengths.length > 1 ? adjDiffSum / (sentenceLengths.length - 1) : 6;
  const burstinessAiRisk = Math.max(12, Math.min(94, Math.round(88 - avgJump * 5.2)));

  // 3. Perplexity Estimate Proxy (Type-Token Ratio + contractions/informal markers)
  const lowerWords = words.map((w) => w.toLowerCase().replace(/[^a-z0-9'’-]/g, '')).filter(Boolean);
  const uniqueWords = new Set(lowerWords);
  const ttr = uniqueWords.size / Math.max(1, lowerWords.length);
  const contractionMatches = (limitedText.match(/\b\w+'(?:t|s|re|ve|ll|d|m)\b/gi) || []).length;
  const contractionRate = contractionMatches / Math.max(1, sentencesRaw.length);
  const perplexityAiRisk = Math.max(
    14,
    Math.min(
      95,
      Math.round(74 - (ttr - 0.48) * 65 - Math.min(24, contractionRate * 22)),
    ),
  );

  // 4. Repetition Score (3-gram + sentence starter overlap)
  const trigrams = new Map<string, number>();
  for (let i = 0; i <= lowerWords.length - 3; i++) {
    const tri = `${lowerWords[i]} ${lowerWords[i + 1]} ${lowerWords[i + 2]}`;
    trigrams.set(tri, (trigrams.get(tri) || 0) + 1);
  }
  let repeatedTrigrams = 0;
  trigrams.forEach((count) => {
    if (count > 1) repeatedTrigrams += count - 1;
  });
  const starters = sentencesRaw.map((s) => s.split(/\s+/)[0]?.toLowerCase() || '');
  const uniqueStarters = new Set(starters).size;
  const starterRepRatio = 1 - uniqueStarters / Math.max(1, starters.length);
  const repetitionScore = Math.max(
    8,
    Math.min(95, Math.round(repeatedTrigrams * 9 + starterRepRatio * 68)),
  );

  // 5. Common AI Phrases
  const lowerFull = limitedText.toLowerCase();
  const matchedAiPhrases: string[] = [];
  let phraseWeightSum = 0;
  Object.entries(AI_PHRASE_WEIGHTS).forEach(([phrase, weight]) => {
    if (lowerFull.includes(phrase)) {
      matchedAiPhrases.push(phrase);
      phraseWeightSum += weight;
    }
  });
  const phraseDensityScore = Math.max(5, Math.min(98, Math.round(phraseWeightSum * 1.45)));

  // Weighted composite AI score
  const overallAiScore = Math.max(
    4,
    Math.min(
      96,
      Math.round(
        uniformityScore * 0.22 +
          burstinessAiRisk * 0.2 +
          perplexityAiRisk * 0.2 +
          repetitionScore * 0.14 +
          phraseDensityScore * 0.24,
      ),
    ),
  );

  const verdictLabel =
    overallAiScore >= 65
      ? `${overallAiScore}% AI Likely`
      : overallAiScore >= 40
        ? `${overallAiScore}% Mixed / Moderate AI Signals`
        : `${overallAiScore}% AI Likely (Mostly Human-Style)`;

  const sentences: SentenceDetectionItem[] = sentencesRaw.map((s) => {
    const slen = s.split(/\s+/).filter(Boolean).length;
    const sLow = s.toLowerCase();
    const reasons: string[] = [];
    let sScore = Math.round(overallAiScore * 0.55);

    for (const [phrase, weight] of Object.entries(AI_PHRASE_WEIGHTS)) {
      if (sLow.includes(phrase)) {
        sScore += Math.round(weight * 1.15);
        reasons.push(`AI cliché: "${phrase}"`);
      }
    }
    if (slen >= 15 && slen <= 26 && Math.abs(slen - avgLen) <= 3.5) {
      sScore += 16;
      reasons.push('Uniform medium-long rhythm');
    }
    if (/\b\w+'(?:t|s|re|ve|ll|d|m)\b/i.test(s) || slen <= 8 || /[!?—]/.test(s)) {
      sScore -= 20;
      reasons.push('Natural varied cadence / contraction');
    }

    const bounded = Math.max(5, Math.min(96, sScore));
    return { text: s, aiScore: bounded, reasons };
  });

  return {
    overallAiScore,
    verdictLabel,
    wordCount: words.length,
    sentenceCount: sentencesRaw.length,
    metrics: [
      {
        label: 'Sentence Uniformity',
        score: uniformityScore,
        detail: `Std dev ${stdDev.toFixed(1)} words/sentence`,
      },
      {
        label: 'Low Burstiness Risk',
        score: burstinessAiRisk,
        detail: `Avg jump ${avgJump.toFixed(1)} words`,
      },
      {
        label: 'Perplexity Predictability',
        score: perplexityAiRisk,
        detail: `Lexical variety ${(ttr * 100).toFixed(0)}%`,
      },
      {
        label: 'Repetition Index',
        score: repetitionScore,
        detail: `${repeatedTrigrams} repeated 3-grams`,
      },
      {
        label: 'AI Phrase Matches',
        score: phraseDensityScore,
        detail: `${matchedAiPhrases.length} common AI patterns`,
      },
    ],
    matchedAiPhrases,
    sentences,
  };
}

const SAMPLE_AI_TEXT =
  `In today's fast-paced world, it is important to note that artificial intelligence plays a crucial role in modern workflows. Moreover, organizations are eager to delve into automation solutions that foster innovation and elevate productivity. Furthermore, seamless integration of digital tools can unlock the potential of remote teams across a comprehensive range of industries. Ultimately, leveraging structured systems serves as a testament to operational efficiency.`;

export const AiContentDetectorTool: React.FC = () => {
  const [text, setText] = useState(SAMPLE_AI_TEXT);
  const [language, setLanguage] = useState('English');
  const [report, setReport] = useState<AiDetectionReport | null>(() => analyzeTextForAiSignals(SAMPLE_AI_TEXT));
  const [copied, setCopied] = useState(false);

  const liveWordCount = useMemo(
    () => (text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0),
    [text],
  );

  const handleAnalyze = () => {
    if (!text.trim()) return;
    setReport(analyzeTextForAiSignals(text));
  };

  const buildReportTxt = (r: AiDetectionReport) => {
    return [
      `AI CONTENT DETECTOR REPORT (ESTIMATE ONLY)`,
      `Language: ${language}`,
      `Words Analyzed: ${r.wordCount} / 2000`,
      `Overall Score: ${r.verdictLabel}`,
      ``,
      `SIGNAL BREAKDOWN:`,
      ...r.metrics.map((m) => `- ${m.label}: ${m.score}% (${m.detail})`),
      ``,
      `MATCHED AI PHRASES: ${r.matchedAiPhrases.length ? r.matchedAiPhrases.join(', ') : 'None'}`,
      ``,
      `SENTENCE ANALYSIS:`,
      ...r.sentences.map(
        (s, idx) => `${idx + 1}. [${s.aiScore >= 58 ? 'AI-LIKE' : 'HUMAN-LIKE'} ${s.aiScore}%] ${s.text}`,
      ),
      ``,
      `Disclaimer: Statistical linguistic estimate only. No automated AI detector is 100% accurate.`,
    ].join('\n');
  };

  const handleCopy = async () => {
    if (!report) return;
    await navigator.clipboard.writeText(buildReportTxt(report));
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownload = () => {
    if (!report) return;
    const blob = new Blob([buildReportTxt(report)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ai-content-detector-report.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="text-xs sm:text-sm font-semibold text-[#0A1633] flex items-center gap-2">
          <span>Language:</span>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="h-9 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          >
            <option value="English">English</option>
            <option value="Spanish">Spanish</option>
            <option value="French">French</option>
            <option value="German">German</option>
            <option value="Hindi">Hindi</option>
            <option value="Portuguese">Portuguese</option>
            <option value="Other">Other Multilingual</option>
          </select>
        </label>

        <span
          className={`text-xs font-bold tabular-nums px-2.5 py-1 rounded-lg ${
            liveWordCount > 2000
              ? 'bg-red-100 text-red-700'
              : 'bg-[#FAF8F3] text-[#0A1633]/75 border border-[#0A1633]/10'
          }`}
        >
          {liveWordCount} / 2000 words
        </span>
      </div>

      <textarea
        rows={7}
        value={text}
        onChange={(e) => {
          const words = e.target.value.split(/\s+/);
          if (words.length > 2050) {
            setText(words.slice(0, 2000).join(' '));
          } else {
            setText(e.target.value);
          }
        }}
        placeholder="Paste up to 2,000 words of essay, blog post, or email text to scan for AI writing patterns..."
        className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/45 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A227] text-sm text-[#0A1633]"
      />

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleAnalyze}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-semibold text-sm cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#E5C158]" />
          <span>Scan for AI Content</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setText('');
            setReport(null);
          }}
          className="px-4 py-3 rounded-xl border border-[#0A1633]/20 text-xs sm:text-sm font-semibold text-[#0A1633] cursor-pointer"
        >
          Clear
        </button>
      </div>

      {report && (
        <div className="pt-5 border-t border-[#0A1633]/10 space-y-5">
          {/* Disclaimer Banner */}
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-amber-700" />
            <span>
              <strong>Estimate only:</strong> This browser analyzer checks sentence uniformity, perplexity proxy, burstiness, repetition, and AI clichés. Automated detectors cannot guarantee 100% accuracy.
            </span>
          </div>

          {/* Score Header + Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-5">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#0A1633]/60">
                Overall Probability Estimate
              </div>
              <div
                className={`mt-1 font-display font-extrabold text-2xl sm:text-3xl tabular-nums ${
                  report.overallAiScore >= 65
                    ? 'text-red-700'
                    : report.overallAiScore >= 40
                      ? 'text-amber-700'
                      : 'text-emerald-700'
                }`}
              >
                {report.verdictLabel}
              </div>
              <p className="mt-1 text-xs text-[#0A1633]/70">
                {report.wordCount} words · {report.sentenceCount} sentences ({language})
              </p>
            </div>

            <div className="md:col-span-2 space-y-2.5">
              {report.metrics.map((m) => (
                <div key={m.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0A1633]">{m.label}</span>
                    <span className="text-[#0A1633]/70 tabular-nums">
                      {m.score}% · {m.detail}
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#0A1633]/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        m.score >= 65
                          ? 'bg-red-500'
                          : m.score >= 40
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                      }`}
                      style={{ width: `${m.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {report.matchedAiPhrases.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-red-700">
                <ShieldAlert className="w-3.5 h-3.5" /> Flagged AI Phrases:
              </span>
              {report.matchedAiPhrases.map((p) => (
                <span
                  key={p}
                  className="px-2.5 py-1 rounded-md bg-red-50 border border-red-200 text-red-800 font-medium"
                >
                  {p}
                </span>
              ))}
            </div>
          )}

          {/* Sentence-wise Color Highlight */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-bold text-sm text-[#0A1633]">
                Sentence-by-Sentence Highlight
              </h3>
              <div className="flex items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-red-200 border border-red-400" /> AI-like
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-emerald-200 border border-emerald-400" /> Human-like
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-[#0A1633]/12 bg-white space-y-2 text-sm leading-relaxed">
              {report.sentences.map((s, idx) => {
                const isAi = s.aiScore >= 58;
                return (
                  <p
                    key={idx}
                    title={s.reasons.join(' · ') || `${s.aiScore}% AI likelihood`}
                    className={`px-3 py-2 rounded-lg border-l-4 ${
                      isAi
                        ? 'bg-red-50/90 border-red-500 text-[#0A1633]'
                        : 'bg-emerald-50/90 border-emerald-500 text-[#0A1633]'
                    }`}
                  >
                    <span>{s.text}</span>{' '}
                    <span
                      className={`inline-block ml-1 text-[11px] font-bold tabular-nums ${
                        isAi ? 'text-red-700' : 'text-emerald-700'
                      }`}
                    >
                      ({s.aiScore}%)
                    </span>
                  </p>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 text-xs sm:text-sm font-semibold text-[#0A1633] cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied Report' : 'Copy Result'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Report (.txt)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
