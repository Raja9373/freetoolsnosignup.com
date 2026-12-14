import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, RefreshCw } from 'lucide-react';
import { cryptoRandomInt, downloadTxtFile } from './textExportHelper';

const LOREM_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
  'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
  'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
  'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo',
  'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate', 'velit',
  'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint', 'occaecat',
  'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia', 'deserunt',
  'mollit', 'anim', 'id', 'est', 'laborum', 'curabitur', 'pretium', 'tincidunt',
  'lacus', 'integer', 'feugiat', 'scelerisque', 'varius', 'morbi', 'tristique',
  'senectus', 'netus', 'malesuada', 'fames', 'turpis', 'egestas', 'viverra',
  'maecenas', 'accumsan', 'pharetra', 'massa', 'ultricies', 'pellentesque',
  'habitant', 'phasellus', 'vestibulum', 'imperdiet', 'proin', 'fermentum',
];

const OPENING_SENTENCE = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';

function buildSentence(seed: number, wordCount: number): string {
  const words: string[] = [];
  for (let i = 0; i < wordCount; i += 1) {
    const idx = Math.abs((seed * 31 + i * 17 + i * i) % LOREM_WORDS.length);
    words.push(LOREM_WORDS[idx]);
  }
  if (words.length === 0) return '';
  words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
  if (words.length > 8) {
    const commaAt = Math.floor(words.length / 2);
    words[commaAt] = `${words[commaAt]},`;
  }
  return `${words.join(' ')}.`;
}

function generateLorem(unit: 'paragraphs' | 'sentences' | 'words', count: number, startClassic: boolean, salt: number): string {
  const n = Math.max(1, Math.min(unit === 'words' ? 500 : 50, Math.round(count)));

  if (unit === 'words') {
    const classic = ['Lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit'];
    const out: string[] = [];
    for (let i = 0; i < n; i += 1) {
      if (startClassic && i < classic.length) {
        out.push(classic[i]);
      } else {
        out.push(LOREM_WORDS[(salt * 13 + i * 7) % LOREM_WORDS.length]);
      }
    }
    return out.join(' ');
  }

  if (unit === 'sentences') {
    const sentences: string[] = [];
    for (let i = 0; i < n; i += 1) {
      if (startClassic && i === 0) {
        sentences.push(OPENING_SENTENCE);
      } else {
        const len = 9 + ((salt + i * 5) % 9);
        sentences.push(buildSentence(salt + i + 3, len));
      }
    }
    return sentences.join(' ');
  }

  const paragraphs: string[] = [];
  for (let p = 0; p < n; p += 1) {
    const sentenceCount = 4 + ((salt + p) % 2);
    const sentences: string[] = [];
    for (let s = 0; s < sentenceCount; s += 1) {
      if (startClassic && p === 0 && s === 0) {
        sentences.push(OPENING_SENTENCE);
      } else {
        const len = 9 + ((salt + p * 7 + s * 3) % 8);
        sentences.push(buildSentence(salt + p * 19 + s * 11 + 5, len));
      }
    }
    paragraphs.push(sentences.join(' '));
  }
  return paragraphs.join('\n\n');
}

export const LoremIpsumGeneratorTool: React.FC = () => {
  const [unit, setUnit] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs');
  const [count, setCount] = useState(3);
  const [startClassic, setStartClassic] = useState(true);
  const [salt, setSalt] = useState(7);
  const [copied, setCopied] = useState(false);

  const output = useMemo(
    () => generateLorem(unit, count, startClassic, salt),
    [unit, count, startClassic, salt],
  );

  const wordCount = useMemo(
    () => (output.trim() ? output.trim().split(/\s+/).length : 0),
    [output],
  );

  useEffect(() => {
    setCopied(false);
  }, [output]);

  const handleRegenerate = () => {
    setSalt(cryptoRandomInt(10000) + 1);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    downloadTxtFile(`lorem-ipsum-${count}-${unit}.txt`, output);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[#0A1633]">Generate By</span>
            <div className="grid grid-cols-3 gap-1.5">
              {(['paragraphs', 'sentences', 'words'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => {
                    setUnit(u);
                    if (u === 'words' && count < 10) setCount(50);
                    else if (u !== 'words' && count > 20) setCount(4);
                  }}
                  className={`py-2 rounded-lg text-xs font-bold capitalize border cursor-pointer ${
                    unit === u
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          <label className="block text-xs">
            <span className="font-bold text-[#0A1633]">Count ({unit})</span>
            <input
              type="number"
              min={1}
              max={unit === 'words' ? 500 : 50}
              aria-label="Lorem Count"
              value={count}
              onChange={(e) =>
                setCount(Math.max(1, Math.min(unit === 'words' ? 500 : 50, Number(e.target.value) || 1)))
              }
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
          </label>

          <button
            type="button"
            onClick={handleRegenerate}
            className="h-10 px-4 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Regenerate Variation</span>
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-[#0A1633] cursor-pointer">
          <input
            type="checkbox"
            checked={startClassic}
            onChange={(e) => setStartClassic(e.target.checked)}
            className="w-4 h-4 accent-[#7C3AED]"
          />
          <span>Start with classic &ldquo;Lorem ipsum dolor sit amet...&rdquo;</span>
        </label>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[#0A1633] text-sm">Generated Lorem Ipsum</span>
          <span data-testid="lorem-word-count" className="font-bold text-[#7C3AED] tabular-nums">
            {wordCount} words • {output.length} chars
          </span>
        </div>
        <textarea
          rows={9}
          readOnly
          data-testid="lorem-output"
          aria-label="Generated Lorem Ipsum Text"
          value={output}
          className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-white text-sm text-[#0A1633] leading-relaxed"
        />
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Lorem Copied' : 'Copy Text'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download .txt</span>
        </button>
      </div>
    </div>
  );
};
