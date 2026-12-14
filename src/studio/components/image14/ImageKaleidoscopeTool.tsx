import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Loader2, RotateCcw, Wand2 } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { ExportImageFormat } from '../../engines/imageBatch12Engine';
import { renderKaleidoscopeToCanvas } from '../../engines/imageBatch14Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const SEGMENT_PRESETS = [6, 8, 12, 16];

export const ImageKaleidoscopeTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [segments, setSegments] = useState(8);
  const [rotationDeg, setRotationDeg] = useState(30);
  const [zoomPct, setZoomPct] = useState(115);
  const [format, setFormat] = useState<ExportImageFormat>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderKaleidoscopeToCanvas(canvasRef.current, loaded.img, {
      segments,
      rotationDeg,
      zoomPct,
      maxPreviewDim: 920,
    });
  }, [loaded, segments, rotationDeg, zoomPct]);

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderKaleidoscopeToCanvas(exportCanvas, loaded.img, {
        segments,
        rotationDeg,
        zoomPct,
      });
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-kaleidoscope-${segments}.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-kaleidoscope-${segments}.${ext} (${segments} radial segments)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export kaleidoscope image.');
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
        extraMeta={loaded ? `${segments} Symmetry Wedges · ${rotationDeg}°` : undefined}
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
              data-testid="kaleidoscope-preview-canvas"
              className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Wand2 className="w-4 h-4 text-[#7C3AED]" />
                <span>Kaleidoscope Symmetry</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSegments(8);
                  setRotationDeg(30);
                  setZoomPct(115);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="kaleidoscope-segments-slider">Mirror Segments</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{segments} wedges</span>
              </div>
              <input
                id="kaleidoscope-segments-slider"
                type="range"
                min={4}
                max={20}
                step={2}
                value={segments}
                onChange={(e) => setSegments(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {SEGMENT_PRESETS.map((seg) => (
                <button
                  key={seg}
                  type="button"
                  onClick={() => setSegments(seg)}
                  className={`py-2 rounded-lg text-xs font-bold font-mono border cursor-pointer ${
                    segments === seg
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  {seg}×
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="kaleidoscope-rotate-slider">Source Pattern Angle</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{rotationDeg}°</span>
              </div>
              <input
                id="kaleidoscope-rotate-slider"
                type="range"
                min={0}
                max={360}
                value={rotationDeg}
                onChange={(e) => setRotationDeg(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="kaleidoscope-zoom-slider">Center Scale Zoom</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{zoomPct}%</span>
              </div>
              <input
                id="kaleidoscope-zoom-slider"
                type="range"
                min={80}
                max={200}
                value={zoomPct}
                onChange={(e) => setZoomPct(Number(e.target.value))}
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
              data-testid="kaleidoscope-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download Kaleidoscope Art</span>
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
