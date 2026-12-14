import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadJsonFile } from './dev23Export';

const SAMPLE_JSON = '{"name":"Asha","tools":3}';

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortKeysDeep);
  }
  if (value !== null && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(obj).sort((a, b) => a.localeCompare(b))) {
      sorted[key] = sortKeysDeep(obj[key]);
    }
    return sorted;
  }
  return value;
}

function parseJsonErrorLocation(input: string, errMessage: string): { line: number | null; col: number | null } {
  const lineColMatch = errMessage.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lineColMatch) {
    return { line: Number(lineColMatch[1]), col: Number(lineColMatch[2]) };
  }
  const posMatch = errMessage.match(/position\s+(\d+)/i);
  if (posMatch) {
    const pos = Math.min(input.length, Math.max(0, Number(posMatch[1])));
    const before = input.slice(0, pos);
    const lines = before.split('\n');
    return { line: lines.length, col: lines[lines.length - 1].length + 1 };
  }
  return { line: null, col: null };
}

export const JsonFormatterValidatorTool: React.FC = () => {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [mode, setMode] = useState<'format' | 'minify'>('format');
  const [sortKeys, setSortKeys] = useState(false);
  const [copied, setCopied] = useState(false);

  const state = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) {
      return {
        valid: false,
        empty: true,
        output: '',
        parsed: null as unknown,
        errorMessage: 'Enter JSON to format and validate.',
        line: null as number | null,
        col: null as number | null,
        rootType: '—',
        entryCount: 0,
        byteSize: 0,
      };
    }

    try {
      const parsed = JSON.parse(input) as unknown;
      const processed = sortKeys ? sortKeysDeep(parsed) : parsed;
      const output =
        mode === 'format' ? JSON.stringify(processed, null, 2) : JSON.stringify(processed);
      const rootType = Array.isArray(processed)
        ? 'Array'
        : processed === null
          ? 'Null'
          : typeof processed === 'object'
            ? 'Object'
            : typeof processed;
      const entryCount = Array.isArray(processed)
        ? processed.length
        : processed !== null && typeof processed === 'object'
          ? Object.keys(processed as Record<string, unknown>).length
          : 1;
      const byteSize = new TextEncoder().encode(output).length;

      return {
        valid: true,
        empty: false,
        output,
        parsed: processed,
        errorMessage: '',
        line: null,
        col: null,
        rootType,
        entryCount,
        byteSize,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid JSON syntax';
      const loc = parseJsonErrorLocation(input, msg);
      return {
        valid: false,
        empty: false,
        output: '',
        parsed: null,
        errorMessage: msg,
        line: loc.line,
        col: loc.col,
        rootType: 'Error',
        entryCount: 0,
        byteSize: new TextEncoder().encode(input).length,
      };
    }
  }, [input, mode, sortKeys]);

  useEffect(() => {
    setCopied(false);
  }, [input, mode, sortKeys]);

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
    if (!state.valid) return;
    downloadJsonFile('formatted-data.json', state.output);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Validation</p>
          <p
            data-testid="json-status"
            className={`mt-1 text-lg font-extrabold ${state.valid ? 'text-[#E5C158]' : 'text-red-300'}`}
          >
            {state.empty ? 'Waiting' : state.valid ? 'Valid JSON' : 'Invalid JSON'}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Root Type</p>
          <p className="mt-1 text-xl font-extrabold text-[#7C3AED]">{state.rootType}</p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Top-Level Items</p>
          <p className="mt-1 text-xl font-extrabold text-[#0A1633] tabular-nums">{state.entryCount}</p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Output Size</p>
          <p className="mt-1 text-xl font-extrabold text-[#16A34A] tabular-nums">{state.byteSize} B</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
        <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-[#0A1633]/12">
          <button
            type="button"
            onClick={() => setMode('format')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
              mode === 'format' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Format (2-Space)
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

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A1633] cursor-pointer">
            <input
              type="checkbox"
              checked={sortKeys}
              onChange={(e) => setSortKeys(e.target.checked)}
              className="w-4 h-4 accent-[#7C3AED]"
            />
            <span>Sort Keys (A–Z)</span>
          </label>
          <button
            type="button"
            onClick={() => setInput(SAMPLE_JSON)}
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
          data-testid="json-error"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-900 space-y-1"
        >
          <p className="font-bold">
            JSON Syntax Error
            {state.line !== null && state.col !== null ? ` at Line ${state.line}, Column ${state.col}` : ''}
          </p>
          <p className="font-mono">{state.errorMessage}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">Input JSON</span>
          <textarea
            rows={10}
            aria-label="JSON Input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='{"name":"Asha","tools":3}'
            spellCheck={false}
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-xs sm:text-sm text-[#0A1633] leading-relaxed"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">
            {mode === 'format' ? 'Formatted JSON Output' : 'Minified JSON Output'}
          </span>
          <textarea
            rows={10}
            readOnly
            aria-label="Formatted JSON Output"
            data-testid="json-output"
            value={state.output}
            placeholder="Valid JSON output appears live here..."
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
          <span>{copied ? 'JSON Copied' : 'Copy Formatted'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!state.valid}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .json</span>
        </button>
      </div>
    </div>
  );
};
