import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTxtFile } from './text22Export';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'are', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'you', 'your', 'our', 'can', 'will',
  'into', 'about', 'than', 'then', 'they', 'their', 'them', 'its', 'his', 'her',
  'she', 'him', 'all', 'any', 'use', 'one', 'two', 'out', 'also', 'more', 'most',
  'when', 'which', 'what', 'where', 'who', 'why', 'how', 'while', 'very', 'much',
  'been', 'being', 'over', 'such', 'only', 'just', 'some', 'each', 'many',
]);

const SAMPLE_ARTICLE =
  'Solar energy adoption has accelerated globally as panel manufacturing costs declined by more than eighty percent over the last decade. Utility companies are pairing solar arrays with grid-scale lithium and sodium battery storage to supply electricity long after sunset. Residential homeowners increasingly install rooftop solar systems to cut monthly electricity bills and gain resilience during power outages. Local grid operators must upgrade transmission infrastructure so clean energy generated in sunny regions can reach densely populated cities reliably. Policy incentives and corporate renewable energy commitments continue to attract billions in private clean-tech investment. Together, lower hardware prices and smarter energy storage are making solar power the fastest-growing source of new electricity worldwide.';

export const TextSummarizerProTool: React.FC = () => {
  const [text, setText] = useState(SAMPLE_ARTICLE);
  const [sentenceLimit, setSentenceLimit] = useState(3);
  const [copied, setCopied] = useState(false);

  const summary = useMemo(() => {
    const normalized = text.replace(/\s+/g, ' ').trim();
    const origWords = normalized ? normalized.split(/\s+/).filter(Boolean).length : 0;

    if (!normalized) {
      return {
        origWords: 0,
        summaryWords: 0,
        reductionPct: 0,
        totalSentences: 0,
        selected: [] as Array<{ index: number; text: string; score: number }>,
        summaryText: '',
      };
    }

    const sentences = (normalized.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [])
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    // Build TF frequency map across all sentences
    const freq = new Map<string, number>();
    let maxFreq = 1;
    for (const s of sentences) {
      const words = s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
      for (const w of words) {
        if (w.length < 3 || STOP_WORDS.has(w)) continue;
        const next = (freq.get(w) || 0) + 1;
        freq.set(w, next);
        if (next > maxFreq) maxFreq = next;
      }
    }

    // Score each sentence by normalized TF + position weighting
    const scored = sentences.map((sentence, idx) => {
      const words = sentence.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
      const meaningful = words.filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
      const tfSum = meaningful.reduce((acc, w) => acc + (freq.get(w) || 0) / maxFreq, 0);
      const avgTf = meaningful.length > 0 ? tfSum / Math.sqrt(meaningful.length) : 0;
      const positionBonus = idx === 0 ? 1.2 : idx === sentences.length - 1 ? 1.08 : 1.0;
      const lengthPenalty = words.length < 5 ? 0.65 : 1.0;
      return {
        index: idx,
        text: sentence,
        score: avgTf * positionBonus * lengthPenalty,
      };
    });

    const targetCount = Math.min(Math.max(1, sentenceLimit), sentences.length);
    const topByScore = [...scored]
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .slice(0, targetCount);

    // Restore original narrative order
    const selected = topByScore.sort((a, b) => a.index - b.index);
    const summaryText = selected.map((s) => s.text).join(' ');
    const summaryWords = summaryText ? summaryText.split(/\s+/).filter(Boolean).length : 0;
    const reductionPct = origWords > 0 ? Math.max(0, ((origWords - summaryWords) / origWords) * 100) : 0;

    return {
      origWords,
      summaryWords,
      reductionPct,
      totalSentences: sentences.length,
      selected,
      summaryText,
    };
  }, [text, sentenceLimit]);

  useEffect(() => {
    setCopied(false);
  }, [text, sentenceLimit]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summary.summaryText);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const content = [
      '=== EXTRACTIVE TEXT SUMMARY ===',
      `Original Words: ${summary.origWords}`,
      `Summary Words: ${summary.summaryWords}`,
      `Compression: ${summary.reductionPct.toFixed(1)}% shorter`,
      `Sentences Selected: ${summary.selected.length} of ${summary.totalSentences}`,
      '',
      summary.summaryText,
    ].join('\n');
    downloadTxtFile('text-summary.txt', content);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Live Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Original Words</p>
          <p data-testid="sum-orig-words" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {summary.origWords}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Summary Words</p>
          <p data-testid="sum-out-words" className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {summary.summaryWords}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Reduction</p>
          <p className="mt-1 text-2xl font-extrabold text-[#16A34A] tabular-nums">
            {summary.reductionPct.toFixed(0)}%
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Sentences Kept</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {summary.selected.length} / {summary.totalSentences}
          </p>
        </div>
      </div>

      {/* Sentence Count Control */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
        <label className="flex items-center gap-3 text-sm font-bold text-[#0A1633]">
          <span>Summary Length (Sentences):</span>
          <input
            type="range"
            min={1}
            max={Math.max(1, Math.min(10, summary.totalSentences || 10))}
            value={sentenceLimit}
            aria-label="Summary Sentence Count Slider"
            onChange={(e) => setSentenceLimit(Number(e.target.value))}
            className="w-36 accent-[#7C3AED] cursor-pointer"
          />
          <input
            type="number"
            min={1}
            max={10}
            aria-label="Summary Sentence Count"
            value={sentenceLimit}
            onChange={(e) => setSentenceLimit(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
            className="w-16 px-2.5 py-1.5 rounded-lg border border-[#0A1633]/20 bg-white text-center text-sm font-extrabold text-[#0A1633] tabular-nums"
          />
        </label>
        <span className="text-xs text-[#0A1633]/65">
          Ranked by word-frequency TF importance and document position
        </span>
      </div>

      {/* Input Area */}
      <label className="block space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-[#0A1633]">Source Article or Document</span>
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
          aria-label="Source Text to Summarize"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste an article, essay, or report to extract the highest-value sentences..."
          className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633] leading-relaxed"
        />
      </label>

      {/* Output Summary */}
      <label className="block space-y-2">
        <span className="text-sm font-bold text-[#0A1633]">Extractive Summary Output</span>
        <textarea
          rows={5}
          readOnly
          aria-label="Extractive Summary Output"
          data-testid="sum-output"
          value={summary.summaryText}
          className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm text-[#0A1633] leading-relaxed"
        />
      </label>

      {/* Selected Sentences Breakdown */}
      {summary.selected.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#0A1633]/75">Top Extracted Sentences (Original Order)</p>
          <ol className="rounded-xl border border-[#0A1633]/12 divide-y divide-[#0A1633]/10 text-xs">
            {summary.selected.map((s) => (
              <li key={s.index} className="p-3 flex items-start justify-between gap-4 bg-white">
                <span className="text-[#0A1633] leading-relaxed">{s.text}</span>
                <span className="shrink-0 font-mono text-[#7C3AED] font-semibold tabular-nums">
                  #{s.index + 1} · {s.score.toFixed(2)}
                </span>
              </li>
            ))}
          </ol>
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
          <span>{copied ? 'Summary Copied' : 'Copy Summary'}</span>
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
