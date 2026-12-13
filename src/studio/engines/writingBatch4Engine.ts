export type ParaphraseMode = 'Standard' | 'Fluency' | 'Creative';

export interface DiffWordToken {
  text: string;
  changed: boolean;
}

export interface ParaphraseResult {
  original: string;
  rewritten: string;
  mode: ParaphraseMode;
  originalWords: number;
  rewrittenWords: number;
  changePct: number;
  diffTokens: DiffWordToken[];
}

function splitSentences(text: string): string[] {
  return text
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function preserveCase(source: string, replacement: string): string {
  if (!source) return replacement;
  if (source === source.toUpperCase() && source.length > 1) return replacement.toUpperCase();
  if (source[0] === source[0].toUpperCase()) {
    return replacement.charAt(0).toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

function capitalizeSentence(s: string): string {
  const trimmed = s.trim();
  if (!trimmed) return '';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

/* ============================================================================
   6. PARAPHRASE TOOL (Real Structural + Phrase + Mode-Aware Rewriter)
   ============================================================================ */
const PHRASE_REWRITES: Record<ParaphraseMode, Array<[RegExp, string]>> = {
  Standard: [
    [/\bin order to\b/gi, 'to'],
    [/\bdue to the fact that\b/gi, 'because'],
    [/\ba large number of\b/gi, 'numerous'],
    [/\ba lot of\b/gi, 'many'],
    [/\bplay an important role in\b/gi, 'significantly influence'],
    [/\bmake a decision\b/gi, 'decide'],
    [/\bin the near future\b/gi, 'soon'],
    [/\bat this point in time\b/gi, 'currently'],
    [/\bon a daily basis\b/gi, 'every day'],
    [/\btake into consideration\b/gi, 'consider'],
    [/\bhas the ability to\b/gi, 'can'],
    [/\bis able to\b/gi, 'can'],
    [/\bfor the purpose of\b/gi, 'to'],
    [/\bin addition to\b/gi, 'besides'],
    [/\bas a result of\b/gi, 'following'],
    [/\bwith the help of\b/gi, 'using'],
    [/\bin spite of\b/gi, 'despite'],
    [/\bmost of the time\b/gi, 'usually'],
    [/\bmore and more\b/gi, 'increasingly'],
    [/\bkind of\b/gi, 'somewhat'],
    [/\bvery important\b/gi, 'essential'],
    [/\bvery good\b/gi, 'effective'],
    [/\bvery fast\b/gi, 'rapid'],
    [/\beasy to use\b/gi, 'simple to operate'],
    [/\bhelp people\b/gi, 'enable users'],
    [/\bsave time\b/gi, 'save valuable time'],
  ],
  Fluency: [
    [/\bin order to\b/gi, 'so you can'],
    [/\bdue to the fact that\b/gi, 'since'],
    [/\ba large number of\b/gi, 'plenty of'],
    [/\bthere are many people who\b/gi, 'many people'],
    [/\bit is important to note that\b/gi, 'keep in mind that'],
    [/\bmake a decision\b/gi, 'choose'],
    [/\bat this point in time\b/gi, 'right now'],
    [/\bon a daily basis\b/gi, 'daily'],
    [/\btake into consideration\b/gi, 'weigh'],
    [/\bhas the ability to\b/gi, 'easily can'],
    [/\bfor the purpose of\b/gi, 'aimed at'],
    [/\bmoreover,?\s*/gi, 'Plus, '],
    [/\bfurthermore,?\s*/gi, 'Along with that, '],
    [/\bhowever,?\s*/gi, 'Still, '],
    [/\btherefore,?\s*/gi, 'As a result, '],
    [/\bvery important\b/gi, 'key'],
    [/\bvery good\b/gi, 'strong'],
    [/\bvery fast\b/gi, 'quick'],
    [/\beasy to use\b/gi, 'effortless to pick up'],
    [/\bhelp people\b/gi, 'make life easier for people'],
    [/\bsave time\b/gi, 'cut down wasted time'],
  ],
  Creative: [
    [/\bin order to\b/gi, 'aiming to'],
    [/\bdue to the fact that\b/gi, 'driven by the fact that'],
    [/\ba large number of\b/gi, 'a growing wave of'],
    [/\ba lot of\b/gi, 'countless'],
    [/\bplay an important role in\b/gi, 'sit at the heart of'],
    [/\bmake a decision\b/gi, 'chart a course'],
    [/\bin the near future\b/gi, 'just around the corner'],
    [/\bon a daily basis\b/gi, 'day after day'],
    [/\bhas the ability to\b/gi, 'holds the power to'],
    [/\bvery important\b/gi, 'vital'],
    [/\bvery good\b/gi, 'remarkable'],
    [/\bvery fast\b/gi, 'lightning-quick'],
    [/\beasy to use\b/gi, 'intuitive to master'],
    [/\bhelp people\b/gi, 'empower everyday creators'],
    [/\bsave time\b/gi, 'reclaim precious hours'],
    [/\bmodern technology\b/gi, 'today\'s digital breakthroughs'],
    [/\bimprove productivity\b/gi, 'supercharge daily output'],
  ],
};

const WORD_SYNONYMS: Record<ParaphraseMode, Record<string, string>> = {
  Standard: {
    important: 'essential',
    helps: 'assists',
    help: 'assist',
    create: 'build',
    creates: 'builds',
    created: 'built',
    fast: 'quick',
    quickly: 'rapidly',
    easy: 'straightforward',
    simple: 'clear',
    improve: 'enhance',
    improves: 'enhances',
    improved: 'enhanced',
    use: 'rely on',
    using: 'relying on',
    used: 'applied',
    work: 'operate',
    working: 'operating',
    good: 'reliable',
    big: 'major',
    large: 'substantial',
    many: 'numerous',
    people: 'individuals',
    users: 'visitors',
    change: 'adjust',
    changes: 'adjustments',
    make: 'produce',
    makes: 'produces',
    start: 'begin',
    need: 'require',
    needs: 'requires',
    find: 'discover',
    show: 'demonstrate',
    shows: 'demonstrates',
    write: 'compose',
    writing: 'drafting',
    text: 'content',
    tools: 'utilities',
    tool: 'utility',
    problem: 'challenge',
    problems: 'challenges',
    solution: 'approach',
    better: 'stronger',
    best: 'top',
    reduce: 'lower',
    increase: 'boost',
    different: 'distinct',
    common: 'frequent',
    modern: 'contemporary',
    world: 'globe',
    business: 'company',
    students: 'learners',
    online: 'web-based',
    free: 'no-cost',
    data: 'information',
    result: 'outcome',
    results: 'outcomes',
  },
  Fluency: {
    utilize: 'use',
    utilizes: 'uses',
    leverage: 'use',
    commence: 'start',
    terminate: 'end',
    facilitate: 'smooth out',
    implement: 'put in place',
    subsequently: 'next',
    approximately: 'about',
    demonstrate: 'show',
    demonstrates: 'shows',
    sufficient: 'enough',
    numerous: 'plenty of',
    individuals: 'people',
    assist: 'help',
    obtain: 'get',
    require: 'need',
    requires: 'needs',
    purchase: 'buy',
    modify: 'tweak',
    important: 'vital',
    quickly: 'fast',
    create: 'craft',
    improve: 'sharpen',
    change: 'reshape',
    problem: 'issue',
    solution: 'fix',
    better: 'cleaner',
    write: 'put together',
    text: 'writing',
    tools: 'apps',
    modern: 'everyday',
    business: 'team',
    results: 'payoffs',
  },
  Creative: {
    important: 'pivotal',
    helps: 'empowers',
    help: 'empower',
    create: 'craft',
    creates: 'crafts',
    fast: 'swift',
    quickly: 'effortlessly',
    easy: 'breezy',
    simple: 'streamlined',
    improve: 'elevate',
    improves: 'elevates',
    use: 'harness',
    using: 'harnessing',
    good: 'standout',
    big: 'sweeping',
    large: 'expansive',
    many: 'dozens of',
    people: 'everyday readers',
    change: 'transform',
    make: 'shape',
    makes: 'shapes',
    start: 'launch',
    find: 'uncover',
    show: 'spotlight',
    shows: 'spotlights',
    write: 'pen',
    writing: 'storytelling',
    text: 'prose',
    tools: 'toolkits',
    problem: 'roadblock',
    problems: 'hurdles',
    solution: 'breakthrough',
    better: 'sharper',
    best: 'premier',
    reduce: 'trim',
    increase: 'amplify',
    different: 'fresh',
    modern: 'next-generation',
    business: 'venture',
    students: 'scholars',
    results: 'wins',
  },
};

function restructureSentence(sentence: string, mode: ParaphraseMode, index: number): string {
  let s = sentence.trim();
  const endPunct = /[.!?]$/.test(s) ? s.slice(-1) : '.';
  let body = s.replace(/[.!?]+$/, '').trim();

  // 1. Structural clause inversions & lead-in restructuring
  const becauseMatch = body.match(/^(.+?)\s+because\s+(.+)$/i);
  if (becauseMatch && becauseMatch[1].split(/\s+/).length >= 3 && becauseMatch[2].split(/\s+/).length >= 3) {
    const main = becauseMatch[1].trim();
    const reason = becauseMatch[2].trim();
    const lead = mode === 'Creative' ? 'Given that' : mode === 'Fluency' ? 'Since' : 'Because';
    body = `${lead} ${reason.charAt(0).toLowerCase() + reason.slice(1)}, ${main.charAt(0).toLowerCase() + main.slice(1)}`;
  } else {
    const althoughMatch = body.match(/^(?:although|even though|though)\s+([^,]+),\s*(.+)$/i);
    if (althoughMatch) {
      const cond = althoughMatch[1].trim();
      const main = althoughMatch[2].trim();
      const bridge = mode === 'Fluency' ? 'yet' : 'even though';
      body = `${capitalizeSentence(main)}, ${bridge} ${cond.charAt(0).toLowerCase() + cond.slice(1)}`;
    } else {
      const whenMatch = body.match(/^when\s+([^,]+),\s*(.+)$/i);
      if (whenMatch) {
        body = `${capitalizeSentence(whenMatch[2].trim())} whenever ${whenMatch[1].trim().charAt(0).toLowerCase() + whenMatch[1].trim().slice(1)}`;
      }
    }
  }

  // 2. Active-voice / subject-framing rewrite for "X can be Y by Z" or "There is/are"
  body = body.replace(/^there\s+(?:is|are)\s+(?:a\s+lot\s+of|many)\s+([a-z]+\s+[a-z]+)\s+that\s+/i, (_, noun) =>
    mode === 'Creative' ? `Countless ${noun} actively ` : `Numerous ${noun} `,
  );
  body = body.replace(/^it\s+is\s+(easy|hard|possible|important|essential)\s+to\s+/i, (_, adj) => {
    if (mode === 'Fluency') return `You can ${adj === 'easy' ? 'easily ' : adj === 'hard' ? 'rarely ' : ''}`;
    if (mode === 'Creative') return `Anyone aiming for results can ${adj === 'easy' ? 'effortlessly ' : ''}`;
    return `Users find it ${adj} to `;
  });

  // 3. Apply mode-specific multi-word phrase rewrites
  for (const [pattern, replacement] of PHRASE_REWRITES[mode]) {
    body = body.replace(pattern, (match) => preserveCase(match, replacement));
  }

  // 4. Mode-specific lexical diversification
  const synMap = WORD_SYNONYMS[mode];
  body = body.replace(/\b([A-Za-z]+)\b/g, (word) => {
    const lower = word.toLowerCase();
    const rep = synMap[lower];
    if (!rep) return word;
    return preserveCase(word, rep);
  });

  // 5. Mode-specific opening cadence polish when sentence hasn't shifted structure yet
  const origNorm = sentence.replace(/[.!?]+$/, '').trim().toLowerCase();
  const bodyNorm = body.toLowerCase();
  const origWords = origNorm.split(/\s+/);
  const newWords = bodyNorm.split(/\s+/);
  const overlapCount = newWords.filter((w) => origWords.includes(w)).length;
  const overlapRatio = overlapCount / Math.max(1, newWords.length);

  if (overlapRatio > 0.78 && body.length > 24) {
    // Re-frame clause with natural mode opener or split at 'and'
    const andSplit = body.match(/^(.{18,}?),\s*and\s+(.{18,})$/i) || body.match(/^(.{22,}?)\s+and\s+([a-z]+\s+.{16,})$/i);
    if (andSplit) {
      const first = capitalizeSentence(andSplit[1]);
      const second = capitalizeSentence(andSplit[2]);
      const connector = mode === 'Creative' ? 'At the same time,' : mode === 'Fluency' ? 'On top of that,' : 'In addition,';
      return `${first}. ${connector} ${second.charAt(0).toLowerCase() + second.slice(1)}${endPunct}`;
    }

    const openers: Record<ParaphraseMode, string[]> = {
      Standard: ['In practice,', 'Effectively,', 'In short,'],
      Fluency: ['Simply put,', 'In everyday terms,', 'Put plainly,'],
      Creative: ['Looking closely,', 'At its core,', 'From a fresh angle,'],
    };
    const opener = openers[mode][index % openers[mode].length];
    if (!/^(in practice|effectively|simply put|looking closely|at its core|put plainly)/i.test(body)) {
      body = `${opener} ${body.charAt(0).toLowerCase() + body.slice(1)}`;
    }
  }

  return `${capitalizeSentence(body)}${endPunct}`;
}

export function paraphraseTextReal(input: string, mode: ParaphraseMode): ParaphraseResult {
  const clean = input.trim();
  if (!clean) {
    return {
      original: '',
      rewritten: '',
      mode,
      originalWords: 0,
      rewrittenWords: 0,
      changePct: 0,
      diffTokens: [],
    };
  }

  const paragraphs = clean.split(/\n{2,}/);
  const rewrittenParagraphs = paragraphs.map((para) => {
    const sentences = splitSentences(para);
    return sentences.map((s, idx) => restructureSentence(s, mode, idx)).join(' ');
  });
  const rewritten = rewrittenParagraphs.join('\n\n');

  const origSet = new Set(
    clean
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean),
  );
  const rewrittenTokens = rewritten.split(/(\s+)/);
  let totalWordCount = 0;
  let changedWordCount = 0;
  const diffTokens: DiffWordToken[] = rewrittenTokens.map((tok) => {
    if (/^\s+$/.test(tok)) return { text: tok, changed: false };
    totalWordCount += 1;
    const norm = tok.toLowerCase().replace(/[^a-z0-9]/g, '');
    const changed = norm.length > 0 && !origSet.has(norm);
    if (changed) changedWordCount += 1;
    return { text: tok, changed };
  });

  const origWords = clean.split(/\s+/).filter(Boolean).length;
  const changePct = totalWordCount > 0 ? Math.min(100, Math.round((changedWordCount / totalWordCount) * 100)) : 0;

  return {
    original: clean,
    rewritten,
    mode,
    originalWords: origWords,
    rewrittenWords: totalWordCount,
    changePct,
    diffTokens,
  };
}

/* ============================================================================
   7. GRAMMAR CHECKER (Spelling, Grammar, Agreement, Punctuation & Clarity)
   ============================================================================ */
export interface GrammarIssue {
  id: string;
  category: 'Spelling' | 'Grammar' | 'Punctuation' | 'Clarity';
  start: number;
  end: number;
  original: string;
  suggestion: string;
  explanation: string;
}

export interface GrammarCheckResult {
  issues: GrammarIssue[];
  correctedText: string;
  score: number;
  wordCount: number;
}

const TYPO_DICT: Record<string, string> = {
  teh: 'the',
  recieve: 'receive',
  recieved: 'received',
  definately: 'definitely',
  seperate: 'separate',
  occured: 'occurred',
  untill: 'until',
  becuase: 'because',
  becouse: 'because',
  thier: 'their',
  wierd: 'weird',
  acheive: 'achieve',
  grammer: 'grammar',
  writting: 'writing',
  langauge: 'language',
  enviroment: 'environment',
  goverment: 'government',
  sucessful: 'successful',
  neccessary: 'necessary',
  accomodate: 'accommodate',
  independant: 'independent',
  tommorow: 'tomorrow',
  calender: 'calendar',
  managment: 'management',
  bussiness: 'business',
  existance: 'existence',
  refered: 'referred',
  begining: 'beginning',
  freind: 'friend',
  beleive: 'believe',
  alot: 'a lot',
  doesnt: "doesn't",
  dont: "don't",
  cant: "can't",
  wont: "won't",
  didnt: "didn't",
  isnt: "isn't",
  arent: "aren't",
  wasnt: "wasn't",
  werent: "weren't",
  im: "I'm",
  ive: "I've",
  youre: "you're",
  theyre: "they're",
  wich: 'which',
  whitch: 'which',
  throught: 'through',
  arguement: 'argument',
  commited: 'committed',
  embarass: 'embarrass',
  foriegn: 'foreign',
  happend: 'happened',
  knowlege: 'knowledge',
  maintainance: 'maintenance',
  millenium: 'millennium',
  noticable: 'noticeable',
  persistant: 'persistent',
  posession: 'possession',
  priviledge: 'privilege',
  publically: 'publicly',
  recomend: 'recommend',
  rythm: 'rhythm',
  speach: 'speech',
  truely: 'truly',
  wellcome: 'welcome',
  usefull: 'useful',
  beautifull: 'beautiful',
  realy: 'really',
  peopel: 'people',
  freinds: 'friends',
  studing: 'studying',
  runing: 'running',
  stoped: 'stopped',
  planed: 'planned',
};

const GRAMMAR_RULES: Array<{
  regex: RegExp;
  category: GrammarIssue['category'];
  replace: (match: RegExpExecArray) => string;
  explanation: string;
}> = [
  {
    regex: /\b(he|she|it)\s+don't\b/gi,
    category: 'Grammar',
    replace: (m) => `${m[1]} doesn't`,
    explanation: 'Use "doesn\'t" with singular third-person subjects (he, she, it).',
  },
  {
    regex: /\b(they|we|you)\s+was\b/gi,
    category: 'Grammar',
    replace: (m) => `${m[1]} were`,
    explanation: 'Use plural verb "were" with they, we, or you.',
  },
  {
    regex: /\b(he|she|it)\s+have\b/gi,
    category: 'Grammar',
    replace: (m) => `${m[1]} has`,
    explanation: 'Use "has" with singular third-person subjects.',
  },
  {
    regex: /\b(should|could|would|might|must)\s+of\b/gi,
    category: 'Grammar',
    replace: (m) => `${m[1]} have`,
    explanation: 'Use "have" instead of "of" after modal verbs.',
  },
  {
    regex: /\bthere\s+is\s+(many|several|multiple|two|three|four|five)\b/gi,
    category: 'Grammar',
    replace: (m) => `there are ${m[1]}`,
    explanation: 'Use "there are" before plural quantities.',
  },
  {
    regex: /\ba\s+([aeiou][a-z]{2,})\b/gi,
    category: 'Grammar',
    replace: (m) => {
      const w = m[1].toLowerCase();
      if (/^(uni|use|user|one|euro|ubiq)/.test(w)) return m[0];
      return `${m[0][0] === 'A' ? 'An' : 'an'} ${m[1]}`;
    },
    explanation: 'Use "an" before words beginning with a vowel sound.',
  },
  {
    regex: /\byour\s+welcome\b/gi,
    category: 'Grammar',
    replace: (m) => preserveCase(m[0], "you're welcome"),
    explanation: 'Use the contraction "you\'re" (you are) instead of possessive "your".',
  },
  {
    regex: /\bmore\s+better\b/gi,
    category: 'Grammar',
    replace: (m) => preserveCase(m[0], 'much better'),
    explanation: 'Avoid double comparatives; use "much better" or "better".',
  },
  {
    regex: /\b([a-z]{2,})\s+\1\b/gi,
    category: 'Grammar',
    replace: (m) => m[1],
    explanation: 'Remove accidentally repeated word.',
  },
  {
    regex: /(?:^|\s)i(?=\s|[,.!?;:])/g,
    category: 'Punctuation',
    replace: (m) => m[0].replace('i', 'I'),
    explanation: 'Always capitalize the first-person pronoun "I".',
  },
  {
    regex: / {2,}/g,
    category: 'Punctuation',
    replace: () => ' ',
    explanation: 'Collapse extra spaces to a single space.',
  },
  {
    regex: /\s+([,.!?;:])/g,
    category: 'Punctuation',
    replace: (m) => m[1],
    explanation: 'Remove space before punctuation mark.',
  },
  {
    regex: /([.!?])\s+([a-z])/g,
    category: 'Punctuation',
    replace: (m) => `${m[1]} ${m[2].toUpperCase()}`,
    explanation: 'Capitalize the first letter of a new sentence.',
  },
  {
    regex: /\bin order to\b/gi,
    category: 'Clarity',
    replace: (m) => preserveCase(m[0], 'to'),
    explanation: 'Simplify wordy phrase "in order to" to "to".',
  },
  {
    regex: /\bdue to the fact that\b/gi,
    category: 'Clarity',
    replace: (m) => preserveCase(m[0], 'because'),
    explanation: 'Replace wordy phrase with concise "because".',
  },
  {
    regex: /\bvery unique\b/gi,
    category: 'Clarity',
    replace: (m) => preserveCase(m[0], 'unique'),
    explanation: '"Unique" is absolute and does not need "very".',
  },
];

export function checkGrammarReal(text: string): GrammarCheckResult {
  const issues: GrammarIssue[] = [];
  if (!text.trim()) {
    return { issues: [], correctedText: '', score: 100, wordCount: 0 };
  }

  // 1. Spelling scan
  const wordRegex = /\b([A-Za-z']+)\b/g;
  let wm: RegExpExecArray | null;
  while ((wm = wordRegex.exec(text)) !== null) {
    const raw = wm[1];
    const lower = raw.toLowerCase();
    const fix = TYPO_DICT[lower];
    if (fix) {
      const suggestion = preserveCase(raw, fix);
      if (suggestion !== raw) {
        issues.push({
          id: `sp-${wm.index}`,
          category: 'Spelling',
          start: wm.index,
          end: wm.index + raw.length,
          original: raw,
          suggestion,
          explanation: `Possible spelling error: "${raw}" -> "${suggestion}".`,
        });
      }
    }
  }

  // 2. Grammar, punctuation & clarity scan
  for (let rIdx = 0; rIdx < GRAMMAR_RULES.length; rIdx += 1) {
    const rule = GRAMMAR_RULES[rIdx];
    const re = new RegExp(rule.regex.source, rule.regex.flags);
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      const orig = m[0];
      const suggestion = rule.replace(m);
      if (suggestion !== orig) {
        issues.push({
          id: `gr-${rIdx}-${m.index}`,
          category: rule.category,
          start: m.index,
          end: m.index + orig.length,
          original: orig,
          suggestion,
          explanation: rule.explanation,
        });
      }
      if (m.index === re.lastIndex) re.lastIndex += 1;
    }
  }

  // Deduplicate overlapping spans (keep earliest / highest priority)
  issues.sort((a, b) => a.start - b.start || b.end - a.end);
  const nonOverlapping: GrammarIssue[] = [];
  let lastEnd = -1;
  for (const iss of issues) {
    if (iss.start >= lastEnd) {
      nonOverlapping.push(iss);
      lastEnd = iss.end;
    }
  }

  // Build fully corrected text
  let corrected = '';
  let cursor = 0;
  for (const iss of nonOverlapping) {
    corrected += text.slice(cursor, iss.start) + iss.suggestion;
    cursor = iss.end;
  }
  corrected += text.slice(cursor);

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  const penalty = Math.min(75, nonOverlapping.length * (wordCount < 30 ? 9 : 5));
  const score = Math.max(20, 100 - penalty);

  return {
    issues: nonOverlapping,
    correctedText: corrected,
    score,
    wordCount,
  };
}

/* ============================================================================
   10. PLAGIARISM CHECKER (Common Phrases, Published Stock Corpus & Repetition)
   ============================================================================ */
export interface PlagiarismSentenceMatch {
  sentence: string;
  matched: boolean;
  similarityPct: number;
  matchedPhrase: string | null;
  sourceLabel: string | null;
}

export interface PlagiarismReport {
  plagiarismPct: number;
  uniquePct: number;
  wordCount: number;
  matchedSentenceCount: number;
  totalSentences: number;
  sentences: PlagiarismSentenceMatch[];
}

const COMMON_PUBLISHED_PHRASES: Array<{ phrase: string; source: string }> = [
  { phrase: 'in today\'s fast-paced digital world', source: 'Common Web / Marketing Template' },
  { phrase: 'in today\'s fast-paced world', source: 'Common Web / Blog Template' },
  { phrase: 'artificial intelligence is transforming the way', source: 'Common Tech Article Phrase' },
  { phrase: 'climate change refers to long-term shifts in temperatures', source: 'Public Reference Definition (UN/Wikipedia)' },
  { phrase: 'the quick brown fox jumps over the lazy dog', source: 'Standard Pangram Reference' },
  { phrase: 'to be or not to be that is the question', source: 'Classic Literature (Shakespeare)' },
  { phrase: 'lorem ipsum dolor sit amet consectetur adipiscing elit', source: 'Standard Placeholder Corpus' },
  { phrase: 'photosynthesis is the process by which green plants', source: 'Common Biology Textbook Definition' },
  { phrase: 'mitochondria is the powerhouse of the cell', source: 'Common Science Reference Phrase' },
  { phrase: 'water boils at 100 degrees celsius at standard atmospheric pressure', source: 'Common Physics Textbook Statement' },
  { phrase: 'the internet has revolutionized the way we communicate', source: 'Common Essay Opening Phrase' },
  { phrase: 'machine learning is a subset of artificial intelligence', source: 'Common CS Reference Definition' },
  { phrase: 'search engine optimization is the process of improving', source: 'Common SEO Guide Definition' },
  { phrase: 'at the end of the day it is important to remember', source: 'Common Stock Blog Transition' },
  { phrase: 'in conclusion it can be clearly stated that', source: 'Common Academic Essay Boilerplate' },
  { phrase: 'plays a crucial role in modern society', source: 'Common Essay Cliché' },
  { phrase: 'one of the most important aspects of', source: 'Common Article Stock Phrase' },
  { phrase: 'has become an integral part of our daily lives', source: 'Common Web Essay Phrase' },
  { phrase: 'it is widely recognized that education is the key', source: 'Common Essay Template' },
  { phrase: 'the global economy is constantly evolving', source: 'Common Business Article Phrase' },
  { phrase: 'data is the new oil in the digital economy', source: 'Widely Quoted Tech Maxim' },
  { phrase: 'time is money and efficiency is the key to success', source: 'Common Business Cliché' },
  { phrase: 'customer satisfaction is our top priority', source: 'Standard Corporate Boilerplate' },
  { phrase: 'we are committed to providing the highest quality', source: 'Standard Corporate Mission Boilerplate' },
  { phrase: 'all rights reserved no part of this publication', source: 'Standard Copyright Notice' },
  { phrase: 'by using this website you agree to our terms', source: 'Standard Legal Boilerplate' },
  { phrase: 'supply and demand is an economic model of price determination', source: 'Common Economics Reference Definition' },
  { phrase: 'democracy is government of the people by the people for the people', source: 'Historical Speech Quote (Lincoln)' },
  { phrase: 'i think therefore i am', source: 'Classic Philosophy Quote (Descartes)' },
  { phrase: 'the only thing we have to fear is fear itself', source: 'Historical Speech Quote (FDR)' },
  { phrase: 'survival of the fittest', source: 'Common Evolutionary Phrase' },
  { phrase: 'knowledge is power', source: 'Classic Aphorism' },
  { phrase: 'prevention is better than cure', source: 'Common Proverb / Health Slogan' },
  { phrase: 'health is wealth', source: 'Common Proverb' },
  { phrase: 'practice makes perfect', source: 'Common Proverb' },
  { phrase: 'actions speak louder than words', source: 'Common Proverb' },
  { phrase: 'the mitochondria are membrane-bound cell organelles', source: 'Public Biology Reference (NIH)' },
  { phrase: 'gravity is a fundamental interaction which causes mutual attraction', source: 'Public Physics Reference (Wikipedia)' },
  { phrase: 'blockchain is a distributed ledger with growing lists of records', source: 'Public Tech Reference (Wikipedia)' },
  { phrase: 'cloud computing is the on-demand availability of computer system resources', source: 'Public Cloud Reference (Wikipedia)' },
];

function normalizeForMatch(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getWordShingles(words: string[], n: number): Set<string> {
  const out = new Set<string>();
  for (let i = 0; i <= words.length - n; i += 1) {
    out.add(words.slice(i, i + n).join(' '));
  }
  return out;
}

export function checkPlagiarismBasic(text: string): PlagiarismReport {
  const clean = text.trim();
  if (!clean) {
    return {
      plagiarismPct: 0,
      uniquePct: 100,
      wordCount: 0,
      matchedSentenceCount: 0,
      totalSentences: 0,
      sentences: [],
    };
  }

  const rawSentences = splitSentences(clean);
  const seenShingles = new Map<string, number>();
  const sentences: PlagiarismSentenceMatch[] = [];

  let totalWords = 0;
  let matchedWords = 0;

  for (const sentence of rawSentences) {
    const norm = normalizeForMatch(sentence);
    const words = norm.split(' ').filter(Boolean);
    totalWords += words.length;

    let bestSim = 0;
    let matchedPhrase: string | null = null;
    let sourceLabel: string | null = null;

    // 1. Check against known published/reference/stock phrases (exact substring OR >= 50% 3-gram overlap)
    const sentTri = getWordShingles(words, 3);
    for (const entry of COMMON_PUBLISHED_PHRASES) {
      const refNorm = normalizeForMatch(entry.phrase);
      if (norm.includes(refNorm)) {
        const cov = Math.min(100, Math.max(65, Math.round((refNorm.split(' ').length / Math.max(1, words.length)) * 100)));
        if (cov > bestSim) {
          bestSim = cov;
          matchedPhrase = entry.phrase;
          sourceLabel = entry.source;
        }
      } else if (sentTri.size > 0) {
        const refWords = refNorm.split(' ');
        const refTri = getWordShingles(refWords, 3);
        let overlap = 0;
        refTri.forEach((t) => {
          if (sentTri.has(t)) overlap += 1;
        });
        if (overlap >= 2) {
          const pct = Math.min(95, Math.round((overlap / Math.max(1, Math.min(sentTri.size, refTri.size))) * 100));
          if (pct > bestSim) {
            bestSim = pct;
            matchedPhrase = entry.phrase;
            sourceLabel = entry.source;
          }
        }
      }
    }

    // 2. Check for repeated 5-word blocks duplicated inside the same document
    const fiveGrams = getWordShingles(words, 5);
    let dupGrams = 0;
    fiveGrams.forEach((g) => {
      const count = seenShingles.get(g) || 0;
      if (count > 0) dupGrams += 1;
      seenShingles.set(g, count + 1);
    });
    if (dupGrams >= 1 && bestSim < 60) {
      bestSim = Math.max(bestSim, Math.min(85, 50 + dupGrams * 15));
      matchedPhrase = sentence.slice(0, 80);
      sourceLabel = 'Repeated / Duplicated Passage in Text';
    }

    const matched = bestSim >= 45;
    if (matched) {
      matchedWords += Math.round((words.length * bestSim) / 100);
    }

    sentences.push({
      sentence,
      matched,
      similarityPct: bestSim,
      matchedPhrase,
      sourceLabel,
    });
  }

  const plagiarismPct = totalWords > 0 ? Math.min(100, Math.round((matchedWords / totalWords) * 100)) : 0;
  const uniquePct = Math.max(0, 100 - plagiarismPct);

  return {
    plagiarismPct,
    uniquePct,
    wordCount: totalWords,
    matchedSentenceCount: sentences.filter((s) => s.matched).length,
    totalSentences: sentences.length,
    sentences,
  };
}
