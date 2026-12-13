import React, { useRef, useState } from 'react';
import { Download, Upload, ZoomIn, AlertCircle } from 'lucide-react';

export const ImageUpscalerProTool: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [upscaledUrl, setUpscaledUrl] = useState<string | null>(null);
  const [upscaledBlob, setUpscaledBlob] = useState<Blob | null>(null);
  const [factor, setFactor] = useState<2 | 4>(2);
  const [enhanceOn, setEnhanceOn] = useState(true);
  const [compareSplit, setCompareSplit] = useState(50);
  const [dims, setDims] = useState<{ ow: number; oh: number; nw: number; nh: number } | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runUpscale = async (file: File, scaleFactor: 2 | 4, enhance: boolean) => {
    setError(null);
    setIsWorking(true);
    const srcObjUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Could not load this image. Please upload JPG, PNG, or WebP.'));
        el.src = srcObjUrl;
      });

      const ow = img.naturalWidth || 640;
      const oh = img.naturalHeight || 480;
      const targetRawW = ow * scaleFactor;
      const targetRawH = oh * scaleFactor;
      const cap = Math.min(1, 4096 / Math.max(targetRawW, targetRawH));
      const nw = Math.max(4, Math.round(targetRawW * cap));
      const nh = Math.max(4, Math.round(targetRawH * cap));

      // Progressive multi-step canvas interpolation preserves sharpness cleanly
      let curCanvas = document.createElement('canvas');
      curCanvas.width = ow;
      curCanvas.height = oh;
      const c0 = curCanvas.getContext('2d')!;
      c0.drawImage(img, 0, 0, ow, oh);

      const steps = scaleFactor === 4 ? 2 : 1;
      for (let s = 1; s <= steps; s++) {
        const stepW = s === steps ? nw : Math.round(ow + (nw - ow) * 0.5);
        const stepH = s === steps ? nh : Math.round(oh + (nh - oh) * 0.5);
        const nextCanvas = document.createElement('canvas');
        nextCanvas.width = stepW;
        nextCanvas.height = stepH;
        const nCtx = nextCanvas.getContext('2d')!;
        nCtx.imageSmoothingEnabled = true;
        nCtx.imageSmoothingQuality = 'high';
        nCtx.drawImage(curCanvas, 0, 0, stepW, stepH);
        curCanvas = nextCanvas;
      }

      if (enhance) {
        const ctx = curCanvas.getContext('2d')!;
        const imgData = ctx.getImageData(0, 0, nw, nh);
        const px = imgData.data;
        const copy = new Uint8ClampedArray(px);
        const row = nw * 4;

        // 3x3 Unsharp-mask + crisp micro-contrast S-curve
        const sharpAmount = scaleFactor === 4 ? 0.68 : 0.55;
        for (let y = 1; y < nh - 1; y++) {
          const yOff = y * row;
          for (let x = 1; x < nw - 1; x++) {
            const p = yOff + x * 4;
            for (let c = 0; c < 3; c++) {
              const center = copy[p + c];
              const blur =
                (copy[p - row + c] + copy[p + row + c] + copy[p - 4 + c] + copy[p + 4 + c]) * 0.25;
              let val = center + (center - blur) * (1 + sharpAmount * 1.25);
              // Gentle contrast curve
              val = (val - 128) * 1.07 + 128;
              px[p + c] = val < 0 ? 0 : val > 255 ? 255 : Math.round(val);
            }
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }

      const jpgBlob = await new Promise<Blob>((resolve, reject) => {
        curCanvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Failed to encode upscaled JPG.'))),
          'image/jpeg',
          0.95,
        );
      });

      if (originalUrl) URL.revokeObjectURL(originalUrl);
      if (upscaledUrl) URL.revokeObjectURL(upscaledUrl);

      setOriginalUrl(srcObjUrl);
      setUpscaledBlob(jpgBlob);
      setUpscaledUrl(URL.createObjectURL(jpgBlob));
      setDims({ ow, oh, nw, nh });
      setCompareSplit(50);
    } catch (err) {
      URL.revokeObjectURL(srcObjUrl);
      setError(err instanceof Error ? err.message : 'Upscaling failed.');
    } finally {
      setIsWorking(false);
    }
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setSourceFile(file);
    runUpscale(file, factor, enhanceOn);
  };

  const handleDownload = () => {
    if (!upscaledBlob) return;
    const base = (sourceFile?.name || 'image').replace(/\.[^.]+$/, '');
    const url = URL.createObjectURL(upscaledBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${base}-upscaled-${factor}x.jpg`;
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
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => handleFile(e.target.files?.[0])}
        className="hidden"
      />

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-[#0A1633]/70 mb-2">
            Upscale Factor
          </span>
          <div className="grid grid-cols-2 gap-2">
            {([2, 4] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setFactor(f);
                  if (sourceFile) runUpscale(sourceFile, f, enhanceOn);
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold border cursor-pointer ${
                  factor === f
                    ? 'bg-[#0A1633] text-white border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                {f}x HD Resolution
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-start gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-sm text-[#0A1633] cursor-pointer">
            <input
              type="checkbox"
              checked={enhanceOn}
              onChange={(e) => {
                const next = e.target.checked;
                setEnhanceOn(next);
                if (sourceFile) runUpscale(sourceFile, factor, next);
              }}
            />
            <span className="font-semibold">Crisp Edge Sharpen + Contrast Enhance</span>
          </label>
        </div>
      </div>

      {/* Upload Box */}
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
        className="rounded-xl border-2 border-dashed border-[#059669]/35 bg-[#FAF8F3]/70 hover:border-[#059669] p-7 text-center cursor-pointer transition-colors"
      >
        <div className="w-11 h-11 mx-auto rounded-xl bg-[#059669]/10 text-[#059669] flex items-center justify-center">
          <Upload className="w-5 h-5" />
        </div>
        <p className="mt-3 font-display font-bold text-base text-[#0A1633]">
          {sourceFile ? `Loaded: ${sourceFile.name}` : 'Upload JPG, PNG, or WebP Image to Upscale 2x / 4x'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Real browser Canvas pixel upscaling + unsharp mask sharpening — click to change image
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {upscaledUrl && originalUrl && dims && (
        <div className="space-y-4 pt-4 border-t border-[#0A1633]/10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#059669]/10 text-[#059669] text-xs font-bold">
                <ZoomIn className="w-3.5 h-3.5" />
                {dims.ow}×{dims.oh} → {dims.nw}×{dims.nh}px ({factor}x)
              </span>
              {isWorking && <span className="text-xs font-semibold text-[#0A1633]/70">Updating...</span>}
            </div>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Upscaled JPG</span>
            </button>
          </div>

          {/* Interactive Before/After Slider */}
          <div className="flex items-center justify-between text-xs font-semibold text-[#0A1633]/75">
            <span>Upscaled ({factor}x Enhanced) — Left</span>
            <span>Original — Right</span>
          </div>
          <div
            onPointerMove={(e) => {
              if (e.buttons !== 1 && e.pointerType === 'mouse') return;
              const rect = e.currentTarget.getBoundingClientRect();
              const pct = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / Math.max(1, rect.width)) * 100)));
              setCompareSplit(pct);
            }}
            onPointerDown={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const pct = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / Math.max(1, rect.width)) * 100)));
              setCompareSplit(pct);
            }}
            className="relative rounded-xl overflow-hidden border border-[#0A1633]/15 bg-[#0A1633]/5 select-none cursor-ew-resize touch-none"
          >
            <img
              src={originalUrl}
              alt="Original uploaded image"
              className="w-full max-h-[420px] object-contain block mx-auto"
            />
            <img
              src={upscaledUrl}
              alt="Upscaled high resolution output"
              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
              style={{ clipPath: `inset(0 ${100 - compareSplit}% 0 0)` }}
            />
            <div
              className="absolute inset-y-0 w-0.5 bg-[#C9A227] shadow-[0_0_8px_rgba(0,0,0,0.6)] pointer-events-none"
              style={{ left: `${compareSplit}%` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-[#0A1633] text-[#E5C158] border-2 border-[#C9A227] flex items-center justify-center text-[10px] font-bold">
                ↔
              </div>
            </div>
          </div>
          <label className="flex items-center gap-3 text-xs font-semibold text-[#0A1633]">
            <span>Drag Before / After ({compareSplit}%)</span>
            <input
              type="range"
              min={0}
              max={100}
              value={compareSplit}
              onChange={(e) => setCompareSplit(Number(e.target.value))}
              className="flex-1 accent-[#059669]"
            />
          </label>
        </div>
      )}
    </div>
  );
};
