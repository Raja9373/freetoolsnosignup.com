import React, { useEffect, useMemo, useState } from 'react';
import { Braces, Check, Copy, Download, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './dev31Export';

const DEFAULT_CSV = `name,age,city
Asha,30,"New Delhi, India"
Rohan,27,"Pune, India"`;

function parseCsvMatrix(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < csv.length; i++) {
    const ch = csv[i];
    if (inQuotes) {
      if (ch === '"') {
        if (csv[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (csv[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => !(r.length === 1 && r[0].trim() === ''));
}

export const CsvToJsonTool: React.FC = () => {
  const [csvInput, setCsvInput] = useState<string>(DEFAULT_CSV);
  const [hasHeader, setHasHeader] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    const trimmed = csvInput.trim();
    if (!trimmed) {
      return { json: '', rowCount: 0, colCount: 0 };
    }
    const matrix = parseCsvMatrix(trimmed);
    if (matrix.length === 0) {
      return { json: '[]', rowCount: 0, colCount: 0 };
    }

    if (!hasHeader) {
      const colCount = Math.max(...matrix.map((r) => r.length));
      return {
        json: JSON.stringify(matrix, null, 2),
        rowCount: matrix.length,
        colCount,
      };
    }

    const headers = matrix[0].map((h, idx) => h.trim() || `column_${idx + 1}`);
    const dataRows = matrix.slice(1).map((cells) => {
      const obj: Record<string, string> = {};
      headers.forEach((header, idx) => {
        obj[header] = cells[idx] ?? '';
      });
      return obj;
    });

    return {
      json: JSON.stringify(dataRows, null, 2),
      rowCount: dataRows.length,
      colCount: headers.length,
    };
  }, [csvInput, hasHeader]);

  useEffect(() => {
    setCopied(false);
  }, [result.json]);

  const handleCopy = async () => {
    if (!result.json) return;
    const ok = await copyTextToClipboard(result.json);
    setCopied(ok);
  };

  const handleDownload = () => {
    if (!result.json) return;
    downloadTextFile('converted-data.json', result.json, 'application/json;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Braces className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">CSV to JSON Converter</h2>
              <p className="text-xs text-slate-500">RFC-4180 parser with quoted commas &amp; escaped quotes support</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCsvInput('')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!result.json}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100 disabled:opacity-45"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy JSON'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!result.json}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550] disabled:opacity-45"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .json
            </button>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0A1633]">
            <input
              type="checkbox"
              checked={hasHeader}
              onChange={(e) => setHasHeader(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0A1633]"
            />
            First row contains column headers
          </label>
          <div className="flex gap-3 text-xs font-bold text-[#0A1633]">
            <span data-testid="c2j-rows" className="rounded-lg bg-[#0A1633] px-2.5 py-1 text-[#E5C158]">
              {result.rowCount} rows
            </span>
            <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1">
              {result.colCount} columns
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="c2j-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Input CSV
            </label>
            <textarea
              id="c2j-input"
              rows={10}
              value={csvInput}
              onChange={(e) => setCsvInput(e.target.value)}
              placeholder={"name,age\nAsha,30"}
              className="w-full rounded-xl border border-slate-300 p-3.5 font-mono text-xs leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-700">Pretty JSON Output</p>
            <pre
              data-testid="c2j-output"
              className="min-h-[236px] overflow-x-auto whitespace-pre rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5 font-mono text-xs leading-relaxed text-[#0A1633]"
            >
              {result.json || 'JSON output will appear here...'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
