import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileDown,
  FileText,
  Loader2,
  Upload,
} from 'lucide-react';
import {
  CompressionQuality,
  compressPdfReal,
  CompressPdfResult,
  formatFileSize,
  inspectPdfFile,
  triggerBlobDownload,
} from '../../engines/pdfBatch2Engine';

const QUALITY_OPTIONS: Array<{
  id: CompressionQuality;
  label: string;
  subtitle: string;
}> = [
  {
    id: 'high',
    label: 'High Quality',
    subtitle: 'Crisp text & sharp images — gentle file size reduction',
  },
  {
    id: 'medium',
    label: 'Medium (Recommended)',
    subtitle: 'Best balance of sharp readability and strong compression',
  },
  {
    id: 'low',
    label: 'Low (Max Compression)',
    subtitle: 'Smallest file size for email attachments & upload limits',
  },
];

export const CompressPdfTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [quality, setQuality] = useState<CompressionQuality>('medium');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CompressPdfResult | null>(null);

  const handleFile = async (incoming: File) => {
    setError(null);
    setResult(null);
    if (incoming.type !== 'application/pdf' && !incoming.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a valid PDF (.pdf) file.');
      return;
    }
    setFile(incoming);
    setPageCount(null);
    try {
      const meta = await inspectPdfFile(incoming);
      setPageCount(meta.pageCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to inspect this PDF.');
      setFile(null);
    }
  };

  const handleCompress = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setProgress(null);
    try {
      const res = await compressPdfReal(file, quality, (current, total) => {
        setProgress({ current, total });
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF compression failed.');
    } finally {
      setProcessing(false);
      setProgress(null);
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
          {file ? file.name : 'Upload a PDF to Compress'}
        </h3>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          {file
            ? `${formatFileSize(file.size)}${pageCount !== null ? ` · ${pageCount} ${pageCount === 1 ? 'page' : 'pages'}` : ''}`
            : 'Reduce PDF file size while keeping text readable and crisp — 100% locally in your browser.'}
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
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div>
            <h4 className="text-sm font-bold text-[#0A1633]">Compression Quality</h4>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {QUALITY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setQuality(opt.id);
                    setResult(null);
                  }}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    quality === opt.id
                      ? 'border-[#0A1633] bg-[#0A1633]/5 ring-1 ring-[#0A1633]'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-bold text-[#0A1633]">{opt.label}</p>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{opt.subtitle}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <span className="text-xs text-slate-500 tabular-nums">
              {progress
                ? `Optimizing page ${progress.current} of ${progress.total}...`
                : `Original size: ${formatFileSize(file.size)}`}
            </span>
            <button
              type="button"
              disabled={processing}
              onClick={handleCompress}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  Compressing...
                </>
              ) : (
                <>
                  <FileDown className="h-4 w-4 text-[#C9A227]" />
                  Compress PDF
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      {result && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              <div>
                <h4 className="text-base font-bold text-[#0A1633]">PDF Compression Complete</h4>
                <p className="text-sm text-slate-700">
                  {result.filename} ({result.pageCount} {result.pageCount === 1 ? 'page' : 'pages'})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerBlobDownload(result.blob, result.filename)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C9A227] px-5 py-2.5 text-sm font-bold text-[#0A1633] hover:bg-[#b8921f]"
            >
              <Download className="h-4 w-4" />
              Download Compressed PDF
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Before Size</p>
              <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">
                {formatFileSize(result.beforeBytes)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">After Size</p>
              <p className="mt-1 text-xl font-extrabold text-[#0A1633] tabular-nums">
                {formatFileSize(result.afterBytes)}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Saved</p>
              <p className="mt-1 text-xl font-extrabold text-emerald-600 tabular-nums">
                {result.savedPct}%
              </p>
              <p className="text-xs text-slate-500 tabular-nums">
                {result.savedBytes > 0 ? `Reduced by ${formatFileSize(result.savedBytes)}` : 'Already optimized'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
