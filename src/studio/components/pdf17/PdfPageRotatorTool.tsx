import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Loader2,
  RotateCw,
  Upload,
} from 'lucide-react';
import {
  formatFileSize,
  renderPdfThumbnails,
  rotatePdfPagesPro,
  triggerBlobDownload,
  type PdfPagePreview,
  type RotatePdfPagesResult,
} from '../../engines/pdfBatch17Engine';

export const PdfPageRotatorTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [previews, setPreviews] = useState<PdfPagePreview[]>([]);
  const [rotations, setRotations] = useState<Record<number, number>>({});
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RotatePdfPagesResult | null>(null);

  const loadPdf = async (selected: File | undefined) => {
    if (!selected) return;
    setError(null);
    setResult(null);
    setRotations({});
    setSelectedPages(new Set());
    setIsLoading(true);
    try {
      const rendered = await renderPdfThumbnails(selected, 48, 0.36);
      setFile(selected);
      setTotalPages(rendered.totalPages);
      setPreviews(rendered.previews);
      // Select page 1 by default so quick 90/180/270 controls immediately rotate visibly
      setSelectedPages(new Set([0]));
    } catch {
      setError('Could not read pages from this PDF.');
    } finally {
      setIsLoading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const applyDelta = (delta: number, scope: 'selected' | 'all') => {
    setResult(null);
    setRotations((prev) => {
      const next = { ...prev };
      const limit = totalPages || previews.length;
      for (let i = 0; i < limit; i += 1) {
        if (scope === 'all' || selectedPages.has(i)) {
          next[i] = ((next[i] || 0) + delta) % 360;
        }
      }
      return next;
    });
  };

  const toggleSelect = (zeroIdx: number) => {
    setSelectedPages((prev) => {
      const next = new Set(prev);
      if (next.has(zeroIdx)) next.delete(zeroIdx);
      else next.add(zeroIdx);
      return next;
    });
  };

  const handleSave = async () => {
    if (!file) {
      setError('Please upload a PDF file first.');
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const res = await rotatePdfPagesPro(file, rotations);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to rotate PDF.');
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
          Rotate selected pages or the entire document 90°, 180°, or 270° with live thumbnail preview
        </p>
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 text-xs text-[#0A1633]/70">
          <Loader2 className="w-4 h-4 animate-spin text-[#7C3AED]" />
          <span>Rendering page thumbnails with PDF.js...</span>
        </div>
      )}

      {previews.length > 0 && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#0A1633] mr-1">Selected ({selectedPages.size}):</span>
              <button
                type="button"
                onClick={() => applyDelta(90, 'selected')}
                className="px-3 py-1.5 rounded-lg bg-[#0A1633] text-[#E5C158] text-xs font-bold cursor-pointer"
              >
                +90°
              </button>
              <button
                type="button"
                onClick={() => applyDelta(180, 'selected')}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#0A1633]/20 text-[#0A1633] text-xs font-bold cursor-pointer"
              >
                180°
              </button>
              <button
                type="button"
                onClick={() => applyDelta(270, 'selected')}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#0A1633]/20 text-[#0A1633] text-xs font-bold cursor-pointer"
              >
                270°
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => applyDelta(90, 'all')}
                className="px-3 py-1.5 rounded-lg bg-[#7C3AED] text-white text-xs font-bold cursor-pointer"
              >
                Rotate All +90°
              </button>
              <button
                type="button"
                onClick={() => setSelectedPages(new Set(previews.map((p) => p.pageNumber - 1)))}
                className="px-3 py-1.5 rounded-lg border border-[#0A1633]/15 bg-white text-[#0A1633] text-xs font-semibold cursor-pointer"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() => {
                  setRotations({});
                  setResult(null);
                }}
                className="px-3 py-1.5 rounded-lg border border-[#0A1633]/15 bg-white text-[#0A1633]/70 text-xs font-semibold cursor-pointer"
              >
                Reset Angles
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {previews.map((p) => {
              const zeroIdx = p.pageNumber - 1;
              const isSelected = selectedPages.has(zeroIdx);
              const deg = rotations[zeroIdx] || 0;
              return (
                <div
                  key={p.pageNumber}
                  onClick={() => toggleSelect(zeroIdx)}
                  className={`rounded-xl border-2 p-2.5 text-center cursor-pointer transition-colors ${
                    isSelected
                      ? 'border-[#7C3AED] bg-[#7C3AED]/5'
                      : 'border-[#0A1633]/12 bg-[#FAF8F3]'
                  }`}
                >
                  <div className="h-32 flex items-center justify-center overflow-hidden bg-white rounded border border-[#0A1633]/10">
                    <img
                      src={p.dataUrl}
                      alt={`Page ${p.pageNumber}`}
                      style={{ transform: `rotate(${deg}deg)` }}
                      className="max-h-28 max-w-full object-contain transition-transform duration-200"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="font-bold text-[#0A1633]">
                      Page {p.pageNumber} {deg !== 0 ? `(${deg}°)` : ''}
                    </span>
                    <button
                      type="button"
                      aria-label={`Rotate page ${p.pageNumber} 90 degrees`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setRotations((prev) => ({
                          ...prev,
                          [zeroIdx]: ((prev[zeroIdx] || 0) + 90) % 360,
                        }));
                        setResult(null);
                      }}
                      className="p-1 rounded bg-[#0A1633] text-[#E5C158] cursor-pointer"
                    >
                      <RotateCw className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={!file || isProcessing}
        onClick={() => void handleSave()}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer transition-colors"
      >
        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <RotateCw className="w-4 h-4 text-[#E5C158]" />}
        <span>{isProcessing ? 'Saving Rotated PDF...' : 'Apply Rotation & Save PDF'}</span>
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
                Rotated {result.rotatedCount} of {result.pageCount} page(s) ({formatFileSize(result.totalBytes)})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => triggerBlobDownload(result.blob, result.filename)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Rotated PDF</span>
          </button>
        </div>
      )}
    </div>
  );
};
