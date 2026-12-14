import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Eraser, Loader2, PenTool, Undo2 } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

interface StrokePath {
  color: string;
  width: number;
  points: { x: number; y: number }[];
}

const PEN_COLORS = ['#0A1633', '#000000', '#1D4ED8', '#7C3AED', '#DC2626'];

export const SignatureMakerTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [penColor, setPenColor] = useState('#0A1633');
  const [penThickness, setPenThickness] = useState(4);
  const [transparentBg, setTransparentBg] = useState(true);
  const [strokes, setStrokes] = useState<StrokePath[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const currentStrokeRef = useRef<StrokePath | null>(null);
  const isDrawingRef = useRef(false);

  const redrawCanvas = (allStrokes: StrokePath[], active?: StrokePath | null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!transparentBg) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (loaded) {
      const scale = Math.min(canvas.width / loaded.width, canvas.height / loaded.height);
      const dw = loaded.width * scale;
      const dh = loaded.height * scale;
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.drawImage(loaded.img, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
      ctx.restore();
    }

    const list = active ? [...allStrokes, active] : allStrokes;
    for (const stroke of list) {
      if (stroke.points.length === 0) continue;
      ctx.save();
      ctx.strokeStyle = stroke.color;
      ctx.fillStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (stroke.points.length === 1) {
        ctx.beginPath();
        ctx.arc(stroke.points[0].x, stroke.points[0].y, stroke.width / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        for (let i = 1; i < stroke.points.length - 1; i++) {
          const midX = (stroke.points[i].x + stroke.points[i + 1].x) / 2;
          const midY = (stroke.points[i].y + stroke.points[i + 1].y) / 2;
          ctx.quadraticCurveTo(stroke.points[i].x, stroke.points[i].y, midX, midY);
        }
        const last = stroke.points[stroke.points.length - 1];
        ctx.lineTo(last.x, last.y);
        ctx.stroke();
      }
      ctx.restore();
    }
  };

  useEffect(() => {
    redrawCanvas(strokes);
  }, [strokes, transparentBg, loaded]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Safe fallback when pointer capture is unavailable
    }
    const pt = getCoords(e);
    const s: StrokePath = { color: penColor, width: penThickness, points: [pt] };
    currentStrokeRef.current = s;
    isDrawingRef.current = true;
    setStatusMsg(null);
    redrawCanvas(strokes, s);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !currentStrokeRef.current) return;
    currentStrokeRef.current.points.push(getCoords(e));
    redrawCanvas(strokes, currentStrokeRef.current);
  };

  const finishStroke = () => {
    if (!isDrawingRef.current || !currentStrokeRef.current) return;
    const completed = currentStrokeRef.current;
    currentStrokeRef.current = null;
    isDrawingRef.current = false;
    setStrokes((prev) => [...prev, completed]);
  };

  const handleDownload = async () => {
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = 960;
      exportCanvas.height = 420;
      const ctx = exportCanvas.getContext('2d')!;
      ctx.clearRect(0, 0, exportCanvas.width, exportCanvas.height);
      if (!transparentBg) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
      }

      for (const stroke of strokes) {
        if (stroke.points.length === 0) continue;
        ctx.save();
        ctx.strokeStyle = stroke.color;
        ctx.fillStyle = stroke.color;
        ctx.lineWidth = stroke.width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (stroke.points.length === 1) {
          ctx.beginPath();
          ctx.arc(stroke.points[0].x, stroke.points[0].y, stroke.width / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
          for (let i = 1; i < stroke.points.length - 1; i++) {
            const midX = (stroke.points[i].x + stroke.points[i + 1].x) / 2;
            const midY = (stroke.points[i].y + stroke.points[i + 1].y) / 2;
            ctx.quadraticCurveTo(stroke.points[i].x, stroke.points[i].y, midX, midY);
          }
          const last = stroke.points[stroke.points.length - 1];
          ctx.lineTo(last.x, last.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      await downloadCanvasAsFile(
        exportCanvas,
        `signature-${transparentBg ? 'transparent' : 'white'}.png`,
        'image/png',
        1,
      );
      setStatusMsg(
        `Downloaded signature-${transparentBg ? 'transparent' : 'white'}.png (${strokes.length} stroke${strokes.length === 1 ? '' : 's'})`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export signature PNG.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <ImageDropzoneBar
        loaded={loaded}
        onImageLoaded={(info) => {
          setLoaded(info);
          setStatusMsg(null);
        }}
        onError={setError}
        extraMeta="Optional: Upload reference signature photo to trace · Draw directly below"
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_330px] gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/15 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:14px_14px] p-3 sm:p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#0A1633]/75 px-1">
            <span>Sign inside the pad below (mouse or touch)</span>
            <span>{strokes.length} stroke{strokes.length === 1 ? '' : 's'}</span>
          </div>
          <canvas
            ref={canvasRef}
            width={960}
            height={420}
            data-testid="signature-preview-canvas"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishStroke}
            onPointerCancel={finishStroke}
            className="w-full h-auto rounded-lg border-2 border-dashed border-[#0A1633]/25 touch-none cursor-crosshair shadow-inner"
          />
        </div>

        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
              <PenTool className="w-4 h-4 text-[#7C3AED]" />
              <span>Digital Signature Pad</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStrokes((prev) => prev.slice(0, -1))}
                disabled={strokes.length === 0}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/75 hover:text-[#0A1633] disabled:opacity-40 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Undo</span>
              </button>
              <button
                type="button"
                data-testid="signature-clear-btn"
                onClick={() => setStrokes([])}
                className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:text-red-900 cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[#0A1633] block">Ink Pen Color</span>
            <div className="flex flex-wrap items-center gap-2">
              {PEN_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  data-sig-color={hex}
                  onClick={() => setPenColor(hex)}
                  style={{ backgroundColor: hex }}
                  className={`w-7 h-7 rounded-lg border-2 cursor-pointer ${
                    penColor.toLowerCase() === hex.toLowerCase()
                      ? 'border-[#E5C158] ring-2 ring-[#7C3AED]/40'
                      : 'border-[#0A1633]/20'
                  }`}
                />
              ))}
              <input
                type="color"
                aria-label="Custom ink color"
                value={penColor}
                onChange={(e) => setPenColor(e.target.value)}
                className="w-8 h-7 rounded border border-[#0A1633]/20 cursor-pointer bg-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-[#0A1633]">
              <label htmlFor="sig-thickness-slider">Stroke Thickness</label>
              <span className="font-mono tabular-nums text-[#7C3AED]">{penThickness}px</span>
            </div>
            <input
              id="sig-thickness-slider"
              type="range"
              min={1}
              max={14}
              value={penThickness}
              onChange={(e) => setPenThickness(Number(e.target.value))}
              className="w-full accent-[#7C3AED]"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-[#0A1633] bg-white rounded-lg border border-[#0A1633]/12 px-3 py-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={transparentBg}
              onChange={(e) => setTransparentBg(e.target.checked)}
              className="accent-[#7C3AED]"
            />
            <span>Transparent PNG Background</span>
          </label>

          <button
            type="button"
            data-testid="signature-download-btn"
            onClick={handleDownload}
            disabled={isExporting || strokes.length === 0}
            className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
            <span>Download Transparent PNG</span>
          </button>

          {statusMsg && (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
