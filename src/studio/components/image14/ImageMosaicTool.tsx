import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, LayoutTemplate, Loader2, RotateCcw } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { ExportImageFormat } from '../../engines/imageBatch12Engine';
import { renderMosaicTilesToCanvas } from '../../engines/imageBatch14Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const GROUT_COLORS = ['#0A1633', '#FFFFFF', '#111827', '#E5C158'];

export const ImageMosaicTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [tileSize, setTileSize] = useState(20);
  const [gap, setGap] = useState(3);
  const [groutColor, setGroutColor] = useState('#0A1633');
  const [roundedTiles, setRoundedTiles] = useState(true);
  const [format, setFormat] = useState<ExportImageFormat>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderMosaicTilesToCanvas(canvasRef.current, loaded.img, {
      tileSize,
      gap,
      groutColor,
      roundedTiles,
      maxPreviewDim: 920,
    });
  }, [loaded, tileSize, gap, groutColor, roundedTiles]);

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderMosaicTilesToCanvas(exportCanvas, loaded.img, {
        tileSize,
        gap,
        groutColor,
        roundedTiles,
      });
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-mosaic-${tileSize}px.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-mosaic-${tileSize}px.${ext}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export mosaic image.');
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
        extraMeta={loaded ? `Tile ${tileSize}px · Gap ${gap}px` : undefined}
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
              data-testid="mosaic-preview-canvas"
              className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <LayoutTemplate className="w-4 h-4 text-[#7C3AED]" />
                <span>Mosaic Tile Settings</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTileSize(20);
                  setGap(3);
                  setGroutColor('#0A1633');
                  setRoundedTiles(true);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="mosaic-size-slider">Tile Size</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{tileSize}px</span>
              </div>
              <input
                id="mosaic-size-slider"
                type="range"
                min={8}
                max={64}
                value={tileSize}
                onChange={(e) => setTileSize(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="mosaic-gap-slider">Tile Grout Gap</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{gap}px</span>
              </div>
              <input
                id="mosaic-gap-slider"
                type="range"
                min={0}
                max={12}
                value={gap}
                onChange={(e) => setGap(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Grout Line Color</span>
              <div className="flex flex-wrap items-center gap-2">
                {GROUT_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setGroutColor(hex)}
                    style={{ backgroundColor: hex }}
                    className={`w-7 h-7 rounded-lg border-2 cursor-pointer ${
                      groutColor.toLowerCase() === hex.toLowerCase()
                        ? 'border-[#7C3AED] ring-2 ring-[#7C3AED]/30'
                        : 'border-[#0A1633]/25'
                    }`}
                  />
                ))}
                <input
                  type="color"
                  aria-label="Custom grout color"
                  value={groutColor}
                  onChange={(e) => setGroutColor(e.target.value)}
                  className="w-8 h-7 rounded border border-[#0A1633]/20 cursor-pointer bg-white"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-[#0A1633] bg-white rounded-lg border border-[#0A1633]/12 px-3 py-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={roundedTiles}
                onChange={(e) => setRoundedTiles(e.target.checked)}
                className="accent-[#7C3AED]"
              />
              <span>Rounded Ceramic Tile Corners</span>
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
              data-testid="mosaic-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download Mosaic Image</span>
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
