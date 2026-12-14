import React, { useEffect, useRef, useState } from 'react';
import { Activity, AlertCircle, CheckCircle2, Download, Loader2, RotateCcw } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { ExportImageFormat } from '../../engines/imageBatch12Engine';
import {
  renderHeatmapThermalToCanvas,
  ThermalPaletteId,
} from '../../engines/imageBatch15Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const THERMAL_PALETTES: { id: ThermalPaletteId; label: string; grad: string }[] = [
  {
    id: 'flir-thermal',
    label: 'Thermal (Blue → Red)',
    grad: 'linear-gradient(90deg, #0A166E, #00AFEB, #16CD55, #FAE119, #EB2314)',
  },
  {
    id: 'ironbow',
    label: 'Ironbow Infrared',
    grad: 'linear-gradient(90deg, #0A0A1C, #5F1491, #D72D5F, #FAA514, #FFFCE1)',
  },
  {
    id: 'arctic-gold',
    label: 'Navy + Purple + Gold',
    grad: 'linear-gradient(90deg, #0A1633, #5B21B6, #C9A227, #FADC6E, #FFFCF0)',
  },
  {
    id: 'crimson-heat',
    label: 'Crimson Magma',
    grad: 'linear-gradient(90deg, #0F0C14, #8C101C, #E14114, #FAB923, #FFFFEB)',
  },
];

export const ImageHeatmapThermalTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [palette, setPalette] = useState<ThermalPaletteId>('flir-thermal');
  const [contrastPct, setContrastPct] = useState(15);
  const [invertHeat, setInvertHeat] = useState(false);
  const [format, setFormat] = useState<ExportImageFormat>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderHeatmapThermalToCanvas(canvasRef.current, loaded.img, {
      palette,
      contrastPct,
      invertHeat,
      maxPreviewDim: 920,
    });
  }, [loaded, palette, contrastPct, invertHeat]);

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderHeatmapThermalToCanvas(exportCanvas, loaded.img, {
        palette,
        contrastPct,
        invertHeat,
      });
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-thermal-heatmap.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-thermal-heatmap.${ext} (${palette})`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export thermal image.');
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
        extraMeta={loaded ? `LUT ${palette}` : undefined}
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
              data-testid="heatmap-thermal-preview-canvas"
              className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Activity className="w-4 h-4 text-[#7C3AED]" />
                <span>Thermal LUT Spectrum</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPalette('flir-thermal');
                  setContrastPct(15);
                  setInvertHeat(false);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Color Spectrum Palette</span>
              <div className="space-y-1.5">
                {THERMAL_PALETTES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    data-thermal-palette={p.id}
                    onClick={() => setPalette(p.id)}
                    className={`w-full px-3 py-2 rounded-lg text-xs font-bold border space-y-1.5 text-left cursor-pointer ${
                      palette === p.id
                        ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                        : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                    }`}
                  >
                    <div>{p.label}</div>
                    <div
                      style={{ background: p.grad }}
                      className="h-2 w-full rounded-sm border border-black/15"
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="thermal-contrast-slider">Sensitivity Contrast</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">
                  {contrastPct > 0 ? `+${contrastPct}` : contrastPct}%
                </span>
              </div>
              <input
                id="thermal-contrast-slider"
                type="range"
                min={-30}
                max={80}
                value={contrastPct}
                onChange={(e) => setContrastPct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-[#0A1633] bg-white rounded-lg border border-[#0A1633]/12 px-3 py-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={invertHeat}
                onChange={(e) => setInvertHeat(e.target.checked)}
                className="accent-[#7C3AED]"
              />
              <span>Invert Cold / Hot Mapping</span>
            </label>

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
              data-testid="heatmap-thermal-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download Thermal Image</span>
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
