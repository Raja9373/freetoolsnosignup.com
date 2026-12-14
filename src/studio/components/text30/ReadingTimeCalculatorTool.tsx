import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, Copy, Download, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, extractWords } from './text30Export';

function formatDuration(totalMinutes: number): string {
  if (totalMinutes <= 0) return '0 min';
  const totalSeconds = Math.round(totalMinutes * 60);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins === 0) return `${secs} sec`;
  if (secs === 0) return `${mins} min`;
  return `${mins} min ${secs} sec`;
}

const SAMPLE_400_WORDS = Array.from(
  { length: 40 },
  (_, i) =>
    `Section ${i + 1} explains practical reading speed planning for clear online publishing today.`,
).join(' ');

export const ReadingTimeCalculatorTool: React.FC = () => {
  const [text, setText] = useState<string>(SAMPLE_400_WORDS);
  const [targetMinutes, setTargetMinutes] = useState<number>(5);
  const [copied, setCopied] = useState<boolean>(false);

  const metrics = useMemo(() => {
    const words = extractWords(text);
    const wordCount = words.length;
    const min200 = wordCount / 200;
    const min250 = wordCount / 250;
    const min300 = wordCount / 300;
    const speakingMin = wordCount / 130; // average speech 130 WPM
    const scrollMin = wordCount / 450; // skimming/scrolling ~450 WPM

    const safeTarget = Math.max(1, Number.isFinite(targetMinutes) ? targetMinutes : 5);
    const targetWordsAt200 = safeTarget * 200;
    const progressPct = Math.min(100, Math.round((wordCount / targetWordsAt200) * 100));
    const filledSegments = Math.min(20, Math.round((progressPct / 100) * 20));

    return {
      wordCount,
      charCount: text.length,
      min200,
      min250,
      min300,
      speakingMin,
      scrollMin,
      safeTarget,
      targetWordsAt200,
      progressPct,
      filledSegments,
    };
  }, [text, targetMinutes]);

  useEffect(() => {
    setCopied(false);
  }, [text, targetMinutes]);

  const buildReport = () =>
    [
      'READING TIME CALCULATOR REPORT',
      `Word Count: ${metrics.wordCount} words (${metrics.charCount} characters)`,
      `Reading Time (200 WPM - Careful): ${formatDuration(metrics.min200)}`,
      `Reading Time (250 WPM - Average): ${formatDuration(metrics.min250)}`,
      `Reading Time (300 WPM - Fast): ${formatDuration(metrics.min300)}`,
      `Speaking Time (130 WPM): ${formatDuration(metrics.speakingMin)}`,
      `Scroll / Skim Estimate (450 WPM): ${formatDuration(metrics.scrollMin)}`,
      `Target Goal (${metrics.safeTarget} min @ 200 WPM): ${metrics.progressPct}% (${metrics.wordCount}/${metrics.targetWordsAt200} words)`,
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile('reading-time-report.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Reading &amp; Speaking Time Calculator</h2>
              <p className="text-xs text-slate-500">Exact duration at 200 / 250 / 300 WPM, speech time &amp; scroll estimate</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setText('')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Report'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .txt
            </button>
          </div>
        </div>

        <label htmlFor="rt-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
          Paste your article, script, or speech
        </label>
        <textarea
          id="rt-input"
          rows={7}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste text to compute live reading and speaking time..."
          className="w-full rounded-xl border border-slate-300 p-4 text-sm leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
        />

        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-3">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">200 WPM (Careful Read)</p>
            <p data-testid="rt-200" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {formatDuration(metrics.min200)}
            </p>
            <p className="mt-0.5 text-xs text-slate-300">
              <span data-testid="rt-words">{metrics.wordCount}</span> words total
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">250 WPM (Standard Read)</p>
            <p data-testid="rt-250" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {formatDuration(metrics.min250)}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Typical adult web reader</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">300 WPM (Fast Read)</p>
            <p data-testid="rt-300" className="mt-1 text-2xl font-extrabold text-[#16A34A]">
              {formatDuration(metrics.min300)}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Experienced speed reader</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Speaking Time (130 WPM)</p>
            <p data-testid="rt-speak" className="mt-1 text-xl font-extrabold text-[#7C3AED]">
              {formatDuration(metrics.speakingMin)}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Podcast / presentation pace</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Scroll / Skim Time (450 WPM)</p>
            <p data-testid="rt-scroll" className="mt-1 text-xl font-extrabold text-[#0A1633]">
              {formatDuration(metrics.scrollMin)}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Mobile scanning estimate</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <label htmlFor="rt-target" className="block text-xs text-slate-600">
              Target Reading Goal (mins)
            </label>
            <input
              id="rt-target"
              type="number"
              min={1}
              max={60}
              value={targetMinutes}
              onChange={(e) => setTargetMinutes(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-bold text-[#0A1633]"
            />
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#0A1633]">
            <span>
              Progress Toward {metrics.safeTarget}-Minute Article Goal ({metrics.wordCount} / {metrics.targetWordsAt200} words @ 200 WPM)
            </span>
            <span data-testid="rt-progress-pct" className="text-[#16A34A]">
              {metrics.progressPct}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={metrics.progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="flex gap-1"
          >
            {Array.from({ length: 20 }, (_, idx) => (
              <div
                key={idx}
                className={`h-3 flex-1 rounded-sm ${
                  idx < metrics.filledSegments ? 'bg-[#16A34A]' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
