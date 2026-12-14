import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTxtFile } from './dev23Export';

const NAMED_DECODE_MAP: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00A0',
  copy: '©',
  reg: '®',
  trade: '™',
  mdash: '—',
  ndash: '–',
  hellip: '…',
  euro: '€',
  pound: '£',
  yen: '¥',
};

function encodeHtmlEntities(raw: string, encodeNonAscii: boolean): { output: string; changes: number } {
  let changes = 0;
  const output = raw.replace(/[&<>"']|[^\x20-\x7E\r\n\t]/g, (ch) => {
    if (ch === '&') {
      changes += 1;
      return '&amp;';
    }
    if (ch === '<') {
      changes += 1;
      return '&lt;';
    }
    if (ch === '>') {
      changes += 1;
      return '&gt;';
    }
    if (ch === '"') {
      changes += 1;
      return '&quot;';
    }
    if (ch === "'") {
      changes += 1;
      return '&#39;';
    }
    if (encodeNonAscii) {
      const code = ch.codePointAt(0);
      if (code !== undefined) {
        changes += 1;
        return `&#${code};`;
      }
    }
    return ch;
  });
  return { output, changes };
}

function decodeHtmlEntities(raw: string): { output: string; changes: number } {
  let changes = 0;
  const output = raw.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (full, entity: string) => {
    if (entity.startsWith('#x') || entity.startsWith('#X')) {
      const cp = parseInt(entity.slice(2), 16);
      if (!Number.isNaN(cp) && cp >= 0 && cp <= 0x10ffff) {
        changes += 1;
        return String.fromCodePoint(cp);
      }
      return full;
    }
    if (entity.startsWith('#')) {
      const cp = parseInt(entity.slice(1), 10);
      if (!Number.isNaN(cp) && cp >= 0 && cp <= 0x10ffff) {
        changes += 1;
        return String.fromCodePoint(cp);
      }
      return full;
    }
    const mapped = NAMED_DECODE_MAP[entity.toLowerCase()];
    if (mapped !== undefined) {
      changes += 1;
      return mapped;
    }
    return full;
  });
  return { output, changes };
}

export const HtmlEntityEncoderTool: React.FC = () => {
  const [mode, setMode] = useState<'escape' | 'unescape'>('escape');
  const [encodeNonAscii, setEncodeNonAscii] = useState(false);
  const [input, setInput] = useState('<div>Hi & Bye</div>');
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () => (mode === 'escape' ? encodeHtmlEntities(input, encodeNonAscii) : decodeHtmlEntities(input)),
    [input, mode, encodeNonAscii],
  );

  useEffect(() => {
    setCopied(false);
  }, [input, mode, encodeNonAscii]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.output);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    downloadTxtFile(mode === 'escape' ? 'html-entities-encoded.txt' : 'html-entities-decoded.txt', result.output);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
        <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-[#0A1633]/12">
          <button
            type="button"
            onClick={() => setMode('escape')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
              mode === 'escape' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Escape (Encode Entities)
          </button>
          <button
            type="button"
            onClick={() => setMode('unescape')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
              mode === 'unescape' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Unescape (Decode Entities)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {mode === 'escape' && (
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A1633] cursor-pointer">
              <input
                type="checkbox"
                checked={encodeNonAscii}
                onChange={(e) => setEncodeNonAscii(e.target.checked)}
                className="w-4 h-4 accent-[#7C3AED]"
              />
              <span>Encode non-ASCII as &#code;</span>
            </label>
          )}
          <span className="text-xs font-bold text-[#7C3AED] tabular-nums">
            {result.changes} entities processed
          </span>
          <button
            type="button"
            onClick={() => setInput('')}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">
            {mode === 'escape' ? 'Raw HTML / Text Input' : 'HTML-Encoded Input'}
          </span>
          <textarea
            rows={7}
            aria-label="HTML Entity Input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={mode === 'escape' ? '<div>Hi & Bye</div>' : '&lt;div&gt;Hi &amp; Bye&lt;/div&gt;'}
            spellCheck={false}
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-sm text-[#0A1633] leading-relaxed"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">
            {mode === 'escape' ? 'Escaped HTML Entities' : 'Unescaped Output'}
          </span>
          <textarea
            rows={7}
            readOnly
            aria-label="HTML Entity Output"
            data-testid="html-output"
            value={result.output}
            spellCheck={false}
            className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] font-mono text-sm text-[#0A1633] leading-relaxed"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Output Copied' : 'Copy Output'}</span>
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
