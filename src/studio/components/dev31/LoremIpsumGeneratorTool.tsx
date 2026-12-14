import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, FileText, RefreshCw } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './dev31Export';

type LoremUnit = 'paragraphs' | 'sentences' | 'words';

const LOREM_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
  'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
  'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
  'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo',
  'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate', 'velit',
  'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint', 'occaecat',
  'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia', 'deserunt',
  'mollit', 'anim', 'id', 'est', 'laborum', 'curabitur', 'pretium', 'tincidunt',
  'lacus', 'nulla', 'gravida', 'orci', 'a', 'odio', 'nullam', 'varius', 'turpis',
  'et', 'commodo', 'pharetra', 'est', 'eros', 'bibendum', 'elit', 'nec', 'luctus',
  'magna', 'felis', 'sollicitudin', 'mauris', 'integer', 'in', 'mauris', 'eu',
  'nibh', 'euismod', 'gravida', 'praesent', 'sapien', 'massa', 'convallis', 'pellentesque',
  'nec', 'egestas', 'non', 'nisi', 'vivamus', 'suscipit', 'tortor', 'eget', 'felis',
  'porttitor', 'volutpat', 'donec', 'rutrum', 'congue', 'leo', 'eget', 'malesuada',
  'vestibulum', 'ac', 'diam', 'sit', 'amet', 'quam', 'vehicula', 'elementum',
];

const OPENING_SENTENCE =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildSentence(rng: () => number): string {
  const len = 8 + Math.floor(rng() * 9); // 8..16 words
  const words: string[] = [];
  let prev = '';
  for (let i = 0; i < len; i++) {
    let pick = LOREM_WORDS[Math.floor(rng() * LOREM_WORDS.length)];
    if (pick === prev) {
      pick = LOREM_WORDS[(Math.floor(rng() * LOREM_WORDS.length) + 7) % LOREM_WORDS.length];
    }
    prev = pick;
    words.push(pick);
  }
  words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
  if (len >= 11 && rng() > 0.4) {
    const commaIdx = 3 + Math.floor(rng() * (len - 6));
    words[commaIdx] = `${words[commaIdx]},`;
  }
  return `${words.join(' ')}.`;
}

function generateLorem(
  unit: LoremUnit,
  count: number,
  startWithLorem: boolean,
  seed: number,
): string {
  const safeCount = Math.min(200, Math.max(1, Math.round(Number.isFinite(count) ? count : 1)));
  const rng = mulberry32(seed);

  if (unit === 'words') {
    const out: string[] = [];
    if (startWithLorem) {
      const opening = ['Lorem', 'ipsum', 'dolor', 'sit', 'amet'];
      for (let i = 0; i < Math.min(safeCount, opening.length); i++) {
        out.push(opening[i]);
      }
    }
    while (out.length < safeCount) {
      out.push(LOREM_WORDS[Math.floor(rng() * LOREM_WORDS.length)]);
    }
    return out.join(' ');
  }

  if (unit === 'sentences') {
    const sentences: string[] = [];
    for (let i = 0; i < safeCount; i++) {
      if (i === 0 && startWithLorem) {
        sentences.push(OPENING_SENTENCE);
      } else {
        sentences.push(buildSentence(rng));
      }
    }
    return sentences.join(' ');
  }

  // paragraphs
  const paragraphs: string[] = [];
  for (let p = 0; p < safeCount; p++) {
    const sentenceCount = 3 + Math.floor(rng() * 3); // 3..5 varied sentences
    const sList: string[] = [];
    for (let s = 0; s < sentenceCount; s++) {
      if (p === 0 && s === 0 && startWithLorem) {
        sList.push(OPENING_SENTENCE);
      } else {
        sList.push(buildSentence(rng));
      }
    }
    paragraphs.push(sList.join(' '));
  }
  return paragraphs.join('\n\n');
}

function nextCryptoSeed(): number {
  const buf = new Uint32Array(1);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(buf);
    return buf[0] || 1337;
  }
  return 20261214;
}

export const LoremIpsumGeneratorTool: React.FC = () => {
  const [unit, setUnit] = useState<LoremUnit>('paragraphs');
  const [count, setCount] = useState<number>(3);
  const [startWithLorem, setStartWithLorem] = useState<boolean>(true);
  const [seed, setSeed] = useState<number>(424242);
  const [copied, setCopied] = useState<boolean>(false);

  const generated = useMemo(
    () => generateLorem(unit, count, startWithLorem, seed),
    [unit, count, startWithLorem, seed],
  );

  const stats = useMemo(() => {
    const words = generated.trim() ? generated.trim().split(/\s+/).length : 0;
    const sentences = generated.trim()
      ? generated.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = generated.trim() ? generated.split(/\n\s*\n/).length : 0;
    return { words, sentences, paragraphs, chars: generated.length };
  }, [generated]);

  useEffect(() => {
    setCopied(false);
  }, [generated]);

  const handleCopy = async () => {
    if (!generated) return;
    const ok = await copyTextToClipboard(generated);
    setCopied(ok);
  };

  const handleDownload = () => {
    if (!generated) return;
    downloadTextFile(`lorem-ipsum-${unit}-${count}.txt`, generated);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Lorem Ipsum Generator</h2>
              <p className="text-xs text-slate-500">Varied Latin placeholder paragraphs, sentences, or exact word counts</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSeed(nextCryptoSeed())}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#7C3AED] hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Regenerate
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Text'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .txt
            </button>
          </div>
        </div>

        <div className="mb-5 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-3">
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">Generate By</span>
            <div className="flex gap-1.5">
              {(['paragraphs', 'sentences', 'words'] as LoremUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => {
                    setUnit(u);
                    if (u === 'words' && count < 10) setCount(50);
                    if (u === 'paragraphs' && count > 20) setCount(3);
                  }}
                  className={`flex-1 rounded-lg px-2.5 py-2 text-xs font-bold capitalize ${
                    unit === u
                      ? 'bg-[#0A1633] text-[#E5C158]'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="lorem-count" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Count ({unit})
            </label>
            <input
              id="lorem-count"
              type="number"
              min={1}
              max={200}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>

          <div className="flex items-end pb-1">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0A1633]">
              <input
                id="lorem-start"
                type="checkbox"
                checked={startWithLorem}
                onChange={(e) => setStartWithLorem(e.target.checked)}
                className="h-4 w-4 rounded accent-[#0A1633]"
              />
              Start with &quot;Lorem ipsum dolor sit amet...&quot;
            </label>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-[#0A1633] p-3 text-white">
            <p className="text-[11px] text-slate-300">Words</p>
            <p data-testid="lorem-words" className="mt-0.5 text-xl font-extrabold text-[#E5C158]">
              {stats.words}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3">
            <p className="text-[11px] text-slate-600">Paragraphs</p>
            <p className="mt-0.5 text-xl font-extrabold text-[#0A1633]">{stats.paragraphs}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3">
            <p className="text-[11px] text-slate-600">Sentences</p>
            <p className="mt-0.5 text-xl font-extrabold text-[#0A1633]">{stats.sentences}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3">
            <p className="text-[11px] text-slate-600">Characters</p>
            <p className="mt-0.5 text-xl font-extrabold text-[#16A34A]">{stats.chars}</p>
          </div>
        </div>

        <pre
          data-testid="lorem-output"
          className="min-h-[200px] whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-[#FAF8F3] p-4 font-sans text-sm leading-relaxed text-[#0A1633]"
        >
          {generated}
        </pre>
      </div>
    </div>
  );
};
