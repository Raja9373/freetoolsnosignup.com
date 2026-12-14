import React, { useEffect, useRef, useState } from 'react';
import { Download, Maximize2, Trash2, Upload } from 'lucide-react';
import {
  canvasToBlob,
  downloadCanvasPng,
  formatBytes,
  loadImageFromFile,
} from './image27Export';

type ScaleFactor = 2 | 3 | 4;
type SmoothingMode = 'smooth' | 'pixelated';

export const ImageEnlargerTool: React.FC = () => {
  const [fileName, setFileName] = useState('');
  const [origSize, setOrigSize] = useState(0);
  const [origDims, setOrigDims] = useState<{ w: number; h: number } | null>(null);
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [scale, setScale] = useState<ScaleFactor>(4);
  const [smoothing, setSmoothing] = useState<SmoothingMode>('smooth');
  const [outDims, setOutDims] = useState<{ w: number; h: number } | null>(null);
  const [outSize, setOutSize] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const outCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  useEffect(() => {
    if (!sourceImg || !outCanvasRef.current) return;
    let cancelled = false;
    const targetW = sourceImg.naturalWidth * scale;
    const targetH = sourceImg.naturalHeight * scale;
    const canvas = outCanvasRef.current;
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, targetW, targetH);
    ctx.imageSmoothingEnabled = smoothing === 'smooth';
    if (smoothing === 'smooth') {
      ctx.imageSmoothingQuality = 'high';
    }
    ctx.drawImage(sourceImg, 0, 0, targetW, targetH);
    setOutDims({ w: targetW, h: targetH });

    void canvasToBlob(canvas, 'image/png')
      .then((blob) => {
        if (!cancelled) setOutSize(blob.size);
      })
      .catch(() => {
        if (!cancelled) setOutSize(0);
      });

    return () => {
      cancelled = true;
    };
  }, [sourceImg, scale, smoothing]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setError(null);
    try {
      const { img, objectUrl: nextUrl } = await loadImageFromFile(selected);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setObjectUrl(nextUrl);
      setFileName(selected.name);
      setOrigSize(selected.size);
      setOrigDims({ w: img.naturalWidth, h: img.naturalHeight });
      setSourceImg(img);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load image.');
    }
  };

  const handleClear = () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setObjectUrl(null);
    setFileName('');
    setOrigSize(0);
    setOrigDims(null);
    setOutDims(null);
    setOutSize(0);
    setSourceImg(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownload = () => {
    if (!outCanvasRef.current || !outDims) return;
    const base = (fileName || 'image').replace(/\.[^.]+$/, '');
    downloadCanvasPng(outCanvasRef.current, `${base}-${scale}x-${smoothing}.png`);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        aria-label="Upload Image to Enlarge"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Upload an Image (PNG, JPG, WebP) to Enlarge up to 4x'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Real HTML5 Canvas pixel upscaling (2x, 3x, 4x) with Smooth bicubic or crisp Pixelated mode.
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

      {sourceImg && origDims && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-[#0A1633]/70 uppercase tracking-wide">Scale Factor</p>
              <div className="flex items-center gap-2">
                {([2, 3, 4] as ScaleFactor[]).map((factor) => (
                  <button
                    key={factor}
                    type="button"
                    onClick={() => setScale(factor)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                      scale === factor
                        ? 'bg-[#0A1633] text-[#E5C158]'
                        : 'bg-white border border-[#0A1633]/15 text-[#0A1633] hover:bg-[#0A1633]/5'
                    }`}
                  >
                    {factor}x
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-bold text-[#0A1633]/70 uppercase tracking-wide">Resampling Mode</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSmoothing('smooth')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                    smoothing === 'smooth'
                      ? 'bg-[#7C3AED] text-white'
                      : 'bg-white border border-[#0A1633]/15 text-[#0A1633] hover:bg-[#0A1633]/5'
                  }`}
                >
                  Smooth
                </button>
                <button
                  type="button"
                  onClick={() => setSmoothing('pixelated')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                    smoothing === 'pixelated'
                      ? 'bg-[#7C3AED] text-white'
                      : 'bg-white border border-[#0A1633]/15 text-[#0A1633] hover:bg-[#0A1633]/5'
                  }`}
                >
                  Pixelated
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Before Dimensions</p>
              <p data-testid="ie-orig-dims" className="mt-1 text-lg font-extrabold text-[#0A1633] tabular-nums">
                {origDims.w}×{origDims.h}
              </p>
            </div>
            <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
              <p className="text-xs text-white/75 font-semibold">After ({scale}x)</p>
              <p data-testid="ie-out-dims" className="mt-1 text-lg font-extrabold text-[#E5C158] tabular-nums">
                {outDims ? `${outDims.w}×${outDims.h}` : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Original File Size</p>
              <p className="mt-1 text-lg font-extrabold text-[#0A1633] tabular-nums">{formatBytes(origSize)}</p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Enlarged PNG Size</p>
              <p data-testid="ie-out-size" className="mt-1 text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {outSize > 0 ? formatBytes(outSize) : 'Calculating...'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
              <p className="text-xs font-bold text-[#0A1633]/75">
                Original ({origDims.w}×{origDims.h})
              </p>
              {objectUrl && (
                <img
                  src={objectUrl}
                  alt="Original uploaded preview"
                  className="w-full max-h-[280px] object-contain rounded-lg border border-[#0A1633]/10 bg-white"
                />
              )}
            </div>

            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
              <p className="text-xs font-bold text-[#0A1633]/75">
                Enlarged Live Canvas ({outDims ? `${outDims.w}×${outDims.h}` : '—'} · {smoothing})
              </p>
              <canvas
                ref={outCanvasRef}
                data-testid="ie-canvas"
                className="w-full max-h-[280px] object-contain rounded-lg border border-[#0A1633]/10 bg-white"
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
              <span>Download Enlarged PNG ({outDims ? `${outDims.w}×${outDims.h}` : ''})</span>
            </button>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#0A1633]/65 font-medium">
              <Maximize2 className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Rendered directly on HTML5 Canvas — 100% browser-local</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
