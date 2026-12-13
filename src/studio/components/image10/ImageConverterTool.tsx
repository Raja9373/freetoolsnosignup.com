import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  RefreshCw,
  RotateCcw,
  Upload,
} from 'lucide-react';

type ConvertTarget = 'jpg' | 'png' | 'webp';

const FORMAT_META: Record<
  ConvertTarget,
  { label: string; mime: string; ext: string; note: string }
> = {
  jpg: { label: 'JPG', mime: 'image/jpeg', ext: 'jpg', note: 'Best for photos' },
  png: { label: 'PNG', mime: 'image/png', ext: 'png', note: 'Lossless + Alpha' },
  webp: { label: 'WEBP', mime: 'image/webp', ext: 'webp', note: 'Modern web size' },
};

function formatKb(bytes: number): string {
  const kb = bytes / 1024;
  return kb < 1024 ? `${kb.toFixed(1)} KB` : `${(kb / 1024).toFixed(2)} MB`;
}

export const ImageConverterTool: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [target, setTarget] = useState<ConvertTarget>('png');
  const [quality, setQuality] = useState<number>(92);
  const [matteColor, setMatteColor] = useState<string>('#FFFFFF');

  const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
  const [convertedBlob, setConvertedBlob] = useState<Blob | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (convertedUrl) URL.revokeObjectURL(convertedUrl);
    };
  }, [convertedUrl]);

  const convertFile = async (
    file: File,
    fmt: ConvertTarget,
    qual: number,
    bgHex: string,
  ) => {
    setError(null);
    setIsWorking(true);
    const srcUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Could not load this image. Supported inputs: JPG, PNG, WebP, BMP, SVG.'));
        el.src = srcUrl;
      });
      const w = img.naturalWidth || img.width || 800;
      const h = img.naturalHeight || img.height || 600;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d')!;

      if (fmt === 'jpg') {
        ctx.fillStyle = bgHex || '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(img, 0, 0, w, h);

      const spec = FORMAT_META[fmt];
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error(`Conversion to ${spec.label} failed in browser.`))),
          spec.mime,
          Math.max(0.1, Math.min(1, qual / 100)),
        );
      });

      if (convertedUrl) URL.revokeObjectURL(convertedUrl);
      setConvertedBlob(blob);
      setConvertedUrl(URL.createObjectURL(blob));
      setDims({ w, h });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed.');
    } finally {
      URL.revokeObjectURL(srcUrl);
      setIsWorking(false);
    }
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setSourceFile(file);
    // Default smart target opposite to current format
    const lower = file.name.toLowerCase();
    let nextTarget: ConvertTarget = target;
    if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) nextTarget = 'png';
    else if (lower.endsWith('.png')) nextTarget = 'jpg';
    else if (lower.endsWith('.webp')) nextTarget = 'png';
    setTarget(nextTarget);
    convertFile(file, nextTarget, quality, matteColor);
  };

  const handleDownload = () => {
    if (!convertedBlob) return;
    const base = (sourceFile?.name || 'converted').replace(/\.[^.]+$/, '');
    const ext = FORMAT_META[target].ext;
    const url = URL.createObjectURL(convertedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${base}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setSourceFile(null);
    setConvertedBlob(null);
    if (convertedUrl) URL.revokeObjectURL(convertedUrl);
    setConvertedUrl(null);
    setDims(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/bmp,image/svg+xml,.jpg,.jpeg,.png,.webp,.bmp,.svg"
        onChange={(e) => handleFile(e.target.files?.[0])}
        className="hidden"
      />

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
        className="rounded-xl border-2 border-dashed border-[#4F46E5]/35 bg-[#FAF8F3]/75 hover:border-[#4F46E5] p-7 text-center cursor-pointer transition-colors"
      >
        <div className="w-11 h-11 mx-auto rounded-xl bg-[#4F46E5]/10 text-[#4F46E5] flex items-center justify-center">
          <Upload className="w-5 h-5" />
        </div>
        <p className="mt-3 font-display font-bold text-base text-[#0A1633]">
          {sourceFile ? `Loaded: ${sourceFile.name}` : 'Drop JPG, PNG, WebP, SVG, or BMP Image to Convert'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Instant lossless PNG, high-quality JPG, and lightweight WebP conversion in browser
        </p>
      </div>

      {/* Format & Quality Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-[#0A1633]/70 mb-2">
            Convert To Format
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(['jpg', 'png', 'webp'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => {
                  setTarget(fmt);
                  if (sourceFile) convertFile(sourceFile, fmt, quality, matteColor);
                }}
                className={`py-2 px-2 rounded-lg text-xs font-bold border cursor-pointer ${
                  target === fmt
                    ? 'bg-[#0A1633] text-white border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                {FORMAT_META[fmt].label}
              </button>
            ))}
          </div>
        </div>

        <label className="block text-sm">
          <span className="block text-xs font-bold uppercase tracking-wider text-[#0A1633]/70 mb-2">
            Quality ({quality}%)
          </span>
          <input
            type="range"
            min={25}
            max={100}
            value={quality}
            disabled={target === 'png'}
            onChange={(e) => setQuality(Number(e.target.value))}
            onMouseUp={() => sourceFile && convertFile(sourceFile, target, quality, matteColor)}
            onTouchEnd={() => sourceFile && convertFile(sourceFile, target, quality, matteColor)}
            className="w-full accent-[#4F46E5] disabled:opacity-40"
          />
          <span className="text-[11px] text-[#0A1633]/55">
            {target === 'png' ? 'PNG exports lossless quality' : 'Controls JPG/WebP fidelity'}
          </span>
        </label>

        <label className="block text-sm">
          <span className="block text-xs font-bold uppercase tracking-wider text-[#0A1633]/70 mb-2">
            Background Matte (for JPG)
          </span>
          <div className="flex items-center gap-2.5">
            <input
              type="color"
              value={matteColor}
              disabled={target !== 'jpg'}
              onChange={(e) => {
                const next = e.target.value;
                setMatteColor(next);
                if (sourceFile) convertFile(sourceFile, target, quality, next);
              }}
              className="h-9 w-12 rounded border border-[#0A1633]/20 cursor-pointer disabled:opacity-40"
            />
            <span className="text-xs font-mono text-[#0A1633]/70">{matteColor.toUpperCase()}</span>
          </div>
        </label>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!sourceFile || isWorking}
          onClick={() => sourceFile && convertFile(sourceFile, target, quality, matteColor)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
        >
          {isWorking ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <RefreshCw className="w-4 h-4 text-[#E5C158]" />}
          <span>{isWorking ? 'Converting...' : `Convert to ${FORMAT_META[target].label}`}</span>
        </button>

        {convertedBlob && (
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C9A227] hover:bg-[#B28E1D] text-[#0A1633] font-bold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download {FORMAT_META[target].label}</span>
          </button>
        )}

        {(sourceFile || convertedBlob) && (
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

      {sourceFile && convertedBlob && convertedUrl && dims && (
        <div className="pt-5 border-t border-[#0A1633]/10 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">Original Size</div>
              <div className="mt-1 font-display font-bold text-base text-[#0A1633] tabular-nums">
                {formatKb(sourceFile.size)}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="text-xs text-emerald-800 font-semibold">Converted Size</div>
              <div className="mt-1 font-display font-bold text-base text-emerald-700 tabular-nums flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                {formatKb(convertedBlob.size)}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">Target Format</div>
              <div className="mt-1 font-display font-bold text-base text-[#0A1633]">
                {FORMAT_META[target].label}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">Dimensions</div>
              <div className="mt-1 font-display font-bold text-base text-[#0A1633] tabular-nums">
                {dims.w}×{dims.h}
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4 flex justify-center">
            <img
              src={convertedUrl}
              alt="Converted format preview"
              className="max-h-96 rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
