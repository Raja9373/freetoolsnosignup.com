import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Loader2, Maximize2, RotateCcw } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import {
  ExportImageFormat,
  renderPixelatedToCanvas,
} from '../../engines/imageBatch12Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const PIXEL_PRESETS = [8, 16, 28, 48];

export const ImagePixelateTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [pixelSize, setPixelSize] = useState(16);
  const [gridLines, setGridLines] = useState(false);
  const [gridDims, setGridDims] = useState({ x: 0, y: 0 });
  const [format, setFormat] = useState<ExportImageFormat>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    const stats = renderPixelatedToCanvas(canvasRef.current, loaded.img, {
      pixelSize,
      gridLines,
      maxPreviewDim: 920,
    });
    setGridDims({ x: stats.blockCountX, y: stats.blockCountY });
  }, [loaded, pixelSize, gridLines]);

  const handleDownload = async () => {
    if (!loaded) return;
    setError(null);
    setStatusMsg(null);
    setIsExporting(true);
    try {
      const exportCanvas = document.createElement('canvas');
      renderPixelatedToCanvas(exportCanvas, loaded.img, {
        pixelSize,
        gridLines,
      });
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-pixelated-${pixelSize}px.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-pixelated-${pixelSize}px.${ext} (${gridDims.x} × ${gridDims.y} blocks)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export pixelated image.');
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
        extraMeta={loaded ? `${pixelSize}px Blocks (${gridDims.x}×${gridDims.y})` : undefined}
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
              data-testid="pixelate-preview-canvas"
              className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Maximize2 className="w-4 h-4 text-[#7C3AED]" />
                <span>Mosaic Block Engine</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPixelSize(16);
                  setGridLines(false);
                  setStatusMsg(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="pixel-size-slider">Pixel Block Size</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{pixelSize}px</span>
              </div>
              <input
                id="pixel-size-slider"
                type="range"
                min={2}
                max={80}
                value={pixelSize}
                onChange={(e) => setPixelSize(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
              <div className="flex justify-between text-[11px] font-mono tabular-nums text-[#0A1633]/55">
                <span>2px Fine</span>
                <span>{gridDims.x} × {gridDims.y} tiles</span>
                <span>80px Chunky</span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {PIXEL_PRESETS.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setPixelSize(sz)}
                  className={`py-2 rounded-lg text-xs font-bold font-mono tabular-nums border cursor-pointer ${
                    pixelSize === sz
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15 hover:border-[#7C3AED]/40'
                  }`}
                >
                  {sz}px
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-[#0A1633] bg-white rounded-lg border border-[#0A1633]/12 px-3 py-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={gridLines}
                onChange={(e) => setGridLines(e.target.checked)}
                className="accent-[#7C3AED]"
              />
              <span>Show Subtle Mosaic Tile Grid</span>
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
              data-testid="pixelate-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download Pixelated Image</span>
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
