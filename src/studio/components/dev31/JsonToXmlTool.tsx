import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Code2, Copy, Download, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './dev31Export';

const DEFAULT_JSON = `{
  "user": {
    "@id": "101",
    "name": "Asha & Sons",
    "role": "Developer <Lead>",
    "skills": ["TypeScript", "React", "SQL"]
  }
}`;

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function sanitizeXmlTag(tag: string): string {
  const cleaned = tag.replace(/[^a-zA-Z0-9_.-]/g, '_');
  if (!cleaned || /^[^a-zA-Z_]/.test(cleaned)) {
    return `item_${cleaned}`;
  }
  return cleaned;
}

function jsonToXmlNode(
  tagName: string,
  value: unknown,
  indentLevel: number,
  pretty: boolean,
): string {
  const tag = sanitizeXmlTag(tagName);
  const pad = pretty ? '  '.repeat(indentLevel) : '';
  const nl = pretty ? '\n' : '';

  if (value === null || value === undefined) {
    return `${pad}<${tag} />`;
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => jsonToXmlNode(tag, item, indentLevel, pretty))
      .join(nl);
  }

  if (typeof value !== 'object') {
    return `${pad}<${tag}>${escapeXml(String(value))}</${tag}>`;
  }

  const record = value as Record<string, unknown>;
  const attrs: string[] = [];
  const children: string[] = [];
  let textVal = '';

  for (const [k, v] of Object.entries(record)) {
    if (k.startsWith('@')) {
      const attrName = sanitizeXmlTag(k.slice(1));
      attrs.push(`${attrName}="${escapeXml(String(v ?? ''))}"`);
    } else if (k === '#text') {
      textVal = escapeXml(String(v ?? ''));
    } else {
      children.push(jsonToXmlNode(k, v, indentLevel + 1, pretty));
    }
  }

  const attrStr = attrs.length > 0 ? ` ${attrs.join(' ')}` : '';

  if (children.length === 0 && !textVal) {
    return `${pad}<${tag}${attrStr} />`;
  }

  if (children.length === 0) {
    return `${pad}<${tag}${attrStr}>${textVal}</${tag}>`;
  }

  const body = textVal ? `${pad}  ${textVal}${nl}${children.join(nl)}` : children.join(nl);
  return `${pad}<${tag}${attrStr}>${nl}${body}${nl}${pad}</${tag}>`;
}

export const JsonToXmlTool: React.FC = () => {
  const [jsonInput, setJsonInput] = useState<string>(DEFAULT_JSON);
  const [rootTag, setRootTag] = useState<string>('root');
  const [includeDecl, setIncludeDecl] = useState<boolean>(true);
  const [pretty, setPretty] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    const trimmed = jsonInput.trim();
    if (!trimmed) return { xml: '', error: '' };
    try {
      const parsed: unknown = JSON.parse(trimmed);
      const safeRoot = sanitizeXmlTag(rootTag.trim() || 'root');
      let body: string;
      if (Array.isArray(parsed)) {
        const items = parsed
          .map((item) => jsonToXmlNode('item', item, 1, pretty))
          .join(pretty ? '\n' : '');
        const nl = pretty ? '\n' : '';
        body = `<${safeRoot}>${nl}${items}${nl}</${safeRoot}>`;
      } else {
        body = jsonToXmlNode(safeRoot, parsed, 0, pretty);
      }
      const header = includeDecl ? '<?xml version="1.0" encoding="UTF-8"?>\n' : '';
      return { xml: `${header}${body}`, error: '' };
    } catch (err) {
      return {
        xml: '',
        error: err instanceof Error ? `Invalid JSON: ${err.message}` : 'Invalid JSON syntax.',
      };
    }
  }, [jsonInput, rootTag, includeDecl, pretty]);

  useEffect(() => {
    setCopied(false);
  }, [result.xml]);

  const handleCopy = async () => {
    if (!result.xml) return;
    const ok = await copyTextToClipboard(result.xml);
    setCopied(ok);
  };

  const handleDownload = () => {
    if (!result.xml) return;
    downloadTextFile('converted-data.xml', result.xml, 'application/xml;charset=utf-8');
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
              <h2 className="text-lg font-bold text-[#0A1633]">JSON to XML Converter</h2>
              <p className="text-xs text-slate-500">Custom root tag • Escapes &amp; &lt; &gt; entities • Pretty-printed XML</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setJsonInput('')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!result.xml}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100 disabled:opacity-45"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy XML'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!result.xml}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550] disabled:opacity-45"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .xml
            </button>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-5 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center gap-2">
            <label htmlFor="j2x-root" className="text-xs font-semibold text-slate-700">
              Root Tag:
            </label>
            <input
              id="j2x-root"
              type="text"
              value={rootTag}
              onChange={(e) => setRootTag(e.target.value)}
              className="w-32 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs font-bold text-[#0A1633]"
            />
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0A1633]">
            <input
              type="checkbox"
              checked={includeDecl}
              onChange={(e) => setIncludeDecl(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0A1633]"
            />
            Include XML declaration
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0A1633]">
            <input
              type="checkbox"
              checked={pretty}
              onChange={(e) => setPretty(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0A1633]"
            />
            Pretty indent (2 spaces)
          </label>
        </div>

        {result.error && (
          <div
            data-testid="j2x-error"
            className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {result.error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="j2x-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Input JSON
            </label>
            <textarea
              id="j2x-input"
              rows={11}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder='{"name":"Asha"}'
              className="w-full rounded-xl border border-slate-300 p-3.5 font-mono text-xs leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-700">XML Output</p>
            <pre
              data-testid="j2x-output"
              className="min-h-[258px] overflow-x-auto whitespace-pre rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5 font-mono text-xs leading-relaxed text-[#0A1633]"
            >
              {result.xml || 'Generated XML will appear here...'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
