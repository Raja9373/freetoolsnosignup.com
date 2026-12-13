import React, { useEffect, useRef, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Download,
  FileImage,
  FileText,
  Loader2,
  Upload,
} from 'lucide-react';
import {
  formatFileSize,
  inspectPdfFile,
  pdfToJpgReal,
  PdfToJpgResult,
  triggerBlobDownload,
} from '../../engines/pdfBatch2Engine';

const DPI_PRESETS = [
  { id: 'standard', label: 'Standard (108 DPI)', scale: 1.5, quality: 0.85 },
  { id: 'hd', label: 'High HD (144 DPI)', scale: 2.0, quality: 0.92 },
  { id: 'ultra', label: 'Print Ultra (180 DPI)', scale: 2.5, quality: 0.95 },
] as const;

export const PdfToJpgTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [presetId, setPresetId] = useState<(typeof DPI_PRESETS)[number]['id']>('hd');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfToJpgResult | null>(null);

  useEffect(() => {
    return () => {
      result?.pages.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [result]);

  const handleFile = async (incoming: File) => {
    setError(null);
    result?.pages.forEach((p) => URL.revokeObjectURL(p.url));
    setResult(null);
    if (incoming.type !== 'application/pdf' && !incoming.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a valid PDF (.pdf) file.');
      return;
    }
    setFile(incoming);
    setPageCount(null);
    try {
      const meta = await inspectPdfFile(incoming);
      setPageCount(meta.pageCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read this PDF.');
      setFile(null);
    }
  };

  const handleConvert = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setProgress(null);
    const preset = DPI_PRESETS.find((p) => p.id === presetId) || DPI_PRESETS[1];
    try {
      const res = await pdfToJpgReal(
        file,
        { scale: preset.scale, quality: preset.quality },
        (current, total) => setProgress({ current, total }),
      );
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF to JPG conversion failed.');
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
          {file ? file.name : 'Upload PDF to Convert Pages to JPG'}
        </h3>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          {file
            ? `${formatFileSize(file.size)}${pageCount !== null ? ` · ${pageCount} ${pageCount === 1 ? 'page' : 'pages'}` : ''}`
            : 'Render every PDF page as a sharp, high-resolution JPG image and download all at once in a ZIP.'}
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
            <h4 className="text-sm font-bold text-[#0A1633]">Output Image Resolution</h4>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {DPI_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setPresetId(preset.id);
                    setResult(null);
                  }}
                  className={`rounded-xl border px-4 py-3 text-left transition-colors ${
                    presetId === preset.id
                      ? 'border-[#0A1633] bg-[#0A1633]/5 ring-1 ring-[#0A1633]'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-bold text-[#0A1633]">{preset.label}</p>
                  <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                    JPG Quality {Math.round(preset.quality * 100)}%
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <span className="text-xs text-slate-500 tabular-nums">
              {progress
                ? `Rendering page ${progress.current} of ${progress.total}...`
                : 'Each page becomes an individual crisp .jpg file.'}
            </span>
            <button
              type="button"
              disabled={processing}
              onClick={handleConvert}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  Converting Pages...
                </>
              ) : (
                <>
                  <FileImage className="h-4 w-4 text-[#C9A227]" />
                  Convert PDF to JPG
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
                <h4 className="text-base font-bold text-[#0A1633]">
                  {result.pages.length} JPG {result.pages.length === 1 ? 'Image' : 'Images'} Ready
                </h4>
                <p className="text-sm text-slate-700 tabular-nums">
                  {result.zipFilename} ({formatFileSize(result.zipBlob.size)})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerBlobDownload(result.zipBlob, result.zipFilename)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C9A227] px-5 py-2.5 text-sm font-bold text-[#0A1633] hover:bg-[#b8921f]"
            >
              <Archive className="h-4 w-4" />
              Download All JPGs (ZIP)
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {result.pages.map((page) => (
              <div
                key={page.pageNumber}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <div className="aspect-[3/4] bg-slate-100 p-2">
                  <img
                    src={page.url}
                    alt={`PDF Page ${page.pageNumber}`}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-3 py-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0A1633] tabular-nums">Page {page.pageNumber}</p>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      {page.width}×{page.height} &middot; {formatFileSize(page.bytes)}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Download page ${page.pageNumber} JPG`}
                    onClick={() => triggerBlobDownload(page.blob, page.filename)}
                    className="rounded-lg bg-[#0A1633] p-1.5 text-[#C9A227] hover:bg-[#142652]"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
