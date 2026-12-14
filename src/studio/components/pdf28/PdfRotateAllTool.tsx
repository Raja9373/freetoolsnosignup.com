import React, { useRef, useState } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import { Download, RotateCcw, RotateCw, Trash2, Upload } from 'lucide-react';
import {
  downloadPdfBytes,
  PdfThumbItem,
  renderAllPdfThumbnails,
} from './pdf28Export';

interface RotatedPageState {
  thumb: PdfThumbItem;
  originalDeg: number;
  deltaDeg: number;
  rotatedDataUrl: string;
}

function rotateDataUrlOnCanvas(srcUrl: string, deg: number): Promise<string> {
  const norm = ((deg % 360) + 360) % 360;
  if (norm === 0) return Promise.resolve(srcUrl);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const swap = norm === 90 || norm === 270;
      const c = document.createElement('canvas');
      c.width = swap ? img.naturalHeight : img.naturalWidth;
      c.height = swap ? img.naturalWidth : img.naturalHeight;
      const ctx = c.getContext('2d');
      if (!ctx) {
        resolve(srcUrl);
        return;
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.translate(c.width / 2, c.height / 2);
      ctx.rotate((norm * Math.PI) / 180);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      resolve(c.toDataURL('image/png'));
    };
    img.onerror = () => resolve(srcUrl);
    img.src = srcUrl;
  });
}

export const PdfRotateAllTool: React.FC = () => {
  const [fileName, setFileName] = useState('');
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [pages, setPages] = useState<RotatedPageState[]>([]);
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
      const [doc, { thumbs }] = await Promise.all([
        PDFDocument.load(bytes),
        renderAllPdfThumbnails(bytes, 160),
      ]);
      const initial: RotatedPageState[] = thumbs.map((t, idx) => {
        const origRot = ((doc.getPage(idx).getRotation().angle % 360) + 360) % 360;
        return {
          thumb: t,
          originalDeg: origRot,
          deltaDeg: 0,
          rotatedDataUrl: t.dataUrl,
        };
      });
      setFileName(selected.name);
      setPdfBytes(bytes);
      setPages(initial);
    } catch {
      setError('Could not load this PDF. Upload a valid, unencrypted PDF.');
      setPdfBytes(null);
      setPages([]);
    } finally {
      setLoading(false);
    }
  };

  const applyAllRotation = async (deg: 0 | 90 | 180 | 270) => {
    const next = await Promise.all(
      pages.map(async (p) => {
        const nextDelta = deg === 0 ? 0 : (p.deltaDeg + deg) % 360;
        const url = await rotateDataUrlOnCanvas(p.thumb.dataUrl, nextDelta);
        return { ...p, deltaDeg: nextDelta, rotatedDataUrl: url };
      }),
    );
    setPages(next);
  };

  const rotateSinglePage = async (idx: number, step: number) => {
    const target = pages[idx];
    if (!target) return;
    const nextDelta = (((target.deltaDeg + step) % 360) + 360) % 360;
    const url = await rotateDataUrlOnCanvas(target.thumb.dataUrl, nextDelta);
    setPages((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, deltaDeg: nextDelta, rotatedDataUrl: url } : p)),
    );
  };

  const handleSavePdf = async () => {
    if (!pdfBytes || pages.length === 0) return;
    setSaving(true);
    setError(null);
    try {
      const doc = await PDFDocument.load(pdfBytes);
      pages.forEach((p, idx) => {
        const page = doc.getPage(idx);
        const finalAngle = (p.originalDeg + p.deltaDeg) % 360;
        page.setRotation(degrees(finalAngle));
      });
      const outBytes = await doc.save();
      const base = (fileName || 'document').replace(/\.pdf$/i, '');
      downloadPdfBytes(`${base}-rotated.pdf`, outBytes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save rotated PDF.');
    } finally {
      setSaving(false);
    }
  };

  const handleClear = () => {
    setFileName('');
    setPdfBytes(null);
    setPages([]);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const rotatedCount = pages.filter((p) => p.deltaDeg !== 0).length;

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        aria-label="Upload PDF to Rotate Pages"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Upload a PDF to Rotate All Pages (90°/180°/270°) or Per-Page'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Shows real Canvas-rotated page thumbnails with Original vs Rotated angles and exports via pdf-lib.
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

      {pages.length > 0 && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#0A1633]">Rotate All:</span>
              {([90, 180, 270] as const).map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => void applyAllRotation(deg)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>All +{deg}°</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => void applyAllRotation(0)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => void handleSavePdf()}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{saving ? 'Saving PDF...' : `Download Rotated PDF (${rotatedCount}/${pages.length} changed)`}</span>
            </button>
          </div>

          <div data-testid="pra-grid" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {pages.map((p, idx) => (
              <div
                key={p.thumb.pageNumber}
                className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
                  <span>Page {p.thumb.pageNumber}</span>
                  <span data-testid={`pra-angle-${p.thumb.pageNumber}`} className="font-mono text-[#7C3AED]">
                    Orig {p.originalDeg}° → {(p.originalDeg + p.deltaDeg) % 360}°
                  </span>
                </div>

                <div className="h-[180px] rounded-lg border border-[#0A1633]/10 bg-white flex items-center justify-center p-2">
                  <img
                    src={p.rotatedDataUrl}
                    alt={`Page ${p.thumb.pageNumber} rotated ${(p.originalDeg + p.deltaDeg) % 360} degrees`}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => void rotateSinglePage(idx, 270)}
                    className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633] hover:bg-[#0A1633] hover:text-[#E5C158] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>-90°</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void rotateSinglePage(idx, 90)}
                    className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633] hover:bg-[#0A1633] hover:text-[#E5C158] cursor-pointer"
                  >
                    <RotateCw className="w-3 h-3" />
                    <span>+90°</span>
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
