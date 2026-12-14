import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Crop, Download, Loader2, RotateCcw } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

interface AspectPreset {
  id: string;
  label: string;
  ratio: number | null;
}

const ASPECT_PRESETS: AspectPreset[] = [
  { id: '1:1', label: '1:1 Square', ratio: 1 },
  { id: '4:3', label: '4:3 Classic', ratio: 4 / 3 },
  { id: '16:9', label: '16:9 Widescreen', ratio: 16 / 9 },
  { id: '9:16', label: '9:16 Story / Reels', ratio: 9 / 16 },
  { id: '3:2', label: '3:2 DSLR Print', ratio: 3 / 2 },
  { id: 'free', label: 'Freeform', ratio: null },
];

interface NormRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const ImageAspectRatioCropTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [presetId, setPresetId] = useState<string>('1:1');
  const [crop, setCrop] = useState<NormRect>({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 });
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const stageCanvasRef = useRef<HTMLCanvasElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{
    mode: 'move' | 'se' | null;
    startX: number;
    startY: number;
    orig: NormRect;
  }>({ mode: null, startX: 0, startY: 0, orig: crop });

  const fitRatioBox = (ratio: number | null, imgW: number, imgH: number): NormRect => {
    if (!ratio) return { x: 0.08, y: 0.08, w: 0.84, h: 0.84 };
    const imgRatio = imgW / Math.max(1, imgH);
    let w = 0.84;
    let h = (w * imgRatio) / ratio;
    if (h > 0.84) {
      h = 0.84;
      w = (h * ratio) / imgRatio;
    }
    return {
      x: (1 - w) / 2,
      y: (1 - h) / 2,
      w,
      h,
    };
  };

  useEffect(() => {
    if (!loaded) return;
    const preset = ASPECT_PRESETS.find((p) => p.id === presetId);
    setCrop(fitRatioBox(preset?.ratio ?? null, loaded.width, loaded.height));
  }, [loaded, presetId]);

  useEffect(() => {
    if (!loaded || !stageCanvasRef.current || !previewCanvasRef.current) return;
    const stage = stageCanvasRef.current;
    const nw = loaded.width;
    const nh = loaded.height;
    const scale = Math.min(1, 760 / Math.max(nw, nh));
    const sw = Math.max(1, Math.round(nw * scale));
    const sh = Math.max(1, Math.round(nh * scale));
    stage.width = sw;
    stage.height = sh;
    const sCtx = stage.getContext('2d')!;
    sCtx.drawImage(loaded.img, 0, 0, sw, sh);

    // Live cropped preview canvas
    const sx = Math.max(0, Math.round(crop.x * nw));
    const sy = Math.max(0, Math.round(crop.y * nh));
    const cw = Math.max(1, Math.min(nw - sx, Math.round(crop.w * nw)));
    const ch = Math.max(1, Math.min(nh - sy, Math.round(crop.h * nh)));

    const prev = previewCanvasRef.current;
    const pScale = Math.min(1, 320 / Math.max(cw, ch));
    prev.width = Math.max(1, Math.round(cw * pScale));
    prev.height = Math.max(1, Math.round(ch * pScale));
    const pCtx = prev.getContext('2d')!;
    pCtx.clearRect(0, 0, prev.width, prev.height);
    pCtx.drawImage(loaded.img, sx, sy, cw, ch, 0, 0, prev.width, prev.height);
  }, [loaded, crop]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d.mode || !stageCanvasRef.current || !loaded) return;
      const rect = stageCanvasRef.current.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dx = (e.clientX - d.startX) / rect.width;
      const dy = (e.clientY - d.startY) / rect.height;
      const activeRatio = ASPECT_PRESETS.find((p) => p.id === presetId)?.ratio ?? null;

      if (d.mode === 'move') {
        const nx = Math.max(0, Math.min(1 - d.orig.w, d.orig.x + dx));
        const ny = Math.max(0, Math.min(1 - d.orig.h, d.orig.y + dy));
        setCrop({ ...d.orig, x: nx, y: ny });
      } else if (d.mode === 'se') {
        let nw = Math.max(0.12, Math.min(1 - d.orig.x, d.orig.w + dx));
        let nh = Math.max(0.12, Math.min(1 - d.orig.y, d.orig.h + dy));
        if (activeRatio) {
          const imgRatio = loaded.width / Math.max(1, loaded.height);
          nh = (nw * imgRatio) / activeRatio;
          if (d.orig.y + nh > 1) {
            nh = 1 - d.orig.y;
            nw = (nh * activeRatio) / imgRatio;
          }
        }
        setCrop({ ...d.orig, w: nw, h: nh });
      }
    };

    const onUp = () => {
      dragRef.current.mode = null;
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [loaded, presetId]);

  const cropPx = loaded
    ? {
        x: Math.round(crop.x * loaded.width),
        y: Math.round(crop.y * loaded.height),
        w: Math.max(1, Math.round(crop.w * loaded.width)),
        h: Math.max(1, Math.round(crop.h * loaded.height)),
      }
    : { x: 0, y: 0, w: 0, h: 0 };

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = cropPx.w;
      exportCanvas.height = cropPx.h;
      const ctx = exportCanvas.getContext('2d')!;
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, cropPx.w, cropPx.h);
      }
      ctx.drawImage(
        loaded.img,
        cropPx.x,
        cropPx.y,
        cropPx.w,
        cropPx.h,
        0,
        0,
        cropPx.w,
        cropPx.h,
      );
      const ext = format === 'image/jpeg' ? 'jpg' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(
        exportCanvas,
        `${base}-${presetId.replace(':', 'x')}-${cropPx.w}x${cropPx.h}.${ext}`,
        format,
        0.94,
      );
      setStatusMsg(`Downloaded cropped ${cropPx.w} × ${cropPx.h}px (${presetId})`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export cropped image.');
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
        extraMeta={loaded ? `${presetId} · ${cropPx.w} × ${cropPx.h}px` : undefined}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 flex items-center justify-center min-h-[340px] overflow-hidden">
            <div className="relative inline-block select-none touch-none overflow-hidden rounded-lg">
              <canvas
                ref={stageCanvasRef}
                data-testid="aspect-crop-stage-canvas"
                className="block max-w-full max-h-[480px] object-contain"
              />
              <div
                onPointerDown={(e) => {
                  e.preventDefault();
                  dragRef.current = { mode: 'move', startX: e.clientX, startY: e.clientY, orig: crop };
                }}
                style={{
                  left: `${crop.x * 100}%`,
                  top: `${crop.y * 100}%`,
                  width: `${crop.w * 100}%`,
                  height: `${crop.h * 100}%`,
                  boxShadow: '0 0 0 9999px rgba(10, 22, 51, 0.55)',
                }}
                className="absolute border-2 border-[#E5C158] cursor-move"
              >
                <div
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    dragRef.current = { mode: 'se', startX: e.clientX, startY: e.clientY, orig: crop };
                  }}
                  className="absolute -bottom-2 -right-2 w-4 h-4 rounded-sm bg-[#E5C158] border-2 border-[#0A1633] cursor-nwse-resize"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Crop className="w-4 h-4 text-[#7C3AED]" />
                <span>Aspect Ratio Presets</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const preset = ASPECT_PRESETS.find((p) => p.id === presetId);
                  setCrop(fitRatioBox(preset?.ratio ?? null, loaded.width, loaded.height));
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Center</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {ASPECT_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  data-aspect-preset={p.id}
                  onClick={() => setPresetId(p.id)}
                  className={`px-2.5 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                    presetId === p.id
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15 hover:border-[#7C3AED]/40'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="rounded-xl bg-white border border-[#0A1633]/12 p-3 space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <span>Live Cropped Preview</span>
                <span className="font-mono tabular-nums text-[#7C3AED]">
                  {cropPx.w} × {cropPx.h}px
                </span>
              </div>
              <div className="flex justify-center bg-[#FAF8F3] rounded-lg p-2">
                <canvas
                  ref={previewCanvasRef}
                  data-testid="aspect-crop-preview-canvas"
                  className="max-h-36 max-w-full rounded border border-[#0A1633]/10 object-contain"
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
              data-testid="aspect-crop-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" />
              ) : (
                <Download className="w-4 h-4 text-[#E5C158]" />
              )}
              <span>Download Cropped {presetId}</span>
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
