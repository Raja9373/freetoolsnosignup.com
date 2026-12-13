import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Brush,
  Download,
  Eraser,
  Eye,
  Loader2,
  RotateCcw,
  Undo2,
  Upload,
} from 'lucide-react';

interface Stroke {
  size: number;
  points: { x: number; y: number }[];
}

/**
 * Onion-peel inward boundary interpolation + multi-pass harmonic diffusion inpainting.
 * Fills painted watermark/object regions cleanly using surrounding background pixels and gradients,
 * avoiding boxy blur patches.
 */
function inpaintMaskedRegion(
  srcData: Uint8ClampedArray,
  maskBinary: Uint8Array,
  w: number,
  h: number,
): Uint8ClampedArray {
  const total = w * h;
  const out = new Uint8ClampedArray(srcData);

  // 1px dilation expands painted brush edges slightly so watermark anti-aliasing halo is removed cleanly
  const workMask = new Uint8Array(total);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      if (maskBinary[row + x] === 1) {
        for (let dy = -1; dy <= 1; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= h) continue;
          const nRow = ny * w;
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            if (nx >= 0 && nx < w) workMask[nRow + nx] = 1;
          }
        }
      }
    }
  }

  // Known pixel flags (0 = unknown inside mask, 1 = original known or already synthesized)
  const known = new Uint8Array(total);
  let remaining = 0;
  for (let i = 0; i < total; i++) {
    if (workMask[i] === 0) known[i] = 1;
    else remaining++;
  }
  if (remaining === 0) return out;

  // Step 1: Fast multi-ring onion-peel synthesis from unmasked boundary inward
  const dx8 = [-1, 0, 1, -1, 1, -1, 0, 1];
  const dy8 = [-1, -1, -1, 0, 0, 1, 1, 1];
  const w8 = [0.7, 1.0, 0.7, 1.0, 1.0, 0.7, 1.0, 0.7];

  const frontier: number[] = [];
  for (let pass = 0; pass < 400 && remaining > 0; pass++) {
    frontier.length = 0;
    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const idx = row + x;
        if (known[idx] !== 0) continue;
        // Has at least one known neighbor?
        if (
          (x > 0 && known[idx - 1] === 1) ||
          (x < w - 1 && known[idx + 1] === 1) ||
          (y > 0 && known[idx - w] === 1) ||
          (y < h - 1 && known[idx + w] === 1)
        ) {
          frontier.push(idx);
        }
      }
    }
    if (frontier.length === 0) break;

    for (let f = 0; f < frontier.length; f++) {
      const idx = frontier[f];
      const cx = idx % w;
      const cy = (idx - cx) / w;
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let weightSum = 0;

      // Sample 8-neighbors plus 2px ring for natural gradient continuation
      for (let k = 0; k < 8; k++) {
        const nx = cx + dx8[k];
        const ny = cy + dy8[k];
        if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
          const nIdx = ny * w + nx;
          if (known[nIdx] === 1) {
            const p = nIdx * 4;
            const wt = w8[k];
            rSum += out[p] * wt;
            gSum += out[p + 1] * wt;
            bSum += out[p + 2] * wt;
            weightSum += wt;
          }
        }
      }

      if (weightSum > 0) {
        const p = idx * 4;
        out[p] = Math.round(rSum / weightSum);
        out[p + 1] = Math.round(gSum / weightSum);
        out[p + 2] = Math.round(bSum / weightSum);
        out[p + 3] = 255;
      }
    }

    for (let f = 0; f < frontier.length; f++) {
      known[frontier[f]] = 1;
      remaining--;
    }
  }

  // Step 2: Collect masked indices once for 14-iteration harmonic Laplace relaxation
  // (smooths any directional seam while keeping non-masked boundary pixels locked)
  const maskedIndices: number[] = [];
  for (let i = 0; i < total; i++) {
    if (workMask[i] === 1) maskedIndices.push(i);
  }

  const scratch = new Uint8ClampedArray(out.length);
  for (let iter = 0; iter < 14; iter++) {
    for (let m = 0; m < maskedIndices.length; m++) {
      const idx = maskedIndices[m];
      const cx = idx % w;
      const cy = (idx - cx) / w;
      let rAcc = 0;
      let gAcc = 0;
      let bAcc = 0;
      let cnt = 0;

      for (let k = 0; k < 8; k++) {
        const nx = cx + dx8[k];
        const ny = cy + dy8[k];
        if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
          const np = (ny * w + nx) * 4;
          const wt = w8[k];
          rAcc += out[np] * wt;
          gAcc += out[np + 1] * wt;
          bAcc += out[np + 2] * wt;
          cnt += wt;
        }
      }
      const p = idx * 4;
      scratch[p] = Math.round(rAcc / cnt);
      scratch[p + 1] = Math.round(gAcc / cnt);
      scratch[p + 2] = Math.round(bAcc / cnt);
    }

    for (let m = 0; m < maskedIndices.length; m++) {
      const p = maskedIndices[m] * 4;
      out[p] = scratch[p];
      out[p + 1] = scratch[p + 1];
      out[p + 2] = scratch[p + 2];
    }
  }

  return out;
}

export const WatermarkRemoverTool: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const origCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cleanedCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [brushSize, setBrushSize] = useState<number>(28);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const activeStrokeRef = useRef<Stroke | null>(null);

  const [hasCleaned, setHasCleaned] = useState(false);
  const [showBefore, setShowBefore] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const redrawDisplay = (showMaskOverlay: boolean, useOriginal: boolean) => {
    const display = displayCanvasRef.current;
    const base = useOriginal || !cleanedCanvasRef.current ? origCanvasRef.current : cleanedCanvasRef.current;
    const mask = maskCanvasRef.current;
    if (!display || !base) return;
    display.width = base.width;
    display.height = base.height;
    const ctx = display.getContext('2d')!;
    ctx.clearRect(0, 0, display.width, display.height);
    ctx.drawImage(base, 0, 0);
    if (showMaskOverlay && mask) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.drawImage(mask, 0, 0);
      ctx.restore();
    }
  };

  const rebuildMaskFromStrokes = (strokeList: Stroke[], w: number, h: number) => {
    if (!maskCanvasRef.current) {
      maskCanvasRef.current = document.createElement('canvas');
    }
    const mask = maskCanvasRef.current;
    mask.width = w;
    mask.height = h;
    const mCtx = mask.getContext('2d')!;
    mCtx.clearRect(0, 0, w, h);
    mCtx.strokeStyle = '#EF4444';
    mCtx.fillStyle = '#EF4444';
    mCtx.lineCap = 'round';
    mCtx.lineJoin = 'round';

    for (const st of strokeList) {
      if (st.points.length === 0) continue;
      mCtx.lineWidth = st.size;
      if (st.points.length === 1) {
        mCtx.beginPath();
        mCtx.arc(st.points[0].x, st.points[0].y, st.size / 2, 0, Math.PI * 2);
        mCtx.fill();
      } else {
        mCtx.beginPath();
        mCtx.moveTo(st.points[0].x, st.points[0].y);
        for (let i = 1; i < st.points.length; i++) {
          mCtx.lineTo(st.points[i].x, st.points[i].y);
        }
        mCtx.stroke();
      }
    }
  };

  useEffect(() => {
    if (!dims) return;
    rebuildMaskFromStrokes(strokes, dims.w, dims.h);
    redrawDisplay(!hasCleaned || !showBefore, showBefore);
  }, [strokes, dims, hasCleaned, showBefore]);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setError(null);
    const objUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const nw = img.naturalWidth || 800;
      const nh = img.naturalHeight || 600;
      const maxEdge = 1600;
      const scale = Math.min(1, maxEdge / Math.max(nw, nh));
      const w = Math.max(16, Math.round(nw * scale));
      const h = Math.max(16, Math.round(nh * scale));

      const orig = document.createElement('canvas');
      orig.width = w;
      orig.height = h;
      orig.getContext('2d')!.drawImage(img, 0, 0, w, h);

      origCanvasRef.current = orig;
      cleanedCanvasRef.current = null;
      maskCanvasRef.current = document.createElement('canvas');
      maskCanvasRef.current.width = w;
      maskCanvasRef.current.height = h;

      setSourceFile(file);
      setDims({ w, h });
      setStrokes([]);
      setHasCleaned(false);
      setShowBefore(false);
      URL.revokeObjectURL(objUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objUrl);
      setError('Could not open image file. Upload JPG, PNG, or WebP.');
    };
    img.src = objUrl;
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = displayCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return null;
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dims) return;
    const pt = getCanvasPoint(e);
    if (!pt) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    // Brush scale proportional to display resolution
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleFactor = dims.w / Math.max(1, rect.width);
    const stroke: Stroke = { size: Math.max(4, brushSize * scaleFactor), points: [pt] };
    activeStrokeRef.current = stroke;
    setHasCleaned(false);
    setShowBefore(false);
    setStrokes((prev) => [...prev, stroke]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeStrokeRef.current || !dims) return;
    const pt = getCanvasPoint(e);
    if (!pt) return;
    activeStrokeRef.current.points.push(pt);
    rebuildMaskFromStrokes([...strokes.slice(0, -1), activeStrokeRef.current], dims.w, dims.h);
    redrawDisplay(true, false);
  };

  const handlePointerUp = () => {
    if (!activeStrokeRef.current) return;
    activeStrokeRef.current = null;
    setStrokes((prev) => [...prev]);
  };

  const handleRemoveWatermark = async () => {
    const orig = origCanvasRef.current;
    const mask = maskCanvasRef.current;
    if (!orig || !mask || strokes.length === 0) {
      setError('Paint over the watermark or unwanted object with the red brush first.');
      return;
    }
    setError(null);
    setIsWorking(true);
    await new Promise((r) => setTimeout(r, 20));
    try {
      const w = orig.width;
      const h = orig.height;
      const origCtx = orig.getContext('2d')!;
      const maskCtx = mask.getContext('2d')!;

      const srcImgData = origCtx.getImageData(0, 0, w, h);
      const maskData = maskCtx.getImageData(0, 0, w, h).data;
      const binaryMask = new Uint8Array(w * h);
      let paintedPixels = 0;
      for (let i = 0; i < w * h; i++) {
        if (maskData[i * 4 + 3] > 20) {
          binaryMask[i] = 1;
          paintedPixels++;
        }
      }

      if (paintedPixels === 0) {
        setError('Paint over the watermark area before clicking Remove Watermark.');
        return;
      }

      const inpainted = inpaintMaskedRegion(srcImgData.data, binaryMask, w, h);
      const outCanvas = document.createElement('canvas');
      outCanvas.width = w;
      outCanvas.height = h;
      const outCtx = outCanvas.getContext('2d')!;
      outCtx.putImageData(new ImageData(new Uint8ClampedArray(inpainted), w, h), 0, 0);

      cleanedCanvasRef.current = outCanvas;
      setHasCleaned(true);
      setShowBefore(false);
      redrawDisplay(false, false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Watermark inpainting failed.');
    } finally {
      setIsWorking(false);
    }
  };

  const handleUndo = () => {
    setStrokes((prev) => prev.slice(0, -1));
    setHasCleaned(false);
  };

  const handleClearMask = () => {
    setStrokes([]);
    setHasCleaned(false);
    setShowBefore(false);
  };

  const handleDownload = async () => {
    const canvas = cleanedCanvasRef.current || origCanvasRef.current;
    if (!canvas) return;
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png'),
    );
    if (!blob) return;
    const base = (sourceFile?.name || 'cleaned-photo').replace(/\.[^.]+$/, '');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${base}-watermark-removed.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={(e) => handleFile(e.target.files?.[0])}
        className="hidden"
      />

      {!dims ? (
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
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className="rounded-xl border-2 border-dashed border-[#7C3AED]/35 bg-[#FAF8F3]/75 hover:border-[#7C3AED] p-8 text-center cursor-pointer transition-colors"
        >
          <div className="w-11 h-11 mx-auto rounded-xl bg-[#7C3AED]/10 text-[#7C3AED] flex items-center justify-center">
            <Upload className="w-5 h-5" />
          </div>
          <p className="mt-3 font-display font-bold text-base text-[#0A1633]">
            Upload Photo to Paint & Remove Watermark
          </p>
          <p className="mt-1 text-xs text-[#0A1633]/65">
            Paint over logos, watermarks, date stamps, or unwanted spots with the brush → clean texture inpainting
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Brush Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
            <label className="flex items-center gap-3 text-xs sm:text-sm min-w-[220px]">
              <Brush className="w-4 h-4 text-[#EF4444] shrink-0" />
              <span className="font-semibold text-[#0A1633]">Brush ({brushSize}px)</span>
              <input
                type="range"
                min={8}
                max={72}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="flex-1 accent-[#7C3AED]"
              />
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={strokes.length === 0}
                onClick={handleUndo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0A1633]/20 bg-white text-xs font-semibold text-[#0A1633] cursor-pointer disabled:opacity-40"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Undo</span>
              </button>
              <button
                type="button"
                disabled={strokes.length === 0}
                onClick={handleClearMask}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0A1633]/20 bg-white text-xs font-semibold text-[#0A1633] cursor-pointer disabled:opacity-40"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear Mask</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg border border-[#0A1633]/20 bg-white text-xs font-semibold text-[#0A1633] cursor-pointer"
              >
                Change Photo
              </button>
            </div>
          </div>

          {/* Interactive Brush Canvas */}
          <div className="rounded-xl bg-[#0A1633]/5 border border-[#0A1633]/12 p-3 flex justify-center overflow-hidden">
            <canvas
              ref={displayCanvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className="max-w-full max-h-[460px] object-contain rounded-lg cursor-crosshair touch-none shadow-xs"
            />
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#0A1633]/65">
              {hasCleaned
                ? 'Watermark removed via multi-pass inward boundary inpainting. Paint more areas if needed.'
                : 'Drag across any watermark, text, or logo to highlight in red, then click Remove Watermark.'}
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isWorking || strokes.length === 0}
                onClick={handleRemoveWatermark}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {isWorking ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Eraser className="w-4 h-4 text-[#E5C158]" />}
                <span>{isWorking ? 'Inpainting Pixels...' : 'Remove Watermark'}</span>
              </button>

              {hasCleaned && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowBefore((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer ${
                      showBefore
                        ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                        : 'bg-white text-[#0A1633] border-[#0A1633]/20'
                    }`}
                  >
                    <Eye className="w-4 h-4" />
                    <span>{showBefore ? 'Viewing Original' : 'Before / After'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#B28E1D] text-[#0A1633] text-sm font-bold cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Clean PNG</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
