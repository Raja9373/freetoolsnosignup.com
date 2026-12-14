import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Eye, RotateCcw } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
  renderSharpenedToCanvas,
} from '../../engines/imageBatch11Engine';
import { ImageDropzoneBar } from './ImageDropzoneBar';

export const ImageSharpenerTool: React.FC = () => {
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [strength, setStrength] = useState<number>(65);
  const [compareOriginal, setCompareOriginal] = useState<boolean>(false);
  const [exportFormat, setExportFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !loaded) return;
    renderSharpenedToCanvas(canvas, loaded.img, compareOriginal ? 0 : strength, 760);
  }, [loaded, strength, compareOriginal]);

  const handleDownload = async () => {
    if (!loaded) return;
    const fullCanvas = document.createElement('canvas');
    renderSharpenedToCanvas(fullCanvas, loaded.img, strength);
    await downloadCanvasAsFile(
      fullCanvas,
      `sharpened-${strength}pct.${exportFormat === 'image/png' ? 'png' : 'jpg'}`,
      exportFormat,
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <ImageDropzoneBar
        loaded={loaded}
        onImageLoaded={setLoaded}
        onError={setError}
        extraMeta={`Sharpen: ${strength}%`}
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
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="sharp-strength" className="text-xs font-bold text-[#0A1633]">
                  Unsharp Mask Convolution Strength
                </label>
                <span className="font-mono tabular-nums text-xs font-bold text-[#7C3AED]">
                  {strength}%
                </span>
              </div>
              <input
                id="sharp-strength"
                data-testid="sharpen-slider"
                type="range"
                min={0}
                max={200}
                step={5}
                value={strength}
                onChange={(e) => setStrength(Number(e.target.value))}
                className="w-full accent-[#7C3AED] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#0A1633]/55 font-mono">
                <span>0% (Original)</span>
                <span>100% (Crisp)</span>
                <span>200% (Strong)</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[25, 65, 110, 160].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setStrength(preset)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    strength === preset
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/12'
                  }`}
                >
                  {preset}%
                </button>
              ))}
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
                  setStrength(0);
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
                <span>Download Sharpened</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4 flex flex-col items-center justify-center min-h-[320px]">
            <canvas
              ref={previewCanvasRef}
              data-testid="sharpen-preview-canvas"
              className="max-w-full max-h-[460px] object-contain rounded-lg shadow-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
};
