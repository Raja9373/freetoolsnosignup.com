import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, FileSpreadsheet, Link2, RefreshCw, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile } from './seo32Export';

type FormatStatus = 'Valid format' | 'Invalid format' | 'Duplicate';

interface UrlCheckRow {
  index: number;
  url: string;
  formatStatus: FormatStatus;
  liveStatus: string;
}

const DEFAULT_URLS = `https://www.freetoolsnosignup.com/tool/json-formatter-validator
https://example.com/blog/seo-guide
not-a-valid-url.com
https://example.com/blog/seo-guide
ftp://files.example.com/archive.zip`;

function isValidHttpUrl(candidate: string): boolean {
  if (!/^https?:\/\//i.test(candidate)) return false;
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const BrokenLinkCheckerTool: React.FC = () => {
  const [urlsInput, setUrlsInput] = useState<string>(DEFAULT_URLS);
  const [liveResults, setLiveResults] = useState<Record<string, string>>({});
  const [checking, setChecking] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const parsed = useMemo(() => {
    const lines = urlsInput
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const seen = new Set<string>();
    const rows: UrlCheckRow[] = lines.map((url, idx) => {
      const valid = isValidHttpUrl(url);
      let formatStatus: FormatStatus = valid ? 'Valid format' : 'Invalid format';
      if (valid) {
        if (seen.has(url)) {
          formatStatus = 'Duplicate';
        } else {
          seen.add(url);
        }
      }

      const liveStatus =
        formatStatus !== 'Valid format'
          ? formatStatus === 'Duplicate'
            ? 'Skipped (Duplicate)'
            : 'Skipped (Invalid HTTP/HTTPS format)'
          : liveResults[url] ?? 'Not checked yet — click "Run Live HEAD Check"';

      return {
        index: idx + 1,
        url,
        formatStatus,
        liveStatus,
      };
    });

    const validCount = rows.filter((r) => r.formatStatus === 'Valid format').length;
    const invalidCount = rows.filter((r) => r.formatStatus === 'Invalid format').length;
    const duplicateCount = rows.filter((r) => r.formatStatus === 'Duplicate').length;

    return { rows, validCount, invalidCount, duplicateCount };
  }, [urlsInput, liveResults]);

  useEffect(() => {
    setCopied(false);
  }, [urlsInput, liveResults]);

  const handleRunLiveChecks = async () => {
    const uniqueValidUrls = parsed.rows
      .filter((r) => r.formatStatus === 'Valid format')
      .map((r) => r.url);

    if (uniqueValidUrls.length === 0) return;
    setChecking(true);

    const nextResults: Record<string, string> = {};
    await Promise.allSettled(
      uniqueValidUrls.map(async (url) => {
        try {
          const res = await fetch(url, { method: 'HEAD', mode: 'cors' });
          if (res.ok) {
            nextResults[url] = `Reachable (HTTP ${res.status})`;
          } else {
            nextResults[url] = `HTTP ${res.status} (${res.statusText || 'Error'})`;
          }
        } catch {
          nextResults[url] = 'Cannot check from browser — CORS blocked';
        }
      }),
    );

    setLiveResults(nextResults);
    setChecking(false);
  };

  const handleCopyReport = async () => {
    const lines = [
      'BROKEN LINK & URL FORMAT CHECKER REPORT',
      `Total Lines: ${parsed.rows.length} | Unique Valid HTTP(S): ${parsed.validCount} | Invalid: ${parsed.invalidCount} | Duplicates: ${parsed.duplicateCount}`,
      '',
      ...parsed.rows.map((r) => `${r.index}. ${r.url} | ${r.formatStatus} | ${r.liveStatus}`),
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['#', 'URL', 'Format Check', 'Live HEAD Check Result'],
      ...parsed.rows.map((r) => [r.index, r.url, r.formatStatus, r.liveStatus]),
    ];
    downloadCsvFile('broken-link-check-report.csv', rows);
  };

  const formatBadge = (status: FormatStatus) => {
    if (status === 'Valid format') return 'bg-[#16A34A]/15 text-[#15803D]';
    if (status === 'Duplicate') return 'bg-amber-100 text-amber-800';
    return 'bg-red-100 text-red-700';
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Link2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">URL Validator &amp; Link Checker</h2>
              <p className="text-xs text-slate-500">Validates HTTP/HTTPS format, deduplicates URLs &amp; attempts real browser HEAD fetch (explicit CORS reporting)</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setUrlsInput('');
                setLiveResults({});
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleRunLiveChecks}
              disabled={checking || parsed.validCount === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-3 py-2 text-xs font-bold text-white hover:bg-[#15803D] disabled:opacity-45"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {checking ? 'Checking...' : 'Run Live HEAD Check'}
            </button>
            <button
              type="button"
              onClick={handleCopyReport}
              disabled={parsed.rows.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100 disabled:opacity-45"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Report'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              disabled={parsed.rows.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550] disabled:opacity-45"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#E5C158]" />
              Download CSV
            </button>
          </div>
        </div>

        <label htmlFor="link-urls-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
          Paste URLs to Check (one URL per line)
        </label>
        <textarea
          id="link-urls-input"
          rows={6}
          value={urlsInput}
          onChange={(e) => setUrlsInput(e.target.value)}
          placeholder="https://example.com/page-1&#10;https://example.com/page-2"
          className="w-full rounded-xl border border-slate-300 p-3.5 font-mono text-xs leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
        />

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Unique Valid HTTP(S)</p>
            <p data-testid="blc-valid" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {parsed.validCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Invalid Format</p>
            <p data-testid="blc-invalid" className="mt-1 text-2xl font-extrabold text-red-600">
              {parsed.invalidCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Duplicates</p>
            <p data-testid="blc-dups" className="mt-1 text-2xl font-extrabold text-amber-600">
              {parsed.duplicateCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Total Lines</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0A1633]">{parsed.rows.length}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">URL Check Results</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2.5 font-semibold">#</th>
                <th className="px-3 py-2.5 font-semibold">URL</th>
                <th className="px-3 py-2.5 font-semibold">Format / Dedup</th>
                <th className="px-3 py-2.5 font-semibold">Live Fetch Status</th>
              </tr>
            </thead>
            <tbody data-testid="blc-table-body">
              {parsed.rows.map((row) => (
                <tr key={row.index} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-2.5 font-bold text-[#0A1633]">{row.index}</td>
                  <td className="max-w-xs truncate px-3 py-2.5 font-mono text-slate-800">{row.url}</td>
                  <td className="px-3 py-2.5">
                    <span className={`rounded px-2 py-0.5 text-[11px] font-bold ${formatBadge(row.formatStatus)}`}>
                      {row.formatStatus}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-medium text-slate-700">{row.liveStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
