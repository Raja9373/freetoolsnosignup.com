import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eraser,
  Loader2,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  formatFileSize,
  redactPdfPro,
  renderPdfThumbnails,
  triggerBlobDownload,
  type PdfPagePreview,
  type RedactPdfProResult,
  type RedactionBox,
} from '../../engines/pdfBatch18Engine';

export const PdfRedactorTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const isDrawingRef = useRef(false);
  const originRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [file, setFile] = useState<File | null>(null);
  const [previews, setPreviews] = useState<PdfPagePreview[]>([]);
  const [activePage, setActivePage] = useState(0);
  const [boxes, setBoxes] = useState<RedactionBox[]>([]);
  const [draftBox, setDraftBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [burnPermanent, setBurnPermanent] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RedactPdfProResult | null>(null);

  const loadPdf = async (selected: File | undefined) => {
    if (!selected) return;
    setError(null);
    setResult(null);
    setBoxes([]);
    setDraftBox(null);
    setIsLoading(true);
    try {
      const rendered = await renderPdfThumbnails(selected, 24, 0.8);
      setFile(selected);
      setPreviews(rendered.previews);
      setActivePage(0);
    } catch {
      setError('Could not load this PDF. Make sure it is a valid, unencrypted PDF.');
    } finally {
      setIsLoading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const getRelativePt = (e: React.PointerEvent<HTMLDivElement>) => {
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
    const pt = getRelativePt(e);
    isDrawingRef.current = true;
    originRef.current = pt;
    setDraftBox({ x: pt.x, y: pt.y, w: 0, h: 0 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDrawingRef.current || !stageRef.current) return;
    const pt = getRelativePt(e);
    const x = Math.min(originRef.current.x, pt.x);
    const y = Math.min(originRef.current.y, pt.y);
    const w = Math.abs(pt.x - originRef.current.x);
    const h = Math.abs(pt.y - originRef.current.y);
    setDraftBox({ x, y, w, h });
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    if (draftBox && draftBox.w >= 0.02 && draftBox.h >= 0.012) {
      setBoxes((prev) => [
        ...prev,
        {
          id: `red-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          pageIndex: activePage,
          xRatio: draftBox.x,
          yRatio: draftBox.y,
          widthRatio: draftBox.w,
          heightRatio: draftBox.h,
        },
      ]);
      setResult(null);
    }
    setDraftBox(null);
  };

  const addQuickBox = () => {
    if (!file) return;
    setBoxes((prev) => [
      ...prev,
      {
        id: `red-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        pageIndex: activePage,
        xRatio: 0.12,
        yRatio: 0.18 + (prev.filter((b) => b.pageIndex === activePage).length % 5) * 0.1,
        widthRatio: 0.56,
        heightRatio: 0.06,
      },
    ]);
    setResult(null);
  };

  const handleApplyRedaction = async () => {
    if (!file) {
      setError('Upload a PDF file first.');
      return;
    }
    if (boxes.length === 0) {
      setError('Drag across the PDF page to draw at least one redaction box.');
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const res = await redactPdfPro(file, boxes, burnPermanent);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF redaction failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const activePreview = previews[activePage];
  const pageBoxes = boxes.filter((b) => b.pageIndex === activePage);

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
          Drag black-out redaction boxes over sensitive text or numbers and permanently scrub them from the exported PDF
        </p>
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 text-xs text-[#0A1633]/70">
          <Loader2 className="w-4 h-4 animate-spin text-[#7C3AED]" />
          <span>Rendering PDF pages for redaction...</span>
        </div>
      )}

      {file && activePreview && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0A1633]">
                Click &amp; drag on Page {activePage + 1} to black-out sensitive areas
              </span>
              {previews.length > 1 && (
                <select
                  value={activePage}
                  onChange={(e) => setActivePage(Number(e.target.value))}
                  className="h-8 px-2 rounded-lg border border-[#0A1633]/20 bg-white text-xs font-semibold"
                >
                  {previews.map((p, idx) => (
                    <option key={p.pageNumber} value={idx}>
                      Page {p.pageNumber}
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
              className="relative mx-auto w-full max-w-[420px] rounded-lg border border-[#0A1633]/20 bg-white overflow-hidden select-none cursor-crosshair touch-none"
              style={{ aspectRatio: `${activePreview.width} / ${activePreview.height}` }}
            >
              <img
                src={activePreview.dataUrl}
                alt={`Page ${activePreview.pageNumber}`}
                draggable={false}
                className="w-full h-full object-contain pointer-events-none"
              />

              {pageBoxes.map((bx, idx) => (
                <div
                  key={bx.id}
                  style={{
                    left: `${bx.xRatio * 100}%`,
                    top: `${bx.yRatio * 100}%`,
                    width: `${bx.widthRatio * 100}%`,
                    height: `${bx.heightRatio * 100}%`,
                  }}
                  className="absolute bg-black border border-[#E5C158] flex items-center justify-center pointer-events-none"
                >
                  <span className="text-[10px] font-bold text-[#E5C158]">#{idx + 1}</span>
                </div>
              ))}

              {draftBox && (
                <div
                  style={{
                    left: `${draftBox.x * 100}%`,
                    top: `${draftBox.y * 100}%`,
                    width: `${draftBox.w * 100}%`,
                    height: `${draftBox.h * 100}%`,
                  }}
                  className="absolute bg-black/80 border-2 border-dashed border-[#E5C158] pointer-events-none"
                />
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-[#0A1633]">Redactions ({boxes.length})</p>
              <button
                type="button"
                onClick={addQuickBox}
                className="px-2.5 py-1 rounded-lg bg-[#0A1633] text-[#E5C158] text-xs font-bold cursor-pointer"
              >
                + Add Box
              </button>
            </div>

            <label className="flex items-start gap-2 text-xs text-[#0A1633] cursor-pointer">
              <input
                type="checkbox"
                checked={burnPermanent}
                onChange={(e) => {
                  setBurnPermanent(e.target.checked);
                  setResult(null);
                }}
                className="mt-0.5 accent-[#7C3AED]"
              />
              <span>
                <strong>Permanent Raster Redaction</strong> — burns black boxes into page pixels so underlying text cannot be copied or selected.
              </span>
            </label>

            {boxes.length === 0 ? (
              <p className="text-xs text-[#0A1633]/60">
                No boxes drawn yet. Drag over any text on the preview or click &ldquo;+ Add Box&rdquo;.
              </p>
            ) : (
              <ul className="space-y-1.5 max-h-56 overflow-y-auto">
                {boxes.map((bx, i) => (
                  <li
                    key={bx.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-white border border-[#0A1633]/10 px-2.5 py-1.5 text-xs"
                  >
                    <span className="font-semibold text-[#0A1633]">
                      Box #{i + 1} — Page {bx.pageIndex + 1}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove redaction box ${i + 1}`}
                      onClick={() => {
                        setBoxes((prev) => prev.filter((item) => item.id !== bx.id));
                        setResult(null);
                      }}
                      className="text-red-600 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {boxes.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setBoxes([]);
                  setResult(null);
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-[#0A1633]/15 bg-white text-xs font-semibold text-[#0A1633]/75 cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>Clear All Boxes</span>
              </button>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={!file || boxes.length === 0 || isProcessing}
        onClick={() => void handleApplyRedaction()}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer transition-colors"
      >
        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <ShieldCheck className="w-4 h-4 text-[#E5C158]" />}
        <span>{isProcessing ? 'Applying Redaction...' : `Redact ${boxes.length} Area(s) & Save PDF`}</span>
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
                {result.redactionCount} area(s) redacted ({result.burnedPermanent ? 'permanent pixel burn' : 'vector mask'}) • {formatFileSize(result.totalBytes)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => triggerBlobDownload(result.blob, result.filename)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Redacted PDF</span>
          </button>
        </div>
      )}
    </div>
  );
};
