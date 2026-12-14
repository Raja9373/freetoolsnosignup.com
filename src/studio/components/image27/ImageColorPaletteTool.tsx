import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Palette, Trash2, Upload } from 'lucide-react';
import {
  downloadCanvasPng,
  downloadTextFile,
  loadImageFromFile,
  rgbToHex,
} from './image27Export';

interface SwatchColor {
  r: number;
  g: number;
  b: number;
  hex: string;
  rgb: string;
  percent: number;
}

const MiniSwatchCanvas: React.FC<{ hex: string; label: string }> = ({ hex, label }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, c.width, c.height);
  }, [hex]);
  return (
    <canvas
      ref={ref}
      width={64}
      height={40}
      aria-label={label}
      className="w-12 h-9 rounded-lg border border-[#0A1633]/15 shrink-0"
    />
  );
};

function extractTop8Colors(img: HTMLImageElement): SwatchColor[] {
  const maxDim = 260;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return [];
  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  // Quantize to 5-bit per channel (32 levels) and accumulate true RGB sums per bucket
  const buckets = new Map<number, { count: number; rSum: number; gSum: number; bSum: number }>();
  let totalOpaque = 0;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    const prev = buckets.get(key);
    if (prev) {
      prev.count += 1;
      prev.rSum += r;
      prev.gSum += g;
      prev.bSum += b;
    } else {
      buckets.set(key, { count: 1, rSum: r, gSum: g, bSum: b });
    }
    totalOpaque += 1;
  }

  if (totalOpaque === 0) return [];

  const sorted = Array.from(buckets.values())
    .map((b) => ({
      count: b.count,
      r: Math.round(b.rSum / b.count),
      g: Math.round(b.gSum / b.count),
      b: Math.round(b.bSum / b.count),
    }))
    .sort((a, b) => b.count - a.count);

  // Merge near-identical buckets so the Top 8 colors are visually distinct
  const chosen: Array<{ r: number; g: number; b: number; count: number }> = [];
  for (const item of sorted) {
    const match = chosen.find((cItem) => {
      const dr = cItem.r - item.r;
      const dg = cItem.g - item.g;
      const db = cItem.b - item.b;
      return Math.sqrt(dr * dr + dg * dg + db * db) < 30;
    });
    if (match) {
      match.count += item.count;
    } else if (chosen.length < 8) {
      chosen.push({ ...item });
    }
    if (chosen.length >= 8 && sorted.indexOf(item) > 200) break;
  }

  // Fallback if image has fewer than 8 distinct colors (e.g. simple graphics)
  const finalList = chosen.slice(0, 8).sort((a, b) => b.count - a.count);

  return finalList.map((item) => {
    const hex = rgbToHex(item.r, item.g, item.b);
    return {
      r: item.r,
      g: item.g,
      b: item.b,
      hex,
      rgb: `rgb(${item.r}, ${item.g}, ${item.b})`,
      percent: Number(((item.count / totalOpaque) * 100).toFixed(1)),
    };
  });
}

export const ImageColorPaletteTool: React.FC = () => {
  const [fileName, setFileName] = useState('');
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [colors, setColors] = useState<SwatchColor[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const paletteCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  useEffect(() => {
    if (colors.length === 0 || !paletteCanvasRef.current) return;
    const canvas = paletteCanvasRef.current;
    const width = 960;
    const height = 180;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    const colW = width / colors.length;
    colors.forEach((c, idx) => {
      const x = Math.round(idx * colW);
      const w = Math.ceil(colW);
      ctx.fillStyle = c.hex;
      ctx.fillRect(x, 0, w, 128);

      ctx.fillStyle = '#0A1633';
      ctx.font = 'bold 14px ui-monospace, SFMono-Regular, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(c.hex, x + w / 2, 150);

      ctx.fillStyle = '#475569';
      ctx.font = '600 11px system-ui, sans-serif';
      ctx.fillText(`${c.percent}%`, x + w / 2, 168);
    });
  }, [colors]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setError(null);
    setCopiedKey(null);
    try {
      const { img, objectUrl: nextUrl } = await loadImageFromFile(selected);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setObjectUrl(nextUrl);
      setFileName(selected.name);
      const extracted = extractTop8Colors(img);
      if (extracted.length === 0) {
        setError('No opaque pixels found in this image.');
      }
      setColors(extracted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to extract palette.');
    }
  };

  const handleClear = () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setObjectUrl(null);
    setFileName('');
    setColors([]);
    setCopiedKey(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCopyColor = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
    } catch {
      setCopiedKey(null);
    }
  };

  const buildTxtReport = (): string => {
    const lines = [
      `Image Color Palette — ${fileName || 'Uploaded Image'}`,
      '============================================',
      ...colors.map(
        (c, i) => `${i + 1}. ${c.hex} | ${c.rgb} | ${c.percent}% coverage`,
      ),
    ];
    return lines.join('\n');
  };

  const handleDownloadPng = () => {
    if (!paletteCanvasRef.current) return;
    const base = (fileName || 'palette').replace(/\.[^.]+$/, '');
    downloadCanvasPng(paletteCanvasRef.current, `${base}-palette.png`);
  };

  const handleDownloadTxt = () => {
    if (colors.length === 0) return;
    const base = (fileName || 'palette').replace(/\.[^.]+$/, '');
    downloadTextFile(`${base}-palette.txt`, buildTxtReport());
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        aria-label="Upload Image to Extract Color Palette"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Upload an Image to Extract Top 8 Dominant Colors'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Real Canvas pixel quantization extracts Hex, RGB, and coverage % locally in your browser.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{colors.length > 0 ? 'Change Image' : 'Upload Image'}</span>
          </button>
          {colors.length > 0 && (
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

      {colors.length > 0 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {objectUrl && (
              <div className="lg:col-span-4 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5 space-y-2">
                <p className="text-xs font-bold text-[#0A1633]/75">Source Image</p>
                <img
                  src={objectUrl}
                  alt="Uploaded source"
                  className="w-full max-h-[220px] object-contain rounded-lg bg-white border border-[#0A1633]/10"
                />
              </div>
            )}

            <div className="lg:col-span-8 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#0A1633]/75 uppercase tracking-wide flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-[#7C3AED]" />
                  <span>Live Palette Bar ({colors.length} Dominant Colors)</span>
                </p>
              </div>
              <canvas
                ref={paletteCanvasRef}
                data-testid="icp-bar-canvas"
                className="w-full h-auto rounded-lg border border-[#0A1633]/12 bg-white"
              />
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Palette PNG</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadTxt}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .txt</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyColor(buildTxtReport(), 'all')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633] cursor-pointer"
                >
                  {copiedKey === 'all' ? (
                    <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedKey === 'all' ? 'All Copied' : 'Copy All'}</span>
                </button>
              </div>
            </div>
          </div>

          <div data-testid="icp-swatches" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {colors.map((c, idx) => (
              <div
                key={`${c.hex}-${idx}`}
                className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 flex items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <MiniSwatchCanvas hex={c.hex} label={`Dominant color ${c.hex}`} />
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold font-mono text-[#0A1633] truncate">{c.hex}</p>
                    <p className="text-[11px] font-mono text-[#0A1633]/70 truncate">{c.rgb}</p>
                    <p className="text-[11px] font-semibold text-[#7C3AED]">{c.percent}%</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyColor(c.hex, `${idx}`)}
                  aria-label={`Copy ${c.hex}`}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#0A1633]/15 bg-white hover:bg-[#0A1633] hover:text-[#E5C158] text-[11px] font-bold text-[#0A1633] cursor-pointer"
                >
                  {copiedKey === `${idx}` ? (
                    <Check className="w-3 h-3 text-[#16A34A]" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedKey === `${idx}` ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
