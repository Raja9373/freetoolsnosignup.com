import React, { useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { CheckSquare, Download, Square, Trash2, Upload } from 'lucide-react';
import {
  downloadPdfBytes,
  PdfThumbItem,
  renderAllPdfThumbnails,
} from './pdf28Export';

export const PdfPageExtractorTool: React.FC = () => {
  const [fileName, setFileName] = useState('');
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [thumbs, setThumbs] = useState<PdfThumbItem[]>([]);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setError(null);
    setLoading(true);
    try {
      const bytes = new Uint8Array(await selected.arrayBuffer());
      const { numPages, thumbs: rendered } = await renderAllPdfThumbnails(bytes, 160);
      setFileName(selected.name);
      setPdfBytes(bytes);
      setThumbs(rendered);
      // Pre-select odd pages or all if <= 2 pages so user immediately sees checkboxes working
      const initial = Array.from({ length: numPages }, (_, i) => i + 1);
      setSelectedPages(initial);
    } catch {
      setError('Could not load this PDF. Please upload a valid, unencrypted PDF file.');
      setPdfBytes(null);
      setThumbs([]);
      setSelectedPages([]);
    } finally {
      setLoading(false);
    }
  };

  const togglePage = (pageNum: number) => {
    setSelectedPages((prev) =>
      prev.includes(pageNum)
        ? prev.filter((p) => p !== pageNum)
        : [...prev, pageNum].sort((a, b) => a - b),
    );
  };

  const selectAll = () => setSelectedPages(thumbs.map((t) => t.pageNumber));
  const selectNone = () => setSelectedPages([]);

  const handleExtract = async () => {
    if (!pdfBytes || selectedPages.length === 0) return;
    setExtracting(true);
    setError(null);
    try {
      const srcDoc = await PDFDocument.load(pdfBytes);
      const outDoc = await PDFDocument.create();
      const zeroBased = selectedPages.map((p) => p - 1);
      const copied = await outDoc.copyPages(srcDoc, zeroBased);
      copied.forEach((p) => outDoc.addPage(p));
      const outBytes = await outDoc.save();
      const base = (fileName || 'document').replace(/\.pdf$/i, '');
      downloadPdfBytes(`${base}-extracted-${selectedPages.join('-')}.pdf`, outBytes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to extract pages.');
    } finally {
      setExtracting(false);
    }
  };

  const handleClear = () => {
    setFileName('');
    setPdfBytes(null);
    setThumbs([]);
    setSelectedPages([]);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        aria-label="Upload PDF to Extract Pages"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Upload a PDF to Visually Pick & Extract Specific Pages'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Renders live PDF.js page thumbnails with checkboxes and extracts selected pages via pdf-lib.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{pdfBytes ? 'Change PDF' : 'Upload PDF'}</span>
          </button>
          {pdfBytes && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633]/75 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900">
          {error}
        </div>
      )}

      {loading && (
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-6 text-center text-xs font-semibold text-[#0A1633]/70">
          Rendering PDF page thumbnails locally...
        </div>
      )}

      {thumbs.length > 0 && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Original Pages</p>
              <p data-testid="ppe-orig-count" className="mt-1 text-xl font-extrabold text-[#0A1633] tabular-nums">
                {thumbs.length}
              </p>
            </div>
            <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
              <p className="text-xs text-white/75 font-semibold">Extracted Pages</p>
              <p data-testid="ppe-selected-count" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {selectedPages.length}
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Selected List</p>
              <p data-testid="ppe-selected-list" className="mt-1 text-sm font-extrabold font-mono text-[#7C3AED] truncate">
                {selectedPages.length > 0 ? selectedPages.join(', ') : 'None'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={selectAll}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-xs font-bold text-[#0A1633] cursor-pointer"
              >
                <CheckSquare className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>Select All</span>
              </button>
              <button
                type="button"
                onClick={selectNone}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-xs font-bold text-[#0A1633] cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 text-[#0A1633]/60" />
                <span>Select None</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => void handleExtract()}
              disabled={selectedPages.length === 0 || extracting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>
                {extracting
                  ? 'Extracting PDF...'
                  : `Extract ${selectedPages.length} Page${selectedPages.length === 1 ? '' : 's'} to PDF`}
              </span>
            </button>
          </div>

          <div data-testid="ppe-grid" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {thumbs.map((t) => {
              const checked = selectedPages.includes(t.pageNumber);
              return (
                <label
                  key={t.pageNumber}
                  className={`rounded-xl border-2 p-2.5 flex flex-col items-center gap-2 cursor-pointer transition-colors ${
                    checked
                      ? 'border-[#7C3AED] bg-[#7C3AED]/5'
                      : 'border-[#0A1633]/12 bg-[#FAF8F3] opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="w-full flex items-center justify-between text-xs font-bold text-[#0A1633]">
                    <span>Page {t.pageNumber}</span>
                    <input
                      type="checkbox"
                      aria-label={`Select Page ${t.pageNumber}`}
                      checked={checked}
                      onChange={() => togglePage(t.pageNumber)}
                      className="w-4 h-4 accent-[#7C3AED]"
                    />
                  </div>
                  <img
                    src={t.dataUrl}
                    alt={`Page ${t.pageNumber} thumbnail`}
                    className="w-full max-h-[180px] object-contain rounded-lg border border-[#0A1633]/10 bg-white"
                  />
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
