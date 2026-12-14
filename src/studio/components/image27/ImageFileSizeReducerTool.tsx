import React, { useEffect, useRef, useState } from 'react';
import { Download, Gauge, Trash2, Upload } from 'lucide-react';
import {
  canvasToBlob,
  downloadBlobFile,
  formatBytes,
  loadImageFromFile,
} from './image27Export';

interface CompressionResult {
  blob: Blob;
  url: string;
  qualityUsed: number;
  width: number;
  height: number;
  scaleUsed: number;
}

async function compressToTargetKb(
  img: HTMLImageElement,
  targetKb: number,
): Promise<CompressionResult> {
  const targetBytes = targetKb * 1024;
  const origW = img.naturalWidth;
  const origH = img.naturalHeight;

  const renderCanvas = (scale: number): HTMLCanvasElement => {
    const c = document.createElement('canvas');
    c.width = Math.max(16, Math.round(origW * scale));
    c.height = Math.max(16, Math.round(origH * scale));
    const ctx = c.getContext('2d');
    if (ctx) {
      // JPEG has no alpha channel — paint clean white backdrop before drawing
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, c.width, c.height);
    }
    return c;
  };

  let scale = 1;
  let canvas = renderCanvas(scale);

  // If even minimum JPEG quality at 1x exceeds tiny target KB, gently scale down until feasible
  let minBlob = await canvasToBlob(canvas, 'image/jpeg', 0.05);
  while (minBlob.size > targetBytes && scale > 0.2) {
    scale = Number((scale * 0.78).toFixed(3));
    canvas = renderCanvas(scale);
    minBlob = await canvasToBlob(canvas, 'image/jpeg', 0.05);
  }

  // Binary search JPEG quality in [0.05, 0.98] for highest quality <= targetBytes
  let low = 0.05;
  let high = 0.98;
  let bestBlob = minBlob;
  let bestQuality = 0.05;

  for (let iter = 0; iter < 10; iter += 1) {
    const mid = (low + high) / 2;
    const candidate = await canvasToBlob(canvas, 'image/jpeg', mid);
    if (candidate.size <= targetBytes) {
      bestBlob = candidate;
      bestQuality = mid;
      low = mid;
    } else {
      high = mid;
    }
  }

  return {
    blob: bestBlob,
    url: URL.createObjectURL(bestBlob),
    qualityUsed: Math.round(bestQuality * 100),
    width: canvas.width,
    height: canvas.height,
    scaleUsed: scale,
  };
}

export const ImageFileSizeReducerTool: React.FC = () => {
  const [fileName, setFileName] = useState('');
  const [origSize, setOrigSize] = useState(0);
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [targetKb, setTargetKb] = useState(100);
  const [result, setResult] = useState<CompressionResult | null>(null);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const runIdRef = useRef(0);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  useEffect(() => {
    if (!sourceImg) return;
    const runId = ++runIdRef.current;
    setWorking(true);
    setError(null);

    void compressToTargetKb(sourceImg, targetKb)
      .then((res) => {
        if (runId !== runIdRef.current) {
          URL.revokeObjectURL(res.url);
          return;
        }
        setResult((prev) => {
          if (prev?.url) URL.revokeObjectURL(prev.url);
          return res;
        });
      })
      .catch((err) => {
        if (runId === runIdRef.current) {
          setError(err instanceof Error ? err.message : 'Compression failed.');
        }
      })
      .finally(() => {
        if (runId === runIdRef.current) setWorking(false);
      });
  }, [sourceImg, targetKb]);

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
      // Set a sensible initial target (half of original KB, clamped to [10, 2000])
      const suggestedTarget = Math.max(10, Math.min(2000, Math.round((selected.size / 1024) * 0.5)));
      setTargetKb(suggestedTarget);
      setSourceImg(img);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load image.');
    }
  };

  const handleClear = () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    if (result?.url) URL.revokeObjectURL(result.url);
    setObjectUrl(null);
    setResult(null);
    setFileName('');
    setOrigSize(0);
    setSourceImg(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownload = () => {
    if (!result) return;
    const base = (fileName || 'image').replace(/\.[^.]+$/, '');
    downloadBlobFile(`${base}-${targetKb}kb.jpg`, result.blob);
  };

  const origKb = origSize / 1024;
  const newKb = result ? result.blob.size / 1024 : 0;
  const savedPct =
    origSize > 0 && result ? ((origSize - result.blob.size) / origSize) * 100 : 0;

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        aria-label="Upload Image to Reduce File Size"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Upload an Image to Compress to an Exact Target KB (10KB–2000KB)'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Binary-searches real HTML5 Canvas JPEG encoding quality to hit your target KB locally.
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
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#0A1633]">
              <span className="inline-flex items-center gap-1.5">
                <Gauge className="w-4 h-4 text-[#7C3AED]" />
                <span>Target File Size (10 KB – 2000 KB)</span>
              </span>
              <span data-testid="ifsr-target" className="font-mono text-sm text-[#7C3AED]">
                {targetKb} KB
              </span>
            </div>
            <input
              type="range"
              aria-label="Target Size KB Slider"
              min={10}
              max={2000}
              step={5}
              value={targetKb}
              onChange={(e) => setTargetKb(Number(e.target.value))}
              className="w-full accent-[#7C3AED]"
            />
            <div className="flex flex-wrap gap-2">
              {[20, 50, 100, 200, 500].map((presetKb) => (
                <button
                  key={presetKb}
                  type="button"
                  onClick={() => setTargetKb(presetKb)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    targetKb === presetKb
                      ? 'bg-[#0A1633] text-[#E5C158]'
                      : 'bg-white border border-[#0A1633]/15 text-[#0A1633]'
                  }`}
                >
                  {presetKb} KB
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Original Size</p>
              <p data-testid="ifsr-orig-kb" className="mt-1 text-lg font-extrabold text-[#0A1633] tabular-nums">
                {origKb.toFixed(1)} KB
              </p>
            </div>
            <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
              <p className="text-xs text-white/75 font-semibold">New JPG Size</p>
              <p data-testid="ifsr-new-kb" className="mt-1 text-lg font-extrabold text-[#E5C158] tabular-nums">
                {working ? 'Encoding...' : result ? `${newKb.toFixed(1)} KB` : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Saved %</p>
              <p
                data-testid="ifsr-saved"
                className={`mt-1 text-lg font-extrabold tabular-nums ${
                  savedPct >= 0 ? 'text-[#16A34A]' : 'text-[#0A1633]'
                }`}
              >
                {result ? `${savedPct >= 0 ? '-' : '+'}${Math.abs(savedPct).toFixed(1)}%` : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Quality Used</p>
              <p data-testid="ifsr-quality" className="mt-1 text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {result ? `${result.qualityUsed}%` : '—'}
              </p>
            </div>
          </div>

          {result && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
                <p className="text-xs font-bold text-[#0A1633]/75">
                  Original ({formatBytes(origSize)})
                </p>
                {objectUrl && (
                  <img
                    src={objectUrl}
                    alt="Original preview"
                    className="w-full max-h-[260px] object-contain rounded-lg bg-white border border-[#0A1633]/10"
                  />
                )}
              </div>
              <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
                <p className="text-xs font-bold text-[#0A1633]/75">
                  Compressed JPG ({formatBytes(result.blob.size)} · {result.width}×{result.height} · Q{result.qualityUsed}%)
                </p>
                <img
                  src={result.url}
                  data-testid="ifsr-preview"
                  alt="Compressed JPEG preview"
                  className="w-full max-h-[260px] object-contain rounded-lg bg-white border border-[#0A1633]/10"
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!result || working}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download JPG ({result ? formatBytes(result.blob.size) : ''})</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
