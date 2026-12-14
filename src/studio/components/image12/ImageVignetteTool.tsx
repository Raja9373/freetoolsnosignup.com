import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Loader2, RotateCcw, Sparkles } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import {
  ExportImageFormat,
  renderVignetteToCanvas,
} from '../../engines/imageBatch12Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const VIGNETTE_TINTS = [
  { hex: '#000000', label: 'Classic Black' },
  { hex: '#0A1633', label: 'Royal Navy' },
  { hex: '#2A160B', label: 'Warm Film' },
  { hex: '#FFFFFF', label: 'Soft White' },
];

export const ImageVignetteTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [strengthPct, setStrengthPct] = useState(65);
  const [radiusPct, setRadiusPct] = useState(45);
  const [featherPct, setFeatherPct] = useState(55);
  const [tintHex, setTintHex] = useState('#000000');
  const [format, setFormat] = useState<ExportImageFormat>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderVignetteToCanvas(canvasRef.current, loaded.img, {
      strengthPct,
      radiusPct,
      featherPct,
      tintHex,
      maxPreviewDim: 920,
    });
  }, [loaded, strengthPct, radiusPct, featherPct, tintHex]);

  const handleReset = () => {
    setStrengthPct(65);
    setRadiusPct(45);
    setFeatherPct(55);
    setTintHex('#000000');
    setStatusMsg(null);
  };

  const handleDownload = async () => {
    if (!loaded) return;
    setError(null);
    setStatusMsg(null);
    setIsExporting(true);
    try {
      const exportCanvas = document.createElement('canvas');
      renderVignetteToCanvas(exportCanvas, loaded.img, {
        strengthPct,
        radiusPct,
        featherPct,
        tintHex,
      });
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-vignette.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-vignette.${ext} (${loaded.width} × ${loaded.height}px)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export vignette image.');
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
        extraMeta={loaded ? `${strengthPct}% Strength · Radius ${radiusPct}%` : undefined}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 sm:p-4 flex flex-col items-center justify-center min-h-[340px]">
            <canvas
              ref={canvasRef}
              data-testid="vignette-preview-canvas"
              className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Sparkles className="w-4 h-4 text-[#7C3AED]" />
                <span>Radial Vignette</span>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="vignette-strength-slider">Vignette Strength</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{strengthPct}%</span>
              </div>
              <input
                id="vignette-strength-slider"
                type="range"
                min={0}
                max={100}
                value={strengthPct}
                onChange={(e) => setStrengthPct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="vignette-radius-slider">Inner Center Radius</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{radiusPct}%</span>
              </div>
              <input
                id="vignette-radius-slider"
                type="range"
                min={15}
                max={85}
                value={radiusPct}
                onChange={(e) => setRadiusPct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="vignette-feather-slider">Edge Feather Softness</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{featherPct}%</span>
              </div>
              <input
                id="vignette-feather-slider"
                type="range"
                min={15}
                max={85}
                value={featherPct}
                onChange={(e) => setFeatherPct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Edge Tone</span>
              <div className="grid grid-cols-2 gap-1.5">
                {VIGNETTE_TINTS.map((t) => (
                  <button
                    key={t.hex}
                    type="button"
                    onClick={() => setTintHex(t.hex)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-bold border flex items-center gap-2 cursor-pointer ${
                      tintHex === t.hex
                        ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                        : 'bg-white text-[#0A1633] border-[#0A1633]/15 hover:border-[#7C3AED]/40'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: t.hex }}
                      className="w-3.5 h-3.5 rounded-full border border-[#0A1633]/25 shrink-0"
                    />
                    <span className="truncate">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(['image/png', 'image/jpeg', 'image/webp'] as ExportImageFormat[]).map((fmt) => (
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
              data-testid="vignette-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download Vignette Image</span>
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
