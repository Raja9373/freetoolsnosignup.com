import React, { useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, Minimize2, Trash2, Upload } from 'lucide-react';
import {
  canvasToBlob,
  closePdf28Document,
  downloadPdfBytes,
  formatBytes,
  getPdf28Js,
} from './pdf28Export';

type QualityPreset = 'low' | 'medium' | 'high';

const QUALITY_SETTINGS: Record<
  QualityPreset,
  { label: string; scale: number; jpegQuality: number; desc: string }
> = {
  low: { label: 'Low (Smallest File)', scale: 0.9, jpegQuality: 0.42, desc: 'Max reduction · 42% JPEG' },
  medium: { label: 'Medium (Balanced)', scale: 1.25, jpegQuality: 0.65, desc: 'Balanced clarity · 65% JPEG' },
  high: { label: 'High (Sharp Text)', scale: 1.65, jpegQuality: 0.84, desc: 'High crispness · 84% JPEG' },
};

interface CompressedResult {
  bytes: Uint8Array;
  pageCount: number;
  previewDataUrl: string;
}

export const PdfCompressAdvancedTool: React.FC = () => {
  const [fileName, setFileName] = useState('');
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [origSize, setOrigSize] = useState(0);
  const [origPages, setOrigPages] = useState(0);
  const [quality, setQuality] = useState<QualityPreset>('medium');
  const [result, setResult] = useState<CompressedResult | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const runCompression = async (bytes: Uint8Array, preset: QualityPreset) => {
    setCompressing(true);
    setError(null);
    try {
      const cfg = QUALITY_SETTINGS[preset];
      const pdfjsLib = await getPdf28Js();
      const srcDoc = await pdfjsLib.getDocument({ data: new Uint8Array(bytes.slice(0)) }).promise;
      const outDoc = await PDFDocument.create();
      let firstPreview = '';

      try {
        for (let i = 1; i <= srcDoc.numPages; i += 1) {
          const page = await srcDoc.getPage(i);
          const origVp = page.getViewport({ scale: 1 });
          const renderVp = page.getViewport({ scale: cfg.scale });

          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(renderVp.width));
          canvas.height = Math.max(1, Math.round(renderVp.height));
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;

          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvas, canvasContext: ctx, viewport: renderVp }).promise;

          const jpgBlob = await canvasToBlob(canvas, 'image/jpeg', cfg.jpegQuality);
          const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
          const embedded = await outDoc.embedJpg(jpgBytes);

          const outPage = outDoc.addPage([origVp.width, origVp.height]);
          outPage.drawImage(embedded, {
            x: 0,
            y: 0,
            width: origVp.width,
            height: origVp.height,
          });

          if (i === 1) {
            firstPreview = canvas.toDataURL('image/jpeg', cfg.jpegQuality);
          }
        }
      } finally {
        await closePdf28Document(srcDoc);
      }

      const outBytes = await outDoc.save({ useObjectStreams: true });
      setResult({
        bytes: outBytes,
        pageCount: outDoc.getPageCount(),
        previewDataUrl: firstPreview,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF compression failed.');
    } finally {
      setCompressing(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setError(null);
    setResult(null);
    try {
      const bytes = new Uint8Array(await selected.arrayBuffer());
      const pdfjsLib = await getPdf28Js();
      const doc = await pdfjsLib.getDocument({ data: new Uint8Array(bytes.slice(0)) }).promise;
      const total = doc.numPages;
      await closePdf28Document(doc);

      setFileName(selected.name);
      setPdfBytes(bytes);
      setOrigSize(selected.size);
      setOrigPages(total);
      await runCompression(bytes, quality);
    } catch {
      setError('Could not load this PDF. Upload a valid, unencrypted PDF.');
      setPdfBytes(null);
      setOrigPages(0);
    }
  };

  const handleQualityChange = (next: QualityPreset) => {
    setQuality(next);
    if (pdfBytes) {
      void runCompression(pdfBytes, next);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const base = (fileName || 'document').replace(/\.pdf$/i, '');
    downloadPdfBytes(`${base}-compressed-${quality}.pdf`, result.bytes);
  };

  const handleClear = () => {
    setFileName('');
    setPdfBytes(null);
    setOrigSize(0);
    setOrigPages(0);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const origKb = origSize / 1024;
  const newKb = result ? result.bytes.byteLength / 1024 : 0;
  const savedPct =
    origSize > 0 && result ? ((origSize - result.bytes.byteLength) / origSize) * 100 : 0;

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        aria-label="Upload PDF to Compress"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Upload a PDF to Re-Encode & Compress via Canvas + pdf-lib'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Real page re-encoding at Low, Medium, or High JPEG quality while preserving exact page count &amp; dimensions.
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

      {pdfBytes && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(['low', 'medium', 'high'] as QualityPreset[]).map((preset) => {
              const cfg = QUALITY_SETTINGS[preset];
              const active = quality === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={compressing}
                  onClick={() => handleQualityChange(preset)}
                  className={`rounded-xl border p-3.5 text-left cursor-pointer transition-colors ${
                    active
                      ? 'border-[#7C3AED] bg-[#0A1633] text-white'
                      : 'border-[#0A1633]/15 bg-[#FAF8F3] text-[#0A1633] hover:bg-[#0A1633]/5'
                  }`}
                >
                  <p className={`text-xs font-extrabold ${active ? 'text-[#E5C158]' : 'text-[#0A1633]'}`}>
                    {cfg.label}
                  </p>
                  <p className={`mt-1 text-[11px] ${active ? 'text-white/75' : 'text-[#0A1633]/65'}`}>
                    {cfg.desc}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Original Size</p>
              <p data-testid="pca-orig-kb" className="mt-1 text-lg font-extrabold text-[#0A1633] tabular-nums">
                {origKb.toFixed(1)} KB
              </p>
            </div>
            <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
              <p className="text-xs text-white/75 font-semibold">New PDF Size</p>
              <p data-testid="pca-new-kb" className="mt-1 text-lg font-extrabold text-[#E5C158] tabular-nums">
                {compressing ? 'Encoding...' : result ? `${newKb.toFixed(1)} KB` : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Size Delta</p>
              <p
                data-testid="pca-saved"
                className={`mt-1 text-lg font-extrabold tabular-nums ${
                  savedPct >= 0 ? 'text-[#16A34A]' : 'text-[#7C3AED]'
                }`}
              >
                {result
                  ? savedPct >= 0
                    ? `Saved ${savedPct.toFixed(1)}%`
                    : `+${Math.abs(savedPct).toFixed(1)}% (vector PDF)`
                  : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Pages Preserved</p>
              <p data-testid="pca-pages" className="mt-1 text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {result ? `${result.pageCount} / ${origPages}` : `${origPages}`}
              </p>
            </div>
          </div>

          {result && (
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
              <p className="text-xs font-bold text-[#0A1633]/75 flex items-center gap-1.5">
                <Minimize2 className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>Re-Encoded Page 1 Preview ({QUALITY_SETTINGS[quality].label})</span>
              </p>
              {result.previewDataUrl && (
                <img
                  src={result.previewDataUrl}
                  data-testid="pca-preview"
                  alt="Compressed PDF page 1 preview"
                  className="mx-auto max-h-[320px] rounded-lg border border-[#0A1633]/15 bg-white"
                />
              )}
              <button
                type="button"
                onClick={handleDownload}
                disabled={compressing}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Compressed PDF ({formatBytes(result.bytes.byteLength)})</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
