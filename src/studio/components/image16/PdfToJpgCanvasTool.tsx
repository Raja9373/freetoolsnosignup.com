import React, { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, FileImage, FileText, Loader2, Upload } from 'lucide-react';
import {
  RenderedPdfJpgPage,
  renderPdfPagesToJpg,
} from '../../engines/imageBatch16Engine';

const DPI_OPTIONS = [
  { label: 'Standard (108 DPI)', scale: 1.5, quality: 0.88 },
  { label: 'High HD (144 DPI)', scale: 2.0, quality: 0.92 },
  { label: 'Print Ultra (180 DPI)', scale: 2.5, quality: 0.95 },
];

export const PdfToJpgCanvasTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dpiIndex, setDpiIndex] = useState(1);
  const [firstPageOnly, setFirstPageOnly] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [pages, setPages] = useState<RenderedPdfJpgPage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const processPdf = async (incoming: File, idx: number, onlyFirst: boolean) => {
    setIsRendering(true);
    setError(null);
    setStatusMsg(null);
    try {
      const cfg = DPI_OPTIONS[idx] || DPI_OPTIONS[1];
      const res = await renderPdfPagesToJpg(incoming, {
        scale: cfg.scale,
        quality: cfg.quality,
        firstPageOnly: onlyFirst,
      });
      setTotalPages(res.totalPages);
      setPages(res.rendered);
      setStatusMsg(`Rendered ${res.rendered.length} of ${res.totalPages} PDF page(s) to JPG`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to render PDF pages.');
      setPages([]);
    } finally {
      setIsRendering(false);
    }
  };

  const handleFile = (incoming: File | undefined) => {
    if (!incoming) return;
    if (incoming.type !== 'application/pdf' && !incoming.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a valid PDF (.pdf) document.');
      return;
    }
    setFile(incoming);
    processPdf(incoming, dpiIndex, firstPageOnly);
  };

  const downloadJpgPage = (page: RenderedPdfJpgPage) => {
    const base = file?.name.replace(/\.[^.]+$/, '') || 'document';
    const a = document.createElement('a');
    a.href = page.dataUrl;
    a.download = `${base}-page-${page.pageNumber}.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <input
        ref={inputRef}
        data-testid="pdf-file-input"
        type="file"
        accept="application/pdf,.pdf"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.currentTarget.value = '';
        }}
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
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className="rounded-xl border-2 border-dashed border-[#0A1633]/25 bg-[#FAF8F3]/80 hover:border-[#7C3AED] p-6 text-center cursor-pointer transition-colors"
      >
        <div className="w-11 h-11 mx-auto rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
          <Upload className="w-5 h-5" />
        </div>
        <p className="mt-3 font-display font-bold text-base text-[#0A1633]">
          {file ? `Loaded: ${file.name} (${totalPages} page${totalPages === 1 ? '' : 's'})` : 'Upload PDF File to Render Pages as JPG'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Uses PDF.js + HTML5 Canvas to render crisp JPG images for every page privately in your browser
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF8F3] rounded-xl border border-[#0A1633]/10 p-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {DPI_OPTIONS.map((opt, idx) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => {
                setDpiIndex(idx);
                if (file) processPdf(file, idx, firstPageOnly);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                dpiIndex === idx
                  ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                  : 'bg-white text-[#0A1633] border-[#0A1633]/15'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-[#0A1633] cursor-pointer">
          <input
            type="checkbox"
            checked={firstPageOnly}
            onChange={(e) => {
              const v = e.target.checked;
              setFirstPageOnly(v);
              if (file) processPdf(file, dpiIndex, v);
            }}
            className="accent-[#7C3AED]"
          />
          <span>First Page Only</span>
        </label>
      </div>

      {isRendering && (
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] px-4 py-6 flex items-center justify-center gap-2 text-sm font-bold text-[#0A1633]">
          <Loader2 className="w-5 h-5 animate-spin text-[#7C3AED]" />
          <span>Rendering PDF pages via PDF.js Canvas...</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {statusMsg && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {pages.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {pages.map((p) => (
            <div
              key={p.pageNumber}
              className="rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] p-3 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
                <span className="inline-flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-[#7C3AED]" />
                  Page {p.pageNumber}
                </span>
                <span className="font-mono text-[11px] text-[#0A1633]/70">
                  {p.width}×{p.height}px · {(p.sizeBytes / 1024).toFixed(1)} KB
                </span>
              </div>
              <div className="rounded-lg overflow-hidden border border-[#0A1633]/10 bg-white flex items-center justify-center h-56">
                <img
                  src={p.dataUrl}
                  alt={`Rendered PDF Page ${p.pageNumber}`}
                  data-testid={`pdf-jpg-preview-${p.pageNumber}`}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
              <button
                type="button"
                data-testid={`pdf-jpg-download-btn-${p.pageNumber}`}
                onClick={() => downloadJpgPage(p)}
                className="w-full py-2.5 rounded-lg bg-[#0A1633] hover:bg-[#142554] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileImage className="w-3.5 h-3.5 text-[#E5C158]" />
                <span>Download Page {p.pageNumber} JPG</span>
                <Download className="w-3.5 h-3.5 text-[#E5C158]" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
