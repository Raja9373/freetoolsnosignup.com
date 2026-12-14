import React, { useEffect, useMemo, useState } from 'react';
import { Binary, Check, Copy, Download, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './conv33Export';

export const TextToBinaryTool: React.FC = () => {
  const [text, setText] = useState<string>('Hello');
  const [copied, setCopied] = useState<boolean>(false);

  const encoded = useMemo(() => {
    const encoder = new TextEncoder();
    const bytes = encoder.encode(text);
    const groups = Array.from(bytes).map((b) => b.toString(2).padStart(8, '0'));
    const binaryOutput = groups.join(' ');
    return {
      charCount: text.length,
      byteCount: bytes.length,
      binaryOutput,
      binaryLength: binaryOutput.length,
      bitCount: bytes.length * 8,
    };
  }, [text]);

  useEffect(() => {
    setCopied(false);
  }, [text]);

  const handleCopy = async () => {
    if (!encoded.binaryOutput) return;
    const ok = await copyTextToClipboard(encoded.binaryOutput);
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile('text-to-binary.txt', encoded.binaryOutput);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Binary className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Text to Binary (8-Bit UTF-8)</h2>
              <p className="text-xs text-slate-500">Converts text characters into space-separated 8-bit binary bytes</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setText('')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!encoded.binaryOutput}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100 disabled:opacity-45"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Binary'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!encoded.binaryOutput}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550] disabled:opacity-45"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .txt
            </button>
          </div>
        </div>

        <label htmlFor="t2b-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
          Plain Text Input
        </label>
        <textarea
          id="t2b-input"
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste text (e.g. A)..."
          className="w-full rounded-xl border border-slate-300 p-3.5 text-sm text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
        />

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Character Count</p>
            <p data-testid="t2b-chars" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {encoded.charCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Binary Output Length</p>
            <p data-testid="t2b-bin-len" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {encoded.binaryLength} chars
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Total Bits</p>
            <p className="mt-1 text-2xl font-extrabold text-[#16A34A]">{encoded.bitCount} bits</p>
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="t2b-output" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
            8-Bit Binary Output
          </label>
          <textarea
            id="t2b-output"
            data-testid="t2b-output"
            readOnly
            rows={5}
            value={encoded.binaryOutput}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 font-mono text-sm leading-relaxed text-[#0A1633]"
          />
        </div>
      </div>
    </div>
  );
};
