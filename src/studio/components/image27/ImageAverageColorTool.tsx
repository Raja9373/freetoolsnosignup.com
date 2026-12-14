import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Droplet, Trash2, Upload } from 'lucide-react';
import {
  downloadCanvasPng,
  loadImageFromFile,
  rgbToHex,
  rgbToHsl,
} from './image27Export';

interface AverageColorInfo {
  r: number;
  g: number;
  b: number;
  hex: string;
  rgb: string;
  hsl: string;
  brightness: number; // 0-255 perceived brightness (Rec. 709 / HSP)
  brightnessPct: number;
  tone: 'Light' | 'Dark';
  pixelCount: number;
}

function computeAverageColor(img: HTMLImageElement): AverageColorInfo {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext('2d');
  if (!ctx) {
    return {
      r: 0,
      g: 0,
      b: 0,
      hex: '#000000',
      rgb: 'rgb(0, 0, 0)',
      hsl: 'hsl(0, 0%, 0%)',
      brightness: 0,
      brightnessPct: 0,
      tone: 'Dark',
      pixelCount: 0,
    };
  }
  ctx.drawImage(img, 0, 0);
  const { data } = ctx.getImageData(0, 0, c.width, c.height);

  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let weightSum = 0;
  let count = 0;

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3] / 255;
    if (a <= 0) continue;
    rSum += data[i] * a;
    gSum += data[i + 1] * a;
    bSum += data[i + 2] * a;
    weightSum += a;
    count += 1;
  }

  const r = weightSum > 0 ? Math.round(rSum / weightSum) : 0;
  const g = weightSum > 0 ? Math.round(gSum / weightSum) : 0;
  const b = weightSum > 0 ? Math.round(bSum / weightSum) : 0;
  const hex = rgbToHex(r, g, b);
  const hslObj = rgbToHsl(r, g, b);
  const brightness = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
  const brightnessPct = Number(((brightness / 255) * 100).toFixed(1));
  const tone: 'Light' | 'Dark' = brightness >= 128 ? 'Light' : 'Dark';

  return {
    r,
    g,
    b,
    hex,
    rgb: `rgb(${r}, ${g}, ${b})`,
    hsl: `hsl(${hslObj.h}, ${hslObj.s}%, ${hslObj.l}%)`,
    brightness,
    brightnessPct,
    tone,
    pixelCount: count,
  };
}

export const ImageAverageColorTool: React.FC = () => {
  const [fileName, setFileName] = useState('');
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [info, setInfo] = useState<AverageColorInfo | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const swatchCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  useEffect(() => {
    if (!info || !swatchCanvasRef.current) return;
    const canvas = swatchCanvasRef.current;
    canvas.width = 640;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = info.hex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const textColor = info.tone === 'Light' ? '#0A1633' : '#FFFFFF';
    const subColor = info.tone === 'Light' ? 'rgba(10, 22, 51, 0.78)' : 'rgba(255, 255, 255, 0.85)';

    ctx.fillStyle = textColor;
    ctx.font = 'bold 44px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(info.hex, canvas.width / 2, 155);

    ctx.fillStyle = subColor;
    ctx.font = '600 20px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(`${info.rgb}  ·  ${info.hsl}`, canvas.width / 2, 200);

    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(
      `Brightness: ${info.brightness}/255 (${info.brightnessPct}%) · ${info.tone} Color`,
      canvas.width / 2,
      242,
    );
  }, [info]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setError(null);
    setCopied(false);
    try {
      const { img, objectUrl: nextUrl } = await loadImageFromFile(selected);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setObjectUrl(nextUrl);
      setFileName(selected.name);
      setInfo(computeAverageColor(img));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze average color.');
    }
  };

  const handleClear = () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setObjectUrl(null);
    setFileName('');
    setInfo(null);
    setCopied(false);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const buildAllFormats = (): string => {
    if (!info) return '';
    return [
      `Average Color (${fileName || 'Image'})`,
      `HEX: ${info.hex}`,
      `RGB: ${info.rgb}`,
      `HSL: ${info.hsl}`,
      `Brightness: ${info.brightness}/255 (${info.brightnessPct}%)`,
      `Tone: ${info.tone}`,
      `Pixels Analyzed: ${info.pixelCount.toLocaleString()}`,
    ].join('\n');
  };

  const handleCopyAll = async () => {
    const text = buildAllFormats();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadSwatch = () => {
    if (!swatchCanvasRef.current || !info) return;
    const base = (fileName || 'swatch').replace(/\.[^.]+$/, '');
    downloadCanvasPng(swatchCanvasRef.current, `${base}-average-${info.hex.slice(1)}.png`);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        aria-label="Upload Image to Compute Average Color"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Upload an Image to Compute Exact Average RGB / HEX / HSL'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Reads every pixel on HTML5 Canvas, calculates exact mean RGB, brightness, and Light/Dark tone.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{info ? 'Change Image' : 'Upload Image'}</span>
          </button>
          {info && (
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

      {info && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {objectUrl && (
              <div className="lg:col-span-5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
                <p className="text-xs font-bold text-[#0A1633]/75">
                  Source Image ({info.pixelCount.toLocaleString()} pixels analyzed)
                </p>
                <img
                  src={objectUrl}
                  alt="Uploaded source"
                  className="w-full max-h-[260px] object-contain rounded-lg bg-white border border-[#0A1633]/10"
                />
              </div>
            )}

            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-bold text-[#0A1633]/75 uppercase tracking-wide flex items-center gap-1.5">
                <Droplet className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>Average Color Swatch (Downloadable PNG)</span>
              </p>
              <canvas
                ref={swatchCanvasRef}
                data-testid="iac-swatch-canvas"
                className="w-full h-auto rounded-xl border border-[#0A1633]/15 shadow-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
              <p className="text-xs text-white/75 font-semibold">HEX</p>
              <p data-testid="iac-hex" className="mt-1 text-lg font-extrabold font-mono text-[#E5C158]">
                {info.hex}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">RGB</p>
              <p data-testid="iac-rgb" className="mt-1 text-sm font-extrabold font-mono text-[#0A1633]">
                {info.rgb}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">HSL</p>
              <p data-testid="iac-hsl" className="mt-1 text-sm font-extrabold font-mono text-[#7C3AED]">
                {info.hsl}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Brightness / Tone</p>
              <p data-testid="iac-tone" className="mt-1 text-sm font-extrabold text-[#16A34A]">
                {info.brightness}/255 · {info.tone}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => void handleCopyAll()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'All Formats Copied' : 'Copy All Formats'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSwatch}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Swatch PNG</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
