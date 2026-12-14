import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Contrast, Download, Loader2, RotateCcw } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { ExportImageFormat } from '../../engines/imageBatch12Engine';
import { renderDuotoneToCanvas } from '../../engines/imageBatch14Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const DUOTONE_PRESETS = [
  { id: 'navy-gold', label: 'Royal Navy + Gold', dark: '#0A1633', light: '#E5C158' },
  { id: 'purple-cyan', label: 'Neon Purple + Cyan', dark: '#2E1065', light: '#67E8F9' },
  { id: 'crimson-cream', label: 'Crimson + Cream', dark: '#7F1D1D', light: '#FEF3C7' },
  { id: 'emerald-mint', label: 'Forest + Mint', dark: '#064E3B', light: '#A7F3D0' },
  { id: 'indigo-coral', label: 'Indigo + Sunset', dark: '#1E1B4B', light: '#FB923C' },
  { id: 'obsidian-silver', label: 'Obsidian + Silver', dark: '#111827', light: '#F1F5F9' },
];

export const ImageDuotoneTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [darkColor, setDarkColor] = useState('#0A1633');
  const [lightColor, setLightColor] = useState('#E5C158');
  const [contrastPct, setContrastPct] = useState(12);
  const [format, setFormat] = useState<ExportImageFormat>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderDuotoneToCanvas(canvasRef.current, loaded.img, {
      darkColor,
      lightColor,
      contrastPct,
      maxPreviewDim: 920,
    });
  }, [loaded, darkColor, lightColor, contrastPct]);

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderDuotoneToCanvas(exportCanvas, loaded.img, {
        darkColor,
        lightColor,
        contrastPct,
      });
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-duotone.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-duotone.${ext} (${darkColor} → ${lightColor})`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export duotone image.');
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
        extraMeta={loaded ? `${darkColor} → ${lightColor}` : undefined}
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
              data-testid="duotone-preview-canvas"
              className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Contrast className="w-4 h-4 text-[#7C3AED]" />
                <span>2-Color Gradient Map</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDarkColor('#0A1633');
                  setLightColor('#E5C158');
                  setContrastPct(12);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Preset Color Pairs</span>
              <div className="grid grid-cols-2 gap-1.5">
                {DUOTONE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    data-duotone-preset={p.id}
                    onClick={() => {
                      setDarkColor(p.dark);
                      setLightColor(p.light);
                    }}
                    className={`px-2.5 py-2 rounded-lg text-xs font-bold border flex items-center gap-2 cursor-pointer ${
                      darkColor.toLowerCase() === p.dark.toLowerCase() &&
                      lightColor.toLowerCase() === p.light.toLowerCase()
                        ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                        : 'bg-white text-[#0A1633] border-[#0A1633]/15 hover:border-[#7C3AED]/40'
                    }`}
                  >
                    <span
                      style={{
                        background: `linear-gradient(135deg, ${p.dark} 50%, ${p.light} 50%)`,
                      }}
                      className="w-4 h-4 rounded-full border border-[#0A1633]/25 shrink-0"
                    />
                    <span className="truncate">{p.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="bg-white rounded-lg border border-[#0A1633]/12 p-2.5 space-y-1.5 text-xs font-bold text-[#0A1633]">
                <span>Shadow (Dark)</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={darkColor}
                    onChange={(e) => setDarkColor(e.target.value)}
                    className="w-8 h-7 rounded border border-[#0A1633]/20 cursor-pointer"
                  />
                  <span className="font-mono text-[11px]">{darkColor.toUpperCase()}</span>
                </div>
              </label>
              <label className="bg-white rounded-lg border border-[#0A1633]/12 p-2.5 space-y-1.5 text-xs font-bold text-[#0A1633]">
                <span>Highlight (Light)</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={lightColor}
                    onChange={(e) => setLightColor(e.target.value)}
                    className="w-8 h-7 rounded border border-[#0A1633]/20 cursor-pointer"
                  />
                  <span className="font-mono text-[11px]">{lightColor.toUpperCase()}</span>
                </div>
              </label>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="duotone-contrast-slider">Tone Contrast</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">
                  {contrastPct > 0 ? `+${contrastPct}` : contrastPct}%
                </span>
              </div>
              <input
                id="duotone-contrast-slider"
                type="range"
                min={-40}
                max={60}
                value={contrastPct}
                onChange={(e) => setContrastPct(Number(e.target.value))}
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
              data-testid="duotone-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download Duotone Image</span>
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
