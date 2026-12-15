import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Sparkles } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high49Export';

const SAMPLE_AI_TEXT = `In today's fast-paced world, it is important to note that remote work has become a pivotal transformation in modern business. Furthermore, organizations do not have to utilize rigid office schedules to facilitate productivity. Moreover, it is evident that comprehensive tools are designed to help teams collaborate seamlessly, and employees can subsequently achieve significant results without unnecessary commutes. In conclusion, companies cannot ignore this robust shift in how great work is accomplished by distributed teams.`;

const FILLER_RULES: Array<[RegExp, string]> = [
  [/\bIn today['’]s fast-paced world,\s*/gi, ''],
  [/\bIt is important to note that\s+/gi, ''],
  [/\bIt is worth noting that\s+/gi, ''],
  [/\bIt is evident that\s+/gi, ''],
  [/\bAs an AI language model,\s*/gi, ''],
  [/\bIn conclusion,\s*/gi, 'Overall, '],
  [/\bFurthermore,\s*/gi, 'Also, '],
  [/\bMoreover,\s*/gi, 'Plus, '],
  [/\bAdditionally,\s*/gi, 'And '],
  [/\bNevertheless,\s*/gi, 'Still, '],
  [/\bIn order to\b/gi, 'to'],
  [/\bDue to the fact that\b/gi, 'because'],
  [/\bAt the end of the day,\s*/gi, ''],
  [/\bA testament to\b/gi, 'proof of'],
  [/\bDelve into\b/gi, 'explore'],
  [/\bTapestry of\b/gi, 'mix of'],
];

const CONTRACTION_RULES: Array<[RegExp, string]> = [
  [/\bdo not\b/gi, "don't"],
  [/\bdoes not\b/gi, "doesn't"],
  [/\bdid not\b/gi, "didn't"],
  [/\bcannot\b/gi, "can't"],
  [/\bcan not\b/gi, "can't"],
  [/\bwill not\b/gi, "won't"],
  [/\bwould not\b/gi, "wouldn't"],
  [/\bshould not\b/gi, "shouldn't"],
  [/\bcould not\b/gi, "couldn't"],
  [/\bis not\b/gi, "isn't"],
  [/\bare not\b/gi, "aren't"],
  [/\bwas not\b/gi, "wasn't"],
  [/\bwere not\b/gi, "weren't"],
  [/\bhave not\b/gi, "haven't"],
  [/\bhas not\b/gi, "hasn't"],
  [/\bit is\b/gi, "it's"],
  [/\bthat is\b/gi, "that's"],
  [/\bwe are\b/gi, "we're"],
  [/\bthey are\b/gi, "they're"],
  [/\byou are\b/gi, "you're"],
  [/\byou will\b/gi, "you'll"],
];

const ACTIVE_VOICE_RULES: Array<[RegExp, string]> = [
  [/\bare designed to\b/gi, 'help'],
  [/\bis designed to\b/gi, 'helps'],
  [/\bis accomplished by\s+([^.,;!?]+)/gi, '$1 accomplish'],
  [/\bwas created by\s+([^.,;!?]+)/gi, '$1 created'],
  [/\bis used by\s+([^.,;!?]+)/gi, '$1 use'],
  [/\bcan be utilized to\b/gi, 'can'],
  [/\bis being handled by\s+([^.,;!?]+)/gi, '$1 handle'],
];

const SYNONYM_MAP: Array<[RegExp, string]> = [
  [/\butilize\b/gi, 'use'],
  [/\butilizing\b/gi, 'using'],
  [/\bfacilitate\b/gi, 'support'],
  [/\bleverage\b/gi, 'use'],
  [/\bpivotal\b/gi, 'key'],
  [/\bcomprehensive\b/gi, 'complete'],
  [/\bseamlessly\b/gi, 'smoothly'],
  [/\bseamless\b/gi, 'smooth'],
  [/\bsubsequently\b/gi, 'then'],
  [/\bsignificant\b/gi, 'real'],
  [/\brobust\b/gi, 'strong'],
  [/\bcommence\b/gi, 'start'],
  [/\bterminate\b/gi, 'end'],
  [/\bobtain\b/gi, 'get'],
  [/\bdemonstrate\b/gi, 'show'],
  [/\bnumerous\b/gi, 'many'],
  [/\bapproximately\b/gi, 'about'],
  [/\bsufficient\b/gi, 'enough'],
  [/\bendeavor\b/gi, 'effort'],
  [/\bparamount\b/gi, 'top'],
  [/\boptimize\b/gi, 'improve'],
  [/\bimplement\b/gi, 'apply'],
];

function matchCase(source: string, replacement: string): string {
  if (!replacement) return '';
  if (source[0] && source[0] === source[0].toUpperCase() && source[0] !== source[0].toLowerCase()) {
    return replacement.charAt(0).toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

function applyRules(
  text: string,
  rules: Array<[RegExp, string]>,
): { text: string; count: number } {
  let count = 0;
  let out = text;
  for (const [pattern, replacement] of rules) {
    out = out.replace(pattern, (match, ...groups) => {
      count += 1;
      let resolved = replacement;
      if (resolved.includes('$1') && typeof groups[0] === 'string') {
        resolved = resolved.replace('$1', groups[0].trim());
      }
      return matchCase(match, resolved);
    });
  }
  return { text: out, count };
}

function varySentenceLengths(text: string): { text: string; splits: number } {
  let splits = 0;
  const sentences = text.split(/(?<=[.!?])\s+/);
  const rewritten = sentences.map((sentence) => {
    const words = sentence.trim().split(/\s+/);
    if (words.length >= 22) {
      const splitCandidate = sentence.replace(
        /,\s+(and|but|which|while)\s+/i,
        (_, conj: string) => {
          splits += 1;
          if (conj.toLowerCase() === 'which') return '. This ';
          if (conj.toLowerCase() === 'while') return '. Meanwhile, ';
          return `. ${conj.charAt(0).toUpperCase()}${conj.slice(1).toLowerCase()} `;
        },
      );
      return splitCandidate;
    }
    return sentence;
  });
  return { text: rewritten.join(' '), splits };
}

function fixCapitalizationAndSpacing(text: string): string {
  return text
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .replace(/(^|[.!?]\s+)([a-z])/g, (_, prefix: string, ch: string) => `${prefix}${ch.toUpperCase()}`)
    .trim();
}

function computeHumanScore(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 0;

  let score = 74;
  // Penalize robotic clichés/fillers
  let clicheHits = 0;
  for (const [rx] of FILLER_RULES) {
    const m = text.match(rx);
    if (m) clicheHits += m.length;
  }
  score -= Math.min(28, clicheHits * 6);

  // Penalize formal AI vocabulary
  let formalHits = 0;
  for (const [rx] of SYNONYM_MAP) {
    const m = text.match(rx);
    if (m) formalHits += m.length;
  }
  score -= Math.min(20, formalHits * 3);

  // Reward natural contractions
  const contractions = (text.match(/\b\w+'(?:t|s|re|ll|ve|d|m)\b/gi) || []).length;
  score += Math.min(12, contractions * 4);

  // Reward sentence-length variance (burstiness)
  const sentences = text.split(/[.!?]+/).map((s) => s.trim().split(/\s+/).filter(Boolean).length).filter((n) => n > 0);
  if (sentences.length >= 2) {
    const avg = sentences.reduce((a, b) => a + b, 0) / sentences.length;
    const variance = sentences.reduce((a, b) => a + (b - avg) ** 2, 0) / sentences.length;
    const stdDev = Math.sqrt(variance);
    if (stdDev >= 4) score += 10;
    else if (stdDev >= 2) score += 5;
    if (avg <= 18) score += 4;
  }

  return Math.max(12, Math.min(98, Math.round(score)));
}

export const AiTextHumanizerTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_AI_TEXT);
  const [useFillers, setUseFillers] = useState<boolean>(true);
  const [useContractions, setUseContractions] = useState<boolean>(true);
  const [useActiveVoice, setUseActiveVoice] = useState<boolean>(true);
  const [useSynonyms, setUseSynonyms] = useState<boolean>(true);
  const [useSentenceMix, setUseSentenceMix] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    let working = input;
    let fillerCount = 0;
    let contractionCount = 0;
    let activeCount = 0;
    let synonymCount = 0;
    let sentenceSplits = 0;

    if (useFillers) {
      const r = applyRules(working, FILLER_RULES);
      working = r.text;
      fillerCount = r.count;
    }
    if (useActiveVoice) {
      const r = applyRules(working, ACTIVE_VOICE_RULES);
      working = r.text;
      activeCount = r.count;
    }
    if (useSynonyms) {
      const r = applyRules(working, SYNONYM_MAP);
      working = r.text;
      synonymCount = r.count;
    }
    if (useContractions) {
      const r = applyRules(working, CONTRACTION_RULES);
      working = r.text;
      contractionCount = r.count;
    }
    if (useSentenceMix) {
      const r = varySentenceLengths(working);
      working = r.text;
      sentenceSplits = r.splits;
    }

    const output = fixCapitalizationAndSpacing(working);
    const beforeScore = computeHumanScore(input);
    const afterScore = computeHumanScore(output);
    const totalEdits = fillerCount + contractionCount + activeCount + synonymCount + sentenceSplits;

    return {
      output,
      beforeScore,
      afterScore,
      fillerCount,
      contractionCount,
      activeCount,
      synonymCount,
      sentenceSplits,
      totalEdits,
    };
  }, [input, useFillers, useContractions, useActiveVoice, useSynonyms, useSentenceMix]);

  const handleCopy = async () => {
    if (!result.output) return;
    if (await copyTextToClipboard(result.output)) setCopied(true);
  };

  const handleDownload = () => {
    if (!result.output) return;
    const report = [
      `Human Readability Score: ${result.beforeScore}% -> ${result.afterScore}%`,
      `Applied Rewrites: ${result.totalEdits} (Fillers: ${result.fillerCount}, Contractions: ${result.contractionCount}, Active Voice: ${result.activeCount}, Synonyms: ${result.synonymCount}, Sentence Splits: ${result.sentenceSplits})`,
      '',
      '--- HUMANIZED TEXT ---',
      result.output,
    ].join('\n');
    downloadTextFile('humanized-text.txt', report);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            AI Text Humanizer (Natural Style Rewriter)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Rewrite stiff or repetitive AI-style drafts locally in your browser using filler removal, contractions, active voice, plain-English synonyms, and sentence rhythm variation.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {[
            { label: 'Remove Fillers', checked: useFillers, set: setUseFillers, count: result.fillerCount },
            { label: 'Add Contractions', checked: useContractions, set: setUseContractions, count: result.contractionCount },
            { label: 'Active Voice', checked: useActiveVoice, set: setUseActiveVoice, count: result.activeCount },
            { label: 'Plain Synonyms', checked: useSynonyms, set: setUseSynonyms, count: result.synonymCount },
            { label: 'Vary Sentence Length', checked: useSentenceMix, set: setUseSentenceMix, count: result.sentenceSplits },
          ].map((opt) => (
            <label
              key={opt.label}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={opt.checked}
                onChange={(e) => {
                  opt.set(e.target.checked);
                  setCopied(false);
                }}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              {opt.label}
              <span className="font-mono text-[11px] text-indigo-600">({opt.count})</span>
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Before Human Score</p>
            <p className="text-2xl font-black text-slate-800" data-testid="ath-before-score">
              {result.beforeScore}%
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
            <p className="text-[11px] font-semibold uppercase text-emerald-700">After Human Score</p>
            <p className="text-2xl font-black text-emerald-900" data-testid="ath-after-score">
              {result.afterScore}%
            </p>
          </div>
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5">
            <p className="text-[11px] font-semibold uppercase text-indigo-700">Rewrites Applied</p>
            <p className="text-2xl font-black text-indigo-950">{result.totalEdits}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ath-in" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Before (Original Draft)
            </label>
            <textarea
              id="ath-in"
              rows={8}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              placeholder="Paste robotic or AI-generated text here..."
            />
          </div>
          <div>
            <label htmlFor="ath-out" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              After (Humanized Output)
            </label>
            <textarea
              id="ath-out"
              rows={8}
              readOnly
              value={result.output}
              data-testid="ath-output"
              className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 text-sm text-slate-900 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!result.output}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Humanized Text' : 'Copy Output'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!result.output}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>
      </div>
    </div>
  );
};
