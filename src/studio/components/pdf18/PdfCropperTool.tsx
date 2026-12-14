import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Crop,
  Download,
  Loader2,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {
  cropPdfPagesPro,
  formatFileSize,
  renderPdfThumbnails,
  triggerBlobDownload,
  type CropFrameRatio,
  type CropPdfProResult,
  type PdfPagePreview,
} from '../../engines/pdfBatch18Engine';

export const PdfCropperTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const isDrawingCropRef = useRef(false);
  const originRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [file, setFile] = useState<File | null>(null);
  const [previews, setPreviews] = useState<PdfPagePreview[]>([]);
  const [activePage, setActivePage] = useState(0);
  const [scope, setScope] = useState<'all' | 'selected'>('all');
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set([0]));
  const [frame, setFrame] = useState<CropFrameRatio>({
    xRatio: 0.08,
    yRatio: 0.08,
    widthRatio: 0.84,
    heightRatio: 0.84,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CropPdfProResult | null>(null);

  const loadPdf = async (selected: File | undefined) => {
    if (!selected) return;
    setError(null);
    setResult(null);
    setIsLoading(true);
    try {
      const rendered = await renderPdfThumbnails(selected, 24, 0.78);
      setFile(selected);
      setPreviews(rendered.previews);
      setActivePage(0);
      setSelectedPages(new Set([0]));
    } catch {
      setError('Could not open this PDF. Ensure it is a valid, unencrypted PDF.');
    } finally {
      setIsLoading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const getRelPt = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current!.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current || !file) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
    const pt = getRelPt(e);
    isDrawingCropRef.current = true;
    originRef.current = pt;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDrawingCropRef.current || !stageRef.current) return;
    const pt = getRelPt(e);
    const x = Math.min(originRef.current.x, pt.x);
    const y = Math.min(originRef.current.y, pt.y);
    const w = Math.max(0.1, Math.abs(pt.x - originRef.current.x));
    const h = Math.max(0.1, Math.abs(pt.y - originRef.current.y));
    setFrame({
      xRatio: x,
      yRatio: y,
      widthRatio: Math.min(1 - x, w),
      heightRatio: Math.min(1 - y, h),
    });
    setResult(null);
  };

  const handlePointerUp = () => {
    isDrawingCropRef.current = false;
  };

  const togglePageSelection = (zeroIdx: number) => {
    setSelectedPages((prev) => {
      const next = new Set(prev);
      if (next.has(zeroIdx)) next.delete(zeroIdx);
      else next.add(zeroIdx);
      return next;
    });
    setResult(null);
  };

  const handleCrop = async () => {
    if (!file) {
      setError('Upload a PDF file first.');
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const res = await cropPdfPagesPro(file, frame, scope, selectedPages);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF crop failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const activePreview = previews[activePage];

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
          {file ? `${file.name} (${previews.length} page${previews.length === 1 ? '' : 's'})` : 'Drop a PDF file here or click to upload'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Drag a crop frame across the PDF preview or adjust exact margins to crop all pages or selected pages via PDF-lib
        </p>
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 text-xs text-[#0A1633]/70">
          <Loader2 className="w-4 h-4 animate-spin text-[#7C3AED]" />
          <span>Rendering PDF preview...</span>
        </div>
      )}

      {file && activePreview && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0A1633]">
                Drag on preview to draw Crop Box ({Math.round(frame.widthRatio * 100)}% × {Math.round(frame.heightRatio * 100)}%)
              </span>
              {previews.length > 1 && (
                <select
                  value={activePage}
                  onChange={(e) => setActivePage(Number(e.target.value))}
                  className="h-8 px-2 rounded-lg border border-[#0A1633]/20 bg-white text-xs font-semibold"
                >
                  {previews.map((p, idx) => (
                    <option key={p.pageNumber} value={idx}>
                      Preview Page {p.pageNumber}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div
              ref={stageRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="relative mx-auto w-full max-w-[400px] rounded-lg border border-[#0A1633]/20 bg-white overflow-hidden select-none cursor-crosshair touch-none"
              style={{ aspectRatio: `${activePreview.width} / ${activePreview.height}` }}
            >
              <img
                src={activePreview.dataUrl}
                alt={`Page ${activePreview.pageNumber}`}
                draggable={false}
                className="w-full h-full object-contain pointer-events-none"
              />
              <div
                style={{
                  left: `${frame.xRatio * 100}%`,
                  top: `${frame.yRatio * 100}%`,
                  width: `${frame.widthRatio * 100}%`,
                  height: `${frame.heightRatio * 100}%`,
                  boxShadow: '0 0 0 9999px rgba(10, 22, 51, 0.45)',
                }}
                className="absolute border-2 border-[#E5C158] pointer-events-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-[#0A1633]">Crop Settings</p>
              <button
                type="button"
                onClick={() => {
                  setFrame({ xRatio: 0.08, yRatio: 0.08, widthRatio: 0.84, heightRatio: 0.84 });
                  setResult(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="flex gap-2">
              {(
                [
                  { id: 'all', label: 'All Pages' },
                  { id: 'selected', label: 'Selected Pages' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setScope(opt.id);
                    setResult(null);
                  }}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                    scope === opt.id
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {scope === 'selected' && (
              <div className="flex flex-wrap gap-1.5">
                {previews.map((p, idx) => {
                  const chosen = selectedPages.has(idx);
                  return (
                    <button
                      key={p.pageNumber}
                      type="button"
                      onClick={() => togglePageSelection(idx)}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold border cursor-pointer ${
                        chosen
                          ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                          : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                      }`}
                    >
                      P{p.pageNumber}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="space-y-2.5 text-xs">
              <label className="block">
                <span className="font-semibold text-[#0A1633]">Left Inset: {Math.round(frame.xRatio * 100)}%</span>
                <input
                  type="range"
                  min={0}
                  max={45}
                  value={Math.round(frame.xRatio * 100)}
                  onChange={(e) => {
                    const x = Number(e.target.value) / 100;
                    setFrame((prev) => ({
                      ...prev,
                      xRatio: x,
                      widthRatio: Math.max(0.15, Math.min(prev.widthRatio, 1 - x)),
                    }));
                    setResult(null);
                  }}
                  className="mt-1 w-full accent-[#7C3AED]"
                />
              </label>

              <label className="block">
                <span className="font-semibold text-[#0A1633]">Top Inset: {Math.round(frame.yRatio * 100)}%</span>
                <input
                  type="range"
                  min={0}
                  max={45}
                  value={Math.round(frame.yRatio * 100)}
                  onChange={(e) => {
                    const y = Number(e.target.value) / 100;
                    setFrame((prev) => ({
                      ...prev,
                      yRatio: y,
                      heightRatio: Math.max(0.15, Math.min(prev.heightRatio, 1 - y)),
                    }));
                    setResult(null);
                  }}
                  className="mt-1 w-full accent-[#7C3AED]"
                />
              </label>

              <label className="block">
                <span className="font-semibold text-[#0A1633]">Crop Width: {Math.round(frame.widthRatio * 100)}%</span>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={Math.round(frame.widthRatio * 100)}
                  onChange={(e) => {
                    const w = Number(e.target.value) / 100;
                    setFrame((prev) => ({
                      ...prev,
                      widthRatio: Math.min(1 - prev.xRatio, w),
                    }));
                    setResult(null);
                  }}
                  className="mt-1 w-full accent-[#7C3AED]"
                />
              </label>

              <label className="block">
                <span className="font-semibold text-[#0A1633]">Crop Height: {Math.round(frame.heightRatio * 100)}%</span>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={Math.round(frame.heightRatio * 100)}
                  onChange={(e) => {
                    const h = Number(e.target.value) / 100;
                    setFrame((prev) => ({
                      ...prev,
                      heightRatio: Math.min(1 - prev.yRatio, h),
                    }));
                    setResult(null);
                  }}
                  className="mt-1 w-full accent-[#7C3AED]"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={!file || isProcessing}
        onClick={() => void handleCrop()}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer transition-colors"
      >
        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Crop className="w-4 h-4 text-[#E5C158]" />}
        <span>{isProcessing ? 'Cropping PDF...' : 'Apply Crop Box & Save PDF'}</span>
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
                Cropped {result.croppedCount} of {result.pageCount} page(s) to {result.croppedWidthPt}×{result.croppedHeightPt} pt ({formatFileSize(result.totalBytes)})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => triggerBlobDownload(result.blob, result.filename)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Cropped PDF</span>
          </button>
        </div>
      )}
    </div>
  );
};
