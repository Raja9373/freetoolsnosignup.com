import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Eye, RotateCcw } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
  renderGrayscaleToCanvas,
} from '../../engines/imageBatch11Engine';
import { ImageDropzoneBar } from './ImageDropzoneBar';

export const ImageGrayscaleTool: React.FC = () => {
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [intensity, setIntensity] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(0);
  const [compareOriginal, setCompareOriginal] = useState<boolean>(false);
  const [exportFormat, setExportFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !loaded) return;
    renderGrayscaleToCanvas(canvas, loaded.img, {
      intensityPct: compareOriginal ? 0 : intensity,
      contrastPct: compareOriginal ? 0 : contrast,
      maxPreviewDim: 820,
    });
  }, [loaded, intensity, contrast, compareOriginal]);

  const handleDownload = async () => {
    if (!loaded) return;
    const fullCanvas = document.createElement('canvas');
    renderGrayscaleToCanvas(fullCanvas, loaded.img, {
      intensityPct: intensity,
      contrastPct: contrast,
    });
    await downloadCanvasAsFile(
      fullCanvas,
      `grayscale-bw.${exportFormat === 'image/png' ? 'png' : 'jpg'}`,
      exportFormat,
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <ImageDropzoneBar
        loaded={loaded}
        onImageLoaded={setLoaded}
        onError={setError}
        extraMeta={`B&W Grayscale: ${intensity}%`}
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
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="gray-intensity" className="text-xs font-bold text-[#0A1633]">
                  Black &amp; White Intensity (ITU-R BT.709)
                </label>
                <span className="font-mono tabular-nums text-xs font-bold text-[#7C3AED]">
                  {intensity}%
                </span>
              </div>
              <input
                id="gray-intensity"
                data-testid="grayscale-slider"
                type="range"
                min={0}
                max={100}
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="w-full accent-[#7C3AED] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="gray-contrast" className="text-xs font-bold text-[#0A1633]">
                  Monochrome Contrast Boost
                </label>
                <span className="font-mono tabular-nums text-xs font-bold text-[#0A1633]">
                  {contrast > 0 ? `+${contrast}` : contrast}
                </span>
              </div>
              <input
                id="gray-contrast"
                type="range"
                min={-50}
                max={75}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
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
                <span>{compareOriginal ? 'Showing Color Original' : 'Compare Original'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIntensity(100);
                  setContrast(0);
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
                <span>Download Grayscale</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4 flex flex-col items-center justify-center min-h-[320px]">
            <canvas
              ref={previewCanvasRef}
              data-testid="grayscale-preview-canvas"
              className="max-w-full max-h-[460px] object-contain rounded-lg shadow-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
};
