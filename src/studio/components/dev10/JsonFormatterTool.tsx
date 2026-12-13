import React, { useMemo, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Copy, Download, Minimize2, Sparkles } from 'lucide-react';

interface JsonValidationState {
  valid: boolean;
  parsed?: unknown;
  errorMessage?: string;
  errorLine?: number;
  errorColumn?: number;
  keyCount?: number;
  maxDepth?: number;
}

function sortJsonKeysDeep(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(sortJsonKeysDeep);
  if (val !== null && typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(val as Record<string, unknown>).sort()) {
      out[k] = sortJsonKeysDeep((val as Record<string, unknown>)[k]);
    }
    return out;
  }
  return val;
}

function measureJsonStats(val: unknown, depth = 1): { keys: number; maxDepth: number } {
  if (Array.isArray(val)) {
    let keys = 0;
    let maxDepth = depth;
    for (const item of val) {
      const sub = measureJsonStats(item, depth + 1);
      keys += sub.keys;
      if (sub.maxDepth > maxDepth) maxDepth = sub.maxDepth;
    }
    return { keys, maxDepth };
  }
  if (val !== null && typeof val === 'object') {
    const entries = Object.entries(val as Record<string, unknown>);
    let keys = entries.length;
    let maxDepth = depth;
    for (const [, v] of entries) {
      const sub = measureJsonStats(v, depth + 1);
      keys += sub.keys;
      if (sub.maxDepth > maxDepth) maxDepth = sub.maxDepth;
    }
    return { keys, maxDepth };
  }
  return { keys: 0, maxDepth: depth };
}

function locateJsonError(raw: string, message: string): { line: number; col: number } {
  // Pattern 1: "at line X column Y" (modern V8 / Firefox)
  const lcMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lcMatch) {
    return { line: Number(lcMatch[1]), col: Number(lcMatch[2]) };
  }
  // Pattern 2: "at position N" (Chromium V8)
  const posMatch = message.match(/position\s+(\d+)/i);
  if (posMatch) {
    const pos = Math.min(raw.length, Math.max(0, Number(posMatch[1])));
    const before = raw.slice(0, pos);
    const lines = before.split('\n');
    return { line: lines.length, col: lines[lines.length - 1].length + 1 };
  }
  // Fallback: detect trailing comma or unquoted key line heuristically
  const lines = raw.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (/,\s*[\]}]/.test(lines[i] + (lines[i + 1] || ''))) {
      return { line: i + 1, col: Math.max(1, lines[i].lastIndexOf(',') + 1) };
    }
  }
  return { line: Math.max(1, lines.length), col: 1 };
}

function validateJson(raw: string): JsonValidationState {
  if (!raw.trim()) {
    return { valid: false, errorMessage: 'Paste JSON above to validate and format.' };
  }
  try {
    const parsed = JSON.parse(raw);
    const stats = measureJsonStats(parsed);
    return { valid: true, parsed, keyCount: stats.keys, maxDepth: stats.maxDepth };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid JSON syntax';
    const { line, col } = locateJsonError(raw, msg);
    return {
      valid: false,
      errorMessage: msg,
      errorLine: line,
      errorColumn: col,
    };
  }
}

const SAMPLE_JSON = `{
  "service": "freetoolsnosignup.com",
  "version": 6,
  "features": ["QR Generator", "JSON Formatter", "Base64"],
  "config": {
    "signupRequired": false,
    "clientSide": true
  }
}`;

export const JsonFormatterTool: React.FC = () => {
  const [rawInput, setRawInput] = useState<string>(SAMPLE_JSON);
  const [indent, setIndent] = useState<number>(2);
  const [copied, setCopied] = useState(false);

  const validation = useMemo(() => validateJson(rawInput), [rawInput]);
  const lines = useMemo(() => rawInput.split('\n'), [rawInput]);

  const handleFormat = (sortKeys = false) => {
    if (!validation.valid) return;
    const target = sortKeys ? sortJsonKeysDeep(validation.parsed) : validation.parsed;
    setRawInput(JSON.stringify(target, null, indent === 0 ? '\t' : indent));
  };

  const handleMinify = () => {
    if (!validation.valid) return;
    setRawInput(JSON.stringify(validation.parsed));
  };

  const handleCopy = async () => {
    if (!rawInput.trim()) return;
    await navigator.clipboard.writeText(rawInput);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownload = () => {
    if (!rawInput.trim()) return;
    const blob = new Blob([rawInput], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'formatted.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-7 space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!validation.valid}
            onClick={() => handleFormat(false)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A1633] hover:bg-[#13244D] text-white text-xs font-bold cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C9A227]" />
            <span>Format / Beautify</span>
          </button>
          <button
            type="button"
            disabled={!validation.valid}
            onClick={handleMinify}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/15 hover:border-[#7C3AED] text-[#0A1633] text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span>Minify</span>
          </button>
          <button
            type="button"
            disabled={!validation.valid}
            onClick={() => handleFormat(true)}
            className="px-3.5 py-2 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/15 hover:border-[#7C3AED] text-[#0A1633] text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            Sort Keys
          </button>
          <select
            aria-label="Indentation"
            value={indent}
            onChange={(e) => setIndent(Number(e.target.value))}
            className="px-3 py-2 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-semibold text-[#0A1633]"
          >
            <option value={2}>2 Spaces</option>
            <option value={4}>4 Spaces</option>
            <option value={0}>Tab</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0A1633]/15 text-xs font-semibold text-[#0A1633] hover:border-[#7C3AED] cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy JSON'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A1633] text-white text-xs font-semibold hover:bg-[#13244D] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-[#C9A227]" />
            <span>Download .JSON</span>
          </button>
        </div>
      </div>

      {/* Validation Status Bar */}
      {validation.valid ? (
        <div
          data-testid="json-status"
          className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Valid JSON</span>
          </span>
          <span className="font-mono tabular-nums text-emerald-800">
            {lines.length} lines · {validation.keyCount} keys · depth {validation.maxDepth} ·{' '}
            {new Blob([rawInput]).size.toLocaleString('en-US')} bytes
          </span>
        </div>
      ) : (
        <div
          data-testid="json-error-banner"
          className="flex flex-wrap items-start justify-between gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-900"
        >
          <span className="inline-flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>
              {validation.errorLine ? `Syntax Error at Line ${validation.errorLine}, Column ${validation.errorColumn}: ` : ''}
              {validation.errorMessage}
            </span>
          </span>
        </div>
      )}

      {/* Split Editor & Line-Numbered Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#0A1633]/70">
            <label htmlFor="json-editor">JSON Input Editor</label>
            <button
              type="button"
              onClick={() => setRawInput('')}
              className="text-[#0A1633]/55 hover:text-[#0A1633] cursor-pointer"
            >
              Clear
            </button>
          </div>
          <textarea
            id="json-editor"
            rows={14}
            spellCheck={false}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder='{"name": "example", "active": true}'
            className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] focus:bg-white focus:outline-none focus:border-[#7C3AED] font-mono text-xs sm:text-sm leading-6 text-[#0A1633]"
          />
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[#0A1633]/70">
            Line-Numbered Validator View
          </div>
          <div
            data-testid="json-line-viewer"
            className="h-[364px] overflow-auto rounded-xl border border-[#0A1633]/15 bg-[#0A1633] text-white font-mono text-xs sm:text-sm leading-6 p-3"
          >
            {lines.map((lineText, idx) => {
              const lineNum = idx + 1;
              const isErrLine = !validation.valid && validation.errorLine === lineNum;
              return (
                <div
                  key={lineNum}
                  data-error-line={isErrLine ? 'true' : undefined}
                  className={`flex gap-3 px-2 rounded ${
                    isErrLine ? 'bg-red-600/35 text-red-100 ring-1 ring-red-400/60' : ''
                  }`}
                >
                  <span className="w-8 shrink-0 text-right select-none tabular-nums text-white/40">
                    {lineNum}
                  </span>
                  <span className="whitespace-pre">{lineText || ' '}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
