import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Brush, Download, RotateCcw, Undo2 } from 'lucide-react';
import {
  BlurBrushStroke,
  downloadCanvasAsFile,
  LoadedImageInfo,
  renderBlurToCanvas,
} from '../../engines/imageBatch11Engine';
import { ImageDropzoneBar } from './ImageDropzoneBar';

export const ImageBlurTool: React.FC = () => {
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [globalBlur, setGlobalBlur] = useState<number>(6);
  const [brushBlur, setBrushBlur] = useState<number>(18);
  const [brushSizePct, setBrushSizePct] = useState<number>(12);
  const [brushMode, setBrushMode] = useState<boolean>(true);
  const [strokes, setStrokes] = useState<BlurBrushStroke[]>([]);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [exportFormat, setExportFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !loaded) return;
    renderBlurToCanvas(canvas, loaded.img, {
      globalBlurPx: globalBlur,
      brushBlurPx: brushBlur,
      strokes,
      maxPreviewDim: 820,
    });
  }, [loaded, globalBlur, brushBlur, strokes]);

  const addBrushPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !brushMode) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setStrokes((prev) => [...prev, { nx, ny, radiusNorm: brushSizePct / 100 }]);
  };

  const handleDownload = async () => {
    if (!loaded) return;
    const fullCanvas = document.createElement('canvas');
    renderBlurToCanvas(fullCanvas, loaded.img, {
      globalBlurPx: globalBlur,
      brushBlurPx: brushBlur,
      strokes,
    });
    await downloadCanvasAsFile(
      fullCanvas,
      `blurred-image.${exportFormat === 'image/png' ? 'png' : 'jpg'}`,
      exportFormat,
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <ImageDropzoneBar
        loaded={loaded}
        onImageLoaded={(info) => {
          setLoaded(info);
          setStrokes([]);
        }}
        onError={setError}
        extraMeta={`Global Blur: ${globalBlur}px · Brush Strokes: ${strokes.length}`}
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
                <label htmlFor="blur-global" className="text-xs font-bold text-[#0A1633]">
                  Global Blur Radius (Whole Image)
                </label>
                <span className="font-mono tabular-nums text-xs font-bold text-[#7C3AED]">
                  {globalBlur}px
                </span>
              </div>
              <input
                id="blur-global"
                data-testid="blur-slider"
                type="range"
                min={0}
                max={30}
                step={1}
                value={globalBlur}
                onChange={(e) => setGlobalBlur(Number(e.target.value))}
                className="w-full accent-[#7C3AED] cursor-pointer"
              />
            </div>

            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A1633]">
                  <Brush className="w-3.5 h-3.5 text-[#7C3AED]" />
                  Interactive Blur Brush
                </span>
                <button
                  type="button"
                  onClick={() => setBrushMode((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                    brushMode ? 'bg-[#0A1633] text-[#E5C158]' : 'bg-white text-[#0A1633]/70 border border-[#0A1633]/15'
                  }`}
                >
                  {brushMode ? 'Brush Active' : 'Brush Paused'}
                </button>
              </div>
              <p className="text-[11px] text-[#0A1633]/65">
                Drag directly over faces, license plates, or text on the preview image to paint extra blur strokes.
              </p>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-[#0A1633]">Brush Size</span>
                  <span className="font-mono tabular-nums font-bold">{brushSizePct}%</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={28}
                  value={brushSizePct}
                  onChange={(e) => setBrushSizePct(Number(e.target.value))}
                  className="w-full accent-[#7C3AED] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-[#0A1633]">Brush Blur Strength</span>
                  <span className="font-mono tabular-nums font-bold">{brushBlur}px</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={40}
                  value={brushBlur}
                  onChange={(e) => setBrushBlur(Number(e.target.value))}
                  className="w-full accent-[#7C3AED] cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={strokes.length === 0}
                  onClick={() => setStrokes((s) => s.slice(0, -1))}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633] disabled:opacity-40 cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>Undo Brush</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGlobalBlur(0);
                    setStrokes([]);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#0A1633]/15 bg-white text-xs font-semibold text-[#0A1633]/75 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-2">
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
                <span>Download Blurred</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4 flex flex-col items-center justify-center min-h-[320px]">
            <canvas
              ref={previewCanvasRef}
              data-testid="blur-preview-canvas"
              onPointerDown={(e) => {
                setIsDrawing(true);
                addBrushPoint(e);
              }}
              onPointerMove={(e) => {
                if (isDrawing) addBrushPoint(e);
              }}
              onPointerUp={() => setIsDrawing(false)}
              onPointerLeave={() => setIsDrawing(false)}
              className={`max-w-full max-h-[460px] object-contain rounded-lg shadow-sm touch-none ${
                brushMode ? 'cursor-crosshair' : 'cursor-default'
              }`}
            />
          </div>
        </div>
      )}
    </div>
  );
};
