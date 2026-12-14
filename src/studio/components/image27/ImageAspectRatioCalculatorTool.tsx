import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Crop, Download, Trash2, Upload } from 'lucide-react';
import {
  downloadCanvasPng,
  gcd,
  loadImageFromFile,
} from './image27Export';

interface RatioPreset {
  label: string;
  rw: number;
  rh: number;
}

const RATIO_PRESETS: RatioPreset[] = [
  { label: '1:1', rw: 1, rh: 1 },
  { label: '4:3', rw: 4, rh: 3 },
  { label: '16:9', rw: 16, rh: 9 },
  { label: '9:16', rw: 9, rh: 16 },
  { label: '3:2', rw: 3, rh: 2 },
];

export const ImageAspectRatioCalculatorTool: React.FC = () => {
  const [widthInput, setWidthInput] = useState('1920');
  const [heightInput, setHeightInput] = useState('1080');
  const [fileName, setFileName] = useState('');
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [targetRatio, setTargetRatio] = useState<RatioPreset | null>(null);
  const [cropDims, setCropDims] = useState<{ w: number; h: number }>({ w: 1920, h: 1080 });
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cropCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const wVal = Math.max(1, Math.round(Number(widthInput) || 1));
  const hVal = Math.max(1, Math.round(Number(heightInput) || 1));
  const divisor = gcd(wVal, hVal);
  const ratioW = wVal / divisor;
  const ratioH = hVal / divisor;
  const decimalRatio = (wVal / hVal).toFixed(4);

  // Render live cropped PNG canvas (real center-crop on uploaded image, or proportional template if no file)
  useEffect(() => {
    const canvas = cropCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const activeRatio = targetRatio ? targetRatio.rw / targetRatio.rh : wVal / hVal;

    if (sourceImg) {
      const sw = sourceImg.naturalWidth;
      const sh = sourceImg.naturalHeight;
      const srcRatio = sw / sh;
      let cw = sw;
      let ch = sh;
      let sx = 0;
      let sy = 0;

      if (srcRatio > activeRatio) {
        cw = Math.max(1, Math.round(sh * activeRatio));
        sx = Math.floor((sw - cw) / 2);
      } else {
        ch = Math.max(1, Math.round(sw / activeRatio));
        sy = Math.floor((sh - ch) / 2);
      }

      canvas.width = cw;
      canvas.height = ch;
      ctx.clearRect(0, 0, cw, ch);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(sourceImg, sx, sy, cw, ch, 0, 0, cw, ch);
      setCropDims({ w: cw, h: ch });
    } else {
      // Render proportional aspect ratio frame when working purely with numeric dimensions
      const maxEdge = 640;
      const outW = activeRatio >= 1 ? maxEdge : Math.max(64, Math.round(maxEdge * activeRatio));
      const outH = activeRatio >= 1 ? Math.max(64, Math.round(maxEdge / activeRatio)) : maxEdge;
      canvas.width = outW;
      canvas.height = outH;

      ctx.fillStyle = '#0A1633';
      ctx.fillRect(0, 0, outW, outH);

      ctx.strokeStyle = 'rgba(229, 193, 88, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(12, 12, outW - 24, outH - 24);

      // Rule-of-thirds guides
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.moveTo((outW * i) / 3, 12);
        ctx.lineTo((outW * i) / 3, outH - 12);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(12, (outH * i) / 3);
        ctx.lineTo(outW - 12, (outH * i) / 3);
        ctx.stroke();
      }

      const labelText = targetRatio ? targetRatio.label : `${ratioW}:${ratioH}`;
      ctx.fillStyle = '#E5C158';
      ctx.font = 'bold 42px ui-monospace, SFMono-Regular, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(labelText, outW / 2, outH / 2);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 16px ui-monospace, SFMono-Regular, monospace';
      ctx.fillText(`${wVal} × ${hVal} px`, outW / 2, outH / 2 + 34);
      setCropDims({ w: outW, h: outH });
    }
  }, [sourceImg, targetRatio, wVal, hVal, ratioW, ratioH]);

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
      setSourceImg(img);
      setWidthInput(String(img.naturalWidth));
      setHeightInput(String(img.naturalHeight));
      setTargetRatio(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load image.');
    }
  };

  const handlePresetClick = (preset: RatioPreset) => {
    setTargetRatio(preset);
    if (!sourceImg) {
      const nextH = Math.max(1, Math.round((wVal * preset.rh) / preset.rw));
      setHeightInput(String(nextH));
    }
  };

  const handleClearImage = () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setObjectUrl(null);
    setFileName('');
    setSourceImg(null);
    setTargetRatio(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCopyFormula = async () => {
    const text = [
      `Dimensions: ${wVal} × ${hVal} px`,
      `GCD(${wVal}, ${hVal}) = ${divisor}`,
      `Aspect Ratio: ${ratioW}:${ratioH} (${decimalRatio}:1)`,
      targetRatio ? `Active Crop Preset: ${targetRatio.label} (${cropDims.w}×${cropDims.h})` : '',
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadCropped = () => {
    if (!cropCanvasRef.current) return;
    const base = (fileName || 'aspect-ratio').replace(/\.[^.]+$/, '');
    const suffix = targetRatio ? targetRatio.label.replace(':', 'x') : `${ratioW}x${ratioH}`;
    downloadCanvasPng(cropCanvasRef.current, `${base}-crop-${suffix}.png`);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        aria-label="Upload Image to Auto-Fill Dimensions and Crop"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Enter Width & Height or Upload an Image to Auto-Fill & Crop'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Computes exact reduced aspect ratio via GCD and center-crops uploaded images to any ratio preset on Canvas.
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
              onClick={handleClearImage}
              className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633]/75 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove Image</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <label className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5 space-y-1">
          <span className="text-xs font-bold text-[#0A1633]/75">Width (px)</span>
          <input
            type="number"
            min={1}
            aria-label="Width in pixels"
            value={widthInput}
            onChange={(e) => {
              setWidthInput(e.target.value);
              setTargetRatio(null);
            }}
            className="w-full rounded-lg border border-[#0A1633]/20 bg-white px-3 py-1.5 text-sm font-mono font-bold text-[#0A1633]"
          />
        </label>
        <label className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5 space-y-1">
          <span className="text-xs font-bold text-[#0A1633]/75">Height (px)</span>
          <input
            type="number"
            min={1}
            aria-label="Height in pixels"
            value={heightInput}
            onChange={(e) => {
              setHeightInput(e.target.value);
              setTargetRatio(null);
            }}
            className="w-full rounded-lg border border-[#0A1633]/20 bg-white px-3 py-1.5 text-sm font-mono font-bold text-[#0A1633]"
          />
        </label>
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Aspect Ratio</p>
          <p data-testid="iarc-ratio" className="mt-1 text-2xl font-extrabold font-mono text-[#E5C158] tabular-nums">
            {ratioW}:{ratioH}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Decimal Ratio</p>
          <p className="mt-1 text-xl font-extrabold font-mono text-[#7C3AED] tabular-nums">{decimalRatio}:1</p>
        </div>
      </div>

      <div
        data-testid="iarc-gcd"
        className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] px-4 py-3 text-xs font-mono text-[#0A1633]"
      >
        <span className="font-bold text-[#7C3AED]">GCD Calculation:</span>{' '}
        GCD({wVal}, {hVal}) = <strong>{divisor}</strong> → ({wVal} ÷ {divisor}) : ({hVal} ÷ {divisor}) ={' '}
        <strong>
          {ratioW}:{ratioH}
        </strong>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-bold text-[#0A1633]/75 uppercase tracking-wide flex items-center gap-1.5">
          <Crop className="w-3.5 h-3.5 text-[#7C3AED]" />
          <span>Common Ratio Presets (Resize &amp; Center-Crop Preview)</span>
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTargetRatio(null)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              targetRatio === null
                ? 'bg-[#0A1633] text-[#E5C158]'
                : 'bg-[#FAF8F3] border border-[#0A1633]/15 text-[#0A1633]'
            }`}
          >
            Original ({ratioW}:{ratioH})
          </button>
          {RATIO_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handlePresetClick(preset)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                targetRatio?.label === preset.label
                  ? 'bg-[#7C3AED] text-white'
                  : 'bg-[#FAF8F3] border border-[#0A1633]/15 text-[#0A1633] hover:bg-[#0A1633]/5'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]/75">
          <span>
            {sourceImg
              ? `Live Center-Crop Preview (${targetRatio ? targetRatio.label : `${ratioW}:${ratioH}`})`
              : 'Live Aspect Ratio Frame Preview'}
          </span>
          <span data-testid="iarc-crop-dims" className="font-mono text-[#0A1633]">
            {cropDims.w}×{cropDims.h} px
          </span>
        </div>
        <canvas
          ref={cropCanvasRef}
          data-testid="iarc-canvas"
          className="w-full max-h-[340px] object-contain rounded-lg border border-[#0A1633]/10 bg-white"
        />
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={handleDownloadCropped}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download Cropped PNG</span>
        </button>
        <button
          type="button"
          onClick={() => void handleCopyFormula()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Ratio Copied' : 'Copy Ratio & GCD'}</span>
        </button>
      </div>
    </div>
  );
};
