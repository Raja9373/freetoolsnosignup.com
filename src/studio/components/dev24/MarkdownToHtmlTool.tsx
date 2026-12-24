import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTextFile } from './dev24Export';

const SAMPLE_MARKDOWN = `# Hello

Write **bold**, *italic*, and \`inline code\` with a [safe link](https://www.freetoolsnosignup.com/).

- Headings and lists
- Tables and fenced code blocks

| Feature | Output |
| --- | --- |
| Live Preview | Real HTML |
| Export | .html & .md |

\`\`\`js
const greeting = "Hello";
console.log(greeting);
\`\`\``;

type InlineNode =
  | { type: 'text'; value: string }
  | { type: 'strong'; children: InlineNode[] }
  | { type: 'em'; children: InlineNode[] }
  | { type: 'code'; value: string }
  | { type: 'link'; href: string; children: InlineNode[] };

type BlockNode =
  | { type: 'heading'; level: 1 | 2 | 3 | 4 | 5 | 6; children: InlineNode[] }
  | { type: 'paragraph'; children: InlineNode[] }
  | { type: 'ul'; items: InlineNode[][] }
  | { type: 'ol'; items: InlineNode[][] }
  | { type: 'blockquote'; children: InlineNode[] }
  | { type: 'codeblock'; lang: string; code: string }
  | { type: 'table'; headers: InlineNode[][]; rows: InlineNode[][][] }
  | { type: 'hr' };

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHref(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (/^(https?:|mailto:|\/|#)/i.test(trimmed)) {
    return trimmed;
  }
  return '#';
}

function parseInline(text: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  const pattern =
    /(`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|_[^_\n]+_)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push({ type: 'code', value: token.slice(1, -1) });
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        nodes.push({
          type: 'link',
          href: sanitizeHref(linkMatch[2]),
          children: parseInline(linkMatch[1]),
        });
      } else {
        nodes.push({ type: 'text', value: token });
      }
    } else if (
      (token.startsWith('**') && token.endsWith('**')) ||
      (token.startsWith('__') && token.endsWith('__'))
    ) {
      nodes.push({ type: 'strong', children: parseInline(token.slice(2, -2)) });
    } else if (
      (token.startsWith('*') && token.endsWith('*')) ||
      (token.startsWith('_') && token.endsWith('_'))
    ) {
      nodes.push({ type: 'em', children: parseInline(token.slice(1, -1)) });
    } else {
      nodes.push({ type: 'text', value: token });
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push({ type: 'text', value: text.slice(lastIndex) });
  }
  return nodes;
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  return /^\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/.test(line.trim());
}

function parseMarkdown(md: string): BlockNode[] {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const blocks: BlockNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    const fenceMatch = trimmed.match(/^```([A-Za-z0-9_-]*)/);
    if (fenceMatch) {
      const lang = fenceMatch[1] || '';
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push({ type: 'codeblock', lang, code: codeLines.join('\n') });
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    // Heading
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3 | 4 | 5 | 6;
      blocks.push({ type: 'heading', level, children: parseInline(headingMatch[2].trim()) });
      i += 1;
      continue;
    }

    // Table
    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(trimmed).map((cell) => parseInline(cell));
      i += 2;
      const rows: InlineNode[][][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        rows.push(splitTableRow(lines[i]).map((cell) => parseInline(cell)));
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({ type: 'blockquote', children: parseInline(quoteLines.join(' ')) });
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: InlineNode[][] = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(parseInline(lines[i].trim().replace(/^[-*+]\s+/, '')));
        i += 1;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: InlineNode[][] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(parseInline(lines[i].trim().replace(/^\d+\.\s+/, '')));
        i += 1;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^#{1,6}\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('>') &&
      !/^[-*+]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      if (lines[i].trim().includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
        break;
      }
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', children: parseInline(paraLines.join(' ')) });
    }
  }

  return blocks;
}

function inlineToHtml(nodes: InlineNode[]): string {
  return nodes
    .map((node) => {
      switch (node.type) {
        case 'text':
          return escapeHtml(node.value);
        case 'strong':
          return `<strong>${inlineToHtml(node.children)}</strong>`;
        case 'em':
          return `<em>${inlineToHtml(node.children)}</em>`;
        case 'code':
          return `<code>${escapeHtml(node.value)}</code>`;
        case 'link':
          return `<a href="${escapeHtml(node.href)}" target="_blank" rel="noopener noreferrer">${inlineToHtml(node.children)}</a>`;
      }
    })
    .join('');
}

function blocksToHtml(blocks: BlockNode[]): string {
  return blocks
    .map((block) => {
      switch (block.type) {
        case 'heading':
          return `<h${block.level}>${inlineToHtml(block.children)}</h${block.level}>`;
        case 'paragraph':
          return `<p>${inlineToHtml(block.children)}</p>`;
        case 'ul':
          return `<ul>\n${block.items.map((item) => `  <li>${inlineToHtml(item)}</li>`).join('\n')}\n</ul>`;
        case 'ol':
          return `<ol>\n${block.items.map((item) => `  <li>${inlineToHtml(item)}</li>`).join('\n')}\n</ol>`;
        case 'blockquote':
          return `<blockquote>${inlineToHtml(block.children)}</blockquote>`;
        case 'codeblock': {
          const cls = block.lang ? ` class="language-${escapeHtml(block.lang)}"` : '';
          return `<pre><code${cls}>${escapeHtml(block.code)}</code></pre>`;
        }
        case 'table': {
          const headHtml = block.headers.map((h) => `      <th>${inlineToHtml(h)}</th>`).join('\n');
          const bodyHtml = block.rows
            .map(
              (row) =>
                `    <tr>\n${row.map((cell) => `      <td>${inlineToHtml(cell)}</td>`).join('\n')}\n    </tr>`,
            )
            .join('\n');
          return `<table>\n  <thead>\n    <tr>\n${headHtml}\n    </tr>\n  </thead>\n  <tbody>\n${bodyHtml}\n  </tbody>\n</table>`;
        }
        case 'hr':
          return '<hr />';
      }
    })
    .join('\n\n');
}

function renderInlineReact(nodes: InlineNode[], keyPrefix: string): React.ReactNode {
  return nodes.map((node, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (node.type) {
      case 'text':
        return <React.Fragment key={key}>{node.value}</React.Fragment>;
      case 'strong':
        return (
          <strong key={key} className="font-bold text-[#0A1633]">
            {renderInlineReact(node.children, key)}
          </strong>
        );
      case 'em':
        return (
          <em key={key} className="italic">
            {renderInlineReact(node.children, key)}
          </em>
        );
      case 'code':
        return (
          <code
            key={key}
            className="px-1.5 py-0.5 rounded bg-[#0A1633]/8 font-mono text-xs text-[#7C3AED]"
          >
            {node.value}
          </code>
        );
      case 'link':
        return (
          <a
            key={key}
            href={node.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#7C3AED] underline hover:text-[#5B21B6]"
          >
            {renderInlineReact(node.children, key)}
          </a>
        );
    }
  });
}

function renderBlockReact(block: BlockNode, idx: number): React.ReactNode {
  const key = `b-${idx}`;
  switch (block.type) {
    case 'heading': {
      const content = renderInlineReact(block.children, key);
      if (block.level === 1)
        return (
          <h1 key={key} className="text-2xl font-extrabold text-[#0A1633] pb-1 border-b border-[#0A1633]/12">
            {content}
          </h1>
        );
      if (block.level === 2)
        return (
          <h2 key={key} className="text-xl font-bold text-[#0A1633]">
            {content}
          </h2>
        );
      if (block.level === 3)
        return (
          <h3 key={key} className="text-lg font-bold text-[#0A1633]">
            {content}
          </h3>
        );
      if (block.level === 4)
        return (
          <h4 key={key} className="text-base font-bold text-[#0A1633]">
            {content}
          </h4>
        );
      if (block.level === 5)
        return (
          <h5 key={key} className="text-sm font-bold text-[#0A1633]">
            {content}
          </h5>
        );
      return (
        <h6 key={key} className="text-xs font-bold uppercase tracking-wide text-[#0A1633]/75">
          {content}
        </h6>
      );
    }
    case 'paragraph':
      return (
        <p key={key} className="text-sm text-[#0A1633]/85 leading-relaxed">
          {renderInlineReact(block.children, key)}
        </p>
      );
    case 'ul':
      return (
        <ul key={key} className="list-disc pl-5 space-y-1 text-sm text-[#0A1633]/85">
          {block.items.map((item, j) => (
            <li key={`${key}-li-${j}`}>{renderInlineReact(item, `${key}-li-${j}`)}</li>
          ))}
        </ul>
      );
    case 'ol':
      return (
        <ol key={key} className="list-decimal pl-5 space-y-1 text-sm text-[#0A1633]/85">
          {block.items.map((item, j) => (
            <li key={`${key}-li-${j}`}>{renderInlineReact(item, `${key}-li-${j}`)}</li>
          ))}
        </ol>
      );
    case 'blockquote':
      return (
        <blockquote
          key={key}
          className="border-l-4 border-[#7C3AED] pl-3 py-1 bg-[#7C3AED]/5 rounded-r-lg text-sm italic text-[#0A1633]/80"
        >
          {renderInlineReact(block.children, key)}
        </blockquote>
      );
    case 'codeblock':
      return (
        <pre
          key={key}
          className="p-3.5 rounded-xl bg-[#0A1633] text-[#FAF8F3] font-mono text-xs overflow-x-auto"
        >
          <code>{block.code}</code>
        </pre>
      );
    case 'table':
      return (
        <div key={key} className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#0A1633]/6 border-b border-[#0A1633]/15">
                {block.headers.map((h, j) => (
                  <th key={`${key}-th-${j}`} className="px-3 py-2 font-bold text-[#0A1633]">
                    {renderInlineReact(h, `${key}-th-${j}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rIdx) => (
                <tr key={`${key}-tr-${rIdx}`} className="border-b border-[#0A1633]/10">
                  {row.map((cell, cIdx) => (
                    <td key={`${key}-td-${rIdx}-${cIdx}`} className="px-3 py-2 text-[#0A1633]/85">
                      {renderInlineReact(cell, `${key}-td-${rIdx}-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'hr':
      return <hr key={key} className="border-[#0A1633]/15" />;
  }
}

export const MarkdownToHtmlTool: React.FC = () => {
  const [markdown, setMarkdown] = useState(SAMPLE_MARKDOWN);
  const [view, setView] = useState<'preview' | 'html'>('preview');
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => {
    const blocks = parseMarkdown(markdown);
    const html = blocksToHtml(blocks);
    const words = markdown.trim() ? markdown.trim().split(/\s+/).length : 0;
    return { blocks, html, words };
  }, [markdown]);

  useEffect(() => {
    setCopied(false);
  }, [markdown]);

  const handleCopyHtml = async () => {
    if (!parsed.html) return;
    try {
      await navigator.clipboard.writeText(parsed.html);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadHtml = () => {
    if (!parsed.html) return;
    const standaloneDoc = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Markdown Export</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 780px; margin: 2rem auto; padding: 0 1rem; color: #0A1633; line-height: 1.65; }
    pre { background: #0A1633; color: #FAF8F3; padding: 1rem; border-radius: 8px; overflow-x: auto; }
    code { font-family: ui-monospace, monospace; }
    table { border-collapse: collapse; width: 100%; margin: 1rem 0; }
    th, td { border: 1px solid #d1d5db; padding: 0.5rem 0.75rem; text-align: left; }
    th { background: #f8fafc; }
  </style>
</head>
<body>
${parsed.html}
</body>
</html>`;
    downloadTextFile('document.html', standaloneDoc, 'text/html;charset=utf-8');
  };

  const handleDownloadMd = () => {
    if (!markdown.trim()) return;
    downloadTextFile('document.md', markdown, 'text/markdown;charset=utf-8');
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Blocks Parsed</p>
          <p className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">{parsed.blocks.length}</p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Words</p>
          <p className="mt-1 text-xl font-extrabold text-[#7C3AED] tabular-nums">{parsed.words}</p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Markdown Bytes</p>
          <p className="mt-1 text-xl font-extrabold text-[#0A1633] tabular-nums">
            {new TextEncoder().encode(markdown).length} B
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">HTML Bytes</p>
          <p className="mt-1 text-xl font-extrabold text-[#16A34A] tabular-nums">
            {new TextEncoder().encode(parsed.html).length} B
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
        <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-[#0A1633]/12">
          <button
            type="button"
            onClick={() => setView('preview')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
              view === 'preview' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Live HTML Preview
          </button>
          <button
            type="button"
            onClick={() => setView('html')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
              view === 'html' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Raw HTML Source
          </button>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMarkdown(SAMPLE_MARKDOWN)}
            className="text-xs font-bold text-[#7C3AED] hover:underline cursor-pointer"
          >
            Load Sample
          </button>
          <button
            type="button"
            onClick={() => setMarkdown('')}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">Markdown Input</span>
          <textarea
            rows={12}
            aria-label="Markdown Input"
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder="# Hello"
            spellCheck={false}
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-xs sm:text-sm text-[#0A1633] leading-relaxed"
          />
        </label>

        <div className="space-y-2">
          <span className="block text-sm font-bold text-[#0A1633]">
            {view === 'preview' ? 'Live Rendered Preview' : 'Generated HTML Source'}
          </span>
          {view === 'preview' ? (
            <div
              data-testid="md-preview"
              className="min-h-[280px] p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] space-y-3 overflow-auto"
            >
              {parsed.blocks.length === 0 ? (
                <p className="text-xs text-[#0A1633]/50">Rendered preview appears live here...</p>
              ) : (
                parsed.blocks.map((block, idx) => renderBlockReact(block, idx))
              )}
            </div>
          ) : (
            <textarea
              rows={12}
              readOnly
              aria-label="HTML Source Output"
              data-testid="md-html-output"
              value={parsed.html}
              spellCheck={false}
              className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] font-mono text-xs sm:text-sm text-[#0A1633] leading-relaxed"
            />
          )}
        </div>
      </div>

      {/* Compact live HTML snippet bar always visible even when Preview tab is active */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5 space-y-1.5">
        <p className="text-xs font-bold text-[#0A1633]/70">Live Compiled HTML</p>
        <pre
          data-testid="md-html-code"
          className="text-xs font-mono text-[#0A1633] overflow-x-auto whitespace-pre-wrap max-h-36 overflow-y-auto"
        >
          {parsed.html || '<!-- Enter Markdown above -->'}
        </pre>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopyHtml()}
          disabled={!parsed.html}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'HTML Copied' : 'Copy HTML'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadHtml}
          disabled={!parsed.html}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .html</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadMd}
          disabled={!markdown.trim()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 bg-white hover:bg-[#FAF8F3] disabled:opacity-45 text-[#0A1633] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .md</span>
        </button>
      </div>
    </div>
  );
};
