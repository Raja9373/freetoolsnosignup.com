import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  Eye,
  RotateCcw,
  Sliders,
  Upload,
} from 'lucide-react';

interface FilterValues {
  brightness: number;
  contrast: number;
  saturation: number;
  blur: number;
  grayscale: number;
}

const DEFAULT_FILTERS: FilterValues = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0,
  grayscale: 0,
};

export const PhotoEditorTool: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [filters, setFilters] = useState<FilterValues>(DEFAULT_FILTERS);
  const [compareOriginal, setCompareOriginal] = useState(false);
  const [exportFormat, setExportFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [error, setError] = useState<string | null>(null);

  const buildFilterString = (f: FilterValues) =>
    `brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturation}%) blur(${f.blur}px) grayscale(${f.grayscale}%)`;

  const renderPreviewCanvas = () => {
    const canvas = previewCanvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const maxPreview = 900;
    const nw = img.naturalWidth || 800;
    const nh = img.naturalHeight || 600;
    const scale = Math.min(1, maxPreview / Math.max(nw, nh));
    const pw = Math.max(1, Math.round(nw * scale));
    const ph = Math.max(1, Math.round(nh * scale));
    canvas.width = pw;
    canvas.height = ph;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, pw, ph);
    ctx.filter = compareOriginal ? 'none' : buildFilterString(filters);
    ctx.drawImage(img, 0, 0, pw, ph);
    ctx.filter = 'none';
  };

  useEffect(() => {
    renderPreviewCanvas();
  }, [filters, compareOriginal, dims]);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setError(null);
    const objUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      setSourceFile(file);
      setDims({ w: img.naturalWidth || 800, h: img.naturalHeight || 600 });
      URL.revokeObjectURL(objUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objUrl);
      setError('Could not load image file. Please select JPG, PNG, or WebP.');
    };
    img.src = objUrl;
  };

  const handleDownload = async () => {
    const img = imgRef.current;
    if (!img) return;
    const nw = img.naturalWidth || 800;
    const nh = img.naturalHeight || 600;
    const fullCanvas = document.createElement('canvas');
    fullCanvas.width = nw;
    fullCanvas.height = nh;
    const ctx = fullCanvas.getContext('2d')!;
    if (exportFormat === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, nw, nh);
    }
    ctx.filter = buildFilterString(filters);
    ctx.drawImage(img, 0, 0, nw, nh);

    const blob = await new Promise<Blob | null>((resolve) =>
      fullCanvas.toBlob((b) => resolve(b), exportFormat, 0.94),
    );
    if (!blob) {
      setError('Failed to export edited photo.');
      return;
    }
    const base = (sourceFile?.name || 'edited-photo').replace(/\.[^.]+$/, '');
    const ext = exportFormat === 'image/jpeg' ? 'jpg' : 'png';
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${base}-edited.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const applyPreset = (preset: FilterValues) => setFilters(preset);

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={(e) => handleFile(e.target.files?.[0])}
        className="hidden"
      />

      {!dims ? (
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
          className="rounded-xl border-2 border-dashed border-[#7C3AED]/35 bg-[#FAF8F3]/75 hover:border-[#7C3AED] p-8 text-center cursor-pointer transition-colors"
        >
          <div className="w-11 h-11 mx-auto rounded-xl bg-[#7C3AED]/10 text-[#7C3AED] flex items-center justify-center">
            <Upload className="w-5 h-5" />
          </div>
          <p className="mt-3 font-display font-bold text-base text-[#0A1633]">
            Upload Photo to Edit Live on Canvas
          </p>
          <p className="mt-1 text-xs text-[#0A1633]/65">
            Real-time Brightness, Contrast, Saturation, Blur & Grayscale filters — full-resolution export
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Live Canvas Preview */}
          <div className="lg:col-span-7 space-y-3">
            <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-3 flex items-center justify-center min-h-[280px]">
              <canvas
                ref={previewCanvasRef}
                className="max-w-full max-h-[420px] rounded-lg object-contain shadow-xs"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#0A1633]/70 font-semibold tabular-nums">
                Full Output: {dims.w} × {dims.h} px
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onMouseDown={() => setCompareOriginal(true)}
                  onMouseUp={() => setCompareOriginal(false)}
                  onMouseLeave={() => setCompareOriginal(false)}
                  onTouchStart={() => setCompareOriginal(true)}
                  onTouchEnd={() => setCompareOriginal(false)}
                  onClick={() => setCompareOriginal((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                    compareOriginal
                      ? 'bg-[#C9A227] text-[#0A1633] border-[#C9A227]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/20'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{compareOriginal ? 'Showing Original' : 'Compare Original'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg border border-[#0A1633]/20 bg-white font-semibold text-[#0A1633] cursor-pointer"
                >
                  Change Photo
                </button>
              </div>
            </div>
          </div>

          {/* Real Filter Sliders */}
          <div className="lg:col-span-5 bg-[#FAF8F3] border border-[#0A1633]/12 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Sliders className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>Canvas Adjustments</span>
              </div>
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {(
              [
                { key: 'brightness' as const, label: 'Brightness', min: 0, max: 200, unit: '%' },
                { key: 'contrast' as const, label: 'Contrast', min: 0, max: 200, unit: '%' },
                { key: 'saturation' as const, label: 'Saturation', min: 0, max: 200, unit: '%' },
                { key: 'blur' as const, label: 'Blur', min: 0, max: 20, unit: 'px' },
                { key: 'grayscale' as const, label: 'Grayscale', min: 0, max: 100, unit: '%' },
              ]
            ).map((item) => (
              <label key={item.key} className="block text-xs">
                <div className="flex items-center justify-between font-semibold text-[#0A1633] mb-1">
                  <span>{item.label}</span>
                  <span className="tabular-nums font-mono text-[#7C3AED]">
                    {filters[item.key]}
                    {item.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={item.min}
                  max={item.max}
                  value={filters[item.key]}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, [item.key]: Number(e.target.value) }))
                  }
                  className="w-full accent-[#7C3AED]"
                />
              </label>
            ))}

            {/* Quick Presets */}
            <div className="pt-2 border-t border-[#0A1633]/10">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/65 mb-2">
                Quick Look Presets
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    applyPreset({ brightness: 106, contrast: 116, saturation: 124, blur: 0, grayscale: 0 })
                  }
                  className="py-1.5 px-2.5 rounded-lg bg-white border border-[#0A1633]/15 text-xs font-semibold text-[#0A1633] hover:border-[#7C3AED] cursor-pointer"
                >
                  Vivid Enhance
                </button>
                <button
                  type="button"
                  onClick={() =>
                    applyPreset({ brightness: 104, contrast: 125, saturation: 100, blur: 0, grayscale: 100 })
                  }
                  className="py-1.5 px-2.5 rounded-lg bg-white border border-[#0A1633]/15 text-xs font-semibold text-[#0A1633] hover:border-[#7C3AED] cursor-pointer"
                >
                  B&W Classic
                </button>
                <button
                  type="button"
                  onClick={() =>
                    applyPreset({ brightness: 110, contrast: 96, saturation: 108, blur: 1, grayscale: 0 })
                  }
                  className="py-1.5 px-2.5 rounded-lg bg-white border border-[#0A1633]/15 text-xs font-semibold text-[#0A1633] hover:border-[#7C3AED] cursor-pointer"
                >
                  Soft Glow
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(DEFAULT_FILTERS)}
                  className="py-1.5 px-2.5 rounded-lg bg-white border border-[#0A1633]/15 text-xs font-semibold text-[#0A1633] hover:border-[#7C3AED] cursor-pointer"
                >
                  Original Look
                </button>
              </div>
            </div>

            {/* Export Row */}
            <div className="pt-3 border-t border-[#0A1633]/10 flex items-center gap-2">
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value as 'image/png' | 'image/jpeg')}
                className="h-11 px-2.5 rounded-xl border border-[#0A1633]/20 bg-white text-xs font-semibold"
              >
                <option value="image/png">PNG</option>
                <option value="image/jpeg">JPG</option>
              </select>
              <button
                type="button"
                onClick={handleDownload}
                className="flex-1 inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-[#C9A227] hover:bg-[#B28E1D] text-[#0A1633] font-bold text-sm cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Edited Photo</span>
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
    </div>
  );
};
