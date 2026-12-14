import React, { useEffect, useRef, useState } from 'react';
import { Activity, AlertCircle, CheckCircle2, Download, Loader2, RotateCcw, Shuffle } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { ExportImageFormat } from '../../engines/imageBatch12Engine';
import { renderGlitchToCanvas } from '../../engines/imageBatch14Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

export const ImageGlitchTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [rgbShiftPx, setRgbShiftPx] = useState(14);
  const [sliceAmount, setSliceAmount] = useState(12);
  const [scanlinePct, setScanlinePct] = useState(25);
  const [seed, setSeed] = useState(42);
  const [format, setFormat] = useState<ExportImageFormat>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderGlitchToCanvas(canvasRef.current, loaded.img, {
      rgbShiftPx,
      sliceAmount,
      scanlinePct,
      seed,
      maxPreviewDim: 920,
    });
  }, [loaded, rgbShiftPx, sliceAmount, scanlinePct, seed]);

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderGlitchToCanvas(exportCanvas, loaded.img, {
        rgbShiftPx,
        sliceAmount,
        scanlinePct,
        seed,
      });
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-glitch.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-glitch.${ext} (RGB Shift ${rgbShiftPx}px)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export glitch image.');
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
        extraMeta={loaded ? `RGB Shift ${rgbShiftPx}px · Scanlines ${scanlinePct}%` : undefined}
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
              data-testid="glitch-preview-canvas"
              className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Activity className="w-4 h-4 text-[#7C3AED]" />
                <span>Glitch & Chromatic Shift</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRgbShiftPx(14);
                  setSliceAmount(12);
                  setScanlinePct(25);
                  setSeed(42);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="glitch-rgb-slider">RGB Channel Offset</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{rgbShiftPx}px</span>
              </div>
              <input
                id="glitch-rgb-slider"
                type="range"
                min={0}
                max={45}
                value={rgbShiftPx}
                onChange={(e) => setRgbShiftPx(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="glitch-slice-slider">Slice Displacement</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{sliceAmount}</span>
              </div>
              <input
                id="glitch-slice-slider"
                type="range"
                min={0}
                max={30}
                value={sliceAmount}
                onChange={(e) => setSliceAmount(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="glitch-scanline-slider">CRT Scanlines</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{scanlinePct}%</span>
              </div>
              <input
                id="glitch-scanline-slider"
                type="range"
                min={0}
                max={80}
                value={scanlinePct}
                onChange={(e) => setScanlinePct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <button
              type="button"
              onClick={() => setSeed((s) => (s * 7 + 19) % 9999)}
              className="w-full py-2 rounded-lg border border-[#0A1633]/20 bg-white hover:bg-[#C9A227]/15 text-xs font-bold text-[#0A1633] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Shuffle Glitch Slices (Seed #{seed})</span>
            </button>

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
              data-testid="glitch-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download Glitched Image</span>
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
