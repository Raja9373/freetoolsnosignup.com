import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTextFile } from './dev24Export';

const SAMPLE_CSS = '/* hi */ .a { color: red; }';

function utf8Bytes(str: string): number {
  return new TextEncoder().encode(str).length;
}

function stripCssCommentsPreserveStrings(css: string): string {
  let out = '';
  let i = 0;
  const len = css.length;
  let quote: string | null = null;

  while (i < len) {
    const ch = css[i];
    const next = css[i + 1];

    if (quote) {
      out += ch;
      if (ch === '\\' && i + 1 < len) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i += 1;
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }

    if (ch === '/' && next === '*') {
      i += 2;
      while (i < len && !(css[i] === '*' && css[i + 1] === '/')) {
        i += 1;
      }
      i += 2;
      continue;
    }

    out += ch;
    i += 1;
  }

  return out;
}

function minifyCss(input: string): string {
  const noComments = stripCssCommentsPreserveStrings(input);
  const strings: string[] = [];

  const withPlaceholders = noComments.replace(/(["'])(?:\\.|(?!\1).)*\1/g, (m) => {
    const idx = strings.push(m) - 1;
    return `__CSS_STR_${idx}__`;
  });

  let compact = withPlaceholders
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>+~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .trim();

  compact = compact.replace(/__CSS_STR_(\d+)__/g, (_, i) => strings[Number(i)] ?? '');
  return compact;
}

function beautifyCss(input: string): string {
  const compact = minifyCss(input);
  if (!compact) return '';

  let out = '';
  let indent = 0;
  let quote: string | null = null;
  let parenDepth = 0;
  const indentStr = () => '  '.repeat(Math.max(0, indent));

  for (let i = 0; i < compact.length; i += 1) {
    const ch = compact[i];
    const next = compact[i + 1] ?? '';

    if (quote) {
      out += ch;
      if (ch === '\\' && i + 1 < compact.length) {
        out += compact[i + 1];
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      continue;
    }

    if (ch === '(') {
      parenDepth += 1;
      out += ch;
      continue;
    }
    if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      out += ch;
      continue;
    }

    if (ch === '{') {
      out = out.trimEnd() + ' {\n';
      indent += 1;
      out += indentStr();
    } else if (ch === '}') {
      indent = Math.max(0, indent - 1);
      out = out.trimEnd();
      if (out.length > 0 && !out.endsWith(';') && !out.endsWith('{') && !out.endsWith('}')) {
        out += ';';
      }
      if (!out.endsWith('\n')) out += '\n';
      out += `${indentStr()}}`;
      if (next && next !== '}') {
        out += indent === 0 ? '\n\n' : '\n' + indentStr();
      } else if (next === '}') {
        out += '\n';
      }
    } else if (ch === ';' && parenDepth === 0) {
      out += ';';
      if (next && next !== '}') {
        out += '\n' + indentStr();
      }
    } else if (ch === ':' && parenDepth === 0 && indent > 0) {
      // Property declaration colon vs pseudo-selector inside @media
      const afterSlice = compact.slice(i + 1);
      const nextBrace = afterSlice.indexOf('{');
      const nextSemi = afterSlice.indexOf(';');
      const nextClose = afterSlice.indexOf('}');
      const isRuleSelector =
        nextBrace !== -1 &&
        (nextSemi === -1 || nextBrace < nextSemi) &&
        (nextClose === -1 || nextBrace < nextClose);
      out += isRuleSelector ? ':' : ': ';
    } else if (ch === ',' && parenDepth === 0) {
      out += indent === 0 ? ',\n' : ', ';
    } else {
      out += ch;
    }
  }

  return out.trim();
}

export const CssMinifierTool: React.FC = () => {
  const [input, setInput] = useState(SAMPLE_CSS);
  const [mode, setMode] = useState<'minify' | 'beautify'>('minify');
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const output = mode === 'minify' ? minifyCss(input) : beautifyCss(input);
    const originalBytes = utf8Bytes(input);
    const outputBytes = utf8Bytes(output);
    const savedBytes = originalBytes - outputBytes;
    const savedPct = originalBytes > 0 ? (savedBytes / originalBytes) * 100 : 0;
    return { output, originalBytes, outputBytes, savedBytes, savedPct };
  }, [input, mode]);

  useEffect(() => {
    setCopied(false);
  }, [input, mode]);

  const handleCopy = async () => {
    if (!result.output) return;
    try {
      await navigator.clipboard.writeText(result.output);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    if (!result.output) return;
    downloadTextFile(
      mode === 'minify' ? 'styles.min.css' : 'styles.beautified.css',
      result.output,
      'text/css;charset=utf-8',
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Original Bytes</p>
          <p data-testid="css-orig-bytes" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
            {result.originalBytes} B
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">
            {mode === 'minify' ? 'Minified Bytes' : 'Beautified Bytes'}
          </p>
          <p data-testid="css-out-bytes" className="mt-1 text-xl font-extrabold text-[#7C3AED] tabular-nums">
            {result.outputBytes} B
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Saved Bytes</p>
          <p
            data-testid="css-saved-bytes"
            className={`mt-1 text-xl font-extrabold tabular-nums ${
              result.savedBytes >= 0 ? 'text-[#16A34A]' : 'text-[#0A1633]'
            }`}
          >
            {result.savedBytes >= 0 ? `${result.savedBytes} B` : `+${Math.abs(result.savedBytes)} B`}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Saved %</p>
          <p data-testid="css-saved-pct" className="mt-1 text-xl font-extrabold text-[#16A34A] tabular-nums">
            {result.savedPct.toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
        <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-[#0A1633]/12">
          <button
            type="button"
            onClick={() => setMode('minify')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
              mode === 'minify' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Minify CSS
          </button>
          <button
            type="button"
            onClick={() => setMode('beautify')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
              mode === 'beautify' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Beautify (2-Space)
          </button>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setInput(SAMPLE_CSS)}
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">Input CSS</span>
          <textarea
            rows={10}
            aria-label="CSS Input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="/* hi */ .a { color: red; }"
            spellCheck={false}
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-xs sm:text-sm text-[#0A1633] leading-relaxed"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">
            {mode === 'minify' ? 'Minified CSS Output' : 'Beautified CSS Output'}
          </span>
          <textarea
            rows={10}
            readOnly
            aria-label="CSS Output"
            data-testid="css-output"
            value={result.output}
            placeholder="Processed CSS appears live here..."
            spellCheck={false}
            className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] font-mono text-xs sm:text-sm text-[#0A1633] leading-relaxed"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={!result.output}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'CSS Copied' : 'Copy CSS'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!result.output}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .css</span>
        </button>
      </div>
    </div>
  );
};
