import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Loader2,
  Minimize2,
  Upload,
} from 'lucide-react';
import {
  compressPdfPro,
  formatFileSize,
  renderPdfThumbnails,
  triggerBlobDownload,
  type CompressPdfProResult,
  type CompressProPreset,
} from '../../engines/pdfBatch17Engine';

export const PdfCompressorProTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [preset, setPreset] = useState<CompressProPreset>('balanced');
  const [stripMetadata, setStripMetadata] = useState(true);
  const [progress, setProgress] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CompressPdfProResult | null>(null);

  const loadPdf = async (selected: File | undefined) => {
    if (!selected) return;
    setError(null);
    setResult(null);
    setFile(selected);
    try {
      const rendered = await renderPdfThumbnails(selected, 1, 0.4);
      setThumbUrl(rendered.previews[0]?.dataUrl || null);
      setPageCount(rendered.totalPages);
    } catch {
      setThumbUrl(null);
      setPageCount(0);
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleCompress = async () => {
    if (!file) {
      setError('Please upload a PDF file first.');
      return;
    }
    setError(null);
    setIsProcessing(true);
    setProgress('Compressing PDF pages & stripping metadata...');
    try {
      const res = await compressPdfPro(file, preset, stripMetadata, (cur, total) => {
        setProgress(`Compressing page ${cur} of ${total}...`);
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF compression failed.');
    } finally {
      setProgress(null);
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
          {file ? `${file.name} (${formatFileSize(file.size)})` : 'Drop a PDF file here or click to upload'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Recompress embedded PDF images, strip unused metadata, and inspect Before vs After file size
        </p>
      </div>

      {file && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
          {thumbUrl && (
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 text-center">
              <img src={thumbUrl} alt="PDF Page 1 Preview" className="mx-auto max-h-48 rounded border border-[#0A1633]/10 bg-white" />
              <p className="mt-2 text-xs font-semibold text-[#0A1633]/75">
                Page 1 of {pageCount || 1} • Before: {(file.size / 1024).toFixed(1)} KB
              </p>
            </div>
          )}

          <div className={`${thumbUrl ? 'md:col-span-2' : 'md:col-span-3'} space-y-4 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4`}>
            <p className="text-sm font-bold text-[#0A1633]">Compression Profile</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'balanced', title: 'Balanced', desc: '145% scale + JPEG 66%' },
                  { id: 'maximum', title: 'Compact Size', desc: 'Smallest KB + JPEG 44%' },
                  { id: 'lossless', title: 'Lossless Streams', desc: 'Keep exact vectors' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPreset(item.id);
                    setResult(null);
                  }}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                    preset === item.id
                      ? 'bg-[#0A1633] text-white border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  <p className={`text-xs font-bold ${preset === item.id ? 'text-[#E5C158]' : 'text-[#0A1633]'}`}>
                    {item.title}
                  </p>
                  <p className={`text-[11px] mt-0.5 ${preset === item.id ? 'text-white/80' : 'text-[#0A1633]/60'}`}>
                    {item.desc}
                  </p>
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-[#0A1633] cursor-pointer">
              <input
                type="checkbox"
                checked={stripMetadata}
                onChange={(e) => {
                  setStripMetadata(e.target.checked);
                  setResult(null);
                }}
                className="accent-[#7C3AED]"
              />
              <span className="font-medium">Strip embedded PDF metadata (Title, Author, Creator, Producer)</span>
            </label>
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={!file || isProcessing}
        onClick={() => void handleCompress()}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer transition-colors"
      >
        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Minimize2 className="w-4 h-4 text-[#E5C158]" />}
        <span>{progress || 'Compress PDF Now'}</span>
      </button>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      {result && (
        <div className="rounded-xl border border-[#7C3AED]/25 bg-[#FAF8F3] p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg bg-white border border-[#0A1633]/10 p-3">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-[#0A1633]/55">Before</p>
              <p className="text-lg font-extrabold text-[#0A1633] tabular-nums">
                {(result.beforeBytes / 1024).toFixed(1)} KB
              </p>
            </div>
            <div className="rounded-lg bg-white border border-[#0A1633]/10 p-3">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-[#0A1633]/55">After</p>
              <p className="text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {(result.afterBytes / 1024).toFixed(1)} KB
              </p>
            </div>
            <div className="rounded-lg bg-white border border-[#0A1633]/10 p-3">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-[#0A1633]/55">Size Change</p>
              <p className="text-lg font-extrabold text-[#16A34A] tabular-nums">
                {result.savedBytes >= 0 ? `-${result.savedPct}%` : 'Optimized'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#0A1633]/75">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
              <span>{result.strategyLabel}</span>
            </div>
            <button
              type="button"
              onClick={() => triggerBlobDownload(result.blob, result.filename)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Compressed PDF</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
