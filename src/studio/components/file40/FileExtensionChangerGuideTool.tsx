import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, Download, FileType, Upload } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadBlobFile,
  downloadTextFile,
  formatBytes,
  splitFileNameExt,
} from './file40Export';

interface CompatibilityRow {
  pair: string;
  safety: 'Safe' | 'Unsafe';
  explanation: string;
}

const EXTENSION_SAFETY_TABLE: CompatibilityRow[] = [
  { pair: '.txt ↔ .log / .md / .csv', safety: 'Safe', explanation: 'All are plain UTF-8 text files; renaming changes how editors open them without corrupting text.' },
  { pair: '.htm ↔ .html', safety: 'Safe', explanation: 'Identical HTML markup format; only the filename suffix differs.' },
  { pair: '.jpeg ↔ .jpg', safety: 'Safe', explanation: 'Both refer to the exact same JPEG image standard.' },
  { pair: '.yml ↔ .yaml', safety: 'Safe', explanation: 'Both are standard YAML plain-text configuration files.' },
  { pair: '.jpg → .png (or .webp)', safety: 'Unsafe', explanation: 'Different binary compression codecs. Renaming does NOT convert pixels—use a real Image Converter.' },
  { pair: '.docx → .pdf', safety: 'Unsafe', explanation: 'DOCX is a zipped XML archive while PDF is a fixed-layout binary format. Renaming breaks the file.' },
  { pair: '.mp4 → .mp3', safety: 'Unsafe', explanation: 'Video container bytes cannot become an MP3 audio stream by renaming alone.' },
  { pair: '.xlsx → .csv', safety: 'Unsafe', explanation: 'XLSX is binary zipped XML; renaming to .csv yields unreadable gibberish.' },
];

const SAFE_TEXT_EXTS = new Set(['txt', 'log', 'md', 'csv', 'json', 'xml', 'html', 'htm', 'yml', 'yaml', 'ini']);
const JPEG_EXTS = new Set(['jpg', 'jpeg']);

export const FileExtensionChangerGuideTool: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [newExtInput, setNewExtInput] = useState<string>('txt');
  const [copied, setCopied] = useState<boolean>(false);

  const fileInfo = useMemo(() => {
    if (!selectedFile) return null;
    const { base, ext } = splitFileNameExt(selectedFile.name);
    const currentExt = ext.replace(/^\./, '').toLowerCase() || '(none)';
    const cleanedNewExt = newExtInput.trim().replace(/^\.+/, '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    const renamedFileName = cleanedNewExt ? `${base}.${cleanedNewExt}` : base;

    const isSame = currentExt === cleanedNewExt;
    const isSafePair =
      isSame ||
      (SAFE_TEXT_EXTS.has(currentExt) && SAFE_TEXT_EXTS.has(cleanedNewExt)) ||
      (JPEG_EXTS.has(currentExt) && JPEG_EXTS.has(cleanedNewExt));

    return {
      base,
      currentExt,
      cleanedNewExt,
      renamedFileName,
      isSafePair,
    };
  }, [selectedFile, newExtInput]);

  const guideText = useMemo(() => {
    const header = [
      'File Extension Renaming Guide (Safe vs Unsafe)',
      '==============================================',
      'IMPORTANT: Changing a file extension ONLY changes the filename label.',
      'It NEVER converts the internal binary format of a file.',
      '',
    ];
    if (fileInfo && selectedFile) {
      header.push(
        `Selected File: ${selectedFile.name} (${formatBytes(selectedFile.size)})`,
        `Current Extension: .${fileInfo.currentExt}`,
        `New Extension Preview: ${fileInfo.renamedFileName}`,
        `Assessment: ${fileInfo.isSafePair ? 'Likely Safe (compatible family)' : 'Caution — Renaming does NOT convert file format!'}`,
        '',
      );
    }
    header.push('Safe vs Unsafe Reference Table:');
    EXTENSION_SAFETY_TABLE.forEach((row) => {
      header.push(`- [${row.safety.toUpperCase()}] ${row.pair}: ${row.explanation}`);
    });
    return header.join('\n');
  }, [fileInfo, selectedFile]);

  const handleSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    e.target.value = '';
    if (!f) return;
    setSelectedFile(f);
    const { ext } = splitFileNameExt(f.name);
    const cleanExt = ext.replace(/^\./, '').toLowerCase();
    setNewExtInput(cleanExt === 'jpeg' ? 'jpg' : cleanExt === 'txt' ? 'md' : cleanExt || 'txt');
    setCopied(false);
  };

  const handleDownloadRenamed = () => {
    if (!selectedFile || !fileInfo) return;
    // Same exact bytes wrapped in a Blob, downloaded with the new filename
    const sameBytesBlob = new Blob([selectedFile], { type: 'application/octet-stream' });
    downloadBlobFile(fileInfo.renamedFileName, sameBytesBlob);
  };

  const handleCopyGuide = async () => {
    const ok = await copyTextToClipboard(guideText);
    if (ok) setCopied(true);
  };

  const handleDownloadGuide = () => {
    downloadTextFile('file-extension-guide.txt', guideText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileType className="w-5 h-5 text-indigo-600" />
            File Extension Changer & Safety Guide
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Inspect a file&apos;s current extension, check whether renaming is safe, and download a renamed copy (same exact bytes, new name) locally in your browser.
          </p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            Important: Renaming a file extension keeps the exact same bytes and does <strong>not</strong> convert the file format. Only change extensions between compatible formats (e.g. .txt ↔ .md or .jpeg ↔ .jpg).
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <label
            htmlFor="ext-file-upload"
            className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-5 cursor-pointer hover:bg-indigo-50 transition-colors"
          >
            <Upload className="w-6 h-6 text-indigo-600 mb-1.5" />
            <span className="text-sm font-bold text-indigo-900">
              {selectedFile ? selectedFile.name : 'Select Any Local File'}
            </span>
            <span className="text-xs text-slate-500 mt-0.5">
              {selectedFile ? formatBytes(selectedFile.size) : 'Stays 100% inside your browser'}
            </span>
            <input
              id="ext-file-upload"
              type="file"
              onChange={handleSelectFile}
              className="sr-only"
            />
          </label>

          <div>
            <label htmlFor="ext-new-input" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              New Extension (without dot)
            </label>
            <input
              id="ext-new-input"
              type="text"
              value={newExtInput}
              onChange={(e) => {
                setNewExtInput(e.target.value);
                setCopied(false);
              }}
              placeholder="e.g. txt, md, jpg, html"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {['txt', 'md', 'csv', 'json', 'html', 'jpg', 'log'].map((ext) => (
                <button
                  key={ext}
                  type="button"
                  onClick={() => setNewExtInput(ext)}
                  className="px-2 py-0.5 rounded-md border border-slate-200 bg-slate-50 font-mono text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  .{ext}
                </button>
              ))}
            </div>
          </div>
        </div>

        {fileInfo && selectedFile && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Current Extension</p>
                <p className="text-base font-mono font-extrabold text-slate-900 mt-0.5">.{fileInfo.currentExt}</p>
              </div>
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3">
                <p className="text-[11px] font-semibold uppercase text-indigo-700">Rename Preview (Same Bytes)</p>
                <p className="text-sm font-mono font-extrabold text-indigo-950 mt-0.5 break-all">
                  {fileInfo.renamedFileName}
                </p>
              </div>
            </div>

            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                fileInfo.isSafePair
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-rose-200 bg-rose-50 text-rose-800'
              }`}
            >
              {fileInfo.isSafePair
                ? 'Compatible text/alias family detected — renaming the extension is generally safe.'
                : 'Warning: Different file format family! Downloading with this new extension keeps the original bytes unchanged and will NOT convert the file format.'}
            </div>

            <button
              type="button"
              onClick={handleDownloadRenamed}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Download className="w-4 h-4" />
              Download Renamed File ({fileInfo.renamedFileName})
            </button>
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopyGuide}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Guide' : 'Copy Safety Guide'}
          </button>
          <button
            type="button"
            onClick={handleDownloadGuide}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download Guide .txt
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 mb-3">Safe vs Unsafe Extension Renames Reference</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Extension Change</th>
                <th className="py-2.5 px-3 font-semibold w-24">Safety</th>
                <th className="py-2.5 px-3 font-semibold">Why</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {EXTENSION_SAFETY_TABLE.map((row) => (
                <tr key={row.pair} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono text-xs font-bold text-slate-900">{row.pair}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-xs font-bold ${
                        row.safety === 'Safe'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {row.safety}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-xs text-slate-600">{row.explanation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
