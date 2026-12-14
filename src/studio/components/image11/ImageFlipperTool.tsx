import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
} from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
  renderTransformToCanvas,
} from '../../engines/imageBatch11Engine';
import { ImageDropzoneBar } from './ImageDropzoneBar';

export const ImageFlipperTool: React.FC = () => {
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [flipH, setFlipH] = useState<boolean>(true);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [exportFormat, setExportFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !loaded) return;
    renderTransformToCanvas(canvas, loaded.img, {
      angleDeg: 0,
      flipH,
      flipV,
      maxPreviewDim: 820,
    });
  }, [loaded, flipH, flipV]);

  const handleDownload = async () => {
    if (!loaded) return;
    const fullCanvas = document.createElement('canvas');
    renderTransformToCanvas(fullCanvas, loaded.img, { angleDeg: 0, flipH, flipV });
    const suffix = `${flipH ? 'mirror-h' : ''}${flipV ? '-v' : ''}` || 'original';
    await downloadCanvasAsFile(
      fullCanvas,
      `flipped-${suffix}.${exportFormat === 'image/png' ? 'png' : 'jpg'}`,
      exportFormat,
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <ImageDropzoneBar
        loaded={loaded}
        onImageLoaded={(info) => {
          setLoaded(info);
          setFlipH(true);
          setFlipV(false);
        }}
        onError={setError}
        extraMeta={`Flip: ${flipH ? 'Horizontal' : ''}${flipH && flipV ? ' + ' : ''}${flipV ? 'Vertical' : ''}${!flipH && !flipV ? 'None' : ''}`}
      />

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-800">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs font-bold text-[#0A1633]">Mirror & Flip Controls</div>
            <button
              type="button"
              data-testid="flip-h-btn"
              onClick={() => setFlipH((v) => !v)}
              className={`w-full inline-flex items-center justify-between px-4 py-3 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer ${
                flipH
                  ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                  : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/15'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <FlipHorizontal2 className="w-4 h-4" />
                Flip Horizontal (Mirror)
              </span>
              <span>{flipH ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              data-testid="flip-v-btn"
              onClick={() => setFlipV((v) => !v)}
              className={`w-full inline-flex items-center justify-between px-4 py-3 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer ${
                flipV
                  ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                  : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/15'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <FlipVertical2 className="w-4 h-4" />
                Flip Vertical (Upside Down)
              </span>
              <span>{flipV ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setFlipH(false);
                setFlipV(false);
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#0A1633]/15 text-xs font-semibold text-[#0A1633]/75 hover:text-[#0A1633] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Original</span>
            </button>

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
                <span>Download Flipped</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4 flex flex-col items-center justify-center min-h-[320px]">
            <canvas
              ref={previewCanvasRef}
              data-testid="flipper-preview-canvas"
              className="max-w-full max-h-[460px] object-contain rounded-lg shadow-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
};
