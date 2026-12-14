import React, { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { Archive, Download, FileImage, Trash2, Upload } from 'lucide-react';
import {
  canvasToBlob,
  closePdf28Document,
  downloadBlobFile,
  formatBytes,
  getPdf28Js,
  renderPdfPageToCanvas,
} from './pdf28Export';

type RenderScale = 1 | 2;

export const PdfToPngTool: React.FC = () => {
  const [fileName, setFileName] = useState('');
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState<RenderScale>(2);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewDims, setPreviewDims] = useState<{ w: number; h: number } | null>(null);
  const [currentBlob, setCurrentBlob] = useState<Blob | null>(null);
  const [rendering, setRendering] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const renderIdRef = useRef(0);

  useEffect(() => {
    if (!pdfBytes || numPages === 0) return;
    const runId = ++renderIdRef.current;
    setRendering(true);
    setError(null);

    void (async () => {
      try {
        const rendered = await renderPdfPageToCanvas(pdfBytes, currentPage, scale);
        const blob = await canvasToBlob(rendered.canvas, 'image/png');
        if (runId !== renderIdRef.current) return;
        setPreviewUrl(rendered.dataUrl);
        setPreviewDims({ w: rendered.width, h: rendered.height });
        setCurrentBlob(blob);
      } catch (err) {
        if (runId === renderIdRef.current) {
          setError(err instanceof Error ? err.message : 'Failed to render PDF page.');
        }
      } finally {
        if (runId === renderIdRef.current) setRendering(false);
      }
    })();
  }, [pdfBytes, numPages, currentPage, scale]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setError(null);
    setRendering(true);

    try {
      const buf = new Uint8Array(await selected.arrayBuffer());
      const pdfjsLib = await getPdf28Js();
      const doc = await pdfjsLib.getDocument({ data: new Uint8Array(buf.slice(0)) }).promise;
      const total = doc.numPages;
      await closePdf28Document(doc);

      setFileName(selected.name);
      setPdfBytes(buf);
      setNumPages(total);
      setCurrentPage(1);
    } catch {
      setError('Could not read this PDF file. Please upload a valid, unencrypted PDF.');
      setPdfBytes(null);
      setNumPages(0);
    } finally {
      setRendering(false);
    }
  };

  const handleDownloadCurrentPng = () => {
    if (!currentBlob) return;
    const base = (fileName || 'document').replace(/\.pdf$/i, '');
    downloadBlobFile(`${base}-page-${currentPage}-${scale}x.png`, currentBlob);
  };

  const handleDownloadAllZip = async () => {
    if (!pdfBytes || numPages === 0) return;
    setZipping(true);
    setError(null);
    try {
      const zip = new JSZip();
      const base = (fileName || 'document').replace(/\.pdf$/i, '');
      const pdfjsLib = await getPdf28Js();
      const doc = await pdfjsLib.getDocument({ data: new Uint8Array(pdfBytes.slice(0)) }).promise;
      try {
        for (let i = 1; i <= doc.numPages; i += 1) {
          const page = await doc.getPage(i);
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(viewport.width));
          canvas.height = Math.max(1, Math.round(viewport.height));
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvas, canvasContext: ctx, viewport }).promise;
          const pngBlob = await canvasToBlob(canvas, 'image/png');
          zip.file(`${base}-page-${String(i).padStart(2, '0')}.png`, pngBlob);
        }
      } finally {
        await closePdf28Document(doc);
      }
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      downloadBlobFile(`${base}-all-pages-${scale}x.zip`, zipBlob);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build ZIP archive.');
    } finally {
      setZipping(false);
    }
  };

  const handleClear = () => {
    setFileName('');
    setPdfBytes(null);
    setNumPages(0);
    setCurrentPage(1);
    setPreviewUrl(null);
    setPreviewDims(null);
    setCurrentBlob(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        aria-label="Upload PDF to Convert to PNG"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Upload a PDF to Render Pages as Crisp PNG Images'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Renders real pages via PDF.js on Canvas at 1x or 2x scale — download single PNG or all pages as ZIP.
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

      {pdfBytes && numPages > 0 && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A1633]">
                <span>Page</span>
                <select
                  aria-label="Select PDF Page"
                  value={currentPage}
                  onChange={(e) => setCurrentPage(Number(e.target.value))}
                  className="rounded-lg border border-[#0A1633]/20 bg-white px-3 py-1.5 text-xs font-mono font-bold text-[#0A1633]"
                >
                  {Array.from({ length: numPages }, (_, i) => i + 1).map((p) => (
                    <option key={p} value={p}>
                      Page {p} of {numPages}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-[#0A1633]/70">Scale:</span>
                {([1, 2] as RenderScale[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setScale(s)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      scale === s
                        ? 'bg-[#7C3AED] text-white'
                        : 'bg-white border border-[#0A1633]/15 text-[#0A1633]'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadCurrentPng}
                disabled={!currentBlob || rendering}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Page {currentPage} PNG</span>
              </button>
              <button
                type="button"
                onClick={() => void handleDownloadAllZip()}
                disabled={zipping || rendering}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>{zipping ? 'Building ZIP...' : `Download All ${numPages} PNGs (ZIP)`}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
              <p className="text-xs text-white/75 font-semibold">Total Pages</p>
              <p data-testid="p2p-pages" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {numPages}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Rendered PNG Size</p>
              <p data-testid="p2p-dims" className="mt-1 text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {previewDims ? `${previewDims.w}×${previewDims.h} px` : 'Rendering...'}
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Current Page File Size</p>
              <p className="mt-1 text-lg font-extrabold text-[#0A1633] tabular-nums">
                {currentBlob ? formatBytes(currentBlob.size) : '—'}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
            <p className="text-xs font-bold text-[#0A1633]/75 flex items-center gap-1.5">
              <FileImage className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Live Page {currentPage} Canvas Render ({scale}x)</span>
            </p>
            {previewUrl ? (
              <img
                src={previewUrl}
                data-testid="p2p-preview"
                alt={`Rendered PDF page ${currentPage}`}
                className="mx-auto max-h-[420px] rounded-lg border border-[#0A1633]/15 bg-white shadow-sm"
              />
            ) : (
              <div className="py-12 text-center text-xs text-[#0A1633]/55">Rendering PDF page...</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
