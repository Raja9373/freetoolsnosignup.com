import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eraser,
  ImagePlus,
  Loader2,
  PenTool,
  Type,
  Upload,
} from 'lucide-react';
import {
  formatFileSize,
  renderPdfThumbnails,
  signPdfPro,
  triggerBlobDownload,
  type PdfPagePreview,
  type SignPdfProResult,
} from '../../engines/pdfBatch18Engine';

export const PdfSignerTool: React.FC = () => {
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const sigImgInputRef = useRef<HTMLInputElement>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const isDraggingSigRef = useRef(false);
  const dragOffsetRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });

  const [file, setFile] = useState<File | null>(null);
  const [previews, setPreviews] = useState<PdfPagePreview[]>([]);
  const [activePage, setActivePage] = useState(0);
  const [sigMode, setSigMode] = useState<'draw' | 'type' | 'upload'>('type');
  const [typedName, setTypedName] = useState('Alex Rivera');
  const [inkColor, setInkColor] = useState('#0A1633');
  const [sigDataUrl, setSigDataUrl] = useState<string>('');
  const [sigPos, setSigPos] = useState({ xRatio: 0.56, yRatio: 0.78, widthRatio: 0.3, heightRatio: 0.12 });
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SignPdfProResult | null>(null);

  // Render typed signature cleanly onto transparent offscreen canvas
  useEffect(() => {
    if (sigMode !== 'type') return;
    const text = typedName.trim() || 'Signature';
    const canvas = document.createElement('canvas');
    canvas.width = 520;
    canvas.height = 170;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = inkColor;
    ctx.font = 'italic 64px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
    setSigDataUrl(canvas.toDataURL('image/png'));
  }, [sigMode, typedName, inkColor]);

  const loadPdf = async (selected: File | undefined) => {
    if (!selected) return;
    setError(null);
    setResult(null);
    setIsLoading(true);
    try {
      const rendered = await renderPdfThumbnails(selected, 24, 0.8);
      setFile(selected);
      setPreviews(rendered.previews);
      setActivePage(0);
    } catch {
      setError('Could not open this PDF. Ensure it is a valid, unencrypted PDF file.');
    } finally {
      setIsLoading(false);
      if (pdfInputRef.current) pdfInputRef.current.value = '';
    }
  };

  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleDrawDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without active pointerId
    }
    isDrawingRef.current = true;
    const pt = getCanvasCoords(e);
    lastPointRef.current = pt;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = inkColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const handleDrawMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const pt = getCanvasCoords(e);
    const prev = lastPointRef.current || pt;
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPointRef.current = pt;
  };

  const handleDrawUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    if (drawCanvasRef.current) {
      setSigDataUrl(drawCanvasRef.current.toDataURL('image/png'));
      setResult(null);
    }
  };

  const clearDrawing = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setSigDataUrl('');
    setResult(null);
  };

  const handleUploadSigImage = (imgFile: File | undefined) => {
    if (!imgFile) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSigDataUrl(reader.result);
        setResult(null);
      }
    };
    reader.readAsDataURL(imgFile);
    if (sigImgInputRef.current) sigImgInputRef.current.value = '';
  };

  const handleSigPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const container = previewContainerRef.current;
    if (!container) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
    const rect = container.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / rect.width;
    const clickY = (e.clientY - rect.top) / rect.height;
    isDraggingSigRef.current = true;
    dragOffsetRef.current = { dx: clickX - sigPos.xRatio, dy: clickY - sigPos.yRatio };
  };

  const handleSigPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingSigRef.current) return;
    const container = previewContainerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const rawX = (e.clientX - rect.left) / rect.width - dragOffsetRef.current.dx;
    const rawY = (e.clientY - rect.top) / rect.height - dragOffsetRef.current.dy;
    setSigPos((prev) => ({
      ...prev,
      xRatio: Math.max(0, Math.min(1 - prev.widthRatio, rawX)),
      yRatio: Math.max(0, Math.min(1 - prev.heightRatio, rawY)),
    }));
    setResult(null);
  };

  const handleSigPointerUp = () => {
    isDraggingSigRef.current = false;
  };

  const handleApplySignature = async () => {
    if (!file) {
      setError('Upload a PDF document first.');
      return;
    }
    if (!sigDataUrl) {
      setError('Draw, type, or upload a signature first.');
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const res = await signPdfPro(file, {
        pageIndex: activePage,
        xRatio: sigPos.xRatio,
        yRatio: sigPos.yRatio,
        widthRatio: sigPos.widthRatio,
        heightRatio: sigPos.heightRatio,
        signatureDataUrl: sigDataUrl,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to embed signature into PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  const activePreview = previews[activePage];

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={pdfInputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={(e) => void loadPdf(e.target.files?.[0])}
        className="hidden"
      />
      <input
        ref={sigImgInputRef}
        type="file"
        accept="image/png,image/jpeg,.png,.jpg,.jpeg"
        onChange={(e) => handleUploadSigImage(e.target.files?.[0])}
        className="hidden"
      />

      <div
        role="button"
        tabIndex={0}
        onClick={() => pdfInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            pdfInputRef.current?.click();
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
          Draw, type, or upload your signature, drag it anywhere on the PDF page, and embed permanently via PDF-lib
        </p>
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 text-xs text-[#0A1633]/70">
          <Loader2 className="w-4 h-4 animate-spin text-[#7C3AED]" />
          <span>Rendering PDF pages...</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Signature Builder */}
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'type', label: 'Type Signature', Icon: Type },
                { id: 'draw', label: 'Draw Signature', Icon: PenTool },
                { id: 'upload', label: 'Upload Image', Icon: ImagePlus },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSigMode(id);
                  setResult(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                  sigMode === id
                    ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {sigMode === 'type' && (
            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Signature Text</span>
              <input
                type="text"
                value={typedName}
                onChange={(e) => {
                  setTypedName(e.target.value);
                  setResult(null);
                }}
                placeholder="Type your name"
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
              />
            </label>
          )}

          {sigMode === 'draw' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0A1633]">Draw smoothly inside the box:</span>
                <button
                  type="button"
                  onClick={clearDrawing}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 cursor-pointer"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Clear Pad</span>
                </button>
              </div>
              <canvas
                ref={drawCanvasRef}
                width={480}
                height={150}
                onPointerDown={handleDrawDown}
                onPointerMove={handleDrawMove}
                onPointerUp={handleDrawUp}
                onPointerLeave={handleDrawUp}
                className="w-full h-36 rounded-lg border-2 border-[#0A1633]/20 bg-white touch-none cursor-crosshair"
              />
            </div>
          )}

          {sigMode === 'upload' && (
            <button
              type="button"
              onClick={() => sigImgInputRef.current?.click()}
              className="w-full py-4 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-white hover:border-[#7C3AED] text-xs font-semibold text-[#0A1633] cursor-pointer"
            >
              Click to select transparent PNG or JPG signature
            </button>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#0A1633]">Ink:</span>
              {['#0A1633', '#1D4ED8', '#000000', '#7C3AED'].map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Ink ${c}`}
                  onClick={() => setInkColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                    inkColor === c ? 'border-[#E5C158] scale-110' : 'border-white'
                  }`}
                />
              ))}
            </div>

            <label className="text-xs font-semibold text-[#0A1633] flex items-center gap-2">
              <span>Size: {Math.round(sigPos.widthRatio * 100)}%</span>
              <input
                type="range"
                min={14}
                max={60}
                value={Math.round(sigPos.widthRatio * 100)}
                onChange={(e) => {
                  const w = Number(e.target.value) / 100;
                  setSigPos((prev) => ({
                    ...prev,
                    widthRatio: w,
                    xRatio: Math.min(prev.xRatio, 1 - w),
                  }));
                  setResult(null);
                }}
                className="w-24 accent-[#7C3AED]"
              />
            </label>
          </div>
        </div>

        {/* Interactive Drag Placement on PDF Page */}
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#0A1633]">Drag Signature onto PDF Page</p>
            {previews.length > 1 && (
              <select
                value={activePage}
                onChange={(e) => {
                  setActivePage(Number(e.target.value));
                  setResult(null);
                }}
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
            ref={previewContainerRef}
            className="relative mx-auto w-full max-w-[340px] rounded-lg border border-[#0A1633]/15 bg-white overflow-hidden select-none"
            style={{ aspectRatio: activePreview ? `${activePreview.width} / ${activePreview.height}` : '1 / 1.41' }}
          >
            {activePreview ? (
              <img
                src={activePreview.dataUrl}
                alt={`Page ${activePreview.pageNumber}`}
                draggable={false}
                className="w-full h-full object-contain pointer-events-none"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-6 text-center text-xs text-[#0A1633]/40">
                Upload a PDF to drag & position your signature directly on the page
              </div>
            )}

            {sigDataUrl && (
              <div
                onPointerDown={handleSigPointerDown}
                onPointerMove={handleSigPointerMove}
                onPointerUp={handleSigPointerUp}
                style={{
                  left: `${sigPos.xRatio * 100}%`,
                  top: `${sigPos.yRatio * 100}%`,
                  width: `${sigPos.widthRatio * 100}%`,
                }}
                className="absolute border-2 border-dashed border-[#7C3AED] bg-white/60 rounded p-0.5 cursor-move touch-none"
              >
                <img src={sigDataUrl} alt="Draggable Signature" draggable={false} className="w-full h-auto pointer-events-none" />
              </div>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={!file || !sigDataUrl || isProcessing}
        onClick={() => void handleApplySignature()}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer transition-colors"
      >
        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <PenTool className="w-4 h-4 text-[#E5C158]" />}
        <span>{isProcessing ? 'Embedding Signature...' : 'Embed Signature & Save PDF'}</span>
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
                Signed Page {activePage + 1} of {result.pageCount} ({formatFileSize(result.totalBytes)})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => triggerBlobDownload(result.blob, result.filename)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Signed PDF</span>
          </button>
        </div>
      )}
    </div>
  );
};
