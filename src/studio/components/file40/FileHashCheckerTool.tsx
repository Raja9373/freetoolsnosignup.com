import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Fingerprint, ShieldAlert, ShieldCheck, Upload } from 'lucide-react';
import {
  computeBufferHashHex,
  copyTextToClipboard,
  downloadTextFile,
  formatBytes,
} from './file40Export';

interface FileHashResult {
  fileName: string;
  fileSize: number;
  sha256: string;
  sha1: string;
}

export const FileHashCheckerTool: React.FC = () => {
  const [hashResult, setHashResult] = useState<FileHashResult | null>(null);
  const [expectedHash, setExpectedHash] = useState<string>('');
  const [computing, setComputing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<'sha256' | 'sha1' | 'report' | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setComputing(true);
    setErrorMsg(null);
    setCopiedKey(null);

    try {
      const buffer = await file.arrayBuffer();
      const [sha256, sha1] = await Promise.all([
        computeBufferHashHex(buffer, 'SHA-256'),
        computeBufferHashHex(buffer, 'SHA-1'),
      ]);
      setHashResult({
        fileName: file.name,
        fileSize: file.size,
        sha256,
        sha1,
      });
    } catch {
      setErrorMsg('Failed to compute cryptographic hashes via Web Crypto API.');
    } finally {
      setComputing(false);
    }
  };

  const compareStatus = useMemo(() => {
    const pasted = expectedHash.trim().toLowerCase().replace(/\s+/g, '');
    if (!hashResult || !pasted) return null;
    if (pasted === hashResult.sha256.toLowerCase()) {
      return { matched: true, algo: 'SHA-256' };
    }
    if (pasted === hashResult.sha1.toLowerCase()) {
      return { matched: true, algo: 'SHA-1' };
    }
    return { matched: false, algo: null };
  }, [hashResult, expectedHash]);

  const reportText = useMemo(() => {
    if (!hashResult) return '';
    return [
      'File Cryptographic Hash Report (Web Crypto API)',
      '===============================================',
      `File Name: ${hashResult.fileName}`,
      `File Size: ${formatBytes(hashResult.fileSize)} (${hashResult.fileSize} bytes)`,
      `SHA-256: ${hashResult.sha256}`,
      `SHA-1:   ${hashResult.sha1}`,
      compareStatus
        ? `Comparison: ${compareStatus.matched ? `MATCH (${compareStatus.algo})` : 'MISMATCH'}`
        : 'Comparison: Not compared',
    ].join('\n');
  }, [hashResult, compareStatus]);

  const handleCopy = async (key: 'sha256' | 'sha1' | 'report', value: string) => {
    if (!value) return;
    const ok = await copyTextToClipboard(value);
    if (ok) setCopiedKey(key);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('file-hash-report.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Fingerprint className="w-5 h-5 text-indigo-600" />
            File Hash Checker (SHA-256 & SHA-1 via Web Crypto)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compute authentic SHA-256 and SHA-1 checksums locally in your browser and verify integrity against an expected hash.
          </p>
        </div>

        <label
          htmlFor="hash-file-upload"
          className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-6 cursor-pointer hover:bg-indigo-50 transition-colors"
        >
          <Upload className="w-7 h-7 text-indigo-600 mb-2" />
          <span className="text-sm font-bold text-indigo-900">
            {computing ? 'Computing SHA-256 & SHA-1...' : 'Click to Upload Any File'}
          </span>
          <span className="text-xs text-slate-500 mt-1">Processed locally via crypto.subtle.digest — zero server upload</span>
          <input
            id="hash-file-upload"
            type="file"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>

        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {errorMsg}
          </div>
        )}

        {hashResult && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-semibold uppercase text-slate-500">File Name</p>
                <p className="text-sm font-bold text-slate-900 mt-1 break-all">{hashResult.fileName}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-semibold uppercase text-slate-500">File Size</p>
                <p className="text-lg font-extrabold text-slate-900 mt-1">
                  {formatBytes(hashResult.fileSize)} <span className="text-xs font-mono text-slate-500">({hashResult.fileSize.toLocaleString()} bytes)</span>
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-indigo-700">SHA-256 Checksum</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('sha256', hashResult.sha256)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:underline"
                  >
                    {copiedKey === 'sha256' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === 'sha256' ? 'Copied' : 'Copy SHA-256'}
                  </button>
                </div>
                <p className="font-mono text-xs break-all text-slate-900 bg-white border border-slate-200 rounded-lg p-2.5">
                  {hashResult.sha256}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-slate-700">SHA-1 Checksum</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('sha1', hashResult.sha1)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:underline"
                  >
                    {copiedKey === 'sha1' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === 'sha1' ? 'Copied' : 'Copy SHA-1'}
                  </button>
                </div>
                <p className="font-mono text-xs break-all text-slate-900 bg-white border border-slate-200 rounded-lg p-2.5">
                  {hashResult.sha1}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="expected-hash-input" className="block text-xs font-semibold uppercase text-slate-600">
                Compare With Expected Hash (Paste SHA-256 or SHA-1)
              </label>
              <input
                id="expected-hash-input"
                type="text"
                value={expectedHash}
                onChange={(e) => setExpectedHash(e.target.value)}
                placeholder="Paste checksum here to verify match..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-xs sm:text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              {compareStatus && (
                <div
                  className={`rounded-xl border px-4 py-3 text-sm font-bold flex items-center gap-2 ${
                    compareStatus.matched
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-rose-200 bg-rose-50 text-rose-800'
                  }`}
                >
                  {compareStatus.matched ? (
                    <>
                      <ShieldCheck className="w-5 h-5 text-emerald-600" />
                      MATCH — Pasted checksum matches {compareStatus.algo} exactly!
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="w-5 h-5 text-rose-600" />
                      MISMATCH — Pasted checksum does not match SHA-256 or SHA-1.
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => handleCopy('report', reportText)}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {copiedKey === 'report' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedKey === 'report' ? 'Copied Report' : 'Copy Full Report'}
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
