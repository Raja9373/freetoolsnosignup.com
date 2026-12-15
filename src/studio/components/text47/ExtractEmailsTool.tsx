import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Mail, ShieldCheck } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile } from './text47Export';

const SAMPLE_TEXT = `Contact our support desk at support@example.com or billing@example.org.
For press inquiries reach Media.Team@news-portal.co.in, and CC support@example.com.
Backup admin: dev_ops+alerts@cloud.io (urgent tickets only).`;

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

export const ExtractEmailsTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_TEXT);
  const [uniqueOnly, setUniqueOnly] = useState<boolean>(true);
  const [sortAlpha, setSortAlpha] = useState<boolean>(true);
  const [lowercase, setLowercase] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const rawMatches = input.match(EMAIL_REGEX) || [];
    const normalized = rawMatches.map((e) => (lowercase ? e.toLowerCase() : e));

    let list = normalized;
    if (uniqueOnly) {
      const seen = new Set<string>();
      list = normalized.filter((item) => {
        const key = item.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }

    if (sortAlpha) {
      list = [...list].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    }

    return {
      totalFound: rawMatches.length,
      emails: list,
      outputText: list.join('\n'),
    };
  }, [input, uniqueOnly, sortAlpha, lowercase]);

  const handleCopy = async () => {
    if (!calc.outputText) return;
    if (await copyTextToClipboard(calc.outputText)) setCopied(true);
  };

  const handleDownloadCsv = () => {
    if (calc.emails.length === 0) return;
    const rows: Array<Array<string | number>> = [
      ['Index', 'Email Address', 'Domain'],
      ...calc.emails.map((email, i) => [i + 1, email, email.split('@')[1] || '']),
    ];
    downloadCsvFile('extracted-emails.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Mail className="w-5 h-5 text-indigo-600" />
            Extract Emails from Text
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Find all email addresses in pasted text with instant deduplication, alphabetical sorting, and CSV export.
          </p>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            <strong>Local Extraction Only:</strong> No emails are sent, verified externally, or uploaded. All regex matching runs 100% inside your browser.
          </span>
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
            Unique only (remove duplicates)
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
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={lowercase}
              onChange={(e) => {
                setLowercase(e.target.checked);
                setCopied(false);
              }}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Normalize to lowercase
          </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ee-in" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Source Text ({calc.totalFound} total matches)
            </label>
            <textarea
              id="ee-in"
              rows={8}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 font-mono focus:border-indigo-500 focus:outline-none"
              placeholder="Paste text containing email addresses..."
            />
          </div>
          <div>
            <label htmlFor="ee-out" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Extracted Emails ({calc.emails.length} shown)
            </label>
            <textarea
              id="ee-out"
              rows={8}
              readOnly
              value={calc.outputText}
              data-testid="ee-output"
              className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 text-sm text-slate-900 font-mono focus:outline-none"
              placeholder="No email addresses found."
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={calc.emails.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied All Emails' : 'Copy All'}
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={calc.emails.length === 0}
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
