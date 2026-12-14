import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Paintbrush, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, formatBytes, utf8ByteLength } from './dev31Export';

const DEFAULT_CSS = `/* Primary card layout */
.card{padding:20px;background:#ffffff;border:1px solid #e2e8f0;color:#0a1633;border-radius:12px;}
@media (max-width:768px){.card{margin:8px;padding:12px;}}`;

function sortDeclarationsInCss(css: string): string {
  // Recursively sorts declarations inside leaf rule blocks (blocks with no nested braces)
  return css.replace(/\{([^{}]+)\}/g, (_, body: string) => {
    const rawParts = body
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    const sorted = [...rawParts].sort((a, b) => {
      const propA = a.split(':')[0].trim().toLowerCase();
      const propB = b.split(':')[0].trim().toLowerCase();
      return propA.localeCompare(propB);
    });
    return `{${sorted.join(';')};}`;
  });
}

function minifyCss(css: string, sortProps: boolean): string {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const prepared = sortProps ? sortDeclarationsInCss(withoutComments) : withoutComments;
  return prepared
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>+~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

function beautifyCss(css: string, indentSize: number, sortProps: boolean): string {
  const indentUnit = ' '.repeat(indentSize);
  const prepared = sortProps ? sortDeclarationsInCss(css) : css;
  let out = '';
  let depth = 0;
  let inString: string | null = null;
  let inComment = false;
  let buffer = '';

  const flushLine = () => {
    const trimmed = buffer.trim();
    if (trimmed) {
      out += `${indentUnit.repeat(depth)}${trimmed}\n`;
    }
    buffer = '';
  };

  for (let i = 0; i < prepared.length; i++) {
    const ch = prepared[i];
    const next = prepared[i + 1];

    if (inComment) {
      buffer += ch;
      if (ch === '*' && next === '/') {
        buffer += '/';
        i++;
        inComment = false;
        flushLine();
      }
      continue;
    }

    if (inString) {
      buffer += ch;
      if (ch === '\\' && next) {
        buffer += next;
        i++;
      } else if (ch === inString) {
        inString = null;
      }
      continue;
    }

    if (ch === '/' && next === '*') {
      flushLine();
      inComment = true;
      buffer = '/*';
      i++;
      continue;
    }

    if (ch === '"' || ch === "'") {
      inString = ch;
      buffer += ch;
      continue;
    }

    if (ch === '{') {
      const sel = buffer.trim().replace(/\s+/g, ' ');
      out += `${indentUnit.repeat(depth)}${sel} {\n`;
      depth += 1;
      buffer = '';
    } else if (ch === '}') {
      flushLine();
      depth = Math.max(0, depth - 1);
      out += `${indentUnit.repeat(depth)}}\n`;
      if (depth === 0) out += '\n';
    } else if (ch === ';') {
      const decl = buffer
        .trim()
        .replace(/\s+/g, ' ')
        .replace(/\s*:\s*/, ': ');
      if (decl) {
        out += `${indentUnit.repeat(depth)}${decl};\n`;
      }
      buffer = '';
    } else {
      buffer += ch;
    }
  }

  flushLine();
  return out.replace(/\n{3,}/g, '\n\n').trim();
}

export const CssFormatterTool: React.FC = () => {
  const [cssInput, setCssInput] = useState<string>(DEFAULT_CSS);
  const [mode, setMode] = useState<'beautify' | 'minify'>('beautify');
  const [indentSize, setIndentSize] = useState<2 | 4>(2);
  const [sortProperties, setSortProperties] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const output = useMemo(() => {
    if (!cssInput.trim()) return '';
    return mode === 'beautify'
      ? beautifyCss(cssInput, indentSize, sortProperties)
      : minifyCss(cssInput, sortProperties);
  }, [cssInput, mode, indentSize, sortProperties]);

  const origBytes = utf8ByteLength(cssInput);
  const outBytes = utf8ByteLength(output);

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
      mode === 'minify' ? 'styles.min.css' : 'styles.formatted.css',
      output,
      'text/css;charset=utf-8',
    );
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Paintbrush className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">CSS Formatter &amp; Minifier</h2>
              <p className="text-xs text-slate-500">Beautify with clean indentation, minify, or sort CSS properties A–Z</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCssInput('')}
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
              {copied ? 'Copied' : 'Copy CSS'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!output}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550] disabled:opacity-45"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .css
            </button>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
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

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0A1633]">
            <input
              id="css-sort-props"
              type="checkbox"
              checked={sortProperties}
              onChange={(e) => setSortProperties(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0A1633]"
            />
            Sort properties A–Z
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="css-fmt-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Input CSS ({formatBytes(origBytes)})
            </label>
            <textarea
              id="css-fmt-input"
              rows={11}
              value={cssInput}
              onChange={(e) => setCssInput(e.target.value)}
              placeholder=".btn{color:#fff;background:#0a1633;}"
              className="w-full rounded-xl border border-slate-300 p-3.5 font-mono text-xs leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-700">
              Output CSS ({formatBytes(outBytes)})
            </p>
            <pre
              data-testid="css-fmt-output"
              className="min-h-[258px] overflow-x-auto whitespace-pre rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5 font-mono text-xs leading-relaxed text-[#0A1633]"
            >
              {output || 'Formatted CSS will appear here...'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
