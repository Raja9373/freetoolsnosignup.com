import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Plus, Trash2 } from 'lucide-react';
import { downloadTextFile } from './seo25Export';

type ChangeFreq = 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';

interface SitemapEntry {
  id: number;
  loc: string;
  lastmod: string;
  changefreq: ChangeFreq;
  priority: string;
}

const DEFAULT_ENTRIES: SitemapEntry[] = [
  {
    id: 1,
    loc: 'https://www.freetoolsnosignup.com/',
    lastmod: '2026-12-14',
    changefreq: 'daily',
    priority: '1.0',
  },
  {
    id: 2,
    loc: 'https://www.freetoolsnosignup.com/dev-studio',
    lastmod: '2026-12-14',
    changefreq: 'weekly',
    priority: '0.8',
  },
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const SitemapXmlGeneratorTool: React.FC = () => {
  const [entries, setEntries] = useState<SitemapEntry[]>(DEFAULT_ENTRIES);
  const [copied, setCopied] = useState(false);

  const state = useMemo(() => {
    const evaluated = entries.map((entry) => {
      const validUrl = isValidHttpUrl(entry.loc);
      const numPriority = Number(entry.priority);
      const clampedPriority = Number.isFinite(numPriority)
        ? Math.max(0, Math.min(1, numPriority)).toFixed(1)
        : '0.5';
      return { ...entry, validUrl, clampedPriority };
    });

    const validEntries = evaluated.filter((e) => e.validUrl);
    const invalidCount = evaluated.length - validEntries.length;

    const urlBlocks = validEntries
      .map((item) => {
        const parts = [
          '  <url>',
          `    <loc>${escapeXml(item.loc.trim())}</loc>`,
        ];
        if (item.lastmod.trim()) {
          parts.push(`    <lastmod>${escapeXml(item.lastmod.trim())}</lastmod>`);
        }
        parts.push(`    <changefreq>${item.changefreq}</changefreq>`);
        parts.push(`    <priority>${item.clampedPriority}</priority>`);
        parts.push('  </url>');
        return parts.join('\n');
      })
      .join('\n');

    const xml =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      (urlBlocks ? `${urlBlocks}\n` : '') +
      '</urlset>\n';

    return { evaluated, validCount: validEntries.length, invalidCount, xml };
  }, [entries]);

  useEffect(() => {
    setCopied(false);
  }, [state.xml]);

  const addEntry = () => {
    const nextId = entries.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    setEntries([
      ...entries,
      {
        id: nextId,
        loc: `https://example.com/page-${nextId}`,
        lastmod: '2026-12-14',
        changefreq: 'monthly',
        priority: '0.6',
      },
    ]);
  };

  const updateEntry = (id: number, patch: Partial<SitemapEntry>) => {
    setEntries(entries.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const removeEntry = (id: number) => {
    setEntries(entries.filter((item) => item.id !== id));
  };

  const handleCopy = async () => {
    if (state.validCount === 0) return;
    try {
      await navigator.clipboard.writeText(state.xml);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    if (state.validCount === 0) return;
    downloadTextFile('sitemap.xml', state.xml, 'application/xml;charset=utf-8');
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Valid URLs</p>
          <p data-testid="sitemap-valid-count" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {state.validCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Invalid URLs</p>
          <p
            data-testid="sitemap-invalid-count"
            className={`mt-1 text-2xl font-extrabold tabular-nums ${
              state.invalidCount > 0 ? 'text-red-600' : 'text-[#16A34A]'
            }`}
          >
            {state.invalidCount}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">XML Bytes</p>
          <p className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {new TextEncoder().encode(state.xml).length} B
          </p>
        </div>
      </div>

      {/* URL Rows */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-[#0A1633]">Sitemap URLs ({entries.length})</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setEntries(DEFAULT_ENTRIES)}
              className="text-xs font-bold text-[#7C3AED] hover:underline cursor-pointer"
            >
              Load 2-URL Sample
            </button>
            <button
              type="button"
              onClick={addEntry}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0A1633] text-[#E5C158] text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add URL</span>
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {state.evaluated.map((item) => (
            <div
              key={item.id}
              className={`grid grid-cols-1 md:grid-cols-12 gap-2 p-3 rounded-xl border ${
                item.validUrl ? 'border-[#0A1633]/12 bg-[#FAF8F3]' : 'border-red-300 bg-red-50'
              }`}
            >
              <div className="md:col-span-5 space-y-1">
                <input
                  type="url"
                  aria-label={`URL ${item.id}`}
                  value={item.loc}
                  onChange={(e) => updateEntry(item.id, { loc: e.target.value })}
                  placeholder="https://example.com/page"
                  className="w-full h-9 px-3 rounded-lg border border-[#0A1633]/15 bg-white font-mono text-xs text-[#0A1633]"
                />
                {!item.validUrl && (
                  <p className="text-[11px] font-semibold text-red-700">
                    Must start with http:// or https://
                  </p>
                )}
              </div>
              <input
                type="date"
                aria-label={`Lastmod ${item.id}`}
                value={item.lastmod}
                onChange={(e) => updateEntry(item.id, { lastmod: e.target.value })}
                className="md:col-span-2 h-9 px-2.5 rounded-lg border border-[#0A1633]/15 bg-white text-xs text-[#0A1633]"
              />
              <select
                aria-label={`Changefreq ${item.id}`}
                value={item.changefreq}
                onChange={(e) => updateEntry(item.id, { changefreq: e.target.value as ChangeFreq })}
                className="md:col-span-2 h-9 px-2.5 rounded-lg border border-[#0A1633]/15 bg-white text-xs font-semibold text-[#0A1633]"
              >
                <option value="always">always</option>
                <option value="hourly">hourly</option>
                <option value="daily">daily</option>
                <option value="weekly">weekly</option>
                <option value="monthly">monthly</option>
                <option value="yearly">yearly</option>
                <option value="never">never</option>
              </select>
              <input
                type="number"
                min={0}
                max={1}
                step={0.1}
                aria-label={`Priority ${item.id}`}
                value={item.priority}
                onChange={(e) => updateEntry(item.id, { priority: e.target.value })}
                className="md:col-span-2 h-9 px-2.5 rounded-lg border border-[#0A1633]/15 bg-white font-mono text-xs text-[#0A1633]"
              />
              <div className="md:col-span-1 flex justify-end">
                <button
                  type="button"
                  aria-label={`Remove URL ${item.id}`}
                  onClick={() => removeEntry(item.id)}
                  className="h-9 w-9 flex items-center justify-center rounded-lg text-[#0A1633]/55 hover:text-red-600 hover:bg-red-100/70 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <label className="block space-y-2">
        <span className="text-sm font-bold text-[#0A1633]">Live sitemap.xml Preview</span>
        <textarea
          rows={11}
          readOnly
          aria-label="Generated Sitemap XML"
          data-testid="sitemap-output"
          value={state.xml}
          spellCheck={false}
          className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#0A1633] text-[#FAF8F3] font-mono text-xs leading-relaxed"
        />
      </label>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={state.validCount === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'XML Copied' : 'Copy XML'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={state.validCount === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download sitemap.xml</span>
        </button>
      </div>
    </div>
  );
};
