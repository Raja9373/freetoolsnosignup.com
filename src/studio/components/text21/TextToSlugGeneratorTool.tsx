import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTxtFile } from './textExportHelper';

const SLUG_STOP_WORDS = new Set(['a', 'an', 'the', 'and', 'or', 'of', 'in', 'on', 'at', 'to', 'for', 'with', 'by']);

function slugifyLine(raw: string, separator: '-' | '_', stripStopWords: boolean): string {
  const normalized = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s_-]+/g, ' ')
    .trim();

  let tokens = normalized.split(/[\s_-]+/).filter(Boolean);
  if (stripStopWords && tokens.length > 2) {
    const filtered = tokens.filter((t) => !SLUG_STOP_WORDS.has(t));
    if (filtered.length > 0) tokens = filtered;
  }
  return tokens.join(separator);
}

export const TextToSlugGeneratorTool: React.FC = () => {
  const [input, setInput] = useState('10 Best Free Online Tools (No Sign-Up Required) — 2026 Guide!');
  const [separator, setSeparator] = useState<'-' | '_'>('-');
  const [stripStopWords, setStripStopWords] = useState(false);
  const [copied, setCopied] = useState(false);

  const slugs = useMemo(() => {
    const lines = input.split(/\r?\n/);
    return lines.map((line) => slugifyLine(line, separator, stripStopWords)).filter(Boolean);
  }, [input, separator, stripStopWords]);

  const output = slugs.join('\n');
  const primarySlug = slugs[0] || '';

  useEffect(() => {
    setCopied(false);
  }, [output]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    downloadTxtFile('url-slugs.txt', output);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 text-xs font-semibold text-[#0A1633]">
        <div className="flex items-center gap-2">
          <span>Separator:</span>
          <button
            type="button"
            onClick={() => setSeparator('-')}
            className={`px-3 py-1.5 rounded-lg font-bold border cursor-pointer ${
              separator === '-'
                ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                : 'bg-white text-[#0A1633] border-[#0A1633]/20'
            }`}
          >
            Hyphen (-)
          </button>
          <button
            type="button"
            onClick={() => setSeparator('_')}
            className={`px-3 py-1.5 rounded-lg font-bold border cursor-pointer ${
              separator === '_'
                ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                : 'bg-white text-[#0A1633] border-[#0A1633]/20'
            }`}
          >
            Underscore (_)
          </button>
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={stripStopWords}
            onChange={(e) => setStripStopWords(e.target.checked)}
            className="w-4 h-4 accent-[#7C3AED]"
          />
          <span>Remove SEO Stop Words (a, the, and, of...)</span>
        </label>
      </div>

      <label className="block space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-[#0A1633]">Enter Title(s) — Supports Single or Bulk Lines</span>
          <button
            type="button"
            onClick={() => setInput('')}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
        <textarea
          rows={4}
          aria-label="Slug Input Title"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type any blog post title or product name..."
          className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633]"
        />
      </label>

      {/* Live URL Bar Preview */}
      <div className="rounded-xl bg-[#0A1633] text-white p-4 space-y-1.5">
        <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Live SEO URL Preview</p>
        <p className="font-mono text-sm break-all">
          <span className="text-white/55">https://example.com/</span>
          <span data-testid="slug-primary" className="text-[#E5C158] font-bold">
            {primarySlug || 'your-clean-slug'}
          </span>
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-sm font-bold text-[#0A1633]">Generated Slug Output</span>
          <span className="font-bold text-[#7C3AED] tabular-nums">{primarySlug.length} chars</span>
        </div>
        <textarea
          rows={4}
          readOnly
          data-testid="slug-output"
          aria-label="Generated Slug Output"
          value={output}
          className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-white text-sm font-mono text-[#0A1633]"
        />
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Slug Copied' : 'Copy Slug'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download .txt</span>
        </button>
      </div>
    </div>
  );
};
