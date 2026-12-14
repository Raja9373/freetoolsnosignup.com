import React, { useEffect, useRef, useState } from 'react';
import { Download, Square, Trash2, Upload } from 'lucide-react';
import {
  CHECKERBOARD_BG_CLASS,
  downloadCanvasPng,
  loadImageFromFile,
} from './image27Export';

export const ImageBorderRadiusTool: React.FC = () => {
  const [fileName, setFileName] = useState('');
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [radius, setRadius] = useState(40);
  const [transparentBg, setTransparentBg] = useState(true);
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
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

    ctx.clearRect(0, 0, w, h);

    if (!transparentBg) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, w, h);
    }

    const r = Math.max(0, Math.min(radius, Math.floor(Math.min(w, h) / 2)));

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(w - r, 0);
    ctx.quadraticCurveTo(w, 0, w, r);
    ctx.lineTo(w, h - r);
    ctx.quadraticCurveTo(w, h, w - r, h);
    ctx.lineTo(r, h);
    ctx.quadraticCurveTo(0, h, 0, h - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    ctx.clip();

    ctx.drawImage(sourceImg, 0, 0, w, h);
    ctx.restore();

    setDims({ w, h });
  }, [sourceImg, radius, transparentBg, bgColor]);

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
      setError(err instanceof Error ? err.message : 'Failed to load image.');
    }
  };

  const handleClear = () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setObjectUrl(null);
    setFileName('');
    setSourceImg(null);
    setDims(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownload = () => {
    if (!canvasRef.current || !dims) return;
    const base = (fileName || 'image').replace(/\.[^.]+$/, '');
    downloadCanvasPng(canvasRef.current, `${base}-rounded-${radius}px.png`);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        aria-label="Upload Image for Border Radius"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Upload an Image to Round Corners with Real PNG Transparency'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Clips real Canvas pixels with an alpha-transparent corner mask — previewed on a checkerboard.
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <label className="block space-y-1.5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <span>Corner Radius (0 – 200 px)</span>
                <span data-testid="ibr-radius-val" className="font-mono text-[#7C3AED]">{radius}px</span>
              </div>
              <input
                type="range"
                aria-label="Corner Radius Slider"
                min={0}
                max={200}
                step={1}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </label>

            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A1633] cursor-pointer">
                <input
                  type="checkbox"
                  checked={transparentBg}
                  onChange={(e) => setTransparentBg(e.target.checked)}
                  className="w-4 h-4 accent-[#7C3AED]"
                />
                <span>Transparent Background (Alpha PNG)</span>
              </label>
              {!transparentBg && (
                <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A1633]">
                  <span>Fill:</span>
                  <input
                    type="color"
                    aria-label="Corner Fill Color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer border border-[#0A1633]/20"
                  />
                </label>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]/75">
              <span>Live Rounded Preview (Checkerboard indicates real transparency)</span>
              {dims && <span className="font-mono text-[#0A1633]">{dims.w}×{dims.h} px</span>}
            </div>
            <div className={`rounded-xl border border-[#0A1633]/15 p-4 flex items-center justify-center ${CHECKERBOARD_BG_CLASS}`}>
              <canvas
                ref={canvasRef}
                data-testid="ibr-canvas"
                className="max-w-full max-h-[360px] object-contain"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Rounded PNG</span>
            </button>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#0A1633]/65 font-medium">
              <Square className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>{transparentBg ? 'Exports with true alpha-channel corner transparency' : `Exports with ${bgColor} corner fill`}</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
