import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Layers2, Loader2, RotateCcw } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { ExportImageFormat } from '../../engines/imageBatch12Engine';
import { renderPosterizeToCanvas } from '../../engines/imageBatch14Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const LEVEL_PRESETS = [2, 4, 6, 8, 12];

export const ImagePosterizeTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [levels, setLevels] = useState(5);
  const [format, setFormat] = useState<ExportImageFormat>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderPosterizeToCanvas(canvasRef.current, loaded.img, {
      levels,
      maxPreviewDim: 920,
    });
  }, [loaded, levels]);

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderPosterizeToCanvas(exportCanvas, loaded.img, { levels });
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-posterize-${levels}.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-posterize-${levels}.${ext} (${levels} levels/channel)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export posterized image.');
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
        extraMeta={loaded ? `${levels} Tone Levels/Channel` : undefined}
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
              data-testid="posterize-preview-canvas"
              className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Layers2 className="w-4 h-4 text-[#7C3AED]" />
                <span>Color Quantization</span>
              </div>
              <button
                type="button"
                onClick={() => setLevels(5)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="posterize-levels-slider">Color Levels (2–16)</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{levels} levels</span>
              </div>
              <input
                id="posterize-levels-slider"
                type="range"
                min={2}
                max={16}
                value={levels}
                onChange={(e) => setLevels(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
              <div className="flex justify-between text-[11px] font-mono tabular-nums text-[#0A1633]/55">
                <span>2 (Pop Art)</span>
                <span>{Math.pow(levels, 3).toLocaleString()} max colors</span>
                <span>16</span>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {LEVEL_PRESETS.map((lv) => (
                <button
                  key={lv}
                  type="button"
                  data-posterize-level={lv}
                  onClick={() => setLevels(lv)}
                  className={`py-2 rounded-lg text-xs font-bold font-mono tabular-nums border cursor-pointer ${
                    levels === lv
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  {lv}
                </button>
              ))}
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
              data-testid="posterize-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download Posterized Image</span>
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
