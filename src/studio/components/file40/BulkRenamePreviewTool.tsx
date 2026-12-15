import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, ListOrdered } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile, splitFileNameExt } from './file40Export';

const SAMPLE_BULK_NAMES = [
  'banner_hero.png',
  'product_shot.jpg',
  'thumbnail_video.webp',
  'brochure_print.pdf',
  'logo_dark.svg',
].join('\n');

export const BulkRenamePreviewTool: React.FC = () => {
  const [rawNames, setRawNames] = useState<string>(SAMPLE_BULK_NAMES);
  const [pattern, setPattern] = useState<string>('{name}_{num}');
  const [startNumber, setStartNumber] = useState<number>(1);
  const [paddingDigits, setPaddingDigits] = useState<number>(3);
  const [copied, setCopied] = useState<boolean>(false);

  const rows = useMemo(() => {
    const lines = rawNames
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const safePad = Math.max(1, Math.min(6, Math.round(paddingDigits) || 1));
    const safeStart = Math.max(0, Math.round(startNumber) || 0);

    return lines.map((oldName, idx) => {
      const { base, ext } = splitFileNameExt(oldName);
      const numStr = String(safeStart + idx).padStart(safePad, '0');
      const hasExtToken = pattern.includes('{ext}');
      let rendered = pattern
        .split('{name}').join(base)
        .split('{num}').join(numStr)
        .split('{ext}').join(ext.replace(/^\./, ''));
      if (!hasExtToken) {
        rendered = `${rendered}${ext}`;
      }
      return {
        id: idx + 1,
        oldName,
        newName: rendered,
      };
    });
  }, [rawNames, pattern, startNumber, paddingDigits]);

  const previewText = useMemo(
    () => rows.map((r) => `${r.oldName} -> ${r.newName}`).join('\n'),
    [rows],
  );

  const handleCopy = async () => {
    if (!previewText) return;
    const ok = await copyTextToClipboard(previewText);
    if (ok) setCopied(true);
  };

  const handleDownloadCsv = () => {
    if (rows.length === 0) return;
    const csvRows: Array<Array<string | number>> = [
      ['old', 'new'],
      ...rows.map((r) => [r.oldName, r.newName]),
    ];
    downloadCsvFile('bulk-rename-mapping.csv', csvRows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ListOrdered className="w-5 h-5 text-indigo-600" />
            Bulk Rename Pattern Preview ({'{name}_{num}'})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Test bulk naming templates using tokens <code className="font-mono font-bold text-indigo-700">{'{name}'}</code> and <code className="font-mono font-bold text-indigo-700">{'{num}'}</code> with custom start number and zero-padding, then export old,new CSV.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="brp-pattern" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Rename Pattern
            </label>
            <input
              id="brp-pattern"
              type="text"
              value={pattern}
              onChange={(e) => {
                setPattern(e.target.value);
                setCopied(false);
              }}
              placeholder="{name}_{num}"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="brp-start" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Start Number
            </label>
            <input
              id="brp-start"
              type="number"
              min={0}
              value={startNumber}
              onChange={(e) => {
                setStartNumber(Math.max(0, Math.round(Number(e.target.value) || 0)));
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="brp-pad" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Zero Padding Digits (1–6)
            </label>
            <input
              id="brp-pad"
              type="number"
              min={1}
              max={6}
              value={paddingDigits}
              onChange={(e) => {
                setPaddingDigits(Math.max(1, Math.min(6, Math.round(Number(e.target.value) || 1))));
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="brp-names" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Original File Names (One Per Line)
          </label>
          <textarea
            id="brp-names"
            rows={5}
            value={rawNames}
            onChange={(e) => {
              setRawNames(e.target.value);
              setCopied(false);
            }}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-xs sm:text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                <th className="py-2.5 px-3 font-semibold w-12">#</th>
                <th className="py-2.5 px-3 font-semibold">Old Name</th>
                <th className="py-2.5 px-3 font-semibold">New Preview Name</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="py-2 px-3 text-xs font-bold text-slate-500">{r.id}</td>
                  <td className="py-2 px-3 font-mono text-xs text-slate-700">{r.oldName}</td>
                  <td className="py-2 px-3 font-mono text-xs font-bold text-indigo-700">{r.newName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={rows.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Preview' : 'Copy Preview'}
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={rows.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40"
          >
            <Download className="w-4 h-4" />
            Download CSV (old,new)
          </button>
        </div>
      </div>
    </div>
  );
};
