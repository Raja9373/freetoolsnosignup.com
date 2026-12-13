import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Crop,
  Download,
  RotateCcw,
  Upload,
} from 'lucide-react';

type AspectPreset = 'free' | '1:1' | '16:9' | '4:3' | '3:2' | '9:16';

const ASPECT_RATIOS: Record<AspectPreset, number | null> = {
  free: null,
  '1:1': 1,
  '16:9': 16 / 9,
  '4:3': 4 / 3,
  '3:2': 3 / 2,
  '9:16': 9 / 16,
};

interface CropRect {
  x: number; // normalized 0..1
  y: number;
  w: number;
  h: number;
}

type DragAction =
  | { type: 'move'; startX: number; startY: number; orig: CropRect }
  | { type: 'nw' | 'ne' | 'sw' | 'se'; startX: number; startY: number; orig: CropRect };

export const ImageCropperTool: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [natDims, setNatDims] = useState<{ w: number; h: number } | null>(null);
  const [aspect, setAspect] = useState<AspectPreset>('free');
  const [crop, setCrop] = useState<CropRect>({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 });
  const [outFormat, setOutFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [dragState, setDragState] = useState<DragAction | null>(null);

  const [croppedUrl, setCroppedUrl] = useState<string | null>(null);
  const [croppedBlob, setCroppedBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      if (croppedUrl) URL.revokeObjectURL(croppedUrl);
    };
  }, [sourceUrl, croppedUrl]);

  const applyAspectBox = (preset: AspectPreset, imgDims: { w: number; h: number }) => {
    const ratio = ASPECT_RATIOS[preset];
    if (!ratio) {
      setCrop({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 });
      return;
    }
    // Convert desired pixel aspect ratio into normalized canvas box
    const imgRatio = imgDims.w / Math.max(1, imgDims.h);
    let normW = 0.8;
    let normH = (normW * imgRatio) / ratio;
    if (normH > 0.85) {
      normH = 0.85;
      normW = (normH * ratio) / imgRatio;
    }
    setCrop({
      x: (1 - normW) / 2,
      y: (1 - normH) / 2,
      w: normW,
      h: normH,
    });
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    const objUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Could not open image file.'));
        el.src = objUrl;
      });
      const dims = { w: img.naturalWidth || 800, h: img.naturalHeight || 600 };
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      if (croppedUrl) URL.revokeObjectURL(croppedUrl);
      setSourceFile(file);
      setSourceUrl(objUrl);
      setNatDims(dims);
      setCroppedBlob(null);
      setCroppedUrl(null);
      applyAspectBox(aspect, dims);
    } catch (err) {
      URL.revokeObjectURL(objUrl);
      setError(err instanceof Error ? err.message : 'Failed to load image.');
    }
  };

  useEffect(() => {
    if (!dragState || !stageRef.current) return;

    const onPointerMove = (ev: PointerEvent) => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect || rect.width < 10 || rect.height < 10) return;
      const dx = (ev.clientX - dragState.startX) / rect.width;
      const dy = (ev.clientY - dragState.startY) / rect.height;
      const minSize = 0.08;
      const orig = dragState.orig;

      if (dragState.type === 'move') {
        const nx = Math.max(0, Math.min(1 - orig.w, orig.x + dx));
        const ny = Math.max(0, Math.min(1 - orig.h, orig.y + dy));
        setCrop({ ...orig, x: nx, y: ny });
        return;
      }

      const ratio = ASPECT_RATIOS[aspect];
      const imgRatio = natDims ? natDims.w / Math.max(1, natDims.h) : 1;

      let nx = orig.x;
      let ny = orig.y;
      let nw = orig.w;
      let nh = orig.h;

      if (dragState.type === 'se') {
        nw = Math.max(minSize, Math.min(1 - orig.x, orig.w + dx));
        nh = ratio ? (nw * imgRatio) / ratio : Math.max(minSize, Math.min(1 - orig.y, orig.h + dy));
        if (orig.y + nh > 1) {
          nh = 1 - orig.y;
          if (ratio) nw = (nh * ratio) / imgRatio;
        }
      } else if (dragState.type === 'sw') {
        const right = orig.x + orig.w;
        nw = Math.max(minSize, Math.min(right, orig.w - dx));
        nx = right - nw;
        nh = ratio ? (nw * imgRatio) / ratio : Math.max(minSize, Math.min(1 - orig.y, orig.h + dy));
        if (orig.y + nh > 1) {
          nh = 1 - orig.y;
          if (ratio) {
            nw = (nh * ratio) / imgRatio;
            nx = right - nw;
          }
        }
      } else if (dragState.type === 'ne') {
        const bottom = orig.y + orig.h;
        nw = Math.max(minSize, Math.min(1 - orig.x, orig.w + dx));
        nh = ratio ? (nw * imgRatio) / ratio : Math.max(minSize, Math.min(bottom, orig.h - dy));
        ny = bottom - nh;
        if (ny < 0) {
          ny = 0;
          nh = bottom;
          if (ratio) nw = (nh * ratio) / imgRatio;
        }
      } else if (dragState.type === 'nw') {
        const right = orig.x + orig.w;
        const bottom = orig.y + orig.h;
        nw = Math.max(minSize, Math.min(right, orig.w - dx));
        nx = right - nw;
        nh = ratio ? (nw * imgRatio) / ratio : Math.max(minSize, Math.min(bottom, orig.h - dy));
        ny = bottom - nh;
        if (ny < 0) {
          ny = 0;
          nh = bottom;
          if (ratio) {
            nw = (nh * ratio) / imgRatio;
            nx = right - nw;
          }
        }
      }

      setCrop({
        x: Math.max(0, Math.min(1 - minSize, nx)),
        y: Math.max(0, Math.min(1 - minSize, ny)),
        w: Math.max(minSize, Math.min(1, nw)),
        h: Math.max(minSize, Math.min(1, nh)),
      });
    };

    const onPointerUp = () => setDragState(null);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [dragState, aspect, natDims]);

  const executeCrop = async () => {
    if (!sourceUrl || !natDims) return;
    setError(null);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Could not read source image for cropping.'));
        el.src = sourceUrl;
      });
      const sx = Math.max(0, Math.round(crop.x * natDims.w));
      const sy = Math.max(0, Math.round(crop.y * natDims.h));
      const sw = Math.max(1, Math.min(natDims.w - sx, Math.round(crop.w * natDims.w)));
      const sh = Math.max(1, Math.min(natDims.h - sy, Math.round(crop.h * natDims.h)));

      const canvas = document.createElement('canvas');
      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext('2d')!;
      if (outFormat === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, sw, sh);
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Crop export failed.'))),
          outFormat,
          0.95,
        );
      });
      if (croppedUrl) URL.revokeObjectURL(croppedUrl);
      setCroppedBlob(blob);
      setCroppedUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cropping failed.');
    }
  };

  const handleDownload = () => {
    if (!croppedBlob) return;
    const base = (sourceFile?.name || 'cropped').replace(/\.[^.]+$/, '');
    const ext = outFormat === 'image/jpeg' ? 'jpg' : 'png';
    const url = URL.createObjectURL(croppedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${base}-cropped.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    if (natDims) applyAspectBox(aspect, natDims);
    setCroppedBlob(null);
    if (croppedUrl) URL.revokeObjectURL(croppedUrl);
    setCroppedUrl(null);
  };

  const cropPx = natDims
    ? {
        x: Math.round(crop.x * natDims.w),
        y: Math.round(crop.y * natDims.h),
        w: Math.max(1, Math.round(crop.w * natDims.w)),
        h: Math.max(1, Math.round(crop.h * natDims.h)),
      }
    : null;

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={(e) => handleFile(e.target.files?.[0])}
        className="hidden"
      />

      {!sourceUrl ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className="rounded-xl border-2 border-dashed border-[#0A1633]/25 bg-[#FAF8F3]/75 hover:border-[#C9A227] p-8 text-center cursor-pointer transition-colors"
        >
          <div className="w-11 h-11 mx-auto rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
            <Upload className="w-5 h-5" />
          </div>
          <p className="mt-3 font-display font-bold text-base text-[#0A1633]">
            Upload Photo to Crop Interactively
          </p>
          <p className="mt-1 text-xs text-[#0A1633]/65">
            Drag & resize the crop box directly on your photo with Free, 1:1, 16:9, 4:3, 3:2, and 9:16 ratios
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Aspect Ratio Presets */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF8F3] p-3.5 rounded-xl border border-[#0A1633]/10">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0A1633]/70 mr-1">
                Aspect Ratio:
              </span>
              {(['free', '1:1', '16:9', '4:3', '3:2', '9:16'] as const).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => {
                    setAspect(ratio);
                    if (natDims) applyAspectBox(ratio, natDims);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer uppercase ${
                    aspect === ratio
                      ? 'bg-[#0A1633] text-white border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <select
                value={outFormat}
                onChange={(e) => setOutFormat(e.target.value as 'image/png' | 'image/jpeg')}
                className="h-9 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-xs font-semibold"
              >
                <option value="image/png">PNG (Lossless)</option>
                <option value="image/jpeg">JPG (Compressed)</option>
              </select>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg border border-[#0A1633]/20 bg-white text-xs font-semibold text-[#0A1633] cursor-pointer"
              >
                Change Photo
              </button>
            </div>
          </div>

          {/* Interactive Crop Stage */}
          <div className="flex justify-center bg-[#0A1633]/5 rounded-xl p-4 border border-[#0A1633]/12 overflow-hidden">
            <div
              ref={stageRef}
              className="relative inline-block select-none touch-none max-w-full"
            >
              <img
                src={sourceUrl}
                alt="Crop workspace"
                draggable={false}
                className="block max-h-[440px] w-auto object-contain select-none pointer-events-none"
              />

              {/* Interactive Draggable Crop Frame */}
              <div
                onPointerDown={(e) => {
                  e.preventDefault();
                  setDragState({
                    type: 'move',
                    startX: e.clientX,
                    startY: e.clientY,
                    orig: crop,
                  });
                }}
                style={{
                  left: `${crop.x * 100}%`,
                  top: `${crop.y * 100}%`,
                  width: `${crop.w * 100}%`,
                  height: `${crop.h * 100}%`,
                  boxShadow: '0 0 0 9999px rgba(10, 22, 51, 0.55)',
                }}
                className="absolute border-2 border-[#C9A227] cursor-move"
              >
                {/* Rule of Thirds Grid Lines */}
                <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none">
                  <div className="border-r border-b border-white/30" />
                  <div className="border-r border-b border-white/30" />
                  <div className="border-b border-white/30" />
                  <div className="border-r border-b border-white/30" />
                  <div className="border-r border-b border-white/30" />
                  <div className="border-b border-white/30" />
                  <div className="border-r border-white/30" />
                  <div className="border-r border-white/30" />
                  <div />
                </div>

                {/* Corner Resize Handles */}
                {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => {
                  const posClass =
                    corner === 'nw'
                      ? '-top-2 -left-2 cursor-nwse-resize'
                      : corner === 'ne'
                        ? '-top-2 -right-2 cursor-nesw-resize'
                        : corner === 'sw'
                          ? '-bottom-2 -left-2 cursor-nesw-resize'
                          : '-bottom-2 -right-2 cursor-nwse-resize';
                  return (
                    <div
                      key={corner}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        setDragState({
                          type: corner,
                          startX: e.clientX,
                          startY: e.clientY,
                          orig: crop,
                        });
                      }}
                      className={`absolute w-4 h-4 rounded-sm bg-[#C9A227] border-2 border-[#0A1633] shadow ${posClass}`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Crop Readout + Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {cropPx && (
              <div className="text-xs font-semibold text-[#0A1633] tabular-nums bg-[#FAF8F3] px-3 py-2 rounded-lg border border-[#0A1633]/10">
                Selection: {cropPx.w} × {cropPx.h} px (at {cropPx.x}, {cropPx.y})
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={executeCrop}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-sm font-semibold cursor-pointer"
              >
                <Crop className="w-4 h-4 text-[#E5C158]" />
                <span>Apply Pixel Crop</span>
              </button>
              {croppedBlob && (
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#B28E1D] text-[#0A1633] text-sm font-bold cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Cropped</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Box</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {croppedUrl && croppedBlob && (
        <div className="pt-5 border-t border-[#0A1633]/10 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#059669]">
            Cropped Pixel Output Ready ({(croppedBlob.size / 1024).toFixed(1)} KB)
          </div>
          <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4 flex justify-center">
            <img src={croppedUrl} alt="Cropped output" className="max-h-80 rounded-lg object-contain" />
          </div>
        </div>
      )}
    </div>
  );
};
