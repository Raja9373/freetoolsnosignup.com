import React, { useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { ArrowDown, ArrowUp, Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import {
  downloadPdfBytes,
  PdfThumbItem,
  renderAllPdfThumbnails,
} from './pdf28Export';

export const PdfReorderPagesTool: React.FC = () => {
  const [fileName, setFileName] = useState('');
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [orderedPages, setOrderedPages] = useState<PdfThumbItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setError(null);
    setLoading(true);
    try {
      const bytes = new Uint8Array(await selected.arrayBuffer());
      const { thumbs } = await renderAllPdfThumbnails(bytes, 140);
      setFileName(selected.name);
      setPdfBytes(bytes);
      setOrderedPages(thumbs);
    } catch {
      setError('Could not load this PDF. Please upload a valid, unencrypted PDF.');
      setPdfBytes(null);
      setOrderedPages([]);
    } finally {
      setLoading(false);
    }
  };

  const movePage = (idx: number, delta: -1 | 1) => {
    setOrderedPages((prev) => {
      const next = [...prev];
      const target = idx + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const resetOrder = () => {
    setOrderedPages((prev) => [...prev].sort((a, b) => a.pageNumber - b.pageNumber));
  };

  const reverseOrder = () => {
    setOrderedPages((prev) => [...prev].reverse());
  };

  const handleSaveReordered = async () => {
    if (!pdfBytes || orderedPages.length === 0) return;
    setSaving(true);
    setError(null);
    try {
      const srcDoc = await PDFDocument.load(pdfBytes);
      const outDoc = await PDFDocument.create();
      const indices = orderedPages.map((p) => p.pageNumber - 1);
      const copied = await outDoc.copyPages(srcDoc, indices);
      copied.forEach((p) => outDoc.addPage(p));
      const outBytes = await outDoc.save();
      const base = (fileName || 'document').replace(/\.pdf$/i, '');
      downloadPdfBytes(`${base}-reordered.pdf`, outBytes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save reordered PDF.');
    } finally {
      setSaving(false);
    }
  };

  const handleClear = () => {
    setFileName('');
    setPdfBytes(null);
    setOrderedPages([]);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const orderSummary = orderedPages.map((p) => p.pageNumber).join(' → ');

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        aria-label="Upload PDF to Reorder Pages"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Upload a PDF to Reorder Pages with Move Up / Down Controls'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Preview live page thumbnails, arrange exact new page numbers, and download the reordered PDF via pdf-lib.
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
          Rendering PDF pages...
        </div>
      )}

      {orderedPages.length > 0 && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#0A1633]/65">
                Live New Page Order (Original Page Numbers)
              </p>
              <p data-testid="prp-order" className="text-sm font-extrabold font-mono text-[#7C3AED]">
                {orderSummary}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={reverseOrder}
                className="px-3.5 py-2 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633] cursor-pointer"
              >
                Reverse Order
              </button>
              <button
                type="button"
                onClick={resetOrder}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={() => void handleSaveReordered()}
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{saving ? 'Saving PDF...' : 'Download Reordered PDF'}</span>
              </button>
            </div>
          </div>

          <div data-testid="prp-list" className="space-y-2.5">
            {orderedPages.map((item, idx) => (
              <div
                key={item.pageNumber}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-center justify-center w-16 rounded-lg bg-[#0A1633] text-white py-1.5 px-2">
                    <span className="text-[10px] uppercase text-white/70">New Pos</span>
                    <span className="text-sm font-extrabold text-[#E5C158] tabular-nums">#{idx + 1}</span>
                  </div>
                  <img
                    src={item.dataUrl}
                    alt={`Original page ${item.pageNumber}`}
                    className="w-14 h-18 object-contain rounded-lg border border-[#0A1633]/15 bg-white"
                  />
                  <div>
                    <p className="text-xs font-extrabold text-[#0A1633]">
                      Original Page {item.pageNumber}
                    </p>
                    <p className="text-[11px] font-mono text-[#0A1633]/65">
                      {item.origWidth} × {item.origHeight} pt
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Move original page ${item.pageNumber} up`}
                    disabled={idx === 0}
                    onClick={() => movePage(idx, -1)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#0A1633]/15 bg-white hover:bg-[#0A1633] hover:text-[#E5C158] disabled:opacity-35 text-xs font-bold text-[#0A1633] cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                    <span>Up</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Move original page ${item.pageNumber} down`}
                    disabled={idx === orderedPages.length - 1}
                    onClick={() => movePage(idx, 1)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#0A1633]/15 bg-white hover:bg-[#0A1633] hover:text-[#E5C158] disabled:opacity-35 text-xs font-bold text-[#0A1633] cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                    <span>Down</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
