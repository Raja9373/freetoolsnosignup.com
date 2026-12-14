import React, { useEffect, useRef, useState } from 'react';
import { Download, Layers, Trash2, Upload } from 'lucide-react';
import {
  boxBlurImageData,
  downloadCanvasPng,
  loadImageFromFile,
} from './image27Export';

export const ImageBlurBackgroundTool: React.FC = () => {
  const [fileName, setFileName] = useState('');
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [blurStrength, setBlurStrength] = useState(20);
  const [fgPercent, setFgPercent] = useState(76);
  const [outDims, setOutDims] = useState<{ w: number; h: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  useEffect(() => {
    if (!sourceImg || !canvasRef.current) return;
    const w = sourceImg.naturalWidth;
    const h = sourceImg.naturalHeight;
    const canvas = canvasRef.current;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Build genuinely pixel-blurred background via multi-step downscale + separable box blur
    if (blurStrength > 0) {
      const downFactor = Math.max(1, Math.min(6, Math.round(blurStrength / 8) + 1));
      const bw = Math.max(16, Math.round(w / downFactor));
      const bh = Math.max(16, Math.round(h / downFactor));
      const work = document.createElement('canvas');
      work.width = bw;
      work.height = bh;
      const wCtx = work.getContext('2d');
      if (wCtx) {
        wCtx.imageSmoothingEnabled = true;
        wCtx.imageSmoothingQuality = 'high';
        wCtx.drawImage(sourceImg, 0, 0, bw, bh);
        const imgData = wCtx.getImageData(0, 0, bw, bh);
        const pixelRadius = Math.max(1, Math.round(blurStrength / downFactor));
        const blurred = boxBlurImageData(imgData, pixelRadius);
        wCtx.putImageData(blurred, 0, 0);

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(work, 0, 0, w, h);
      }
    } else {
      ctx.drawImage(sourceImg, 0, 0, w, h);
    }

    // Subtle dark scrim so the sharp centered foreground pops crisply
    ctx.fillStyle = 'rgba(10, 22, 51, 0.14)';
    ctx.fillRect(0, 0, w, h);

    // 2. Draw sharp centered foreground with subtle elevation shadow
    const scale = fgPercent / 100;
    const fgW = Math.round(w * scale);
    const fgH = Math.round(h * scale);
    const fgX = Math.round((w - fgW) / 2);
    const fgY = Math.round((h - fgH) / 2);

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = Math.max(8, Math.round(Math.min(w, h) * 0.04));
    ctx.shadowOffsetY = Math.max(3, Math.round(Math.min(w, h) * 0.015));
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(sourceImg, fgX, fgY, fgW, fgH);
    ctx.restore();

    setOutDims({ w, h });
  }, [sourceImg, blurStrength, fgPercent]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setError(null);
    try {
      const { img, objectUrl: nextUrl } = await loadImageFromFile(selected);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setObjectUrl(nextUrl);
      setFileName(selected.name);
      setSourceImg(img);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to decode image.');
    }
  };

  const handleClear = () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setObjectUrl(null);
    setFileName('');
    setSourceImg(null);
    setOutDims(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownload = () => {
    if (!canvasRef.current || !outDims) return;
    const base = (fileName || 'image').replace(/\.[^.]+$/, '');
    downloadCanvasPng(canvasRef.current, `${base}-blur-bg.png`);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        aria-label="Upload Image for Blur Background"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Upload an Image to Create a Pixel-Blurred Background Frame'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Real Canvas pixel blur (multi-pass RGBA box blur) behind a sharp centered foreground — no CSS filters.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{sourceImg ? 'Change Image' : 'Upload Image'}</span>
          </button>
          {sourceImg && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633]/75 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900">
          {error}
        </div>
      )}

      {sourceImg && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <span>Blur Strength (0 – 50)</span>
                <span data-testid="ibb-blur-val" className="font-mono text-[#7C3AED]">{blurStrength}px</span>
              </div>
              <input
                type="range"
                aria-label="Blur Strength Slider"
                min={0}
                max={50}
                step={1}
                value={blurStrength}
                onChange={(e) => setBlurStrength(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </label>

            <label className="block space-y-1.5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <span>Foreground Size (60% – 90%)</span>
                <span data-testid="ibb-fg-val" className="font-mono text-[#7C3AED]">{fgPercent}%</span>
              </div>
              <input
                type="range"
                aria-label="Foreground Size Slider"
                min={60}
                max={90}
                step={1}
                value={fgPercent}
                onChange={(e) => setFgPercent(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </label>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]/75">
              <span>Live Canvas Preview (Blurred Background + Sharp Foreground)</span>
              {outDims && (
                <span className="font-mono text-[#0A1633]">
                  {outDims.w}×{outDims.h} px
                </span>
              )}
            </div>
            <canvas
              ref={canvasRef}
              data-testid="ibb-canvas"
              className="w-full max-h-[380px] object-contain rounded-lg border border-[#0A1633]/10 bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download PNG</span>
            </button>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#0A1633]/65 font-medium">
              <Layers className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Pixel-level blur baked directly into PNG output</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
