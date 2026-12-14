import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Database, Download, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, formatBytes, utf8ByteLength } from './dev31Export';

const DEFAULT_SQL = `-- Fetch active customers with recent orders
SELECT
    u.id,
    u.full_name,
    COUNT(o.id) AS total_orders
FROM users u
INNER JOIN orders o
    ON o.user_id = u.id
/* Exclude cancelled orders */
WHERE u.status = 'active'
  AND o.state <> 'cancelled'
GROUP BY u.id, u.full_name
ORDER BY total_orders DESC
LIMIT 25;`;

const SQL_KEYWORDS = new Set([
  'select', 'from', 'where', 'join', 'inner', 'left', 'right', 'full', 'outer', 'cross',
  'on', 'as', 'and', 'or', 'not', 'in', 'is', 'null', 'like', 'ilike', 'between', 'exists',
  'group', 'by', 'order', 'asc', 'desc', 'having', 'limit', 'offset', 'distinct', 'union',
  'all', 'insert', 'into', 'values', 'update', 'set', 'delete', 'create', 'table', 'alter',
  'drop', 'index', 'view', 'case', 'when', 'then', 'else', 'end', 'count', 'sum', 'avg',
  'min', 'max', 'primary', 'key', 'foreign', 'references', 'default', 'constraint',
]);

function minifySql(
  sql: string,
  removeComments: boolean,
  uppercaseKeywords: boolean,
): string {
  let out = '';
  let inSingle = false;
  let inDouble = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    const next = sql[i + 1];

    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false;
        out += ' ';
      } else if (!removeComments) {
        out += ch;
      }
      continue;
    }

    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        if (!removeComments) out += '*/';
        inBlockComment = false;
        i++;
      } else if (!removeComments) {
        out += ch;
      }
      continue;
    }

    if (inSingle) {
      out += ch;
      if (ch === "'" && next === "'") {
        out += "'";
        i++;
      } else if (ch === "'") {
        inSingle = false;
      }
      continue;
    }

    if (inDouble) {
      out += ch;
      if (ch === '"' && next === '"') {
        out += '"';
        i++;
      } else if (ch === '"') {
        inDouble = false;
      }
      continue;
    }

    if (ch === '-' && next === '-') {
      if (removeComments) {
        inLineComment = true;
        i++;
        continue;
      }
      out += '--';
      inLineComment = true;
      i++;
      continue;
    }

    if (ch === '/' && next === '*') {
      inBlockComment = true;
      if (!removeComments) out += '/*';
      i++;
      continue;
    }

    if (ch === "'") {
      inSingle = true;
      out += ch;
      continue;
    }

    if (ch === '"') {
      inDouble = true;
      out += ch;
      continue;
    }

    if (/\s/.test(ch)) {
      if (!out.endsWith(' ') && out.length > 0) {
        out += ' ';
      }
      continue;
    }

    if (uppercaseKeywords && /[A-Za-z_]/.test(ch)) {
      let j = i;
      while (j < sql.length && /[A-Za-z0-9_]/.test(sql[j])) j++;
      const word = sql.slice(i, j);
      const prevChar = i > 0 ? sql[i - 1] : '';
      if (prevChar !== '.' && SQL_KEYWORDS.has(word.toLowerCase())) {
        out += word.toUpperCase();
      } else {
        out += word;
      }
      i = j - 1;
      continue;
    }

    out += ch;
  }

  return out
    .replace(/\s*,\s*/g, ', ')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/\s*;\s*/g, '; ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export const SqlMinifierTool: React.FC = () => {
  const [sqlInput, setSqlInput] = useState<string>(DEFAULT_SQL);
  const [removeComments, setRemoveComments] = useState<boolean>(true);
  const [uppercaseKeywords, setUppercaseKeywords] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    const minified = minifySql(sqlInput, removeComments, uppercaseKeywords);
    const origBytes = utf8ByteLength(sqlInput);
    const minBytes = utf8ByteLength(minified);
    const savedBytes = Math.max(0, origBytes - minBytes);
    const savedPct = origBytes > 0 ? (savedBytes / origBytes) * 100 : 0;
    return { minified, origBytes, minBytes, savedBytes, savedPct };
  }, [sqlInput, removeComments, uppercaseKeywords]);

  useEffect(() => {
    setCopied(false);
  }, [result.minified]);

  const handleCopy = async () => {
    if (!result.minified) return;
    const ok = await copyTextToClipboard(result.minified);
    setCopied(ok);
  };

  const handleDownload = () => {
    if (!result.minified) return;
    downloadTextFile('query.min.sql', result.minified, 'application/sql;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">SQL Minifier &amp; Compressor</h2>
              <p className="text-xs text-slate-500">Compress SQL to one line • Strip comments • Optional UPPERCASE keywords</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSqlInput('')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!result.minified}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100 disabled:opacity-45"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy SQL'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!result.minified}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550] disabled:opacity-45"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .sql
            </button>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-semibold text-[#0A1633]">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={removeComments}
              onChange={(e) => setRemoveComments(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0A1633]"
            />
            Remove SQL comments (-- and /* */)
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={uppercaseKeywords}
              onChange={(e) => setUppercaseKeywords(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0A1633]"
            />
            UPPERCASE SQL keywords
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="sql-min-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Original SQL
            </label>
            <textarea
              id="sql-min-input"
              rows={10}
              value={sqlInput}
              onChange={(e) => setSqlInput(e.target.value)}
              placeholder="SELECT * FROM users WHERE active = 1;"
              className="w-full rounded-xl border border-slate-300 p-3.5 font-mono text-xs leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-700">Minified Single-Line SQL</p>
            <pre
              data-testid="sql-min-output"
              className="min-h-[236px] overflow-x-auto whitespace-pre-wrap break-all rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5 font-mono text-xs leading-relaxed text-[#0A1633]"
            >
              {result.minified || 'Minified SQL will appear here...'}
            </pre>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5">
            <p className="text-xs text-slate-600">Original Size</p>
            <p data-testid="sql-orig-size" className="mt-1 text-xl font-extrabold text-[#0A1633]">
              {formatBytes(result.origBytes)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5">
            <p className="text-xs text-slate-600">Minified Size</p>
            <p data-testid="sql-min-size" className="mt-1 text-xl font-extrabold text-[#0A1633]">
              {formatBytes(result.minBytes)}
            </p>
          </div>
          <div className="rounded-xl bg-[#0A1633] p-3.5 text-white">
            <p className="text-xs text-slate-300">Size Saved</p>
            <p data-testid="sql-saved-pct" className="mt-1 text-xl font-extrabold text-[#E5C158]">
              {result.savedPct.toFixed(1)}% ({formatBytes(result.savedBytes)})
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
