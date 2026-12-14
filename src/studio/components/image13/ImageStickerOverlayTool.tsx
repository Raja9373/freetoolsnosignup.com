import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  Move,
  Plus,
  Smile,
  Trash2,
} from 'lucide-react';
import {
  downloadCanvasAsFile,
  getScaledDims,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const STICKER_PALETTE = [
  '⭐', '🔥', '❤️', '✨', '🎉', '👑',
  '🚀', '💯', '✅', '🏆', '📸', '💎',
  '😎', '🥳', '💡', '⚡', '🎯', '🌟',
  '🍀', '🎨', '📌', '🛡️', '👍', '💬',
];

interface PlacedSticker {
  id: string;
  glyph: string;
  xNorm: number;
  yNorm: number;
  sizePx: number;
  angleDeg: number;
  opacityPct: number;
}

export const ImageStickerOverlayTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [stickers, setStickers] = useState<PlacedSticker[]>([
    { id: 'stk-1', glyph: '⭐', xNorm: 0.78, yNorm: 0.24, sizePx: 96, angleDeg: -10, opacityPct: 100 },
  ]);
  const [activeId, setActiveId] = useState<string | null>('stk-1');
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const draggingIdRef = useRef<string | null>(null);

  const activeSticker = stickers.find((s) => s.id === activeId) || stickers[stickers.length - 1] || null;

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

    stickers.forEach((stk) => {
      const pxSize = Math.max(16, Math.round(stk.sizePx * scale));
      const cx = stk.xNorm * w;
      const cy = stk.yNorm * h;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((stk.angleDeg * Math.PI) / 180);
      ctx.globalAlpha = Math.max(0.1, Math.min(1, stk.opacityPct / 100));
      ctx.font = `${pxSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(stk.glyph, 0, 0);
      ctx.restore();
    });
  };

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderToCanvas(canvasRef.current, 920);
  }, [loaded, stickers]);

  const handlePointerDown = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = Math.max(0.04, Math.min(0.96, (clientX - rect.left) / Math.max(1, rect.width)));
    const ny = Math.max(0.04, Math.min(0.96, (clientY - rect.top) / Math.max(1, rect.height)));

    // Pick closest sticker within hit threshold or fallback to active
    let targetId = activeSticker?.id || null;
    let bestDist = Infinity;
    stickers.forEach((s) => {
      const d = Math.hypot(s.xNorm - nx, s.yNorm - ny);
      if (d < bestDist) {
        bestDist = d;
        targetId = s.id;
      }
    });
    if (targetId) {
      setActiveId(targetId);
      draggingIdRef.current = targetId;
      setStickers((prev) =>
        prev.map((s) => (s.id === targetId ? { ...s, xNorm: nx, yNorm: ny } : s)),
      );
    }
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const id = draggingIdRef.current;
      const canvas = canvasRef.current;
      if (!id || !canvas) return;
      const rect = canvas.getBoundingClientRect();
      const nx = Math.max(0.04, Math.min(0.96, (e.clientX - rect.left) / Math.max(1, rect.width)));
      const ny = Math.max(0.04, Math.min(0.96, (e.clientY - rect.top) / Math.max(1, rect.height)));
      setStickers((prev) => prev.map((s) => (s.id === id ? { ...s, xNorm: nx, yNorm: ny } : s)));
    };
    const onUp = () => {
      draggingIdRef.current = null;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const addSticker = (glyph: string) => {
    const id = `stk-${Date.now()}-${Math.round(Math.random() * 1000)}`;
    const next: PlacedSticker = {
      id,
      glyph,
      xNorm: 0.5,
      yNorm: 0.5,
      sizePx: 96,
      angleDeg: 0,
      opacityPct: 100,
    };
    setStickers((prev) => [...prev, next]);
    setActiveId(id);
  };

  const updateActive = (patch: Partial<PlacedSticker>) => {
    if (!activeSticker) return;
    setStickers((prev) => prev.map((s) => (s.id === activeSticker.id ? { ...s, ...patch } : s)));
  };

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
      await downloadCanvasAsFile(exportCanvas, `${base}-stickers.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-stickers.${ext} with ${stickers.length} baked sticker(s)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export image with stickers.');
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
        extraMeta={loaded ? `${stickers.length} Sticker(s) Placed` : undefined}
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
                Click & drag any sticker directly on the image
              </span>
              {activeSticker && (
                <span className="font-mono">Active: {activeSticker.glyph}</span>
              )}
            </div>
            <div className="flex items-center justify-center min-h-[320px]">
              <canvas
                ref={canvasRef}
                data-testid="sticker-preview-canvas"
                onPointerDown={(e) => handlePointerDown(e.clientX, e.clientY)}
                className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 cursor-move touch-none object-contain"
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Smile className="w-4 h-4 text-[#7C3AED]" />
                <span>Sticker Picker</span>
              </div>
              {activeSticker && (
                <button
                  type="button"
                  onClick={() => {
                    setStickers((prev) => prev.filter((s) => s.id !== activeSticker.id));
                    setActiveId(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Active</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-6 gap-1.5 bg-white rounded-xl border border-[#0A1633]/12 p-2.5">
              {STICKER_PALETTE.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  data-sticker-glyph={emoji}
                  onClick={() => addSticker(emoji)}
                  title={`Add ${emoji} sticker`}
                  className="h-9 rounded-lg hover:bg-[#FAF8F3] border border-transparent hover:border-[#7C3AED]/35 text-xl flex items-center justify-center cursor-pointer"
                >
                  {emoji}
                </button>
              ))}
            </div>

            {activeSticker ? (
              <div className="space-y-4 bg-white rounded-xl border border-[#0A1633]/12 p-3.5">
                <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
                  <span>Editing Sticker: {activeSticker.glyph}</span>
                  <span className="font-mono text-[#7C3AED]">{activeSticker.sizePx}px</span>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-[#0A1633]">
                    <label htmlFor="sticker-size-slider">Sticker Size</label>
                    <span className="font-mono tabular-nums">{activeSticker.sizePx}px</span>
                  </div>
                  <input
                    id="sticker-size-slider"
                    type="range"
                    min={24}
                    max={240}
                    value={activeSticker.sizePx}
                    onChange={(e) => updateActive({ sizePx: Number(e.target.value) })}
                    className="w-full accent-[#7C3AED]"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-[#0A1633]">
                    <label htmlFor="sticker-rotate-slider">Rotation</label>
                    <span className="font-mono tabular-nums">{activeSticker.angleDeg}°</span>
                  </div>
                  <input
                    id="sticker-rotate-slider"
                    type="range"
                    min={-180}
                    max={180}
                    value={activeSticker.angleDeg}
                    onChange={(e) => updateActive({ angleDeg: Number(e.target.value) })}
                    className="w-full accent-[#7C3AED]"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-[#0A1633]">
                    <label htmlFor="sticker-opacity-slider">Opacity</label>
                    <span className="font-mono tabular-nums">{activeSticker.opacityPct}%</span>
                  </div>
                  <input
                    id="sticker-opacity-slider"
                    type="range"
                    min={15}
                    max={100}
                    value={activeSticker.opacityPct}
                    onChange={(e) => updateActive({ opacityPct: Number(e.target.value) })}
                    className="w-full accent-[#7C3AED]"
                  />
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => addSticker('⭐')}
                className="w-full py-2 rounded-lg border border-dashed border-[#0A1633]/25 text-xs font-bold text-[#0A1633] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Sticker to Canvas</span>
              </button>
            )}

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
              data-testid="sticker-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" />
              ) : (
                <Download className="w-4 h-4 text-[#E5C158]" />
              )}
              <span>Download Merged PNG</span>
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
