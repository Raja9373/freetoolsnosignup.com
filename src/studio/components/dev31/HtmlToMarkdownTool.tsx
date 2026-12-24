import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './dev31Export';

const DEFAULT_HTML = `<h1>Welcome to HTML to Markdown</h1>
<p>This converter uses real <b>DOMParser</b> nodes rather than fragile regexes. Visit <a href="https://www.freetoolsnosignup.com/">FreeToolsNoSignup</a> to learn more.</p>
<h2>Key Features</h2>
<ul>
  <li>Preserves <b>bold</b> and <i>italic</i> inline styles</li>
  <li>Supports inline <code>const x = 42;</code> snippets</li>
  <li>Handles nested lists and links cleanly</li>
</ul>
<pre><code>function greet(name) {
  return "Hello, " + name;
}</code></pre>`;

function nodeToMarkdown(node: Node, listDepth = 0): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return (node.nodeValue ?? '').replace(/\s+/g, ' ');
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return '';
  }

  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();

  if (tag === 'script' || tag === 'style' || tag === 'noscript') {
    return '';
  }

  const renderChildren = (nextDepth = listDepth) =>
    Array.from(el.childNodes)
      .map((child) => nodeToMarkdown(child, nextDepth))
      .join('');

  switch (tag) {
    case 'h1':
      return `\n\n# ${renderChildren().trim()}\n\n`;
    case 'h2':
      return `\n\n## ${renderChildren().trim()}\n\n`;
    case 'h3':
      return `\n\n### ${renderChildren().trim()}\n\n`;
    case 'h4':
      return `\n\n#### ${renderChildren().trim()}\n\n`;
    case 'h5':
      return `\n\n##### ${renderChildren().trim()}\n\n`;
    case 'h6':
      return `\n\n###### ${renderChildren().trim()}\n\n`;
    case 'p': {
      const content = renderChildren().trim();
      return content ? `\n\n${content}\n\n` : '';
    }
    case 'br':
      return '  \n';
    case 'hr':
      return '\n\n---\n\n';
    case 'strong':
    case 'b': {
      const content = renderChildren().trim();
      return content ? `**${content}**` : '';
    }
    case 'em':
    case 'i': {
      const content = renderChildren().trim();
      return content ? `*${content}*` : '';
    }
    case 'del':
    case 's': {
      const content = renderChildren().trim();
      return content ? `~~${content}~~` : '';
    }
    case 'code': {
      if (el.parentElement && el.parentElement.tagName.toLowerCase() === 'pre') {
        return el.textContent ?? '';
      }
      const code = (el.textContent ?? '').replace(/`/g, '\\`');
      return `\`${code}\``;
    }
    case 'pre': {
      const raw = (el.textContent ?? '').replace(/^\n+|\n+$/g, '');
      return `\n\n\`\`\`\n${raw}\n\`\`\`\n\n`;
    }
    case 'a': {
      const href = el.getAttribute('href') ?? '';
      const label = renderChildren().trim() || href;
      return href ? `[${label}](${href})` : label;
    }
    case 'img': {
      const src = el.getAttribute('src') ?? '';
      const alt = el.getAttribute('alt') ?? '';
      return src ? `![${alt}](${src})` : '';
    }
    case 'blockquote': {
      const inner = renderChildren().trim();
      const quoted = inner
        .split('\n')
        .map((line) => `> ${line}`)
        .join('\n');
      return `\n\n${quoted}\n\n`;
    }
    case 'ul': {
      const items = Array.from(el.children)
        .filter((c) => c.tagName.toLowerCase() === 'li')
        .map((li) => {
          const indent = '  '.repeat(listDepth);
          const content = Array.from(li.childNodes)
            .map((ch) => nodeToMarkdown(ch, listDepth + 1))
            .join('')
            .trim();
          return `${indent}- ${content}`;
        })
        .join('\n');
      return listDepth === 0 ? `\n\n${items}\n\n` : `\n${items}`;
    }
    case 'ol': {
      const items = Array.from(el.children)
        .filter((c) => c.tagName.toLowerCase() === 'li')
        .map((li, idx) => {
          const indent = '  '.repeat(listDepth);
          const content = Array.from(li.childNodes)
            .map((ch) => nodeToMarkdown(ch, listDepth + 1))
            .join('')
            .trim();
          return `${indent}${idx + 1}. ${content}`;
        })
        .join('\n');
      return listDepth === 0 ? `\n\n${items}\n\n` : `\n${items}`;
    }
    default:
      return renderChildren();
  }
}

function convertHtmlToMarkdown(html: string): string {
  if (!html.trim()) return '';
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const raw = Array.from(doc.body.childNodes)
    .map((n) => nodeToMarkdown(n, 0))
    .join('');
  return raw
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export const HtmlToMarkdownTool: React.FC = () => {
  const [htmlInput, setHtmlInput] = useState<string>(DEFAULT_HTML);
  const [copied, setCopied] = useState<boolean>(false);

  const markdown = useMemo(() => convertHtmlToMarkdown(htmlInput), [htmlInput]);

  useEffect(() => {
    setCopied(false);
  }, [markdown]);

  const handleCopy = async () => {
    if (!markdown) return;
    const ok = await copyTextToClipboard(markdown);
    setCopied(ok);
  };

  const handleDownload = () => {
    if (!markdown) return;
    downloadTextFile('converted.md', markdown, 'text/markdown;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <FileCode className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">HTML to Markdown Converter</h2>
              <p className="text-xs text-slate-500">Real DOMParser tree conversion for headings, links, bold/italic, lists &amp; code</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setHtmlInput('')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!markdown}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100 disabled:opacity-45"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Markdown'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!markdown}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550] disabled:opacity-45"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .md
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="h2m-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Input HTML Markup
            </label>
            <textarea
              id="h2m-input"
              rows={12}
              value={htmlInput}
              onChange={(e) => setHtmlInput(e.target.value)}
              placeholder="<h1>Title</h1><p>Hello <b>world</b></p>"
              className="w-full rounded-xl border border-slate-300 p-3.5 font-mono text-xs leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-700">
              Live Markdown Output ({markdown.length} chars)
            </p>
            <pre
              data-testid="h2m-output"
              className="min-h-[280px] overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5 font-mono text-xs leading-relaxed text-[#0A1633]"
            >
              {markdown || 'Markdown output will appear here...'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
