import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, RefreshCw } from 'lucide-react';
import { downloadTextFile } from './seo25Export';

const LATIN_BANK = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do',
  'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'enim',
  'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip',
  'ex', 'ea', 'commodo', 'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
  'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint', 'occaecat', 'cupidatat',
  'non', 'proident', 'sunt', 'culpa', 'qui', 'officia', 'deserunt', 'mollit', 'anim', 'id',
  'est', 'laborum', 'curabitur', 'pretium', 'tincidunt', 'lacus', 'viverra', 'maecenas', 'accumsan', 'pharetra',
  'massa', 'ultricies', 'mi', 'eget', 'mauris', 'sapien', 'faucibus', 'molestie', 'ac', 'feugiat',
  'lectus', 'vestibulum', 'mattis', 'ullamcorper', 'vel', 'eros', 'donec', 'odio', 'orci', 'dapibus',
  'ultrices', 'iaculis', 'nunc', 'augue', 'interdum', 'posuere', 'cubilia', 'curae', 'integer', 'malesuada',
  'fames', 'turpis', 'egestas', 'pellentesque', 'habitant', 'morbi', 'tristique', 'senectus', 'netus', 'elementum',
  'pulvinar', 'etiam', 'quam', 'sollicitudin', 'aliquam', 'sagittis', 'vitae', 'congue', 'ornare', 'aenean',
];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateVariedLorem(
  paragraphs: number,
  sentencesPerPara: number,
  wordsPerSentence: number,
  startWithLorem: boolean,
  seed: number,
): string {
  const rng = mulberry32(seed * 2654435761 + paragraphs * 31 + sentencesPerPara * 17 + wordsPerSentence * 13);
  const paraList: string[] = [];

  for (let p = 0; p < paragraphs; p += 1) {
    const sentences: string[] = [];
    for (let s = 0; s < sentencesPerPara; s += 1) {
      const targetLen = Math.max(
        4,
        wordsPerSentence + Math.floor((rng() - 0.5) * Math.min(6, Math.max(2, Math.floor(wordsPerSentence / 3)))),
      );
      const words: string[] = [];
      let prevIdx = -1;

      if (p === 0 && s === 0 && startWithLorem) {
        const opening = ['Lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit'];
        for (let k = 0; k < Math.min(opening.length, targetLen); k += 1) {
          words.push(opening[k]);
        }
      }

      while (words.length < targetLen) {
        let idx = Math.floor(rng() * LATIN_BANK.length);
        if (idx === prevIdx) idx = (idx + 7) % LATIN_BANK.length;
        prevIdx = idx;
        words.push(LATIN_BANK[idx]);
      }

      // Add a natural comma inside longer sentences
      if (words.length >= 9) {
        const commaPos = Math.floor(words.length / 2);
        words[commaPos] = `${words[commaPos]},`;
      }

      const first = words[0];
      words[0] = first.charAt(0).toUpperCase() + first.slice(1);
      sentences.push(`${words.join(' ')}.`);
    }
    paraList.push(sentences.join(' '));
  }

  return paraList.join('\n\n');
}

export const LoremIpsumAdvancedTool: React.FC = () => {
  const [paragraphs, setParagraphs] = useState(3);
  const [sentencesPerPara, setSentencesPerPara] = useState(4);
  const [wordsPerSentence, setWordsPerSentence] = useState(12);
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [seed, setSeed] = useState(1);
  const [copied, setCopied] = useState(false);

  const output = useMemo(
    () => generateVariedLorem(paragraphs, sentencesPerPara, wordsPerSentence, startWithLorem, seed),
    [paragraphs, sentencesPerPara, wordsPerSentence, startWithLorem, seed],
  );

  const stats = useMemo(() => {
    const words = output.trim() ? output.trim().split(/\s+/).length : 0;
    const chars = output.length;
    const sentences = (output.match(/\./g) ?? []).length;
    return { words, chars, sentences };
  }, [output]);

  useEffect(() => {
    setCopied(false);
  }, [output]);

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    if (!output) return;
    downloadTextFile('lorem-ipsum.txt', output);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Word Count</p>
          <p data-testid="lorem-words" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {stats.words}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Paragraphs</p>
          <p className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">{paragraphs}</p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Sentences</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">{stats.sentences}</p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Characters</p>
          <p className="mt-1 text-2xl font-extrabold text-[#16A34A] tabular-nums">{stats.chars}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="block space-y-1.5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
            <span>Paragraphs</span>
            <span className="font-mono text-[#7C3AED]">{paragraphs}</span>
          </div>
          <input
            type="range"
            aria-label="Paragraphs Count"
            min={1}
            max={10}
            value={paragraphs}
            onChange={(e) => setParagraphs(Number(e.target.value))}
            className="w-full accent-[#7C3AED]"
          />
        </label>

        <label className="block space-y-1.5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
            <span>Sentences / Paragraph</span>
            <span className="font-mono text-[#7C3AED]">{sentencesPerPara}</span>
          </div>
          <input
            type="range"
            aria-label="Sentences Per Paragraph"
            min={2}
            max={10}
            value={sentencesPerPara}
            onChange={(e) => setSentencesPerPara(Number(e.target.value))}
            className="w-full accent-[#7C3AED]"
          />
        </label>

        <label className="block space-y-1.5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
            <span>Avg Words / Sentence</span>
            <span className="font-mono text-[#7C3AED]">{wordsPerSentence}</span>
          </div>
          <input
            type="range"
            aria-label="Words Per Sentence"
            min={6}
            max={24}
            value={wordsPerSentence}
            onChange={(e) => setWordsPerSentence(Number(e.target.value))}
            className="w-full accent-[#7C3AED]"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
        <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A1633] cursor-pointer">
          <input
            type="checkbox"
            checked={startWithLorem}
            onChange={(e) => setStartWithLorem(e.target.checked)}
            className="w-4 h-4 accent-[#7C3AED]"
          />
          <span>Start with &ldquo;Lorem ipsum dolor sit amet...&rdquo;</span>
        </label>

        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#0A1633]/15 hover:bg-[#0A1633] hover:text-[#E5C158] text-xs font-bold text-[#0A1633] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>New Variation</span>
        </button>
      </div>

      <label className="block space-y-2">
        <span className="text-sm font-bold text-[#0A1633]">Generated Placeholder Text</span>
        <textarea
          rows={10}
          readOnly
          aria-label="Generated Lorem Ipsum"
          data-testid="lorem-output"
          value={output}
          className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm text-[#0A1633] leading-relaxed"
        />
      </label>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Text Copied' : 'Copy Text'}</span>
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
