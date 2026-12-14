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
  inspectPdfFile,
  renderPdfThumbnails,
  triggerBlobDownload,
  unlockPdfWithPassword,
  type UnlockPdfProResult,
} from '../../engines/pdfBatch17Engine';

export const PdfPasswordRemoverTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isEncrypted, setIsEncrypted] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [unlockedThumb, setUnlockedThumb] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UnlockPdfProResult | null>(null);

  const loadPdf = async (selected: File | undefined) => {
    if (!selected) return;
    setError(null);
    setResult(null);
    setUnlockedThumb(null);
    setFile(selected);
    try {
      const info = await inspectPdfFile(selected);
      setIsEncrypted(info.isEncrypted);
    } catch {
      setIsEncrypted(true);
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleUnlock = async () => {
    if (!file) {
      setError('Upload a password-protected PDF first.');
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const res = await unlockPdfWithPassword(file, password);
      setResult(res);
      try {
        const unlockedFile = new File([res.blob], res.filename, { type: 'application/pdf' });
        const rendered = await renderPdfThumbnails(unlockedFile, 1, 0.38);
        setUnlockedThumb(rendered.previews[0]?.dataUrl || null);
      } catch {
        setUnlockedThumb(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to unlock PDF.');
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
          {file ? `${file.name} (${formatFileSize(file.size)})` : 'Drop a locked PDF file here or click to upload'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Remove password protection cleanly in your browser using the PDF password
        </p>
      </div>

      {file && (
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
          {isEncrypted && (
            <div className="flex items-center gap-2 text-xs font-semibold text-[#9A7812]">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Password protection detected — enter the current password below to unlock.</span>
            </div>
          )}

          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">Current PDF Password</span>
            <div className="mt-1.5 relative flex items-center">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setResult(null);
                }}
                placeholder="Enter password to remove lock"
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
        <span>{isProcessing ? 'Removing Password...' : 'Remove Password & Unlock PDF'}</span>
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
                alt="Unlocked PDF preview"
                className="w-14 h-20 object-contain rounded border border-[#0A1633]/15 bg-white"
              />
            )}
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-[#0A1633]">{result.filename}</p>
                <p className="text-xs text-[#0A1633]/70">
                  Unlocked {result.pageCount} page(s) • {formatFileSize(result.totalBytes)}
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
