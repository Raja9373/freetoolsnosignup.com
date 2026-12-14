import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTxtFile } from './textExportHelper';

type ReverseMode = 'full' | 'each-word' | 'lines';

function reverseTextByMode(text: string, mode: ReverseMode): string {
  if (mode === 'full') {
    return Array.from(text).reverse().join('');
  }
  if (mode === 'each-word') {
    return text.replace(/\S+/g, (word) => Array.from(word).reverse().join(''));
  }
  return text.split(/\r?\n/).reverse().join('\n');
}

export const TextReverserTool: React.FC = () => {
  const [input, setInput] = useState('Hello World\nFree Tools No Signup\nReverse Every Line');
  const [mode, setMode] = useState<ReverseMode>('full');
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => reverseTextByMode(input, mode), [input, mode]);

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
    downloadTxtFile(`reversed-${mode}.txt`, output);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['full', 'Reverse Full Text'],
            ['each-word', 'Reverse Each Word'],
            ['lines', 'Reverse Lines'],
          ] as Array<[ReverseMode, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMode(id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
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
            aria-label="Text Reverser Input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter text to reverse..."
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633]"
          />
        </label>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#0A1633]">Live Reversed Output</span>
            <span className="text-xs font-semibold text-[#7C3AED] tabular-nums">
              {Array.from(output).length} chars
            </span>
          </div>
          <textarea
            rows={7}
            readOnly
            data-testid="reverse-output"
            aria-label="Text Reverser Output"
            value={output}
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-white text-sm text-[#0A1633] font-mono"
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
          <span>{copied ? 'Copied' : 'Copy Output'}</span>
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
