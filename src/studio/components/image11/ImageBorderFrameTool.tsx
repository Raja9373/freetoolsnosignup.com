import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download } from 'lucide-react';
import {
  downloadCanvasAsFile,
  FrameStyle,
  LoadedImageInfo,
  renderBorderFrameToCanvas,
} from '../../engines/imageBatch11Engine';
import { ImageDropzoneBar } from './ImageDropzoneBar';

const COLOR_SWATCHES = [
  { label: 'Pure White', hex: '#FFFFFF' },
  { label: 'Royal Navy', hex: '#0A1633' },
  { label: 'Imperial Gold', hex: '#C9A227' },
  { label: 'Royal Purple', hex: '#7C3AED' },
  { label: 'Studio Black', hex: '#111827' },
  { label: 'Warm Cream', hex: '#FAF8F3' },
];

export const ImageBorderFrameTool: React.FC = () => {
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [borderWidth, setBorderWidth] = useState<number>(36);
  const [borderColor, setBorderColor] = useState<string>('#FFFFFF');
  const [style, setStyle] = useState<FrameStyle>('solid');
  const [matWidth, setMatWidth] = useState<number>(16);
  const [matColor, setMatColor] = useState<string>('#C9A227');
  const [caption, setCaption] = useState<string>('');
  const [outDims, setOutDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [exportFormat, setExportFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !loaded) return;
    const dims = renderBorderFrameToCanvas(canvas, loaded.img, {
      borderWidth,
      borderColor,
      matWidth,
      matColor,
      style,
      caption,
      maxPreviewDim: 820,
    });
    setOutDims({ w: dims.outWidth, h: dims.outHeight });
  }, [loaded, borderWidth, borderColor, matWidth, matColor, style, caption]);

  const handleDownload = async () => {
    if (!loaded) return;
    const fullCanvas = document.createElement('canvas');
    renderBorderFrameToCanvas(fullCanvas, loaded.img, {
      borderWidth,
      borderColor,
      matWidth,
      matColor,
      style,
      caption,
    });
    await downloadCanvasAsFile(
      fullCanvas,
      `framed-photo.${exportFormat === 'image/png' ? 'png' : 'jpg'}`,
      exportFormat,
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <ImageDropzoneBar
        loaded={loaded}
        onImageLoaded={setLoaded}
        onError={setError}
        extraMeta={outDims.w ? `Framed: ${outDims.w} × ${outDims.h}px` : undefined}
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
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#0A1633]">Frame Style</div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'solid', label: 'Solid Border' },
                    { id: 'double', label: 'Double Mat' },
                    { id: 'polaroid', label: 'Polaroid' },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStyle(s.id)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      style === s.id
                        ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                        : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/15'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="border-width" className="text-xs font-bold text-[#0A1633]">
                  Border Width
                </label>
                <span className="font-mono tabular-nums text-xs font-bold text-[#7C3AED]">
                  {borderWidth}px
                </span>
              </div>
              <input
                id="border-width"
                data-testid="border-width-slider"
                type="range"
                min={0}
                max={140}
                step={2}
                value={borderWidth}
                onChange={(e) => setBorderWidth(Number(e.target.value))}
                className="w-full accent-[#7C3AED] cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0A1633]">Border Color</span>
                <input
                  data-testid="border-color-picker"
                  type="color"
                  value={borderColor}
                  onChange={(e) => setBorderColor(e.target.value)}
                  className="w-9 h-7 rounded border border-[#0A1633]/20 cursor-pointer"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {COLOR_SWATCHES.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setBorderColor(c.hex)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                      borderColor.toUpperCase() === c.hex
                        ? 'border-[#7C3AED] bg-[#7C3AED]/10 text-[#0A1633]'
                        : 'border-[#0A1633]/15 bg-[#FAF8F3] text-[#0A1633]/80'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/20"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {style === 'double' && (
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#0A1633]/10">
                <div>
                  <label className="block text-xs font-bold text-[#0A1633] mb-1">
                    Inner Mat Width ({matWidth}px)
                  </label>
                  <input
                    type="range"
                    min={4}
                    max={60}
                    value={matWidth}
                    onChange={(e) => setMatWidth(Number(e.target.value))}
                    className="w-full accent-[#7C3AED]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0A1633] mb-1">
                    Inner Mat Color
                  </label>
                  <input
                    type="color"
                    value={matColor}
                    onChange={(e) => setMatColor(e.target.value)}
                    className="w-full h-8 rounded border border-[#0A1633]/20 cursor-pointer"
                  />
                </div>
              </div>
            )}

            {style === 'polaroid' && (
              <div>
                <label htmlFor="polaroid-caption" className="block text-xs font-bold text-[#0A1633] mb-1">
                  Polaroid Bottom Caption (Optional)
                </label>
                <input
                  id="polaroid-caption"
                  type="text"
                  placeholder="Summer 2026 Memories"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] text-xs sm:text-sm font-semibold text-[#0A1633]"
                />
              </div>
            )}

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
                <span>Download Framed</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#0A1633]/5 border border-[#0A1633]/12 p-4 flex flex-col items-center justify-center min-h-[320px]">
            <canvas
              ref={previewCanvasRef}
              data-testid="border-preview-canvas"
              className="max-w-full max-h-[460px] object-contain shadow-md"
            />
          </div>
        </div>
      )}
    </div>
  );
};
