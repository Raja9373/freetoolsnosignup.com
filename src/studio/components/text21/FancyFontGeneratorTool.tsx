import React, { useState } from 'react';
import { Copy, Check, Sparkles } from 'lucide-react';

const STYLES = [
  { name: 'Bold Sans', map: (s: string) => s.split('').map(c => (c >= 'A' && c <= 'Z' ? String.fromCodePoint(c.codePointAt(0)! - 65 + 120276) : c >= 'a' && c <= 'z' ? String.fromCodePoint(c.codePointAt(0)! - 97 + 120276) : c)).join('') },
  { name: 'Italic', map: (s: string) => s.split('').map(c => (c >= 'A' && c <= 'Z' ? String.fromCodePoint(c.codePointAt(0)! - 65 + 120224) : c >= 'a' && c <= 'z' ? String.fromCodePoint(c.codePointAt(0)! - 97 + 120224) : c)).join('') },
  { name: 'Monospace', map: (s: string) => s.split('').map(c => (c >= 'A' && c <= 'Z' ? String.fromCodePoint(c.codePointAt(0)! - 65 + 120400) : c >= 'a' && c <= 'z' ? String.fromCodePoint(c.codePointAt(0)! - 97 + 120400) : c)).join('') },
  { name: 'Bubble', map: (s: string) => s.split('').map(c => (c >= 'A' && c <= 'Z' ? String.fromCodePoint(c.codePointAt(0)! - 65 + 9398) : c >= 'a' && c <= 'z' ? String.fromCodePoint(c.codePointAt(0)! - 97 + 9398) : c)).join('') },
];

export const FancyFontGeneratorTool: React.FC = () => {
  const [text, setText] = useState('Free Tools No Signup');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = async (str: string, idx: number) => {
    await navigator.clipboard.writeText(str);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-[#0A1633]">Fancy Font &amp; Unicode Text Generator</h2>
        <p className="text-xs text-[#0A1633]/70 mt-1">
          Convert normal text into stylish Unicode fonts for Instagram bios, TikTok captions, and WhatsApp.
        </p>
      </div>

      <label className="block space-y-2">
        <span className="text-sm font-bold text-[#0A1633]">Your Text</span>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type something stylish..."
          className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] text-sm text-[#0A1633] focus:bg-white"
        />
      </label>

      <div className="space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-[#0A1633]/60 block">Stylish Font Styles</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {STYLES.map((st, idx) => {
            const transformed = st.map(text || 'Preview');
            const isCopied = copiedIndex === idx;
            return (
              <div key={st.name} className="p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3]/60 flex items-center justify-between gap-3">
                <div className="space-y-1 truncate">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A1633]/50 block">{st.name}</span>
                  <div className="text-sm font-bold text-[#0A1633] truncate">{transformed}</div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopy(transformed, idx)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0A1633] text-[#E5C158] text-xs font-bold hover:bg-[#13254D] cursor-pointer shrink-0"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
