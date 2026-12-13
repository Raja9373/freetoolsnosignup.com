import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, List, AlignLeft, Trash2 } from 'lucide-react';
import { extractiveSummarize } from '../../engines/writingBatch8Engine';

const SAMPLE_ARTICLE =
  'Solar power has become the fastest-growing source of new electricity generation worldwide over the past decade. Manufacturing costs for photovoltaic panels fell by more than 80 percent as factories scaled production across Asia, Europe, and North America. Utility companies now combine large solar farms with grid-scale lithium-iron-phosphate batteries to supply clean energy well after sunset. However, transmission grid bottlenecks remain a major hurdle in many regions where older power lines cannot carry peak afternoon output. Governments and utilities are investing heavily in smart grid software, regional interconnects, and home rooftop storage incentives to address this gap. As a result, energy analysts forecast that renewable capacity will overtake coal as the largest global electricity source within the next few years.';

export const SummarizerTool: React.FC = () => {
  const [sourceText, setSourceText] = useState(SAMPLE_ARTICLE);
  const [ratioPct, setRatioPct] = useState(40);
  const [format, setFormat] = useState<'paragraph' | 'bullets'>('paragraph');
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () => extractiveSummarize(sourceText, ratioPct, format),
    [sourceText, ratioPct, format],
  );

  const handleCopy = async () => {
    if (!result.summaryText) return;
    await navigator.clipboard.writeText(result.summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    if (!result.summaryText) return;
    const content = [
      `Extractive Summary (${result.summarySentences} of ${result.originalSentences} sentences · ${result.reductionPct}% shorter)`,
      '========================================================================',
      '',
      result.summaryText,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'summary.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Controls Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-[#0A1633] mb-1.5">
            Output Style
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setFormat('paragraph')}
              className={`inline-flex items-center justify-center gap-1.5 h-10 rounded-lg text-xs font-bold border cursor-pointer ${
                format === 'paragraph'
                  ? 'bg-[#0A1633] text-white border-[#0A1633]'
                  : 'bg-white text-[#0A1633] border-[#0A1633]/15'
              }`}
            >
              <AlignLeft className="w-3.5 h-3.5" />
              <span>Paragraph</span>
            </button>
            <button
              type="button"
              onClick={() => setFormat('bullets')}
              className={`inline-flex items-center justify-center gap-1.5 h-10 rounded-lg text-xs font-bold border cursor-pointer ${
                format === 'bullets'
                  ? 'bg-[#0A1633] text-white border-[#0A1633]'
                  : 'bg-white text-[#0A1633] border-[#0A1633]/15'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Bullet Points</span>
            </button>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-bold uppercase tracking-wider text-[#0A1633]">Summary Length</span>
            <span className="font-bold text-[#7C3AED] tabular-nums">
              {ratioPct}% ({result.summarySentences} of {result.originalSentences} sentences)
            </span>
          </div>
          <input
            type="range"
            min={20}
            max={70}
            step={5}
            value={ratioPct}
            onChange={(e) => setRatioPct(Number(e.target.value))}
            className="w-full accent-[#7C3AED] mt-2"
          />
          <div className="flex justify-between text-[11px] text-[#0A1633]/55 mt-0.5">
            <span>Short (20%)</span>
            <span>Balanced (40%)</span>
            <span>Detailed (70%)</span>
          </div>
        </div>
      </div>

      {/* Side-by-Side Source & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="summarizer-input" className="font-bold uppercase tracking-wider text-[#0A1633]">
              Original Text
            </label>
            <div className="flex items-center gap-3 text-[#0A1633]/65 tabular-nums">
              <span>{result.originalWords} words · {result.originalSentences} sentences</span>
              <button
                type="button"
                onClick={() => setSourceText('')}
                disabled={!sourceText}
                className="inline-flex items-center gap-1 font-semibold hover:text-rose-700 disabled:opacity-40 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            </div>
          </div>
          <textarea
            id="summarizer-input"
            rows={10}
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="Paste a long article, report, essay, or research abstract to extract its key sentences..."
            className="w-full rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/60 p-4 text-sm leading-relaxed text-[#0A1633] focus:bg-white focus:border-[#7C3AED] focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold uppercase tracking-wider text-[#7C3AED]">
              Key-Sentence Summary (TF-IDF Extractive)
            </span>
            <span data-testid="summary-stats" className="font-bold text-emerald-700 tabular-nums">
              {result.summaryWords} words ({result.reductionPct}% shorter)
            </span>
          </div>
          <div
            data-testid="summary-output"
            className="w-full min-h-[248px] rounded-xl border border-[#7C3AED]/30 bg-[#FAF8F3] p-4 text-sm leading-relaxed text-[#0A1633] whitespace-pre-wrap"
          >
            {result.summaryText || 'Paste a multi-sentence passage on the left to generate a concise summary.'}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopy}
          disabled={!result.summaryText}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white text-xs sm:text-sm font-semibold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#E5C158]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied Summary!' : 'Copy Summary'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!result.summaryText}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#B8911E] disabled:opacity-45 text-[#0A1633] text-xs sm:text-sm font-bold cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download Summary (.txt)</span>
        </button>
      </div>
    </div>
  );
};
