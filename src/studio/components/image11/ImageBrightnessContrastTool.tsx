import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Eye, RotateCcw } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
  renderBrightnessContrastToCanvas,
} from '../../engines/imageBatch11Engine';
import { ImageDropzoneBar } from './ImageDropzoneBar';

const LIGHT_PRESETS = [
  { label: 'Balanced Vivid', brightness: 10, contrast: 18, saturation: 20 },
  { label: 'High Contrast', brightness: 0, contrast: 42, saturation: 10 },
  { label: 'Bright Sunlit', brightness: 28, contrast: 12, saturation: 15 },
  { label: 'Moody Matte', brightness: -12, contrast: 25, saturation: -18 },
];

export const ImageBrightnessContrastTool: React.FC = () => {
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [brightness, setBrightness] = useState<number>(15);
  const [contrast, setContrast] = useState<number>(20);
  const [saturation, setSaturation] = useState<number>(0);
  const [compareOriginal, setCompareOriginal] = useState<boolean>(false);
  const [exportFormat, setExportFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !loaded) return;
    renderBrightnessContrastToCanvas(canvas, loaded.img, {
      brightness: compareOriginal ? 0 : brightness,
      contrast: compareOriginal ? 0 : contrast,
      saturation: compareOriginal ? 0 : saturation,
      maxPreviewDim: 820,
    });
  }, [loaded, brightness, contrast, saturation, compareOriginal]);

  const handleDownload = async () => {
    if (!loaded) return;
    const fullCanvas = document.createElement('canvas');
    renderBrightnessContrastToCanvas(fullCanvas, loaded.img, {
      brightness,
      contrast,
      saturation,
    });
    await downloadCanvasAsFile(
      fullCanvas,
      `adjusted-photo.${exportFormat === 'image/png' ? 'png' : 'jpg'}`,
      exportFormat,
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <ImageDropzoneBar
        loaded={loaded}
        onImageLoaded={setLoaded}
        onError={setError}
        extraMeta={`B:${brightness > 0 ? `+${brightness}` : brightness} · C:${contrast > 0 ? `+${contrast}` : contrast}`}
      />

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-800">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="flex flex-wrap gap-1.5">
              {LIGHT_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setBrightness(p.brightness);
                    setContrast(p.contrast);
                    setSaturation(p.saturation);
                    setCompareOriginal(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#FAF8F3] hover:bg-[#C9A227]/15 border border-[#0A1633]/12 text-xs font-bold text-[#0A1633] cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="bc-bright" className="text-xs font-bold text-[#0A1633]">
                  Brightness
                </label>
                <span className="font-mono tabular-nums text-xs font-bold text-[#7C3AED]">
                  {brightness > 0 ? `+${brightness}` : brightness}
                </span>
              </div>
              <input
                id="bc-bright"
                data-testid="brightness-slider"
                type="range"
                min={-90}
                max={90}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full accent-[#7C3AED] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="bc-contrast" className="text-xs font-bold text-[#0A1633]">
                  Contrast
                </label>
                <span className="font-mono tabular-nums text-xs font-bold text-[#7C3AED]">
                  {contrast > 0 ? `+${contrast}` : contrast}
                </span>
              </div>
              <input
                id="bc-contrast"
                data-testid="contrast-slider"
                type="range"
                min={-90}
                max={90}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="w-full accent-[#7C3AED] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="bc-sat" className="text-xs font-bold text-[#0A1633]">
                  Color Saturation
                </label>
                <span className="font-mono tabular-nums text-xs font-bold text-[#0A1633]">
                  {saturation > 0 ? `+${saturation}%` : `${saturation}%`}
                </span>
              </div>
              <input
                id="bc-sat"
                type="range"
                min={-100}
                max={100}
                value={saturation}
                onChange={(e) => setSaturation(Number(e.target.value))}
                className="w-full accent-[#7C3AED] cursor-pointer"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCompareOriginal((v) => !v)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                  compareOriginal
                    ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                    : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{compareOriginal ? 'Showing Original' : 'Compare Before/After'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setBrightness(0);
                  setContrast(0);
                  setSaturation(0);
                  setCompareOriginal(false);
                }}
                className="px-3 py-2 rounded-xl border border-[#0A1633]/15 text-xs font-semibold text-[#0A1633]/75 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="pt-3 border-t border-[#0A1633]/10 flex flex-wrap items-center gap-2">
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value as 'image/png' | 'image/jpeg')}
                className="px-3 py-2.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-xs font-bold text-[#0A1633]"
              >
                <option value="image/png">PNG</option>
                <option value="image/jpeg">JPG</option>
              </select>
              <button
                type="button"
                data-testid="download-btn"
                onClick={handleDownload}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#B8911E] text-[#0A1633] text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>Download Adjusted</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4 flex flex-col items-center justify-center min-h-[320px]">
            <canvas
              ref={previewCanvasRef}
              data-testid="bc-preview-canvas"
              className="max-w-full max-h-[460px] object-contain rounded-lg shadow-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
};
