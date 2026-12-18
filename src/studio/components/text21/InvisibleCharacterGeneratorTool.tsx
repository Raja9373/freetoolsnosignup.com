import React, { useState } from 'react';
import { Copy, Check, Download, Sparkles } from 'lucide-react';

export const InvisibleCharacterGeneratorTool: React.FC = () => {
  const [charType, setCharType] = useState<'braille' | 'zero-width' | 'hangul'>('braille');
  const [count, setCount] = useState<number>(1);
  const [copied, setCopied] = useState(false);

  const getInvisibleString = () => {
    let base = '⠀';
    if (charType === 'zero-width') base = '\u200B';
    if (charType === 'hangul') base = 'ㅤ';
    return base.repeat(Math.max(1, Math.min(100, count)));
  };

  const invisibleText = getInvisibleString();

  const handleCopy = () => {
    navigator.clipboard.writeText(invisibleText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([invisibleText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'invisible-character.txt';
    a.click();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-[#0A1633]">Invisible Character Generator</h2>
        <p className="text-xs text-[#0A1633]/70 mt-1">
          Generate blank spaces, zero-width characters, and empty Unicode strings for social bios and empty messages.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { id: 'braille', name: 'Braille Blank (⠀)', desc: 'Standard invisible space' },
          { id: 'zero-width', name: 'Zero-Width Space (​)', desc: 'Hidden Unicode connector' },
          { id: 'hangul', name: 'Hangul Filler (ㅤ)', desc: 'Empty filler character' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setCharType(t.id as any)}
            className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
              charType === t.id
                ? 'bg-[#0A1633] text-white border-[#0A1633]'
                : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/15 hover:border-[#0A1633]'
            }`}
          >
            <span className="font-extrabold text-sm block">{t.name}</span>
            <span className="text-xs opacity-75 mt-1 block">{t.desc}</span>
          </button>
        ))}
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#0A1633] mb-1.5">Repeat Count ({count})</label>
        <input
          type="range"
          min="1"
          max="50"
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
          className="w-full accent-[#0A1633]"
        />
      </div>

      <div className="p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/15 flex items-center justify-between gap-4">
        <div className="font-mono text-sm bg-white p-3 rounded-lg border border-[#0A1633]/10 flex-1 truncate">
          [Length: {invisibleText.length} chars] {invisibleText}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-5 py-3 rounded-xl bg-[#0A1633] text-white font-bold text-xs cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-4 py-3 rounded-xl bg-[#C9A227] text-[#0A1633] font-bold text-xs cursor-pointer"
          >
            <Download className="w-4 h-4" /> Save .txt
          </button>
        </div>
      </div>
    </div>
  );
};
