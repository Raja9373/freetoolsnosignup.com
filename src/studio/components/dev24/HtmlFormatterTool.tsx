import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTextFile } from './dev24Export';

const SAMPLE_HTML = '<div><p>Hi</p></div>';

const VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

interface HtmlToken {
  type: 'open' | 'close' | 'self' | 'comment' | 'doctype' | 'text';
  raw: string;
  tag?: string;
  line: number;
}

interface TagBalanceIssue {
  kind: 'unclosed' | 'unexpected';
  tag: string;
  line: number;
  message: string;
}

function tokenizeHtml(html: string): HtmlToken[] {
  const tokens: HtmlToken[] = [];
  const regex = /(<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<\/?[A-Za-z][A-Za-z0-9:-]*(?:\s+[^<>]*?)?\/?>|[^<]+)/gi;
  let match: RegExpExecArray | null;
  let lastIndex = 0;

  while ((match = regex.exec(html)) !== null) {
    const raw = match[0];
    const before = html.slice(0, match.index);
    const line = before.split('\n').length;
    lastIndex = regex.lastIndex;

    if (raw.startsWith('<!--')) {
      tokens.push({ type: 'comment', raw, line });
    } else if (/^<!doctype/i.test(raw)) {
      tokens.push({ type: 'doctype', raw, line });
    } else if (raw.startsWith('</')) {
      const tagMatch = raw.match(/^<\/([A-Za-z][A-Za-z0-9:-]*)/);
      const tag = tagMatch ? tagMatch[1].toLowerCase() : '';
      tokens.push({ type: 'close', raw, tag, line });
    } else if (raw.startsWith('<')) {
      const tagMatch = raw.match(/^<([A-Za-z][A-Za-z0-9:-]*)/);
      const tag = tagMatch ? tagMatch[1].toLowerCase() : '';
      const isSelf = raw.endsWith('/>') || VOID_TAGS.has(tag);
      tokens.push({ type: isSelf ? 'self' : 'open', raw, tag, line });
    } else {
      tokens.push({ type: 'text', raw, line });
    }
  }

  if (lastIndex < html.length) {
    const rest = html.slice(lastIndex);
    tokens.push({ type: 'text', raw: rest, line: html.slice(0, lastIndex).split('\n').length });
  }

  return tokens;
}

function validateHtmlBalance(tokens: HtmlToken[]): TagBalanceIssue[] {
  const stack: Array<{ tag: string; line: number }> = [];
  const issues: TagBalanceIssue[] = [];

  for (const tok of tokens) {
    if (tok.type === 'open' && tok.tag) {
      stack.push({ tag: tok.tag, line: tok.line });
    } else if (tok.type === 'close' && tok.tag) {
      if (stack.length === 0) {
        issues.push({
          kind: 'unexpected',
          tag: tok.tag,
          line: tok.line,
          message: `Unexpected closing tag </${tok.tag}> at line ${tok.line} (no matching opening tag).`,
        });
      } else if (stack[stack.length - 1].tag === tok.tag) {
        stack.pop();
      } else {
        const matchIdx = [...stack].reverse().findIndex((item) => item.tag === tok.tag);
        if (matchIdx === -1) {
          issues.push({
            kind: 'unexpected',
            tag: tok.tag,
            line: tok.line,
            message: `Unexpected closing tag </${tok.tag}> at line ${tok.line} (expected </${stack[stack.length - 1].tag}>).`,
          });
        } else {
          const realIdx = stack.length - 1 - matchIdx;
          while (stack.length - 1 > realIdx) {
            const unclosed = stack.pop()!;
            issues.push({
              kind: 'unclosed',
              tag: unclosed.tag,
              line: unclosed.line,
              message: `Unclosed <${unclosed.tag}> opened at line ${unclosed.line}.`,
            });
          }
          stack.pop();
        }
      }
    }
  }

  while (stack.length > 0) {
    const unclosed = stack.pop()!;
    issues.push({
      kind: 'unclosed',
      tag: unclosed.tag,
      line: unclosed.line,
      message: `Unclosed <${unclosed.tag}> opened at line ${unclosed.line}.`,
    });
  }

  return issues;
}

function formatHtml(tokens: HtmlToken[], indentSize: number): string {
  const pad = (depth: number) => ' '.repeat(Math.max(0, depth) * indentSize);
  const lines: string[] = [];
  let depth = 0;

  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];

    if (tok.type === 'text') {
      const cleaned = tok.raw.replace(/\s+/g, ' ').trim();
      if (cleaned) {
        lines.push(`${pad(depth)}${cleaned}`);
      }
      continue;
    }

    if (tok.type === 'doctype' || tok.type === 'comment' || tok.type === 'self') {
      lines.push(`${pad(depth)}${tok.raw.trim()}`);
      continue;
    }

    if (tok.type === 'open') {
      const next = tokens[i + 1];
      const next2 = tokens[i + 2];
      // Keep simple inline text elements like <p>Hi</p> on a single indented line
      if (
        next &&
        next.type === 'text' &&
        next2 &&
        next2.type === 'close' &&
        next2.tag === tok.tag &&
        next.raw.trim().length <= 60 &&
        !next.raw.trim().includes('\n')
      ) {
        lines.push(`${pad(depth)}${tok.raw.trim()}${next.raw.trim()}${next2.raw.trim()}`);
        i += 2;
        continue;
      }
      // Empty element <div></div>
      if (next && next.type === 'close' && next.tag === tok.tag) {
        lines.push(`${pad(depth)}${tok.raw.trim()}${next.raw.trim()}`);
        i += 1;
        continue;
      }

      lines.push(`${pad(depth)}${tok.raw.trim()}`);
      depth += 1;
      continue;
    }

    if (tok.type === 'close') {
      depth = Math.max(0, depth - 1);
      lines.push(`${pad(depth)}${tok.raw.trim()}`);
    }
  }

  return lines.join('\n');
}

function minifyHtml(tokens: HtmlToken[]): string {
  return tokens
    .filter((tok) => tok.type !== 'comment')
    .map((tok) => {
      if (tok.type === 'text') {
        const collapsed = tok.raw.replace(/\s+/g, ' ');
        return collapsed.trim() ? collapsed : '';
      }
      return tok.raw.replace(/\s+/g, ' ').replace(/\s+>/g, '>').trim();
    })
    .join('')
    .trim();
}

export const HtmlFormatterTool: React.FC = () => {
  const [input, setInput] = useState(SAMPLE_HTML);
  const [mode, setMode] = useState<'format' | 'minify'>('format');
  const [indentSize, setIndentSize] = useState<2 | 4>(2);
  const [copied, setCopied] = useState(false);

  const state = useMemo(() => {
    if (!input.trim()) {
      return { output: '', issues: [] as TagBalanceIssue[], tagCount: 0, balanced: true, empty: true };
    }
    const tokens = tokenizeHtml(input);
    const issues = validateHtmlBalance(tokens);
    const tagCount = tokens.filter((t) => t.type === 'open' || t.type === 'self').length;
    const output = mode === 'format' ? formatHtml(tokens, indentSize) : minifyHtml(tokens);
    return {
      output,
      issues,
      tagCount,
      balanced: issues.length === 0,
      empty: false,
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
      mode === 'format' ? 'formatted.html' : 'minified.html',
      state.output,
      'text/html;charset=utf-8',
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Tag Balance</p>
          <p
            data-testid="html-status"
            className={`mt-1 text-lg font-extrabold ${state.balanced ? 'text-[#E5C158]' : 'text-red-300'}`}
          >
            {state.empty ? 'Waiting' : state.balanced ? 'Balanced' : `${state.issues.length} Issue(s)`}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Elements Found</p>
          <p className="mt-1 text-xl font-extrabold text-[#7C3AED] tabular-nums">{state.tagCount}</p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Output Lines</p>
          <p className="mt-1 text-xl font-extrabold text-[#0A1633] tabular-nums">
            {state.output ? state.output.split('\n').length : 0}
          </p>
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
              Pretty-Print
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
            onClick={() => setInput(SAMPLE_HTML)}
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

      {state.issues.length > 0 && (
        <div
          role="alert"
          data-testid="html-issues"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-900 space-y-1"
        >
          <p className="font-bold">Tag Balance Issues Detected:</p>
          <ul className="list-disc pl-5 space-y-0.5 font-mono">
            {state.issues.map((issue, idx) => (
              <li key={`${issue.tag}-${issue.line}-${idx}`}>{issue.message}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">Input HTML</span>
          <textarea
            rows={10}
            aria-label="HTML Input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="<div><p>Hi</p></div>"
            spellCheck={false}
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-xs sm:text-sm text-[#0A1633] leading-relaxed"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">
            {mode === 'format' ? 'Pretty-Printed HTML' : 'Minified HTML'}
          </span>
          <textarea
            rows={10}
            readOnly
            aria-label="HTML Output"
            data-testid="html-output"
            value={state.output}
            placeholder="Formatted HTML appears live here..."
            spellCheck={false}
            className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] font-mono text-xs sm:text-sm text-[#0A1633] leading-relaxed"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={!state.output}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'HTML Copied' : 'Copy HTML'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!state.output}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .html</span>
        </button>
      </div>
    </div>
  );
};
