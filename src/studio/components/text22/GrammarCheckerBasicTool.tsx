import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, Trash2, Wand2 } from 'lucide-react';
import { downloadTxtFile } from './text22Export';

interface GrammarIssue {
  id: string;
  category: 'Double Space' | 'Repeated Word' | 'Capitalization' | 'Pronoun Case' | 'Long Sentence';
  excerpt: string;
  suggestion: string;
}

const SAMPLE_TEXT =
  'this is a sample paragraph with  double spaces and the the repeated word error. i wanted to check whether missing capitalization after a period works properly. furthermore when a writer creates an overly long sentence that keeps adding clause after clause without pausing for breath or breaking ideas into clear digestible statements the reader often loses focus before reaching the final point.';

export const GrammarCheckerBasicTool: React.FC = () => {
  const [text, setText] = useState(SAMPLE_TEXT);
  const [copied, setCopied] = useState(false);

  const analysis = useMemo(() => {
    const issues: GrammarIssue[] = [];
    let doubleSpaceCount = 0;
    let repeatedWordCount = 0;
    let capitalizationCount = 0;
    let longSentenceCount = 0;

    // 1. Detect double or multiple spaces
    const doubleSpaceRegex = / {2,}/g;
    let match: RegExpExecArray | null;
    while ((match = doubleSpaceRegex.exec(text)) !== null) {
      doubleSpaceCount += 1;
      const start = Math.max(0, match.index - 16);
      const end = Math.min(text.length, match.index + match[0].length + 16);
      issues.push({
        id: `ds-${match.index}`,
        category: 'Double Space',
        excerpt: `...${text.slice(start, end).replace(/ /g, '·')}...`,
        suggestion: `Collapse ${match[0].length} consecutive spaces into a single space.`,
      });
    }

    // 2. Detect consecutive repeated words
    const repeatedWordRegex = /\b([a-zA-Z]+)\s+\1\b/gi;
    while ((match = repeatedWordRegex.exec(text)) !== null) {
      repeatedWordCount += 1;
      issues.push({
        id: `rw-${match.index}`,
        category: 'Repeated Word',
        excerpt: `"${match[0]}"`,
        suggestion: `Remove the duplicate word and keep "${match[1]}".`,
      });
    }

    // 3. Detect missing capitalization at start of text/paragraph or after . ! ?
    const capRegex = /(^|[.!?]\s+|\n+)([a-z])/g;
    while ((match = capRegex.exec(text)) !== null) {
      capitalizationCount += 1;
      const letterIdx = match.index + match[1].length;
      const snippet = text.slice(letterIdx, Math.min(text.length, letterIdx + 24)).trim();
      issues.push({
        id: `cap-${letterIdx}`,
        category: 'Capitalization',
        excerpt: `"${snippet}..."`,
        suggestion: `Capitalize "${match[2]}" to "${match[2].toUpperCase()}" at the start of the sentence.`,
      });
    }

    // 4. Detect standalone lowercase pronoun "i"
    const pronounIRegex = /(^|[\s([{"'])i(?=[\s.,!?;:'")\]}]|$)/g;
    while ((match = pronounIRegex.exec(text)) !== null) {
      const idx = match.index + match[1].length;
      // Avoid double-reporting if already flagged by start-of-sentence cap
      const alreadyCap = issues.some((it) => it.id === `cap-${idx}`);
      if (!alreadyCap) {
        capitalizationCount += 1;
        const snippet = text.slice(Math.max(0, idx - 12), Math.min(text.length, idx + 18)).trim();
        issues.push({
          id: `pro-${idx}`,
          category: 'Pronoun Case',
          excerpt: `"...${snippet}..."`,
          suggestion: 'Capitalize standalone pronoun "i" to "I".',
        });
      }
    }

    // 5. Detect long sentences (> 25 words)
    const rawSentences = text
      .split(/(?<=[.!?])\s+|\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
    rawSentences.forEach((sentence, idx) => {
      const words = sentence.split(/\s+/).filter(Boolean);
      if (words.length > 25) {
        longSentenceCount += 1;
        issues.push({
          id: `ls-${idx}`,
          category: 'Long Sentence',
          excerpt: `"${words.slice(0, 10).join(' ')}..." (${words.length} words)`,
          suggestion: `Sentence has ${words.length} words (recommended max: 25). Split into two shorter sentences for clarity.`,
        });
      }
    });

    // Generate real auto-fixed text
    let fixedText = text;
    // Fix repeated words (loop once for triples like "the the the")
    fixedText = fixedText.replace(/\b([a-zA-Z]+)(?:\s+\1)+\b/gi, '$1');
    // Collapse multiple spaces (preserve line breaks)
    fixedText = fixedText.replace(/ {2,}/g, ' ');
    // Trim spaces before punctuation
    fixedText = fixedText.replace(/ +([.,!?;:])/g, '$1');
    // Capitalize standalone lowercase "i"
    fixedText = fixedText.replace(/(^|[\s([{"'])i(?=[\s.,!?;:'")\]}]|$)/g, '$1I');
    // Capitalize first letter of text, paragraphs, and sentences after . ! ?
    fixedText = fixedText.replace(/(^|[.!?]\s+|\n+)([a-z])/g, (_m, prefix: string, ch: string) => {
      return `${prefix}${ch.toUpperCase()}`;
    });

    return {
      issues,
      doubleSpaceCount,
      repeatedWordCount,
      capitalizationCount,
      longSentenceCount,
      fixedText,
    };
  }, [text]);

  useEffect(() => {
    setCopied(false);
  }, [text]);

  const buildReport = () =>
    [
      '=== GRAMMAR CHECKER BASIC REPORT ===',
      `Total Issues Found: ${analysis.issues.length}`,
      `- Double Spaces: ${analysis.doubleSpaceCount}`,
      `- Repeated Words: ${analysis.repeatedWordCount}`,
      `- Capitalization / Pronoun Case: ${analysis.capitalizationCount}`,
      `- Long Sentences (>25 words): ${analysis.longSentenceCount}`,
      '',
      '=== DETECTED ISSUES ===',
      ...(analysis.issues.length > 0
        ? analysis.issues.map((it, i) => `${i + 1}. [${it.category}] ${it.excerpt} -> ${it.suggestion}`)
        : ['No basic grammar or spacing issues detected.']),
      '',
      '=== AUTO-FIXED TEXT ===',
      analysis.fixedText,
    ].join('\n');

  const handleCopyFixed = async () => {
    try {
      await navigator.clipboard.writeText(analysis.fixedText);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    downloadTxtFile('grammar-check-report.txt', buildReport());
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Live Metric Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Total Issues</p>
          <p data-testid="gram-issue-count" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {analysis.issues.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Double Spaces</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {analysis.doubleSpaceCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Repeated Words</p>
          <p className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {analysis.repeatedWordCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Capitalization</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {analysis.capitalizationCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Long Sentences</p>
          <p className="mt-1 text-2xl font-extrabold text-[#16A34A] tabular-nums">
            {analysis.longSentenceCount}
          </p>
        </div>
      </div>

      {/* Input Area */}
      <label className="block space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-[#0A1633]">Input Text to Check</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setText(SAMPLE_TEXT)}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#7C3AED] hover:underline cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Load Sample</span>
            </button>
            <button
              type="button"
              onClick={() => setText('')}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
        </div>
        <textarea
          rows={5}
          aria-label="Grammar Checker Input Text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your draft here to detect double spaces, repeated words, missing capitalization, and long sentences..."
          className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633] leading-relaxed"
        />
      </label>

      {/* Issues Table */}
      <div className="space-y-2">
        <p className="text-sm font-bold text-[#0A1633]">Detected Issues ({analysis.issues.length})</p>
        {analysis.issues.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
            <table className="w-full text-xs border-collapse">
              <thead className="bg-[#0A1633] text-[#E5C158]">
                <tr>
                  <th className="px-3 py-2 text-left w-36">Issue Type</th>
                  <th className="px-3 py-2 text-left">Found Text</th>
                  <th className="px-3 py-2 text-left">Recommended Fix</th>
                </tr>
              </thead>
              <tbody>
                {analysis.issues.map((issue) => (
                  <tr key={issue.id} className="odd:bg-white even:bg-[#FAF8F3] border-t border-[#0A1633]/10">
                    <td className="px-3 py-2 font-bold text-[#7C3AED] whitespace-nowrap">{issue.category}</td>
                    <td className="px-3 py-2 font-mono text-[#0A1633]">{issue.excerpt}</td>
                    <td className="px-3 py-2 text-[#0A1633]/80">{issue.suggestion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs font-semibold text-[#16A34A] bg-[#FAF8F3] rounded-xl p-3.5 border border-[#0A1633]/10">
            No double spaces, repeated words, missing sentence capitalization, or overly long sentences detected.
          </p>
        )}
      </div>

      {/* Auto-Fixed Text */}
      <label className="block space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-[#0A1633]">Auto-Fixed Text</span>
          <button
            type="button"
            onClick={() => setText(analysis.fixedText)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF8F3] border border-[#0A1633]/15 hover:border-[#7C3AED] text-xs font-bold text-[#0A1633] cursor-pointer whitespace-nowrap"
          >
            <Wand2 className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>Apply Fixes to Input</span>
          </button>
        </div>
        <textarea
          rows={5}
          readOnly
          aria-label="Auto-Fixed Grammar Output"
          data-testid="gram-fixed-output"
          value={analysis.fixedText}
          className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm text-[#0A1633] leading-relaxed"
        />
      </label>

      {/* Actions */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopyFixed()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Fixed Text Copied' : 'Copy Fixed Text'}</span>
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
