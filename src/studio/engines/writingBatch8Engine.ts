// Pure deterministic Writing & SEO engine for Batch 8 tools
// Word Counter, Character Counter, Case Converter, SEO Titles, Meta Descriptions,
// Keyword Density, Readability (Flesch-Kincaid / Fog / ARI), Extractive Summarizer

export const ENGLISH_STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'as', 'at',
  'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by',
  'can', 'cannot', 'could', 'did', 'do', 'does', 'doing', 'down', 'during',
  'each', 'few', 'for', 'from', 'further',
  'had', 'has', 'have', 'having', 'he', 'her', 'here', 'hers', 'herself', 'him', 'himself', 'his', 'how',
  'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself',
  'just', 'me', 'more', 'most', 'my', 'myself',
  'no', 'nor', 'not', 'now', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'our', 'ours', 'ourselves', 'out', 'over', 'own',
  'same', 'she', 'should', 'so', 'some', 'such',
  'than', 'that', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'these', 'they', 'this', 'those', 'through', 'to', 'too',
  'under', 'until', 'up', 'very',
  'was', 'we', 'were', 'what', 'when', 'where', 'which', 'while', 'who', 'whom', 'why', 'will', 'with', 'would',
  'you', 'your', 'yours', 'yourself', 'yourselves',
]);

const MINOR_TITLE_WORDS = new Set([
  'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of', 'on', 'or', 'per', 'the', 'to', 'up', 'via', 'with',
]);

export function tokenizeWords(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  // Matches words including apostrophes/hyphens inside words, plus standalone numbers
  const matches = trimmed.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu);
  return matches ? matches : [];
}

export function splitSentences(text: string): string[] {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];
  const raw = normalized
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"“'(]|$)/)
    .map((s) => s.trim())
    .filter((s) => tokenizeWords(s).length > 0);
  return raw.length > 0 ? raw : [normalized];
}

export interface WordCounterStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  avgWordLength: number;
  readingTimeSec: number;
  speakingTimeSec: number;
  readingTimeLabel: string;
  speakingTimeLabel: string;
  topKeywords: Array<{ term: string; count: number; density: number }>;
}

export function formatDuration(seconds: number): string {
  if (seconds <= 0) return '0 sec';
  if (seconds < 60) return `${seconds} sec`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return rem === 0 ? `${mins} min` : `${mins} min ${rem} sec`;
}

export function analyzeWordStats(text: string): WordCounterStats {
  const wordsArr = tokenizeWords(text);
  const words = wordsArr.length;
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, '').length;
  const sentences = words === 0 ? 0 : splitSentences(text).length;
  const paragraphs = text
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean).length;
  const lines = text.length === 0 ? 0 : text.split(/\r?\n/).length;

  const totalLetters = wordsArr.reduce((acc, w) => acc + w.length, 0);
  const avgWordLength = words > 0 ? Number((totalLetters / words).toFixed(1)) : 0;

  const readingTimeSec = words === 0 ? 0 : Math.max(1, Math.round((words / 200) * 60));
  const speakingTimeSec = words === 0 ? 0 : Math.max(1, Math.round((words / 130) * 60));

  const freq = new Map<string, number>();
  for (const w of wordsArr) {
    const lw = w.toLowerCase();
    if (lw.length < 3 || ENGLISH_STOP_WORDS.has(lw)) continue;
    freq.set(lw, (freq.get(lw) || 0) + 1);
  }
  const topKeywords = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([term, count]) => ({
      term,
      count,
      density: words > 0 ? Number(((count / words) * 100).toFixed(2)) : 0,
    }));

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    lines,
    avgWordLength,
    readingTimeSec,
    speakingTimeSec,
    readingTimeLabel: formatDuration(readingTimeSec),
    speakingTimeLabel: formatDuration(speakingTimeSec),
    topKeywords,
  };
}

export interface CharacterCounterStats {
  withSpaces: number;
  withoutSpaces: number;
  spaces: number;
  letters: number;
  digits: number;
  punctuation: number;
  words: number;
  sentences: number;
  lines: number;
  bytesUtf8: number;
}

export function analyzeCharacterStats(text: string): CharacterCounterStats {
  const withSpaces = text.length;
  const withoutSpaces = text.replace(/\s/g, '').length;
  const spaces = withSpaces - withoutSpaces;
  const letters = (text.match(/\p{L}/gu) || []).length;
  const digits = (text.match(/\p{N}/gu) || []).length;
  const punctuation = Math.max(0, withoutSpaces - letters - digits);
  const words = tokenizeWords(text).length;
  const sentences = words === 0 ? 0 : splitSentences(text).length;
  const lines = text.length === 0 ? 0 : text.split(/\r?\n/).length;
  const bytesUtf8 = new TextEncoder().encode(text).length;

  return {
    withSpaces,
    withoutSpaces,
    spaces,
    letters,
    digits,
    punctuation,
    words,
    sentences,
    lines,
    bytesUtf8,
  };
}

export type CaseMode =
  | 'upper'
  | 'lower'
  | 'title'
  | 'sentence'
  | 'camel'
  | 'pascal'
  | 'snake'
  | 'kebab'
  | 'alternating'
  | 'inverse';

export function convertCaseText(text: string, mode: CaseMode): string {
  if (!text) return '';
  switch (mode) {
    case 'upper':
      return text.toUpperCase();
    case 'lower':
      return text.toLowerCase();
    case 'sentence':
      return text
        .toLowerCase()
        .replace(/(^\s*[a-z])|([.!?]\s+[a-z])|(\n\s*[a-z])/g, (m) => m.toUpperCase());
    case 'title': {
      return text
        .split(/(\r?\n)/)
        .map((segment) => {
          if (segment === '\n' || segment === '\r\n') return segment;
          const words = segment.split(/(\s+)/);
          const wordIndices = words
            .map((w, idx) => (/\S/.test(w) ? idx : -1))
            .filter((idx) => idx >= 0);
          const firstIdx = wordIndices[0];
          const lastIdx = wordIndices[wordIndices.length - 1];
          return words
            .map((part, idx) => {
              if (!/\S/.test(part)) return part;
              const lower = part.toLowerCase();
              const clean = lower.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
              if (idx !== firstIdx && idx !== lastIdx && MINOR_TITLE_WORDS.has(clean)) {
                return lower;
              }
              return lower.replace(/[a-z]/i, (ch) => ch.toUpperCase());
            })
            .join('');
        })
        .join('');
    }
    case 'camel': {
      return text
        .split(/\r?\n/)
        .map((line) => {
          const tokens = line
            .replace(/[^a-zA-Z0-9]+/g, ' ')
            .trim()
            .split(/\s+/)
            .filter(Boolean);
          return tokens
            .map((w, i) =>
              i === 0
                ? w.toLowerCase()
                : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(),
            )
            .join('');
        })
        .join('\n');
    }
    case 'pascal': {
      return text
        .split(/\r?\n/)
        .map((line) => {
          const tokens = line
            .replace(/[^a-zA-Z0-9]+/g, ' ')
            .trim()
            .split(/\s+/)
            .filter(Boolean);
          return tokens
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
            .join('');
        })
        .join('\n');
    }
    case 'snake': {
      return text
        .split(/\r?\n/)
        .map((line) =>
          line
            .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
            .replace(/[^a-zA-Z0-9]+/g, ' ')
            .trim()
            .toLowerCase()
            .replace(/\s+/g, '_'),
        )
        .join('\n');
    }
    case 'kebab': {
      return text
        .split(/\r?\n/)
        .map((line) =>
          line
            .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
            .replace(/[^a-zA-Z0-9]+/g, ' ')
            .trim()
            .toLowerCase()
            .replace(/\s+/g, '-'),
        )
        .join('\n');
    }
    case 'alternating': {
      let idx = 0;
      return Array.from(text)
        .map((ch) => {
          if (/[a-zA-Z]/.test(ch)) {
            const out = idx % 2 === 0 ? ch.toLowerCase() : ch.toUpperCase();
            idx += 1;
            return out;
          }
          return ch;
        })
        .join('');
    }
    case 'inverse':
      return Array.from(text)
        .map((ch) =>
          ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase(),
        )
        .join('');
  }
}

function trimAtWordBoundary(str: string, maxLen: number): string {
  const clean = str.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen).trim();
  const lastSpace = cut.lastIndexOf(' ');
  const candidate = lastSpace >= Math.floor(maxLen * 0.55) ? cut.slice(0, lastSpace).trim() : cut;
  return candidate.replace(/[\s\-:|,&/]+$/, '').trim();
}

function toTitlePhrase(raw: string): string {
  return convertCaseText(raw.trim(), 'title');
}

export interface SeoTitleSuggestion {
  title: string;
  angle: string;
  charCount: number;
  estPixels: number;
}

export function estimateGooglePixelWidth(text: string): number {
  // Approximate Arial 20px SERP title width in pixels (Google truncates around 580-600px)
  let px = 0;
  for (const ch of text) {
    if ('ilIj1|.,:!;\'"'.includes(ch)) px += 5;
    else if ('mwMW@'.includes(ch)) px += 15;
    else if (/[A-Z]/.test(ch)) px += 12;
    else if (ch === ' ') px += 5;
    else px += 9.5;
  }
  return Math.round(px);
}

export function generateSeoTitles(
  rawKeyword: string,
  rawBrand = '',
  tone: 'Balanced' | 'Action' | 'Guide' | 'Commercial' = 'Balanced',
  seed = 0,
): SeoTitleSuggestion[] {
  const MAX_LEN = 59; // Strictly under 60 chars!
  const year = new Date().getFullYear();
  const kwFull = toTitlePhrase(rawKeyword || 'SEO Strategy');
  const brand = rawBrand.trim().slice(0, 14);
  const brandSuffix = brand ? ` | ${brand}` : '';

  const kwShort = trimAtWordBoundary(kwFull, 28);
  const kwMed = trimAtWordBoundary(kwFull, 34);

  const templates: Array<{ angle: string; make: (k: string, ks: string, bs: string) => string }> = [
    { angle: 'Complete Guide', make: (k, ks, bs) => `${ks}: Complete ${year} Guide${bs}` },
    { angle: 'Listicle', make: (_, ks, bs) => `7 Proven ${ks} Tips That Work${bs}` },
    { angle: 'How-To', make: (_, ks, bs) => `How to Master ${ks} Step by Step${bs}` },
    { angle: 'Best Of', make: (_, ks, bs) => `Best ${ks} Strategies for ${year}${bs}` },
    { angle: 'Beginner', make: (_, ks, bs) => `${ks} for Beginners: Fast Start${bs}` },
    { angle: 'Checklist', make: (_, ks, bs) => `${ks} Checklist: Avoid 5 Mistakes${bs}` },
    { angle: 'Comparison', make: (_, ks, bs) => `${ks}: What Actually Works Now${bs}` },
    { angle: 'Fast Results', make: (_, ks, bs) => `Better ${ks} Results in Minutes${bs}` },
    { angle: 'Tools & Tips', make: (_, ks, bs) => `Top ${ks} Tools & Free Templates${bs}` },
    { angle: 'FAQ & Facts', make: (_, ks, bs) => `${ks} Explained Simply (${year})${bs}` },
  ];

  const tonePrefix: Record<typeof tone, string[]> = {
    Balanced: ['', '', '', '', '', '', '', '', '', ''],
    Action: ['Try ', 'Start ', 'Use ', 'Get ', 'Boost ', 'Fix ', 'Win ', 'Build ', 'Grow ', 'Learn '],
    Guide: ['Guide: ', 'Learn ', '', 'Deep Dive: ', '', 'Full ', '', 'Smart ', 'Easy ', ''],
    Commercial: ['Free ', 'Top ', 'Best ', 'Pro ', 'Save: ', '2026 ', 'Trusted ', 'Fast ', 'Compare ', 'Smart '],
  };

  return templates.map((_, idx) => {
    const t = templates[(idx + seed) % templates.length];
    const pref = tonePrefix[tone][idx] || '';
    let candidate = `${pref}${t.make(kwMed, kwShort, brandSuffix)}`.replace(/\s+/g, ' ').trim();

    if (candidate.length > MAX_LEN && brandSuffix) {
      candidate = `${pref}${t.make(kwMed, kwShort, '')}`.replace(/\s+/g, ' ').trim();
    }
    if (candidate.length > MAX_LEN) {
      const tighterKw = trimAtWordBoundary(kwFull, 20);
      candidate = `${pref}${t.make(tighterKw, tighterKw, '')}`.replace(/\s+/g, ' ').trim();
    }
    if (candidate.length > MAX_LEN) {
      candidate = trimAtWordBoundary(candidate, MAX_LEN);
    }

    return {
      title: candidate,
      angle: t.angle,
      charCount: candidate.length,
      estPixels: estimateGooglePixelWidth(candidate),
    };
  });
}

export interface MetaDescriptionSuggestion {
  description: string;
  angle: string;
  charCount: number;
}

export function generateMetaDescriptions(
  rawKeyword: string,
  rawBrand = '',
  cta = 'Try it free today',
  seed = 0,
): MetaDescriptionSuggestion[] {
  const MAX_LEN = 158; // Strictly under 160 chars!
  const year = new Date().getFullYear();
  const kw = trimAtWordBoundary(rawKeyword.trim() || 'SEO optimization', 42);
  const brand = rawBrand.trim().slice(0, 18);
  const brandLead = brand ? ` with ${brand}` : '';
  const cleanCta = trimAtWordBoundary(cta.trim() || 'Get started free', 26);

  const templates: Array<{ angle: string; text: string }> = [
    {
      angle: 'Action & Benefit',
      text: `Master ${kw}${brandLead} using proven steps, clear examples, and practical checklists updated for ${year}. ${cleanCta}.`,
    },
    {
      angle: 'Problem -> Solution',
      text: `Struggling with ${kw}? Follow this clear, no-fluff guide to get faster results without guesswork${brandLead}. ${cleanCta}.`,
    },
    {
      angle: 'Step-by-Step Guide',
      text: `Learn how ${kw} works step by step. Compare top methods, avoid costly mistakes, and boost results today. ${cleanCta}.`,
    },
    {
      angle: 'Checklist & Stats',
      text: `Explore our complete ${kw} checklist for ${year}. Actionable tips, real benchmarks, and templates ready to use${brandLead}.`,
    },
    {
      angle: 'Beginner Friendly',
      text: `New to ${kw}? Get a simple breakdown of key rules, tools, and quick wins you can apply in minutes${brandLead}. ${cleanCta}.`,
    },
    {
      angle: 'Comparison Focus',
      text: `Compare the best ${kw} options side by side. See pros, cons, and expert picks tailored for ${year}. ${cleanCta}.`,
    },
    {
      angle: 'Fast Results',
      text: `Save hours on ${kw} with tested workflows and ready-to-copy templates${brandLead}. Built for accuracy and speed. ${cleanCta}.`,
    },
    {
      angle: 'Expert Insights',
      text: `Discover what actually drives ${kw} success in ${year}. Practical tactics backed by real-world examples${brandLead}.`,
    },
    {
      angle: 'Free Resource',
      text: `Access free ${kw} tools, examples, and step-by-step advice with zero signup required${brandLead}. ${cleanCta}.`,
    },
    {
      angle: 'FAQ Summary',
      text: `Everything you need to know about ${kw}: definitions, formulas, common mistakes, and best practices for ${year}. ${cleanCta}.`,
    },
  ];

  return templates.map((_, idx) => {
    const item = templates[(idx + seed) % templates.length];
    let desc = item.text.replace(/\s+/g, ' ').trim();
    if (desc.length > MAX_LEN) {
      desc = trimAtWordBoundary(desc, MAX_LEN - 1) + '.';
    }
    return {
      description: desc,
      angle: item.angle,
      charCount: desc.length,
    };
  });
}

export interface KeywordPhraseRow {
  phrase: string;
  count: number;
  density: number;
}

export interface KeywordDensityResult {
  totalWords: number;
  uniqueWords: number;
  targetKeyword: string;
  targetCount: number;
  targetDensity: number;
  targetStatus: 'None' | 'Underused' | 'Optimal' | 'High' | 'Stuffing';
  oneWord: KeywordPhraseRow[];
  twoWord: KeywordPhraseRow[];
  threeWord: KeywordPhraseRow[];
}

export function analyzeKeywordDensity(text: string, rawTargetKeyword: string): KeywordDensityResult {
  const words = tokenizeWords(text).map((w) => w.toLowerCase());
  const totalWords = words.length;
  const uniqueWords = new Set(words).size;

  const targetTokens = tokenizeWords(rawTargetKeyword).map((w) => w.toLowerCase());
  const targetKeyword = targetTokens.join(' ');
  let targetCount = 0;

  if (targetTokens.length > 0 && totalWords >= targetTokens.length) {
    for (let i = 0; i <= words.length - targetTokens.length; i++) {
      let match = true;
      for (let j = 0; j < targetTokens.length; j++) {
        if (words[i + j] !== targetTokens[j]) {
          match = false;
          break;
        }
      }
      if (match) {
        targetCount += 1;
      }
    }
  }

  const targetDensity =
    totalWords > 0 && targetTokens.length > 0
      ? Number((((targetCount * targetTokens.length) / totalWords) * 100).toFixed(2))
      : 0;

  let targetStatus: KeywordDensityResult['targetStatus'] = 'None';
  if (targetKeyword) {
    if (targetDensity === 0 || targetDensity < 0.5) targetStatus = 'Underused';
    else if (targetDensity <= 2.5) targetStatus = 'Optimal';
    else if (targetDensity <= 3.5) targetStatus = 'High';
    else targetStatus = 'Stuffing';
  }

  const buildNgrams = (n: number): KeywordPhraseRow[] => {
    const map = new Map<string, number>();
    for (let i = 0; i <= words.length - n; i++) {
      const slice = words.slice(i, i + n);
      if (n === 1) {
        if (slice[0].length < 3 || ENGLISH_STOP_WORDS.has(slice[0])) continue;
      } else {
        if (slice.every((w) => ENGLISH_STOP_WORDS.has(w))) continue;
        if (ENGLISH_STOP_WORDS.has(slice[0]) || ENGLISH_STOP_WORDS.has(slice[slice.length - 1])) continue;
      }
      const phrase = slice.join(' ');
      map.set(phrase, (map.get(phrase) || 0) + 1);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 12)
      .map(([phrase, count]) => ({
        phrase,
        count,
        density: totalWords > 0 ? Number((((count * n) / totalWords) * 100).toFixed(2)) : 0,
      }));
  };

  return {
    totalWords,
    uniqueWords,
    targetKeyword,
    targetCount,
    targetDensity,
    targetStatus,
    oneWord: buildNgrams(1),
    twoWord: buildNgrams(2),
    threeWord: buildNgrams(3),
  };
}

export function countSyllablesInWord(rawWord: string): number {
  const word = rawWord.toLowerCase().replace(/[^a-z]/g, '');
  if (!word) return 0;
  if (word.length <= 3) return 1;

  let cleaned = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  cleaned = cleaned.replace(/^y/, '');
  const vowelGroups = cleaned.match(/[aeiouy]{1,2}/g);
  const count = vowelGroups ? vowelGroups.length : 1;
  return Math.max(1, count);
}

export interface ReadabilitySentenceFlag {
  text: string;
  wordCount: number;
  level: 'ok' | 'hard' | 'very-hard';
  hasPassive: boolean;
}

export interface ReadabilityResult {
  words: number;
  sentences: number;
  syllables: number;
  complexWords: number;
  avgWordsPerSentence: number;
  avgSyllablesPerWord: number;
  fleschReadingEase: number;
  fleschKincaidGrade: number;
  gunningFogIndex: number;
  ariScore: number;
  readingLevelLabel: string;
  audienceLabel: string;
  passiveCount: number;
  hardSentenceCount: number;
  veryHardSentenceCount: number;
  sentenceFlags: ReadabilitySentenceFlag[];
}

const PASSIVE_VOICE_RE = /\b(am|is|are|was|were|be|been|being)\s+([a-z]+ed|built|done|driven|eaten|found|given|known|made|paid|put|read|run|said|seen|sent|shown|spoken|taken|told|understood|written)\b/i;

export function analyzeReadability(text: string): ReadabilityResult {
  const wordsArr = tokenizeWords(text);
  const words = wordsArr.length;
  const sentencesArr = words === 0 ? [] : splitSentences(text);
  const sentences = Math.max(1, sentencesArr.length);

  if (words === 0) {
    return {
      words: 0,
      sentences: 0,
      syllables: 0,
      complexWords: 0,
      avgWordsPerSentence: 0,
      avgSyllablesPerWord: 0,
      fleschReadingEase: 0,
      fleschKincaidGrade: 0,
      gunningFogIndex: 0,
      ariScore: 0,
      readingLevelLabel: 'Enter text to analyze',
      audienceLabel: '—',
      passiveCount: 0,
      hardSentenceCount: 0,
      veryHardSentenceCount: 0,
      sentenceFlags: [],
    };
  }

  let syllables = 0;
  let complexWords = 0;
  let totalWordChars = 0;

  for (const w of wordsArr) {
    const syl = countSyllablesInWord(w);
    syllables += syl;
    totalWordChars += w.replace(/[^a-zA-Z0-9]/g, '').length;
    if (syl >= 3 && !/(?:ed|es|ing)$/i.test(w)) {
      complexWords += 1;
    }
  }

  const avgWordsPerSentence = words / sentences;
  const avgSyllablesPerWord = syllables / words;

  const fleschRaw = 206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord;
  const fleschReadingEase = Number(Math.max(0, Math.min(100, fleschRaw)).toFixed(1));

  const fkGradeRaw = 0.39 * avgWordsPerSentence + 11.8 * avgSyllablesPerWord - 15.59;
  const fleschKincaidGrade = Number(Math.max(1, Math.min(18, fkGradeRaw)).toFixed(1));

  const gunningFogRaw = 0.4 * (avgWordsPerSentence + 100 * (complexWords / words));
  const gunningFogIndex = Number(Math.max(1, Math.min(20, gunningFogRaw)).toFixed(1));

  const ariRaw = 4.71 * (totalWordChars / words) + 0.5 * avgWordsPerSentence - 21.43;
  const ariScore = Number(Math.max(1, Math.min(18, ariRaw)).toFixed(1));

  let readingLevelLabel = 'Standard';
  let audienceLabel = '8th – 9th Grade (General Web)';
  if (fleschReadingEase >= 90) {
    readingLevelLabel = 'Very Easy';
    audienceLabel = '5th Grade (10–11 yrs)';
  } else if (fleschReadingEase >= 80) {
    readingLevelLabel = 'Easy';
    audienceLabel = '6th Grade (Conversational)';
  } else if (fleschReadingEase >= 70) {
    readingLevelLabel = 'Fairly Easy';
    audienceLabel = '7th Grade (Clear Blog Copy)';
  } else if (fleschReadingEase >= 60) {
    readingLevelLabel = 'Standard';
    audienceLabel = '8th – 9th Grade (Ideal for SEO)';
  } else if (fleschReadingEase >= 50) {
    readingLevelLabel = 'Fairly Difficult';
    audienceLabel = '10th – 12th Grade (High School)';
  } else if (fleschReadingEase >= 30) {
    readingLevelLabel = 'Difficult';
    audienceLabel = 'College / Professional';
  } else {
    readingLevelLabel = 'Very Difficult';
    audienceLabel = 'Graduate / Technical Academic';
  }

  let passiveCount = 0;
  let hardSentenceCount = 0;
  let veryHardSentenceCount = 0;

  const sentenceFlags: ReadabilitySentenceFlag[] = sentencesArr.map((s) => {
    const wc = tokenizeWords(s).length;
    const hasPassive = PASSIVE_VOICE_RE.test(s);
    if (hasPassive) passiveCount += 1;
    let level: ReadabilitySentenceFlag['level'] = 'ok';
    if (wc >= 28) {
      level = 'very-hard';
      veryHardSentenceCount += 1;
    } else if (wc >= 20) {
      level = 'hard';
      hardSentenceCount += 1;
    }
    return { text: s, wordCount: wc, level, hasPassive };
  });

  return {
    words,
    sentences: sentencesArr.length,
    syllables,
    complexWords,
    avgWordsPerSentence: Number(avgWordsPerSentence.toFixed(1)),
    avgSyllablesPerWord: Number(avgSyllablesPerWord.toFixed(2)),
    fleschReadingEase,
    fleschKincaidGrade,
    gunningFogIndex,
    ariScore,
    readingLevelLabel,
    audienceLabel,
    passiveCount,
    hardSentenceCount,
    veryHardSentenceCount,
    sentenceFlags,
  };
}

const CUE_WORDS = new Set([
  'important', 'key', 'significant', 'major', 'primary', 'essential', 'critical', 'result', 'results',
  'conclusion', 'summary', 'therefore', 'however', 'because', 'shows', 'found', 'study', 'research',
  'percent', 'million', 'billion', 'growth', 'increase', 'reduce', 'improve', 'benefit', 'strategy',
]);

export interface ExtractiveSummaryResult {
  summaryText: string;
  selectedSentences: string[];
  originalWords: number;
  summaryWords: number;
  originalSentences: number;
  summarySentences: number;
  reductionPct: number;
}

export function extractiveSummarize(
  text: string,
  ratioPct: number,
  format: 'paragraph' | 'bullets',
): ExtractiveSummaryResult {
  const sentences = splitSentences(text);
  const originalWords = tokenizeWords(text).length;

  if (sentences.length === 0 || originalWords === 0) {
    return {
      summaryText: '',
      selectedSentences: [],
      originalWords: 0,
      summaryWords: 0,
      originalSentences: 0,
      summarySentences: 0,
      reductionPct: 0,
    };
  }

  if (sentences.length <= 2) {
    const out = format === 'bullets' ? sentences.map((s) => `• ${s}`).join('\n') : sentences.join(' ');
    return {
      summaryText: out,
      selectedSentences: sentences,
      originalWords,
      summaryWords: tokenizeWords(out).length,
      originalSentences: sentences.length,
      summarySentences: sentences.length,
      reductionPct: 0,
    };
  }

  // Compute global TF and document-sentence IDF across sentences
  const tf = new Map<string, number>();
  const df = new Map<string, number>();
  const sentenceTokens = sentences.map((s) => {
    const toks = tokenizeWords(s)
      .map((w) => w.toLowerCase())
      .filter((w) => w.length >= 3 && !ENGLISH_STOP_WORDS.has(w));
    const uniqueInSent = new Set(toks);
    for (const t of toks) tf.set(t, (tf.get(t) || 0) + 1);
    for (const u of uniqueInSent) df.set(u, (df.get(u) || 0) + 1);
    return toks;
  });

  const maxTf = Math.max(1, ...Array.from(tf.values()));
  const totalSents = sentences.length;

  const scored = sentences.map((s, idx) => {
    const toks = sentenceTokens[idx];
    const wordLen = tokenizeWords(s).length;

    // 1. Normalized TF-IDF importance score
    let tfidfScore = 0;
    for (const t of toks) {
      const normTf = (tf.get(t) || 0) / maxTf;
      const idf = Math.log(1 + totalSents / (1 + (df.get(t) || 1))) + 0.5;
      tfidfScore += normTf * idf;
    }
    const avgTfidf = toks.length > 0 ? tfidfScore / Math.sqrt(toks.length) : 0;

    // 2. Positional salience (first sentence & concluding sentence carry thesis/summary)
    const positionBonus =
      idx === 0 ? 1.35 : idx === 1 ? 0.5 : idx === totalSents - 1 ? 0.65 : 0;

    // 3. Cue phrase & numeric evidence bonus
    const cueHits = toks.filter((t) => CUE_WORDS.has(t)).length;
    const hasNumber = /\d/.test(s) ? 0.35 : 0;

    // 4. Length sweet-spot penalty (avoid ultra-short fragments or run-ons)
    const lengthFactor = wordLen < 6 ? 0.55 : wordLen > 45 ? 0.8 : 1.0;

    const totalScore = (avgTfidf + positionBonus + cueHits * 0.25 + hasNumber) * lengthFactor;
    return { idx, sentence: s, score: totalScore };
  });

  const clampedRatio = Math.max(15, Math.min(75, ratioPct)) / 100;
  const targetCount = Math.max(1, Math.min(sentences.length - 1, Math.round(sentences.length * clampedRatio)));

  const picked = scored
    .slice()
    .sort((a, b) => b.score - a.score)
    .slice(0, targetCount)
    .sort((a, b) => a.idx - b.idx)
    .map((item) => item.sentence);

  const summaryText =
    format === 'bullets' ? picked.map((s) => `• ${s}`).join('\n') : picked.join(' ');
  const summaryWords = tokenizeWords(summaryText).length;
  const reductionPct =
    originalWords > 0 ? Math.max(0, Math.round(((originalWords - summaryWords) / originalWords) * 100)) : 0;

  return {
    summaryText,
    selectedSentences: picked,
    originalWords,
    summaryWords,
    originalSentences: sentences.length,
    summarySentences: picked.length,
    reductionPct,
  };
}
