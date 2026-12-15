import React, { useState } from 'react';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Check, Copy, Download, FileLock2, Lock, ShieldCheck, Unlock, Upload } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, formatBytes } from './file40Export';

type PdfProtectionStatus = 'not-protected' | 'protected' | 'invalid';

interface PdfCheckResult {
  fileName: string;
  fileSize: number;
  status: PdfProtectionStatus;
  pageCount: number | null;
  detail: string;
}

let pdfjsCache: Promise<typeof import('pdfjs-dist')> | null = null;

async function loadPdfJs() {
  if (!pdfjsCache) {
    pdfjsCache = import('pdfjs-dist');
  }
  const lib = await pdfjsCache;
  if (typeof window !== 'undefined' && lib.GlobalWorkerOptions) {
    lib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
  }
  return lib;
}

export const PdfPasswordCheckerTool: React.FC = () => {
  const [result, setResult] = useState<PdfCheckResult | null>(null);
  const [checking, setChecking] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setChecking(true);
    setCopied(false);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const data = new Uint8Array(arrayBuffer);
      const pdfjsLib = await loadPdfJs();
      const loadingTask = pdfjsLib.getDocument({ data });

      try {
        const doc = await loadingTask.promise;
        const pageCount = doc.numPages;
        try {
          await loadingTask.destroy();
        } catch {
          // ignore cleanup error
        }
        setResult({
          fileName: file.name,
          fileSize: file.size,
          status: 'not-protected',
          pageCount,
          detail: `Opened cleanly without a password. Verified ${pageCount} page${pageCount === 1 ? '' : 's'}.`,
        });
      } catch (err: unknown) {
        const errObj = err as { name?: string; code?: number; message?: string };
        const msg = (errObj?.message || '').toLowerCase();
        const isPasswordError =
          errObj?.name === 'PasswordException' ||
          errObj?.code === 1 ||
          errObj?.code === 2 ||
          msg.includes('password');

        if (isPasswordError) {
          setResult({
            fileName: file.name,
            fileSize: file.size,
            status: 'protected',
            pageCount: null,
            detail: 'This PDF requires an open/user password before its pages can be viewed.',
          });
        } else {
          setResult({
            fileName: file.name,
            fileSize: file.size,
            status: 'invalid',
            pageCount: null,
            detail: 'Could not parse this file as a standard PDF document.',
          });
        }
      }
    } catch {
      setResult({
        fileName: file.name,
        fileSize: file.size,
        status: 'invalid',
        pageCount: null,
        detail: 'Unable to read the selected file.',
      });
    } finally {
      setChecking(false);
    }
  };

  const buildReport = () => {
    if (!result) return '';
    const statusLabel =
      result.status === 'not-protected'
        ? 'Not Protected (Opens Without Password)'
        : result.status === 'protected'
          ? 'Protected (Needs Password)'
          : 'Unreadable / Invalid PDF';
    return [
      'PDF Password Protection Check Report',
      '====================================',
      `File Name: ${result.fileName}`,
      `File Size: ${formatBytes(result.fileSize)} (${result.fileSize} bytes)`,
      `Protection Status: ${statusLabel}`,
      `Page Count: ${result.pageCount !== null ? result.pageCount : 'Unavailable (locked or unreadable)'}`,
      `Details: ${result.detail}`,
      'Note: Detection only via browser PDF.js — no password cracking or server upload.',
    ].join('\n');
  };

  const handleCopy = async () => {
    const txt = buildReport();
    if (!txt) return;
    const ok = await copyTextToClipboard(txt);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    const txt = buildReport();
    if (!txt) return;
    downloadTextFile('pdf-password-check-report.txt', txt);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileLock2 className="w-5 h-5 text-indigo-600" />
            PDF Password Protection Checker
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload a PDF to test locally via PDF.js whether it opens freely or requires a password. Detection only — never cracks or bypasses passwords.
          </p>
        </div>

        <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-2.5 text-xs font-medium text-indigo-900 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
          100% client-side check: Your PDF stays strictly inside your browser and is only tested for password protection status.
        </div>

        <label
          htmlFor="pdf-pwd-upload"
          className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-6 cursor-pointer hover:bg-indigo-50 transition-colors"
        >
          <Upload className="w-7 h-7 text-indigo-600 mb-2" />
          <span className="text-sm font-bold text-indigo-900">
            {checking ? 'Checking PDF via PDF.js...' : 'Click to Upload a PDF File'}
          </span>
          <span className="text-xs text-slate-500 mt-1">Checks open-password lock & page count locally</span>
          <input
            id="pdf-pwd-upload"
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleUpload}
            className="sr-only"
          />
        </label>

        {result && (
          <div className="space-y-4">
            <div
              className={`rounded-2xl border p-5 flex items-start gap-3.5 ${
                result.status === 'not-protected'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : result.status === 'protected'
                    ? 'border-amber-200 bg-amber-50 text-amber-900'
                    : 'border-rose-200 bg-rose-50 text-rose-900'
              }`}
            >
              {result.status === 'not-protected' ? (
                <Unlock className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <Lock className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <p className="text-base font-extrabold">
                  {result.status === 'not-protected'
                    ? 'Not Protected (No Open Password Required)'
                    : result.status === 'protected'
                      ? 'Protected (Needs Password)'
                      : 'Invalid or Unreadable PDF'}
                </p>
                <p className="text-xs font-medium">{result.detail}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-semibold uppercase text-slate-500">File Name</p>
                <p className="text-sm font-bold text-slate-900 mt-1 break-all">{result.fileName}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-semibold uppercase text-slate-500">File Size</p>
                <p className="text-xl font-extrabold text-slate-900 mt-1">{formatBytes(result.fileSize)}</p>
              </div>
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5">
                <p className="text-xs font-semibold uppercase text-indigo-700">Page Count</p>
                <p className="text-xl font-extrabold text-indigo-950 mt-1">
                  {result.pageCount !== null ? result.pageCount : 'Locked / N/A'}
                </p>
              </div>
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
                onClick={handleDownload}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Download className="w-4 h-4" />
                Download .txt
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
