import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Hash,
  Loader2,
  Upload,
} from 'lucide-react';
import {
  addPageNumbersPdfPro,
  formatFileSize,
  renderPdfThumbnails,
  triggerBlobDownload,
  type PageNumbersPdfResult,
} from '../../engines/pdfBatch17Engine';

export const PdfPageNumberAdderTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [position, setPosition] = useState<'bottom-center' | 'bottom-right' | 'bottom-left'>('bottom-center');
  const [fontFamily, setFontFamily] = useState<'Helvetica' | 'TimesRoman' | 'Courier'>('Helvetica');
  const [startNumber, setStartNumber] = useState(1);
  const [fontSize, setFontSize] = useState(11);
  const [format, setFormat] = useState<'number' | 'page-n' | 'n-of-total'>('page-n');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PageNumbersPdfResult | null>(null);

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
      const res = await addPageNumbersPdfPro(file, {
        position,
        fontFamily,
        startNumber,
        fontSize,
        format,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to number pages.');
    } finally {
      setIsProcessing(false);
    }
  };

  const totalDisplay = startNumber + Math.max(1, pageCount) - 1;
  const previewLabel =
    format === 'page-n'
      ? `Page ${startNumber}`
      : format === 'n-of-total'
      ? `${startNumber} of ${totalDisplay}`
      : `${startNumber}`;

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
          Add crisp page numbers to bottom-left, bottom-center, or bottom-right with custom starting number
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Position</span>
              <select
                value={position}
                onChange={(e) => {
                  setPosition(e.target.value as 'bottom-center' | 'bottom-right' | 'bottom-left');
                  setResult(null);
                }}
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
              >
                <option value="bottom-center">Bottom Center</option>
                <option value="bottom-right">Bottom Right</option>
                <option value="bottom-left">Bottom Left</option>
              </select>
            </label>

            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Font Family</span>
              <select
                value={fontFamily}
                onChange={(e) => {
                  setFontFamily(e.target.value as 'Helvetica' | 'TimesRoman' | 'Courier');
                  setResult(null);
                }}
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
              >
                <option value="Helvetica">Helvetica (Sans)</option>
                <option value="TimesRoman">Times Roman (Serif)</option>
                <option value="Courier">Courier (Mono)</option>
              </select>
            </label>

            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Start Number</span>
              <input
                type="number"
                min={0}
                max={9999}
                value={startNumber}
                onChange={(e) => {
                  setStartNumber(Math.max(0, Number(e.target.value) || 0));
                  setResult(null);
                }}
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>

            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Format</span>
              <select
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value as 'number' | 'page-n' | 'n-of-total');
                  setResult(null);
                }}
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
              >
                <option value="page-n">Page 1, Page 2...</option>
                <option value="number">1, 2, 3...</option>
                <option value="n-of-total">1 of N</option>
              </select>
            </label>
          </div>

          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">Font Size: {fontSize} pt</span>
            <input
              type="range"
              min={8}
              max={24}
              value={fontSize}
              onChange={(e) => {
                setFontSize(Number(e.target.value));
                setResult(null);
              }}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>
        </div>

        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
          <p className="text-xs font-bold text-[#0A1633] mb-2">Live Footer Preview (Page 1)</p>
          <div className="relative mx-auto w-full max-w-[260px] aspect-[1/1.41] rounded-lg border border-[#0A1633]/15 bg-white overflow-hidden flex items-center justify-center">
            {thumbUrl ? (
              <img src={thumbUrl} alt="Page 1 preview" className="w-full h-full object-contain" />
            ) : (
              <div className="p-6 text-center text-xs text-[#0A1633]/35">
                Upload a PDF to preview footer placement
              </div>
            )}
            <div
              className={`absolute bottom-2.5 inset-x-4 flex ${
                position === 'bottom-left'
                  ? 'justify-start'
                  : position === 'bottom-right'
                  ? 'justify-end'
                  : 'justify-center'
              }`}
            >
              <span
                className="px-2 py-0.5 rounded bg-white/90 text-[#0A1633] font-semibold shadow-2xs border border-[#0A1633]/10"
                style={{
                  fontFamily:
                    fontFamily === 'TimesRoman'
                      ? 'serif'
                      : fontFamily === 'Courier'
                      ? 'monospace'
                      : 'sans-serif',
                  fontSize: `${Math.max(10, Math.min(16, fontSize))}px`,
                }}
              >
                {previewLabel}
              </span>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={!file || isProcessing}
        onClick={() => void handleApply()}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer transition-colors"
      >
        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Hash className="w-4 h-4 text-[#E5C158]" />}
        <span>{isProcessing ? 'Numbering Pages...' : 'Add Page Numbers & Save PDF'}</span>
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
                Numbered {result.pageCount} page(s) ({formatFileSize(result.totalBytes)})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => triggerBlobDownload(result.blob, result.filename)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Numbered PDF</span>
          </button>
        </div>
      )}
    </div>
  );
};
