import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileEdit } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, splitFileNameExt } from './file40Export';

const SAMPLE_FILES = [
  'IMG_2041.jpg',
  'IMG_2042.jpg',
  'vacation photo final.png',
  'quarterly report draft.pdf',
  'meeting notes 2025.txt',
].join('\n');

export const FileNameRenamerTool: React.FC = () => {
  const [rawNames, setRawNames] = useState<string>(SAMPLE_FILES);
  const [prefix, setPrefix] = useState<string>('project_');
  const [suffix, setSuffix] = useState<string>('_clean');
  const [findText, setFindText] = useState<string>(' ');
  const [replaceText, setReplaceText] = useState<string>('-');
  const [addNumbering, setAddNumbering] = useState<boolean>(true);
  const [startNum, setStartNum] = useState<number>(1);
  const [copied, setCopied] = useState<boolean>(false);

  const previewRows = useMemo(() => {
    const lines = rawNames
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    return lines.map((original, idx) => {
      const { base, ext } = splitFileNameExt(original);
      let nextBase = base;
      if (findText.length > 0) {
        nextBase = nextBase.split(findText).join(replaceText);
      }
      const numPart = addNumbering
        ? `_${String(Math.max(0, startNum) + idx).padStart(3, '0')}`
        : '';
      const renamed = `${prefix}${nextBase}${suffix}${numPart}${ext}`;
      return { id: idx + 1, original, renamed };
    });
  }, [rawNames, prefix, suffix, findText, replaceText, addNumbering, startNum]);

  const renamedListText = useMemo(
    () => previewRows.map((r) => r.renamed).join('\n'),
    [previewRows],
  );

  const handleCopy = async () => {
    if (!renamedListText) return;
    const ok = await copyTextToClipboard(renamedListText);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    if (!renamedListText) return;
    downloadTextFile('renamed-filenames-preview.txt', renamedListText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileEdit className="w-5 h-5 text-indigo-600" />
            File Name Renamer (Preview Only)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Paste file names (one per line) and apply prefix, suffix, find/replace, and 001 numbering to preview clean names.
          </p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
          Preview only — browser security prevents modifying files on your computer directly. Copy or download the renamed list to use in your rename script or file manager.
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label htmlFor="fnr-prefix" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Prefix
            </label>
            <input
              id="fnr-prefix"
              type="text"
              value={prefix}
              onChange={(e) => {
                setPrefix(e.target.value);
                setCopied(false);
              }}
              placeholder="e.g. 2025_"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="fnr-suffix" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Suffix (Before Extension)
            </label>
            <input
              id="fnr-suffix"
              type="text"
              value={suffix}
              onChange={(e) => {
                setSuffix(e.target.value);
                setCopied(false);
              }}
              placeholder="e.g. _v2"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="fnr-find" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Find Text
            </label>
            <input
              id="fnr-find"
              type="text"
              value={findText}
              onChange={(e) => {
                setFindText(e.target.value);
                setCopied(false);
              }}
              placeholder="Space or text"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="fnr-replace" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Replace With
            </label>
            <input
              id="fnr-replace"
              type="text"
              value={replaceText}
              onChange={(e) => {
                setReplaceText(e.target.value);
                setCopied(false);
              }}
              placeholder="e.g. -"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={addNumbering}
              onChange={(e) => {
                setAddNumbering(e.target.checked);
                setCopied(false);
              }}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600"
            />
            Add 3-Digit Numbering (001, 002...)
          </label>
          {addNumbering && (
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
              <label htmlFor="fnr-start">Start at:</label>
              <input
                id="fnr-start"
                type="number"
                min={0}
                value={startNum}
                onChange={(e) => {
                  setStartNum(Math.max(0, Math.round(Number(e.target.value) || 0)));
                  setCopied(false);
                }}
                className="w-20 rounded-lg border border-slate-300 px-2 py-1 text-sm font-bold text-slate-900"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label htmlFor="fnr-input" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Original File Names (One Per Line)
            </label>
            <textarea
              id="fnr-input"
              rows={7}
              value={rawNames}
              onChange={(e) => {
                setRawNames(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-xs sm:text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Live Renamed Preview ({previewRows.length} files)
            </span>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 max-h-56 overflow-y-auto space-y-1.5">
              {previewRows.length === 0 ? (
                <p className="text-xs text-slate-500">Paste at least one file name to preview.</p>
              ) : (
                previewRows.map((row) => (
                  <div
                    key={row.id}
                    className="rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs font-mono flex flex-wrap items-center justify-between gap-2"
                  >
                    <span className="text-slate-500 truncate">{row.original}</span>
                    <span className="font-bold text-indigo-700 truncate">→ {row.renamed}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={previewRows.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied List' : 'Copy Renamed List'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={previewRows.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>
      </div>
    </div>
  );
};
