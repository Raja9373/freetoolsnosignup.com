import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Copy, Download, FileCode, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './seo32Export';

interface SitemapEntry {
  index: number;
  loc: string;
  lastmod: string;
  priority: string;
  validUrl: boolean;
}

const DEFAULT_SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://www.freetoolsnosignup.com/</loc>
    <lastmod>2026-12-01</lastmod>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://www.freetoolsnosignup.com/tool/json-formatter-validator</loc>
    <lastmod>2026-12-10</lastmod>
    <priority>0.8</priority>
  </url>
</urlset>`;

function isValidSitemapUrl(raw: string): boolean {
  if (!/^https?:\/\//i.test(raw)) return false;
  try {
    new URL(raw);
    return true;
  } catch {
    return false;
  }
}

export const SitemapValidatorTool: React.FC = () => {
  const [xmlInput, setXmlInput] = useState<string>(DEFAULT_SITEMAP);
  const [copied, setCopied] = useState<boolean>(false);

  const analysis = useMemo(() => {
    const trimmed = xmlInput.trim();
    const errors: string[] = [];
    const entries: SitemapEntry[] = [];

    if (!trimmed) {
      errors.push('Empty sitemap: paste XML sitemap content to validate.');
      return { entries, errors, isValid: false };
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(trimmed, 'application/xml');
    const parserErr = doc.querySelector('parsererror');
    if (parserErr) {
      errors.push(`Invalid XML: ${parserErr.textContent?.trim() || 'Malformed XML structure.'}`);
      return { entries, errors, isValid: false };
    }

    const root = doc.documentElement;
    if (!root || root.localName !== 'urlset') {
      errors.push(
        `Missing <urlset> root element (found <${root ? root.localName : 'none'}>).`,
      );
    }

    const urlNodes = Array.from(doc.getElementsByTagNameNS('*', 'url'));
    const fallbackUrlNodes =
      urlNodes.length > 0 ? urlNodes : Array.from(doc.getElementsByTagName('url'));

    fallbackUrlNodes.forEach((node, idx) => {
      const locEl =
        node.getElementsByTagNameNS('*', 'loc')[0] ?? node.getElementsByTagName('loc')[0];
      const lastmodEl =
        node.getElementsByTagNameNS('*', 'lastmod')[0] ?? node.getElementsByTagName('lastmod')[0];
      const priorityEl =
        node.getElementsByTagNameNS('*', 'priority')[0] ?? node.getElementsByTagName('priority')[0];

      const loc = (locEl?.textContent ?? '').trim();
      const lastmod = (lastmodEl?.textContent ?? '').trim();
      const priority = (priorityEl?.textContent ?? '').trim();
      const validUrl = isValidSitemapUrl(loc);

      if (!loc) {
        errors.push(`URL entry #${idx + 1}: Missing <loc> element.`);
      } else if (!validUrl) {
        errors.push(`Invalid URL at entry #${idx + 1}: "${loc}" must start with http:// or https://`);
      }

      entries.push({
        index: idx + 1,
        loc: loc || '(missing <loc>)',
        lastmod: lastmod || '—',
        priority: priority || '—',
        validUrl,
      });
    });

    if (entries.length === 0 && errors.length === 0) {
      errors.push('Empty sitemap: <urlset> contains 0 <url> entries.');
    } else if (entries.length === 0) {
      errors.push('Empty sitemap: 0 <url> entries found.');
    }

    return {
      entries,
      errors,
      isValid: errors.length === 0 && entries.length > 0,
    };
  }, [xmlInput]);

  useEffect(() => {
    setCopied(false);
  }, [xmlInput]);

  const buildReport = () =>
    [
      'XML SITEMAP VALIDATION REPORT',
      `Validation Status: ${analysis.isValid ? 'VALID SITEMAP' : 'ERRORS FOUND'}`,
      `Total URLs: ${analysis.entries.length}`,
      `Errors (${analysis.errors.length}): ${analysis.errors.length > 0 ? analysis.errors.join(' | ') : 'None'}`,
      '',
      '--- Listed URLs ---',
      ...analysis.entries.map(
        (e) => `${e.index}. ${e.loc} | lastmod: ${e.lastmod} | priority: ${e.priority} | ${e.validUrl ? 'Valid' : 'Invalid'}`,
      ),
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile('sitemap-validation-report.txt', buildReport());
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
              <h2 className="text-lg font-bold text-[#0A1633]">XML Sitemap Validator</h2>
              <p className="text-xs text-slate-500">Validates XML well-formedness, &lt;urlset&gt; root, URL syntax, lastmod &amp; priority</p>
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Report'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .txt
            </button>
          </div>
        </div>

        <label htmlFor="sm-val-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
          Paste Sitemap XML
        </label>
        <textarea
          id="sm-val-input"
          rows={9}
          value={xmlInput}
          onChange={(e) => setXmlInput(e.target.value)}
          placeholder='<?xml version="1.0"?><urlset>...</urlset>'
          className="w-full rounded-xl border border-slate-300 p-3.5 font-mono text-xs leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
        />

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">URLs Found</p>
            <p data-testid="sm-url-count" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {analysis.entries.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Validation Errors</p>
            <p data-testid="sm-err-count" className="mt-1 text-2xl font-extrabold text-red-600">
              {analysis.errors.length}
            </p>
          </div>
          <div
            className={`rounded-xl border p-4 ${
              analysis.isValid
                ? 'border-[#16A34A]/30 bg-[#16A34A]/15 text-[#15803D]'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            <p className="text-xs font-semibold opacity-80">Sitemap Status</p>
            <p data-testid="sm-status" className="mt-1 text-xl font-extrabold">
              {analysis.isValid ? 'Valid Sitemap' : 'Invalid Sitemap'}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2" data-testid="sm-errors">
          {analysis.isValid ? (
            <div className="flex items-center gap-2 rounded-xl border border-[#16A34A]/25 bg-[#16A34A]/10 px-4 py-3 text-xs font-semibold text-[#15803D]">
              <CheckCircle2 className="h-4 w-4" />
              All {analysis.entries.length} sitemap URLs and XML tags are valid.
            </div>
          ) : (
            analysis.errors.map((err, i) => (
              <div
                key={i}
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                {err}
              </div>
            ))
          )}
        </div>
      </div>

      {analysis.entries.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Parsed Sitemap URLs</h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2.5 font-semibold">#</th>
                  <th className="px-3 py-2.5 font-semibold">&lt;loc&gt; URL</th>
                  <th className="px-3 py-2.5 font-semibold">&lt;lastmod&gt;</th>
                  <th className="px-3 py-2.5 font-semibold">&lt;priority&gt;</th>
                  <th className="px-3 py-2.5 font-semibold">Valid</th>
                </tr>
              </thead>
              <tbody>
                {analysis.entries.map((entry) => (
                  <tr key={entry.index} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2 font-bold text-[#0A1633]">{entry.index}</td>
                    <td className="px-3 py-2 font-mono text-slate-800">{entry.loc}</td>
                    <td className="px-3 py-2 text-slate-600">{entry.lastmod}</td>
                    <td className="px-3 py-2 text-slate-600">{entry.priority}</td>
                    <td className="px-3 py-2 font-bold">
                      {entry.validUrl ? (
                        <span className="text-[#16A34A]">Valid</span>
                      ) : (
                        <span className="text-red-600">Invalid</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
