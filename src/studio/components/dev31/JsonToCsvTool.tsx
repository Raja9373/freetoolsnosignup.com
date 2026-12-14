import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, Download, FileSpreadsheet, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './dev31Export';

type DelimiterOption = ',' | ';' | '\t';

const DEFAULT_JSON = `[
  {
    "name": "Asha",
    "age": 30,
    "location": { "city": "Delhi", "pin": 110001 }
  },
  {
    "name": "Rohan",
    "age": 27,
    "location": { "city": "Pune", "pin": 411001 }
  }
]`;

function flattenObject(
  obj: Record<string, unknown>,
  prefix = '',
  out: Record<string, string> = {},
): Record<string, string> {
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value === null || value === undefined) {
      out[fullKey] = '';
    } else if (Array.isArray(value)) {
      out[fullKey] = value
        .map((item) => (typeof item === 'object' && item !== null ? JSON.stringify(item) : String(item)))
        .join('; ');
    } else if (typeof value === 'object') {
      flattenObject(value as Record<string, unknown>, fullKey, out);
    } else {
      out[fullKey] = String(value);
    }
  }
  return out;
}

function escapeCsvCell(value: string, delimiter: string): string {
  const needsQuote =
    value.includes(delimiter) ||
    value.includes('"') ||
    value.includes('\n') ||
    value.includes('\r');
  if (!needsQuote) return value;
  return `"${value.replace(/"/g, '""')}"`;
}

export const JsonToCsvTool: React.FC = () => {
  const [input, setInput] = useState<string>(DEFAULT_JSON);
  const [delimiter, setDelimiter] = useState<DelimiterOption>(',');
  const [flattenNested, setFlattenNested] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) {
      return { csv: '', headers: [] as string[], rowCount: 0, error: '' };
    }
    try {
      const parsed: unknown = JSON.parse(trimmed);
      let records: unknown[];
      if (Array.isArray(parsed)) {
        records = parsed;
      } else if (typeof parsed === 'object' && parsed !== null) {
        records = [parsed];
      } else {
        return {
          csv: '',
          headers: [] as string[],
          rowCount: 0,
          error: 'JSON root must be an array of objects (e.g. [{"name":"Asha","age":30}]) or an object.',
        };
      }

      if (records.length === 0) {
        return { csv: '', headers: [] as string[], rowCount: 0, error: '' };
      }

      const normalizedRows: Array<Record<string, string>> = records.map((rec) => {
        if (typeof rec === 'object' && rec !== null && !Array.isArray(rec)) {
          if (flattenNested) {
            return flattenObject(rec as Record<string, unknown>);
          }
          const flat: Record<string, string> = {};
          for (const [k, v] of Object.entries(rec as Record<string, unknown>)) {
            if (v === null || v === undefined) flat[k] = '';
            else if (typeof v === 'object') flat[k] = JSON.stringify(v);
            else flat[k] = String(v);
          }
          return flat;
        }
        return { value: rec === null || rec === undefined ? '' : String(rec) };
      });

      const headerSet = new Set<string>();
      for (const row of normalizedRows) {
        for (const key of Object.keys(row)) {
          headerSet.add(key);
        }
      }
      const headers = Array.from(headerSet);

      const csvLines = [
        headers.map((h) => escapeCsvCell(h, delimiter)).join(delimiter),
        ...normalizedRows.map((row) =>
          headers.map((h) => escapeCsvCell(row[h] ?? '', delimiter)).join(delimiter),
        ),
      ];

      return {
        csv: csvLines.join('\n'),
        headers,
        rowCount: normalizedRows.length,
        error: '',
      };
    } catch (err) {
      return {
        csv: '',
        headers: [] as string[],
        rowCount: 0,
        error: err instanceof Error ? `Invalid JSON: ${err.message}` : 'Invalid JSON syntax.',
      };
    }
  }, [input, delimiter, flattenNested]);

  useEffect(() => {
    setCopied(false);
  }, [result.csv]);

  const handleCopy = async () => {
    if (!result.csv) return;
    const ok = await copyTextToClipboard(result.csv);
    setCopied(ok);
  };

  const handleDownload = () => {
    if (!result.csv) return;
    downloadTextFile('converted-data.csv', result.csv, 'text/csv;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">JSON to CSV Converter</h2>
              <p className="text-xs text-slate-500">Flattens nested JSON with dot notation • Custom delimiter (, / ; / Tab)</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setInput('')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!result.csv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100 disabled:opacity-45"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy CSV'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!result.csv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550] disabled:opacity-45"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .csv
            </button>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">Delimiter:</span>
            {(
              [
                { value: ',', label: 'Comma (,)' },
                { value: ';', label: 'Semicolon (;)' },
                { value: '\t', label: 'Tab (TSV)' },
              ] as Array<{ value: DelimiterOption; label: string }>
            ).map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setDelimiter(opt.value)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                  delimiter === opt.value
                    ? 'bg-[#0A1633] text-[#E5C158]'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0A1633]">
            <input
              type="checkbox"
              checked={flattenNested}
              onChange={(e) => setFlattenNested(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0A1633]"
            />
            Flatten nested objects (dot notation)
          </label>
        </div>

        {result.error && (
          <div
            data-testid="j2c-error"
            className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {result.error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="j2c-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Input JSON Array
            </label>
            <textarea
              id="j2c-input"
              rows={10}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='[{"name":"Asha","age":30}]'
              className="w-full rounded-xl border border-slate-300 p-3.5 font-mono text-xs leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-700">
              CSV Output ({result.rowCount} rows × {result.headers.length} columns)
            </p>
            <pre
              data-testid="j2c-output"
              className="min-h-[236px] overflow-x-auto whitespace-pre rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5 font-mono text-xs leading-relaxed text-[#0A1633]"
            >
              {result.csv || 'Valid CSV output will appear here...'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
