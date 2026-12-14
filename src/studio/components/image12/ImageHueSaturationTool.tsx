import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Loader2, RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import {
  ExportImageFormat,
  renderHueSaturationToCanvas,
} from '../../engines/imageBatch12Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const COLOR_PRESETS = [
  { id: 'natural', label: 'Natural', hue: 0, sat: 100, light: 0 },
  { id: 'vivid', label: 'Vivid Pop', hue: 0, sat: 145, light: 4 },
  { id: 'muted', label: 'Muted Pastel', hue: 0, sat: 62, light: 8 },
  { id: 'cool', label: 'Cool Shift +120°', hue: 120, sat: 115, light: 0 },
  { id: 'warm', label: 'Warm Shift -35°', hue: -35, sat: 125, light: 0 },
  { id: 'mono', label: 'Desaturated (0%)', hue: 0, sat: 0, light: 0 },
];

export const ImageHueSaturationTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [hueDeg, setHueDeg] = useState(0);
  const [saturationPct, setSaturationPct] = useState(100);
  const [lightnessOffset, setLightnessOffset] = useState(0);
  const [format, setFormat] = useState<ExportImageFormat>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderHueSaturationToCanvas(canvasRef.current, loaded.img, {
      hueDeg,
      saturationPct,
      lightnessOffset,
      maxPreviewDim: 920,
    });
  }, [loaded, hueDeg, saturationPct, lightnessOffset]);

  const handleReset = () => {
    setHueDeg(0);
    setSaturationPct(100);
    setLightnessOffset(0);
    setStatusMsg(null);
  };

  const handleDownload = async () => {
    if (!loaded) return;
    setError(null);
    setStatusMsg(null);
    setIsExporting(true);
    try {
      const exportCanvas = document.createElement('canvas');
      renderHueSaturationToCanvas(exportCanvas, loaded.img, {
        hueDeg,
        saturationPct,
        lightnessOffset,
      });
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-hsl-adjusted.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-hsl-adjusted.${ext} (${loaded.width} × ${loaded.height}px)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export hue-adjusted image.');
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
        extraMeta={loaded ? `Hue ${hueDeg > 0 ? `+${hueDeg}` : hueDeg}° · Sat ${saturationPct}%` : undefined}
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
              data-testid="hue-saturation-preview-canvas"
              className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <SlidersHorizontal className="w-4 h-4 text-[#7C3AED]" />
                <span>HSL Pixel Controls</span>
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
                <label htmlFor="hue-slider">Hue Rotation</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">
                  {hueDeg > 0 ? `+${hueDeg}` : hueDeg}°
                </span>
              </div>
              <input
                id="hue-slider"
                type="range"
                min={-180}
                max={180}
                value={hueDeg}
                onChange={(e) => setHueDeg(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
              <div className="flex justify-between text-[11px] font-mono tabular-nums text-[#0A1633]/55">
                <span>-180°</span>
                <span>0°</span>
                <span>+180°</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="sat-slider">Saturation</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{saturationPct}%</span>
              </div>
              <input
                id="sat-slider"
                type="range"
                min={0}
                max={200}
                value={saturationPct}
                onChange={(e) => setSaturationPct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
              <div className="flex justify-between text-[11px] font-mono tabular-nums text-[#0A1633]/55">
                <span>0% Gray</span>
                <span>100%</span>
                <span>200% Vivid</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="light-slider">Lightness Trim</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">
                  {lightnessOffset > 0 ? `+${lightnessOffset}` : lightnessOffset}%
                </span>
              </div>
              <input
                id="light-slider"
                type="range"
                min={-50}
                max={50}
                value={lightnessOffset}
                onChange={(e) => setLightnessOffset(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Quick Color Looks</span>
              <div className="grid grid-cols-2 gap-1.5">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setHueDeg(preset.hue);
                      setSaturationPct(preset.sat);
                      setLightnessOffset(preset.light);
                    }}
                    className={`px-2.5 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                      hueDeg === preset.hue && saturationPct === preset.sat && lightnessOffset === preset.light
                        ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                        : 'bg-white text-[#0A1633] border-[#0A1633]/15 hover:border-[#7C3AED]/40'
                    }`}
                  >
                    {preset.label}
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
              data-testid="hue-saturation-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download Adjusted Image</span>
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
