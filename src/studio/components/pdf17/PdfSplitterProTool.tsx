import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FolderArchive,
  Loader2,
  Scissors,
  Upload,
} from 'lucide-react';
import {
  formatFileSize,
  renderPdfThumbnails,
  splitPdfPro,
  triggerBlobDownload,
  type PdfPagePreview,
  type SplitPdfProResult,
} from '../../engines/pdfBatch17Engine';

export const PdfSplitterProTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [previews, setPreviews] = useState<PdfPagePreview[]>([]);
  const [mode, setMode] = useState<'every-n' | 'ranges' | 'each'>('every-n');
  const [everyN, setEveryN] = useState(2);
  const [rangesText, setRangesText] = useState('1-2, 3-4');
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SplitPdfProResult | null>(null);

  const loadPdf = async (selected: File | undefined) => {
    if (!selected) return;
    setError(null);
    setResult(null);
    setIsLoading(true);
    try {
      const rendered = await renderPdfThumbnails(selected, 24, 0.35);
      setFile(selected);
      setTotalPages(rendered.totalPages);
      setPreviews(rendered.previews);
      if (rendered.totalPages >= 4) {
        const mid = Math.ceil(rendered.totalPages / 2);
        setRangesText(`1-${mid}, ${mid + 1}-${rendered.totalPages}`);
      } else {
        setRangesText(`1-${rendered.totalPages}`);
      }
      setEveryN(Math.max(1, Math.min(2, rendered.totalPages)));
    } catch {
      setError('Could not open this PDF. Make sure it is a valid, unencrypted PDF file.');
    } finally {
      setIsLoading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleSplit = async () => {
    if (!file) {
      setError('Upload a PDF file first.');
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const res = await splitPdfPro(file, mode, { rangesText, everyN });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Split failed.');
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
          {file ? `${file.name} (${totalPages} pages)` : 'Drop a PDF file here or click to upload'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Split by custom page ranges or every N pages and download all parts as a ZIP archive
        </p>
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 text-xs text-[#0A1633]/70">
          <Loader2 className="w-4 h-4 animate-spin text-[#7C3AED]" />
          <span>Rendering page thumbnails with PDF.js...</span>
        </div>
      )}

      {previews.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {previews.slice(0, 12).map((p) => (
            <div key={p.pageNumber} className="rounded-lg border border-[#0A1633]/12 bg-[#FAF8F3] p-1.5 text-center">
              <img src={p.dataUrl} alt={`Page ${p.pageNumber}`} className="w-full h-24 object-contain bg-white rounded" />
              <span className="mt-1 block text-[11px] font-semibold text-[#0A1633]/75">Page {p.pageNumber}</span>
            </div>
          ))}
        </div>
      )}

      {file && (
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'every-n', label: 'Split Every N Pages' },
                { id: 'ranges', label: 'By Page Ranges' },
                { id: 'each', label: 'Separate Every Page' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setMode(opt.id);
                  setResult(null);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                  mode === opt.id
                    ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {mode === 'every-n' && (
            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Pages per split PDF (1–{Math.max(1, totalPages)})</span>
              <input
                type="number"
                min={1}
                max={Math.max(1, totalPages)}
                value={everyN}
                onChange={(e) => setEveryN(Math.max(1, Number(e.target.value) || 1))}
                className="mt-1.5 w-36 h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
          )}

          {mode === 'ranges' && (
            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Page Ranges (comma-separated, e.g. 1-2, 3-4)</span>
              <input
                type="text"
                value={rangesText}
                onChange={(e) => setRangesText(e.target.value)}
                placeholder="1-2, 3-4"
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
              />
            </label>
          )}
        </div>
      )}

      <button
        type="button"
        disabled={!file || isProcessing}
        onClick={() => void handleSplit()}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer transition-colors"
      >
        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Scissors className="w-4 h-4 text-[#E5C158]" />}
        <span>{isProcessing ? 'Splitting PDF...' : 'Split PDF & Package ZIP'}</span>
      </button>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      {result && (
        <div className="rounded-xl border border-[#7C3AED]/25 bg-[#FAF8F3] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-[#0A1633]">
                  Created {result.parts.length} PDF file{result.parts.length === 1 ? '' : 's'}
                </p>
                <p className="text-xs text-[#0A1633]/70">
                  Archive: {result.zipFilename} ({formatFileSize(result.zipBlob.size)})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerBlobDownload(result.zipBlob, result.zipFilename)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer"
            >
              <FolderArchive className="w-4 h-4" />
              <span>Download All as ZIP</span>
            </button>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {result.parts.map((part) => (
              <li
                key={part.name}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#0A1633]/10 bg-white px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#0A1633] truncate">{part.name}</p>
                  <p className="text-[#0A1633]/60">
                    {part.pagesLabel} • {formatFileSize(part.bytes)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => triggerBlobDownload(part.blob, part.name)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#0A1633] text-white font-semibold shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
