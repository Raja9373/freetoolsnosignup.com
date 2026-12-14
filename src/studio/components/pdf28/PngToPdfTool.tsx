import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { ArrowDown, ArrowUp, Download, FilePlus2, Trash2, Upload } from 'lucide-react';
import { canvasToBlob, downloadPdfBytes, formatBytes } from './pdf28Export';

type PageSizeOption = 'A4' | 'Letter' | 'Original';
type FitMode = 'fit' | 'fill';

interface ImageItem {
  id: string;
  name: string;
  size: number;
  width: number;
  height: number;
  url: string;
  file: File;
}

const PAGE_DIMS: Record<'A4' | 'Letter', { w: number; h: number }> = {
  A4: { w: 595.28, h: 841.89 },
  Letter: { w: 612, h: 792 },
};

function readImageMeta(file: File): Promise<{ url: string; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ url, width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not decode image: ${file.name}`));
    };
    img.src = url;
  });
}

async function fileToPngBytes(file: File): Promise<{ bytes: Uint8Array; isJpg: boolean }> {
  const raw = new Uint8Array(await file.arrayBuffer());
  const isJpg = raw.length >= 3 && raw[0] === 0xff && raw[1] === 0xd8 && raw[2] === 0xff;
  const isPng =
    raw.length >= 8 && raw[0] === 0x89 && raw[1] === 0x50 && raw[2] === 0x4e && raw[3] === 0x47;
  if (isJpg || isPng) {
    return { bytes: raw, isJpg };
  }
  // Transcode WebP/GIF/BMP via Canvas to clean PNG bytes for pdf-lib
  const meta = await readImageMeta(file);
  try {
    const img = new Image();
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error('Image transcode failed'));
      img.src = meta.url;
    });
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.drawImage(img, 0, 0);
    const blob = await canvasToBlob(c, 'image/png');
    return { bytes: new Uint8Array(await blob.arrayBuffer()), isJpg: false };
  } finally {
    URL.revokeObjectURL(meta.url);
  }
}

export const PngToPdfTool: React.FC = () => {
  const [items, setItems] = useState<ImageItem[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>('A4');
  const [fitMode, setFitMode] = useState<FitMode>('fit');
  const [building, setBuilding] = useState(false);
  const [lastPdfSize, setLastPdfSize] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const itemsRef = useRef<ImageItem[]>([]);
  itemsRef.current = items;

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((it) => URL.revokeObjectURL(it.url));
    };
  }, []);

  const handleFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setError(null);
    const added: ImageItem[] = [];
    try {
      for (const file of files) {
        const meta = await readImageMeta(file);
        added.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          size: file.size,
          width: meta.width,
          height: meta.height,
          url: meta.url,
          file,
        });
      }
      setItems((prev) => [...prev, ...added]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load one or more images.');
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    setItems((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const found = prev.find((i) => i.id === id);
      if (found) URL.revokeObjectURL(found.url);
      return prev.filter((i) => i.id !== id);
    });
  };

  const clearAll = () => {
    items.forEach((it) => URL.revokeObjectURL(it.url));
    setItems([]);
    setLastPdfSize(0);
    setError(null);
  };

  const handleBuildAndDownload = async () => {
    if (items.length === 0) return;
    setBuilding(true);
    setError(null);
    try {
      const pdfDoc = await PDFDocument.create();

      for (const item of items) {
        const { bytes, isJpg } = await fileToPngBytes(item.file);
        const embedded = isJpg ? await pdfDoc.embedJpg(bytes) : await pdfDoc.embedPng(bytes);
        const imgW = embedded.width;
        const imgH = embedded.height;

        if (pageSize === 'Original') {
          const page = pdfDoc.addPage([imgW, imgH]);
          page.drawImage(embedded, { x: 0, y: 0, width: imgW, height: imgH });
        } else {
          const { w: pw, h: ph } = PAGE_DIMS[pageSize];
          const page = pdfDoc.addPage([pw, ph]);
          const margin = fitMode === 'fit' ? 24 : 0;
          const availW = pw - margin * 2;
          const availH = ph - margin * 2;
          const scale =
            fitMode === 'fit'
              ? Math.min(availW / imgW, availH / imgH)
              : Math.max(availW / imgW, availH / imgH);
          const drawW = imgW * scale;
          const drawH = imgH * scale;
          const x = (pw - drawW) / 2;
          const y = (ph - drawH) / 2;
          page.drawImage(embedded, { x, y, width: drawW, height: drawH });
        }
      }

      const outBytes = await pdfDoc.save();
      setLastPdfSize(outBytes.byteLength);
      downloadPdfBytes('images-merged.pdf', outBytes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build PDF.');
    } finally {
      setBuilding(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        aria-label="Upload PNG or JPG Images"
        onChange={(e) => void handleFilesChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {items.length > 0
              ? `${items.length} Image${items.length > 1 ? 's' : ''} Ready to Merge into PDF`
              : 'Upload Multiple PNG / JPG Images to Merge into One PDF'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Reorder pages Up/Down, choose A4, Letter, or Original size, and merge locally with pdf-lib.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{items.length > 0 ? 'Add More Images' : 'Upload Images'}</span>
          </button>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633]/75 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900">
          {error}
        </div>
      )}

      {items.length > 0 && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#0A1633]/65">Page Size</p>
                <div className="flex items-center gap-1.5">
                  {(['A4', 'Letter', 'Original'] as PageSizeOption[]).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setPageSize(sz)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        pageSize === sz
                          ? 'bg-[#0A1633] text-[#E5C158]'
                          : 'bg-white border border-[#0A1633]/15 text-[#0A1633]'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {pageSize !== 'Original' && (
                <div className="space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#0A1633]/65">Image Scaling</p>
                  <div className="flex items-center gap-1.5">
                    {(['fit', 'fill'] as FitMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setFitMode(mode)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                          fitMode === mode
                            ? 'bg-[#7C3AED] text-white'
                            : 'bg-white border border-[#0A1633]/15 text-[#0A1633]'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => void handleBuildAndDownload()}
              disabled={building}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{building ? 'Creating PDF...' : `Merge & Download PDF (${items.length} Pages)`}</span>
            </button>
          </div>

          {lastPdfSize > 0 && (
            <p className="text-xs font-semibold text-[#16A34A] flex items-center gap-1.5">
              <FilePlus2 className="w-4 h-4" />
              <span>Last generated PDF: {formatBytes(lastPdfSize)}</span>
            </p>
          )}

          <div data-testid="png2pdf-list" className="space-y-2.5">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-[#0A1633] text-[#E5C158] text-xs font-extrabold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <img
                    src={item.url}
                    alt={item.name}
                    className="w-14 h-14 object-cover rounded-lg border border-[#0A1633]/15 bg-white shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0A1633] truncate">{item.name}</p>
                    <p className="text-[11px] font-mono text-[#0A1633]/65">
                      {item.width}×{item.height} px · {formatBytes(item.size)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Move ${item.name} up`}
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    className="p-2 rounded-lg border border-[#0A1633]/15 bg-white hover:bg-[#0A1633] hover:text-[#E5C158] disabled:opacity-35 text-[#0A1633] cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${item.name} down`}
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    className="p-2 rounded-lg border border-[#0A1633]/15 bg-white hover:bg-[#0A1633] hover:text-[#E5C158] disabled:opacity-35 text-[#0A1633] cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => removeItem(item.id)}
                    className="p-2 rounded-lg border border-[#0A1633]/15 bg-white hover:text-red-600 text-[#0A1633]/70 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
