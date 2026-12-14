import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Loader2, RotateCcw, Sparkles } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { ExportImageFormat } from '../../engines/imageBatch12Engine';
import { renderNeonGlowToCanvas } from '../../engines/imageBatch15Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const NEON_COLORS = [
  { label: 'Electric Cyan', hex: '#22D3EE' },
  { label: 'Hyper Magenta', hex: '#F43F5E' },
  { label: 'Royal Purple', hex: '#A855F7' },
  { label: 'Solar Gold', hex: '#FACC15' },
  { label: 'Laser Green', hex: '#4ADE80' },
];

export const ImageNeonGlowTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [glowColor, setGlowColor] = useState('#22D3EE');
  const [intensityPct, setIntensityPct] = useState(145);
  const [bgDarknessPct, setBgDarknessPct] = useState(78);
  const [edgeThreshold, setEdgeThreshold] = useState(28);
  const [format, setFormat] = useState<ExportImageFormat>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderNeonGlowToCanvas(canvasRef.current, loaded.img, {
      glowColor,
      intensityPct,
      bgDarknessPct,
      edgeThreshold,
      maxPreviewDim: 920,
    });
  }, [loaded, glowColor, intensityPct, bgDarknessPct, edgeThreshold]);

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderNeonGlowToCanvas(exportCanvas, loaded.img, {
        glowColor,
        intensityPct,
        bgDarknessPct,
        edgeThreshold,
      });
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-neon-glow.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-neon-glow.${ext} (${glowColor.toUpperCase()})`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export neon glow image.');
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
        extraMeta={loaded ? `Glow ${glowColor.toUpperCase()} · ${intensityPct}%` : undefined}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 sm:p-4 flex items-center justify-center min-h-[340px]">
            <canvas
              ref={canvasRef}
              data-testid="neon-glow-preview-canvas"
              className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Sparkles className="w-4 h-4 text-[#7C3AED]" />
                <span>Neon Edge Bloom</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setGlowColor('#22D3EE');
                  setIntensityPct(145);
                  setBgDarknessPct(78);
                  setEdgeThreshold(28);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Neon Tube Color</span>
              <div className="flex flex-wrap items-center gap-2">
                {NEON_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    aria-label={c.label}
                    data-neon-color={c.hex}
                    onClick={() => setGlowColor(c.hex)}
                    style={{ backgroundColor: c.hex }}
                    className={`w-7 h-7 rounded-lg border-2 cursor-pointer ${
                      glowColor.toLowerCase() === c.hex.toLowerCase()
                        ? 'border-[#0A1633] ring-2 ring-[#7C3AED]/40'
                        : 'border-[#0A1633]/20'
                    }`}
                  />
                ))}
                <input
                  type="color"
                  aria-label="Custom neon glow color"
                  value={glowColor}
                  onChange={(e) => setGlowColor(e.target.value)}
                  className="w-8 h-7 rounded border border-[#0A1633]/20 cursor-pointer bg-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="neon-intensity-slider">Glow Intensity</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{intensityPct}%</span>
              </div>
              <input
                id="neon-intensity-slider"
                type="range"
                min={40}
                max={250}
                value={intensityPct}
                onChange={(e) => setIntensityPct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="neon-bgdark-slider">Backdrop Darkening</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{bgDarknessPct}%</span>
              </div>
              <input
                id="neon-bgdark-slider"
                type="range"
                min={20}
                max={100}
                value={bgDarknessPct}
                onChange={(e) => setBgDarknessPct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="neon-threshold-slider">Edge Sensitivity</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{edgeThreshold}</span>
              </div>
              <input
                id="neon-threshold-slider"
                type="range"
                min={10}
                max={110}
                value={edgeThreshold}
                onChange={(e) => setEdgeThreshold(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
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
              data-testid="neon-glow-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download Neon Glow Image</span>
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
