import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTxtFile } from './textExportHelper';

type CaseMode = 'upper' | 'lower' | 'title' | 'sentence' | 'alternating';

function transformCase(input: string, mode: CaseMode): string {
  if (mode === 'upper') return input.toUpperCase();
  if (mode === 'lower') return input.toLowerCase();
  if (mode === 'title') {
    return input.toLowerCase().replace(/\b([a-z])/g, (ch) => ch.toUpperCase());
  }
  if (mode === 'sentence') {
    return input
      .toLowerCase()
      .replace(/(^\s*[a-z]|[.!?]\s+[a-z]|\n\s*[a-z])/g, (match) => match.toUpperCase());
  }
  // aLtErNaTiNg cAsE
  let letterIdx = 0;
  return Array.from(input)
    .map((ch) => {
      if (/[a-zA-Z]/.test(ch)) {
        const out = letterIdx % 2 === 0 ? ch.toLowerCase() : ch.toUpperCase();
        letterIdx += 1;
        return out;
      }
      return ch;
    })
    .join('');
}

export const CaseConverterProTool: React.FC = () => {
  const [input, setInput] = useState(
    'welcome to free tools no signup. convert any headline or paragraph instantly!',
  );
  const [mode, setMode] = useState<CaseMode>('title');
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => transformCase(input, mode), [input, mode]);

  useEffect(() => {
    setCopied(false);
  }, [input, mode]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    downloadTxtFile(`converted-${mode}-case.txt`, output);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['upper', 'UPPERCASE'],
            ['lower', 'lowercase'],
            ['title', 'Title Case'],
            ['sentence', 'Sentence case'],
            ['alternating', 'aLtErNaTiNg'],
          ] as Array<[CaseMode, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMode(id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
              mode === id
                ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/15 hover:bg-gray-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <label className="block space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#0A1633]">Input Text</span>
            <button
              type="button"
              onClick={() => setInput('')}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
          <textarea
            rows={7}
            aria-label="Case Converter Input Text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste text to convert case..."
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633]"
          />
        </label>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#0A1633]">Live Converted Preview</span>
            <span className="text-xs font-semibold text-[#7C3AED] tabular-nums">{output.length} chars</span>
          </div>
          <textarea
            rows={7}
            readOnly
            data-testid="case-output"
            aria-label="Case Converter Output Text"
            value={output}
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-white text-sm text-[#0A1633] font-medium"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Output Copied' : 'Copy Output'}</span>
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
