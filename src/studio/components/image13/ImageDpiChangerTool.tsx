import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Gauge,
  Image as ImageIcon,
  Loader2,
  Upload,
} from 'lucide-react';
import {
  getScaledDims,
  loadImageFromFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import {
  exportImageWithExactDpi,
  parseBinaryImageMetadata,
} from '../../engines/imageBatch13Engine';

const DPI_PRESETS = [72, 150, 300, 600];

export const ImageDpiChangerTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [originalDpi, setOriginalDpi] = useState<number | null>(null);
  const [targetDpi, setTargetDpi] = useState<number>(300);
  const [format, setFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [dragging, setDragging] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setStatusMsg(null);
    try {
      const [info, buffer] = await Promise.all([loadImageFromFile(file), file.arrayBuffer()]);
      const meta = parseBinaryImageMetadata(buffer, {
        name: file.name || 'image.jpg',
        type: file.type || 'image/jpeg',
        size: file.size,
        width: info.width,
        height: info.height,
      });
      setLoaded(info);
      setOriginalDpi(meta.detectedDpi);
      if (file.type === 'image/png' || /\.png$/i.test(file.name)) {
        setFormat('image/png');
      } else {
        setFormat('image/jpeg');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load image.');
    }
  };

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const { w, h } = getScaledDims(loaded.width, loaded.height, 880);
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(loaded.img, 0, 0, w, h);
  }, [loaded]);

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const { blob, dpi } = await exportImageWithExactDpi(loaded.img, targetDpi, format);
      const ext = format === 'image/png' ? 'png' : 'jpg';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'image';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${base}-${dpi}dpi.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatusMsg(
        `Downloaded ${base}-${dpi}dpi.${ext} (${loaded.width} × ${loaded.height}px unchanged, binary header set to ${dpi} DPI)`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to write DPI header.');
    } finally {
      setIsExporting(false);
    }
  };

  const printWidthIn = loaded ? (loaded.width / Math.max(1, targetDpi)).toFixed(2) : '0';
  const printHeightIn = loaded ? (loaded.height / Math.max(1, targetDpi)).toFixed(2) : '0';
  const printWidthCm = loaded ? ((loaded.width / Math.max(1, targetDpi)) * 2.54).toFixed(1) : '0';
  const printHeightCm = loaded ? ((loaded.height / Math.max(1, targetDpi)) * 2.54).toFixed(1) : '0';

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <input
        ref={inputRef}
        data-testid="dpi-file-input"
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {!loaded ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`rounded-xl border-2 border-dashed p-8 sm:p-10 text-center space-y-4 transition-colors ${
            dragging ? 'border-[#7C3AED] bg-[#7C3AED]/5' : 'border-[#0A1633]/20 bg-[#FAF8F3]'
          }`}
        >
          <div className="mx-auto w-12 h-12 rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
            <Gauge className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <p className="text-sm sm:text-base font-bold text-[#0A1633]">
              Drop a JPG or PNG image to change its DPI metadata
            </p>
            <p className="text-xs text-[#0A1633]/65">
              Updates real JPEG JFIF APP0 or PNG pHYs DPI headers (72 / 150 / 300 DPI) without altering pixel dimensions
            </p>
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#142554] text-white text-xs sm:text-sm font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4 text-[#E5C158]" />
            <span>Upload Image</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#0A1633]/10">
          <div className="flex items-center gap-3 text-xs sm:text-sm text-[#0A1633]">
            <ImageIcon className="w-4 h-4 text-[#7C3AED] shrink-0" />
            <span className="font-bold truncate max-w-[220px]">{loaded.name}</span>
            <span className="text-[#0A1633]/40">·</span>
            <span className="font-mono tabular-nums">
              {loaded.width} × {loaded.height}px
            </span>
            <span className="text-[#0A1633]/40">·</span>
            <span className="font-mono tabular-nums font-semibold text-[#7C3AED]">
              Current: {originalDpi ? `${originalDpi} DPI` : 'Unset (72 default)'} → Target: {targetDpi} DPI
            </span>
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0A1633]/15 bg-[#FAF8F3] hover:bg-[#C9A227]/15 text-xs font-bold text-[#0A1633] cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Change Image</span>
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 sm:p-4 flex flex-col items-center justify-center min-h-[320px]">
            <canvas
              ref={canvasRef}
              data-testid="dpi-preview-canvas"
              className="max-w-full max-h-[500px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
              <Gauge className="w-4 h-4 text-[#7C3AED]" />
              <span>Print Resolution (DPI)</span>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {DPI_PRESETS.map((val) => (
                <button
                  key={val}
                  type="button"
                  data-dpi-preset={val}
                  onClick={() => setTargetDpi(val)}
                  className={`py-2.5 rounded-lg text-xs font-bold font-mono tabular-nums border cursor-pointer ${
                    targetDpi === val
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15 hover:border-[#7C3AED]/40'
                  }`}
                >
                  {val} DPI
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="custom-dpi-input" className="text-xs font-bold text-[#0A1633]">
                Custom DPI (50–1200)
              </label>
              <input
                id="custom-dpi-input"
                type="number"
                min={50}
                max={1200}
                value={targetDpi}
                onChange={(e) => setTargetDpi(Math.max(50, Math.min(1200, Number(e.target.value) || 72)))}
                className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/20 bg-white font-mono text-sm font-bold text-[#0A1633]"
              />
            </div>

            <div className="rounded-xl bg-white border border-[#0A1633]/12 p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#0A1633]/65">Pixel Dimensions:</span>
                <span className="font-mono font-bold text-[#0A1633]">
                  {loaded.width} × {loaded.height} px (Unchanged)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#0A1633]/65">Print Size (Inches):</span>
                <span className="font-mono font-bold text-[#7C3AED]">
                  {printWidthIn}&quot; × {printHeightIn}&quot;
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#0A1633]/65">Print Size (cm):</span>
                <span className="font-mono font-bold text-[#0A1633]">
                  {printWidthCm} × {printHeightCm} cm
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Output Format</span>
              <div className="grid grid-cols-2 gap-2">
                {(['image/jpeg', 'image/png'] as const).map((fmt) => (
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
                    {fmt === 'image/jpeg' ? 'JPG (JFIF DPI)' : 'PNG (pHYs DPI)'}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              data-testid="dpi-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" />
              ) : (
                <Download className="w-4 h-4 text-[#E5C158]" />
              )}
              <span>Download {targetDpi} DPI Image</span>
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
