import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
  renderTransformToCanvas,
} from '../../engines/imageBatch11Engine';
import { ImageDropzoneBar } from './ImageDropzoneBar';

export const ImageRotatorTool: React.FC = () => {
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [angleDeg, setAngleDeg] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [outDims, setOutDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [exportFormat, setExportFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !loaded) return;
    const dims = renderTransformToCanvas(canvas, loaded.img, {
      angleDeg,
      flipH,
      flipV,
      maxPreviewDim: 820,
    });
    setOutDims({ w: dims.outWidth, h: dims.outHeight });
  }, [loaded, angleDeg, flipH, flipV]);

  const handleDownload = async () => {
    if (!loaded) return;
    const fullCanvas = document.createElement('canvas');
    renderTransformToCanvas(fullCanvas, loaded.img, { angleDeg, flipH, flipV });
    if (exportFormat === 'image/jpeg') {
      const jpgCanvas = document.createElement('canvas');
      jpgCanvas.width = fullCanvas.width;
      jpgCanvas.height = fullCanvas.height;
      const jCtx = jpgCanvas.getContext('2d')!;
      jCtx.fillStyle = '#FFFFFF';
      jCtx.fillRect(0, 0, jpgCanvas.width, jpgCanvas.height);
      jCtx.drawImage(fullCanvas, 0, 0);
      await downloadCanvasAsFile(jpgCanvas, `rotated-${angleDeg}deg.jpg`, 'image/jpeg');
    } else {
      await downloadCanvasAsFile(fullCanvas, `rotated-${angleDeg}deg.png`, 'image/png');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <ImageDropzoneBar
        loaded={loaded}
        onImageLoaded={(info) => {
          setLoaded(info);
          setAngleDeg(0);
          setFlipH(false);
          setFlipV(false);
        }}
        onError={setError}
        extraMeta={outDims.w ? `Output: ${outDims.w} × ${outDims.h}px` : undefined}
      />

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-800">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#0A1633]">Quick Rotate Angles</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="rotate-90-cw"
                  onClick={() => setAngleDeg((a) => (a + 90) % 360)}
                  className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#142554] text-white text-xs font-bold cursor-pointer"
                >
                  <RotateCw className="w-4 h-4 text-[#E5C158]" />
                  <span>Rotate 90° CW</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAngleDeg((a) => (a + 270) % 360)}
                  className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] hover:bg-[#C9A227]/15 text-[#0A1633] text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-[#7C3AED]" />
                  <span>Rotate 90° CCW</span>
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {[0, 90, 180, 270].map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    data-testid={`angle-preset-${deg}`}
                    onClick={() => setAngleDeg(deg)}
                    className={`py-2 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                      angleDeg === deg
                        ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                        : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/12'
                    }`}
                  >
                    {deg}°
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="rot-custom" className="text-xs font-bold text-[#0A1633]">
                  Custom Rotation Angle
                </label>
                <span className="font-mono tabular-nums text-xs font-bold text-[#7C3AED]">
                  {angleDeg}°
                </span>
              </div>
              <input
                id="rot-custom"
                type="range"
                min={0}
                max={359}
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                className="w-full accent-[#7C3AED] cursor-pointer"
              />
            </div>

            <div className="space-y-2 pt-2 border-t border-[#0A1633]/10">
              <div className="text-xs font-bold text-[#0A1633]">Mirror / Flip</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFlipH((v) => !v)}
                  className={`inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                    flipH
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  <FlipHorizontal2 className="w-4 h-4" />
                  <span>Flip Horizontal</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipV((v) => !v)}
                  className={`inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                    flipV
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  <FlipVertical2 className="w-4 h-4" />
                  <span>Flip Vertical</span>
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-[#0A1633]/10 flex flex-wrap items-center gap-2">
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value as 'image/png' | 'image/jpeg')}
                className="px-3 py-2.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-xs font-bold text-[#0A1633]"
              >
                <option value="image/png">PNG (Lossless)</option>
                <option value="image/jpeg">JPG (White BG)</option>
              </select>
              <button
                type="button"
                data-testid="download-btn"
                onClick={handleDownload}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#B8911E] text-[#0A1633] text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>Download Rotated</span>
              </button>
            </div>
          </div>

          {/* Live Canvas Preview */}
          <div className="lg:col-span-7 rounded-2xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4 flex flex-col items-center justify-center min-h-[320px]">
            <canvas
              ref={previewCanvasRef}
              data-testid="rotator-preview-canvas"
              className="max-w-full max-h-[460px] object-contain rounded-lg shadow-sm"
            />
            <div data-testid="rotator-dims" className="mt-3 text-xs font-mono tabular-nums text-[#0A1633]/75">
              Canvas Output: {outDims.w} × {outDims.h}px · Angle: {angleDeg}°
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
