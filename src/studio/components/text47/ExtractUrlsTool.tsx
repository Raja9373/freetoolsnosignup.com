import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Link2 } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile } from './text47Export';

const SAMPLE_TEXT = `Read the docs at https://developer.mozilla.org/en-US/docs/Web/JavaScript and visit https://example.com/guide?ref=top.
Also check www.wikipedia.org/wiki/URL and http://tools.example.org/pricing#faq.
Duplicate link: https://example.com/guide?ref=top.`;

const URL_REGEX = /(?:https?:\/\/|www\.)[^\s<>"'`)\]]+/gi;

function cleanTrailingPunctuation(raw: string): string {
  return raw.replace(/[.,;:!?]+$/, '');
}

function getHostname(url: string): string {
  try {
    const normalized = url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
    return new URL(normalized).hostname;
  } catch {
    return '';
  }
}

export const ExtractUrlsTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_TEXT);
  const [uniqueOnly, setUniqueOnly] = useState<boolean>(true);
  const [sortAlpha, setSortAlpha] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const rawMatches = (input.match(URL_REGEX) || [])
      .map(cleanTrailingPunctuation)
      .filter((u) => u.length > 4);

    let list = rawMatches;
    if (uniqueOnly) {
      const seen = new Set<string>();
      list = rawMatches.filter((u) => {
        if (seen.has(u)) return false;
        seen.add(u);
        return true;
      });
    }

    if (sortAlpha) {
      list = [...list].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    }

    return {
      totalFound: rawMatches.length,
      urls: list,
      outputText: list.join('\n'),
    };
  }, [input, uniqueOnly, sortAlpha]);

  const handleCopy = async () => {
    if (!calc.outputText) return;
    if (await copyTextToClipboard(calc.outputText)) setCopied(true);
  };

  const handleDownloadCsv = () => {
    if (calc.urls.length === 0) return;
    const rows: Array<Array<string | number>> = [
      ['Index', 'URL', 'Host'],
      ...calc.urls.map((url, i) => [i + 1, url, getHostname(url)]),
    ];
    downloadCsvFile('extracted-urls.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Link2 className="w-5 h-5 text-indigo-600" />
            Extract URLs & Links from Text
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pull all http://, https://, and www. links out of text, logs, or HTML snippets with deduplication, sorting, and CSV export.
          </p>
        </div>

        <div className="flex flex-wrap gap-4">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={uniqueOnly}
              onChange={(e) => {
                setUniqueOnly(e.target.checked);
                setCopied(false);
              }}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Unique URLs only
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={sortAlpha}
              onChange={(e) => {
                setSortAlpha(e.target.checked);
                setCopied(false);
              }}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Sort A–Z
          </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label htmlFor="eu-in" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Source Text ({calc.totalFound} total links found)
            </label>
            <textarea
              id="eu-in"
              rows={8}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 font-mono focus:border-indigo-500 focus:outline-none"
              placeholder="Paste text containing URLs..."
            />
          </div>
          <div>
            <label htmlFor="eu-out" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Extracted URLs ({calc.urls.length} shown)
            </label>
            <textarea
              id="eu-out"
              rows={8}
              readOnly
              value={calc.outputText}
              data-testid="eu-output"
              className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 text-sm text-slate-900 font-mono focus:outline-none"
              placeholder="No URLs found."
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={calc.urls.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied All URLs' : 'Copy All'}
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={calc.urls.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Download CSV
          </button>
        </div>
      </div>
    </div>
  );
};
