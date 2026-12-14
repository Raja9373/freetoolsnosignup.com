import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Code2, Copy, Download, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, formatBytes, utf8ByteLength } from './dev31Export';

const DEFAULT_JS = `function calculateTotal(items){let sum=0;for(let i=0;i<items.length;i++){sum+=items[i].price;}return sum;}
const order=[{name:"Book",price:299},{name:"Pen",price:49}];
console.log(calculateTotal(order));`;

function beautifyJs(code: string, indentSize: number): string {
  const indent = ' '.repeat(indentSize);
  let out = '';
  let depth = 0;
  let parenDepth = 0;
  let inStr: string | null = null;
  let inLineComment = false;
  let inBlockComment = false;

  const appendNewline = () => {
    out = out.replace(/[ \t]+$/, '');
    out += `\n${indent.repeat(depth)}`;
  };

  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    const next = code[i + 1];

    if (inLineComment) {
      out += ch;
      if (ch === '\n') {
        inLineComment = false;
        out += indent.repeat(depth);
      }
      continue;
    }

    if (inBlockComment) {
      out += ch;
      if (ch === '*' && next === '/') {
        out += '/';
        i++;
        inBlockComment = false;
      }
      continue;
    }

    if (inStr) {
      out += ch;
      if (ch === '\\' && next) {
        out += next;
        i++;
      } else if (ch === inStr) {
        inStr = null;
      }
      continue;
    }

    if (ch === '/' && next === '/') {
      inLineComment = true;
      out += '//';
      i++;
      continue;
    }

    if (ch === '/' && next === '*') {
      inBlockComment = true;
      out += '/*';
      i++;
      continue;
    }

    if (ch === '"' || ch === "'" || ch === '`') {
      inStr = ch;
      out += ch;
      continue;
    }

    if (ch === '(') {
      parenDepth++;
      out += ch;
      continue;
    }

    if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      out += ch;
      continue;
    }

    if (ch === '{') {
      out = out.replace(/[ \t]+$/, '');
      if (out.length > 0 && !out.endsWith('\n') && !out.endsWith('(')) {
        out += ' ';
      }
      out += '{';
      depth += 1;
      appendNewline();
      continue;
    }

    if (ch === '}') {
      depth = Math.max(0, depth - 1);
      out = out.replace(/[ \t\n]+$/, '');
      out += `\n${indent.repeat(depth)}}`;
      if (next && next !== ';' && next !== ',' && next !== ')' && next !== '}') {
        appendNewline();
      }
      continue;
    }

    if (ch === ';' && parenDepth === 0) {
      out += ';';
      if (next && next !== '}') {
        appendNewline();
      }
      continue;
    }

    if (ch === '\n' || ch === '\r') {
      continue;
    }

    if (ch === ' ' || ch === '\t') {
      if (out.endsWith(' ') || out.endsWith('\n') || out.endsWith(indent)) {
        continue;
      }
      out += ' ';
      continue;
    }

    out += ch;
  }

  return out
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function minifyJs(code: string): string {
  let out = '';
  let inStr: string | null = null;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    const next = code[i + 1];

    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false;
        out += '\n';
      }
      continue;
    }

    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
      }
      continue;
    }

    if (inStr) {
      out += ch;
      if (ch === '\\' && next) {
        out += next;
        i++;
      } else if (ch === inStr) {
        inStr = null;
      }
      continue;
    }

    if (ch === '/' && next === '/') {
      inLineComment = true;
      i++;
      continue;
    }

    if (ch === '/' && next === '*') {
      inBlockComment = true;
      i++;
      continue;
    }

    if (ch === '"' || ch === "'" || ch === '`') {
      inStr = ch;
      out += ch;
      continue;
    }

    if (/\s/.test(ch)) {
      const prev = out[out.length - 1] ?? '';
      let lookIdx = i + 1;
      while (lookIdx < code.length && /\s/.test(code[lookIdx])) lookIdx++;
      const after = code[lookIdx] ?? '';
      if (/[A-Za-z0-9_$]/.test(prev) && /[A-Za-z0-9_$]/.test(after)) {
        out += ' ';
      } else if (ch === '\n' && prev && !/[;{},(\[:]/.test(prev) && after && !/[;{}),\]\.]/.test(after)) {
        out += ';';
      }
      continue;
    }

    out += ch;
  }

  return out.trim();
}

function checkJsSyntax(code: string): { valid: boolean; error: string } {
  if (!code.trim()) return { valid: true, error: '' };
  try {
    // Parse only via Function constructor — NEVER invoked or executed
    new Function(code);
    return { valid: true, error: '' };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'JavaScript syntax error.',
    };
  }
}

export const JsFormatterTool: React.FC = () => {
  const [jsInput, setJsInput] = useState<string>(DEFAULT_JS);
  const [mode, setMode] = useState<'beautify' | 'minify'>('beautify');
  const [indentSize, setIndentSize] = useState<2 | 4>(2);
  const [copied, setCopied] = useState<boolean>(false);

  const syntax = useMemo(() => checkJsSyntax(jsInput), [jsInput]);

  const output = useMemo(() => {
    if (!jsInput.trim()) return '';
    return mode === 'beautify' ? beautifyJs(jsInput, indentSize) : minifyJs(jsInput);
  }, [jsInput, mode, indentSize]);

  useEffect(() => {
    setCopied(false);
  }, [output]);

  const handleCopy = async () => {
    if (!output) return;
    const ok = await copyTextToClipboard(output);
    setCopied(ok);
  };

  const handleDownload = () => {
    if (!output) return;
    downloadTextFile(
      mode === 'minify' ? 'script.min.js' : 'script.formatted.js',
      output,
      'text/javascript;charset=utf-8',
    );
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">JavaScript Formatter &amp; Syntax Checker</h2>
              <p className="text-xs text-slate-500">Beautify or minify JS • Non-executing syntax validation via new Function</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setJsInput('')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!output}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100 disabled:opacity-45"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy JS'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!output}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550] disabled:opacity-45"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .js
            </button>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMode('beautify')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                mode === 'beautify'
                  ? 'bg-[#0A1633] text-[#E5C158]'
                  : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              Beautify
            </button>
            <button
              type="button"
              onClick={() => setMode('minify')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                mode === 'minify'
                  ? 'bg-[#0A1633] text-[#E5C158]'
                  : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              Minify
            </button>
            {mode === 'beautify' && (
              <div className="ml-2 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <span>Indent:</span>
                {([2, 4] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setIndentSize(sz)}
                    className={`rounded px-2 py-1 text-xs font-bold ${
                      indentSize === sz ? 'bg-[#16A34A] text-white' : 'bg-white text-slate-700 border border-slate-200'
                    }`}
                  >
                    {sz} spaces
                  </button>
                ))}
              </div>
            )}
          </div>

          <div data-testid="js-syntax-badge">
            {jsInput.trim() ? (
              syntax.valid ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A]/15 px-3 py-1.5 text-xs font-bold text-[#15803D]">
                  <CheckCircle2 className="h-4 w-4" />
                  Valid JS Syntax
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-100 px-3 py-1.5 text-xs font-bold text-red-700">
                  <AlertCircle className="h-4 w-4" />
                  SyntaxError: {syntax.error}
                </span>
              )
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="js-fmt-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Input JavaScript ({formatBytes(utf8ByteLength(jsInput))})
            </label>
            <textarea
              id="js-fmt-input"
              rows={11}
              value={jsInput}
              onChange={(e) => setJsInput(e.target.value)}
              placeholder="function hello(){return 'world';}"
              className="w-full rounded-xl border border-slate-300 p-3.5 font-mono text-xs leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-700">
              Output JavaScript ({formatBytes(utf8ByteLength(output))})
            </p>
            <pre
              data-testid="js-fmt-output"
              className="min-h-[258px] overflow-x-auto whitespace-pre rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5 font-mono text-xs leading-relaxed text-[#0A1633]"
            >
              {output || 'Formatted JavaScript will appear here...'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
