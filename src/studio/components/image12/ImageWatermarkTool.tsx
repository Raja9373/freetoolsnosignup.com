import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Loader2, RotateCcw, Stamp } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import {
  ExportImageFormat,
  renderWatermarkToCanvas,
  WatermarkPosition,
} from '../../engines/imageBatch12Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const POSITIONS: { id: WatermarkPosition; label: string }[] = [
  { id: 'top-left', label: 'Top Left' },
  { id: 'top-center', label: 'Top Center' },
  { id: 'top-right', label: 'Top Right' },
  { id: 'center-left', label: 'Middle Left' },
  { id: 'center', label: 'Center' },
  { id: 'center-right', label: 'Middle Right' },
  { id: 'bottom-left', label: 'Bottom Left' },
  { id: 'bottom-center', label: 'Bottom Center' },
  { id: 'bottom-right', label: 'Bottom Right' },
  { id: 'tile', label: 'Tile Pattern' },
];

const COLOR_SWATCHES = [
  { hex: '#FFFFFF', label: 'White' },
  { hex: '#0A1633', label: 'Royal Navy' },
  { hex: '#E5C158', label: 'Gold' },
  { hex: '#7C3AED', label: 'Purple' },
  { hex: '#EF4444', label: 'Red' },
  { hex: '#10B981', label: 'Emerald' },
];

export const ImageWatermarkTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [text, setText] = useState('© FreeToolsNoSignup');
  const [position, setPosition] = useState<WatermarkPosition>('bottom-right');
  const [opacityPct, setOpacityPct] = useState(65);
  const [fontSize, setFontSize] = useState(42);
  const [color, setColor] = useState('#FFFFFF');
  const [angleDeg, setAngleDeg] = useState(0);
  const [bold, setBold] = useState(true);
  const [outline, setOutline] = useState(true);
  const [format, setFormat] = useState<ExportImageFormat>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderWatermarkToCanvas(canvasRef.current, loaded.img, {
      text,
      position,
      opacityPct,
      fontSize,
      color,
      angleDeg,
      bold,
      outline,
      maxPreviewDim: 920,
    });
  }, [loaded, text, position, opacityPct, fontSize, color, angleDeg, bold, outline]);

  const handleReset = () => {
    setText('© FreeToolsNoSignup');
    setPosition('bottom-right');
    setOpacityPct(65);
    setFontSize(42);
    setColor('#FFFFFF');
    setAngleDeg(0);
    setBold(true);
    setOutline(true);
    setStatusMsg(null);
  };

  const handleDownload = async () => {
    if (!loaded) return;
    setError(null);
    setStatusMsg(null);
    setIsExporting(true);
    try {
      const exportCanvas = document.createElement('canvas');
      renderWatermarkToCanvas(exportCanvas, loaded.img, {
        text,
        position,
        opacityPct,
        fontSize,
        color,
        angleDeg,
        bold,
        outline,
      });
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-watermarked.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-watermarked.${ext} (${loaded.width} × ${loaded.height}px)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export watermarked image.');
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
        extraMeta={loaded ? `${opacityPct}% · ${fontSize}px` : undefined}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 sm:p-4 flex flex-col items-center justify-center min-h-[340px]">
            <canvas
              ref={canvasRef}
              data-testid="watermark-preview-canvas"
              className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Stamp className="w-4 h-4 text-[#7C3AED]" />
                <span>Watermark Settings</span>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="watermark-text-input" className="text-xs font-bold text-[#0A1633]">
                Watermark Text
              </label>
              <input
                id="watermark-text-input"
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter copyright, brand, or name"
                className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/20 bg-white text-sm text-[#0A1633] focus:outline-none focus:border-[#7C3AED]"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Position</span>
              <div className="grid grid-cols-2 gap-1.5">
                {POSITIONS.map((pos) => (
                  <button
                    key={pos.id}
                    type="button"
                    data-position={pos.id}
                    onClick={() => setPosition(pos.id)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      position === pos.id
                        ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                        : 'bg-white text-[#0A1633] border-[#0A1633]/15 hover:border-[#7C3AED]/40'
                    }`}
                  >
                    {pos.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="wm-opacity-slider">Opacity</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{opacityPct}%</span>
              </div>
              <input
                id="wm-opacity-slider"
                type="range"
                min={10}
                max={100}
                value={opacityPct}
                onChange={(e) => setOpacityPct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="wm-fontsize-slider">Font Size</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{fontSize}px</span>
              </div>
              <input
                id="wm-fontsize-slider"
                type="range"
                min={14}
                max={120}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="wm-angle-slider">Rotation Angle</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{angleDeg}°</span>
              </div>
              <input
                id="wm-angle-slider"
                type="range"
                min={-45}
                max={45}
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Text Color</span>
              <div className="flex flex-wrap items-center gap-2">
                {COLOR_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    title={sw.label}
                    onClick={() => setColor(sw.hex)}
                    style={{ backgroundColor: sw.hex }}
                    className={`w-7 h-7 rounded-lg border-2 cursor-pointer ${
                      color.toLowerCase() === sw.hex.toLowerCase()
                        ? 'border-[#7C3AED] ring-2 ring-[#7C3AED]/30'
                        : 'border-[#0A1633]/25'
                    }`}
                  />
                ))}
                <input
                  type="color"
                  aria-label="Custom watermark color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-8 h-7 rounded border border-[#0A1633]/20 cursor-pointer bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center gap-2 text-xs font-semibold text-[#0A1633] bg-white rounded-lg border border-[#0A1633]/12 px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={bold}
                  onChange={(e) => setBold(e.target.checked)}
                  className="accent-[#7C3AED]"
                />
                <span>Bold Weight</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#0A1633] bg-white rounded-lg border border-[#0A1633]/12 px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={outline}
                  onChange={(e) => setOutline(e.target.checked)}
                  className="accent-[#7C3AED]"
                />
                <span>Edge Outline</span>
              </label>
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
              data-testid="watermark-download-btn"
              onClick={handleDownload}
              disabled={isExporting || !text.trim()}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download Watermarked Image</span>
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
