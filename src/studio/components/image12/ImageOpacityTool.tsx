import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Layers, Loader2, RotateCcw } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { renderOpacityToCanvas } from '../../engines/imageBatch12Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const OPACITY_PRESETS = [25, 50, 75, 90];

export const ImageOpacityTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [opacityPct, setOpacityPct] = useState(50);
  const [format, setFormat] = useState<'image/png' | 'image/webp'>('image/png');
  const [alphaByte, setAlphaByte] = useState(128);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    const stats = renderOpacityToCanvas(canvasRef.current, loaded.img, opacityPct, 920);
    setAlphaByte(stats.alphaByte);
  }, [loaded, opacityPct]);

  const handleDownload = async () => {
    if (!loaded) return;
    setError(null);
    setStatusMsg(null);
    setIsExporting(true);
    try {
      const exportCanvas = document.createElement('canvas');
      renderOpacityToCanvas(exportCanvas, loaded.img, opacityPct);
      const ext = format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-opacity-${opacityPct}pct.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-opacity-${opacityPct}pct.${ext} with real alpha (${alphaByte}/255)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export transparent image.');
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
        extraMeta={loaded ? `${opacityPct}% Opacity (Alpha ${alphaByte}/255)` : undefined}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          {/* Checkerboard backdrop reveals real canvas RGBA pixel alpha */}
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 flex flex-col items-center justify-center min-h-[340px]">
            <div className="rounded-lg border border-[#0A1633]/15 shadow-sm overflow-hidden bg-[image:linear-gradient(45deg,#E2E8F0_25%,transparent_25%),linear-gradient(-45deg,#E2E8F0_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#E2E8F0_75%),linear-gradient(-45deg,transparent_75%,#E2E8F0_75%)] bg-[length:20px_20px] bg-[position:0_0,0_10px,10px_-10px,-10px_0] bg-white">
              <canvas
                ref={canvasRef}
                data-testid="opacity-preview-canvas"
                className="max-w-full max-h-[520px] block object-contain"
              />
            </div>
            <p className="mt-2.5 text-[11px] font-medium text-[#0A1633]/65">
              Checkerboard backdrop previews the true PNG RGBA alpha transparency channel
            </p>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Layers className="w-4 h-4 text-[#7C3AED]" />
                <span>Alpha Transparency</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpacityPct(100);
                  setStatusMsg(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset 100%</span>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="opacity-slider">Opacity Level</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{opacityPct}%</span>
              </div>
              <input
                id="opacity-slider"
                type="range"
                min={0}
                max={100}
                value={opacityPct}
                onChange={(e) => setOpacityPct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
              <div className="flex justify-between text-[11px] font-mono tabular-nums text-[#0A1633]/60">
                <span>0% Transparent</span>
                <span>Alpha {alphaByte}/255</span>
                <span>100% Solid</span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {OPACITY_PRESETS.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setOpacityPct(pct)}
                  className={`py-2 rounded-lg text-xs font-bold font-mono tabular-nums border cursor-pointer ${
                    opacityPct === pct
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15 hover:border-[#7C3AED]/40'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Alpha-Safe Export Format</span>
              <div className="grid grid-cols-2 gap-2">
                {(['image/png', 'image/webp'] as const).map((fmt) => (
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
                    {fmt === 'image/png' ? 'PNG (Transparent)' : 'WebP (Alpha)'}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              data-testid="opacity-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download Transparent PNG</span>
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
