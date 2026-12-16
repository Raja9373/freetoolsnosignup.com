import React, { useEffect, useRef, useState } from 'react';
import { Download, Layers, ShieldCheck, Upload } from 'lucide-react';
import { downloadBlobFile } from './high50Export';

type BgFill = 'transparent' | 'white' | 'softGray';

function colorDist(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number,
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

export const AiBackgroundRemoverAdvancedTool: React.FC = () => {
  const [tolerance, setTolerance] = useState<number>(42);
  const [edgeSmooth, setEdgeSmooth] = useState<number>(14);
  const [bgFill, setBgFill] = useState<BgFill>('transparent');
  const [splitPct, setSplitPct] = useState<number>(50);
  const [fileName, setFileName] = useState<string>('');
  const [imageDims, setImageDims] = useState<{ w: number; h: number } | null>(null);
  const [removedPct, setRemovedPct] = useState<number>(0);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sourceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const outputCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const initDefaultCanvas = () => {
    const src = sourceCanvasRef.current || document.createElement('canvas');
    sourceCanvasRef.current = src;
    src.width = 480;
    src.height = 320;
    const ctx = src.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    // Clean sample studio backdrop + crisp subject so user can test immediately before uploading
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, 480, 320);
    ctx.fillStyle = '#4f46e5';
    ctx.beginPath();
    ctx.arc(240, 155, 86, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SAMPLE SUBJECT', 240, 155);
    setImageDims({ w: 480, h: 320 });
  };

  const processRemoval = () => {
    const src = sourceCanvasRef.current;
    const out = outputCanvasRef.current || document.createElement('canvas');
    outputCanvasRef.current = out;
    const prev = previewCanvasRef.current;
    if (!src || !prev || src.width === 0 || src.height === 0) return;

    const w = src.width;
    const h = src.height;
    out.width = w;
    out.height = h;

    const sctx = src.getContext('2d', { willReadFrequently: true });
    const octx = out.getContext('2d', { willReadFrequently: true });
    if (!sctx || !octx) return;

    const srcData = sctx.getImageData(0, 0, w, h);
    const px = srcData.data;

    // Sample average background color from the 4 corners
    const corners = [
      0,
      (w - 1) * 4,
      (h - 1) * w * 4,
      ((h - 1) * w + (w - 1)) * 4,
    ];
    let bgR = 0;
    let bgG = 0;
    let bgB = 0;
    for (const idx of corners) {
      bgR += px[idx];
      bgG += px[idx + 1];
      bgB += px[idx + 2];
    }
    bgR /= 4;
    bgG /= 4;
    bgB /= 4;

    // BFS flood-fill from image perimeter so interior highlights matching background color stay intact
    const visited = new Uint8Array(w * h);
    const alphaMask = new Uint8Array(w * h);
    alphaMask.fill(255);
    const queue = new Int32Array(w * h);
    let qHead = 0;
    let qTail = 0;

    const hardThresh = tolerance;
    const softBand = Math.max(1, edgeSmooth);

    const tryEnqueue = (x: number, y: number) => {
      if (x < 0 || x >= w || y < 0 || y >= h) return;
      const pos = y * w + x;
      if (visited[pos]) return;
      const idx = pos * 4;
      const d = colorDist(px[idx], px[idx + 1], px[idx + 2], bgR, bgG, bgB);
      if (d <= hardThresh + softBand) {
        visited[pos] = 1;
        queue[qTail++] = pos;
      }
    };

    for (let x = 0; x < w; x++) {
      tryEnqueue(x, 0);
      tryEnqueue(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      tryEnqueue(0, y);
      tryEnqueue(w - 1, y);
    }

    let removedPixels = 0;
    while (qHead < qTail) {
      const pos = queue[qHead++];
      const idx = pos * 4;
      const d = colorDist(px[idx], px[idx + 1], px[idx + 2], bgR, bgG, bgB);

      if (d <= hardThresh) {
        alphaMask[pos] = 0;
        removedPixels++;
      } else {
        const ratio = (d - hardThresh) / softBand;
        alphaMask[pos] = Math.min(255, Math.max(0, Math.round(ratio * 255)));
        if (alphaMask[pos] < 128) removedPixels++;
      }

      const x = pos % w;
      const y = (pos - x) / w;
      tryEnqueue(x + 1, y);
      tryEnqueue(x - 1, y);
      tryEnqueue(x, y + 1);
      tryEnqueue(x, y - 1);
    }

    const outImg = octx.createImageData(w, h);
    const opx = outImg.data;
    for (let i = 0; i < w * h; i++) {
      const idx = i * 4;
      const a = alphaMask[i];
      opx[idx] = px[idx];
      opx[idx + 1] = px[idx + 1];
      opx[idx + 2] = px[idx + 2];
      opx[idx + 3] = Math.round((px[idx + 3] * a) / 255);
    }
    octx.putImageData(outImg, 0, 0);

    // Apply optional solid background onto output canvas if chosen
    if (bgFill !== 'transparent') {
      const temp = document.createElement('canvas');
      temp.width = w;
      temp.height = h;
      const tctx = temp.getContext('2d');
      if (tctx) {
        tctx.fillStyle = bgFill === 'white' ? '#ffffff' : '#f1f5f9';
        tctx.fillRect(0, 0, w, h);
        tctx.drawImage(out, 0, 0);
        octx.clearRect(0, 0, w, h);
        octx.drawImage(temp, 0, 0);
      }
    }

    setRemovedPct(Math.round((removedPixels / (w * h)) * 100));

    // Render Before / After comparison canvas (zero inline styles)
    prev.width = w;
    prev.height = h;
    const pctx = prev.getContext('2d');
    if (!pctx) return;

    // Checkerboard for transparent right half
    const cell = 14;
    for (let cy = 0; cy < h; cy += cell) {
      for (let cx = 0; cx < w; cx += cell) {
        pctx.fillStyle = ((cx / cell + cy / cell) & 1) === 0 ? '#f8fafc' : '#cbd5e1';
        pctx.fillRect(cx, cy, cell, cell);
      }
    }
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

    // Divider line
    pctx.fillStyle = '#4f46e5';
    pctx.fillRect(Math.max(0, splitX - 1), 0, 3, h);
  };

  useEffect(() => {
    if (!sourceCanvasRef.current) {
      initDefaultCanvas();
    }
    processRemoval();
  });

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const maxDim = 1000;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const src = sourceCanvasRef.current || document.createElement('canvas');
      sourceCanvasRef.current = src;
      src.width = w;
      src.height = h;
      const ctx = src.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
      }
      setImageDims({ w, h });
      processRemoval();
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const handleDownloadPng = () => {
    const out = outputCanvasRef.current;
    if (!out) return;
    out.toBlob((blob) => {
      if (blob) {
        const base = fileName ? fileName.replace(/\.[^.]+$/, '') : 'image';
        downloadBlobFile(`${base}-bg-removed.png`, blob);
      }
    }, 'image/png');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            Background Remover (Edge Flood-Fill & Transparency PNG)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Remove solid or studio backdrops locally on HTML5 Canvas using edge-connected flood-fill, adjustable color tolerance, edge feathering, and a live Before/After slider.
          </p>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            <strong>Own Files Only:</strong> Images are processed strictly inside your browser Canvas and are never uploaded.
          </span>
        </div>

        <label
          htmlFor="bgr-upload"
          className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center cursor-pointer hover:border-indigo-400 transition-colors"
        >
          <Upload className="w-5 h-5 text-indigo-600 mb-1" />
          <span className="text-xs font-semibold text-slate-700">
            {fileName ? `Loaded: ${fileName}` : 'Upload Your Own Image (PNG, JPG, WebP) — or test with sample below'}
          </span>
          <input
            id="bgr-upload"
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="sr-only"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="bgr-tol" className="block text-xs font-semibold text-slate-700 mb-1">
              Color Tolerance: <span className="font-mono text-indigo-700">{tolerance}</span>
            </label>
            <input
              id="bgr-tol"
              type="range"
              min={5}
              max={150}
              value={tolerance}
              onChange={(e) => setTolerance(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
          <div>
            <label htmlFor="bgr-edge" className="block text-xs font-semibold text-slate-700 mb-1">
              Edge Smoothness: <span className="font-mono text-indigo-700">{edgeSmooth}</span>
            </label>
            <input
              id="bgr-edge"
              type="range"
              min={0}
              max={45}
              value={edgeSmooth}
              onChange={(e) => setEdgeSmooth(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
          <div>
            <label htmlFor="bgr-bg" className="block text-xs font-semibold text-slate-700 mb-1">
              Output Backdrop
            </label>
            <select
              id="bgr-bg"
              value={bgFill}
              onChange={(e) => setBgFill(e.target.value as BgFill)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              <option value="transparent">Transparent PNG</option>
              <option value="white">Pure White (#FFFFFF)</option>
              <option value="softGray">Soft Studio Gray</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              <strong>Before (Left)</strong> vs <strong>After (Right)</strong>{' '}
              {imageDims ? `— ${imageDims.w}×${imageDims.h}px` : ''} &middot; {removedPct}% backdrop cleared
            </span>
            <label htmlFor="bgr-split" className="inline-flex items-center gap-2 font-semibold">
              Split Slider ({splitPct}%):
              <input
                id="bgr-split"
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
              data-testid="bgr-canvas"
              className="max-w-full max-h-96 rounded-lg object-contain"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadPng}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Download className="w-4 h-4" />
          Download PNG
        </button>
      </div>
    </div>
  );
};
