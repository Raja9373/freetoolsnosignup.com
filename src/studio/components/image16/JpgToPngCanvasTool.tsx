import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Image as ImageIcon, Loader2, RotateCcw } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { renderJpgToPngToCanvas } from '../../engines/imageBatch16Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

export const JpgToPngCanvasTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [makeTransparent, setMakeTransparent] = useState(false);
  const [keyHex, setKeyHex] = useState('#FFFFFF');
  const [tolerance, setTolerance] = useState(28);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderJpgToPngToCanvas(canvasRef.current, loaded.img, {
      makeTransparent,
      keyHex,
      tolerance,
    });
  }, [loaded, makeTransparent, keyHex, tolerance]);

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderJpgToPngToCanvas(exportCanvas, loaded.img, {
        makeTransparent,
        keyHex,
        tolerance,
      });
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'converted';
      await downloadCanvasAsFile(exportCanvas, `${base}.png`, 'image/png', 1);
      setStatusMsg(
        `Downloaded ${base}.png (${loaded.width} × ${loaded.height}px${makeTransparent ? ', Transparent Alpha' : ''})`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to convert JPG to PNG.');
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
        extraMeta={loaded ? `${loaded.width} × ${loaded.height}px → Lossless PNG` : 'Real HTML5 Canvas JPG → PNG Converter'}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:14px_14px] p-3 sm:p-4 flex items-center justify-center min-h-[340px]">
            <canvas
              ref={canvasRef}
              data-testid="jpg-to-png-preview-canvas"
              className="max-w-full max-h-[500px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <ImageIcon className="w-4 h-4 text-[#7C3AED]" />
                <span>Lossless PNG Options</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMakeTransparent(false);
                  setKeyHex('#FFFFFF');
                  setTolerance(28);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <label className="flex items-center gap-2 text-xs font-bold text-[#0A1633] bg-white rounded-lg border border-[#0A1633]/12 px-3 py-2.5 cursor-pointer">
              <input
                type="checkbox"
                data-testid="jpg-to-png-transparent-toggle"
                checked={makeTransparent}
                onChange={(e) => setMakeTransparent(e.target.checked)}
                className="accent-[#7C3AED]"
              />
              <span>Remove Solid Background (Transparent PNG)</span>
            </label>

            {makeTransparent && (
              <div className="space-y-4">
                <label className="bg-white rounded-lg border border-[#0A1633]/12 p-2.5 flex items-center justify-between text-xs font-bold text-[#0A1633]">
                  <span>Background Color to Make Transparent</span>
                  <input
                    type="color"
                    value={keyHex}
                    onChange={(e) => setKeyHex(e.target.value)}
                    className="w-8 h-7 rounded border border-[#0A1633]/20 cursor-pointer"
                  />
                </label>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                    <label htmlFor="jpgpng-tol-slider">Color Match Tolerance</label>
                    <span className="font-mono tabular-nums text-[#7C3AED]">{tolerance}</span>
                  </div>
                  <input
                    id="jpgpng-tol-slider"
                    type="range"
                    min={5}
                    max={90}
                    value={tolerance}
                    onChange={(e) => setTolerance(Number(e.target.value))}
                    className="w-full accent-[#7C3AED]"
                  />
                </div>
              </div>
            )}

            <div className="rounded-lg bg-white border border-[#0A1633]/10 p-3 text-xs text-[#0A1633]/80 space-y-1">
              <div className="font-bold text-[#0A1633]">Export Format: Lossless PNG-24/32</div>
              <div>Original dimensions: {loaded.width} × {loaded.height}px</div>
            </div>

            <button
              type="button"
              data-testid="jpg-to-png-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download Lossless PNG</span>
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
