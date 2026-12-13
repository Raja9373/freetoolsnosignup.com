import React, { useMemo, useState } from 'react';
import { BookOpenCheck, Check, Copy, Download, Trash2 } from 'lucide-react';
import { analyzeReadability } from '../../engines/writingBatch8Engine';

const SAMPLE_READABILITY_TEXT =
  'Good writing respects the reader’s time. Short, active sentences carry ideas clearly without forcing people to reread every line. When complex explanations are written with unnecessary jargon and passive phrasing, comprehension drops quickly across mobile screens. Break dense ideas into clear steps so anyone can follow along effortlessly.';

export const ReadabilityCheckerTool: React.FC = () => {
  const [text, setText] = useState(SAMPLE_READABILITY_TEXT);
  const [copied, setCopied] = useState(false);

  const report = useMemo(() => analyzeReadability(text), [text]);

  const handleCopySummary = async () => {
    const out = [
      `Flesch Reading Ease: ${report.fleschReadingEase} / 100 (${report.readingLevelLabel})`,
      `Flesch-Kincaid Grade Level: Grade ${report.fleschKincaidGrade}`,
      `Gunning Fog Index: ${report.gunningFogIndex}`,
      `Automated Readability Index: ${report.ariScore}`,
      `Words: ${report.words} | Sentences: ${report.sentences} | Syllables: ${report.syllables}`,
      `Avg Words/Sentence: ${report.avgWordsPerSentence} | Passive Sentences: ${report.passiveCount}`,
    ].join('\n');
    await navigator.clipboard.writeText(out);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    const content = [
      'Readability Analysis Report',
      '===========================',
      `Flesch Reading Ease: ${report.fleschReadingEase} / 100 (${report.readingLevelLabel})`,
      `Target Audience: ${report.audienceLabel}`,
      `Flesch-Kincaid Grade Level: Grade ${report.fleschKincaidGrade}`,
      `Gunning Fog Index: ${report.gunningFogIndex}`,
      `ARI Score: ${report.ariScore}`,
      `Words: ${report.words}`,
      `Sentences: ${report.sentences}`,
      `Syllables: ${report.syllables}`,
      `Complex Words (3+ syllables): ${report.complexWords}`,
      `Avg Words per Sentence: ${report.avgWordsPerSentence}`,
      `Hard Sentences (20+ words): ${report.hardSentenceCount}`,
      `Very Hard Sentences (28+ words): ${report.veryHardSentenceCount}`,
      `Passive Voice Sentences: ${report.passiveCount}`,
      '',
      'Analyzed Text:',
      text,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'readability-report.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Primary Scores */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-xl bg-[#0A1633] text-white p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#E5C158]">
            Flesch Reading Ease
          </div>
          <div data-testid="readability-flesch" className="mt-1 text-3xl font-extrabold tabular-nums">
            {report.fleschReadingEase}
            <span className="text-sm font-semibold text-white/65"> / 100</span>
          </div>
          <div className="mt-1 text-xs font-semibold text-[#E5C158]">{report.readingLevelLabel}</div>
        </div>

        <div className="rounded-xl bg-[#7C3AED] text-white p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-purple-100">
            Flesch-Kincaid Grade
          </div>
          <div data-testid="readability-grade" className="mt-1 text-3xl font-extrabold tabular-nums">
            Grade {report.fleschKincaidGrade}
          </div>
          <div className="mt-1 text-xs text-purple-100">{report.audienceLabel}</div>
        </div>

        <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">
            Gunning Fog / ARI
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {report.gunningFogIndex} <span className="text-sm font-semibold text-[#0A1633]/55">/ {report.ariScore}</span>
          </div>
          <div className="mt-1 text-xs text-[#0A1633]/65 tabular-nums">
            Complex words: <strong>{report.complexWords}</strong>
          </div>
        </div>

        <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">
            Clarity Signals
          </div>
          <div className="mt-1 text-xs space-y-1 text-[#0A1633]">
            <div className="flex justify-between tabular-nums">
              <span>Hard sentences (20+ w):</span>
              <strong className="text-amber-700">{report.hardSentenceCount}</strong>
            </div>
            <div className="flex justify-between tabular-nums">
              <span>Very hard (28+ w):</span>
              <strong className="text-rose-700">{report.veryHardSentenceCount}</strong>
            </div>
            <div className="flex justify-between tabular-nums">
              <span>Passive voice:</span>
              <strong className="text-[#7C3AED]">{report.passiveCount}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Textarea */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="readability-input" className="text-xs font-bold uppercase tracking-wider text-[#0A1633]">
            Paste Your Draft to Check Readability
          </label>
          <div className="flex items-center gap-3 text-xs text-[#0A1633]/70 tabular-nums">
            <span>Words: <strong>{report.words}</strong></span>
            <span>Sentences: <strong>{report.sentences}</strong></span>
            <span>Syllables: <strong>{report.syllables}</strong></span>
            <span>Avg: <strong>{report.avgWordsPerSentence} w/sent</strong></span>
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
          id="readability-input"
          rows={7}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your blog post, email, essay, or landing page copy..."
          className="w-full rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/60 p-4 text-sm leading-relaxed text-[#0A1633] focus:bg-white focus:border-[#7C3AED] focus:outline-none"
        />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopySummary}
          disabled={report.words === 0}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white text-xs sm:text-sm font-semibold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#E5C158]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied Score Summary!' : 'Copy Score Summary'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={report.words === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#B8911E] disabled:opacity-45 text-[#0A1633] text-xs sm:text-sm font-bold cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download Report (.txt)</span>
        </button>
      </div>

      {/* Sentence-Level Highlights */}
      {report.sentenceFlags.length > 0 && (
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
              <BookOpenCheck className="w-4 h-4 text-[#C9A227]" />
              <span>Sentence-by-Sentence Clarity Breakdown</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">Clear</span>
              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800">Hard (20+ words)</span>
              <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800">Very Hard (28+ words)</span>
              <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800">Passive Voice</span>
            </div>
          </div>

          <div className="space-y-2">
            {report.sentenceFlags.map((sf, idx) => (
              <div
                key={idx}
                className={`rounded-lg border p-3 text-xs sm:text-sm leading-relaxed ${
                  sf.level === 'very-hard'
                    ? 'bg-rose-50 border-rose-200 text-[#0A1633]'
                    : sf.level === 'hard'
                      ? 'bg-amber-50 border-amber-200 text-[#0A1633]'
                      : sf.hasPassive
                        ? 'bg-purple-50 border-purple-200 text-[#0A1633]'
                        : 'bg-white border-[#0A1633]/10 text-[#0A1633]'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2 mb-1 text-[11px] font-bold">
                  <span className="text-[#0A1633]/60 tabular-nums">
                    Sentence {idx + 1} · {sf.wordCount} words
                  </span>
                  {sf.level === 'very-hard' && (
                    <span className="px-1.5 py-0.5 rounded bg-rose-200/80 text-rose-900">Split Sentence</span>
                  )}
                  {sf.level === 'hard' && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-200/80 text-amber-900">Long Sentence</span>
                  )}
                  {sf.hasPassive && (
                    <span className="px-1.5 py-0.5 rounded bg-purple-200/80 text-purple-900">Passive Voice</span>
                  )}
                </div>
                <p>{sf.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
