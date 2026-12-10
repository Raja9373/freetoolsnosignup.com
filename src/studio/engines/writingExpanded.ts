import QRCode from 'qrcode';
import {
  getWords,
  rewriteText,
  STOP_WORDS,
  type WritingToolInput,
  type WritingToolResult,
} from './writingEngine';

function cryptoRandInt(max: number): number {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return arr[0] % max;
}

function pickRandom<T>(items: T[]): T {
  return items[cryptoRandInt(items.length)];
}

function countSyllables(word: string): number {
  const cleaned = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!cleaned) return 0;
  if (cleaned.length <= 3) return 1;
  const trimmed = cleaned.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, matches ? matches.length : 1);
}

function estimateSerpPixels(text: string): number {
  let px = 0;
  for (const ch of text) {
    if ('iIljtf!|.,:;\'"` '.includes(ch)) px += 4.5;
    else if ('mwMW@#%&'.includes(ch)) px += 12.5;
    else if (ch >= 'A' && ch <= 'Z') px += 9.5;
    else px += 7.8;
  }
  return Math.round(px);
}

function normalizeHttpUrl(raw: string): URL {
  const trimmed = raw.trim();
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return new URL(withProto);
}

function extractYouTubeId(raw: string): string | null {
  const value = raw.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(value)) return value;
  try {
    const parsed = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = parsed.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((p) => ['shorts', 'embed', 'live', 'v'].includes(p));
      if (markerIdx !== -1 && parts[markerIdx + 1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[markerIdx + 1])) {
        return parts[markerIdx + 1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

function sanitizeHashtagToken(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9]/g, '');
}

const RANDOM_WORD_BANK = [
  'anchor', 'atlas', 'aurora', 'beacon', 'breeze', 'bridge', 'bright', 'canvas', 'canyon',
  'cascade', 'cedar', 'clarity', 'cloud', 'clover', 'cobalt', 'compass', 'coral', 'craft',
  'crest', 'crystal', 'current', 'dawn', 'delta', 'draft', 'echo', 'ember', 'emerald',
  'energy', 'engine', 'horizon', 'falcon', 'fiber', 'field', 'flame', 'flourish', 'focus',
  'forest', 'forge', 'fountain', 'frame', 'fusion', 'galaxy', 'garden', 'glacier', 'glow',
  'grain', 'granite', 'harbor', 'harvest', 'haven', 'helix', 'horizon', 'impulse', 'index',
  'insight', 'island', 'ivory', 'jade', 'journey', 'juniper', 'kernel', 'keystone', 'kinetic',
  'lagoon', 'lantern', 'launch', 'layer', 'leaf', 'legacy', 'lens', 'light', 'lumen',
  'lunar', 'meadow', 'meridian', 'method', 'metric', 'mirror', 'mobile', 'motion', 'mountain',
  'nectar', 'network', 'nexus', 'nimbus', 'north', 'notion', 'novel', 'oak', 'oasis',
  'ocean', 'olive', 'omega', 'orbit', 'origin', 'outline', 'ozone', 'pacific', 'palette',
  'panel', 'paper', 'paragon', 'path', 'peak', 'pebble', 'pendulum', 'petal', 'phoenix',
  'photon', 'pillar', 'pilot', 'pine', 'pioneer', 'pixel', 'planet', 'prism', 'pulse',
  'quartz', 'quest', 'quill', 'radar', 'radius', 'rapid', 'raven', 'ray', 'realm',
  'relay', 'ridge', 'ripple', 'river', 'rocket', 'royal', 'ruby', 'saffron', 'sage',
  'sail', 'scale', 'scope', 'scribe', 'scroll', 'seed', 'sequoia', 'serene', 'shadow',
  'shield', 'shift', 'signal', 'silver', 'sketch', 'skyline', 'slate', 'solace', 'solar',
  'solid', 'sonnet', 'spark', 'spectrum', 'sphere', 'spiral', 'spring', 'spruce', 'starlight',
  'steady', 'steel', 'stone', 'stream', 'studio', 'summit', 'sunlit', 'swift', 'symbol',
  'syntax', 'tempo', 'terra', 'thread', 'thrive', 'timber', 'token', 'torch', 'tower',
  'trail', 'trend', 'trident', 'tulip', 'turbo', 'umbra', 'union', 'unity', 'urban',
  'valley', 'valor', 'vapor', 'vector', 'velvet', 'venture', 'verge', 'vertex', 'vessel',
  'vista', 'vital', 'vivid', 'vortex', 'voyage', 'wave', 'whisper', 'willow', 'wind',
  'wonder', 'zenith', 'zephyr',
];

const FIRST_NAMES = [
  'Aarav', 'Emma', 'Liam', 'Sophia', 'Mateo', 'Priya', 'Noah', 'Olivia', 'Kenji', 'Elena',
  'Lucas', 'Maya', 'Daniel', 'Chloe', 'Rohan', 'Hannah', 'Omar', 'Sofia', 'Ethan', 'Yuki',
  'Gabriel', 'Ananya', 'Benjamin', 'Isabella', 'David', 'Nadia', 'Samuel', 'Clara', 'Leo', 'Zara',
];

const LAST_NAMES = [
  'Sharma', 'Patel', 'Johnson', 'Williams', 'Garcia', 'Miller', 'Tanaka', 'Silva', 'Muller', 'Brown',
  'Anderson', 'Taylor', 'Nguyen', 'Alvarez', 'Haddad', 'Kim', 'Wilson', 'Martinez', 'Campbell', 'Clark',
  'Singh', 'Verma', 'Rossi', 'Dubois', 'Kowalski', 'Sato', 'Moreau', 'Costa', 'Wright', 'Walker',
];

const STREET_NAMES = [
  'Maple Avenue', 'Oakridge Street', 'Cedar Lane', 'Parkview Boulevard', 'Harbor Way',
  'Sunset Drive', 'Riverstone Road', 'Highland Terrace', 'Victoria Street', 'Lincoln Way',
  'Beacon Hill Road', 'Meadowbrook Lane', 'MG Road', 'King Street', 'Queenstown Avenue',
];

const SAMPLE_CITIES = [
  { city: 'Austin', state: 'TX', zip: '78701', country: 'United States' },
  { city: 'Toronto', state: 'ON', zip: 'M5V 2T6', country: 'Canada' },
  { city: 'London', state: 'LDN', zip: 'SW1A 2AA', country: 'United Kingdom' },
  { city: 'Sydney', state: 'NSW', zip: '2000', country: 'Australia' },
  { city: 'Bengaluru', state: 'KA', zip: '560001', country: 'India' },
  { city: 'Berlin', state: 'BE', zip: '10115', country: 'Germany' },
  { city: 'Singapore', state: 'SG', zip: '018956', country: 'Singapore' },
  { city: 'Tokyo', state: 'TYO', zip: '100-0001', country: 'Japan' },
];

export async function runExpandedWritingTool(
  slug: string,
  input: WritingToolInput
): Promise<WritingToolResult> {
  const text = (input.text || '').trim();
  const topic = (input.topic || text || 'Digital Productivity').trim();
  const tone = (input.tone || 'Professional').trim();
  const keywordsList = (input.keywords || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);

  switch (slug) {
    // =====================================================================
    // GROUP A - WRITING (10)
    // =====================================================================
    case 'text-summarizer': {
      if (!text) throw new Error('Paste an article or paragraph to summarize.');
      const sentences = text.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
      if (sentences.length <= 2) {
        return {
          outputText: text,
          metrics: [
            { label: 'Original Words', value: String(getWords(text).length) },
            { label: 'Summary Words', value: String(getWords(text).length) },
            { label: 'Sentences', value: String(sentences.length) },
          ],
          summary: 'Text is already concise (1–2 sentences).',
        };
      }
      const freq = new Map<string, number>();
      getWords(text.toLowerCase())
        .map((w) => w.replace(/[^a-z0-9]/g, ''))
        .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
        .forEach((w) => freq.set(w, (freq.get(w) || 0) + 1));

      const cueRegex = /\b(important|key|essential|result|shows|therefore|conclusion|summary|main|best)\b/i;
      const scored = sentences.map((sentence, index) => {
        const sWords = getWords(sentence.toLowerCase()).map((w) => w.replace(/[^a-z0-9]/g, ''));
        const wordScore = sWords.reduce((acc, w) => acc + (freq.get(w) || 0), 0) / Math.max(1, Math.sqrt(sWords.length));
        const posBoost = index === 0 ? 1.35 : index === sentences.length - 1 ? 1.15 : 1;
        const cueBoost = cueRegex.test(sentence) ? 1.2 : 1;
        return { sentence, index, score: wordScore * posBoost * cueBoost };
      });

      const targetCount = Math.max(
        1,
        Math.min(sentences.length - 1, input.count && input.count >= 1 && input.count <= 10 ? input.count : Math.ceil(sentences.length * 0.35))
      );
      const selected = scored
        .sort((a, b) => b.score - a.score)
        .slice(0, targetCount)
        .sort((a, b) => a.index - b.index)
        .map((item) => item.sentence);

      const summaryOut = selected.join(' ');
      const origWords = getWords(text).length;
      const sumWords = getWords(summaryOut).length;
      const reduction = origWords ? Math.max(0, Math.round(((origWords - sumWords) / origWords) * 100)) : 0;

      return {
        outputText: `${summaryOut}\n\n• Key Takeaways:\n${selected.map((s) => `  - ${s}`).join('\n')}`,
        metrics: [
          { label: 'Original Words', value: String(origWords) },
          { label: 'Summary Words', value: String(sumWords) },
          { label: 'Reduced By', value: `${reduction}%` },
        ],
        downloadFilename: 'summary.txt',
        downloadMime: 'text/plain',
        summary: `Condensed ${sentences.length} sentences down to ${selected.length} key sentence(s).`,
      };
    }

    case 'essay-writer': {
      const essay = [
        `# ${topic}`,
        '',
        `## Introduction`,
        `Across modern society, ${topic.toLowerCase()} plays a central role in shaping how individuals learn, collaborate, and solve everyday challenges. Examining ${topic.toLowerCase()} from a ${tone.toLowerCase()} perspective reveals both immediate practical benefits and long-term responsibilities.`,
        '',
        `## Background and Core Significance`,
        `Historically, progress around ${topic.toLowerCase()} depended on limited access to tools and expertise. Today, open workflows and faster communication allow students, creators, and teams worldwide to engage with ${topic.toLowerCase()} at unprecedented scale.`,
        '',
        `## Key Arguments and Evidence`,
        `First, thoughtful adoption of ${topic.toLowerCase()} improves consistency and saves valuable hours every week. Second, clear standards ensure that outcomes remain accurate, transparent, and accessible to diverse audiences regardless of location.`,
        '',
        `## Balanced Perspective and Challenges`,
        `At the same time, relying on shortcuts without critical review can weaken quality. Sustainable success with ${topic.toLowerCase()} requires balancing speed with careful verification, clarity, and user privacy.`,
        '',
        `## Conclusion`,
        `In summary, ${topic.toLowerCase()} rewards structured thinking and steady practice. By focusing on real utility, clear communication, and continuous improvement, anyone can turn ${topic.toLowerCase()} into lasting value.`,
      ].join('\n');
      return {
        outputText: essay,
        metrics: [
          { label: 'Paragraphs', value: '5' },
          { label: 'Words', value: String(getWords(essay).length) },
          { label: 'Tone', value: tone },
        ],
        downloadFilename: 'essay.md',
        downloadMime: 'text/markdown',
        summary: `Generated a 5-paragraph ${tone.toLowerCase()} essay on "${topic}".`,
      };
    }

    case 'email-writer': {
      const toneLower = tone.toLowerCase();
      let subject = `Quick update regarding ${topic}`;
      let opening = `Hope your week is going well. I wanted to reach out regarding ${topic}.`;
      let closing = `Best regards,\n[Your Name]`;

      if (toneLower.includes('follow')) {
        subject = `Following up on ${topic}`;
        opening = `I wanted to kindly follow up on our earlier note about ${topic} and see if you had a moment to review.`;
      } else if (toneLower.includes('friendly')) {
        subject = `Checking in: ${topic}`;
        opening = `Hi there! Hope you're having a great day. Wanted to share a quick thought about ${topic}.`;
        closing = `Warmly,\n[Your Name]`;
      } else if (toneLower.includes('apology')) {
        subject = `Apology and next steps: ${topic}`;
        opening = `Thank you for your patience. I sincerely apologize for the delay regarding ${topic} and want to share how we are resolving this right away.`;
      } else if (toneLower.includes('concise') || toneLower.includes('cold')) {
        subject = `${topic} — Quick question`;
        opening = `I'm reaching out briefly regarding ${topic} because I believe there is a clear opportunity to save time and improve results.`;
      }

      const emailBody = [
        `Subject: ${subject}`,
        '',
        `Hi [Recipient Name],`,
        '',
        opening,
        '',
        `Here are the key details for ${topic}:`,
        `• Goal: Align on the next action step cleanly`,
        `• Timeline: Ready whenever works best for your schedule this week`,
        '',
        `Please let me know if you have any questions or would like me to adjust anything.`,
        '',
        closing,
      ].join('\n');

      return {
        outputText: emailBody,
        metrics: [
          { label: 'Tone', value: tone },
          { label: 'Words', value: String(getWords(emailBody).length) },
        ],
        downloadFilename: 'email-draft.txt',
        downloadMime: 'text/plain',
        summary: `Composed a ready-to-send ${tone.toLowerCase()} email draft.`,
      };
    }

    case 'caption-generator': {
      const baseTag = sanitizeHashtagToken(topic) || 'daily';
      const captions = [
        `1. Short & Punchy:\nMaking ${topic} feel effortless every single day. #${baseTag}`,
        `2. Question Hook:\nWhat is the one thing you wish you knew earlier about ${topic}? Drop it below!`,
        `3. Value Tip:\n3 small habits that completely changed how I approach ${topic}: start simple, stay consistent, keep refining.`,
        `4. Behind the Scenes:\nBuilding better ${topic} step by step — no shortcuts, just steady progress.`,
        `5. Save for Later:\nBookmark this reminder whenever you need fresh momentum on ${topic}. #${baseTag}tips`,
        `6. Call to Action:\nShare this with someone working on ${topic} right now!`,
      ];
      return {
        outputText: captions.join('\n\n'),
        metrics: [
          { label: 'Captions', value: String(captions.length) },
          { label: 'Topic', value: topic.slice(0, 24) },
        ],
        downloadFilename: 'captions.txt',
        downloadMime: 'text/plain',
        summary: `Generated ${captions.length} versatile captions for "${topic}".`,
      };
    }

    case 'story-generator': {
      const genre = tone || 'Adventure';
      const story = [
        `Title: The Turning Point of ${topic}`,
        `Genre: ${genre}`,
        '',
        `Rain tapped lightly against the studio window as Maya stared at the blank notebook on her desk. Everyone in town had warned her that chasing ${topic.toLowerCase()} was an impossible path, yet a single faded map tucked inside an old book suggested otherwise.`,
        '',
        `At dawn, she stepped onto the quiet cobblestone street with nothing but curiosity and a pocket compass. Along the harbor bridge, she met an older artisan who recognized the symbol on her page. "Most people walk past what matters because they rush," he told her, pointing toward the lighthouse tower.`,
        '',
        `Climbing the spiral stairs tested every ounce of patience she had. At the top, light streamed through tall glass panes onto an engraved brass dial — the very centerpiece connected to ${topic.toLowerCase()}. Turning it aligned the mirrors across the bay, revealing the hidden courtyard below.`,
        '',
        `By sunset, Maya returned with her notebook filled from cover to cover. She had learned what no rumor could explain: true breakthroughs begin the moment you decide to keep looking.`,
      ].join('\n');
      return {
        outputText: story,
        metrics: [
          { label: 'Genre / Tone', value: genre },
          { label: 'Words', value: String(getWords(story).length) },
          { label: 'Scenes', value: '4' },
        ],
        downloadFilename: 'short-story.txt',
        downloadMime: 'text/plain',
        summary: `Created a ${genre.toLowerCase()} short story inspired by "${topic}".`,
      };
    }

    case 'blog-ideas-generator': {
      const year = new Date().getFullYear();
      const ideas = [
        `1. [How-To Guide] How to Master ${topic} Step by Step (${year} Guide)`,
        `2. [Listicle] 11 Practical ${topic} Tips That Actually Save Time`,
        `3. [Mistakes] 7 Common ${topic} Mistakes Beginners Make (And How to Fix Them)`,
        `4. [Comparison] Free vs Paid Approaches to ${topic}: What Works Best?`,
        `5. [Checklist] The Complete ${topic} Pre-Launch Checklist`,
        `6. [Case Study] How Switching Our ${topic} Workflow Cut Effort by 50%`,
        `7. [Beginner 101] ${topic} Explained Simply in Under 5 Minutes`,
        `8. [Tools Roundup] Top Browser Tools for ${topic} (No Signup Required)`,
        `9. [Strategy] ${topic} Best Practices for Small Teams and Solo Creators`,
        `10. [FAQ Post] Everything People Ask About ${topic}, Answered Clearly`,
        `11. [Trends] What Is Changing in ${topic} in ${year}`,
        `12. [Template] Ready-to-Use ${topic} Framework You Can Copy Today`,
      ];
      return {
        outputText: ideas.join('\n'),
        metrics: [{ label: 'Blog Ideas', value: String(ideas.length) }],
        downloadFilename: 'blog-ideas.txt',
        downloadMime: 'text/plain',
        summary: `Brainstormed ${ideas.length} SEO-friendly blog post ideas for "${topic}".`,
      };
    }

    case 'sentence-rewriter': {
      if (!text) throw new Error('Enter one or more sentences to rewrite.');
      const sentences = text.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
      const outputBlocks = sentences.map((sentence, idx) => {
        const clean = rewriteText(sentence, 'simple');
        const formal = rewriteText(sentence, 'formal');
        const engaging = rewriteText(sentence, 'standard');
        return [
          `Sentence ${idx + 1}: ${sentence}`,
          `  • Clear & Direct: ${clean}`,
          `  • Formal Executive: ${formal}`,
          `  • Natural Variation: ${engaging}`,
        ].join('\n');
      });
      return {
        outputText: outputBlocks.join('\n\n'),
        metrics: [
          { label: 'Sentences Rewritten', value: String(sentences.length) },
          { label: 'Variations Each', value: '3' },
        ],
        downloadFilename: 'rewritten-sentences.txt',
        downloadMime: 'text/plain',
        summary: `Generated 3 polished rewrites for ${sentences.length} sentence(s).`,
      };
    }

    case 'paragraph-rewriter': {
      if (!text) throw new Error('Paste one or more paragraphs to rewrite.');
      const mode = (input.tone as 'standard' | 'formal' | 'simple') || 'standard';
      const paragraphs = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
      const rewritten = paragraphs
        .map((p, idx) => {
          let updated = rewriteText(p, mode);
          if (idx > 0 && mode === 'formal' && !/^(Furthermore|Additionally|Moreover)/i.test(updated)) {
            updated = `Furthermore, ${updated[0].toLowerCase()}${updated.slice(1)}`;
          }
          return updated;
        })
        .join('\n\n');
      return {
        outputText: rewritten,
        metrics: [
          { label: 'Paragraphs', value: String(paragraphs.length) },
          { label: 'Style', value: mode.toUpperCase() },
          { label: 'Output Words', value: String(getWords(rewritten).length) },
        ],
        downloadFilename: 'rewritten-paragraph.txt',
        downloadMime: 'text/plain',
        summary: `Rewrote ${paragraphs.length} paragraph(s) cleanly in ${mode} style.`,
      };
    }

    case 'readability-checker': {
      if (!text) throw new Error('Paste text to measure readability and grade level.');
      const words = getWords(text);
      const sentences = Math.max(1, text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length);
      const totalSyllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
      const complexWords = words.filter((w) => countSyllables(w) >= 3).length;
      const wordCount = Math.max(1, words.length);
      const asl = wordCount / sentences;
      const asw = totalSyllables / wordCount;
      const fleschEase = Math.max(0, Math.min(100, 206.835 - 1.015 * asl - 84.6 * asw));
      const fkGrade = Math.max(0, 0.39 * asl + 11.8 * asw - 15.59);
      const gunningFog = Math.max(0, 0.4 * (asl + 100 * (complexWords / wordCount)));

      let levelLabel = 'Standard (8th–9th Grade)';
      if (fleschEase >= 80) levelLabel = 'Very Easy (5th–6th Grade)';
      else if (fleschEase >= 65) levelLabel = 'Plain & Clear (7th–8th Grade)';
      else if (fleschEase >= 50) levelLabel = 'Fairly Difficult (High School)';
      else if (fleschEase >= 30) levelLabel = 'Difficult (College Level)';
      else levelLabel = 'Very Complex (Academic / Technical)';

      return {
        outputText: [
          `Readability Breakdown`,
          `• Flesch Reading Ease: ${fleschEase.toFixed(1)} / 100 — ${levelLabel}`,
          `• Flesch-Kincaid Grade Level: ${fkGrade.toFixed(1)}`,
          `• Gunning Fog Index: ${gunningFog.toFixed(1)}`,
          `• Average Words per Sentence: ${asl.toFixed(1)}`,
          `• Long / Complex Words (3+ syllables): ${complexWords} (${Math.round((complexWords / wordCount) * 100)}%)`,
          '',
          `Recommendation: ${
            fleschEase < 60
              ? 'Break sentences over 20 words into shorter statements and swap heavy multi-syllable words for everyday alternatives.'
              : 'Your writing is clear, approachable, and easy for global readers to scan.'
          }`,
        ].join('\n'),
        metrics: [
          { label: 'Flesch Ease', value: fleschEase.toFixed(1) },
          { label: 'Grade Level', value: fkGrade.toFixed(1) },
          { label: 'Avg Sentence', value: `${asl.toFixed(1)} words` },
          { label: 'Complex Words', value: String(complexWords) },
        ],
        summary: `Flesch score ${fleschEase.toFixed(1)} (${levelLabel}).`,
      };
    }

    case 'tone-checker': {
      if (!text) throw new Error('Paste text to analyze tone and emotional voice.');
      const lower = text.toLowerCase();
      const countHits = (words: string[]) =>
        words.reduce((acc, w) => acc + (lower.match(new RegExp(`\\b${w}\\b`, 'g'))?.length || 0), 0);

      const formalHits = countHits(['therefore', 'furthermore', 'regarding', 'ensure', 'provide', 'accordingly', 'however', 'demonstrate', 'professional']);
      const friendlyHits = countHits(['welcome', 'happy', 'glad', 'thanks', 'thank', 'helpful', 'easy', 'great', 'love', 'enjoy', 'friendly']);
      const urgentHits = countHits(['now', 'immediately', 'urgent', 'today', 'must', 'deadline', 'critical', 'hurry', 'limited', 'fast']);
      const analyticalHits = countHits(['data', 'percent', 'measure', 'compare', 'metrics', 'study', 'evidence', 'analysis', 'average', 'ratio']);
      const persuasiveHits = countHits(['best', 'proven', 'boost', 'unlock', 'transform', 'discover', 'save', 'free', 'guaranteed', 'results']);

      const exclamations = (text.match(/!/g) || []).length;
      const questions = (text.match(/\?/g) || []).length;
      const contractions = (text.match(/\b\w+'\w+\b/g) || []).length;

      const scores = [
        { label: 'Formal / Professional', score: formalHits * 15 + (contractions === 0 ? 15 : 0) },
        { label: 'Friendly / Conversational', score: friendlyHits * 15 + contractions * 6 + exclamations * 5 },
        { label: 'Analytical / Informative', score: analyticalHits * 16 + 10 },
        { label: 'Persuasive / Marketing', score: persuasiveHits * 15 + exclamations * 4 },
        { label: 'Urgent / Action-Oriented', score: urgentHits * 18 },
      ].sort((a, b) => b.score - a.score);

      const dominant = scores[0];
      return {
        outputText: [
          `Detected Dominant Tone: ${dominant.label}`,
          '',
          `Tone Signals Breakdown:`,
          ...scores.map((s) => `• ${s.label}: ${Math.min(100, Math.max(8, s.score))}% signal`),
          '',
          `Style Indicators:`,
          `• Questions asked: ${questions}`,
          `• Exclamation marks: ${exclamations}`,
          `• Contractions used: ${contractions} (${contractions > 0 ? 'conversational feel' : 'formal register'})`,
        ].join('\n'),
        metrics: [
          { label: 'Primary Tone', value: dominant.label.split(' / ')[0] },
          { label: 'Contractions', value: String(contractions) },
          { label: 'Questions', value: String(questions) },
        ],
        summary: `Primary tone detected as ${dominant.label}.`,
      };
    }

    // =====================================================================
    // GROUP B - SEO (10)
    // =====================================================================
    case 'keyword-research-tool': {
      const seed = (input.keywords || input.topic || text || 'online pdf tools').trim();
      const cleanSeed = seed.replace(/\s+/g, ' ');
      const year = new Date().getFullYear();
      const clusters: { keyword: string; intent: string; competition: string }[] = [
        { keyword: `${cleanSeed}`, intent: 'Core Head Term', competition: 'High' },
        { keyword: `free ${cleanSeed}`, intent: 'Commercial / Action', competition: 'Medium' },
        { keyword: `${cleanSeed} online free`, intent: 'Action / Tool', competition: 'Medium' },
        { keyword: `${cleanSeed} without signup`, intent: 'Long-Tail Niche', competition: 'Low' },
        { keyword: `best ${cleanSeed} ${year}`, intent: 'Commercial Review', competition: 'Medium' },
        { keyword: `how to use ${cleanSeed}`, intent: 'Informational', competition: 'Low' },
        { keyword: `what is ${cleanSeed}`, intent: 'Informational', competition: 'Low' },
        { keyword: `${cleanSeed} for students`, intent: 'Audience Long-Tail', competition: 'Low' },
        { keyword: `${cleanSeed} for small business`, intent: 'Audience Long-Tail', competition: 'Low' },
        { keyword: `${cleanSeed} vs alternatives`, intent: 'Comparison', competition: 'Medium' },
        { keyword: `${cleanSeed} tutorial step by step`, intent: 'Informational', competition: 'Low' },
        { keyword: `fast ${cleanSeed} in browser`, intent: 'Privacy / Speed', competition: 'Low' },
        { keyword: `${cleanSeed} mobile friendly`, intent: 'Technical Intent', competition: 'Low' },
        { keyword: `${cleanSeed} examples and templates`, intent: 'Resource', competition: 'Low' },
        { keyword: `${cleanSeed} checklist`, intent: 'Lead / Action', competition: 'Low' },
        { keyword: `no watermark ${cleanSeed}`, intent: 'Long-Tail Niche', competition: 'Low' },
        { keyword: `privacy safe ${cleanSeed}`, intent: 'Long-Tail Niche', competition: 'Low' },
        { keyword: `${cleanSeed} tips and tricks`, intent: 'Informational', competition: 'Low' },
      ];
      const csvLines = [
        'Keyword,Search Intent,Estimated Difficulty',
        ...clusters.map((c) => `"${c.keyword}","${c.intent}","${c.competition}"`),
      ].join('\n');

      return {
        outputText:
          clusters
            .map((c, idx) => `${idx + 1}. ${c.keyword} — [${c.intent}] (Difficulty: ${c.competition})`)
            .join('\n') + '\n\n(Download includes full CSV spreadsheet.)',
        metrics: [
          { label: 'Keywords Generated', value: String(clusters.length) },
          { label: 'Low-Competition Ideas', value: String(clusters.filter((c) => c.competition === 'Low').length) },
        ],
        downloadBlob: new Blob([csvLines], { type: 'text/csv;charset=utf-8' }),
        downloadFilename: 'keyword-research.csv',
        downloadMime: 'text/csv',
        summary: `Generated ${clusters.length} intent-grouped keyword ideas for "${cleanSeed}".`,
      };
    }

    case 'rank-checker': {
      const targetUrlRaw = (input.urlInput || input.domain || '').trim();
      const targetKeyword = (input.keywords || input.topic || '').trim();
      if (!targetUrlRaw || !targetKeyword) {
        throw new Error('Enter both a target Website URL and a Focus Keyword to audit.');
      }
      let parsed: URL;
      try {
        parsed = normalizeHttpUrl(targetUrlRaw);
      } catch {
        throw new Error('Please enter a valid website URL (e.g. https://www.freetoolsnosignup.com/pdf-studio).');
      }
      const slugPart = (parsed.hostname + parsed.pathname).toLowerCase().replace(/[^a-z0-9]+/g, ' ');
      const kwTokens = targetKeyword.toLowerCase().split(/\s+/).filter(Boolean);
      const matchedTokens = kwTokens.filter((tok) => slugPart.includes(tok));
      const exactSlugMatch = slugPart.includes(targetKeyword.toLowerCase());

      let reachability = 'Not tested';
      let latencyMs = 0;
      let corsNote = '';
      const start = performance.now();
      try {
        await fetch(parsed.toString(), { mode: 'no-cors', cache: 'no-store' });
        latencyMs = Math.round(performance.now() - start);
        reachability = `Reachable (${latencyMs} ms)`;
      } catch {
        latencyMs = Math.round(performance.now() - start);
        reachability = 'Network / Blocked';
      }

      // Attempt optional CORS read for <title> and <h1> audit if allowed
      let liveTitle = '';
      try {
        const resp = await fetch(parsed.toString(), { cache: 'no-store' });
        if (resp.ok) {
          const html = await resp.text();
          const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
          if (titleMatch) liveTitle = titleMatch[1].trim();
        }
      } catch {
        corsNote = 'Target server enforces browser CORS headers; URL slug & live ping audited directly.';
      }

      const tokenRatio = kwTokens.length ? Math.round((matchedTokens.length / kwTokens.length) * 100) : 0;
      const readinessScore = Math.min(
        100,
        (parsed.protocol === 'https:' ? 25 : 5) +
          (exactSlugMatch ? 35 : Math.round(tokenRatio * 0.25)) +
          (parsed.pathname.length <= 65 ? 20 : 10) +
          (liveTitle && liveTitle.toLowerCase().includes(targetKeyword.toLowerCase()) ? 20 : 10)
      );

      return {
        outputText: [
          `URL & Keyword Ranking Readiness Audit`,
          `• Target URL: ${parsed.toString()}`,
          `• Focus Keyword: "${targetKeyword}"`,
          `• Live Network Ping: ${reachability}`,
          `• HTTPS Security: ${parsed.protocol === 'https:' ? 'Yes (HTTPS)' : 'No (HTTP)'}`,
          `• Keyword Match in URL/Slug: ${matchedTokens.length}/${kwTokens.length} terms (${tokenRatio}%)`,
          liveTitle ? `• Live <title> Tag Found: "${liveTitle}"` : `• Title Tag Note: ${corsNote || 'No title parsed'}`,
          '',
          `Actionable SEO Steps:`,
          `1. Keep the keyword inside the first 60 characters of your page <title> and H1.`,
          `2. Ensure URL slug is concise and hyphenated (/${kwTokens.join('-')}).`,
          `3. Link internally from your homepage and main studio hubs with descriptive anchor text.`,
        ].join('\n'),
        metrics: [
          { label: 'Readiness Score', value: `${readinessScore}/100` },
          { label: 'URL Keyword Fit', value: `${tokenRatio}%` },
          { label: 'Response Time', value: `${latencyMs} ms` },
        ],
        summary: `Audited keyword alignment and live reachability for ${parsed.hostname}.`,
      };
    }

    case 'website-speed-checker': {
      const rawUrl = (input.urlInput || input.domain || text || '').trim();
      if (!rawUrl) throw new Error('Enter a website URL to test response latency.');
      let parsed: URL;
      try {
        parsed = normalizeHttpUrl(rawUrl);
      } catch {
        throw new Error('Please enter a valid URL starting with https://');
      }

      const start = performance.now();
      let statusLabel = 'Completed';
      let payloadNote = 'Cross-origin timing measured from your browser';
      let byteSize = 0;

      try {
        const res = await fetch(parsed.toString(), { cache: 'no-store' });
        const body = await res.text();
        byteSize = new Blob([body]).size;
        statusLabel = `HTTP ${res.status}`;
        payloadNote = `${(byteSize / 1024).toFixed(1)} KB HTML transferred`;
      } catch {
        try {
          await fetch(parsed.toString(), { mode: 'no-cors', cache: 'no-store' });
          statusLabel = 'Live Ping OK (no-cors)';
        } catch {
          throw new Error(`Could not reach ${parsed.hostname}. Check the URL or network connection.`);
        }
      }

      const rtt = Math.round(performance.now() - start);
      const rating = rtt < 250 ? 'Fast' : rtt < 600 ? 'Moderate' : 'Slow';

      return {
        outputText: [
          `Browser Speed Check: ${parsed.toString()}`,
          `• Status: ${statusLabel}`,
          `• Round-Trip Time (RTT): ${rtt} ms (${rating})`,
          `• Payload Info: ${payloadNote}`,
          `• Protocol: ${parsed.protocol.replace(':', '').toUpperCase()}`,
          '',
          `Speed Tips:`,
          `• Keep initial TTFB below 200–300 ms using edge caching / CDN.`,
          `• Defer non-critical scripts and lazy-load below-the-fold images.`,
          `• Inline critical fonts or use font-display: swap to protect LCP.`,
        ].join('\n'),
        metrics: [
          { label: 'Latency (RTT)', value: `${rtt} ms` },
          { label: 'Verdict', value: rating },
          { label: 'Payload', value: byteSize ? `${(byteSize / 1024).toFixed(1)} KB` : 'CORS Opaque' },
        ],
        summary: `Measured ${rtt} ms browser response latency for ${parsed.hostname} (${rating}).`,
      };
    }

    case 'broken-link-checker': {
      const source = text || '';
      if (!source) throw new Error('Paste page HTML or a list of URLs to scan for broken or invalid links.');
      const anchorRegex = /<a\s+[^>]*href=["']([^"']*)["'][^>]*>/gi;
      const rawUrlRegex = /https?:\/\/[^\s"'<>]+/gi;

      const rawLinks: string[] = [];
      let m: RegExpExecArray | null;
      while ((m = anchorRegex.exec(source)) !== null) {
        rawLinks.push(m[1]);
      }
      if (rawLinks.length === 0) {
        const plain = source.match(rawUrlRegex) || [];
        rawLinks.push(...plain);
      }

      const emptyOrJs: string[] = [];
      const insecureHttp: string[] = [];
      const malformed: string[] = [];
      const validHttps: string[] = [];
      const duplicates = new Set<string>();
      const seen = new Set<string>();

      for (const link of rawLinks) {
        const trimmed = link.trim();
        if (seen.has(trimmed)) duplicates.add(trimmed);
        seen.add(trimmed);

        if (!trimmed || trimmed === '#' || /^javascript:/i.test(trimmed)) {
          emptyOrJs.push(trimmed || '(empty href)');
        } else if (trimmed.startsWith('http://')) {
          insecureHttp.push(trimmed);
        } else if (trimmed.startsWith('https://')) {
          try {
            new URL(trimmed);
            validHttps.push(trimmed);
          } catch {
            malformed.push(trimmed);
          }
        } else if (!trimmed.startsWith('/') && !trimmed.startsWith('mailto:') && !trimmed.startsWith('tel:') && !trimmed.startsWith('#')) {
          malformed.push(trimmed);
        }
      }

      // Live probe up to 5 HTTPS links that allow CORS
      const liveChecks: string[] = [];
      for (const url of validHttps.slice(0, 5)) {
        try {
          const resp = await fetch(url, { method: 'HEAD', cache: 'no-store' });
          liveChecks.push(`• ${url} -> HTTP ${resp.status}`);
        } catch {
          liveChecks.push(`• ${url} -> Syntax OK (live status restricted by browser CORS)`);
        }
      }

      const issueCount = emptyOrJs.length + insecureHttp.length + malformed.length;
      return {
        outputText: [
          `Link Integrity Audit (${rawLinks.length} total links found)`,
          `• Valid HTTPS URLs: ${validHttps.length}`,
          `• Insecure HTTP Links: ${insecureHttp.length}${insecureHttp.length ? `\n  - ${insecureHttp.join('\n  - ')}` : ''}`,
          `• Empty / Placeholder / JS Hrefs: ${emptyOrJs.length}${emptyOrJs.length ? `\n  - ${emptyOrJs.join('\n  - ')}` : ''}`,
          `• Malformed / Unclear Links: ${malformed.length}${malformed.length ? `\n  - ${malformed.join('\n  - ')}` : ''}`,
          `• Duplicate Links: ${duplicates.size}`,
          liveChecks.length ? `\nSample Live Link Probes:\n${liveChecks.join('\n')}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
        metrics: [
          { label: 'Total Scanned', value: String(rawLinks.length) },
          { label: 'Issues Found', value: String(issueCount) },
          { label: 'Valid HTTPS', value: String(validHttps.length) },
        ],
        summary: `Scanned ${rawLinks.length} links and flagged ${issueCount} potential issue(s).`,
      };
    }

    case 'xml-sitemap-checker': {
      if (!text) throw new Error('Paste your sitemap.xml source code to validate structure and URLs.');
      const parser = new DOMParser();
      const doc = parser.parseFromString(text, 'application/xml');
      const parseErr = doc.querySelector('parsererror');
      if (parseErr) {
        return {
          outputText: `XML Syntax Error Detected:\n${parseErr.textContent?.trim() || 'Malformed XML tags.'}`,
          metrics: [
            { label: 'Valid XML', value: 'No' },
            { label: 'URLs Found', value: '0' },
          ],
          summary: 'XML sitemap has syntax errors and needs repair.',
        };
      }

      const rootName = doc.documentElement?.nodeName || '';
      const locs = Array.from(doc.getElementsByTagName('loc')).map((el) => el.textContent?.trim() || '');
      const lastmods = Array.from(doc.getElementsByTagName('lastmod')).map((el) => el.textContent?.trim() || '');
      const priorities = Array.from(doc.getElementsByTagName('priority')).map((el) => Number(el.textContent?.trim()));

      const uniqueLocs = new Set(locs);
      const duplicateCount = locs.length - uniqueLocs.size;
      const badUrls = locs.filter((u) => !/^https?:\/\//i.test(u));
      const badDates = lastmods.filter((d) => !/^\d{4}-\d{2}-\d{2}/.test(d));
      const badPriorities = priorities.filter((p) => Number.isNaN(p) || p < 0 || p > 1);

      return {
        outputText: [
          `XML Sitemap Validation Report`,
          `• Root Element: <${rootName}> (${['urlset', 'sitemapindex'].includes(rootName) ? 'Valid' : 'Unexpected root tag'})`,
          `• Total <loc> URLs: ${locs.length} (Max 50,000 per file)`,
          `• Duplicate URLs: ${duplicateCount}`,
          `• Non-HTTP/HTTPS URLs: ${badUrls.length}`,
          `• Invalid <lastmod> Dates: ${badDates.length}`,
          `• Out-of-Range <priority> Values: ${badPriorities.length}`,
          '',
          locs.length ? `First 5 URLs:\n${locs.slice(0, 5).map((u, i) => `${i + 1}. ${u}`).join('\n')}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
        metrics: [
          { label: 'Valid XML', value: 'Yes' },
          { label: 'URLs Found', value: String(locs.length) },
          { label: 'Duplicates', value: String(duplicateCount) },
          { label: 'Bad URLs', value: String(badUrls.length) },
        ],
        summary: `Validated XML sitemap with ${locs.length} URL(s).`,
      };
    }

    case 'google-serp-checker': {
      const title = (input.pageTitle || 'Free Online PDF & Writing Tools — No Signup').trim();
      const desc = (
        input.metaDesc ||
        'Use 115+ free browser-based PDF, Writing, SEO, and GIF tools worldwide with zero registration.'
      ).trim();
      const url = (input.domain || 'https://www.freetoolsnosignup.com/tool/compress-pdf').trim();

      const titlePx = estimateSerpPixels(title);
      const descPx = estimateSerpPixels(desc);
      const titleOk = titlePx <= 580 && title.length >= 25;
      const descOk = descPx <= 920 && desc.length >= 70;

      const truncatedTitle = titlePx > 580 ? `${title.slice(0, 58).trim()}...` : title;
      const truncatedDesc = descPx > 920 ? `${desc.slice(0, 155).trim()}...` : desc;

      return {
        outputText: [
          `=== Google Desktop Search Snippet Preview ===`,
          `${url}`,
          `${truncatedTitle}`,
          `${truncatedDesc}`,
          `==============================================`,
          '',
          `Measurements:`,
          `• Title Width: ~${titlePx} px / 580 px max (${title.length} chars) — ${titlePx > 580 ? 'WILL TRUNCATE' : title.length < 25 ? 'Too short' : 'Optimal'}`,
          `• Description Width: ~${descPx} px / 920 px max (${desc.length} chars) — ${descPx > 920 ? 'WILL TRUNCATE' : desc.length < 70 ? 'Too short' : 'Optimal'}`,
        ].join('\n'),
        metrics: [
          { label: 'Title Pixels', value: `${titlePx}/580px` },
          { label: 'Desc Pixels', value: `${descPx}/920px` },
          { label: 'SERP Fit', value: titleOk && descOk ? 'Optimal' : 'Adjust' },
        ],
        summary: `Simulated Google SERP display width (~${titlePx}px title, ~${descPx}px description).`,
      };
    }

    case 'page-speed-insights': {
      if (!text) throw new Error('Paste your HTML source code to run a Page Speed & Core Web Vitals DOM audit.');
      const doc = new DOMParser().parseFromString(text, 'text/html');
      const allNodes = doc.querySelectorAll('*').length;
      const scripts = Array.from(doc.querySelectorAll('script[src]'));
      const blockingScripts = scripts.filter((s) => !s.hasAttribute('defer') && !s.hasAttribute('async') && s.getAttribute('type') !== 'module');
      const images = Array.from(doc.querySelectorAll('img'));
      const unlazyImages = images.filter((img) => img.getAttribute('loading') !== 'lazy');
      const noDimImages = images.filter((img) => !img.getAttribute('width') || !img.getAttribute('height'));
      const stylesheets = doc.querySelectorAll('link[rel="stylesheet"]').length;

      let score = 100;
      if (allNodes > 1500) score -= 15;
      score -= Math.min(25, blockingScripts.length * 8);
      score -= Math.min(20, unlazyImages.length * 4);
      score -= Math.min(15, noDimImages.length * 5);
      if (stylesheets > 4) score -= 10;
      score = Math.max(15, score);

      return {
        outputText: [
          `HTML Performance & Core Web Vitals Audit`,
          `• Estimated DOM Elements: ${allNodes} (Google target: < 1,500)`,
          `• Render-Blocking <script> Tags: ${blockingScripts.length} (add defer/async)`,
          `• External Stylesheets: ${stylesheets}`,
          `• Images missing loading="lazy": ${unlazyImages.length} of ${images.length}`,
          `• Images missing width/height (CLS risk): ${noDimImages.length}`,
          '',
          `Top Optimizations:`,
          blockingScripts.length ? `- Add "defer" or type="module" to ${blockingScripts.length} script tag(s).` : `- Great: No blocking external scripts detected.`,
          noDimImages.length ? `- Add explicit width & height attributes on ${noDimImages.length} image(s) to prevent Layout Shift (CLS).` : `- Great: All inspected images declare width/height.`,
        ].join('\n'),
        metrics: [
          { label: 'Perf Score', value: `${score}/100` },
          { label: 'DOM Nodes', value: String(allNodes) },
          { label: 'Blocking JS', value: String(blockingScripts.length) },
          { label: 'CLS Risks', value: String(noDimImages.length) },
        ],
        summary: `Audited HTML DOM structure and Core Web Vitals hints (${score}/100).`,
      };
    }

    case 'mobile-friendly-test': {
      if (!text) throw new Error('Paste your HTML source code to inspect mobile viewport & responsiveness.');
      const doc = new DOMParser().parseFromString(text, 'text/html');
      const viewport = doc.querySelector('meta[name="viewport"]');
      const vpContent = viewport?.getAttribute('content') || '';
      const hasDeviceWidth = /width\s*=\s*device-width/i.test(vpContent);
      const blocksZoom = /user-scalable\s*=\s*(no|0)/i.test(vpContent);
      const fixedWideInline = (text.match(/width\s*:\s*(9\d{2}|[1-9]\d{3})px/gi) || []).length;
      const smallFontInline = (text.match(/font-size\s*:\s*([1-9]|10|11)px/gi) || []).length;
      const hasMediaQueries = /@media\s*\(/i.test(text) || /sm:|md:|lg:/i.test(text);

      let score = 40;
      if (hasDeviceWidth) score += 35;
      if (!blocksZoom) score += 10;
      if (hasMediaQueries) score += 15;
      score -= Math.min(20, fixedWideInline * 10);
      score -= Math.min(15, smallFontInline * 5);
      score = Math.max(0, Math.min(100, score));

      return {
        outputText: [
          `Mobile-Friendly & Responsive Readiness Report`,
          `• Viewport Meta Tag: ${viewport ? `Found ("${vpContent}")` : 'MISSING — Add <meta name="viewport" content="width=device-width, initial-scale=1">' }`,
          `• Responsive width=device-width: ${hasDeviceWidth ? 'PASS' : 'FAIL'}`,
          `• Pinch-to-Zoom Accessibility: ${blocksZoom ? 'WARNING (user-scalable=no harms accessibility)' : 'PASS'}`,
          `• Fixed Wide Styles (>=900px): ${fixedWideInline} instance(s)`,
          `• Small Inline Fonts (<12px): ${smallFontInline} instance(s)`,
          `• Responsive Rules / Breakpoints Detected: ${hasMediaQueries ? 'Yes' : 'Not detected in pasted snippet'}`,
        ].join('\n'),
        metrics: [
          { label: 'Mobile Score', value: `${score}/100` },
          { label: 'Viewport Tag', value: hasDeviceWidth ? 'PASS' : 'MISSING' },
          { label: 'Fixed Overflow', value: String(fixedWideInline) },
        ],
        summary: `Evaluated mobile responsiveness (${score}/100).`,
      };
    }

    case 'schema-generator': {
      const schemaType = input.schemaType || 'Article';
      const title = (input.pageTitle || topic || 'My Webpage Title').trim();
      const desc = (input.metaDesc || 'Helpful online guide and resource.').trim();
      const url = (input.domain || 'https://www.freetoolsnosignup.com/').trim();
      const image = (input.imageUrl || 'https://www.freetoolsnosignup.com/og-preview.png').trim();
      const today = new Date().toISOString().split('T')[0];

      let payload: Record<string, unknown>;
      if (schemaType === 'FAQPage') {
        payload = {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: title,
              acceptedAnswer: { '@type': 'Answer', text: desc },
            },
          ],
        };
      } else if (schemaType === 'Product') {
        payload = {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: title,
          description: desc,
          image,
          url,
          offers: {
            '@type': 'Offer',
            priceCurrency: 'USD',
            price: '0.00',
            availability: 'https://schema.org/InStock',
          },
        };
      } else if (schemaType === 'Organization') {
        payload = {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: title,
          url,
          logo: image,
          description: desc,
        };
      } else if (schemaType === 'SoftwareApplication') {
        payload = {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: title,
          operatingSystem: 'Any',
          applicationCategory: 'UtilitiesApplication',
          url,
          description: desc,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        };
      } else {
        payload = {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: title,
          description: desc,
          image,
          mainEntityOfPage: url,
          datePublished: today,
          dateModified: today,
        };
      }

      const scriptHtml = `<script type="application/ld+json">\n${JSON.stringify(payload, null, 2)}\n</script>`;
      return {
        outputText: scriptHtml,
        metrics: [
          { label: 'Schema Type', value: schemaType },
          { label: 'Format', value: 'JSON-LD' },
        ],
        downloadFilename: `schema-${schemaType.toLowerCase()}.html`,
        downloadMime: 'text/html',
        summary: `Generated valid JSON-LD ${schemaType} structured data.`,
      };
    }

    case 'open-graph-generator': {
      const title = (input.pageTitle || 'FreeToolsNoSignup.com — Free Online Tools').trim();
      const desc = (input.metaDesc || '115+ free browser-based PDF, Writing, SEO, and GIF tools with zero registration.').trim();
      const url = (input.domain || 'https://www.freetoolsnosignup.com/').trim();
      const image = (input.imageUrl || 'https://www.freetoolsnosignup.com/og-cover.png').trim();
      const html = [
        `<!-- Open Graph / Facebook / LinkedIn -->`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:url" content="${url}" />`,
        `<meta property="og:title" content="${title}" />`,
        `<meta property="og:description" content="${desc}" />`,
        `<meta property="og:image" content="${image}" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        ``,
        `<!-- X / Twitter Card -->`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:url" content="${url}" />`,
        `<meta name="twitter:title" content="${title}" />`,
        `<meta name="twitter:description" content="${desc}" />`,
        `<meta name="twitter:image" content="${image}" />`,
      ].join('\n');

      return {
        outputText: html,
        metrics: [
          { label: 'OG Title', value: `${title.length} chars` },
          { label: 'OG Desc', value: `${desc.length} chars` },
          { label: 'Tags Built', value: '12' },
        ],
        downloadFilename: 'open-graph-tags.html',
        downloadMime: 'text/html',
        summary: 'Generated complete Open Graph & Twitter Card social share tags.',
      };
    }

    // =====================================================================
    // GROUP C - TEXT TOOLS (10)
    // =====================================================================
    case 'remove-duplicate-lines': {
      if (!text) throw new Error('Paste multi-line text to remove duplicate lines.');
      const lines = text.split(/\r?\n/);
      const seen = new Set<string>();
      const unique: string[] = [];
      for (const line of lines) {
        const key = line.trim();
        if (!seen.has(key)) {
          seen.add(key);
          unique.push(line);
        }
      }
      const removed = lines.length - unique.length;
      return {
        outputText: unique.join('\n'),
        metrics: [
          { label: 'Original Lines', value: String(lines.length) },
          { label: 'Unique Kept', value: String(unique.length) },
          { label: 'Removed', value: String(removed) },
        ],
        downloadFilename: 'unique-lines.txt',
        downloadMime: 'text/plain',
        summary: `Removed ${removed} duplicate line(s) while keeping first-seen order.`,
      };
    }

    case 'sort-text-lines': {
      if (!text) throw new Error('Paste lines to sort.');
      const mode = input.sortOrder || 'az';
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      const sorted = [...lines];
      if (mode === 'az') sorted.sort((a, b) => a.localeCompare(b));
      else if (mode === 'za') sorted.sort((a, b) => b.localeCompare(a));
      else if (mode === 'short') sorted.sort((a, b) => a.length - b.length);
      else if (mode === 'long') sorted.sort((a, b) => b.length - a.length);
      else if (mode === 'num') sorted.sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0));
      else if (mode === 'shuffle') {
        for (let i = sorted.length - 1; i > 0; i--) {
          const j = cryptoRandInt(i + 1);
          [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
        }
      }
      return {
        outputText: sorted.join('\n'),
        metrics: [
          { label: 'Lines Sorted', value: String(sorted.length) },
          { label: 'Order Mode', value: mode.toUpperCase() },
        ],
        downloadFilename: 'sorted-lines.txt',
        downloadMime: 'text/plain',
        summary: `Sorted ${sorted.length} line(s) using ${mode.toUpperCase()} order.`,
      };
    }

    case 'reverse-text': {
      if (!text) throw new Error('Enter text to reverse.');
      const mode = input.reverseMode || 'chars';
      let result = '';
      if (mode === 'chars') {
        result = Array.from(text).reverse().join('');
      } else if (mode === 'words') {
        result = text.split(/\s+/).reverse().join(' ');
      } else {
        result = text.split(/\r?\n/).reverse().join('\n');
      }
      return {
        outputText: result,
        metrics: [
          { label: 'Mode', value: mode.toUpperCase() },
          { label: 'Length', value: `${result.length} chars` },
        ],
        downloadFilename: 'reversed-text.txt',
        downloadMime: 'text/plain',
        summary: `Reversed text by ${mode}.`,
      };
    }

    case 'random-word-generator': {
      const n = Math.max(1, Math.min(100, input.count || 12));
      const picks: string[] = [];
      for (let i = 0; i < n; i++) {
        picks.push(pickRandom(RANDOM_WORD_BANK));
      }
      return {
        outputText: `${picks.join('\n')}\n\nComma-separated:\n${picks.join(', ')}`,
        metrics: [{ label: 'Words Generated', value: String(n) }],
        downloadFilename: 'random-words.txt',
        downloadMime: 'text/plain',
        summary: `Picked ${n} cryptographically random word(s).`,
      };
    }

    case 'fake-name-generator': {
      const n = Math.max(1, Math.min(50, input.count || 8));
      const personas = Array.from({ length: n }, (_, idx) => {
        const first = pickRandom(FIRST_NAMES);
        const last = pickRandom(LAST_NAMES);
        const num = cryptoRandInt(900) + 100;
        const username = `${first.toLowerCase()}.${last.toLowerCase()}${num}`;
        return `${idx + 1}. ${first} ${last}  |  @${username}  |  ${username}@example.com`;
      });
      return {
        outputText: `Sample QA Test Names (for testing & mockups only):\n\n${personas.join('\n')}`,
        metrics: [{ label: 'Profiles', value: String(n) }],
        downloadFilename: 'sample-names.txt',
        downloadMime: 'text/plain',
        summary: `Generated ${n} realistic sample name(s) and test emails.`,
      };
    }

    case 'fake-address-generator': {
      const n = Math.max(1, Math.min(30, input.count || 6));
      const addresses = Array.from({ length: n }, (_, idx) => {
        const houseNo = cryptoRandInt(8900) + 100;
        const street = pickRandom(STREET_NAMES);
        const loc = pickRandom(SAMPLE_CITIES);
        return `${idx + 1}. ${houseNo} ${street}, ${loc.city}, ${loc.state} ${loc.zip}, ${loc.country}`;
      });
      return {
        outputText: `Sample QA Test Addresses (fictional data for forms & testing):\n\n${addresses.join('\n')}`,
        metrics: [{ label: 'Addresses', value: String(n) }],
        downloadFilename: 'sample-addresses.txt',
        downloadMime: 'text/plain',
        summary: `Generated ${n} formatted sample address(es) for QA testing.`,
      };
    }

    case 'text-to-binary': {
      if (!text) throw new Error('Enter text to encode into 8-bit binary.');
      const bytes = new TextEncoder().encode(text);
      const bin = Array.from(bytes, (b) => b.toString(2).padStart(8, '0')).join(' ');
      return {
        outputText: bin,
        metrics: [
          { label: 'UTF-8 Bytes', value: String(bytes.length) },
          { label: 'Total Bits', value: String(bytes.length * 8) },
        ],
        downloadFilename: 'binary.txt',
        downloadMime: 'text/plain',
        summary: `Encoded ${bytes.length} UTF-8 byte(s) into ${bytes.length * 8} binary bits.`,
      };
    }

    case 'binary-to-text': {
      if (!text) throw new Error('Enter binary 0s and 1s to decode back into text.');
      const cleaned = text.replace(/\s+/g, '');
      if (!/^[01]+$/.test(cleaned) || cleaned.length % 8 !== 0) {
        throw new Error('Binary input must contain only 0 and 1 in complete 8-bit groups (multiples of 8 bits).');
      }
      const bytes = new Uint8Array(cleaned.length / 8);
      for (let i = 0; i < bytes.length; i++) {
        bytes[i] = parseInt(cleaned.slice(i * 8, i * 8 + 8), 2);
      }
      const decoded = new TextDecoder().decode(bytes);
      return {
        outputText: decoded,
        metrics: [
          { label: 'Decoded Bytes', value: String(bytes.length) },
          { label: 'Characters', value: String(decoded.length) },
        ],
        downloadFilename: 'decoded-text.txt',
        downloadMime: 'text/plain',
        summary: `Decoded ${bytes.length} binary byte(s) cleanly back into text.`,
      };
    }

    case 'url-encoder': {
      if (!text) throw new Error('Enter text or URL query string to encode.');
      const encoded = encodeURIComponent(text);
      return {
        outputText: encoded,
        metrics: [
          { label: 'Input Chars', value: String(text.length) },
          { label: 'Encoded Chars', value: String(encoded.length) },
        ],
        downloadFilename: 'encoded-url.txt',
        downloadMime: 'text/plain',
        summary: 'Percent-encoded input cleanly for safe URL parameters.',
      };
    }

    case 'url-decoder': {
      if (!text) throw new Error('Enter an encoded URL string to decode.');
      try {
        const decoded = decodeURIComponent(text.replace(/\+/g, ' '));
        return {
          outputText: decoded,
          metrics: [
            { label: 'Encoded Chars', value: String(text.length) },
            { label: 'Decoded Chars', value: String(decoded.length) },
          ],
          downloadFilename: 'decoded-url.txt',
          downloadMime: 'text/plain',
          summary: 'Decoded percent-encoded URL back into readable text.',
        };
      } catch {
        throw new Error('Malformed percent-encoded sequence found in URL input.');
      }
    }

    // =====================================================================
    // GROUP D - YOUTUBE & SOCIAL (10)
    // =====================================================================
    case 'youtube-thumbnail-downloader': {
      const videoUrl = (input.urlInput || input.domain || text || '').trim();
      const videoId = extractYouTubeId(videoUrl);
      if (!videoId) {
        throw new Error('Enter a valid YouTube video URL (youtube.com/watch?v=... or youtu.be/...) or 11-character video ID.');
      }

      const maxRes = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
      const sdRes = `https://i.ytimg.com/vi/${videoId}/sddefault.jpg`;
      const hqRes = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
      const mqRes = `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;

      let selectedUrl = hqRes;
      let blob: Blob | undefined;
      for (const candidate of [maxRes, sdRes, hqRes]) {
        try {
          const resp = await fetch(candidate);
          if (resp.ok) {
            const candidateBlob = await resp.blob();
            // maxresdefault returns a tiny 120x90 placeholder if unavailable (~1KB)
            if (candidateBlob.size > 3000 || candidate === hqRes) {
              selectedUrl = candidate;
              blob = candidateBlob;
              break;
            }
          }
        } catch {
          // Try next resolution
        }
      }

      const previewObjectUrl = blob ? URL.createObjectURL(blob) : selectedUrl;
      const resLabel = selectedUrl.includes('maxresdefault')
        ? '1280x720 (HD)'
        : selectedUrl.includes('sddefault')
        ? '640x480 (SD)'
        : '480x360 (HQ)';

      return {
        outputText: [
          `YouTube Video ID: ${videoId}`,
          `• HD (1280x720): ${maxRes}`,
          `• SD (640x480): ${sdRes}`,
          `• HQ (480x360): ${hqRes}`,
          `• MQ (320x180): ${mqRes}`,
        ].join('\n'),
        metrics: [
          { label: 'Video ID', value: videoId },
          { label: 'Preview Quality', value: resLabel },
        ],
        previewUrl: previewObjectUrl,
        previewKind: 'image',
        downloadBlob: blob,
        downloadFilename: `youtube-thumbnail-${videoId}.jpg`,
        downloadMime: 'image/jpeg',
        summary: `Loaded ${resLabel} YouTube thumbnail for video ${videoId}.`,
      };
    }

    case 'youtube-description-generator': {
      const kws = keywordsList.length ? keywordsList : [topic, `${topic} tutorial`, 'free tools'];
      const tagStr = kws.slice(0, 5).map((k) => `#${sanitizeHashtagToken(k)}`).filter((t) => t.length > 1).join(' ');
      const desc = [
        `Learn everything you need to know about ${topic} in this step-by-step video! Whether you are just getting started or looking for faster workflows, this walkthrough covers practical tips you can use right away.`,
        '',
        `⏱️ CHAPTERS / TIMESTAMPS`,
        `00:00 — Introduction to ${topic}`,
        `01:15 — Key Setup & First Steps`,
        `03:40 — Common Mistakes to Avoid`,
        `06:10 — Pro Tips & Final Checklist`,
        '',
        `📌 KEY TOPICS COVERED`,
        ...kws.map((k) => `• ${k}`),
        '',
        `🔗 USEFUL LINKS & RESOURCES`,
        `• Website / Tools: https://www.freetoolsnosignup.com/`,
        '',
        `Subscribe for more practical tutorials on ${topic}!`,
        '',
        tagStr,
      ].join('\n');

      return {
        outputText: desc,
        metrics: [
          { label: 'Characters', value: `${desc.length}/5000` },
          { label: 'Words', value: String(getWords(desc).length) },
        ],
        downloadFilename: 'youtube-description.txt',
        downloadMime: 'text/plain',
        summary: `Built SEO-structured YouTube description with chapters for "${topic}".`,
      };
    }

    case 'youtube-tags-generator': {
      const words = topic.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
      const year = new Date().getFullYear();
      const base = words.join(' ');
      const candidates = Array.from(
        new Set([
          base,
          `${base} tutorial`,
          `${base} guide`,
          `${base} tips`,
          `how to ${base}`,
          `${base} ${year}`,
          `${base} for beginners`,
          `best ${base}`,
          `free ${base}`,
          `${base} step by step`,
          `${base} explained`,
          ...keywordsList,
          ...words,
        ])
      ).filter(Boolean);

      const fitted: string[] = [];
      let totalLen = 0;
      for (const tag of candidates) {
        const addLen = (fitted.length ? 2 : 0) + tag.length;
        if (totalLen + addLen <= 490) {
          fitted.push(tag);
          totalLen += addLen;
        }
      }
      const commaOutput = fitted.join(', ');
      return {
        outputText: `Comma-Separated (Ready to Paste into YouTube Studio):\n${commaOutput}\n\nIndividual Tags:\n${fitted.map((t, i) => `${i + 1}. ${t}`).join('\n')}`,
        metrics: [
          { label: 'Tags Count', value: String(fitted.length) },
          { label: 'Characters', value: `${commaOutput.length}/500` },
        ],
        downloadFilename: 'youtube-tags.txt',
        downloadMime: 'text/plain',
        summary: `Generated ${fitted.length} YouTube tags (${commaOutput.length}/500 chars).`,
      };
    }

    case 'instagram-caption-generator': {
      const clean = sanitizeHashtagToken(topic) || 'daily';
      const captions = [
        `1. Reel / Carousel Hook:\nStop scrolling if you care about ${topic} 👇\nSave this post so you never lose these steps.\n.\n#${clean} #reels #tips #creators`,
        `2. Minimal Aesthetic:\nLess noise. Better ${topic}. ✨\n#${clean} #minimal #workflow`,
        `3. Storytelling Post:\nSix months ago, ${topic.toLowerCase()} felt overwhelming. Today it takes minutes. Small daily steps add up faster than you think.\n#${clean} #growth #mindset`,
        `4. Community Question:\nBe honest — what is your biggest challenge with ${topic} right now? Tell me in the comments! 💬\n#${clean}tips #community`,
      ];
      return {
        outputText: captions.join('\n\n---\n\n'),
        metrics: [{ label: 'Captions', value: String(captions.length) }],
        downloadFilename: 'instagram-captions.txt',
        downloadMime: 'text/plain',
        summary: `Generated ${captions.length} Instagram captions for "${topic}".`,
      };
    }

    case 'tiktok-hashtag-generator': {
      const slugToken = sanitizeHashtagToken(topic) || 'creator';
      const words = topic.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
      const tags = Array.from(
        new Set([
          `#${slugToken}`,
          ...words.map((w) => `#${w}`),
          `#${slugToken}tips`,
          `#${slugToken}hacks`,
          `#learn${slugToken}`,
          `#${slugToken}tok`,
          '#fyp',
          '#foryou',
          '#foryoupage',
          '#learnontiktok',
          '#tutorial',
          '#trending',
        ])
      ).slice(0, 15);
      return {
        outputText: tags.join(' '),
        metrics: [{ label: 'TikTok Hashtags', value: String(tags.length) }],
        summary: `Generated ${tags.length} discovery + niche hashtags for TikTok.`,
      };
    }

    case 'twitter-character-counter': {
      const urlRegex = /https?:\/\/[^\s]+/gi;
      const urls = text.match(urlRegex) || [];
      let weightedLen = text.length;
      for (const u of urls) {
        weightedLen = weightedLen - u.length + 23; // X/Twitter t.co fixed 23-char weight
      }
      const remaining280 = 280 - weightedLen;
      const mentions = (text.match(/@[A-Za-z0-9_]+/g) || []).length;
      const hashtags = (text.match(/#[A-Za-z0-9_]+/g) || []).length;

      // Auto-split into 280-char thread chunks
      const words = getWords(text);
      const chunks: string[] = [];
      let current = '';
      for (const w of words) {
        if ((current + ' ' + w).trim().length > 265) {
          chunks.push(current.trim());
          current = w;
        } else {
          current = (current + ' ' + w).trim();
        }
      }
      if (current) chunks.push(current);

      const threadPreview =
        chunks.length > 1
          ? `\nAuto-Split Thread Preview (${chunks.length} posts):\n` +
            chunks.map((c, i) => `[${i + 1}/${chunks.length}] ${c}`).join('\n\n')
          : text || 'Start typing above to count X / Twitter characters.';

      return {
        outputText: threadPreview,
        metrics: [
          { label: 'Weighted Length', value: `${weightedLen}/280` },
          { label: 'Remaining', value: String(remaining280) },
          { label: 'URLs / Tags', value: `${urls.length} / ${hashtags}` },
          { label: 'Mentions', value: String(mentions) },
        ],
        summary: `Counted ${weightedLen} weighted character(s) (${chunks.length || 1} post(s)).`,
      };
    }

    case 'facebook-post-generator': {
      const posts = [
        `1. Engagement Question:\nQuick question for the community — how are you currently handling ${topic}? Drop your best tip below so everyone can learn! 👇`,
        `2. Helpful Value Post:\nLooking for a faster, simpler way to work with ${topic}? Here is a quick 3-step approach you can try today:\n✅ Start with one clear goal\n✅ Keep your steps simple and repeatable\n✅ Save what works for next time\n\nShare this post with a friend who needs it today!`,
        `3. Short Update:\nWorking on ${topic} this week? Stay consistent and keep things straightforward — results follow steady habits.`,
      ];
      return {
        outputText: posts.join('\n\n---\n\n'),
        metrics: [{ label: 'Posts Created', value: String(posts.length) }],
        downloadFilename: 'facebook-posts.txt',
        downloadMime: 'text/plain',
        summary: `Drafted ${posts.length} Facebook post formats for "${topic}".`,
      };
    }

    case 'linkedin-post-generator': {
      const kws = keywordsList.length ? keywordsList : [topic, 'productivity', 'workflow'];
      const tags = kws.slice(0, 4).map((k) => `#${sanitizeHashtagToken(k)}`).filter((t) => t.length > 1).join(' ');
      const post = [
        `Most people overcomplicate ${topic}.`,
        '',
        `After testing different workflows, one lesson stands out: simplicity wins every time.`,
        '',
        `Here are 3 things that consistently make the biggest difference with ${topic}:`,
        '',
        `1. Focus on clarity before speed — define the outcome first.`,
        `2. Remove unnecessary friction so your team actually sticks to the process.`,
        `3. Review real results weekly instead of guessing.`,
        '',
        `What is one change that improved ${topic.toLowerCase()} for you or your team? Let's compare notes in the comments.`,
        '',
        tags,
      ].join('\n');

      return {
        outputText: post,
        metrics: [
          { label: 'Words', value: String(getWords(post).length) },
          { label: 'Readability', value: 'Scannable' },
        ],
        downloadFilename: 'linkedin-post.txt',
        downloadMime: 'text/plain',
        summary: `Created a scannable LinkedIn post on "${topic}".`,
      };
    }

    case 'bio-generator': {
      const specialty = keywordsList[0] || 'Digital Tools & Productivity';
      const bios = [
        `1. Instagram Bio (<=150 chars):\n✨ Helping you master ${topic}\n🚀 ${specialty} | Practical guides & tips\n👇 Free resources below`,
        `2. X / Twitter Bio (<=160 chars):\nSharing practical insights on ${topic} & ${specialty}. Building useful workflows in public. No fluff.`,
        `3. TikTok Bio (<=80 chars):\nDaily ${topic} tips ⚡ | ${specialty} made simple`,
        `4. LinkedIn Headline:\n${topic} Specialist | Helping Teams Simplify ${specialty} & Scale Results`,
        `5. YouTube Channel About:\nWelcome! This channel breaks down ${topic} and ${specialty} into clear, beginner-friendly tutorials you can apply immediately.`,
      ];
      return {
        outputText: bios.join('\n\n'),
        metrics: [{ label: 'Bios Generated', value: '5 platforms' }],
        downloadFilename: 'social-bios.txt',
        downloadMime: 'text/plain',
        summary: `Generated tailored bios across 5 major platforms for "${topic}".`,
      };
    }

    case 'qr-code-generator': {
      const content = (input.urlInput || text || topic || '').trim();
      if (!content) throw new Error('Enter a URL, email, phone number, or text to encode as a QR code.');
      const dataUrl = await QRCode.toDataURL(content, {
        width: 512,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#0A1633',
          light: '#FFFFFF',
        },
      });
      const resp = await fetch(dataUrl);
      const blob = await resp.blob();
      const previewUrl = URL.createObjectURL(blob);

      return {
        outputText: `QR Code generated for:\n${content}\n\nSize: 512x512 PNG · Colors: Royal Navy #0A1633 on Pure White #FFFFFF`,
        metrics: [
          { label: 'Resolution', value: '512x512 px' },
          { label: 'Format', value: 'PNG' },
          { label: 'Encoded Chars', value: String(content.length) },
        ],
        previewUrl,
        previewKind: 'image',
        downloadBlob: blob,
        downloadFilename: 'qrcode.png',
        downloadMime: 'image/png',
        summary: `Generated a sharp 512x512 PNG QR Code ready to download.`,
      };
    }

    default:
      throw new Error(`Unsupported writing tool: ${slug}`);
  }
}
