import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, FileSpreadsheet, Image as ImageIcon, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile } from './seo32Export';

interface ImgAuditRow {
  index: number;
  src: string;
  hasAltAttr: boolean;
  altText: string;
  altLength: number;
  status: 'Good' | 'Missing alt' | 'Empty alt' | 'Too long (>125)';
  warning: string;
}

const DEFAULT_IMG_HTML = `<article>
  <img src="/images/seo-audit-dashboard.png" alt="SEO audit checklist dashboard showing title and alt coverage" />
  <img src="/images/banner.jpg" alt="" />
  <img src="/images/chart-diagram.webp" />
  <img src="/images/verbose-photo.png" alt="This is a very long image alternative text description that keeps explaining every tiny background element well beyond the recommended one hundred twenty five character limit for screen readers." />
</article>`;

export const ImageAltCheckerTool: React.FC = () => {
  const [htmlInput, setHtmlInput] = useState<string>(DEFAULT_IMG_HTML);
  const [copied, setCopied] = useState<boolean>(false);

  const audit = useMemo(() => {
    const trimmed = htmlInput.trim();
    if (!trimmed) {
      return {
        rows: [] as ImgAuditRow[],
        total: 0,
        withNonEmptyAlt: 0,
        missingCount: 0,
        emptyCount: 0,
        tooLongCount: 0,
        coveragePct: 0,
      };
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(trimmed, 'text/html');
    const imgs = Array.from(doc.querySelectorAll('img'));

    const rows: ImgAuditRow[] = imgs.map((img, idx) => {
      const src = img.getAttribute('src') ?? '(no src attribute)';
      const hasAltAttr = img.hasAttribute('alt');
      const altText = hasAltAttr ? (img.getAttribute('alt') ?? '') : '';
      const altLength = altText.trim().length;

      let status: ImgAuditRow['status'] = 'Good';
      let warning = 'OK';
      if (!hasAltAttr) {
        status = 'Missing alt';
        warning = 'Missing alt attribute completely';
      } else if (altLength === 0) {
        status = 'Empty alt';
        warning = 'Empty alt="" (valid only for purely decorative images)';
      } else if (altLength > 125) {
        status = 'Too long (>125)';
        warning = `Alt text is ${altLength} chars (recommended ≤ 125 chars)`;
      }

      return {
        index: idx + 1,
        src,
        hasAltAttr,
        altText,
        altLength,
        status,
        warning,
      };
    });

    const total = rows.length;
    const withNonEmptyAlt = rows.filter((r) => r.hasAltAttr && r.altLength > 0).length;
    const missingCount = rows.filter((r) => r.status === 'Missing alt').length;
    const emptyCount = rows.filter((r) => r.status === 'Empty alt').length;
    const tooLongCount = rows.filter((r) => r.status === 'Too long (>125)').length;
    const coveragePct = total > 0 ? Math.round((withNonEmptyAlt / total) * 100) : 0;

    return {
      rows,
      total,
      withNonEmptyAlt,
      missingCount,
      emptyCount,
      tooLongCount,
      coveragePct,
    };
  }, [htmlInput]);

  useEffect(() => {
    setCopied(false);
  }, [htmlInput]);

  const handleCopyReport = async () => {
    const lines = [
      'IMAGE ALT TAG AUDIT REPORT',
      `Total <img> Tags: ${audit.total} | Alt Coverage: ${audit.coveragePct}%`,
      `Missing alt: ${audit.missingCount} | Empty alt="": ${audit.emptyCount} | Too long (>125): ${audit.tooLongCount}`,
      '',
      ...audit.rows.map(
        (r) => `${r.index}. src="${r.src}" | status=${r.status} | len=${r.altLength} | alt="${r.altText}"`,
      ),
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['#', 'Image src', 'Alt Present', 'Alt Text', 'Alt Length', 'Status', 'Warning'],
      ...audit.rows.map((r) => [
        r.index,
        r.src,
        r.hasAltAttr ? 'Yes' : 'No',
        r.altText,
        r.altLength,
        r.status,
        r.warning,
      ]),
    ];
    downloadCsvFile('image-alt-audit.csv', rows);
  };

  const badgeClass = (status: ImgAuditRow['status']) => {
    if (status === 'Good') return 'bg-[#16A34A]/15 text-[#15803D]';
    if (status === 'Missing alt') return 'bg-red-100 text-red-700';
    return 'bg-amber-100 text-amber-800';
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Image Alt Tag SEO Checker</h2>
              <p className="text-xs text-slate-500">Parses all &lt;img&gt; tags via DOMParser • Detects missing, empty, and overly long alt text</p>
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
              onClick={handleCopyReport}
              disabled={audit.total === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100 disabled:opacity-45"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Report'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              disabled={audit.total === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550] disabled:opacity-45"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#E5C158]" />
              Download CSV
            </button>
          </div>
        </div>

        <label htmlFor="alt-html-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
          Paste HTML Snippet or Full Page Source
        </label>
        <textarea
          id="alt-html-input"
          rows={7}
          value={htmlInput}
          onChange={(e) => setHtmlInput(e.target.value)}
          placeholder='<img src="/photo.jpg" alt="Descriptive text" />'
          className="w-full rounded-xl border border-slate-300 p-3.5 font-mono text-xs leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
        />

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Alt Coverage %</p>
            <p data-testid="alt-coverage" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {audit.coveragePct}%
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">
              {audit.withNonEmptyAlt} of {audit.total} images
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Missing alt</p>
            <p data-testid="alt-missing" className="mt-1 text-2xl font-extrabold text-red-600">
              {audit.missingCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Empty alt=&quot;&quot;</p>
            <p className="mt-1 text-2xl font-extrabold text-amber-600">{audit.emptyCount}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Too Long (&gt;125 chars)</p>
            <p className="mt-1 text-2xl font-extrabold text-amber-600">{audit.tooLongCount}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">
          Extracted &lt;img&gt; Elements ({audit.total})
        </h3>
        {audit.rows.length === 0 ? (
          <p className="text-xs text-slate-500">No &lt;img&gt; tags found in the pasted HTML.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2.5 font-semibold">#</th>
                  <th className="px-3 py-2.5 font-semibold">src</th>
                  <th className="px-3 py-2.5 font-semibold">alt Present</th>
                  <th className="px-3 py-2.5 font-semibold">alt Text &amp; Length</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {audit.rows.map((r) => (
                  <tr key={r.index} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-bold text-[#0A1633]">{r.index}</td>
                    <td className="max-w-[200px] truncate px-3 py-2.5 font-mono text-slate-700">{r.src}</td>
                    <td className="px-3 py-2.5 font-semibold">{r.hasAltAttr ? 'Yes' : 'No'}</td>
                    <td className="max-w-xs px-3 py-2.5 text-slate-700">
                      <span className="font-medium">{r.altText || '—'}</span>{' '}
                      <span className="text-slate-400">({r.altLength} chars)</span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={`rounded px-2 py-0.5 text-[11px] font-bold ${badgeClass(r.status)}`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
