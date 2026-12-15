import React, { useMemo, useState } from 'react';
import { Check, Copy, CopyCheck, Download, Upload } from 'lucide-react';
import {
  computeBufferHashHex,
  copyTextToClipboard,
  downloadCsvFile,
  formatBytes,
} from './file40Export';

type DetectionMode = 'files' | 'names';

interface ScannedFileItem {
  id: number;
  name: string;
  size: number;
  sha256: string;
}

const SAMPLE_NAME_LIST = [
  'invoice_2025.pdf',
  'photo_beach.jpg',
  'invoice_2025.pdf',
  'budget_q1.xlsx',
  'photo_beach.jpg',
  'notes.txt',
  'Invoice_2025.PDF',
].join('\n');

export const DuplicateFileFinderTool: React.FC = () => {
  const [mode, setMode] = useState<DetectionMode>('names');
  const [pastedNames, setPastedNames] = useState<string>(SAMPLE_NAME_LIST);
  const [uploadedFiles, setUploadedFiles] = useState<ScannedFileItem[]>([]);
  const [scanning, setScanning] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (list.length === 0) return;

    setScanning(true);
    setCopied(false);

    try {
      const scanned: ScannedFileItem[] = [];
      for (let i = 0; i < list.length; i += 1) {
        const f = list[i];
        const buf = await f.arrayBuffer();
        const sha256 = await computeBufferHashHex(buf, 'SHA-256');
        scanned.push({ id: i + 1, name: f.name, size: f.size, sha256 });
      }
      setUploadedFiles(scanned);
      setMode('files');
    } finally {
      setScanning(false);
    }
  };

  const analysis = useMemo(() => {
    if (mode === 'files') {
      const groupsMap = new Map<string, ScannedFileItem[]>();
      for (const item of uploadedFiles) {
        const list = groupsMap.get(item.sha256) || [];
        list.push(item);
        groupsMap.set(item.sha256, list);
      }
      const duplicateGroups = Array.from(groupsMap.entries())
        .filter(([, arr]) => arr.length > 1)
        .map(([hash, arr]) => ({
          key: `SHA-256: ${hash.slice(0, 16)}…`,
          fullKey: hash,
          size: arr[0].size,
          items: arr.map((x) => `${x.name} (${formatBytes(x.size)})`),
          count: arr.length,
        }));

      const totalCount = uploadedFiles.length;
      const uniqueCount = groupsMap.size;
      const extraDuplicateCount = totalCount - uniqueCount;
      return {
        methodLabel: 'Hash-Based Detection (Real SHA-256 Content Match)',
        totalCount,
        uniqueCount,
        extraDuplicateCount,
        duplicateGroups,
      };
    }

    const lines = pastedNames
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const groupsMap = new Map<string, string[]>();
    for (const name of lines) {
      const key = name.toLowerCase();
      const arr = groupsMap.get(key) || [];
      arr.push(name);
      groupsMap.set(key, arr);
    }
    const duplicateGroups = Array.from(groupsMap.entries())
      .filter(([, arr]) => arr.length > 1)
      .map(([key, arr]) => ({
        key,
        fullKey: key,
        size: 0,
        items: arr,
        count: arr.length,
      }));

    return {
      methodLabel: 'Name-Based Detection (Case-Insensitive Filename Match)',
      totalCount: lines.length,
      uniqueCount: groupsMap.size,
      extraDuplicateCount: lines.length - groupsMap.size,
      duplicateGroups,
    };
  }, [mode, uploadedFiles, pastedNames]);

  const handleCopy = async () => {
    const lines = [
      'Duplicate File Finder Report',
      `Mode: ${analysis.methodLabel}`,
      `Total Scanned: ${analysis.totalCount} | Unique: ${analysis.uniqueCount} | Duplicate Copies: ${analysis.extraDuplicateCount}`,
      '======================================================',
    ];
    if (analysis.duplicateGroups.length === 0) {
      lines.push('No duplicates detected.');
    } else {
      analysis.duplicateGroups.forEach((g, idx) => {
        lines.push(`${idx + 1}. [${g.count}×] ${g.key} -> ${g.items.join(', ')}`);
      });
    }
    const ok = await copyTextToClipboard(lines.join('\n'));
    if (ok) setCopied(true);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Detection Mode', 'Group Key', 'Occurrences', 'Matching Entries'],
    ];
    if (analysis.duplicateGroups.length === 0) {
      rows.push([analysis.methodLabel, 'None', 0, 'No duplicates found']);
    } else {
      analysis.duplicateGroups.forEach((g) => {
        rows.push([analysis.methodLabel, g.fullKey, g.count, g.items.join(' | ')]);
      });
    }
    downloadCsvFile('duplicate-files-report.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <CopyCheck className="w-5 h-5 text-indigo-600" />
              Duplicate File Finder (Hash-Based & Name-Based)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Upload multiple files for real SHA-256 byte-level duplicate detection, or paste file names for quick name-based grouping.
            </p>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                setMode('files');
                setCopied(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                mode === 'files'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Upload Files (Hash-Based)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('names');
                setCopied(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                mode === 'names'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Paste Names (Name-Based)
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-2.5 text-xs font-bold text-indigo-900">
          Active Method: {analysis.methodLabel}
        </div>

        {mode === 'files' ? (
          <label
            htmlFor="dup-files-upload"
            className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-6 cursor-pointer hover:bg-indigo-50 transition-colors"
          >
            <Upload className="w-7 h-7 text-indigo-600 mb-2" />
            <span className="text-sm font-bold text-indigo-900">
              {scanning ? 'Hashing uploaded files via Web Crypto...' : `Select Multiple Files to Compare (${uploadedFiles.length} loaded)`}
            </span>
            <span className="text-xs text-slate-500 mt-1">Detects identical content via real SHA-256 hashes even if filenames differ</span>
            <input
              id="dup-files-upload"
              type="file"
              multiple
              onChange={handleUploadFiles}
              className="sr-only"
            />
          </label>
        ) : (
          <div>
            <label htmlFor="dup-names-input" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Paste File Names (One Per Line — Name-Based Check)
            </label>
            <textarea
              id="dup-names-input"
              rows={6}
              value={pastedNames}
              onChange={(e) => {
                setPastedNames(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-xs sm:text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Total Scanned</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{analysis.totalCount}</p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-4">
            <p className="text-xs font-semibold uppercase text-emerald-700">Unique Count</p>
            <p className="text-2xl font-extrabold text-emerald-950 mt-1">{analysis.uniqueCount}</p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4">
            <p className="text-xs font-semibold uppercase text-amber-700">Duplicate Groups</p>
            <p className="text-2xl font-extrabold text-amber-950 mt-1">
              {analysis.duplicateGroups.length} <span className="text-xs font-semibold">({analysis.extraDuplicateCount} extra)</span>
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
            Detected Duplicates ({analysis.duplicateGroups.length})
          </h3>
          {analysis.duplicateGroups.length === 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-sm font-medium text-emerald-800">
              No duplicate files found in the current selection.
            </div>
          ) : (
            <div className="space-y-2">
              {analysis.duplicateGroups.map((group) => (
                <div
                  key={group.fullKey}
                  className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-amber-900 break-all">{group.key}</span>
                    <span className="text-xs font-extrabold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                      {group.count} copies
                    </span>
                  </div>
                  <p className="text-xs text-slate-700">{group.items.join(' • ')}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Report' : 'Copy Report'}
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download CSV
          </button>
        </div>
      </div>
    </div>
  );
};
