import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileText } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './edu38Export';

const TARGET_PRESETS = [250, 500, 750, 1000, 1500];

const SAMPLE_ESSAY = `Effective study habits are built through consistent daily practice rather than last-minute cramming before an exam. When students divide complex chapters into focused study blocks, long-term memory retention improves dramatically.

Active recall techniques such as flashcards, self-quizzing, and summarizing notes in your own words force the brain to retrieve concepts instead of passively rereading highlighted lines. Combining active recall with spaced repetition helps close knowledge gaps early and lowers exam anxiety.`;

export const EssayWordTargetTool: React.FC = () => {
  const [essay, setEssay] = useState<string>(SAMPLE_ESSAY);
  const [targetInput, setTargetInput] = useState<string>('500');
  const [copied, setCopied] = useState<boolean>(false);

  const stats = useMemo(() => {
    const trimmed = essay.trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
    const rawTarget = Math.round(parseFloat(targetInput));
    const target = Number.isFinite(rawTarget) && rawTarget > 0 ? rawTarget : 500;
    const remaining = Math.max(0, target - words);
    const overBy = Math.max(0, words - target);
    const progressPct = Math.min(100, (words / target) * 100);
    const sentences = trimmed
      ? trimmed.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean).length
      : 0;
    const paragraphs = trimmed
      ? trimmed.split(/\n\s*\n+/).map((p) => p.trim()).filter(Boolean).length
      : 0;
    const charsWithSpaces = essay.length;
    const charsNoSpaces = essay.replace(/\s/g, '').length;
    const readingMins200 = words / 200;
    const readingSecs200 = Math.round(readingMins200 * 60);
    const avgWordsPerSentence = sentences > 0 ? words / sentences : 0;

    return {
      words,
      target,
      remaining,
      overBy,
      progressPct,
      sentences,
      paragraphs,
      charsWithSpaces,
      charsNoSpaces,
      readingMins200,
      readingSecs200,
      avgWordsPerSentence,
    };
  }, [essay, targetInput]);

  const formatReadingTime = (totalSecs: number) => {
    if (totalSecs === 0) return '0 sec';
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    if (m === 0) return `${s} sec`;
    return `${m} min ${s} sec`;
  };

  const reportText = useMemo(
    () =>
      [
        'Essay Word Target Report',
        '========================',
        `Target Words: ${stats.target}`,
        `Current Words: ${stats.words}`,
        stats.overBy > 0
          ? `Status: Target Reached (+${stats.overBy} words over target)`
          : `Remaining Words: ${stats.remaining}`,
        `Progress: ${stats.progressPct.toFixed(1)}%`,
        `Estimated Reading Time (200 WPM): ${formatReadingTime(stats.readingSecs200)}`,
        `Sentences: ${stats.sentences}`,
        `Paragraphs: ${stats.paragraphs}`,
        `Characters (with spaces): ${stats.charsWithSpaces}`,
        `Characters (no spaces): ${stats.charsNoSpaces}`,
        `Average Words per Sentence: ${stats.avgWordsPerSentence.toFixed(1)}`,
      ].join('\n'),
    [stats],
  );

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(reportText);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    downloadTextFile('essay-word-target-stats.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-600" />
              Essay Word Count & Target Tracker
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Track live word count, remaining words, reading time, sentences, and paragraphs toward your essay target.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {TARGET_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setTargetInput(String(preset));
                  setCopied(false);
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 bg-slate-50 text-slate-700 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700"
              >
                {preset}w
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label htmlFor="essay-target-words" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Target Word Count
            </label>
            <input
              id="essay-target-words"
              type="number"
              min={10}
              max={100000}
              value={targetInput}
              onChange={(e) => {
                setTargetInput(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span>
                {stats.words} / {stats.target} words ({stats.progressPct.toFixed(1)}%)
              </span>
              <span className={stats.remaining === 0 ? 'text-emerald-700' : 'text-indigo-700'}>
                {stats.overBy > 0
                  ? `Target met (+${stats.overBy} extra)`
                  : stats.remaining === 0
                    ? 'Exact target reached!'
                    : `${stats.remaining} words remaining`}
              </span>
            </div>
            <progress
              value={stats.progressPct}
              max={100}
              className="w-full h-3.5 rounded-full overflow-hidden accent-indigo-600"
            />
          </div>
        </div>

        <div>
          <label htmlFor="essay-textarea" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Write or Paste Your Essay
          </label>
          <textarea
            id="essay-textarea"
            rows={8}
            value={essay}
            onChange={(e) => {
              setEssay(e.target.value);
              setCopied(false);
            }}
            placeholder="Start typing or paste your essay here..."
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/80 p-3">
            <p className="text-[11px] font-semibold uppercase text-indigo-700">Words</p>
            <p className="text-xl font-extrabold text-indigo-950 mt-0.5" data-testid="essay-words">
              {stats.words}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold uppercase text-slate-600">Remaining</p>
            <p className="text-xl font-extrabold text-slate-900 mt-0.5">{stats.remaining}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold uppercase text-slate-600">Progress</p>
            <p className="text-xl font-extrabold text-indigo-700 mt-0.5">{stats.progressPct.toFixed(1)}%</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold uppercase text-slate-600">Reading Time</p>
            <p className="text-base font-extrabold text-slate-900 mt-1">
              {formatReadingTime(stats.readingSecs200)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold uppercase text-slate-600">Sentences</p>
            <p className="text-xl font-extrabold text-slate-900 mt-0.5">{stats.sentences}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold uppercase text-slate-600">Paragraphs</p>
            <p className="text-xl font-extrabold text-slate-900 mt-0.5">{stats.paragraphs}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Stats' : 'Copy Stats'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>
      </div>
    </div>
  );
};
