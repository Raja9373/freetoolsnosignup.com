import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileText, Trash2 } from 'lucide-react';
import { analyzeWordStats } from '../../engines/writingBatch8Engine';

const SAMPLE_TEXT =
  'Clear writing helps readers grasp complex ideas quickly without friction. When you edit articles, essays, or landing pages, tracking exact word count, character length, sentence rhythm, and estimated reading time keeps your message sharp.\n\nPaste your own draft above to inspect live statistics and top keyword frequency instantly inside your browser.';

export const WordCounterTool: React.FC = () => {
  const [text, setText] = useState(SAMPLE_TEXT);
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => analyzeWordStats(text), [text]);

  const handleCopyText = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownloadReport = () => {
    const lines = [
      'Word Counter Report',
      '===================',
      `Words: ${stats.words}`,
      `Characters (with spaces): ${stats.characters}`,
      `Characters (without spaces): ${stats.charactersNoSpaces}`,
      `Sentences: ${stats.sentences}`,
      `Paragraphs: ${stats.paragraphs}`,
      `Average Word Length: ${stats.avgWordLength} chars`,
      `Reading Time (200 WPM): ${stats.readingTimeLabel}`,
      `Speaking Time (130 WPM): ${stats.speakingTimeLabel}`,
      '',
      'Top Keywords:',
      ...stats.topKeywords.map((k) => `- ${k.term}: ${k.count} (${k.density}%)`),
      '',
      'Original Text:',
      text,
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'word-count-report.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Live Primary Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#E5C158]">Words</div>
          <div data-testid="wc-words" className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums">
            {stats.words.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">Characters</div>
          <div data-testid="wc-chars" className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {stats.characters.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">No Spaces</div>
          <div data-testid="wc-chars-nospace" className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {stats.charactersNoSpaces.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">Sentences</div>
          <div data-testid="wc-sentences" className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {stats.sentences.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">Paragraphs</div>
          <div data-testid="wc-paragraphs" className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {stats.paragraphs.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl bg-[#7C3AED]/10 border border-[#7C3AED]/25 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#6D28D9]">Reading Time</div>
          <div data-testid="wc-reading-time" className="mt-1 text-lg sm:text-xl font-extrabold text-[#0A1633] tabular-nums">
            {stats.readingTimeLabel}
          </div>
        </div>
      </div>

      {/* Text Editor Area */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="word-counter-input" className="text-xs font-bold uppercase tracking-wider text-[#0A1633]">
            Paste or Type Your Text
          </label>
          <span className="text-xs text-[#0A1633]/65 tabular-nums">
            Speaking Time: <strong className="text-[#0A1633]">{stats.speakingTimeLabel}</strong> · Avg Word:{' '}
            <strong className="text-[#0A1633]">{stats.avgWordLength} chars</strong>
          </span>
        </div>
        <textarea
          id="word-counter-input"
          rows={9}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Start typing or paste your essay, blog post, or script here..."
          className="w-full rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/60 p-4 text-sm leading-relaxed text-[#0A1633] focus:bg-white focus:border-[#7C3AED] focus:outline-none"
        />
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopyText}
          disabled={!text}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white text-xs sm:text-sm font-semibold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#E5C158]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied Text!' : 'Copy Text'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadReport}
          disabled={!text}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#B8911E] disabled:opacity-45 text-[#0A1633] text-xs sm:text-sm font-bold cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download Report (.txt)</span>
        </button>
        <button
          type="button"
          onClick={() => setText('')}
          disabled={!text}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 text-xs sm:text-sm font-semibold text-[#0A1633] hover:text-rose-700 hover:border-rose-300 disabled:opacity-40 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          <span>Clear</span>
        </button>
      </div>

      {/* Top Keyword Frequency Panel */}
      {stats.topKeywords.length > 0 && (
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
            <FileText className="w-4 h-4 text-[#C9A227]" />
            <span>Top Keyword Frequency (Excluding Common Stop Words)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {stats.topKeywords.map((kw) => (
              <div
                key={kw.term}
                className="flex items-center justify-between rounded-lg bg-white border border-[#0A1633]/10 px-3 py-2 text-xs"
              >
                <span className="font-semibold text-[#0A1633] truncate">{kw.term}</span>
                <span className="font-bold text-[#7C3AED] tabular-nums shrink-0 ml-2">
                  {kw.count} ({kw.density}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
