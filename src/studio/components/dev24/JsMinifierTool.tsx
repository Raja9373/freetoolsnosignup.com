import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTextFile } from './dev24Export';

const SAMPLE_JS = `// Calculate order total with tax
function calcTotal(price, taxRate) {
  /* Keep strings and template literals intact */
  const prefix = "Total: $";
  const note = \`Rate is \${taxRate * 100}% // kept\`;
  const total = price * (1 + taxRate);
  return prefix + total.toFixed(2) + " (" + note + ")";
}`;

function utf8Bytes(str: string): number {
  return new TextEncoder().encode(str).length;
}

function isWordChar(ch: string): boolean {
  return /[A-Za-z0-9_$]/.test(ch);
}

const REGEX_PRECEDING_KEYWORDS = new Set([
  'return',
  'case',
  'throw',
  'in',
  'of',
  'typeof',
  'void',
  'delete',
  'do',
  'else',
  'yield',
  'await',
  'new',
]);

function canStartRegex(prevNonSpace: string, lastWord: string): boolean {
  if (!prevNonSpace) return true;
  if ('([{:;,=!?&|+-*%^~<>'.includes(prevNonSpace)) return true;
  if (REGEX_PRECEDING_KEYWORDS.has(lastWord)) return true;
  return false;
}

function minifyJs(code: string): string {
  const len = code.length;
  let i = 0;
  let out = '';
  let lastNonSpace = '';
  let lastWord = '';
  let pendingSpace = false;
  let pendingNewline = false;

  const flushSpaceIfNeeded = (nextCh: string) => {
    if (!pendingSpace && !pendingNewline) return;
    const prevCh = out.length > 0 ? out[out.length - 1] : '';
    if (!prevCh) {
      pendingSpace = false;
      pendingNewline = false;
      return;
    }

    const bothWord = isWordChar(prevCh) && isWordChar(nextCh);
    const sameSign = (prevCh === '+' && nextCh === '+') || (prevCh === '-' && nextCh === '-');
    const divAmbiguous = prevCh === '/' && nextCh === '/';

    if (bothWord || sameSign || divAmbiguous) {
      out += pendingNewline && !bothWord ? '\n' : ' ';
    } else if (
      pendingNewline &&
      (prevCh === ')' || prevCh === ']' || prevCh === '"' || prevCh === "'" || prevCh === '`' || isWordChar(prevCh)) &&
      (nextCh === '(' || nextCh === '[' || nextCh === '`' || isWordChar(nextCh))
    ) {
      out += '\n';
    }
    pendingSpace = false;
    pendingNewline = false;
  };

  while (i < len) {
    const ch = code[i];
    const next = code[i + 1] ?? '';

    // Whitespace
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') {
      if (ch === '\n' || ch === '\r') {
        pendingNewline = true;
      } else {
        pendingSpace = true;
      }
      i += 1;
      continue;
    }

    // Single-line comment
    if (ch === '/' && next === '/') {
      i += 2;
      while (i < len && code[i] !== '\n') i += 1;
      pendingNewline = true;
      continue;
    }

    // Block comment
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < len && !(code[i] === '*' && code[i + 1] === '/')) i += 1;
      i += 2;
      pendingSpace = true;
      continue;
    }

    // Single or double quoted string
    if (ch === '"' || ch === "'") {
      flushSpaceIfNeeded(ch);
      const quote = ch;
      out += ch;
      i += 1;
      while (i < len) {
        const sc = code[i];
        out += sc;
        if (sc === '\\' && i + 1 < len) {
          out += code[i + 1];
          i += 2;
          continue;
        }
        i += 1;
        if (sc === quote) break;
      }
      lastNonSpace = quote;
      lastWord = '';
      continue;
    }

    // Template literal (preserving inner spacing and ${...})
    if (ch === '`') {
      flushSpaceIfNeeded(ch);
      out += ch;
      i += 1;
      let exprBraceDepth = 0;
      while (i < len) {
        const tc = code[i];
        if (exprBraceDepth === 0) {
          out += tc;
          if (tc === '\\' && i + 1 < len) {
            out += code[i + 1];
            i += 2;
            continue;
          }
          if (tc === '$' && code[i + 1] === '{') {
            out += '{';
            i += 2;
            exprBraceDepth = 1;
            continue;
          }
          i += 1;
          if (tc === '`') break;
        } else {
          out += tc;
          if (tc === '{') exprBraceDepth += 1;
          else if (tc === '}') exprBraceDepth -= 1;
          i += 1;
        }
      }
      lastNonSpace = '`';
      lastWord = '';
      continue;
    }

    // Regex literal
    if (ch === '/' && canStartRegex(lastNonSpace, lastWord)) {
      flushSpaceIfNeeded(ch);
      out += ch;
      i += 1;
      let inClass = false;
      while (i < len) {
        const rc = code[i];
        out += rc;
        if (rc === '\\' && i + 1 < len) {
          out += code[i + 1];
          i += 2;
          continue;
        }
        if (rc === '[') inClass = true;
        else if (rc === ']') inClass = false;
        else if (rc === '/' && !inClass) {
          i += 1;
          while (i < len && /[gimsuyd]/.test(code[i])) {
            out += code[i];
            i += 1;
          }
          break;
        }
        i += 1;
      }
      lastNonSpace = '/';
      lastWord = '';
      continue;
    }

    // Identifier / keyword / number
    if (isWordChar(ch)) {
      flushSpaceIfNeeded(ch);
      let word = '';
      while (i < len && isWordChar(code[i])) {
        word += code[i];
        i += 1;
      }
      out += word;
      lastWord = word;
      lastNonSpace = word[word.length - 1];
      continue;
    }

    // Operators / punctuation
    flushSpaceIfNeeded(ch);
    out += ch;
    lastNonSpace = ch;
    lastWord = '';
    i += 1;
  }

  return out.trim();
}

export const JsMinifierTool: React.FC = () => {
  const [input, setInput] = useState(SAMPLE_JS);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const output = minifyJs(input);
    const originalBytes = utf8Bytes(input);
    const minifiedBytes = utf8Bytes(output);
    const savedBytes = originalBytes - minifiedBytes;
    const savedPct = originalBytes > 0 ? (savedBytes / originalBytes) * 100 : 0;
    return { output, originalBytes, minifiedBytes, savedBytes, savedPct };
  }, [input]);

  useEffect(() => {
    setCopied(false);
  }, [input]);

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
    downloadTextFile('script.min.js', result.output, 'application/javascript;charset=utf-8');
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Original Size</p>
          <p data-testid="js-orig-bytes" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
            {result.originalBytes} B
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Minified Size</p>
          <p data-testid="js-out-bytes" className="mt-1 text-xl font-extrabold text-[#7C3AED] tabular-nums">
            {result.minifiedBytes} B
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Saved Bytes</p>
          <p className="mt-1 text-xl font-extrabold text-[#16A34A] tabular-nums">{result.savedBytes} B</p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Saved %</p>
          <p data-testid="js-saved-pct" className="mt-1 text-xl font-extrabold text-[#16A34A] tabular-nums">
            {result.savedPct.toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
        <p className="text-xs font-semibold text-[#0A1633]/75">
          Strips <code className="font-mono">//</code> &amp; <code className="font-mono">/* */</code> comments and extra whitespace while preserving strings, regexes, and template literals.
        </p>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setInput(SAMPLE_JS)}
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
          <span className="text-sm font-bold text-[#0A1633]">Input JavaScript</span>
          <textarea
            rows={10}
            aria-label="JavaScript Input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste JavaScript code here..."
            spellCheck={false}
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-xs sm:text-sm text-[#0A1633] leading-relaxed"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">Minified JavaScript Output</span>
          <textarea
            rows={10}
            readOnly
            aria-label="Minified JavaScript Output"
            data-testid="js-output"
            value={result.output}
            placeholder="Minified JavaScript appears live here..."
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
          <span>{copied ? 'JS Copied' : 'Copy Minified JS'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!result.output}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .js</span>
        </button>
      </div>
    </div>
  );
};
