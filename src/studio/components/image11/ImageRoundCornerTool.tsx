import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
  renderRoundCornerToCanvas,
} from '../../engines/imageBatch11Engine';
import { ImageDropzoneBar } from './ImageDropzoneBar';

export const ImageRoundCornerTool: React.FC = () => {
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [radiusPx, setRadiusPx] = useState<number>(60);
  const [error, setError] = useState<string | null>(null);

  const maxRadius = loaded ? Math.floor(Math.min(loaded.width, loaded.height) / 2) : 250;

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !loaded) return;
    renderRoundCornerToCanvas(canvas, loaded.img, radiusPx, 820);
  }, [loaded, radiusPx]);

  const handleDownload = async () => {
    if (!loaded) return;
    const fullCanvas = document.createElement('canvas');
    renderRoundCornerToCanvas(fullCanvas, loaded.img, radiusPx);
    await downloadCanvasAsFile(fullCanvas, `rounded-corners-${radiusPx}px.png`, 'image/png');
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <ImageDropzoneBar
        loaded={loaded}
        onImageLoaded={(info) => {
          setLoaded(info);
          const defaultR = Math.round(Math.min(info.width, info.height) * 0.14);
          setRadiusPx(Math.max(24, defaultR));
        }}
        onError={setError}
        extraMeta={`Corner Radius: ${radiusPx}px (Transparent PNG)`}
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
                <label htmlFor="round-radius" className="text-xs font-bold text-[#0A1633]">
                  Corner Radius (Pixels)
                </label>
                <span className="font-mono tabular-nums text-xs font-bold text-[#7C3AED]">
                  {radiusPx}px / {maxRadius}px max
                </span>
              </div>
              <input
                id="round-radius"
                data-testid="round-radius-slider"
                type="range"
                min={0}
                max={maxRadius}
                step={2}
                value={Math.min(radiusPx, maxRadius)}
                onChange={(e) => setRadiusPx(Number(e.target.value))}
                className="w-full accent-[#7C3AED] cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-[#0A1633]">Quick Radius Presets</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { label: 'Subtle (16px)', val: 16 },
                  { label: 'Card (40px)', val: 40 },
                  { label: 'Squircle (25%)', val: Math.round(maxRadius * 0.5) },
                  { label: 'Max / Pill', val: maxRadius },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setRadiusPx(Math.min(maxRadius, p.val))}
                    className={`py-2 px-2 rounded-lg text-xs font-bold border cursor-pointer ${
                      Math.abs(radiusPx - Math.min(maxRadius, p.val)) < 3
                        ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                        : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/15'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 text-xs text-[#0A1633]/75 space-y-1">
              <div className="font-bold text-[#0A1633]">True Alpha-Channel Transparency</div>
              <p>
                Corner pixels outside the rounded mask are cleared to <span className="font-mono font-semibold">rgba(0,0,0,0)</span> and exported as a lossless transparent PNG.
              </p>
            </div>

            <button
              type="button"
              data-testid="download-btn"
              onClick={handleDownload}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#C9A227] hover:bg-[#B8911E] text-[#0A1633] text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Download Transparent PNG</span>
            </button>
          </div>

          {/* Transparent Checkerboard Preview */}
          <div
            className="lg:col-span-7 rounded-2xl border border-[#0A1633]/12 p-5 flex flex-col items-center justify-center min-h-[320px]"
            style={{
              backgroundImage:
                'linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)',
              backgroundSize: '20px 20px',
              backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
              backgroundColor: '#ffffff',
            }}
          >
            <canvas
              ref={previewCanvasRef}
              data-testid="round-preview-canvas"
              className="max-w-full max-h-[460px] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
