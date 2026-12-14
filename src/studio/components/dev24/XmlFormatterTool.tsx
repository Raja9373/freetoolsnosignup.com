import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTextFile } from './dev24Export';

const SAMPLE_XML =
  '<?xml version="1.0" encoding="UTF-8"?><catalog><tool id="1"><name>XML Formatter</name><free>true</free></tool></catalog>';

function validateXmlDom(xml: string): { valid: boolean; error: string; rootTag: string; elementCount: number } {
  if (typeof DOMParser === 'undefined') {
    return { valid: true, error: '', rootTag: '—', elementCount: 0 };
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, 'application/xml');
  const parserError =
    doc.getElementsByTagName('parsererror')[0] ||
    doc.getElementsByTagNameNS('http://www.mozilla.org/newlayout/xml/parsererror.xml', 'parsererror')[0];

  if (parserError) {
    const rawMsg = (parserError.textContent || 'Invalid XML syntax').replace(/\s+/g, ' ').trim();
    return { valid: false, error: rawMsg, rootTag: 'Error', elementCount: 0 };
  }

  const rootTag = doc.documentElement ? doc.documentElement.tagName : '—';
  const elementCount = doc.getElementsByTagName('*').length;
  return { valid: true, error: '', rootTag, elementCount };
}

function formatXml(xml: string, indentSize: number): string {
  const tokens =
    xml.match(/(<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\/?[^>]+>|[^<]+)/g) || [];
  const pad = (depth: number) => ' '.repeat(Math.max(0, depth) * indentSize);
  const lines: string[] = [];
  let depth = 0;

  for (let i = 0; i < tokens.length; i += 1) {
    const raw = tokens[i];
    const trimmed = raw.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith('<?') || trimmed.startsWith('<!--') || trimmed.startsWith('<![CDATA[')) {
      lines.push(`${pad(depth)}${trimmed}`);
      continue;
    }

    if (trimmed.startsWith('</')) {
      depth = Math.max(0, depth - 1);
      lines.push(`${pad(depth)}${trimmed}`);
      continue;
    }

    if (trimmed.startsWith('<')) {
      if (trimmed.endsWith('/>')) {
        lines.push(`${pad(depth)}${trimmed}`);
        continue;
      }

      const openTagMatch = trimmed.match(/^<([^\s/>]+)/);
      const openTag = openTagMatch ? openTagMatch[1] : '';
      const next = tokens[i + 1]?.trim() ?? '';
      const next2 = tokens[i + 2]?.trim() ?? '';

      if (next && !next.startsWith('<') && next2 === `</${openTag}>`) {
        lines.push(`${pad(depth)}${trimmed}${next}${next2}`);
        i += 2;
        continue;
      }

      if (next === `</${openTag}>`) {
        lines.push(`${pad(depth)}${trimmed}${next}`);
        i += 1;
        continue;
      }

      lines.push(`${pad(depth)}${trimmed}`);
      depth += 1;
      continue;
    }

    lines.push(`${pad(depth)}${trimmed}`);
  }

  return lines.join('\n');
}

function minifyXml(xml: string): string {
  return xml
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .trim();
}

export const XmlFormatterTool: React.FC = () => {
  const [input, setInput] = useState(SAMPLE_XML);
  const [mode, setMode] = useState<'format' | 'minify'>('format');
  const [indentSize, setIndentSize] = useState<2 | 4>(2);
  const [copied, setCopied] = useState(false);

  const state = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) {
      return {
        empty: true,
        valid: false,
        error: '',
        rootTag: '—',
        elementCount: 0,
        output: '',
      };
    }

    const validation = validateXmlDom(trimmed);
    const output = validation.valid
      ? mode === 'format'
        ? formatXml(trimmed, indentSize)
        : minifyXml(trimmed)
      : '';

    return {
      empty: false,
      valid: validation.valid,
      error: validation.error,
      rootTag: validation.rootTag,
      elementCount: validation.elementCount,
      output,
    };
  }, [input, mode, indentSize]);

  useEffect(() => {
    setCopied(false);
  }, [input, mode, indentSize]);

  const handleCopy = async () => {
    if (!state.output) return;
    try {
      await navigator.clipboard.writeText(state.output);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    if (!state.output) return;
    downloadTextFile(
      mode === 'format' ? 'formatted.xml' : 'minified.xml',
      state.output,
      'application/xml;charset=utf-8',
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">DOMParser Status</p>
          <p
            data-testid="xml-status"
            className={`mt-1 text-lg font-extrabold ${state.valid ? 'text-[#E5C158]' : 'text-red-300'}`}
          >
            {state.empty ? 'Waiting' : state.valid ? 'Valid XML' : 'Invalid XML'}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Root Element</p>
          <p className="mt-1 text-xl font-extrabold text-[#7C3AED] truncate">{state.rootTag}</p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Elements</p>
          <p className="mt-1 text-xl font-extrabold text-[#0A1633] tabular-nums">{state.elementCount}</p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Output Size</p>
          <p className="mt-1 text-xl font-extrabold text-[#16A34A] tabular-nums">
            {new TextEncoder().encode(state.output).length} B
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-[#0A1633]/12">
            <button
              type="button"
              onClick={() => setMode('format')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
                mode === 'format' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
              }`}
            >
              Format XML
            </button>
            <button
              type="button"
              onClick={() => setMode('minify')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
                mode === 'minify' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
              }`}
            >
              Minify
            </button>
          </div>
          {mode === 'format' && (
            <select
              aria-label="Indent Size"
              value={indentSize}
              onChange={(e) => setIndentSize(Number(e.target.value) as 2 | 4)}
              className="h-9 px-3 rounded-lg border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633]"
            >
              <option value={2}>2 Spaces</option>
              <option value={4}>4 Spaces</option>
            </select>
          )}
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setInput(SAMPLE_XML)}
            className="text-xs font-bold text-[#7C3AED] hover:underline cursor-pointer"
          >
            Load Sample
          </button>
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

      {!state.valid && !state.empty && (
        <div
          role="alert"
          data-testid="xml-error"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-900 space-y-1"
        >
          <p className="font-bold">XML Parser Error</p>
          <p className="font-mono break-words">{state.error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">Input XML</span>
          <textarea
            rows={10}
            aria-label="XML Input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="<root><item>Value</item></root>"
            spellCheck={false}
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-xs sm:text-sm text-[#0A1633] leading-relaxed"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">
            {mode === 'format' ? 'Formatted XML Output' : 'Minified XML Output'}
          </span>
          <textarea
            rows={10}
            readOnly
            aria-label="XML Output"
            data-testid="xml-output"
            value={state.output}
            placeholder="Valid XML output appears live here..."
            spellCheck={false}
            className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] font-mono text-xs sm:text-sm text-[#0A1633] leading-relaxed"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={!state.valid}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'XML Copied' : 'Copy XML'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!state.valid}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .xml</span>
        </button>
      </div>
    </div>
  );
};
