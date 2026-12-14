import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Loader2,
  Stamp,
  Upload,
} from 'lucide-react';
import {
  addWatermarkPdfPro,
  formatFileSize,
  renderPdfThumbnails,
  triggerBlobDownload,
  type WatermarkPdfResult,
} from '../../engines/pdfBatch17Engine';

export const PdfWatermarkTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [text, setText] = useState('CONFIDENTIAL');
  const [layout, setLayout] = useState<'diagonal' | 'center'>('diagonal');
  const [opacity, setOpacity] = useState(0.32);
  const [fontSize, setFontSize] = useState(46);
  const [colorHex, setColorHex] = useState('#7C3AED');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WatermarkPdfResult | null>(null);

  const loadPdf = async (selected: File | undefined) => {
    if (!selected) return;
    setError(null);
    setResult(null);
    setFile(selected);
    try {
      const rendered = await renderPdfThumbnails(selected, 1, 0.55);
      setThumbUrl(rendered.previews[0]?.dataUrl || null);
      setPageCount(rendered.totalPages);
    } catch {
      setThumbUrl(null);
      setPageCount(0);
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleApply = async () => {
    if (!file) {
      setError('Upload a PDF file first.');
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const res = await addWatermarkPdfPro(file, {
        text,
        layout,
        opacity,
        fontSize,
        colorHex,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to watermark PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={(e) => void loadPdf(e.target.files?.[0])}
        className="hidden"
      />

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void loadPdf(e.dataTransfer.files?.[0]);
        }}
        className="rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3]/75 hover:border-[#7C3AED]/60 p-7 text-center cursor-pointer transition-colors"
      >
        <div className="w-12 h-12 mx-auto rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
          <Upload className="w-6 h-6" />
        </div>
        <p className="mt-3 font-display font-bold text-base text-[#0A1633]">
          {file ? `${file.name} (${pageCount || 1} pages)` : 'Drop a PDF file here or click to upload'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Stamp a diagonal or centered vector text watermark onto every page of your PDF
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-4">
          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">Watermark Text</span>
            <input
              type="text"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setResult(null);
              }}
              placeholder="CONFIDENTIAL"
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'diagonal', label: 'Diagonal (45°)' },
                { id: 'center', label: 'Centered Horizontal' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setLayout(opt.id);
                  setResult(null);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                  layout === opt.id
                    ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">Opacity: {Math.round(opacity * 100)}%</span>
            <input
              type="range"
              min={0.1}
              max={0.9}
              step={0.05}
              value={opacity}
              onChange={(e) => {
                setOpacity(Number(e.target.value));
                setResult(null);
              }}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>

          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">Font Size: {fontSize} pt</span>
            <input
              type="range"
              min={18}
              max={96}
              step={2}
              value={fontSize}
              onChange={(e) => {
                setFontSize(Number(e.target.value));
                setResult(null);
              }}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>

          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#0A1633]">Watermark Color</span>
            <div className="flex items-center gap-2">
              {['#0A1633', '#7C3AED', '#DC2626', '#C9A227', '#475569'].map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Color ${hex}`}
                  onClick={() => {
                    setColorHex(hex);
                    setResult(null);
                  }}
                  style={{ backgroundColor: hex }}
                  className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                    colorHex === hex ? 'border-[#0A1633] scale-110' : 'border-white'
                  }`}
                />
              ))}
              <input
                type="color"
                value={colorHex}
                onChange={(e) => {
                  setColorHex(e.target.value);
                  setResult(null);
                }}
                className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
              />
            </div>
          </div>
        </div>

        {/* Live WYSIWYG Preview */}
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
          <p className="text-xs font-bold text-[#0A1633] mb-2">Live Watermark Preview (Page 1)</p>
          <div className="relative mx-auto w-full max-w-[260px] aspect-[1/1.41] rounded-lg border border-[#0A1633]/15 bg-white overflow-hidden flex items-center justify-center">
            {thumbUrl ? (
              <img src={thumbUrl} alt="Page 1 background" className="w-full h-full object-contain" />
            ) : (
              <div className="p-6 text-center text-xs text-[#0A1633]/35">
                Upload a PDF to preview your watermark directly on Page 1
              </div>
            )}
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center select-none overflow-hidden"
              style={{
                opacity,
                color: colorHex,
                transform: layout === 'diagonal' ? 'rotate(-35deg)' : 'none',
              }}
            >
              <span
                className="font-extrabold tracking-wider whitespace-nowrap"
                style={{ fontSize: `${Math.max(12, Math.round(fontSize * 0.42))}px` }}
              >
                {text || 'WATERMARK'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={!file || !text.trim() || isProcessing}
        onClick={() => void handleApply()}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer transition-colors"
      >
        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Stamp className="w-4 h-4 text-[#E5C158]" />}
        <span>{isProcessing ? 'Stamping Watermark...' : 'Apply Watermark & Save PDF'}</span>
      </button>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      {result && (
        <div className="rounded-xl border border-[#7C3AED]/25 bg-[#FAF8F3] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-[#0A1633]">{result.filename}</p>
              <p className="text-xs text-[#0A1633]/70">
                Watermarked {result.pageCount} page(s) ({formatFileSize(result.totalBytes)})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => triggerBlobDownload(result.blob, result.filename)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Watermarked PDF</span>
          </button>
        </div>
      )}
    </div>
  );
};
