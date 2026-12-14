import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTxtFile } from './text22Export';

const IRREGULAR_PARTICIPLES = new Set([
  'written', 'built', 'made', 'done', 'seen', 'known', 'taken', 'given',
  'found', 'shown', 'driven', 'spoken', 'chosen', 'broken', 'sent', 'kept',
  'held', 'told', 'sold', 'paid', 'led', 'set', 'run', 'put', 'cut', 'read',
  'drawn', 'grown', 'thrown', 'won', 'lost', 'felt', 'left', 'brought',
  'bought', 'thought', 'taught', 'caught', 'begun', 'forgotten', 'hidden',
]);

const PASSIVE_AUX = new Set(['am', 'is', 'are', 'was', 'were', 'be', 'been', 'being']);

const SAMPLE_TEXT =
  'Clear writing helps readers grasp new ideas without effort. When sentences stay short and direct, people read faster and remember more details. Complex reports are often written with long clauses and passive verbs. Active verbs make every sentence stronger and easier to scan.';

function countSyllables(rawWord: string): number {
  const word = rawWord.toLowerCase().replace(/[^a-z]/g, '');
  if (!word) return 0;
  if (word.length <= 3) return 1;

  let trimmed = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  trimmed = trimmed.replace(/^y/, '');
  const vowelGroups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, vowelGroups ? vowelGroups.length : 1);
}

function isPassiveSentence(sentence: string): boolean {
  const words = sentence
    .toLowerCase()
    .replace(/[^a-z'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  for (let i = 0; i < words.length - 1; i += 1) {
    if (!PASSIVE_AUX.has(words[i])) continue;
    const next1 = words[i + 1];
    const next2 = words[i + 2];
    const checkParticiple = (w?: string) =>
      Boolean(w && ((w.length > 4 && w.endsWith('ed')) || IRREGULAR_PARTICIPLES.has(w)));
    if (checkParticiple(next1) || (next1 && next1.endsWith('ly') && checkParticiple(next2))) {
      return true;
    }
  }
  return false;
}

export const ReadabilityCheckerProTool: React.FC = () => {
  const [text, setText] = useState(SAMPLE_TEXT);
  const [copied, setCopied] = useState(false);

  const metrics = useMemo(() => {
    const trimmed = text.trim();
    if (!trimmed) {
      return {
        words: 0,
        sentences: 0,
        syllables: 0,
        fleschEase: 0,
        fkGrade: 0,
        avgSentenceLen: 0,
        avgSyllablesPerWord: 0,
        passivePct: 0,
        passiveCount: 0,
        levelLabel: 'Enter text',
        suggestions: [] as string[],
      };
    }

    const sentenceList = trimmed
      .split(/[.!?]+(?:\s|$)|\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const wordList = trimmed
      .replace(/[^a-zA-Z0-9'\s-]/g, ' ')
      .split(/\s+/)
      .filter((w) => /[a-zA-Z0-9]/.test(w));

    const words = wordList.length;
    const sentences = Math.max(1, sentenceList.length);
    const syllables = wordList.reduce((acc, w) => acc + countSyllables(w), 0);

    const avgSentenceLen = words / sentences;
    const avgSyllablesPerWord = words > 0 ? syllables / words : 0;

    const rawEase = words > 0 ? 206.835 - 1.015 * avgSentenceLen - 84.6 * avgSyllablesPerWord : 0;
    const fleschEase = Math.max(0, Math.min(100, rawEase));
    const rawGrade = words > 0 ? 0.39 * avgSentenceLen + 11.8 * avgSyllablesPerWord - 15.59 : 0;
    const fkGrade = Math.max(0, rawGrade);

    const passiveCount = sentenceList.filter(isPassiveSentence).length;
    const passivePct = sentenceList.length > 0 ? (passiveCount / sentenceList.length) * 100 : 0;

    const levelLabel =
      fkGrade <= 5
        ? 'Elementary (Very Easy)'
        : fkGrade <= 8
          ? 'Middle School (Clear & Accessible)'
          : fkGrade <= 12
            ? 'High School (Standard)'
            : fkGrade <= 15
              ? 'College Level'
              : 'Graduate / Technical';

    const suggestions: string[] = [];
    if (avgSentenceLen > 20) {
      suggestions.push(
        `Average sentence length is ${avgSentenceLen.toFixed(1)} words. Aim for 14–18 words per sentence by splitting long clauses.`,
      );
    } else {
      suggestions.push(`Sentence length (${avgSentenceLen.toFixed(1)} words/sentence) is well-paced for web reading.`);
    }
    if (passivePct > 15) {
      suggestions.push(
        `${passiveCount} of ${sentenceList.length} sentence(s) (${passivePct.toFixed(0)}%) use passive voice. Swap "was/are + past participle" for direct active verbs.`,
      );
    } else {
      suggestions.push(`Passive voice usage is low (${passivePct.toFixed(0)}%), keeping your prose direct.`);
    }
    if (avgSyllablesPerWord > 1.65) {
      suggestions.push(
        `Average word complexity is ${avgSyllablesPerWord.toFixed(2)} syllables/word. Replace 3+ syllable jargon with simpler everyday words where possible.`,
      );
    } else {
      suggestions.push(`Word complexity (${avgSyllablesPerWord.toFixed(2)} syllables/word) is concise and readable.`);
    }

    return {
      words,
      sentences: sentenceList.length,
      syllables,
      fleschEase,
      fkGrade,
      avgSentenceLen,
      avgSyllablesPerWord,
      passivePct,
      passiveCount,
      levelLabel,
      suggestions,
    };
  }, [text]);

  useEffect(() => {
    setCopied(false);
  }, [text]);

  const buildReport = () =>
    [
      '=== READABILITY GRADE CHECKER REPORT ===',
      `Flesch-Kincaid Grade Level: ${metrics.fkGrade.toFixed(1)} (${metrics.levelLabel})`,
      `Flesch Reading Ease: ${metrics.fleschEase.toFixed(1)} / 100`,
      `Average Sentence Length: ${metrics.avgSentenceLen.toFixed(1)} words`,
      `Average Syllables per Word: ${metrics.avgSyllablesPerWord.toFixed(2)}`,
      `Passive Voice: ${metrics.passivePct.toFixed(1)}% (${metrics.passiveCount}/${metrics.sentences} sentences)`,
      `Total Counts: ${metrics.words} words | ${metrics.sentences} sentences | ${metrics.syllables} syllables`,
      '',
      'Actionable Suggestions:',
      ...metrics.suggestions.map((s) => `- ${s}`),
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
    downloadTxtFile('readability-report.txt', buildReport());
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Live Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5 sm:col-span-2">
          <p className="text-xs text-white/75 font-semibold">Flesch-Kincaid Grade</p>
          <p data-testid="read-grade" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            Grade {metrics.fkGrade.toFixed(1)}
          </p>
          <p className="text-xs text-white/80 mt-0.5">{metrics.levelLabel}</p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Reading Ease</p>
          <p data-testid="read-ease" className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {metrics.fleschEase.toFixed(1)}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Avg Sentence</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {metrics.avgSentenceLen.toFixed(1)}w
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Passive Voice</p>
          <p data-testid="read-passive" className="mt-1 text-2xl font-extrabold text-[#16A34A] tabular-nums">
            {metrics.passivePct.toFixed(0)}%
          </p>
        </div>
      </div>

      {/* Input Area */}
      <label className="block space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-[#0A1633]">
            Text to Score ({metrics.words} words · {metrics.syllables} syllables)
          </span>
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
          aria-label="Readability Checker Input Text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your blog post, essay, or landing page copy to check Flesch-Kincaid Grade and passive voice..."
          className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633] leading-relaxed"
        />
      </label>

      {/* Suggestions */}
      {metrics.suggestions.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-bold text-[#0A1633]">Readability Suggestions</p>
          <ul className="rounded-xl border border-[#0A1633]/12 divide-y divide-[#0A1633]/10 text-xs text-[#0A1633]/85">
            {metrics.suggestions.map((tip, i) => (
              <li key={i} className="px-4 py-2.5 bg-white">
                {tip}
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
          <span>{copied ? 'Report Copied' : 'Copy Readability Report'}</span>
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
