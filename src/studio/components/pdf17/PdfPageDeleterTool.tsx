import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  deletePdfPagesPro,
  formatFileSize,
  renderPdfThumbnails,
  triggerBlobDownload,
  type DeletePdfPagesResult,
  type PdfPagePreview,
} from '../../engines/pdfBatch17Engine';

export const PdfPageDeleterTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [previews, setPreviews] = useState<PdfPagePreview[]>([]);
  const [selectedToDelete, setSelectedToDelete] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DeletePdfPagesResult | null>(null);

  const loadPdf = async (selected: File | undefined) => {
    if (!selected) return;
    setError(null);
    setResult(null);
    setSelectedToDelete(new Set());
    setIsLoading(true);
    try {
      const rendered = await renderPdfThumbnails(selected, 48, 0.36);
      setFile(selected);
      setTotalPages(rendered.totalPages);
      setPreviews(rendered.previews);
    } catch {
      setError('Could not load pages from this PDF. Ensure it is a valid, unlocked PDF.');
    } finally {
      setIsLoading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const togglePage = (zeroIdx: number) => {
    setSelectedToDelete((prev) => {
      const next = new Set(prev);
      if (next.has(zeroIdx)) next.delete(zeroIdx);
      else next.add(zeroIdx);
      return next;
    });
    setResult(null);
  };

  const handleDelete = async () => {
    if (!file) {
      setError('Please upload a PDF file first.');
      return;
    }
    if (selectedToDelete.size === 0) {
      setError('Click at least 1 page thumbnail to mark it for deletion.');
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const res = await deletePdfPagesPro(file, selectedToDelete);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove pages.');
    } finally {
      setIsProcessing(false);
    }
  };

  const keptCount = Math.max(0, totalPages - selectedToDelete.size);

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
          Click any page thumbnail below to mark pages for deletion, then export the updated PDF
        </p>
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 text-xs text-[#0A1633]/70">
          <Loader2 className="w-4 h-4 animate-spin text-[#7C3AED]" />
          <span>Rendering page thumbnails with PDF.js...</span>
        </div>
      )}

      {previews.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#0A1633]">
            <span>
              Selected to delete: <strong className="text-red-600">{selectedToDelete.size}</strong> • Remaining:{' '}
              <strong className="text-[#16A34A]">{keptCount}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedToDelete(new Set());
                setResult(null);
              }}
              className="px-3 py-1 rounded-lg border border-[#0A1633]/15 bg-[#FAF8F3] hover:bg-white cursor-pointer"
            >
              Clear Selection
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {previews.map((p) => {
              const zeroIdx = p.pageNumber - 1;
              const marked = selectedToDelete.has(zeroIdx);
              return (
                <button
                  key={p.pageNumber}
                  type="button"
                  aria-pressed={marked}
                  onClick={() => togglePage(zeroIdx)}
                  className={`group relative rounded-xl border-2 p-2 text-center transition-all cursor-pointer ${
                    marked
                      ? 'border-red-500 bg-red-50/80'
                      : 'border-[#0A1633]/12 bg-[#FAF8F3] hover:border-[#7C3AED]/60'
                  }`}
                >
                  <div className="relative">
                    <img
                      src={p.dataUrl}
                      alt={`Page ${p.pageNumber}`}
                      className={`w-full h-32 object-contain rounded bg-white border border-[#0A1633]/10 ${
                        marked ? 'opacity-45 grayscale' : ''
                      }`}
                    />
                    {marked && (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="px-2.5 py-1 rounded-md bg-red-600 text-white text-[11px] font-bold shadow">
                          DELETE
                        </span>
                      </span>
                    )}
                  </div>
                  <span className="mt-1.5 block text-xs font-bold text-[#0A1633]">
                    Page {p.pageNumber}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={!file || selectedToDelete.size === 0 || isProcessing}
        onClick={() => void handleDelete()}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer transition-colors"
      >
        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Trash2 className="w-4 h-4 text-[#E5C158]" />}
        <span>{isProcessing ? 'Removing Pages...' : `Delete ${selectedToDelete.size} Page(s) & Save PDF`}</span>
      </button>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      {result && (
        <div className="rounded-xl border border-[#7C3AED]/25 bg-[#FAF8F3] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-[#0A1633]">{result.filename}</p>
              <p className="text-xs text-[#0A1633]/70">
                Removed {result.removedCount} page(s) • Kept {result.keptPages} page(s) ({formatFileSize(result.totalBytes)})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => triggerBlobDownload(result.blob, result.filename)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Updated PDF</span>
          </button>
        </div>
      )}
    </div>
  );
};
