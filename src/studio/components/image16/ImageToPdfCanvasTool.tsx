import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FilePlus2,
  Images,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  LoadedImageInfo,
  loadImageFromFile,
} from '../../engines/imageBatch11Engine';
import {
  buildMultiImageA4Pdf,
  renderA4PreviewToCanvas,
} from '../../engines/imageBatch16Engine';
import { triggerBlobDownload } from '../../engines/pdfBatch2Engine';

interface QueuedPdfImage {
  id: string;
  info: LoadedImageInfo;
}

export const ImageToPdfCanvasTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [items, setItems] = useState<QueuedPdfImage[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [marginPt, setMarginPt] = useState(24);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    const active = items[selectedIdx] ?? items[0];
    if (!active || !previewCanvasRef.current) return;
    renderA4PreviewToCanvas(previewCanvasRef.current, active.info.img, {
      orientation,
      marginPx: marginPt,
    });
  }, [items, selectedIdx, orientation, marginPt]);

  const handleFiles = async (fileList: FileList | File[]) => {
    setError(null);
    setStatusMsg(null);
    const valid = Array.from(fileList).filter(
      (f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|bmp|gif)$/i.test(f.name),
    );
    if (valid.length === 0) {
      setError('Please upload valid JPG, PNG, or WebP images.');
      return;
    }
    try {
      const loadedList = await Promise.all(valid.map((f) => loadImageFromFile(f)));
      const next = loadedList.map((info, i) => ({
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        info,
      }));
      setItems((prev) => [...prev, ...next]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to decode image.');
    }
  };

  const moveItem = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    setSelectedIdx(to);
  };

  const removeItem = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
    setSelectedIdx(0);
  };

  const handleDownloadPdf = async () => {
    if (items.length === 0) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const blob = await buildMultiImageA4Pdf(
        items.map((x) => ({ img: x.info.img, name: x.info.name })),
        { orientation, marginPt },
      );
      const base = items[0].info.name.replace(/\.[^.]+$/, '') || 'images';
      const outName = items.length === 1 ? `${base}-a4.pdf` : `${base}-${items.length}pages-a4.pdf`;
      triggerBlobDownload(blob, outName);
      setStatusMsg(`Downloaded ${outName} (${items.length} A4 page${items.length === 1 ? '' : 's'})`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <input
        ref={inputRef}
        data-testid="image-file-input"
        type="file"
        multiple
        accept="image/*"
        onChange={(e) => {
          if (e.target.files) handleFiles(e.target.files);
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
          if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
        }}
        className="rounded-xl border-2 border-dashed border-[#0A1633]/25 bg-[#FAF8F3]/80 hover:border-[#7C3AED] p-6 text-center cursor-pointer transition-colors"
      >
        <div className="w-11 h-11 mx-auto rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
          <Upload className="w-5 h-5" />
        </div>
        <p className="mt-3 font-display font-bold text-base text-[#0A1633]">
          {items.length > 0
            ? `${items.length} Image${items.length === 1 ? '' : 's'} Queued — Click or Drop More`
            : 'Upload 1 or Multiple Images to Convert to A4 PDF'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Supports JPG, PNG &amp; WebP · Reorder pages · 100% browser Canvas + PDF builder
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {items.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_350px] gap-6 items-start">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
              <span>A4 Live Page Preview (Page {Math.min(selectedIdx + 1, items.length)} of {items.length})</span>
              <span className="font-mono text-[#7C3AED] uppercase">{orientation} A4</span>
            </div>
            <div className="flex items-center justify-center min-h-[340px]">
              <canvas
                ref={previewCanvasRef}
                data-testid="image-to-pdf-preview-canvas"
                className="max-w-full max-h-[480px] rounded-lg shadow-md border border-[#0A1633]/15 object-contain bg-white"
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <FilePlus2 className="w-4 h-4 text-[#7C3AED]" />
                <span>A4 Document Setup</span>
              </div>
              <span className="text-xs font-bold text-[#7C3AED]">{items.length} Page{items.length === 1 ? '' : 's'}</span>
            </div>

            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedIdx(idx)}
                  className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-xs cursor-pointer ${
                    idx === selectedIdx
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Images className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate font-semibold">{idx + 1}. {item.info.name}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, idx - 1)}
                      disabled={idx === 0}
                      className="p-1 opacity-70 hover:opacity-100 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, idx + 1)}
                      disabled={idx === items.length - 1}
                      className="p-1 opacity-70 hover:opacity-100 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="p-1 text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {(['portrait', 'landscape'] as const).map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => setOrientation(o)}
                  className={`py-2 rounded-lg text-xs font-bold border capitalize cursor-pointer ${
                    orientation === o
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  A4 {o}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="imgpdf-margin-slider">Page Margin</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{marginPt}pt</span>
              </div>
              <input
                id="imgpdf-margin-slider"
                type="range"
                min={0}
                max={64}
                value={marginPt}
                onChange={(e) => setMarginPt(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <button
              type="button"
              data-testid="image-to-pdf-download-btn"
              onClick={handleDownloadPdf}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download A4 PDF ({items.length} Page{items.length === 1 ? '' : 's'})</span>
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
