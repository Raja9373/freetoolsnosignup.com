import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, RefreshCw, Trash2 } from 'lucide-react';
import { downloadTxtFile } from './text22Export';

const SYNONYM_MAP: Record<string, string[]> = {
  important: ['crucial', 'essential', 'vital'],
  help: ['assist', 'support', 'aid'],
  helps: ['assists', 'supports', 'enables'],
  helped: ['assisted', 'supported', 'enabled'],
  use: ['utilize', 'employ', 'apply'],
  uses: ['utilizes', 'employs', 'applies'],
  used: ['utilized', 'employed', 'applied'],
  using: ['utilizing', 'applying', 'leveraging'],
  make: ['create', 'produce', 'build'],
  makes: ['creates', 'produces', 'generates'],
  made: ['created', 'produced', 'developed'],
  show: ['demonstrate', 'illustrate', 'reveal'],
  shows: ['demonstrates', 'illustrates', 'highlights'],
  showed: ['demonstrated', 'illustrated', 'revealed'],
  big: ['substantial', 'major', 'significant'],
  large: ['extensive', 'considerable', 'substantial'],
  small: ['modest', 'compact', 'minimal'],
  fast: ['rapid', 'swift', 'prompt'],
  quick: ['rapid', 'prompt', 'efficient'],
  quickly: ['swiftly', 'rapidly', 'promptly'],
  good: ['effective', 'strong', 'favorable'],
  great: ['remarkable', 'outstanding', 'notable'],
  bad: ['adverse', 'unfavorable', 'poor'],
  change: ['transform', 'modify', 'shift'],
  changes: ['modifications', 'shifts', 'adjustments'],
  changed: ['transformed', 'modified', 'altered'],
  improve: ['enhance', 'strengthen', 'refine'],
  improves: ['enhances', 'strengthens', 'elevates'],
  improved: ['enhanced', 'strengthened', 'refined'],
  start: ['initiate', 'begin', 'launch'],
  started: ['initiated', 'began', 'launched'],
  end: ['conclude', 'finish', 'complete'],
  many: ['numerous', 'multiple', 'various'],
  often: ['frequently', 'regularly', 'commonly'],
  always: ['consistently', 'continually', 'invariably'],
  clearly: ['distinctly', 'evidently', 'plainly'],
  build: ['construct', 'develop', 'assemble'],
  find: ['discover', 'identify', 'uncover'],
  found: ['discovered', 'identified', 'uncovered'],
  give: ['provide', 'deliver', 'offer'],
  gives: ['provides', 'delivers', 'offers'],
  need: ['require', 'demand', 'depend on'],
  needs: ['requires', 'demands', 'calls for'],
  think: ['consider', 'believe', 'evaluate'],
  work: ['operate', 'function', 'perform'],
  works: ['operates', 'functions', 'performs'],
  result: ['outcome', 'consequence', 'finding'],
  results: ['outcomes', 'findings', 'effects'],
  problem: ['challenge', 'obstacle', 'issue'],
  problems: ['challenges', 'obstacles', 'issues'],
  solution: ['resolution', 'remedy', 'approach'],
  method: ['approach', 'technique', 'strategy'],
  study: ['examine', 'analyze', 'investigate'],
  people: ['individuals', 'citizens', 'readers'],
  company: ['organization', 'enterprise', 'firm'],
  companies: ['organizations', 'enterprises', 'businesses'],
  increase: ['elevate', 'expand', 'boost'],
  increases: ['elevates', 'expands', 'boosts'],
  increased: ['elevated', 'expanded', 'raised'],
  decrease: ['reduce', 'lower', 'diminish'],
  strong: ['robust', 'resilient', 'solid'],
  simple: ['straightforward', 'clear', 'concise'],
  complex: ['intricate', 'multifaceted', 'detailed'],
  modern: ['contemporary', 'current', 'present-day'],
  new: ['innovative', 'fresh', 'emerging'],
  old: ['traditional', 'legacy', 'earlier'],
  best: ['optimal', 'leading', 'premier'],
  different: ['distinct', 'diverse', 'varied'],
  similar: ['comparable', 'analogous', 'related'],
  example: ['illustration', 'instance', 'case'],
  reason: ['rationale', 'factor', 'cause'],
  goal: ['objective', 'target', 'aim'],
  plan: ['strategy', 'roadmap', 'blueprint'],
  team: ['group', 'unit', 'crew'],
  data: ['information', 'metrics', 'records'],
  system: ['framework', 'platform', 'structure'],
  process: ['workflow', 'procedure', 'sequence'],
  reduce: ['minimize', 'curb', 'lower'],
  reduces: ['minimizes', 'curbs', 'lowers'],
  create: ['develop', 'formulate', 'establish'],
  creates: ['develops', 'formulates', 'establishes'],
  because: ['since', 'as', 'given that'],
  however: ['nevertheless', 'nonetheless', 'yet'],
  also: ['additionally', 'furthermore', 'likewise'],
  very: ['highly', 'remarkably', 'notably'],
  really: ['genuinely', 'truly', 'significantly'],
  get: ['obtain', 'acquire', 'achieve'],
  keep: ['maintain', 'preserve', 'retain'],
  learners: ['students', 'participants', 'readers'],
  students: ['learners', 'scholars', 'participants'],
  essay: ['composition', 'paper', 'draft'],
  writing: ['drafting', 'composition', 'prose'],
  clear: ['transparent', 'lucid', 'straightforward'],
  effective: ['productive', 'impactful', 'capable'],
};

const SAMPLE_ESSAY =
  'Clear writing is very important because it helps people understand complex ideas quickly. Many students use simple methods to improve their essay plan and get better results. Strong teams also study data regularly to solve big problems and build modern systems.';

function matchCase(source: string, replacement: string): string {
  if (source === source.toUpperCase() && source.length > 1) return replacement.toUpperCase();
  if (source[0] === source[0].toUpperCase()) {
    return replacement[0].toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

export const EssayRewriterParaphraserTool: React.FC = () => {
  const [text, setText] = useState(SAMPLE_ESSAY);
  const [variant, setVariant] = useState(0);
  const [reorderSentences, setReorderSentences] = useState(true);
  const [copied, setCopied] = useState(false);

  const rewrite = useMemo(() => {
    const trimmed = text.trim();
    if (!trimmed) {
      return {
        rewritten: '',
        originalityPct: 0,
        wordsReplaced: 0,
        totalWords: 0,
        reordered: false,
      };
    }

    const sentences = (trimmed.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [])
      .map((s) => s.trim())
      .filter(Boolean);

    let wordsReplaced = 0;
    let totalWords = 0;

    const rewrittenSentences = sentences.map((sentence) => {
      return sentence.replace(/\b([a-zA-Z]+)\b/g, (word) => {
        totalWords += 1;
        const lower = word.toLowerCase();
        const options = SYNONYM_MAP[lower];
        if (!options || options.length === 0) return word;
        const picked = options[variant % options.length];
        wordsReplaced += 1;
        return matchCase(word, picked);
      });
    });

    let ordered = rewrittenSentences;
    let didReorder = false;
    if (reorderSentences && rewrittenSentences.length >= 3) {
      // Preserve opening thesis sentence; rotate supporting sentences
      const [first, ...rest] = rewrittenSentences;
      ordered = [first, ...rest.slice(1), rest[0]];
      didReorder = true;
    }

    const rewritten = ordered.join(' ');
    const wordRatio = totalWords > 0 ? (wordsReplaced / totalWords) * 100 : 0;
    const structureBonus = didReorder ? 12 : 0;
    const originalityPct = Math.min(100, Math.round(wordRatio + structureBonus));

    return {
      rewritten,
      originalityPct,
      wordsReplaced,
      totalWords,
      reordered: didReorder,
    };
  }, [text, variant, reorderSentences]);

  useEffect(() => {
    setCopied(false);
  }, [text, variant, reorderSentences]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rewrite.rewritten);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const content = [
      '=== ESSAY REWRITER / PARAPHRASER OUTPUT ===',
      `Estimated Originality / Change: ${rewrite.originalityPct}%`,
      `Words Swapped: ${rewrite.wordsReplaced} / ${rewrite.totalWords}`,
      `Sentence Reordering: ${rewrite.reordered ? 'Applied' : 'Off'}`,
      '',
      '--- ORIGINAL ---',
      text,
      '',
      '--- REWRITTEN ---',
      rewrite.rewritten,
    ].join('\n');
    downloadTxtFile('rewritten-essay.txt', content);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Live Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Originality Estimate</p>
          <p data-testid="rw-originality" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {rewrite.originalityPct}%
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Words Replaced</p>
          <p className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {rewrite.wordsReplaced}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Total Words</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {rewrite.totalWords}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Sentence Flow</p>
          <p className="mt-1 text-lg font-extrabold text-[#16A34A]">
            {rewrite.reordered ? 'Reordered' : 'Original Order'}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
        <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A1633] cursor-pointer">
          <input
            type="checkbox"
            checked={reorderSentences}
            onChange={(e) => setReorderSentences(e.target.checked)}
            className="w-4 h-4 accent-[#7C3AED]"
          />
          <span>Reorder supporting sentences (3+ sentences)</span>
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setVariant((v) => (v + 1) % 3)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#0A1633]/20 hover:border-[#7C3AED] text-xs font-bold text-[#0A1633] cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>Cycle Synonyms (Set {variant + 1}/3)</span>
          </button>
          <button
            type="button"
            onClick={() => setText('')}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Side-by-Side Before & After Compare */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">Before (Original Text)</span>
          <textarea
            rows={7}
            aria-label="Original Essay Input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste an essay or paragraph to paraphrase..."
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633] leading-relaxed"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">After (Paraphrased Output)</span>
          <textarea
            rows={7}
            readOnly
            aria-label="Paraphrased Essay Output"
            data-testid="rw-output"
            value={rewrite.rewritten}
            className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm text-[#0A1633] leading-relaxed"
          />
        </label>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Rewritten Text Copied' : 'Copy Rewritten Text'}</span>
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
