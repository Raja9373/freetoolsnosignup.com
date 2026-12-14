import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Binary, Check, Copy, Download, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './conv33Export';

export const BinaryToTextTool: React.FC = () => {
  const [binaryInput, setBinaryInput] = useState<string>('01001000 01100101 01101100 01101100 01101111');
  const [copied, setCopied] = useState<boolean>(false);

  const decoded = useMemo(() => {
    const trimmed = binaryInput.trim();
    if (!trimmed) {
      return { error: null as string | null, text: '', charCount: 0, byteCount: 0 };
    }

    if (/[^01\s]/.test(trimmed)) {
      return {
        error: 'Invalid binary input: only 0, 1, and spaces/newlines are allowed.',
        text: '',
        charCount: 0,
        byteCount: 0,
      };
    }

    const tokens = trimmed.split(/\s+/).filter(Boolean);
    const bytes: number[] = [];

    if (tokens.length === 1 && tokens[0].length > 8) {
      const stream = tokens[0];
      if (stream.length % 8 !== 0) {
        return {
          error: `Binary bit stream length (${stream.length}) must be a multiple of 8 bits.`,
          text: '',
          charCount: 0,
          byteCount: 0,
        };
      }
      for (let i = 0; i < stream.length; i += 8) {
        bytes.push(parseInt(stream.slice(i, i + 8), 2));
      }
    } else {
      for (let i = 0; i < tokens.length; i += 1) {
        const grp = tokens[i];
        if (grp.length !== 8) {
          return {
            error: `Group #${i + 1} ("${grp}") has ${grp.length} bits. Each binary byte group must be exactly 8 bits.`,
            text: '',
            charCount: 0,
            byteCount: 0,
          };
        }
        bytes.push(parseInt(grp, 2));
      }
    }

    const text = new TextDecoder().decode(new Uint8Array(bytes));
    return {
      error: null as string | null,
      text,
      charCount: text.length,
      byteCount: bytes.length,
    };
  }, [binaryInput]);

  useEffect(() => {
    setCopied(false);
  }, [binaryInput]);

  const handleCopy = async () => {
    if (!decoded.text || decoded.error) return;
    const ok = await copyTextToClipboard(decoded.text);
    setCopied(ok);
  };

  const handleDownload = () => {
    if (!decoded.text || decoded.error) return;
    downloadTextFile('binary-to-text.txt', decoded.text);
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
              <h2 className="text-lg font-bold text-[#0A1633]">Binary to Text Decoder (8-Bit Groups)</h2>
              <p className="text-xs text-slate-500">Validates 0/1 bits strictly and decodes 8-bit groups back to readable UTF-8 text</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setBinaryInput('')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!decoded.text || Boolean(decoded.error)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100 disabled:opacity-45"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Text'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!decoded.text || Boolean(decoded.error)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550] disabled:opacity-45"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .txt
            </button>
          </div>
        </div>

        <label htmlFor="b2t-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
          8-Bit Binary Input (0s, 1s, and spaces)
        </label>
        <textarea
          id="b2t-input"
          rows={5}
          value={binaryInput}
          onChange={(e) => setBinaryInput(e.target.value)}
          placeholder="01000001 01000010..."
          className="w-full rounded-xl border border-slate-300 p-3.5 font-mono text-sm leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
        />

        {decoded.error && (
          <div
            data-testid="b2t-error"
            className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {decoded.error}
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Decoded Character Count</p>
            <p data-testid="b2t-chars" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {decoded.charCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Decoded Bytes</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0A1633]">{decoded.byteCount}</p>
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="b2t-output" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
            Decoded Plain Text
          </label>
          <textarea
            id="b2t-output"
            data-testid="b2t-output"
            readOnly
            rows={4}
            value={decoded.text}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-sm text-[#0A1633]"
          />
        </div>
      </div>
    </div>
  );
};
