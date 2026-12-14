import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ImagePlus,
  LayoutTemplate,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  downloadCanvasAsFile,
  loadImageFromFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';

type CollageLayoutId =
  | '2-cols'
  | '2-rows'
  | '3-cols'
  | '3-featured'
  | '4-grid'
  | '4-cols';

interface CollageLayoutDef {
  id: CollageLayoutId;
  label: string;
  slotCount: 2 | 3 | 4;
}

const LAYOUTS: CollageLayoutDef[] = [
  { id: '2-cols', label: '2 Side-by-Side', slotCount: 2 },
  { id: '2-rows', label: '2 Top & Bottom', slotCount: 2 },
  { id: '3-featured', label: '3 Featured (1+2)', slotCount: 3 },
  { id: '3-cols', label: '3 Columns', slotCount: 3 },
  { id: '4-grid', label: '4 Grid (2×2)', slotCount: 4 },
  { id: '4-cols', label: '4 Strip', slotCount: 4 },
];

const CANVAS_SIZES = [
  { id: '1200x1200', label: 'Square 1200×1200', w: 1200, h: 1200 },
  { id: '1600x900', label: 'Landscape 1600×900', w: 1600, h: 900 },
  { id: '1080x1350', label: 'Portrait 1080×1350', w: 1080, h: 1350 },
];

const BG_SWATCHES = ['#FFFFFF', '#0A1633', '#FAF8F3', '#E5C158', '#7C3AED', '#111827'];

function computeCellRects(
  layoutId: CollageLayoutId,
  W: number,
  H: number,
  gap: number,
): { x: number; y: number; w: number; h: number }[] {
  const g = Math.max(0, gap);
  if (layoutId === '2-cols') {
    const cw = (W - g * 3) / 2;
    const ch = H - g * 2;
    return [
      { x: g, y: g, w: cw, h: ch },
      { x: g * 2 + cw, y: g, w: cw, h: ch },
    ];
  }
  if (layoutId === '2-rows') {
    const cw = W - g * 2;
    const ch = (H - g * 3) / 2;
    return [
      { x: g, y: g, w: cw, h: ch },
      { x: g, y: g * 2 + ch, w: cw, h: ch },
    ];
  }
  if (layoutId === '3-cols') {
    const cw = (W - g * 4) / 3;
    const ch = H - g * 2;
    return [
      { x: g, y: g, w: cw, h: ch },
      { x: g * 2 + cw, y: g, w: cw, h: ch },
      { x: g * 3 + cw * 2, y: g, w: cw, h: ch },
    ];
  }
  if (layoutId === '3-featured') {
    const leftW = (W - g * 3) * 0.56;
    const rightW = W - g * 3 - leftW;
    const rightH = (H - g * 3) / 2;
    return [
      { x: g, y: g, w: leftW, h: H - g * 2 },
      { x: g * 2 + leftW, y: g, w: rightW, h: rightH },
      { x: g * 2 + leftW, y: g * 2 + rightH, w: rightW, h: rightH },
    ];
  }
  if (layoutId === '4-cols') {
    const cw = (W - g * 5) / 4;
    const ch = H - g * 2;
    return [0, 1, 2, 3].map((i) => ({ x: g + i * (cw + g), y: g, w: cw, h: ch }));
  }
  // '4-grid' default
  const cw = (W - g * 3) / 2;
  const ch = (H - g * 3) / 2;
  return [
    { x: g, y: g, w: cw, h: ch },
    { x: g * 2 + cw, y: g, w: cw, h: ch },
    { x: g, y: g * 2 + ch, w: cw, h: ch },
    { x: g * 2 + cw, y: g * 2 + ch, w: cw, h: ch },
  ];
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export const ImageCollageMakerTool: React.FC = () => {
  const [slots, setSlots] = useState<(LoadedImageInfo | null)[]>([null, null, null, null]);
  const [layoutId, setLayoutId] = useState<CollageLayoutId>('4-grid');
  const [sizeId, setSizeId] = useState('1200x1200');
  const [gap, setGap] = useState(18);
  const [cornerRadius, setCornerRadius] = useState(14);
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const batchInputRef = useRef<HTMLInputElement>(null);
  const slotInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const activeLayout = LAYOUTS.find((l) => l.id === layoutId) || LAYOUTS[4];
  const activeSize = CANVAS_SIZES.find((s) => s.id === sizeId) || CANVAS_SIZES[0];

  const renderCollage = (targetCanvas: HTMLCanvasElement, scale = 1) => {
    const W = Math.round(activeSize.w * scale);
    const H = Math.round(activeSize.h * scale);
    targetCanvas.width = W;
    targetCanvas.height = H;
    const ctx = targetCanvas.getContext('2d')!;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, W, H);

    const rects = computeCellRects(layoutId, W, H, Math.round(gap * scale));
    const rad = Math.round(cornerRadius * scale);

    rects.forEach((cell, idx) => {
      const imgInfo = slots[idx];
      ctx.save();
      drawRoundedRectPath(ctx, cell.x, cell.y, cell.w, cell.h, rad);
      ctx.clip();

      if (imgInfo) {
        const iw = imgInfo.width;
        const ih = imgInfo.height;
        const coverScale = Math.max(cell.w / Math.max(1, iw), cell.h / Math.max(1, ih));
        const dw = iw * coverScale;
        const dh = ih * coverScale;
        const dx = cell.x + (cell.w - dw) / 2;
        const dy = cell.y + (cell.h - dh) / 2;
        ctx.drawImage(imgInfo.img, dx, dy, dw, dh);
      } else {
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(cell.x, cell.y, cell.w, cell.h);
        ctx.fillStyle = '#475569';
        ctx.font = `700 ${Math.max(14, Math.round(28 * scale))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Slot ${idx + 1}`, cell.x + cell.w / 2, cell.y + cell.h / 2);
      }
      ctx.restore();
    });
  };

  useEffect(() => {
    if (!canvasRef.current) return;
    renderCollage(canvasRef.current, 0.5);
  }, [slots, layoutId, sizeId, gap, cornerRadius, bgColor]);

  const handleSlotFile = async (index: number, file: File | undefined) => {
    if (!file) return;
    setError(null);
    setStatusMsg(null);
    try {
      const info = await loadImageFromFile(file);
      setSlots((prev) => {
        const next = [...prev];
        next[index] = info;
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load slot photo.');
    }
  };

  const handleBatchFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    setStatusMsg(null);
    try {
      const loadedList = await Promise.all(
        Array.from(files).slice(0, 4).map((f) => loadImageFromFile(f)),
      );
      setSlots((prev) => {
        const next = [...prev];
        loadedList.forEach((info, idx) => {
          next[idx] = info;
        });
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load selected photos.');
    }
  };

  const filledCount = slots.slice(0, activeLayout.slotCount).filter(Boolean).length;

  const handleDownload = async () => {
    if (filledCount === 0) {
      setError('Upload at least one photo into a collage slot first.');
      return;
    }
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderCollage(exportCanvas, 1);
      const ext = format === 'image/jpeg' ? 'jpg' : 'png';
      await downloadCanvasAsFile(
        exportCanvas,
        `collage-${layoutId}-${activeSize.w}x${activeSize.h}.${ext}`,
        format,
        0.94,
      );
      setStatusMsg(
        `Downloaded ${activeSize.w} × ${activeSize.h}px ${layoutId} collage (${filledCount}/${activeLayout.slotCount} photos)`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export collage.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#0A1633]/10">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            Upload 2, 3, or 4 Photos into Collage Slots
          </p>
          <p className="text-xs text-[#0A1633]/65">
            {filledCount} of {activeLayout.slotCount} active slots filled — click any slot below or upload multiple photos at once
          </p>
        </div>
        <div>
          <input
            ref={batchInputRef}
            data-testid="collage-batch-input"
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => handleBatchFiles(e.target.files)}
          />
          <button
            type="button"
            onClick={() => batchInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0A1633] hover:bg-[#142554] text-white text-xs font-bold cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#E5C158]" />
            <span>Upload Multiple Photos</span>
          </button>
        </div>
      </div>

      {/* Interactive Slot Upload Cards */}
      <div
        style={{ gridTemplateColumns: `repeat(${activeLayout.slotCount}, minmax(0, 1fr))` }}
        className="grid gap-3"
      >
        {Array.from({ length: activeLayout.slotCount }).map((_, idx) => {
          const item = slots[idx];
          return (
            <div
              key={idx}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleSlotFile(idx, e.dataTransfer.files?.[0]);
              }}
              className="rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-3 flex flex-col items-center justify-center gap-2 text-center min-h-[108px]"
            >
              <input
                ref={(el) => {
                  slotInputRefs.current[idx] = el;
                }}
                data-testid={`collage-slot-input-${idx + 1}`}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => handleSlotFile(idx, e.target.files?.[0])}
              />
              {item ? (
                <>
                  <span className="text-xs font-bold text-[#0A1633] truncate max-w-full">
                    {item.name}
                  </span>
                  <span className="text-[11px] font-mono text-[#0A1633]/65">
                    {item.width}×{item.height}px
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => slotInputRefs.current[idx]?.click()}
                      className="px-2.5 py-1 rounded-lg bg-white border border-[#0A1633]/15 text-[11px] font-bold text-[#0A1633] cursor-pointer"
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      aria-label={`Clear slot ${idx + 1}`}
                      onClick={() =>
                        setSlots((prev) => {
                          const next = [...prev];
                          next[idx] = null;
                          return next;
                        })
                      }
                      className="p-1 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => slotInputRefs.current[idx]?.click()}
                  className="flex flex-col items-center gap-1 text-xs font-bold text-[#0A1633] cursor-pointer"
                >
                  <ImagePlus className="w-5 h-5 text-[#7C3AED]" />
                  <span>Slot {idx + 1} Photo</span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 sm:p-4 flex items-center justify-center min-h-[340px]">
          <canvas
            ref={canvasRef}
            data-testid="collage-preview-canvas"
            className="max-w-full max-h-[500px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
          />
        </div>

        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
            <LayoutTemplate className="w-4 h-4 text-[#7C3AED]" />
            <span>Collage Layout & Style</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {LAYOUTS.map((l) => (
              <button
                key={l.id}
                type="button"
                data-collage-layout={l.id}
                onClick={() => setLayoutId(l.id)}
                className={`px-2.5 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                  layoutId === l.id
                    ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15 hover:border-[#7C3AED]/40'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[#0A1633] block">Canvas Resolution</span>
            <div className="grid grid-cols-1 gap-1.5">
              {CANVAS_SIZES.map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => setSizeId(sz.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-bold border cursor-pointer text-left ${
                    sizeId === sz.id
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  {sz.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-[#0A1633]">
              <label htmlFor="collage-gap-slider">Slot Gap</label>
              <span className="font-mono tabular-nums text-[#7C3AED]">{gap}px</span>
            </div>
            <input
              id="collage-gap-slider"
              type="range"
              min={0}
              max={48}
              value={gap}
              onChange={(e) => setGap(Number(e.target.value))}
              className="w-full accent-[#7C3AED]"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-[#0A1633]">
              <label htmlFor="collage-radius-slider">Rounded Corners</label>
              <span className="font-mono tabular-nums text-[#7C3AED]">{cornerRadius}px</span>
            </div>
            <input
              id="collage-radius-slider"
              type="range"
              min={0}
              max={36}
              value={cornerRadius}
              onChange={(e) => setCornerRadius(Number(e.target.value))}
              className="w-full accent-[#7C3AED]"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[#0A1633] block">Background Color</span>
            <div className="flex flex-wrap items-center gap-2">
              {BG_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setBgColor(hex)}
                  style={{ backgroundColor: hex }}
                  className={`w-7 h-7 rounded-lg border-2 cursor-pointer ${
                    bgColor.toLowerCase() === hex.toLowerCase()
                      ? 'border-[#7C3AED] ring-2 ring-[#7C3AED]/30'
                      : 'border-[#0A1633]/25'
                  }`}
                />
              ))}
              <input
                type="color"
                aria-label="Custom collage background color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="w-8 h-7 rounded border border-[#0A1633]/20 cursor-pointer bg-white"
              />
            </div>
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
            data-testid="collage-download-btn"
            onClick={handleDownload}
            disabled={isExporting || filledCount === 0}
            className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            {isExporting ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" />
            ) : (
              <Download className="w-4 h-4 text-[#E5C158]" />
            )}
            <span>Download Collage</span>
          </button>

          {statusMsg && (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
