import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Code2, Copy, Download, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './dev31Export';

const DEFAULT_XML = `<catalog version="1.0">
  <book id="bk101">
    <title>Clean Code</title>
    <author lang="en">Robert Martin</author>
    <price currency="INR">499</price>
  </book>
  <book id="bk102">
    <title>Pragmatic Programmer</title>
    <author lang="en">David Thomas</author>
    <price currency="INR">599</price>
  </book>
</catalog>`;

function xmlElementToJson(el: Element): unknown {
  const obj: Record<string, unknown> = {};
  let hasKeys = false;

  if (el.attributes.length > 0) {
    for (let i = 0; i < el.attributes.length; i++) {
      const attr = el.attributes[i];
      obj[`@${attr.name}`] = attr.value;
      hasKeys = true;
    }
  }

  const childElements: Element[] = [];
  let textContent = '';

  for (let i = 0; i < el.childNodes.length; i++) {
    const child = el.childNodes[i];
    if (child.nodeType === Node.ELEMENT_NODE) {
      childElements.push(child as Element);
    } else if (child.nodeType === Node.TEXT_NODE || child.nodeType === Node.CDATA_SECTION_NODE) {
      textContent += child.nodeValue ?? '';
    }
  }

  const trimmedText = textContent.trim();

  for (const childEl of childElements) {
    const key = childEl.nodeName;
    const val = xmlElementToJson(childEl);
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const existing = obj[key];
      if (Array.isArray(existing)) {
        existing.push(val);
      } else {
        obj[key] = [existing, val];
      }
    } else {
      obj[key] = val;
    }
    hasKeys = true;
  }

  if (trimmedText) {
    if (hasKeys) {
      obj['#text'] = trimmedText;
    } else {
      return trimmedText;
    }
  }

  return hasKeys ? obj : '';
}

export const XmlToJsonTool: React.FC = () => {
  const [xmlInput, setXmlInput] = useState<string>(DEFAULT_XML);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    const trimmed = xmlInput.trim();
    if (!trimmed) return { json: '', error: '' };
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(trimmed, 'application/xml');
      const parseErr = doc.querySelector('parsererror');
      if (parseErr) {
        return {
          json: '',
          error: `Invalid XML: ${parseErr.textContent?.trim() || 'Malformed XML document.'}`,
        };
      }
      const root = doc.documentElement;
      if (!root) {
        return { json: '', error: 'No root XML element found.' };
      }
      const outputObj = { [root.nodeName]: xmlElementToJson(root) };
      return {
        json: JSON.stringify(outputObj, null, 2),
        error: '',
      };
    } catch (err) {
      return {
        json: '',
        error: err instanceof Error ? err.message : 'Failed to parse XML.',
      };
    }
  }, [xmlInput]);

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
    downloadTextFile('xml-converted.json', result.json, 'application/json;charset=utf-8');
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
              <h2 className="text-lg font-bold text-[#0A1633]">XML to JSON Converter</h2>
              <p className="text-xs text-slate-500">Real DOMParser recursive conversion • Attributes as @attr, text as #text</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setXmlInput('')}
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

        {result.error && (
          <div
            data-testid="x2j-error"
            className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {result.error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="x2j-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Input XML
            </label>
            <textarea
              id="x2j-input"
              rows={11}
              value={xmlInput}
              onChange={(e) => setXmlInput(e.target.value)}
              placeholder="<root><item id='1'>Hello</item></root>"
              className="w-full rounded-xl border border-slate-300 p-3.5 font-mono text-xs leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-700">Pretty JSON Output</p>
            <pre
              data-testid="x2j-output"
              className="min-h-[258px] overflow-x-auto whitespace-pre rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5 font-mono text-xs leading-relaxed text-[#0A1633]"
            >
              {result.json || 'Parsed JSON will appear here...'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
