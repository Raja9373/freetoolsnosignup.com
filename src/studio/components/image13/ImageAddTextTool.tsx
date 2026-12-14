import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Loader2, Move, RotateCcw, Type } from 'lucide-react';
import {
  downloadCanvasAsFile,
  getScaledDims,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const FONTS = [
  { id: 'sans', label: 'Modern Sans', css: '"Plus Jakarta Sans", Arial, sans-serif' },
  { id: 'impact', label: 'Bold Impact', css: 'Impact, "Arial Black", sans-serif' },
  { id: 'serif', label: 'Classic Serif', css: 'Georgia, "Times New Roman", serif' },
  { id: 'mono', label: 'Tech Mono', css: '"Courier New", monospace' },
];

const TEXT_COLORS = ['#FFFFFF', '#0A1633', '#E5C158', '#7C3AED', '#EF4444', '#10B981'];

export const ImageAddTextTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [text, setText] = useState('YOUR CAPTION HERE');
  const [fontId, setFontId] = useState('sans');
  const [fontSize, setFontSize] = useState(54);
  const [color, setColor] = useState('#FFFFFF');
  const [shadow, setShadow] = useState(true);
  const [outline, setOutline] = useState(true);
  const [opacityPct, setOpacityPct] = useState(100);
  const [posNorm, setPosNorm] = useState({ x: 0.5, y: 0.5 });
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const draggingRef = useRef(false);

  const activeFont = FONTS.find((f) => f.id === fontId) || FONTS[0];

  const renderToCanvas = (canvas: HTMLCanvasElement, maxPreviewDim?: number) => {
    if (!loaded) return;
    const nw = loaded.width;
    const nh = loaded.height;
    const { w, h } = maxPreviewDim ? getScaledDims(nw, nh, maxPreviewDim) : { w: nw, h: nh };
    const scale = w / Math.max(1, nw);

    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(loaded.img, 0, 0, w, h);

    const lines = text.split('\n');
    const pxFont = Math.max(12, Math.round(fontSize * scale));
    const lineHeight = pxFont * 1.2;
    const cx = posNorm.x * w;
    const cy = posNorm.y * h;
    const startY = cy - ((lines.length - 1) * lineHeight) / 2;

    ctx.save();
    ctx.globalAlpha = Math.max(0.05, Math.min(1, opacityPct / 100));
    ctx.font = `800 ${pxFont}px ${activeFont.css}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';

    if (shadow) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = Math.max(4, pxFont * 0.16);
      ctx.shadowOffsetX = Math.max(1, pxFont * 0.04);
      ctx.shadowOffsetY = Math.max(2, pxFont * 0.06);
    }

    lines.forEach((line, idx) => {
      const ly = startY + idx * lineHeight;
      if (outline) {
        ctx.strokeStyle =
          color.toLowerCase() === '#0a1633' || color.toLowerCase() === '#000000'
            ? '#FFFFFF'
            : '#0A1633';
        ctx.lineWidth = Math.max(2, Math.round(pxFont * 0.11));
        ctx.strokeText(line, cx, ly);
      }
      ctx.fillStyle = color;
      ctx.fillText(line, cx, ly);
    });
    ctx.restore();
  };

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderToCanvas(canvasRef.current, 920);
  }, [loaded, text, fontId, fontSize, color, shadow, outline, opacityPct, posNorm]);

  const updatePosFromPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    setPosNorm({
      x: Math.max(0.05, Math.min(0.95, (clientX - rect.left) / rect.width)),
      y: Math.max(0.05, Math.min(0.95, (clientY - rect.top) / rect.height)),
    });
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      updatePosFromPointer(e.clientX, e.clientY);
    };
    const onUp = () => {
      draggingRef.current = false;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderToCanvas(exportCanvas);
      const ext = format === 'image/jpeg' ? 'jpg' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-with-text.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-with-text.${ext} (${loaded.width} × ${loaded.height}px)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export image with text.');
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
        extraMeta={loaded ? `${fontSize}px · Drag on image to position text` : undefined}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 sm:p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[#0A1633]/70">
              <span className="font-semibold flex items-center gap-1.5">
                <Move className="w-3.5 h-3.5 text-[#7C3AED]" />
                Click or drag anywhere on the canvas to reposition text
              </span>
              <span className="font-mono tabular-nums">
                {Math.round(posNorm.x * 100)}%, {Math.round(posNorm.y * 100)}%
              </span>
            </div>
            <div className="flex items-center justify-center min-h-[320px]">
              <canvas
                ref={canvasRef}
                data-testid="add-text-preview-canvas"
                onPointerDown={(e) => {
                  draggingRef.current = true;
                  updatePosFromPointer(e.clientX, e.clientY);
                }}
                className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 cursor-move touch-none object-contain"
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Type className="w-4 h-4 text-[#7C3AED]" />
                <span>Typography Controls</span>
              </div>
              <button
                type="button"
                onClick={() => setPosNorm({ x: 0.5, y: 0.5 })}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Center</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="add-text-input" className="text-xs font-bold text-[#0A1633]">
                Text Content
              </label>
              <textarea
                id="add-text-input"
                rows={2}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type text to place on your photo"
                className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/20 bg-white text-sm text-[#0A1633] focus:outline-none focus:border-[#7C3AED]"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Font Style</span>
              <div className="grid grid-cols-2 gap-1.5">
                {FONTS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFontId(f.id)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                      fontId === f.id
                        ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                        : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="add-text-size">Font Size</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{fontSize}px</span>
              </div>
              <input
                id="add-text-size"
                type="range"
                min={16}
                max={140}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="add-text-opacity">Text Opacity</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{opacityPct}%</span>
              </div>
              <input
                id="add-text-opacity"
                type="range"
                min={10}
                max={100}
                value={opacityPct}
                onChange={(e) => setOpacityPct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Text Color</span>
              <div className="flex flex-wrap items-center gap-2">
                {TEXT_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setColor(hex)}
                    style={{ backgroundColor: hex }}
                    className={`w-7 h-7 rounded-lg border-2 cursor-pointer ${
                      color.toLowerCase() === hex.toLowerCase()
                        ? 'border-[#7C3AED] ring-2 ring-[#7C3AED]/30'
                        : 'border-[#0A1633]/25'
                    }`}
                  />
                ))}
                <input
                  type="color"
                  aria-label="Custom text color"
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
                  checked={shadow}
                  onChange={(e) => setShadow(e.target.checked)}
                  className="accent-[#7C3AED]"
                />
                <span>Drop Shadow</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#0A1633] bg-white rounded-lg border border-[#0A1633]/12 px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={outline}
                  onChange={(e) => setOutline(e.target.checked)}
                  className="accent-[#7C3AED]"
                />
                <span>Bold Outline</span>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(['image/png', 'image/jpeg'] as const).map((fmt) => (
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
                  {fmt === 'image/png' ? 'PNG' : 'JPG'}
                </button>
              ))}
            </div>

            <button
              type="button"
              data-testid="add-text-download-btn"
              onClick={handleDownload}
              disabled={isExporting || !text.trim()}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" />
              ) : (
                <Download className="w-4 h-4 text-[#E5C158]" />
              )}
              <span>Download Image with Text</span>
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
