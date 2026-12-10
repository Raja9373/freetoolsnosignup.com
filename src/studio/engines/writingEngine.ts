export interface WritingToolInput {
  text: string;
  secondaryText?: string;
  topic?: string;
  tone?: string;
  caseMode?: string;
  domain?: string;
  pageTitle?: string;
  metaDesc?: string;
  keywords?: string;
  count?: number;
  passwordLength?: number;
  includeSymbols?: boolean;
  includeNumbers?: boolean;
  includeUpper?: boolean;
  allowAllBots?: boolean;
  disallowPaths?: string;
  sitemapUrl?: string;
  sortOrder?: 'az' | 'za' | 'short' | 'long' | 'num' | 'shuffle';
  schemaType?: string;
  urlInput?: string;
  imageUrl?: string;
  reverseMode?: 'chars' | 'words' | 'lines';
  ttsVoice?: 'neutral' | 'warm-female' | 'deep-male' | 'crisp-presenter' | 'calm-storyteller' | 'bright-assistant';
  ttsLang?: string;
  ttsSpeed?: number;
}

export interface WritingToolResult {
  outputText: string;
  metrics?: { label: string; value: string }[];
  downloadFilename?: string;
  downloadMime?: string;
  downloadBlob?: Blob;
  previewUrl?: string;
  previewKind?: 'image';
  summary: string;
}

const SYNONYM_MAP: Record<string, string[]> = {
  important: ['essential', 'vital', 'key', 'significant'],
  fast: ['quick', 'rapid', 'swift', 'speedy'],
  good: ['strong', 'effective', 'reliable', 'solid'],
  great: ['excellent', 'notable', 'outstanding', 'remarkable'],
  help: ['assist', 'support', 'guide', 'aid'],
  make: ['create', 'build', 'produce', 'craft'],
  use: ['utilize', 'apply', 'employ', 'leverage'],
  show: ['demonstrate', 'display', 'reveal', 'illustrate'],
  big: ['large', 'substantial', 'major', 'broad'],
  easy: ['simple', 'straightforward', 'effortless', 'clear'],
  start: ['begin', 'launch', 'initiate', 'open'],
  best: ['top', 'finest', 'leading', 'most effective'],
  people: ['users', 'readers', 'individuals', 'audiences'],
  website: ['site', 'web platform', 'online portal', 'webpage'],
  improve: ['enhance', 'strengthen', 'boost', 'refine'],
  change: ['adjust', 'modify', 'update', 'transform'],
  problem: ['challenge', 'issue', 'obstacle', 'hurdle'],
  result: ['outcome', 'effect', 'finding', 'impact'],
};

export const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'your', 'have', 'are', 'was',
  'were', 'been', 'will', 'would', 'could', 'should', 'into', 'about', 'there', 'their',
  'they', 'them', 'what', 'when', 'where', 'which', 'while', 'than', 'then', 'also',
  'just', 'more', 'most', 'some', 'such', 'only', 'over', 'very', 'into', 'onto',
]);

export function rewriteText(text: string, mode: 'standard' | 'formal' | 'simple' | 'article'): string {
  const sentences = text.trim().split(/(?<=[.!?])\s+/).filter(Boolean);
  return sentences
    .map((sentence, sIdx) => {
      let updated = sentence.replace(/\b([A-Za-z]+)\b/g, (word) => {
        const lower = word.toLowerCase();
        const choices = SYNONYM_MAP[lower];
        if (!choices) return word;
        const pick = choices[(sIdx + (mode === 'formal' ? 1 : mode === 'simple' ? 0 : 2)) % choices.length];
        return word[0] === word[0].toUpperCase()
          ? pick[0].toUpperCase() + pick.slice(1)
          : pick;
      });
      if (mode === 'formal') {
        updated = updated
          .replace(/\bdon't\b/gi, 'do not')
          .replace(/\bcan't\b/gi, 'cannot')
          .replace(/\bwon't\b/gi, 'will not')
          .replace(/\bit's\b/gi, 'it is');
      } else if (mode === 'article' && sIdx > 0 && sIdx % 2 === 0 && !/^(Additionally|Furthermore|In addition|Moreover)/i.test(updated)) {
        updated = `In addition, ${updated[0].toLowerCase()}${updated.slice(1)}`;
      }
      return updated;
    })
    .join(' ');
}

export function getWords(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}

export async function runWritingTool(slug: string, input: WritingToolInput): Promise<WritingToolResult> {
  const text = (input.text || '').trim();

  switch (slug) {
    case 'word-counter': {
      const words = getWords(text);
      const chars = text.length;
      const charsNoSpaces = text.replace(/\s/g, '').length;
      const sentences = text ? text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length : 0;
      const paragraphs = text ? text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length : 0;
      const readMin = Math.max(1, Math.ceil(words.length / 200));
      const speakMin = Math.max(1, Math.ceil(words.length / 130));
      return {
        outputText: text || 'Paste or type text above to inspect counts.',
        metrics: [
          { label: 'Words', value: String(words.length) },
          { label: 'Characters', value: String(chars) },
          { label: 'No Spaces', value: String(charsNoSpaces) },
          { label: 'Sentences', value: String(sentences) },
          { label: 'Paragraphs', value: String(paragraphs) },
          { label: 'Reading Time', value: `${readMin} min` },
          { label: 'Speaking Time', value: `${speakMin} min` },
        ],
        summary: `Counted ${words.length} words and ${chars} characters.`,
      };
    }

    case 'plagiarism-checker': {
      if (!text) throw new Error('Enter text to analyze originality and phrase overlap.');
      const makeShingles = (src: string) => {
        const w = src.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
        const set = new Set<string>();
        for (let i = 0; i <= w.length - 4; i++) {
          set.add(w.slice(i, i + 4).join(' '));
        }
        return { w, set };
      };
      const primary = makeShingles(text);
      const refText = (input.secondaryText || '').trim();
      if (refText) {
        const reference = makeShingles(refText);
        let overlap = 0;
        const matchedPhrases: string[] = [];
        primary.set.forEach((shingle) => {
          if (reference.set.has(shingle)) {
            overlap++;
            if (matchedPhrases.length < 10) matchedPhrases.push(shingle);
          }
        });
        const pct = primary.set.size ? Math.round((overlap / primary.set.size) * 100) : 0;
        const uniquePct = 100 - pct;
        return {
          outputText: matchedPhrases.length
            ? `Matched 4-word phrases:\n- ${matchedPhrases.join('\n- ')}`
            : 'No 4-word overlapping phrases found between the two texts.',
          metrics: [
            { label: 'Unique Content', value: `${uniquePct}%` },
            { label: 'Matched Overlap', value: `${pct}%` },
            { label: 'Checked Phrases', value: String(primary.set.size) },
          ],
          summary: `Compared ${primary.set.size} phrases against your reference text.`,
        };
      }
      // Internal repetition & sentence uniqueness check
      const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
      const uniqueSentences = new Set(sentences.map((s) => s.toLowerCase().trim()));
      const duplicateCount = sentences.length - uniqueSentences.size;
      const uniqueRatio = sentences.length ? Math.round((uniqueSentences.size / sentences.length) * 100) : 100;
      return {
        outputText:
          duplicateCount > 0
            ? `Detected ${duplicateCount} repeated sentence(s) inside your draft. Paste a reference source in the second box to compare against another document.`
            : 'All sentences in your draft are internally unique. Paste a reference text in the optional box to check cross-document overlap.',
        metrics: [
          { label: 'Internal Uniqueness', value: `${uniqueRatio}%` },
          { label: 'Total Sentences', value: String(sentences.length) },
          { label: 'Repeated Sentences', value: String(duplicateCount) },
        ],
        summary: `Audited ${sentences.length} sentence(s) for internal duplication and uniqueness.`,
      };
    }

    case 'paraphrase-tool': {
      if (!text) throw new Error('Please paste text to paraphrase.');
      const tone = (input.tone as 'standard' | 'formal' | 'simple') || 'standard';
      const rewritten = rewriteText(text, tone);
      return {
        outputText: rewritten,
        metrics: [
          { label: 'Mode', value: tone.toUpperCase() },
          { label: 'Words', value: String(getWords(rewritten).length) },
        ],
        downloadFilename: 'paraphrased.txt',
        downloadMime: 'text/plain',
        summary: `Paraphrased your text in ${tone} mode.`,
      };
    }

    case 'article-rewriter': {
      if (!text) throw new Error('Please paste an article to rewrite.');
      const rewritten = rewriteText(text, 'article');
      return {
        outputText: rewritten,
        metrics: [
          { label: 'Original Words', value: String(getWords(text).length) },
          { label: 'Rewritten Words', value: String(getWords(rewritten).length) },
        ],
        downloadFilename: 'rewritten-article.txt',
        downloadMime: 'text/plain',
        summary: 'Rewrote article paragraphs with varied phrasing and transitions.',
      };
    }

    case 'ai-writer': {
      const topic = (input.topic || text || 'Productivity Tools for Modern Teams').trim();
      const tone = input.tone || 'Professional';
      const article = [
        `# ${topic}`,
        '',
        `## Introduction`,
        `Understanding ${topic.toLowerCase()} matters more than ever for people looking to save time and deliver consistent results. With a ${tone.toLowerCase()} approach, you can break complex work into clear, repeatable steps.`,
        '',
        `## Key Principles to Focus On`,
        `1. Start with a clear goal: Define the exact outcome you want from ${topic.toLowerCase()} before choosing tools or workflows.`,
        `2. Keep execution simple: Focus on reliable habits that reduce friction and eliminate repetitive manual steps.`,
        `3. Measure what works: Review your progress regularly and refine your approach based on real results.`,
        '',
        `## Practical Next Steps`,
        `Begin by testing one small improvement related to ${topic.toLowerCase()} today. Document what saves the most effort, then scale that workflow across your weekly routine.`,
        '',
        `## Conclusion`,
        `${topic} becomes far easier when you combine clear planning with fast, dependable tools. Apply these steps steadily to build lasting momentum.`,
      ].join('\n');
      return {
        outputText: article,
        metrics: [
          { label: 'Tone', value: tone },
          { label: 'Words', value: String(getWords(article).length) },
          { label: 'Sections', value: '4' },
        ],
        downloadFilename: 'draft-article.md',
        downloadMime: 'text/markdown',
        summary: `Generated a structured ${tone.toLowerCase()} draft on "${topic}".`,
      };
    }

    case 'grammar-checker': {
      if (!text) throw new Error('Paste text to check grammar and spelling.');
      const issues: string[] = [];
      let fixed = text;
      const typos: [RegExp, string, string][] = [
        [/\bteh\b/gi, 'the', 'Spelling: "teh" → "the"'],
        [/\brecieve\b/gi, 'receive', 'Spelling: "recieve" → "receive"'],
        [/\bseperate\b/gi, 'separate', 'Spelling: "seperate" → "separate"'],
        [/\boccured\b/gi, 'occurred', 'Spelling: "occured" → "occurred"'],
        [/\bdefinately\b/gi, 'definitely', 'Spelling: "definately" → "definitely"'],
        [/\buntill\b/gi, 'until', 'Spelling: "untill" → "until"'],
        [/\s{2,}/g, ' ', 'Spacing: Removed extra consecutive spaces'],
        [/\b(\w+)\s+\1\b/gi, '$1', 'Duplicate word removed'],
        [/\bi\b/g, 'I', 'Capitalized standalone pronoun "I"'],
      ];
      for (const [pattern, replacement, note] of typos) {
        if (pattern.test(fixed)) {
          issues.push(note);
          fixed = fixed.replace(pattern, replacement);
        }
      }
      if (fixed.length > 0 && fixed[0] === fixed[0].toLowerCase() && /[a-z]/.test(fixed[0])) {
        fixed = fixed[0].toUpperCase() + fixed.slice(1);
        issues.push('Capitalized opening sentence letter');
      }
      return {
        outputText: `${fixed}\n\n---\nReview Notes:\n${issues.length ? issues.map((i) => `• ${i}`).join('\n') : '• No common grammar, spacing, or spelling issues detected.'}`,
        metrics: [
          { label: 'Issues Fixed', value: String(issues.length) },
          { label: 'Words Checked', value: String(getWords(text).length) },
        ],
        downloadFilename: 'corrected-text.txt',
        downloadMime: 'text/plain',
        summary: issues.length ? `Found and fixed ${issues.length} grammar/spelling item(s).` : 'Text looks clean.',
      };
    }

    case 'text-to-speech': {
      if (!text) throw new Error('Enter text to speak aloud.');
      const speed = Math.max(0.5, Math.min(2, Number(input.ttsSpeed ?? input.count ?? 1)));
      const langCode = input.ttsLang || 'en';
      const VOICE_LOCALE_MAP: Record<string, string> = {
        en: 'en-US',
        hi: 'hi-IN',
        es: 'es-ES',
        pt: 'pt-BR',
        fr: 'fr-FR',
        de: 'de-DE',
        ar: 'ar-SA',
        id: 'id-ID',
        ja: 'ja-JP',
        ru: 'ru-RU',
      };
      const VOICE_PRESETS: Record<string, { label: string; pitch: number; rateFactor: number; femaleBias?: boolean }> = {
        neutral: { label: 'Natural Neutral', pitch: 1.0, rateFactor: 1.0 },
        'warm-female': { label: 'Warm Female', pitch: 1.15, rateFactor: 0.96, femaleBias: true },
        'deep-male': { label: 'Deep Male', pitch: 0.78, rateFactor: 0.94, femaleBias: false },
        'crisp-presenter': { label: 'Crisp Presenter', pitch: 1.04, rateFactor: 1.06 },
        'calm-storyteller': { label: 'Calm Storyteller', pitch: 0.92, rateFactor: 0.88 },
        'bright-assistant': { label: 'Bright Assistant', pitch: 1.22, rateFactor: 1.04, femaleBias: true },
      };

      const bcp47 = VOICE_LOCALE_MAP[langCode] || 'en-US';
      const preset = VOICE_PRESETS[input.ttsVoice || 'neutral'] || VOICE_PRESETS.neutral;
      let matchedVoiceName = 'Browser Default Voice';

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = bcp47;
        utter.pitch = preset.pitch;
        utter.rate = Math.max(0.5, Math.min(2, Number((speed * preset.rateFactor).toFixed(2))));

        const voices = window.speechSynthesis.getVoices();
        const langPrefix = bcp47.split('-')[0].toLowerCase();
        const matchingVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
        if (matchingVoices.length) {
          let chosen = matchingVoices[0];
          if (preset.femaleBias === true) {
            chosen =
              matchingVoices.find((v) => /female|woman|zira|samantha|victoria|karen|lekha|helena|sabina|kyoko/i.test(v.name)) ||
              matchingVoices[0];
          } else if (preset.femaleBias === false) {
            chosen =
              matchingVoices.find((v) => /male|man|david|mark|alex|daniel|rishi|pavel|jorge|thomas/i.test(v.name)) ||
              matchingVoices[matchingVoices.length - 1] ||
              matchingVoices[0];
          }
          utter.voice = chosen;
          matchedVoiceName = chosen.name;
        }
        window.speechSynthesis.speak(utter);
      }

      return {
        outputText: text,
        metrics: [
          { label: 'Voice Style', value: preset.label },
          { label: 'Language', value: bcp47 },
          { label: 'Speed', value: `${speed}x` },
          { label: 'Browser Engine', value: matchedVoiceName.slice(0, 22) },
        ],
        summary: `Browser version (Web SpeechSynthesis): Speaking with "${preset.label}" in ${bcp47} at ${speed}x speed.`,
      };
    }

    case 'ai-detector': {
      if (!text) throw new Error('Paste at least 20 words to analyze writing patterns.');
      const words = getWords(text.toLowerCase());
      const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
      const lengths = sentences.map((s) => getWords(s).length);
      const avgLen = lengths.length ? lengths.reduce((a, b) => a + b, 0) / lengths.length : 0;
      const variance = lengths.length
        ? lengths.reduce((acc, l) => acc + Math.pow(l - avgLen, 2), 0) / lengths.length
        : 0;
      const burstiness = Math.sqrt(variance);
      const uniqueWords = new Set(words.map((w) => w.replace(/[^a-z0-9]/g, '')).filter(Boolean));
      const lexicalDiversity = words.length ? Math.round((uniqueWords.size / words.length) * 100) : 0;
      const cliches = ['delve', 'tapestry', 'testament', 'in conclusion', 'it is important to note', 'ever-evolving', 'realm'];
      const clicheHits = cliches.filter((c) => text.toLowerCase().includes(c)).length;
      const uniformityScore = Math.max(5, Math.min(95, Math.round(55 - burstiness * 3 + clicheHits * 12 - (lexicalDiversity - 55) * 0.4)));
      return {
        outputText: [
          `Style Pattern Summary`,
          `• Sentence length variation (Burstiness): ${burstiness.toFixed(1)}`,
          `• Vocabulary diversity: ${lexicalDiversity}%`,
          `• Common template phrases found: ${clicheHits}`,
          `• Assessment: ${uniformityScore >= 65 ? 'High structural uniformity (common in machine-generated drafts).' : uniformityScore >= 40 ? 'Mixed human and template-like phrasing.' : 'Natural sentence variation typical of human writing.'}`,
        ].join('\n'),
        metrics: [
          { label: 'AI Pattern Signal', value: `${uniformityScore}%` },
          { label: 'Human Variation', value: `${100 - uniformityScore}%` },
          { label: 'Lexical Diversity', value: `${lexicalDiversity}%` },
        ],
        summary: `Analyzed ${words.length} words across ${sentences.length} sentences.`,
      };
    }

    case 'backlink-checker': {
      const source = text || '';
      if (!source) throw new Error('Paste page HTML or a list of URLs to audit links.');
      const anchorRegex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>(.*?)<\/a>/gi;
      const rawUrlRegex = /https?:\/\/[^\s"'<>]+/gi;
      const found: { url: string; rel: string; anchor: string }[] = [];
      let match: RegExpExecArray | null;
      while ((match = anchorRegex.exec(source)) !== null) {
        const fullTag = match[0];
        const relMatch = fullTag.match(/rel=["']([^"']+)["']/i);
        found.push({
          url: match[1],
          rel: relMatch ? relMatch[1] : 'dofollow',
          anchor: match[2].replace(/<[^>]+>/g, '').trim() || '(no anchor text)',
        });
      }
      if (!found.length) {
        const urls = source.match(rawUrlRegex) || [];
        urls.forEach((u) => found.push({ url: u, rel: 'url', anchor: new URL(u).hostname }));
      }
      const nofollowCount = found.filter((l) => l.rel.toLowerCase().includes('nofollow')).length;
      return {
        outputText: found.length
          ? found.map((l, i) => `${i + 1}. [${l.rel}] ${l.url} — "${l.anchor}"`).join('\n')
          : 'No valid HTTP/HTTPS links or HTML anchor tags found in the input.',
        metrics: [
          { label: 'Total Links', value: String(found.length) },
          { label: 'Dofollow / Standard', value: String(found.length - nofollowCount) },
          { label: 'Nofollow', value: String(nofollowCount) },
        ],
        downloadFilename: 'backlinks-audit.txt',
        downloadMime: 'text/plain',
        summary: `Extracted and audited ${found.length} link(s).`,
      };
    }

    case 'keyword-density-checker': {
      if (!text) throw new Error('Paste content to measure keyword density.');
      const cleanWords = text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
      const counts = new Map<string, number>();
      cleanWords.forEach((w) => counts.set(w, (counts.get(w) || 0) + 1));
      const top1 = Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 15);
      const total = Math.max(1, getWords(text).length);
      const lines = top1.map(
        ([word, count], idx) => `${idx + 1}. ${word} — ${count}x (${((count / total) * 100).toFixed(2)}%)`
      );
      return {
        outputText: lines.length ? lines.join('\n') : 'No significant keywords found.',
        metrics: [
          { label: 'Total Words', value: String(total) },
          { label: 'Unique Keywords', value: String(counts.size) },
          { label: 'Top Keyword', value: top1[0]?.[0] || '-' },
        ],
        summary: `Ranked top ${lines.length} keywords by frequency and density.`,
      };
    }

    case 'meta-tag-generator': {
      const title = (input.pageTitle || 'My Page Title').trim();
      const desc = (input.metaDesc || 'Concise summary of your webpage for search engines and readers.').trim();
      const url = (input.domain || 'https://example.com/').trim();
      const kw = (input.keywords || 'free tools, online utility').trim();
      const html = [
        `<title>${title}</title>`,
        `<meta name="description" content="${desc}" />`,
        `<meta name="keywords" content="${kw}" />`,
        `<meta name="robots" content="index, follow" />`,
        `<link rel="canonical" href="${url}" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:title" content="${title}" />`,
        `<meta property="og:description" content="${desc}" />`,
        `<meta property="og:url" content="${url}" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${title}" />`,
        `<meta name="twitter:description" content="${desc}" />`,
      ].join('\n');
      return {
        outputText: html,
        metrics: [
          { label: 'Title Length', value: `${title.length} chars` },
          { label: 'Description Length', value: `${desc.length} chars` },
        ],
        downloadFilename: 'meta-tags.html',
        downloadMime: 'text/html',
        summary: 'Generated SEO, Open Graph, and Twitter Card meta tags.',
      };
    }

    case 'sitemap-generator': {
      const urls = text
        .split(/\r?\n/)
        .map((u) => u.trim())
        .filter((u) => /^https?:\/\//i.test(u));
      if (!urls.length) throw new Error('Enter one or more full URLs starting with https:// (one per line).');
      const today = new Date().toISOString().split('T')[0];
      const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...urls.map(
          (u, idx) =>
            `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${idx === 0 ? '1.0' : '0.8'}</priority>\n  </url>`
        ),
        '</urlset>',
      ].join('\n');
      return {
        outputText: xml,
        metrics: [{ label: 'URLs Included', value: String(urls.length) }],
        downloadFilename: 'sitemap.xml',
        downloadMime: 'application/xml',
        summary: `Generated valid XML sitemap for ${urls.length} URL(s).`,
      };
    }

    case 'robots-txt-generator': {
      const disallowList = (input.disallowPaths || '/admin/\n/private/')
        .split(/\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean);
      const sitemap = (input.sitemapUrl || 'https://example.com/sitemap.xml').trim();
      const lines = [
        'User-agent: *',
        input.allowAllBots === false ? 'Disallow: /' : 'Allow: /',
        ...disallowList.map((p) => `Disallow: ${p.startsWith('/') ? p : '/' + p}`),
        '',
        `Sitemap: ${sitemap}`,
      ];
      return {
        outputText: lines.join('\n'),
        metrics: [{ label: 'Disallow Rules', value: String(disallowList.length) }],
        downloadFilename: 'robots.txt',
        downloadMime: 'text/plain',
        summary: 'Generated ready-to-upload robots.txt file.',
      };
    }

    case 'seo-score-checker': {
      const title = (input.pageTitle || '').trim();
      const desc = (input.metaDesc || '').trim();
      const keyword = (input.keywords || '').trim().toLowerCase();
      const body = text;
      let score = 0;
      const checks: string[] = [];
      if (title.length >= 30 && title.length <= 65) {
        score += 25;
        checks.push('PASS — Title length is optimal (30–65 characters).');
      } else {
        checks.push(`IMPROVE — Title is ${title.length} chars (aim for 30–65).`);
      }
      if (desc.length >= 110 && desc.length <= 165) {
        score += 25;
        checks.push('PASS — Meta description length is optimal (110–165 characters).');
      } else {
        checks.push(`IMPROVE — Meta description is ${desc.length} chars (aim for 110–165).`);
      }
      const wordCount = getWords(body).length;
      if (wordCount >= 150) {
        score += 25;
        checks.push(`PASS — Body content depth is healthy (${wordCount} words).`);
      } else {
        checks.push(`IMPROVE — Body copy has ${wordCount} words (aim for 150+ words).`);
      }
      if (keyword && title.toLowerCase().includes(keyword) && body.toLowerCase().includes(keyword)) {
        score += 25;
        checks.push(`PASS — Focus keyword "${keyword}" appears in both title and body.`);
      } else {
        checks.push('IMPROVE — Include your focus keyword in both the title and body copy.');
      }
      return {
        outputText: checks.join('\n'),
        metrics: [
          { label: 'On-Page SEO Score', value: `${score}/100` },
          { label: 'Body Words', value: String(wordCount) },
        ],
        summary: `Completed 4-point on-page SEO audit (${score}/100).`,
      };
    }

    case 'domain-authority-checker': {
      const raw = (input.domain || text || '').trim();
      if (!raw) throw new Error('Enter a domain name or URL (e.g. https://www.freetoolsnosignup.com).');
      const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
      let parsed: URL;
      try {
        parsed = new URL(normalized);
      } catch {
        throw new Error('Please enter a valid domain name.');
      }
      const host = parsed.hostname.replace(/^www\./, '');
      const tld = host.split('.').pop() || '';
      const isHttps = parsed.protocol === 'https:';
      const cleanLength = host.length <= 24;
      const noHyphens = !host.includes('-');
      const trustedTld = ['com', 'org', 'edu', 'gov', 'io', 'co', 'net', 'dev', 'ai'].includes(tld);
      const hygieneScore =
        (isHttps ? 30 : 10) +
        (cleanLength ? 25 : 12) +
        (noHyphens ? 20 : 10) +
        (trustedTld ? 25 : 15);
      return {
        outputText: [
          `Domain Technical Hygiene Report for ${host}`,
          `• Protocol: ${isHttps ? 'HTTPS Secured' : 'HTTP (Upgrade to HTTPS recommended)'}`,
          `• Top-Level Domain: .${tld} (${trustedTld ? 'Globally recognized TLD' : 'Specialty TLD'})`,
          `• Brand Memorability Length: ${host.length} characters (${cleanLength ? 'Concise' : 'Long'})`,
          `• Hyphen Check: ${noHyphens ? 'Clean (no hyphens)' : 'Contains hyphens'}`,
          `• Note: Third-party backlink authority requires paid crawler indexes; this report scores live technical domain signals locally.`,
        ].join('\n'),
        metrics: [
          { label: 'Domain Hygiene', value: `${hygieneScore}/100` },
          { label: 'TLD', value: `.${tld}` },
          { label: 'HTTPS', value: isHttps ? 'Yes' : 'No' },
        ],
        summary: `Audited technical domain quality signals for ${host}.`,
      };
    }

    case 'youtube-title-generator': {
      const topic = (input.topic || text || 'Video Editing Tips').trim();
      const year = new Date().getFullYear();
      const titles = [
        `${topic}: Complete Beginner to Pro Guide (${year})`,
        `7 ${topic} Mistakes Almost Everyone Makes (Fix Them Fast)`,
        `How to Master ${topic} in Under 10 Minutes`,
        `I Tested Every ${topic} Method — Here Is What Actually Works`,
        `${topic} Explained Simply (Step-by-Step Walkthrough)`,
        `Stop Guessing: The Fastest Way to Learn ${topic}`,
        `Top 5 Free Tools for ${topic} That Save Hours`,
        `The Only ${topic} Checklist You Need in ${year}`,
      ];
      return {
        outputText: titles.map((t, i) => `${i + 1}. ${t}`).join('\n'),
        metrics: [{ label: 'Titles Created', value: String(titles.length) }],
        summary: `Generated ${titles.length} clickable YouTube title ideas for "${topic}".`,
      };
    }

    case 'hashtag-generator': {
      const topic = (input.topic || text || 'productivity').trim();
      const tokens = topic
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter(Boolean);
      const joined = tokens.join('');
      const tags = Array.from(
        new Set([
          `#${joined}`,
          ...tokens.map((t) => `#${t}`),
          `#${joined}tips`,
          `#${joined}guide`,
          `#${joined}tools`,
          `#${joined}daily`,
          `#${joined}community`,
          `#learn${joined}`,
          `#best${joined}`,
          `#free${joined}`,
          '#productivity',
          '#workflow',
          '#digitaltools',
          '#creators',
          '#tipsandtricks',
        ])
      ).slice(0, 18);
      return {
        outputText: tags.join(' '),
        metrics: [{ label: 'Hashtags', value: String(tags.length) }],
        summary: `Generated ${tags.length} hashtags for "${topic}".`,
      };
    }

    case 'case-converter': {
      if (!text) throw new Error('Enter text to convert its letter case.');
      const mode = input.caseMode || 'title';
      let converted = text;
      if (mode === 'upper') converted = text.toUpperCase();
      else if (mode === 'lower') converted = text.toLowerCase();
      else if (mode === 'title') {
        converted = text.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
      } else if (mode === 'sentence') {
        converted = text.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase());
      } else if (mode === 'camel') {
        converted = text
          .toLowerCase()
          .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase());
      } else if (mode === 'snake') {
        converted = text
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_|_$/g, '');
      } else if (mode === 'kebab') {
        converted = text
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
      }
      return {
        outputText: converted,
        metrics: [
          { label: 'Format', value: mode },
          { label: 'Characters', value: String(converted.length) },
        ],
        summary: `Converted text to ${mode} case.`,
      };
    }

    case 'lorem-ipsum-generator': {
      const paragraphs = Math.max(1, Math.min(20, input.count || 3));
      const pool = [
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
        'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
        'Curabitur pretium tincidunt lacus. Nulla gravida orci a odio. Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris.',
        'Integer in mauris eu nibh euismod gravida. Duis ac tellus et risus vulputate vehicula. Donec lobortis risus a elit. Etiam tempor. Ut ullamcorper, ligula eu tempor congue, eros est euismod turpis.',
      ];
      const out = Array.from({ length: paragraphs }, (_, i) => pool[i % pool.length]).join('\n\n');
      return {
        outputText: out,
        metrics: [
          { label: 'Paragraphs', value: String(paragraphs) },
          { label: 'Words', value: String(getWords(out).length) },
        ],
        downloadFilename: 'lorem-ipsum.txt',
        downloadMime: 'text/plain',
        summary: `Generated ${paragraphs} clean placeholder paragraph(s).`,
      };
    }

    case 'password-generator': {
      const length = Math.max(8, Math.min(64, input.passwordLength || 18));
      let charset = 'abcdefghijkmnopqrstuvwxyz';
      if (input.includeUpper !== false) charset += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
      if (input.includeNumbers !== false) charset += '23456789';
      if (input.includeSymbols !== false) charset += '!@#$%^&*()-_=+[]{}';
      const randomBytes = new Uint32Array(length);
      crypto.getRandomValues(randomBytes);
      let password = '';
      for (let i = 0; i < length; i++) {
        password += charset[randomBytes[i] % charset.length];
      }
      const entropy = Math.round(length * Math.log2(charset.length));
      const strength = entropy >= 90 ? 'Very Strong' : entropy >= 65 ? 'Strong' : 'Moderate';
      return {
        outputText: password,
        metrics: [
          { label: 'Length', value: `${length} chars` },
          { label: 'Entropy', value: `${entropy} bits` },
          { label: 'Strength', value: strength },
        ],
        summary: 'Generated a cryptographically secure random password using Web Crypto.',
      };
    }

    default: {
      const { runExpandedWritingTool } = await import('./writingExpanded');
      return runExpandedWritingTool(slug, input);
    }
  }
}
