import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Loader2, RotateCcw, Wand2 } from 'lucide-react';
import {
  downloadCanvasAsFile,
  getScaledDims,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { renderDenoisedToCanvas } from '../../engines/imageBatch13Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const DENOISE_PRESETS = [
  { id: 'light', label: 'Light Clean', strength: 45, radius: 1, edge: 22 },
  { id: 'medium', label: 'Balanced ISO', strength: 75, radius: 2, edge: 30 },
  { id: 'heavy', label: 'Strong Grain Fix', strength: 95, radius: 3, edge: 42 },
];

export const ImageNoiseRemoverTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [strengthPct, setStrengthPct] = useState(75);
  const [radius, setRadius] = useState(2);
  const [edgePreserve, setEdgePreserve] = useState(30);
  const [showCompare, setShowCompare] = useState(true);
  const [splitPct, setSplitPct] = useState(50);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const displayCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !displayCanvasRef.current) return;
    const canvas = displayCanvasRef.current;

    // Render full denoised pass onto an offscreen canvas first so Before/After split is 100% genuine pixels
    const denoisedCanvas = document.createElement('canvas');
    renderDenoisedToCanvas(denoisedCanvas, loaded.img, {
      strengthPct,
      radius,
      edgePreserve,
      maxPreviewDim: 680,
    });

    const w = denoisedCanvas.width;
    const h = denoisedCanvas.height;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(denoisedCanvas, 0, 0, w, h);

    if (showCompare) {
      const splitX = Math.round((splitPct / 100) * w);
      const { w: ow, h: oh } = getScaledDims(loaded.width, loaded.height, 680);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, splitX, h);
      ctx.clip();
      ctx.drawImage(loaded.img, 0, 0, ow, oh);
      ctx.restore();

      // Divider handle line
      ctx.strokeStyle = '#E5C158';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(splitX, 0);
      ctx.lineTo(splitX, h);
      ctx.stroke();
    }
  }, [loaded, strengthPct, radius, edgePreserve, showCompare, splitPct]);

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderDenoisedToCanvas(exportCanvas, loaded.img, {
        strengthPct,
        radius,
        edgePreserve,
      });
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-denoised.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded denoised ${base}-denoised.${ext} (${loaded.width} × ${loaded.height}px)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export denoised image.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <ImageDropzoneBar
        loaded={loaded}
        onImageLoaded={(info) => {
          setLoaded(info);
          setStatusMsg(null);
        }}
        onError={setError}
        extraMeta={loaded ? `Denoise ${strengthPct}% · Radius ${radius}px` : undefined}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#0A1633]/75">
              <span className="font-semibold">
                {showCompare ? 'Left: Original Grain · Right: Edge-Preserved Denoised' : 'Full Denoised Canvas'}
              </span>
              <label className="inline-flex items-center gap-1.5 font-bold text-[#0A1633] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showCompare}
                  onChange={(e) => setShowCompare(e.target.checked)}
                  className="accent-[#7C3AED]"
                />
                <span>Before / After Split</span>
              </label>
            </div>
            <div className="flex items-center justify-center min-h-[320px]">
              <canvas
                ref={displayCanvasRef}
                data-testid="denoise-preview-canvas"
                className="max-w-full max-h-[500px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
              />
            </div>
            {showCompare && (
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[11px] font-mono text-[#0A1633]/65">
                  <span>Original (0%)</span>
                  <span>Split {splitPct}%</span>
                  <span>Denoised (100%)</span>
                </div>
                <input
                  aria-label="Before and after split slider"
                  type="range"
                  min={5}
                  max={95}
                  value={splitPct}
                  onChange={(e) => setSplitPct(Number(e.target.value))}
                  className="w-full accent-[#7C3AED]"
                />
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Wand2 className="w-4 h-4 text-[#7C3AED]" />
                <span>Noise & Grain Filter</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStrengthPct(75);
                  setRadius(2);
                  setEdgePreserve(30);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {DENOISE_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setStrengthPct(p.strength);
                    setRadius(p.radius);
                    setEdgePreserve(p.edge);
                  }}
                  className={`px-2 py-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
                    strengthPct === p.strength && radius === p.radius
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="denoise-strength-slider">Denoise Strength</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{strengthPct}%</span>
              </div>
              <input
                id="denoise-strength-slider"
                type="range"
                min={0}
                max={100}
                value={strengthPct}
                onChange={(e) => setStrengthPct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="denoise-radius-slider">Kernel Window</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">
                  {radius * 2 + 1}×{radius * 2 + 1}px
                </span>
              </div>
              <input
                id="denoise-radius-slider"
                type="range"
                min={1}
                max={3}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="denoise-edge-slider">Smoothing Range (Edge Preserve)</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{edgePreserve}</span>
              </div>
              <input
                id="denoise-edge-slider"
                type="range"
                min={8}
                max={75}
                value={edgePreserve}
                onChange={(e) => setEdgePreserve(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(['image/png', 'image/jpeg', 'image/webp'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormat(fmt)}
                  className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                    format === fmt
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  {fmt === 'image/png' ? 'PNG' : fmt === 'image/jpeg' ? 'JPG' : 'WebP'}
                </button>
              ))}
            </div>

            <button
              type="button"
              data-testid="denoise-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" />
              ) : (
                <Download className="w-4 h-4 text-[#E5C158]" />
              )}
              <span>Download Denoised Image</span>
            </button>

            {statusMsg && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
