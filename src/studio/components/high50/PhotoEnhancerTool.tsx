import React, { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, Sliders, Upload, Wand2 } from 'lucide-react';
import { downloadBlobFile } from './high50Export';

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

export const PhotoEnhancerTool: React.FC = () => {
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [saturation, setSaturation] = useState<number>(100);
  const [sharpness, setSharpness] = useState<number>(0);
  const [splitPct, setSplitPct] = useState<number>(50);
  const [fileName, setFileName] = useState<string>('');
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sourceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const outputCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const createSamplePhoto = () => {
    const src = sourceCanvasRef.current || document.createElement('canvas');
    sourceCanvasRef.current = src;
    src.width = 480;
    src.height = 300;
    const ctx = src.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 480, 300);
    grad.addColorStop(0, '#475569');
    grad.addColorStop(0.55, '#94a3b8');
    grad.addColorStop(1, '#d97706');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 480, 300);

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(0, 260);
    ctx.lineTo(140, 140);
    ctx.lineTo(270, 220);
    ctx.lineTo(390, 115);
    ctx.lineTo(480, 240);
    ctx.lineTo(480, 300);
    ctx.lineTo(0, 300);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(380, 75, 28, 0, Math.PI * 2);
    ctx.fill();
    setDims({ w: 480, h: 300 });
  };

  const renderEnhanced = () => {
    const src = sourceCanvasRef.current;
    const out = outputCanvasRef.current || document.createElement('canvas');
    outputCanvasRef.current = out;
    const prev = previewCanvasRef.current;
    if (!src || !prev || src.width === 0 || src.height === 0) return;

    const w = src.width;
    const h = src.height;
    out.width = w;
    out.height = h;

    const octx = out.getContext('2d', { willReadFrequently: true });
    if (!octx) return;

    octx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
    octx.drawImage(src, 0, 0, w, h);
    octx.filter = 'none';

    if (sharpness > 0) {
      const amount = sharpness / 100;
      const imgData = octx.getImageData(0, 0, w, h);
      const data = imgData.data;
      const copy = new Uint8ClampedArray(data);

      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = (y * w + x) * 4;
          const up = ((y - 1) * w + x) * 4;
          const down = ((y + 1) * w + x) * 4;
          const left = (y * w + (x - 1)) * 4;
          const right = (y * w + (x + 1)) * 4;
          for (let c = 0; c < 3; c++) {
            const blurred = (copy[up + c] + copy[down + c] + copy[left + c] + copy[right + c]) / 4;
            const detail = copy[i + c] - blurred;
            data[i + c] = clampByte(copy[i + c] + detail * amount * 1.8);
          }
        }
      }
      octx.putImageData(imgData, 0, 0);
    }

    prev.width = w;
    prev.height = h;
    const pctx = prev.getContext('2d');
    if (!pctx) return;

    pctx.drawImage(out, 0, 0);
    const splitX = Math.round((w * splitPct) / 100);
    if (splitX > 0) {
      pctx.save();
      pctx.beginPath();
      pctx.rect(0, 0, splitX, h);
      pctx.clip();
      pctx.drawImage(src, 0, 0);
      pctx.restore();
    }
    pctx.fillStyle = '#4f46e5';
    pctx.fillRect(Math.max(0, splitX - 1), 0, 3, h);
  };

  useEffect(() => {
    if (!sourceCanvasRef.current) createSamplePhoto();
    renderEnhanced();
  });

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const maxDim = 1400;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const src = sourceCanvasRef.current || document.createElement('canvas');
      sourceCanvasRef.current = src;
      src.width = w;
      src.height = h;
      const ctx = src.getContext('2d', { willReadFrequently: true });
      if (ctx) ctx.drawImage(img, 0, 0, w, h);
      setDims({ w, h });
      renderEnhanced();
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const handleAutoEnhance = () => {
    const src = sourceCanvasRef.current;
    if (!src) return;
    const ctx = src.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    // Inspect average luminance & dynamic range to compute balanced enhancement values
    const data = ctx.getImageData(0, 0, src.width, src.height).data;
    let totalLum = 0;
    const step = 16;
    let count = 0;
    for (let i = 0; i < data.length; i += 4 * step) {
      totalLum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      count++;
    }
    const avgLum = count > 0 ? totalLum / count : 128;
    const nextBrightness = avgLum < 110 ? 114 : avgLum > 165 ? 96 : 106;

    setBrightness(nextBrightness);
    setContrast(118);
    setSaturation(116);
    setSharpness(35);
  };

  const handleReset = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setSharpness(0);
  };

  const handleDownloadJpg = () => {
    const out = outputCanvasRef.current;
    if (!out) return;
    out.toBlob(
      (blob) => {
        if (blob) {
          const base = fileName ? fileName.replace(/\.[^.]+$/, '') : 'photo';
          downloadBlobFile(`${base}-enhanced.jpg`, blob);
        }
      },
      'image/jpeg',
      0.92,
    );
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-600" />
            Photo Enhancer (Brightness, Contrast, Saturation & Sharpness)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Improve photo exposure, color vibrancy, and crispness in your browser with real HTML5 Canvas filters, one-click Auto Enhance, Before/After wipe, and JPG download.
          </p>
        </div>

        <label
          htmlFor="pe-upload"
          className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center cursor-pointer hover:border-indigo-400 transition-colors"
        >
          <Upload className="w-5 h-5 text-indigo-600 mb-1" />
          <span className="text-xs font-semibold text-slate-700">
            {fileName ? `Loaded: ${fileName}` : 'Upload Your Photo (JPG, PNG, WebP) — or test with sample'}
          </span>
          <input id="pe-upload" type="file" accept="image/*" onChange={handleUpload} className="sr-only" />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="pe-bright" className="block text-xs font-semibold text-slate-700 mb-1">
              Brightness: <span className="font-mono text-indigo-700">{brightness}%</span>
            </label>
            <input
              id="pe-bright"
              type="range"
              min={50}
              max={160}
              value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
          <div>
            <label htmlFor="pe-contrast" className="block text-xs font-semibold text-slate-700 mb-1">
              Contrast: <span className="font-mono text-indigo-700">{contrast}%</span>
            </label>
            <input
              id="pe-contrast"
              type="range"
              min={50}
              max={180}
              value={contrast}
              onChange={(e) => setContrast(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
          <div>
            <label htmlFor="pe-sat" className="block text-xs font-semibold text-slate-700 mb-1">
              Saturation: <span className="font-mono text-indigo-700">{saturation}%</span>
            </label>
            <input
              id="pe-sat"
              type="range"
              min={0}
              max={200}
              value={saturation}
              onChange={(e) => setSaturation(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
          <div>
            <label htmlFor="pe-sharp" className="block text-xs font-semibold text-slate-700 mb-1">
              Sharpness: <span className="font-mono text-indigo-700">{sharpness}%</span>
            </label>
            <input
              id="pe-sharp"
              type="range"
              min={0}
              max={100}
              value={sharpness}
              onChange={(e) => setSharpness(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              <strong>Original (Left)</strong> vs <strong>Enhanced (Right)</strong>{' '}
              {dims ? `— ${dims.w}×${dims.h}px` : ''}
            </span>
            <label htmlFor="pe-split" className="inline-flex items-center gap-2 font-semibold">
              Before / After ({splitPct}%):
              <input
                id="pe-split"
                type="range"
                min={0}
                max={100}
                value={splitPct}
                onChange={(e) => setSplitPct(Number(e.target.value))}
                className="w-32 accent-indigo-600"
              />
            </label>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-100 p-2 flex justify-center overflow-hidden">
            <canvas
              ref={previewCanvasRef}
              data-testid="pe-canvas"
              className="max-w-full max-h-96 rounded-lg object-contain"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleAutoEnhance}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Wand2 className="w-4 h-4" />
            Auto Enhance
          </button>
          <button
            type="button"
            onClick={handleDownloadJpg}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Download className="w-4 h-4" />
            Download JPG
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Sliders
          </button>
        </div>
      </div>
    </div>
  );
};
