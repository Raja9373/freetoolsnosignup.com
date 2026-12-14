import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTextFile } from './dev24Export';

const SAMPLE_SQL = 'select * from users where id=1';

const MULTI_WORD_CLAUSES = [
  'LEFT OUTER JOIN',
  'RIGHT OUTER JOIN',
  'FULL OUTER JOIN',
  'INNER JOIN',
  'LEFT JOIN',
  'RIGHT JOIN',
  'CROSS JOIN',
  'GROUP BY',
  'ORDER BY',
  'INSERT INTO',
  'DELETE FROM',
  'UNION ALL',
  'CREATE TABLE',
];

const SINGLE_CLAUSE_BREAKS = new Set([
  'SELECT',
  'FROM',
  'WHERE',
  'JOIN',
  'HAVING',
  'LIMIT',
  'OFFSET',
  'VALUES',
  'SET',
  'UPDATE',
  'UNION',
  'RETURNING',
]);

const INDENTED_CLAUSE_BREAKS = new Set(['AND', 'OR', 'ON']);

const SQL_KEYWORDS = new Set([
  'SELECT',
  'DISTINCT',
  'FROM',
  'WHERE',
  'AND',
  'OR',
  'NOT',
  'IN',
  'IS',
  'NULL',
  'AS',
  'ON',
  'JOIN',
  'INNER',
  'LEFT',
  'RIGHT',
  'FULL',
  'OUTER',
  'CROSS',
  'GROUP',
  'BY',
  'ORDER',
  'ASC',
  'DESC',
  'HAVING',
  'LIMIT',
  'OFFSET',
  'INSERT',
  'INTO',
  'VALUES',
  'UPDATE',
  'SET',
  'DELETE',
  'CREATE',
  'TABLE',
  'ALTER',
  'DROP',
  'INDEX',
  'VIEW',
  'CASE',
  'WHEN',
  'THEN',
  'ELSE',
  'END',
  'LIKE',
  'ILIKE',
  'BETWEEN',
  'EXISTS',
  'UNION',
  'ALL',
  'WITH',
  'RETURNING',
  'TRUE',
  'FALSE',
  'COUNT',
  'SUM',
  'AVG',
  'MIN',
  'MAX',
]);

interface SqlToken {
  type: 'string' | 'comment' | 'word' | 'op' | 'punct';
  value: string;
}

function tokenizeSql(sql: string): SqlToken[] {
  const tokens: SqlToken[] = [];
  let i = 0;
  const len = sql.length;

  while (i < len) {
    const ch = sql[i];
    const next = sql[i + 1] ?? '';

    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    if (ch === '-' && next === '-') {
      let end = i + 2;
      while (end < len && sql[end] !== '\n') end += 1;
      tokens.push({ type: 'comment', value: sql.slice(i, end) });
      i = end;
      continue;
    }

    if (ch === '/' && next === '*') {
      let end = i + 2;
      while (end < len && !(sql[end] === '*' && sql[end + 1] === '/')) end += 1;
      end = Math.min(len, end + 2);
      tokens.push({ type: 'comment', value: sql.slice(i, end) });
      i = end;
      continue;
    }

    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch;
      let end = i + 1;
      while (end < len) {
        if (sql[end] === '\\' && end + 1 < len) {
          end += 2;
          continue;
        }
        if (sql[end] === quote && sql[end + 1] === quote) {
          end += 2;
          continue;
        }
        if (sql[end] === quote) {
          end += 1;
          break;
        }
        end += 1;
      }
      tokens.push({ type: 'string', value: sql.slice(i, end) });
      i = end;
      continue;
    }

    if (['!=', '<>', '<=', '>=', '||', '::'].includes(ch + next)) {
      tokens.push({ type: 'op', value: ch + next });
      i += 2;
      continue;
    }

    if ('=<>+-*/%'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i += 1;
      continue;
    }

    if ('(),;.'.includes(ch)) {
      tokens.push({ type: 'punct', value: ch });
      i += 1;
      continue;
    }

    if (/[A-Za-z0-9_$]/.test(ch)) {
      let end = i;
      while (end < len && /[A-Za-z0-9_$]/.test(sql[end])) end += 1;
      tokens.push({ type: 'word', value: sql.slice(i, end) });
      i = end;
      continue;
    }

    tokens.push({ type: 'punct', value: ch });
    i += 1;
  }

  return tokens;
}

function formatSql(input: string, uppercaseKeywords: boolean): string {
  const rawTokens = tokenizeSql(input);
  if (rawTokens.length === 0) return '';

  const tokens = rawTokens.map((tok) => {
    if (tok.type === 'word' && uppercaseKeywords && SQL_KEYWORDS.has(tok.value.toUpperCase())) {
      return { ...tok, value: tok.value.toUpperCase() };
    }
    return tok;
  });

  const lines: string[] = [];
  let currentLine = '';
  let inSelectColumns = false;
  let parenDepth = 0;

  const pushCurrent = () => {
    const trimmed = currentLine.trimEnd();
    if (trimmed) lines.push(trimmed);
    currentLine = '';
  };

  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    const upper = tok.type === 'word' ? tok.value.toUpperCase() : '';

    // Check multi-word clauses
    if (tok.type === 'word' && parenDepth === 0) {
      let matchedMulti: string | null = null;
      let matchedCount = 0;
      for (const phrase of MULTI_WORD_CLAUSES) {
        const parts = phrase.split(' ');
        if (i + parts.length <= tokens.length) {
          const sliceWords = tokens
            .slice(i, i + parts.length)
            .map((t) => (t.type === 'word' ? t.value.toUpperCase() : ''));
          if (sliceWords.join(' ') === phrase) {
            matchedMulti = uppercaseKeywords
              ? phrase
              : tokens
                  .slice(i, i + parts.length)
                  .map((t) => t.value)
                  .join(' ');
            matchedCount = parts.length;
            break;
          }
        }
      }
      if (matchedMulti) {
        inSelectColumns = false;
        pushCurrent();
        currentLine = matchedMulti;
        i += matchedCount - 1;
        continue;
      }
    }

    if (tok.type === 'word' && parenDepth === 0 && SINGLE_CLAUSE_BREAKS.has(upper)) {
      pushCurrent();
      if (upper === 'SELECT') {
        lines.push(tok.value);
        currentLine = '  ';
        inSelectColumns = true;
      } else {
        inSelectColumns = false;
        currentLine = tok.value;
      }
      continue;
    }

    if (tok.type === 'word' && parenDepth === 0 && INDENTED_CLAUSE_BREAKS.has(upper)) {
      pushCurrent();
      currentLine = `  ${tok.value}`;
      continue;
    }

    if (tok.type === 'punct' && tok.value === ';') {
      currentLine += ';';
      pushCurrent();
      inSelectColumns = false;
      continue;
    }

    if (tok.type === 'punct' && tok.value === ',') {
      currentLine += ',';
      if (inSelectColumns && parenDepth === 0) {
        pushCurrent();
        currentLine = '  ';
      }
      continue;
    }

    if (tok.type === 'punct' && tok.value === '(') {
      parenDepth += 1;
      const needsSpace =
        currentLine.length > 0 &&
        !currentLine.endsWith(' ') &&
        !currentLine.endsWith('(') &&
        !SQL_KEYWORDS.has(tokens[i - 1]?.value.toUpperCase() || '');
      currentLine += (needsSpace ? ' ' : '') + '(';
      continue;
    }

    if (tok.type === 'punct' && tok.value === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      currentLine = currentLine.trimEnd() + ')';
      continue;
    }

    if (tok.type === 'punct' && tok.value === '.') {
      currentLine = currentLine.trimEnd() + '.';
      continue;
    }

    const prevTok = tokens[i - 1];
    const noLeadingSpace =
      !currentLine ||
      currentLine.endsWith(' ') ||
      currentLine.endsWith('(') ||
      currentLine.endsWith('.') ||
      (prevTok?.type === 'punct' && prevTok.value === '.');

    currentLine += (noLeadingSpace ? '' : ' ') + tok.value;
  }

  pushCurrent();
  return lines.join('\n').trim();
}

function minifySql(input: string, uppercaseKeywords: boolean): string {
  const tokens = tokenizeSql(input)
    .filter((tok) => tok.type !== 'comment')
    .map((tok) =>
      tok.type === 'word' && uppercaseKeywords && SQL_KEYWORDS.has(tok.value.toUpperCase())
        ? { ...tok, value: tok.value.toUpperCase() }
        : tok,
    );

  let out = '';
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    const prev = tokens[i - 1];
    if (tok.value === ',' || tok.value === ';' || tok.value === ')' || tok.value === '.') {
      out += tok.value;
      continue;
    }
    if (!out || prev?.value === '(' || prev?.value === '.') {
      out += tok.value;
      continue;
    }
    out += ' ' + tok.value;
  }
  return out.trim();
}

export const SqlFormatterTool: React.FC = () => {
  const [input, setInput] = useState(SAMPLE_SQL);
  const [mode, setMode] = useState<'format' | 'minify'>('format');
  const [uppercaseKeywords, setUppercaseKeywords] = useState(true);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const output =
      mode === 'format'
        ? formatSql(input, uppercaseKeywords)
        : minifySql(input, uppercaseKeywords);
    const lines = output ? output.split('\n').length : 0;
    const statements = input.trim()
      ? input
          .split(';')
          .map((s) => s.trim())
          .filter(Boolean).length
      : 0;
    return { output, lines, statements };
  }, [input, mode, uppercaseKeywords]);

  useEffect(() => {
    setCopied(false);
  }, [input, mode, uppercaseKeywords]);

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
      mode === 'format' ? 'query.formatted.sql' : 'query.min.sql',
      result.output,
      'application/sql;charset=utf-8',
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Mode</p>
          <p className="mt-1 text-lg font-extrabold text-[#E5C158]">
            {mode === 'format' ? 'Formatted' : 'Minified'}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Statements</p>
          <p className="mt-1 text-xl font-extrabold text-[#7C3AED] tabular-nums">{result.statements}</p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Output Lines</p>
          <p className="mt-1 text-xl font-extrabold text-[#0A1633] tabular-nums">{result.lines}</p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Output Size</p>
          <p className="mt-1 text-xl font-extrabold text-[#16A34A] tabular-nums">
            {new TextEncoder().encode(result.output).length} B
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-[#0A1633]/12">
            <button
              type="button"
              onClick={() => setMode('format')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
                mode === 'format' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
              }`}
            >
              Format SQL
            </button>
            <button
              type="button"
              onClick={() => setMode('minify')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
                mode === 'minify' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
              }`}
            >
              Minify (One Line)
            </button>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A1633] cursor-pointer">
            <input
              type="checkbox"
              checked={uppercaseKeywords}
              onChange={(e) => setUppercaseKeywords(e.target.checked)}
              className="w-4 h-4 accent-[#7C3AED]"
            />
            <span>Uppercase Keywords</span>
          </label>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setInput(SAMPLE_SQL)}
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
          <span className="text-sm font-bold text-[#0A1633]">Input SQL Query</span>
          <textarea
            rows={10}
            aria-label="SQL Input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="select * from users where id=1"
            spellCheck={false}
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-xs sm:text-sm text-[#0A1633] leading-relaxed"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">
            {mode === 'format' ? 'Formatted SQL Output' : 'Minified SQL Output'}
          </span>
          <textarea
            rows={10}
            readOnly
            aria-label="SQL Output"
            data-testid="sql-output"
            value={result.output}
            placeholder="Formatted SQL appears live here..."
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
          <span>{copied ? 'SQL Copied' : 'Copy SQL'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!result.output}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .sql</span>
        </button>
      </div>
    </div>
  );
};
