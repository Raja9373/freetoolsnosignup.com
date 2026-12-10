import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import {
  Download,
  FileText,
  Highlighter,
  ImagePlus,
  PenTool,
  RotateCw,
  Trash2,
  Type,
  Undo2,
  Upload,
  Hash,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';

if (typeof window !== 'undefined' && pdfjsLib?.GlobalWorkerOptions) {
  try {
    const version = pdfjsLib.version || '4.0.379';
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;
  } catch {
    // Worker handled automatically
  }
}

type EditorToolMode = 'text' | 'signature' | 'image' | 'highlight';

interface TextAnnotation {
  id: string;
  kind: 'text';
  pageIndex: number;
  xPct: number;
  yPct: number;
  text: string;
  fontSize: number;
  color: string;
}

interface HighlightAnnotation {
  id: string;
  kind: 'highlight';
  pageIndex: number;
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  color: string;
}

interface ImageAnnotation {
  id: string;
  kind: 'image' | 'signature';
  pageIndex: number;
  xPct: number;
  yPct: number;
  wPct: number;
  dataUrl: string;
  label: string;
}

type PdfAnnotation = TextAnnotation | HighlightAnnotation | ImageAnnotation;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full || '0A1633', 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export const PdfEditorOnlineTool: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);

  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState<string>('edited-document.pdf');
  const [pageOrder, setPageOrder] = useState<number[]>([]);
  const [pageRotations, setPageRotations] = useState<Record<number, number>>({});
  const [activePos, setActivePos] = useState(0);
  const [activeTool, setActiveTool] = useState<EditorToolMode>('text');
  const [annotations, setAnnotations] = useState<PdfAnnotation[]>([]);
  const [addPageNumbers, setAddPageNumbers] = useState(false);

  // Text options
  const [textValue, setTextValue] = useState('Approved & Verified');
  const [textSize, setTextSize] = useState(16);
  const [textColor, setTextColor] = useState('#0A1633');

  // Highlight options
  const [highlightColor, setHighlightColor] = useState('#FDE047');
  const [highlightW, setHighlightW] = useState(28);
  const [highlightH, setHighlightH] = useState(5);

  // Signature options
  const [sigTab, setSigTab] = useState<'draw' | 'type'>('draw');
  const [typedSig, setTypedSig] = useState('Alex Rivera');
  const [sigDataUrl, setSigDataUrl] = useState<string>('');
  const [isDrawingSig, setIsDrawingSig] = useState(false);

  // Image overlay options
  const [uploadedImgUrl, setUploadedImgUrl] = useState<string>('');
  const [imageWidthPct, setImageWidthPct] = useState(22);

  // Status & viewport size
  const [canvasDims, setCanvasDims] = useState<{ w: number; h: number }>({ w: 600, h: 800 });
  const [isRendering, setIsRendering] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleUploadPdf = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setStatusMsg(null);
    try {
      const buf = await file.arrayBuffer();
      const bytes = new Uint8Array(buf);
      const doc = await PDFDocument.load(bytes);
      const total = doc.getPageCount();
      if (total === 0) throw new Error('This PDF has zero pages.');
      setPdfBytes(bytes);
      setFileName(file.name.replace(/\.pdf$/i, '') + '-edited.pdf');
      setPageOrder(Array.from({ length: total }, (_, i) => i));
      setPageRotations({});
      setAnnotations([]);
      setActivePos(0);
      setStatusMsg(`Loaded "${file.name}" (${total} ${total === 1 ? 'page' : 'pages'}). Click anywhere on the page preview to place edits.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open this PDF file.');
    }
  };

  // Render active page to preview canvas with pdfjs-dist
  useEffect(() => {
    if (!pdfBytes || pageOrder.length === 0) return;
    const origPageIdx = pageOrder[activePos] ?? 0;
    const rot = pageRotations[origPageIdx] ?? 0;
    let cancelled = false;

    const renderPage = async () => {
      setIsRendering(true);
      try {
        const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(pdfBytes.slice(0)) });
        const pdf = await loadingTask.promise;
        if (cancelled) return;
        const page = await pdf.getPage(origPageIdx + 1);
        const baseViewport = page.getViewport({ scale: 1, rotation: (page.rotate + rot) % 360 });
        const targetWidth = 720;
        const scale = Math.min(2, targetWidth / Math.max(1, baseViewport.width));
        const viewport = page.getViewport({ scale, rotation: (page.rotate + rot) % 360 });

        const canvas = previewCanvasRef.current;
        if (!canvas || cancelled) return;
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        setCanvasDims({ w: canvas.width, h: canvas.height });

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      } catch {
        if (!cancelled) {
          setError('Preview rendering failed, but PDF structure edits still export cleanly.');
        }
      } finally {
        if (!cancelled) setIsRendering(false);
      }
    };
    renderPage();

    return () => {
      cancelled = true;
    };
  }, [pdfBytes, pageOrder, activePos, pageRotations]);

  // Signature pad helpers
  const startDrawSig = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    setIsDrawingSig(true);
    ctx.strokeStyle = '#0A1633';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(
      ((e.clientX - rect.left) / rect.width) * canvas.width,
      ((e.clientY - rect.top) / rect.height) * canvas.height,
    );
  };

  const moveDrawSig = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingSig) return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineTo(
      ((e.clientX - rect.left) / rect.width) * canvas.width,
      ((e.clientY - rect.top) / rect.height) * canvas.height,
    );
    ctx.stroke();
  };

  const endDrawSig = () => {
    if (!isDrawingSig) return;
    setIsDrawingSig(false);
    const canvas = sigCanvasRef.current;
    if (canvas) setSigDataUrl(canvas.toDataURL('image/png'));
  };

  const clearSigPad = () => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setSigDataUrl('');
  };

  const buildTypedSignatureDataUrl = (name: string): string => {
    const c = document.createElement('canvas');
    c.width = 460;
    c.height = 130;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#0A1633';
    ctx.font = 'italic 54px Georgia, "Times New Roman", serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(name.trim() || 'Signature', 18, 68);
    return c.toDataURL('image/png');
  };

  const activeOrigPage = pageOrder[activePos] ?? 0;

  const placeAnnotationAt = (xPct: number, yPct: number) => {
    if (!pdfBytes) return;
    setError(null);
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    if (activeTool === 'text') {
      if (!textValue.trim()) {
        setError('Enter some text first before clicking on the PDF page.');
        return;
      }
      setAnnotations((prev) => [
        ...prev,
        {
          id,
          kind: 'text',
          pageIndex: activeOrigPage,
          xPct,
          yPct,
          text: textValue.trim(),
          fontSize: textSize,
          color: textColor,
        },
      ]);
      setStatusMsg('Text box placed on current page.');
    } else if (activeTool === 'highlight') {
      setAnnotations((prev) => [
        ...prev,
        {
          id,
          kind: 'highlight',
          pageIndex: activeOrigPage,
          xPct: Math.max(2, Math.min(100 - highlightW, xPct)),
          yPct: Math.max(2, Math.min(100 - highlightH, yPct)),
          wPct: highlightW,
          hPct: highlightH,
          color: highlightColor,
        },
      ]);
      setStatusMsg('Highlight added to current page.');
    } else if (activeTool === 'signature') {
      const dataUrl =
        sigTab === 'draw' ? sigDataUrl : buildTypedSignatureDataUrl(typedSig);
      if (!dataUrl) {
        setError('Draw your signature in the box or switch to Type Signature first.');
        return;
      }
      setAnnotations((prev) => [
        ...prev,
        {
          id,
          kind: 'signature',
          pageIndex: activeOrigPage,
          xPct: Math.max(2, Math.min(78, xPct)),
          yPct: Math.max(2, Math.min(88, yPct)),
          wPct: 22,
          dataUrl,
          label: sigTab === 'type' ? typedSig : 'Drawn Signature',
        },
      ]);
      setStatusMsg('Signature placed on current page.');
    } else if (activeTool === 'image') {
      if (!uploadedImgUrl) {
        setError('Upload a PNG or JPG image first.');
        return;
      }
      setAnnotations((prev) => [
        ...prev,
        {
          id,
          kind: 'image',
          pageIndex: activeOrigPage,
          xPct: Math.max(2, Math.min(100 - imageWidthPct, xPct)),
          yPct: Math.max(2, Math.min(85, yPct)),
          wPct: imageWidthPct,
          dataUrl: uploadedImgUrl,
          label: 'Image Overlay',
        },
      ]);
      setStatusMsg('Image overlay placed on current page.');
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(2, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(4, Math.min(94, ((e.clientY - rect.top) / rect.height) * 100));
    placeAnnotationAt(xPct, yPct);
  };

  const handleRotateActive = () => {
    setPageRotations((prev) => ({
      ...prev,
      [activeOrigPage]: ((prev[activeOrigPage] ?? 0) + 90) % 360,
    }));
    setStatusMsg(`Rotated Page ${activePos + 1} by 90°.`);
  };

  const handleDeleteActive = () => {
    if (pageOrder.length <= 1) {
      setError('Cannot delete the only remaining page of the PDF.');
      return;
    }
    const deletedOrig = activeOrigPage;
    const nextOrder = pageOrder.filter((_, idx) => idx !== activePos);
    setPageOrder(nextOrder);
    setAnnotations((prev) => prev.filter((a) => a.pageIndex !== deletedOrig));
    setActivePos((p) => Math.max(0, Math.min(p, nextOrder.length - 1)));
    setStatusMsg(`Deleted page. ${nextOrder.length} pages remaining.`);
  };

  const handleExportPdf = async () => {
    if (!pdfBytes) return;
    setIsExporting(true);
    setError(null);
    try {
      const srcDoc = await PDFDocument.load(pdfBytes);
      const outDoc = await PDFDocument.create();
      const copiedPages = await outDoc.copyPages(srcDoc, pageOrder);
      copiedPages.forEach((p) => outDoc.addPage(p));

      const font = await outDoc.embedFont(StandardFonts.HelveticaBold);
      const numFont = await outDoc.embedFont(StandardFonts.Helvetica);

      for (let outIdx = 0; outIdx < pageOrder.length; outIdx++) {
        const origIdx = pageOrder[outIdx];
        const page = outDoc.getPage(outIdx);
        const extraRot = pageRotations[origIdx] ?? 0;
        if (extraRot !== 0) {
          page.setRotation(degrees((page.getRotation().angle + extraRot) % 360));
        }

        const { width: pw, height: ph } = page.getSize();
        const pageAnns = annotations.filter((a) => a.pageIndex === origIdx);

        for (const ann of pageAnns) {
          if (ann.kind === 'highlight') {
            const [r, g, b] = hexToRgb(ann.color);
            const rw = (ann.wPct / 100) * pw;
            const rh = (ann.hPct / 100) * ph;
            const rx = (ann.xPct / 100) * pw;
            const ry = ph - (ann.yPct / 100) * ph - rh;
            page.drawRectangle({
              x: Math.max(0, rx),
              y: Math.max(0, ry),
              width: rw,
              height: rh,
              color: rgb(r / 255, g / 255, b / 255),
              opacity: 0.38,
            });
          } else if (ann.kind === 'text') {
            const [r, g, b] = hexToRgb(ann.color);
            const tx = (ann.xPct / 100) * pw;
            const ty = ph - (ann.yPct / 100) * ph;
            page.drawText(ann.text, {
              x: Math.max(12, Math.min(pw - 40, tx)),
              y: Math.max(12, Math.min(ph - ann.fontSize, ty)),
              size: ann.fontSize,
              font,
              color: rgb(r / 255, g / 255, b / 255),
            });
          } else {
            const imgBytes = await fetch(ann.dataUrl).then((res) => res.arrayBuffer());
            const embedded = ann.dataUrl.includes('image/jpeg')
              ? await outDoc.embedJpg(imgBytes)
              : await outDoc.embedPng(imgBytes);
            const drawW = (ann.wPct / 100) * pw;
            const drawH = (embedded.height / Math.max(1, embedded.width)) * drawW;
            const ix = (ann.xPct / 100) * pw;
            const iy = ph - (ann.yPct / 100) * ph - drawH;
            page.drawImage(embedded, {
              x: Math.max(8, Math.min(pw - drawW - 8, ix)),
              y: Math.max(8, Math.min(ph - drawH - 8, iy)),
              width: drawW,
              height: drawH,
            });
          }
        }

        if (addPageNumbers) {
          const label = `Page ${outIdx + 1} of ${pageOrder.length}`;
          const textW = numFont.widthOfTextAtSize(label, 10);
          page.drawText(label, {
            x: (pw - textW) / 2,
            y: 18,
            size: 10,
            font: numFont,
            color: rgb(0.2, 0.25, 0.35),
          });
        }
      }

      const saved = await outDoc.save();
      const blob = new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatusMsg(`Downloaded clean edited PDF (${pageOrder.length} pages, ${annotations.length} edits applied).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF export failed.');
    } finally {
      setIsExporting(false);
    }
  };

  const activePageAnnotations = annotations.filter((a) => a.pageIndex === activeOrigPage);

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={(e) => handleUploadPdf(e.target.files?.[0])}
        className="hidden"
      />
      <input
        ref={imageInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => setUploadedImgUrl(String(reader.result || ''));
          reader.readAsDataURL(f);
        }}
        className="hidden"
      />

      {!pdfBytes ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleUploadPdf(e.dataTransfer.files?.[0]);
          }}
          className="rounded-xl border-2 border-dashed border-[#1D4ED8]/35 bg-[#FAF8F3]/70 hover:border-[#1D4ED8] p-10 text-center cursor-pointer transition-colors"
        >
          <div className="w-12 h-12 mx-auto rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] flex items-center justify-center">
            <Upload className="w-6 h-6" />
          </div>
          <p className="mt-4 font-display font-bold text-lg text-[#0A1633]">
            Drop any PDF here or click to open PDF Editor
          </p>
          <p className="mt-1 text-xs sm:text-sm text-[#0A1633]/65">
            Add text boxes, draw or type signatures, insert images, highlight, rotate & delete pages — 100% in your browser.
          </p>
          <span className="mt-4 inline-block px-5 py-2.5 rounded-lg bg-[#0A1633] text-white text-sm font-semibold">
            Select PDF File
          </span>
        </div>
      ) : (
        <>
          {/* Edit Toolbar */}
          <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-3 sm:p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'text', label: 'Add Text', Icon: Type },
                    { id: 'signature', label: 'Add Signature', Icon: PenTool },
                    { id: 'image', label: 'Add Image', Icon: ImagePlus },
                    { id: 'highlight', label: 'Highlight', Icon: Highlighter },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTool(id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                      activeTool === id
                        ? 'bg-[#0A1633] text-white border-[#0A1633]'
                        : 'bg-white text-[#0A1633] border-[#0A1633]/15 hover:border-[#1D4ED8]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleRotateActive}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#0A1633]/15 text-[#0A1633] hover:bg-[#0A1633] hover:text-white cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Rotate Page</span>
                </button>
                <button
                  type="button"
                  onClick={handleDeleteActive}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-red-200 text-red-700 hover:bg-red-600 hover:text-white cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Page</span>
                </button>
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#0A1633]/15 text-[#0A1633] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={addPageNumbers}
                    onChange={(e) => setAddPageNumbers(e.target.checked)}
                  />
                  <Hash className="w-3.5 h-3.5" />
                  <span>Page Numbers</span>
                </label>
              </div>
            </div>

            {/* Active Tool Controls */}
            {activeTool === 'text' && (
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-[#0A1633]/10">
                <label className="sm:col-span-2 block text-xs">
                  <span className="font-semibold text-[#0A1633]">Text Box Content</span>
                  <input
                    type="text"
                    value={textValue}
                    onChange={(e) => setTextValue(e.target.value)}
                    placeholder="Type text to stamp on PDF..."
                    className="mt-1 w-full h-9 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-semibold text-[#0A1633]">Font Size ({textSize}px)</span>
                  <input
                    type="number"
                    min={8}
                    max={48}
                    value={textSize}
                    onChange={(e) => setTextSize(Number(e.target.value) || 14)}
                    className="mt-1 w-full h-9 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                  />
                </label>
                <div className="flex items-end gap-2">
                  <label className="block text-xs">
                    <span className="font-semibold text-[#0A1633]">Color</span>
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="mt-1 block w-12 h-9 rounded-lg border border-[#0A1633]/20 cursor-pointer"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => placeAnnotationAt(12, 18)}
                    className="flex-1 h-9 px-3 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
                  >
                    Insert Center
                  </button>
                </div>
              </div>
            )}

            {activeTool === 'signature' && (
              <div className="pt-2 border-t border-[#0A1633]/10 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSigTab('draw')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      sigTab === 'draw' ? 'bg-[#0A1633] text-white' : 'bg-white border border-[#0A1633]/15'
                    }`}
                  >
                    Draw Signature
                  </button>
                  <button
                    type="button"
                    onClick={() => setSigTab('type')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      sigTab === 'type' ? 'bg-[#0A1633] text-white' : 'bg-white border border-[#0A1633]/15'
                    }`}
                  >
                    Type Signature
                  </button>
                  <button
                    type="button"
                    onClick={() => placeAnnotationAt(62, 82)}
                    className="ml-auto px-3 py-1.5 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
                  >
                    Place Bottom-Right
                  </button>
                </div>
                {sigTab === 'draw' ? (
                  <div className="space-y-2">
                    <canvas
                      ref={sigCanvasRef}
                      width={420}
                      height={110}
                      onPointerDown={startDrawSig}
                      onPointerMove={moveDrawSig}
                      onPointerUp={endDrawSig}
                      onPointerLeave={endDrawSig}
                      className="w-full max-w-md h-28 bg-white rounded-lg border border-[#0A1633]/20 touch-none cursor-crosshair"
                    />
                    <div className="flex items-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={clearSigPad}
                        className="text-red-600 font-semibold cursor-pointer"
                      >
                        Clear Pad
                      </button>
                      <span className="text-[#0A1633]/65">
                        Draw above, then click anywhere on the PDF page below to stamp it.
                      </span>
                    </div>
                  </div>
                ) : (
                  <input
                    type="text"
                    value={typedSig}
                    onChange={(e) => setTypedSig(e.target.value)}
                    placeholder="Type full name for cursive signature..."
                    className="w-full max-w-md h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white font-serif italic text-lg"
                  />
                )}
              </div>
            )}

            {activeTool === 'image' && (
              <div className="pt-2 border-t border-[#0A1633]/10 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="px-4 py-2 rounded-lg bg-[#0A1633] text-white text-xs font-semibold cursor-pointer"
                >
                  {uploadedImgUrl ? 'Change Image' : 'Upload PNG / JPG Image'}
                </button>
                <label className="text-xs flex items-center gap-2">
                  <span className="font-semibold text-[#0A1633]">Width ({imageWidthPct}%)</span>
                  <input
                    type="range"
                    min={8}
                    max={60}
                    value={imageWidthPct}
                    onChange={(e) => setImageWidthPct(Number(e.target.value))}
                    className="accent-[#1D4ED8]"
                  />
                </label>
                {uploadedImgUrl && (
                  <button
                    type="button"
                    onClick={() => placeAnnotationAt(35, 35)}
                    className="px-3 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
                  >
                    Place on Page
                  </button>
                )}
              </div>
            )}

            {activeTool === 'highlight' && (
              <div className="pt-2 border-t border-[#0A1633]/10 flex flex-wrap items-center gap-4 text-xs">
                <label className="flex items-center gap-2">
                  <span className="font-semibold text-[#0A1633]">Highlight Color</span>
                  <input
                    type="color"
                    value={highlightColor}
                    onChange={(e) => setHighlightColor(e.target.value)}
                    className="w-8 h-8 rounded border border-[#0A1633]/20 cursor-pointer"
                  />
                </label>
                <label className="flex items-center gap-2">
                  <span className="font-semibold text-[#0A1633]">Width ({highlightW}%)</span>
                  <input
                    type="range"
                    min={10}
                    max={80}
                    value={highlightW}
                    onChange={(e) => setHighlightW(Number(e.target.value))}
                  />
                </label>
                <label className="flex items-center gap-2">
                  <span className="font-semibold text-[#0A1633]">Height ({highlightH}%)</span>
                  <input
                    type="range"
                    min={2}
                    max={25}
                    value={highlightH}
                    onChange={(e) => setHighlightH(Number(e.target.value))}
                  />
                </label>
              </div>
            )}
          </div>

          {/* Page Navigation + Undo */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={activePos === 0}
                onClick={() => setActivePos((p) => Math.max(0, p - 1))}
                className="p-2 rounded-lg border border-[#0A1633]/20 disabled:opacity-40 cursor-pointer"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs sm:text-sm font-semibold text-[#0A1633] tabular-nums">
                Page {activePos + 1} of {pageOrder.length}
              </span>
              <button
                type="button"
                disabled={activePos >= pageOrder.length - 1}
                onClick={() => setActivePos((p) => Math.min(pageOrder.length - 1, p + 1))}
                className="p-2 rounded-lg border border-[#0A1633]/20 disabled:opacity-40 cursor-pointer"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {annotations.length > 0 && (
                <button
                  type="button"
                  onClick={() => setAnnotations((prev) => prev.slice(0, -1))}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-[#0A1633]/20 text-[#0A1633] cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>Undo Last Edit ({annotations.length})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-[#0A1633]/20 text-[#0A1633] cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Open Different PDF</span>
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={handleExportPdf}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                <span>{isExporting ? 'Saving PDF...' : 'Download Edited PDF'}</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {statusMsg && (
            <p className="text-xs font-semibold text-[#1D4ED8]">{statusMsg}</p>
          )}

          {/* Interactive PDF Page Canvas Preview + Live Annotation Overlays */}
          <div className="rounded-xl bg-[#0A1633]/5 border border-[#0A1633]/12 p-4 overflow-x-auto flex justify-center">
            <div
              className="relative shadow-md bg-white border border-[#0A1633]/15"
              style={{ width: canvasDims.w, maxWidth: '100%' }}
            >
              <canvas
                ref={previewCanvasRef}
                onClick={handleCanvasClick}
                className="w-full h-auto block cursor-crosshair"
              />
              {isRendering && (
                <div className="absolute inset-0 bg-white/60 flex items-center justify-center text-xs font-semibold text-[#0A1633]">
                  Rendering PDF page...
                </div>
              )}

              {/* Live Visual Overlays on Preview */}
              {activePageAnnotations.map((ann) => (
                <div
                  key={ann.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setAnnotations((prev) => prev.filter((item) => item.id !== ann.id));
                  }}
                  title="Click overlay to remove"
                  style={{
                    left: `${ann.xPct}%`,
                    top: `${ann.yPct}%`,
                    ...(ann.kind === 'highlight'
                      ? {
                          width: `${ann.wPct}%`,
                          height: `${ann.hPct}%`,
                          backgroundColor: ann.color,
                          opacity: 0.45,
                        }
                      : ann.kind === 'text'
                        ? {
                            color: ann.color,
                            fontSize: `${Math.max(10, ann.fontSize)}px`,
                          }
                        : { width: `${ann.wPct}%` }),
                  }}
                  className="absolute cursor-pointer group border border-transparent hover:border-red-500 rounded-xs"
                >
                  {ann.kind === 'text' && (
                    <span className="font-bold whitespace-nowrap leading-none">{ann.text}</span>
                  )}
                  {(ann.kind === 'image' || ann.kind === 'signature') && (
                    <img src={ann.dataUrl} alt={ann.label} className="w-full h-auto pointer-events-none" />
                  )}
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs text-[#0A1633]/60 text-center">
            Tip: Click anywhere on the PDF page above to place the selected Text, Signature, Image, or Highlight. Click an existing overlay to remove it.
          </p>
        </>
      )}
    </div>
  );
};
