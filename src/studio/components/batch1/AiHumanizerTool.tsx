import React, { useState } from 'react';
import { Check, Copy, Download, Wand2 } from 'lucide-react';
import { analyzeTextForAiSignals } from './AiContentDetectorTool';

type HumanizeTone = 'Formal' | 'Casual' | 'Academic';

const CLICHE_REPLACEMENTS: Array<[RegExp, Record<HumanizeTone, string[]>]> = [
  [
    /\bin today's fast-paced world,?\s*/gi,
    {
      Formal: ['Nowadays, ', 'In the modern workplace, '],
      Casual: ['These days, ', 'Right now, '],
      Academic: ['In contemporary practice, ', 'Today, '],
    },
  ],
  [
    /\bin today's digital age,?\s*/gi,
    {
      Formal: ['With modern digital tools, ', 'Today, '],
      Casual: ['With everything online now, ', 'Today, '],
      Academic: ['In current digital environments, ', 'Presently, '],
    },
  ],
  [
    /\bit is important to note that\s+/gi,
    {
      Formal: ['Notably, ', 'Keep in mind that '],
      Casual: ['Note that ', 'Worth noting — '],
      Academic: ['Notably, ', 'Evidence shows that '],
    },
  ],
  [
    /\bit is worth noting that\s+/gi,
    {
      Formal: ['Importantly, ', 'One key detail is that '],
      Casual: ['Here is the thing: ', 'Keep in mind that '],
      Academic: ['Importantly, ', 'One observation is that '],
    },
  ],
  [
    /\bdelve into\b/gi,
    {
      Formal: ['examine', 'look closely at', 'explore'],
      Casual: ['dig into', 'look at', 'unpack'],
      Academic: ['investigate', 'analyze', 'examine'],
    },
  ],
  [
    /\bdelve\b/gi,
    {
      Formal: ['explore', 'examine'],
      Casual: ['dig', 'look closely'],
      Academic: ['investigate', 'probe'],
    },
  ],
  [
    /\bmoreover,?\s*/gi,
    {
      Formal: ['In addition, ', 'Along with that, '],
      Casual: ['Plus, ', 'On top of that, '],
      Academic: ['Beyond this, ', 'In addition, '],
    },
  ],
  [
    /\bfurthermore,?\s*/gi,
    {
      Formal: ['Beyond that, ', 'Next, '],
      Casual: ['Also, ', 'And here is another point: '],
      Academic: ['Building on this point, ', 'Additionally, '],
    },
  ],
  [
    /\bcrucial role\b/gi,
    {
      Formal: ['key part', 'major role'],
      Casual: ['big part', 'huge role'],
      Academic: ['central function', 'significant role'],
    },
  ],
  [
    /\bcrucial\b/gi,
    {
      Formal: ['essential', 'key'],
      Casual: ['big', 'vital', 'must-have'],
      Academic: ['essential', 'central'],
    },
  ],
  [
    /\bpivotal\b/gi,
    {
      Formal: ['central', 'important'],
      Casual: ['key', 'turning-point'],
      Academic: ['central', 'decisive'],
    },
  ],
  [
    /\btapestry\b/gi,
    {
      Formal: ['mix', 'blend'],
      Casual: ['mix', 'patchwork'],
      Academic: ['composition', 'interplay'],
    },
  ],
  [
    /\btestament to\b/gi,
    {
      Formal: ['clear proof of', 'reflection of'],
      Casual: ['solid proof of', 'clear sign of'],
      Academic: ['evidence of', 'indication of'],
    },
  ],
  [
    /\bfoster innovation\b/gi,
    {
      Formal: ['encourage new ideas', 'support fresh thinking'],
      Casual: ['spark new ideas', 'help teams try fresh things'],
      Academic: ['encourage novel approaches', 'support experimentation'],
    },
  ],
  [
    /\bunlock the potential of\b/gi,
    {
      Formal: ['get more value from', 'make full use of'],
      Casual: ['get the most out of', 'bring out the best in'],
      Academic: ['realize the capability of', 'make full use of'],
    },
  ],
  [
    /\belevate\b/gi,
    {
      Formal: ['improve', 'strengthen'],
      Casual: ['boost', 'level up'],
      Academic: ['enhance', 'strengthen'],
    },
  ],
  [
    /\bseamless integration\b/gi,
    {
      Formal: ['smooth connection', 'easy fit'],
      Casual: ['smooth setup', 'plug-and-play fit'],
      Academic: ['smooth coordination', 'direct alignment'],
    },
  ],
  [
    /\bleveraging\b/gi,
    {
      Formal: ['using', 'applying'],
      Casual: ['using', 'tapping into'],
      Academic: ['applying', 'using'],
    },
  ],
  [
    /\bleverage\b/gi,
    {
      Formal: ['use', 'apply'],
      Casual: ['use', 'tap into'],
      Academic: ['apply', 'draw on'],
    },
  ],
  [
    /\butilize\b/gi,
    {
      Formal: ['use', 'apply'],
      Casual: ['use'],
      Academic: ['use', 'employ'],
    },
  ],
  [
    /\bcomprehensive\b/gi,
    {
      Formal: ['thorough', 'complete'],
      Casual: ['full', 'all-in-one'],
      Academic: ['thorough', 'wide-ranging'],
    },
  ],
  [
    /\bultimately,?\s*/gi,
    {
      Formal: ['In practice, ', 'At the end of the day, '],
      Casual: ['At the end of the day, ', 'In short, '],
      Academic: ['Taken together, ', 'In practice, '],
    },
  ],
];

const CONTRACTION_RULES: Array<[RegExp, string]> = [
  [/\bdo not\b/gi, "don't"],
  [/\bdoes not\b/gi, "doesn't"],
  [/\bdid not\b/gi, "didn't"],
  [/\bcannot\b/gi, "can't"],
  [/\bcan not\b/gi, "can't"],
  [/\bwill not\b/gi, "won't"],
  [/\bis not\b/gi, "isn't"],
  [/\bare not\b/gi, "aren't"],
  [/\bit is\b/gi, "it's"],
  [/\bthat is\b/gi, "that's"],
  [/\bthey are\b/gi, "they're"],
  [/\bwe are\b/gi, "we're"],
  [/\byou are\b/gi, "you're"],
  [/\bwe have\b/gi, "we've"],
];

function humanizeTextEngine(
  input: string,
  tone: HumanizeTone,
  strength: number,
): string {
  let out = input.trim();
  if (!out) return '';

  let pickSeed = 0;
  for (const [regex, variantsByTone] of CLICHE_REPLACEMENTS) {
    const variants = variantsByTone[tone];
    out = out.replace(regex, (match) => {
      const chosen = variants[pickSeed % variants.length];
      pickSeed++;
      // Preserve capitalization if original match started uppercase
      if (/^[A-Z]/.test(match) && /^[a-z]/.test(chosen)) {
        return chosen.charAt(0).toUpperCase() + chosen.slice(1);
      }
      return chosen;
    });
  }

  // Apply natural contractions based on tone & strength
  if (tone === 'Casual' || (tone === 'Formal' && strength >= 50)) {
    for (const [rx, contracted] of CONTRACTION_RULES) {
      out = out.replace(rx, (match) => {
        if (/^[A-Z]/.test(match)) {
          return contracted.charAt(0).toUpperCase() + contracted.slice(1);
        }
        return contracted;
      });
    }
  }

  // Sentence-level variation & splitting long robotic sentences (> 22 words)
  const rawSentences = out.split(/(?<=[.!?])\s+/).filter(Boolean);
  const refined: string[] = [];

  for (let i = 0; i < rawSentences.length; i++) {
    let s = rawSentences[i].trim();
    const words = s.split(/\s+/);

    if (strength >= 45 && words.length > 22) {
      // Split at natural conjunction or relative boundary
      const splitCommaAnd = s.match(/^(.{32,}?),\s+(and|which|while|so)\s+(.{18,})$/i);
      if (splitCommaAnd) {
        const first = splitCommaAnd[1].trim().replace(/[.!?]*$/, '') + '.';
        let second = splitCommaAnd[3].trim();
        if (splitCommaAnd[2].toLowerCase() === 'which') {
          second = `This ${second}`;
        } else {
          second = second.charAt(0).toUpperCase() + second.slice(1);
        }
        refined.push(first, second);
        continue;
      }
    }

    // Break repetitive uniform cadence on high strength
    if (strength >= 65 && i > 0 && i % 3 === 1 && words.length > 14 && tone === 'Casual') {
      s = s.replace(/,\s+and\s+/i, '. Also, ');
    }

    // Capitalize clean sentence start
    s = s.charAt(0).toUpperCase() + s.slice(1);
    refined.push(s);
  }

  return refined.join(' ').replace(/\s{2,}/g, ' ').trim();
}

export const AiHumanizerTool: React.FC = () => {
  const [inputText, setInputText] = useState(
    `In today's fast-paced world, it is important to note that clear communication plays a crucial role in team success. Moreover, leaders must delve into practical habits that foster innovation and elevate daily execution. Furthermore, utilizing simple workflows ensures seamless integration without overwhelming staff members.`,
  );
  const [tone, setTone] = useState<HumanizeTone>('Casual');
  const [strength, setStrength] = useState(75);
  const [outputText, setOutputText] = useState(() =>
    humanizeTextEngine(
      `In today's fast-paced world, it is important to note that clear communication plays a crucial role in team success. Moreover, leaders must delve into practical habits that foster innovation and elevate daily execution. Furthermore, utilizing simple workflows ensures seamless integration without overwhelming staff members.`,
      'Casual',
      75,
    ),
  );
  const [copied, setCopied] = useState(false);

  const handleHumanize = () => {
    if (!inputText.trim()) return;
    setOutputText(humanizeTextEngine(inputText, tone, strength));
  };

  const beforeWords = inputText.trim() ? inputText.trim().split(/\s+/).filter(Boolean).length : 0;
  const afterWords = outputText.trim() ? outputText.trim().split(/\s+/).filter(Boolean).length : 0;
  const beforeScore = inputText.trim() ? analyzeTextForAiSignals(inputText).overallAiScore : 0;
  const afterScore = outputText.trim() ? analyzeTextForAiSignals(outputText).overallAiScore : 0;
  const scoreDrop = Math.max(0, beforeScore - afterScore);

  const handleCopy = async () => {
    if (!outputText) return;
    await navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownload = () => {
    if (!outputText) return;
    const blob = new Blob([outputText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `humanized-${tone.toLowerCase()}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Tone & Strength Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-[#0A1633]/70 mb-2">
            Writing Tone
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(['Formal', 'Casual', 'Academic'] as const).map((tOpt) => (
              <button
                key={tOpt}
                type="button"
                onClick={() => setTone(tOpt)}
                className={`py-2 px-3 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                  tone === tOpt
                    ? 'bg-[#0A1633] text-white border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                {tOpt}
              </button>
            ))}
          </div>
        </div>

        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">
            Rewrite Strength ({strength}%)
          </span>
          <input
            type="range"
            min={20}
            max={100}
            step={5}
            value={strength}
            onChange={(e) => setStrength(Number(e.target.value))}
            className="mt-3 w-full accent-[#C9A227]"
          />
        </label>
      </div>

      {/* Input & Output Side by Side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0A1633]/70">
            Paste AI Draft ({beforeWords} words)
          </span>
          <textarea
            rows={8}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste AI-generated text here..."
            className="w-full p-3.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/40 focus:bg-white text-sm text-[#0A1633]"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Humanized Output ({afterWords} words)
          </span>
          <textarea
            rows={8}
            value={outputText}
            onChange={(e) => setOutputText(e.target.value)}
            placeholder="Click Humanize Text to rewrite..."
            className="w-full p-3.5 rounded-xl border border-emerald-300 bg-emerald-50/30 focus:bg-white text-sm text-[#0A1633]"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleHumanize}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C9A227] hover:bg-[#B28E1D] text-[#0A1633] font-bold text-sm cursor-pointer"
        >
          <Wand2 className="w-4 h-4" />
          <span>Humanize Text</span>
        </button>

        {outputText && (
          <>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[#0A1633]/20 text-xs sm:text-sm font-semibold text-[#0A1633] cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied!' : 'Copy Output'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0A1633] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download TXT</span>
            </button>
          </>
        )}
      </div>

      {/* Before / After Stats */}
      {outputText && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#0A1633]/10">
          <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
            <div className="text-xs text-[#0A1633]/60">Before Words</div>
            <div className="font-display font-bold text-lg text-[#0A1633] tabular-nums">{beforeWords}</div>
          </div>
          <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
            <div className="text-xs text-[#0A1633]/60">After Words</div>
            <div className="font-display font-bold text-lg text-[#0A1633] tabular-nums">{afterWords}</div>
          </div>
          <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
            <div className="text-xs text-[#0A1633]/60">Before AI Est.</div>
            <div className="font-display font-bold text-lg text-red-700 tabular-nums">{beforeScore}%</div>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <div className="text-xs text-emerald-800">After AI Est.</div>
            <div className="font-display font-bold text-lg text-emerald-700 tabular-nums">
              {afterScore}% {scoreDrop > 0 ? `(-${scoreDrop} pts)` : ''}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
