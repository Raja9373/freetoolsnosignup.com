import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  Loader2,
  Lock,
  Maximize2,
  RotateCcw,
  Unlock,
  Upload,
} from 'lucide-react';

type ResizeFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export const ImageResizerTool: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [origDims, setOrigDims] = useState<{ w: number; h: number } | null>(null);
  const [width, setWidth] = useState<number>(1080);
  const [height, setHeight] = useState<number>(1080);
  const [lockRatio, setLockRatio] = useState<boolean>(true);
  const [format, setFormat] = useState<ResizeFormat>('image/png');

  const [resizedUrl, setResizedUrl] = useState<string | null>(null);
  const [resizedBlob, setResizedBlob] = useState<Blob | null>(null);
  const [actualDims, setActualDims] = useState<{ w: number; h: number } | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (resizedUrl) URL.revokeObjectURL(resizedUrl);
    };
  }, [resizedUrl]);

  const performResize = async (
    file: File,
    targetW: number,
    targetH: number,
    outFormat: ResizeFormat,
  ) => {
    const cleanW = Math.max(1, Math.min(8192, Math.round(targetW)));
    const cleanH = Math.max(1, Math.min(8192, Math.round(targetH)));
    setError(null);
    setIsWorking(true);
    const srcUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Could not load image file. Please select JPG, PNG, or WebP.'));
        el.src = srcUrl;
      });
      const ow = img.naturalWidth || 800;
      const oh = img.naturalHeight || 600;

      // Progressive multi-step resampling prevents aliasing on sharp downsizes & preserves detail on upsizes
      let curCanvas = document.createElement('canvas');
      curCanvas.width = ow;
      curCanvas.height = oh;
      const curCtx = curCanvas.getContext('2d')!;
      curCtx.drawImage(img, 0, 0, ow, oh);

      let curW = ow;
      let curH = oh;
      while (curW * 0.5 > cleanW && curH * 0.5 > cleanH) {
        const nextW = Math.max(cleanW, Math.round(curW * 0.5));
        const nextH = Math.max(cleanH, Math.round(curH * 0.5));
        const stepCanvas = document.createElement('canvas');
        stepCanvas.width = nextW;
        stepCanvas.height = nextH;
        const sCtx = stepCanvas.getContext('2d')!;
        sCtx.imageSmoothingEnabled = true;
        sCtx.imageSmoothingQuality = 'high';
        sCtx.drawImage(curCanvas, 0, 0, nextW, nextH);
        curCanvas = stepCanvas;
        curW = nextW;
        curH = nextH;
      }

      const finalCanvas = document.createElement('canvas');
      finalCanvas.width = cleanW;
      finalCanvas.height = cleanH;
      const fCtx = finalCanvas.getContext('2d')!;
      if (outFormat === 'image/jpeg') {
        fCtx.fillStyle = '#FFFFFF';
        fCtx.fillRect(0, 0, cleanW, cleanH);
      }
      fCtx.imageSmoothingEnabled = true;
      fCtx.imageSmoothingQuality = 'high';
      fCtx.drawImage(curCanvas, 0, 0, cleanW, cleanH);

      const blob = await new Promise<Blob>((resolve, reject) => {
        finalCanvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Canvas resize encoding failed.'))),
          outFormat,
          0.94,
        );
      });

      if (resizedUrl) URL.revokeObjectURL(resizedUrl);
      setResizedBlob(blob);
      setResizedUrl(URL.createObjectURL(blob));
      setActualDims({ w: finalCanvas.width, h: finalCanvas.height });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image resize failed.');
    } finally {
      URL.revokeObjectURL(srcUrl);
      setIsWorking(false);
    }
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    const srcUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Could not decode uploaded image.'));
        el.src = srcUrl;
      });
      const ow = img.naturalWidth || 800;
      const oh = img.naturalHeight || 600;
      URL.revokeObjectURL(srcUrl);
      setSourceFile(file);
      setOrigDims({ w: ow, h: oh });
      setWidth(ow);
      setHeight(oh);
      const inferredFmt: ResizeFormat =
        file.type === 'image/jpeg'
          ? 'image/jpeg'
          : file.type === 'image/webp'
            ? 'image/webp'
            : 'image/png';
      setFormat(inferredFmt);
      await performResize(file, ow, oh, inferredFmt);
    } catch (err) {
      URL.revokeObjectURL(srcUrl);
      setError(err instanceof Error ? err.message : 'Failed to open image.');
    }
  };

  const handleWidthChange = (nextW: number) => {
    const clean = Math.max(1, Math.min(8192, nextW || 1));
    setWidth(clean);
    if (lockRatio && origDims && origDims.w > 0) {
      setHeight(Math.max(1, Math.round((clean * origDims.h) / origDims.w)));
    }
  };

  const handleHeightChange = (nextH: number) => {
    const clean = Math.max(1, Math.min(8192, nextH || 1));
    setHeight(clean);
    if (lockRatio && origDims && origDims.h > 0) {
      setWidth(Math.max(1, Math.round((clean * origDims.w) / origDims.h)));
    }
  };

  const applyScalePreset = (ratio: number) => {
    if (!origDims || !sourceFile) return;
    const nw = Math.max(1, Math.round(origDims.w * ratio));
    const nh = Math.max(1, Math.round(origDims.h * ratio));
    setWidth(nw);
    setHeight(nh);
    performResize(sourceFile, nw, nh, format);
  };

  const handleDownload = () => {
    if (!resizedBlob || !actualDims) return;
    const base = (sourceFile?.name || 'image').replace(/\.[^.]+$/, '');
    const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
    const url = URL.createObjectURL(resizedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${base}-${actualDims.w}x${actualDims.h}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setSourceFile(null);
    setOrigDims(null);
    setResizedBlob(null);
    if (resizedUrl) URL.revokeObjectURL(resizedUrl);
    setResizedUrl(null);
    setActualDims(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={(e) => handleFile(e.target.files?.[0])}
        className="hidden"
      />

      {/* Upload Box */}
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
        className="rounded-xl border-2 border-dashed border-[#0A1633]/25 bg-[#FAF8F3]/75 hover:border-[#7C3AED] p-7 text-center cursor-pointer transition-colors"
      >
        <div className="w-11 h-11 mx-auto rounded-xl bg-[#0A1633]/10 text-[#0A1633] flex items-center justify-center">
          <Upload className="w-5 h-5" />
        </div>
        <p className="mt-3 font-display font-bold text-base text-[#0A1633]">
          {sourceFile && origDims
            ? `Loaded: ${sourceFile.name} (${origDims.w} × ${origDims.h} px)`
            : 'Upload Image to Resize Exact Pixel Dimensions'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Real HTML5 Canvas pixel resampling (not CSS zoom) with aspect ratio lock & HD presets
        </p>
      </div>

      {/* Controls */}
      <div className="bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <label className="block text-sm sm:col-span-4">
            <span className="font-semibold text-[#0A1633] text-xs uppercase tracking-wider">Width (px)</span>
            <input
              type="number"
              min={1}
              max={8192}
              value={width}
              onChange={(e) => handleWidthChange(Number(e.target.value))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-semibold tabular-nums"
            />
          </label>

          <div className="sm:col-span-1 flex justify-center pb-0.5">
            <button
              type="button"
              onClick={() => setLockRatio((prev) => !prev)}
              title={lockRatio ? 'Aspect Ratio Locked' : 'Aspect Ratio Unlocked'}
              className={`h-10 w-full sm:w-10 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${
                lockRatio
                  ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                  : 'bg-white text-[#0A1633]/65 border-[#0A1633]/20'
              }`}
            >
              {lockRatio ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
            </button>
          </div>

          <label className="block text-sm sm:col-span-4">
            <span className="font-semibold text-[#0A1633] text-xs uppercase tracking-wider">Height (px)</span>
            <input
              type="number"
              min={1}
              max={8192}
              value={height}
              onChange={(e) => handleHeightChange(Number(e.target.value))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-semibold tabular-nums"
            />
          </label>

          <label className="block text-sm sm:col-span-3">
            <span className="font-semibold text-[#0A1633] text-xs uppercase tracking-wider">Export Format</span>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as ResizeFormat)}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
            >
              <option value="image/png">PNG</option>
              <option value="image/jpeg">JPG</option>
              <option value="image/webp">WEBP</option>
            </select>
          </label>
        </div>

        {/* Scale & Social Presets */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-semibold text-[#0A1633]/70">Quick Presets:</span>
          {[
            { label: '50% Scale', ratio: 0.5 },
            { label: '75% Scale', ratio: 0.75 },
          ].map((p) => (
            <button
              key={p.label}
              type="button"
              disabled={!origDims}
              onClick={() => applyScalePreset(p.ratio)}
              className="px-2.5 py-1 rounded-lg bg-white border border-[#0A1633]/15 text-xs font-semibold text-[#0A1633] hover:border-[#0A1633] cursor-pointer disabled:opacity-40"
            >
              {p.label}
            </button>
          ))}
          {[
            { label: '1080×1080 (IG Square)', w: 1080, h: 1080 },
            { label: '1280×720 (HD)', w: 1280, h: 720 },
            { label: '1920×1080 (Full HD)', w: 1920, h: 1080 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={!sourceFile}
              onClick={() => {
                setLockRatio(false);
                setWidth(preset.w);
                setHeight(preset.h);
                if (sourceFile) performResize(sourceFile, preset.w, preset.h, format);
              }}
              className="px-2.5 py-1 rounded-lg bg-white border border-[#0A1633]/15 text-xs font-semibold text-[#0A1633] hover:border-[#7C3AED] cursor-pointer disabled:opacity-40"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!sourceFile || isWorking}
          onClick={() => sourceFile && performResize(sourceFile, width, height, format)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
        >
          {isWorking ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Maximize2 className="w-4 h-4 text-[#E5C158]" />}
          <span>{isWorking ? 'Resizing Pixels...' : `Resize to ${width} × ${height} px`}</span>
        </button>

        {resizedBlob && actualDims && (
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C9A227] hover:bg-[#B28E1D] text-[#0A1633] font-bold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download ({actualDims.w}×{actualDims.h})</span>
          </button>
        )}

        {(sourceFile || resizedBlob) && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl text-sm font-medium text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {resizedUrl && actualDims && resizedBlob && (
        <div className="pt-5 border-t border-[#0A1633]/10 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">Original Pixels</div>
              <div className="mt-1 font-display font-bold text-base text-[#0A1633] tabular-nums">
                {origDims?.w} × {origDims?.h}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="text-xs text-emerald-800 font-semibold">New Canvas Size</div>
              <div className="mt-1 font-display font-bold text-base text-emerald-700 tabular-nums">
                {actualDims.w} × {actualDims.h} px
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">Exported Size</div>
              <div className="mt-1 font-display font-bold text-base text-[#0A1633] tabular-nums">
                {(resizedBlob.size / 1024).toFixed(1)} KB
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4 flex justify-center">
            <img
              src={resizedUrl}
              alt="Resized image preview"
              className="max-h-96 rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
