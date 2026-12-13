import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  Lock,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  formatFileSize,
  inspectPdfFile,
  protectPdfReal,
  ProtectPdfResult,
  triggerBlobDownload,
} from '../../engines/pdfBatch2Engine';

export const ProtectPdfTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [allowPrinting, setAllowPrinting] = useState(true);
  const [allowCopying, setAllowCopying] = useState(false);
  const [allowModifying, setAllowModifying] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProtectPdfResult | null>(null);

  const handleFile = async (incoming: File) => {
    setError(null);
    setResult(null);
    if (incoming.type !== 'application/pdf' && !incoming.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a valid PDF (.pdf) document.');
      return;
    }
    setFile(incoming);
    setPageCount(null);
    try {
      const meta = await inspectPdfFile(incoming);
      setPageCount(meta.pageCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read this PDF file.');
      setFile(null);
    }
  };

  const handleProtect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    if (password.trim().length < 3) {
      setError('Please enter a password with at least 3 characters.');
      return;
    }
    if (confirmPassword && password !== confirmPassword) {
      setError('Passwords do not match. Please verify both fields.');
      return;
    }

    setProcessing(true);
    setError(null);
    setResult(null);
    try {
      const res = await protectPdfReal(file, {
        userPassword: password,
        allowPrinting,
        allowCopying,
        allowModifying,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to encrypt PDF.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) void handleFile(f);
        }}
        className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center transition-colors hover:border-[#0A1633]/40"
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
            e.target.value = '';
          }}
        />
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0A1633] text-[#C9A227]">
          <Upload className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-[#0A1633]">
          {file ? file.name : 'Upload PDF to Encrypt with Password'}
        </h3>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          {file
            ? `${formatFileSize(file.size)}${pageCount !== null ? ` · ${pageCount} ${pageCount === 1 ? 'page' : 'pages'}` : ''}`
            : 'Lock your PDF with real ISO 32000-2 AES-256 encryption. Any viewer will require your password to open.'}
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#142652]"
        >
          <FileText className="h-4 w-4 text-[#C9A227]" />
          {file ? 'Choose Another PDF' : 'Select PDF File'}
        </button>
      </div>

      {file && (
        <form onSubmit={handleProtect} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="protect-pdf-password" className="block text-sm font-bold text-[#0A1633]">
                Set Open Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="protect-pdf-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  placeholder="Enter strong password"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-10 text-sm font-medium text-slate-900 focus:border-[#7C3AED] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0A1633]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="protect-pdf-confirm" className="block text-sm font-bold text-[#0A1633]">
                Confirm Password
              </label>
              <input
                id="protect-pdf-confirm"
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setError(null);
                }}
                placeholder="Re-enter password"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Document Permissions</p>
            <div className="mt-3 flex flex-wrap gap-5">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={allowPrinting}
                  onChange={(e) => setAllowPrinting(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#0A1633]"
                />
                Allow Printing
              </label>
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={allowCopying}
                  onChange={(e) => setAllowCopying(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#0A1633]"
                />
                Allow Copying Text
              </label>
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={allowModifying}
                  onChange={(e) => setAllowModifying(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#0A1633]"
                />
                Allow Editing
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <ShieldCheck className="h-4 w-4 text-[#7C3AED]" />
              AES-256 encryption runs 100% locally in your browser
            </span>
            <button
              type="submit"
              disabled={processing}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  Encrypting PDF...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4 text-[#C9A227]" />
                  Protect PDF
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      {result && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              <div>
                <h4 className="text-base font-bold text-[#0A1633]">PDF Encrypted with {result.algorithm}</h4>
                <p className="text-sm text-slate-700 tabular-nums">
                  {result.filename} &middot; {result.pageCount} {result.pageCount === 1 ? 'page' : 'pages'} &middot;{' '}
                  {formatFileSize(result.totalBytes)} &middot; Password required to open
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerBlobDownload(result.blob, result.filename)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C9A227] px-5 py-2.5 text-sm font-bold text-[#0A1633] hover:bg-[#b8921f]"
            >
              <Download className="h-4 w-4" />
              Download Protected PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
