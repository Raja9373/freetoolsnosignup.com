import React, { useMemo, useState } from 'react';
import { Check, Code2, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './text47Export';

const SAMPLE_HTML = `<article>
  <h1>Welcome to Text Studio</h1>
  <p>This tool strips <strong>HTML tags</strong> and keeps <em>readable plain text</em>.</p>
  <p>Line breaks from &lt;br&gt;<br/>and paragraphs stay clean &amp; easy to copy.</p>
  <ul>
    <li>Removes scripts and styles safely</li>
    <li>Decodes HTML entities automatically</li>
  </ul>
</article>`;

const BLOCK_TAGS = new Set([
  'P',
  'DIV',
  'BR',
  'LI',
  'TR',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'SECTION',
  'ARTICLE',
  'BLOCKQUOTE',
  'PRE',
  'HR',
]);

function extractNodeText(node: Node, keepBreaks: boolean, out: string[]): void {
  if (node.nodeType === 3) {
    // TEXT_NODE
    out.push(node.nodeValue || '');
    return;
  }
  if (node.nodeType !== 1) return;
  const el = node as Element;
  const tag = el.tagName.toUpperCase();
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') {
    return;
  }
  if (tag === 'BR') {
    out.push(keepBreaks ? '\n' : ' ');
    return;
  }
  const isBlock = BLOCK_TAGS.has(tag);
  if (isBlock && keepBreaks && out.length > 0) {
    out.push('\n');
  }
  for (let i = 0; i < el.childNodes.length; i += 1) {
    extractNodeText(el.childNodes[i], keepBreaks, out);
  }
  if (isBlock) {
    out.push(keepBreaks ? '\n' : ' ');
  }
}

function stripHtmlWithFallback(html: string, keepBreaks: boolean): string {
  if (!html.trim()) return '';

  if (typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const chunks: string[] = [];
    extractNodeText(doc.body, keepBreaks, chunks);
    const raw = chunks.join('');
    if (keepBreaks) {
      return raw
        .split('\n')
        .map((line) => line.replace(/[ \t]+/g, ' ').trim())
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    }
    return raw.replace(/\s+/g, ' ').trim();
  }

  // SSR-safe fallback when DOMParser is unavailable in Node
  let text = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '');

  if (keepBreaks) {
    text = text
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|tr|h[1-6]|section|article|blockquote|pre)>/gi, '\n')
      .replace(/<(p|div|li|tr|h[1-6]|section|article|blockquote|pre)[^>]*>/gi, '\n');
  } else {
    text = text.replace(/<[^>]+>/g, ' ');
  }

  text = text
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");

  if (keepBreaks) {
    return text
      .split('\n')
      .map((line) => line.replace(/[ \t]+/g, ' ').trim())
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }
  return text.replace(/\s+/g, ' ').trim();
}

export const RemoveHtmlTagsTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_HTML);
  const [keepBreaks, setKeepBreaks] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const tagCount = (input.match(/<[^>]+>/g) || []).length;
    const output = stripHtmlWithFallback(input, keepBreaks);
    return {
      output,
      tagCount,
      inputChars: input.length,
      outputChars: output.length,
    };
  }, [input, keepBreaks]);

  const handleCopy = async () => {
    if (!calc.output) return;
    if (await copyTextToClipboard(calc.output)) setCopied(true);
  };

  const handleDownload = () => {
    if (!calc.output) return;
    downloadTextFile('plain-text-stripped.txt', calc.output);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Code2 className="w-5 h-5 text-indigo-600" />
            Remove HTML Tags (HTML to Plain Text)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Safely strip HTML tags, scripts, and styles using the browser DOMParser and decode HTML entities into clean plain text.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={keepBreaks}
            onChange={(e) => {
              setKeepBreaks(e.target.checked);
              setCopied(false);
            }}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Keep line breaks for &lt;p&gt;, &lt;br&gt;, headings, and list items
        </label>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label htmlFor="rht-in" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              HTML Input ({calc.tagCount} tags detected &middot; {calc.inputChars} chars)
            </label>
            <textarea
              id="rht-in"
              rows={9}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 font-mono focus:border-indigo-500 focus:outline-none"
              placeholder="Paste HTML markup here..."
            />
          </div>
          <div>
            <label htmlFor="rht-out" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Plain Text Output ({calc.outputChars} chars)
            </label>
            <textarea
              id="rht-out"
              rows={9}
              readOnly
              value={calc.output}
              data-testid="rht-output"
              className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 text-sm text-slate-900 font-mono focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Plain Text' : 'Copy Plain Text'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>
      </div>
    </div>
  );
};
