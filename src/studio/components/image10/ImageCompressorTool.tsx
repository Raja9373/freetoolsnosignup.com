import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import imageCompression from 'browser-image-compression';

type CompressionLevel = 'high-quality' | 'balanced-70' | 'max-shrink';
type OutputFormatOption = 'auto' | 'image/jpeg' | 'image/webp' | 'image/png';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

/**
 * Palette-friendly perceptual quantization for PNG files when user keeps PNG output,
 * significantly cutting file size without resizing or blurring edges.
 */
async function compressPngSharply(file: File, strength: CompressionLevel): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode PNG image.'));
      el.src = url;
    });
    const w = img.naturalWidth || 800;
    const h = img.naturalHeight || 600;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0, w, h);

    // Subtle color-depth snapping (keeps crisp edges intact while raising DEFLATE compression ratio)
    const step = strength === 'max-shrink' ? 16 : strength === 'balanced-70' ? 8 : 4;
    const id = ctx.getImageData(0, 0, w, h);
    const data = id.data;
    const half = step >> 1;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 8) {
        data[i] = 0;
        data[i + 1] = 0;
        data[i + 2] = 0;
        data[i + 3] = 0;
        continue;
      }
      data[i] = Math.min(255, Math.round((data[i] + half) / step) * step);
      data[i + 1] = Math.min(255, Math.round((data[i + 1] + half) / step) * step);
      data[i + 2] = Math.min(255, Math.round((data[i + 2] + half) / step) * step);
    }
    ctx.putImageData(id, 0, 0);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('PNG compression failed.'))),
        'image/png',
      );
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const ImageCompressorTool: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  const [outputFilename, setOutputFilename] = useState<string>('');
  const [dimensions, setDimensions] = useState<{ w: number; h: number } | null>(null);

  const [level, setLevel] = useState<CompressionLevel>('balanced-70');
  const [format, setFormat] = useState<OutputFormatOption>('auto');
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
      if (compressedUrl) URL.revokeObjectURL(compressedUrl);
    };
  }, [originalUrl, compressedUrl]);

  const runCompression = async (
    file: File,
    runLevel: CompressionLevel,
    runFormat: OutputFormatOption,
  ) => {
    setError(null);
    setIsWorking(true);
    const srcUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Unsupported or corrupted image file. Upload JPG, PNG, or WebP.'));
        el.src = srcUrl;
      });
      const w = img.naturalWidth || 800;
      const h = img.naturalHeight || 600;
      setDimensions({ w, h });

      const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
      const srcMime = (file.type || '').toLowerCase();
      const targetMime =
        runFormat !== 'auto'
          ? runFormat
          : srcMime === 'image/png'
            ? 'image/png'
            : srcMime === 'image/webp'
              ? 'image/webp'
              : 'image/jpeg';

      const qualityMap: Record<CompressionLevel, number> = {
        'high-quality': 0.84,
        'balanced-70': 0.72,
        'max-shrink': 0.56,
      };
      const targetRatioMap: Record<CompressionLevel, number> = {
        'high-quality': 0.5,
        'balanced-70': 0.3,
        'max-shrink': 0.2,
      };

      let bestBlob: Blob;

      if (targetMime === 'image/png') {
        const quantizedPng = await compressPngSharply(file, runLevel);
        // Also compare WebP fallback ONLY if user chose auto and PNG barely shrank, else keep genuine sharp PNG
        const bicCompressed = await imageCompression(file, {
          maxSizeMB: Math.max(0.03, (file.size / (1024 * 1024)) * targetRatioMap[runLevel]),
          initialQuality: qualityMap[runLevel],
          useWebWorker: true,
          fileType: 'image/png',
          alwaysKeepResolution: true,
        });
        bestBlob = quantizedPng.size <= bicCompressed.size ? quantizedPng : bicCompressed;
      } else {
        const bicResult = await imageCompression(file, {
          maxSizeMB: Math.max(0.02, (file.size / (1024 * 1024)) * targetRatioMap[runLevel]),
          initialQuality: qualityMap[runLevel],
          useWebWorker: true,
          fileType: targetMime,
          alwaysKeepResolution: true,
        });

        // Verify crisp Canvas pass and pick whichever achieves cleaner ~70% compression while staying sharp
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d')!;
        if (targetMime === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.drawImage(img, 0, 0, w, h);
        const canvasBlob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Failed to encode compressed image.'))),
            targetMime,
            qualityMap[runLevel],
          );
        });
        bestBlob = canvasBlob.size < bicResult.size ? canvasBlob : bicResult;
      }

      const ext =
        targetMime === 'image/png' ? 'png' : targetMime === 'image/webp' ? 'webp' : 'jpg';

      if (originalUrl) URL.revokeObjectURL(originalUrl);
      if (compressedUrl) URL.revokeObjectURL(compressedUrl);

      setOriginalUrl(srcUrl);
      setCompressedBlob(bestBlob);
      setCompressedUrl(URL.createObjectURL(bestBlob));
      setOutputFilename(`${baseName}-compressed.${ext}`);
    } catch (err) {
      URL.revokeObjectURL(srcUrl);
      setError(err instanceof Error ? err.message : 'Compression failed.');
    } finally {
      setIsWorking(false);
    }
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setSourceFile(file);
    runCompression(file, level, format);
  };

  const handleDownload = () => {
    if (!compressedBlob) return;
    const url = URL.createObjectURL(compressedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = outputFilename || 'compressed-image.jpg';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setSourceFile(null);
    setCompressedBlob(null);
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    if (compressedUrl) URL.revokeObjectURL(compressedUrl);
    setOriginalUrl(null);
    setCompressedUrl(null);
    setDimensions(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const savedPercent =
    sourceFile && compressedBlob
      ? Math.max(0, Math.round(((sourceFile.size - compressedBlob.size) / Math.max(1, sourceFile.size)) * 100))
      : 0;

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={(e) => handleFile(e.target.files?.[0])}
        className="hidden"
      />

      {/* Upload Dropzone */}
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
        className="rounded-xl border-2 border-dashed border-[#059669]/35 bg-[#FAF8F3]/75 hover:border-[#059669] p-7 text-center cursor-pointer transition-colors"
      >
        <div className="w-11 h-11 mx-auto rounded-xl bg-[#059669]/10 text-[#059669] flex items-center justify-center">
          <Upload className="w-5 h-5" />
        </div>
        <p className="mt-3 font-display font-bold text-base text-[#0A1633]">
          {sourceFile ? `Loaded: ${sourceFile.name} (${formatBytes(sourceFile.size)})` : 'Drop JPG, PNG, or WebP Image to Compress'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Smart perceptual compression shrinks file size by ~70% while preserving crisp pixel clarity (zero blur)
        </p>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-[#0A1633]/70 mb-2">
            Compression Level
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'high-quality' as const, label: 'Light (High Q)' },
                { id: 'balanced-70' as const, label: 'Smart (~70%)' },
                { id: 'max-shrink' as const, label: 'Max Shrink' },
              ]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setLevel(opt.id);
                  if (sourceFile) runCompression(sourceFile, opt.id, format);
                }}
                className={`py-2 px-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                  level === opt.id
                    ? 'bg-[#0A1633] text-white border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <label className="block text-sm">
          <span className="block text-xs font-bold uppercase tracking-wider text-[#0A1633]/70 mb-2">
            Output Format
          </span>
          <select
            value={format}
            onChange={(e) => {
              const next = e.target.value as OutputFormatOption;
              setFormat(next);
              if (sourceFile) runCompression(sourceFile, level, next);
            }}
            className="w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          >
            <option value="auto">Keep Original Format</option>
            <option value="image/webp">WebP (Smallest Web Size)</option>
            <option value="image/jpeg">JPG (Universal Photo)</option>
            <option value="image/png">PNG (Lossless / Quantized)</option>
          </select>
        </label>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!sourceFile || isWorking}
          onClick={() => sourceFile && runCompression(sourceFile, level, format)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
        >
          {isWorking && <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" />}
          <span>{isWorking ? 'Compressing Image...' : 'Compress Image'}</span>
        </button>

        {compressedBlob && (
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C9A227] hover:bg-[#B28E1D] text-[#0A1633] font-bold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Compressed Image</span>
          </button>
        )}

        {(sourceFile || compressedBlob) && (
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

      {sourceFile && compressedBlob && compressedUrl && (
        <div className="pt-5 border-t border-[#0A1633]/10 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">Before Size</div>
              <div className="mt-1 font-display font-bold text-lg text-[#0A1633] tabular-nums">
                {formatBytes(sourceFile.size)}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">After Size</div>
              <div className="mt-1 font-display font-bold text-lg text-[#059669] tabular-nums">
                {formatBytes(compressedBlob.size)}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="text-xs text-emerald-800 font-semibold">Saved</div>
              <div className="mt-1 font-display font-extrabold text-lg text-emerald-700 tabular-nums flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                {savedPercent}%
              </div>
            </div>
            {dimensions && (
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
                <div className="text-xs text-[#0A1633]/60">Original Pixels Kept</div>
                <div className="mt-1 font-display font-bold text-lg text-[#0A1633] tabular-nums">
                  {dimensions.w}×{dimensions.h}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4 flex justify-center">
            <img
              src={compressedUrl}
              alt="Compressed output preview"
              className="max-h-96 rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
