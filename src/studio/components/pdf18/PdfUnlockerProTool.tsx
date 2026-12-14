import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Loader2,
  ShieldAlert,
  Unlock,
  Upload,
} from 'lucide-react';
import {
  formatFileSize,
  inspectOwnerLockPro,
  renderPdfThumbnails,
  triggerBlobDownload,
  unlockOwnerLockedPdfPro,
  type OwnerUnlockInspection,
  type OwnerUnlockPdfResult,
} from '../../engines/pdfBatch18Engine';

export const PdfUnlockerProTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [inspection, setInspection] = useState<OwnerUnlockInspection | null>(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [unlockedThumb, setUnlockedThumb] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OwnerUnlockPdfResult | null>(null);

  const loadPdf = async (selected: File | undefined) => {
    if (!selected) return;
    setError(null);
    setResult(null);
    setUnlockedThumb(null);
    setFile(selected);
    try {
      const info = await inspectOwnerLockPro(selected);
      setInspection(info);
    } catch {
      setInspection({ isEncrypted: true, canOpenWithoutPassword: false, pageCount: 0 });
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleUnlock = async () => {
    if (!file) {
      setError('Upload a restricted or owner-locked PDF first.');
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const res = await unlockOwnerLockedPdfPro(file, password);
      setResult(res);
      try {
        const unlockedFile = new File([res.blob], res.filename, { type: 'application/pdf' });
        const rendered = await renderPdfThumbnails(unlockedFile, 1, 0.38);
        setUnlockedThumb(rendered.previews[0]?.dataUrl || null);
      } catch {
        setUnlockedThumb(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to unlock this PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={(e) => void loadPdf(e.target.files?.[0])}
        className="hidden"
      />

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void loadPdf(e.dataTransfer.files?.[0]);
        }}
        className="rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3]/75 hover:border-[#7C3AED]/60 p-7 text-center cursor-pointer transition-colors"
      >
        <div className="w-12 h-12 mx-auto rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
          <Upload className="w-6 h-6" />
        </div>
        <p className="mt-3 font-display font-bold text-base text-[#0A1633]">
          {file ? `${file.name} (${formatFileSize(file.size)})` : 'Drop an owner-locked or restricted PDF here'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Remove print, copy, and edit owner restrictions or unlock password-protected PDFs locally in your browser
        </p>
      </div>

      {file && inspection && (
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
          <div className="flex items-start gap-2 text-xs font-semibold text-[#0A1633]">
            <ShieldAlert className="w-4 h-4 text-[#C9A227] shrink-0 mt-0.5" />
            <span>
              {inspection.canOpenWithoutPassword
                ? inspection.isEncrypted
                  ? 'Owner-restricted PDF detected (opens without open password). You can strip restrictions directly or supply the owner password below.'
                  : 'PDF loaded cleanly. Click Unlock below to rebuild an unrestricted clean PDF copy.'
                : 'User open password required. Enter the document open or owner password below to decrypt.'}
            </span>
          </div>

          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">
              PDF Password {inspection.canOpenWithoutPassword ? '(Optional for owner-locked PDFs)' : '(Required)'}
            </span>
            <div className="mt-1.5 relative flex items-center">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setResult(null);
                }}
                placeholder="Enter open or owner password"
                className="w-full h-10 pl-3 pr-10 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2.5 text-[#0A1633]/60 hover:text-[#0A1633] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </label>
        </div>
      )}

      <button
        type="button"
        disabled={!file || isProcessing}
        onClick={() => void handleUnlock()}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer transition-colors"
      >
        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Unlock className="w-4 h-4 text-[#E5C158]" />}
        <span>{isProcessing ? 'Unlocking PDF...' : 'Unlock Owner Restrictions & Save PDF'}</span>
      </button>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      {result && (
        <div className="rounded-xl border border-[#7C3AED]/25 bg-[#FAF8F3] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {unlockedThumb && (
              <img
                src={unlockedThumb}
                alt="Unlocked PDF Page 1"
                className="w-14 h-20 object-contain rounded border border-[#0A1633]/15 bg-white"
              />
            )}
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-[#0A1633]">{result.filename}</p>
                <p className="text-xs text-[#0A1633]/70">
                  {result.methodSummary} • {result.pageCount} page(s) ({formatFileSize(result.totalBytes)})
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => triggerBlobDownload(result.blob, result.filename)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Unlocked PDF</span>
          </button>
        </div>
      )}
    </div>
  );
};
