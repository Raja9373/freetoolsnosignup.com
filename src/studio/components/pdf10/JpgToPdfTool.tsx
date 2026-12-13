import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FilePlus2,
  GripVertical,
  Images,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  formatFileSize,
  JpgToPdfOptions,
  jpgToPdfReal,
  JpgToPdfResult,
  triggerBlobDownload,
} from '../../engines/pdfBatch2Engine';

interface QueuedImage {
  id: string;
  file: File;
  previewUrl: string;
}

export const JpgToPdfTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [items, setItems] = useState<QueuedImage[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [pageSize, setPageSize] = useState<JpgToPdfOptions['pageSize']>('a4');
  const [orientation, setOrientation] = useState<JpgToPdfOptions['orientation']>('auto');
  const [margin, setMargin] = useState<JpgToPdfOptions['margin']>('small');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<JpgToPdfResult | null>(null);

  useEffect(() => {
    return () => {
      items.forEach((i) => URL.revokeObjectURL(i.previewUrl));
    };
  }, []);

  const addImages = (fileList: FileList | File[]) => {
    setError(null);
    setResult(null);
    const valid = Array.from(fileList).filter((f) =>
      /\.(jpe?g|png|webp|bmp)$/i.test(f.name) || f.type.startsWith('image/'),
    );
    if (valid.length === 0) {
      setError('Please upload valid JPG, PNG, or WebP images.');
      return;
    }
    const next: QueuedImage[] = valid.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setItems((prev) => [...prev, ...next]);
  };

  const moveItem = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    setResult(null);
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const removeItem = (id: string) => {
    setResult(null);
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const handleBuildPdf = async () => {
    if (items.length === 0) {
      setError('Upload at least one image first.');
      return;
    }
    setProcessing(true);
    setError(null);
    try {
      const res = await jpgToPdfReal(
        items.map((i) => i.file),
        { pageSize, orientation, margin },
      );
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build PDF from images.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files?.length) addImages(e.dataTransfer.files);
        }}
        className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center transition-colors hover:border-[#0A1633]/40"
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) addImages(e.target.files);
            e.target.value = '';
          }}
        />
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0A1633] text-[#C9A227]">
          <Upload className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-[#0A1633]">
          {items.length === 0 ? 'Upload JPG / PNG Images to Combine into PDF' : 'Add More Images'}
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Select multiple photos, drag to arrange page order, choose page size & margins, and download your PDF.
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#142652]"
        >
          <FilePlus2 className="h-4 w-4 text-[#C9A227]" />
          Select Images
        </button>
      </div>

      {items.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-3 border-b border-slate-100 pb-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">Page Size</label>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(e.target.value as JpgToPdfOptions['pageSize']);
                  setResult(null);
                }}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0A1633]"
              >
                <option value="a4">A4 (Standard)</option>
                <option value="letter">US Letter</option>
                <option value="fit">Fit to Image Size</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">Orientation</label>
              <select
                value={orientation}
                disabled={pageSize === 'fit'}
                onChange={(e) => {
                  setOrientation(e.target.value as JpgToPdfOptions['orientation']);
                  setResult(null);
                }}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0A1633] disabled:opacity-50"
              >
                <option value="auto">Auto (Match Image)</option>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">Margin</label>
              <select
                value={margin}
                onChange={(e) => {
                  setMargin(e.target.value as JpgToPdfOptions['margin']);
                  setResult(null);
                }}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0A1633]"
              >
                <option value="none">No Margin (Full Bleed)</option>
                <option value="small">Small Margin</option>
                <option value="medium">Medium Margin</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-[#0A1633] tabular-nums">
              Page Order ({items.length} {items.length === 1 ? 'image' : 'images'})
            </h4>
            <button
              type="button"
              onClick={() => {
                items.forEach((i) => URL.revokeObjectURL(i.previewUrl));
                setItems([]);
                setResult(null);
              }}
              className="text-xs font-semibold text-slate-500 hover:text-rose-600"
            >
              Clear All
            </button>
          </div>

          <ul className="divide-y divide-slate-100">
            {items.map((item, idx) => (
              <li
                key={item.id}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverIndex(idx);
                }}
                onDragEnd={() => {
                  if (dragIndex !== null && dragOverIndex !== null && dragIndex !== dragOverIndex) {
                    moveItem(dragIndex, dragOverIndex);
                  }
                  setDragIndex(null);
                  setDragOverIndex(null);
                }}
                className={`flex items-center justify-between gap-3 py-3 px-2 rounded-xl cursor-grab active:cursor-grabbing ${
                  dragOverIndex === idx && dragIndex !== idx ? 'bg-[#7C3AED]/10' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <GripVertical className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0A1633] text-xs font-bold text-[#C9A227] tabular-nums">
                    {idx + 1}
                  </span>
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 object-cover bg-slate-100"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{item.file.name}</p>
                    <p className="text-xs text-slate-500 tabular-nums">{formatFileSize(item.file.size)}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label="Move up"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, idx - 1)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(idx, idx + 1)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Remove image"
                    onClick={() => removeItem(item.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#0A1633] hover:bg-slate-50"
            >
              <FilePlus2 className="h-4 w-4" />
              Add More Images
            </button>

            <button
              type="button"
              disabled={processing}
              onClick={handleBuildPdf}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  Creating PDF...
                </>
              ) : (
                <>
                  <Images className="h-4 w-4 text-[#C9A227]" />
                  Convert {items.length} {items.length === 1 ? 'Image' : 'Images'} to PDF
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      {result && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              <div>
                <h4 className="text-base font-bold text-[#0A1633]">PDF Ready to Download</h4>
                <p className="text-sm text-slate-700 tabular-nums">
                  {result.filename} &middot; <strong>{result.pageCount} pages</strong> &middot;{' '}
                  {formatFileSize(result.totalBytes)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerBlobDownload(result.blob, result.filename)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C9A227] px-5 py-2.5 text-sm font-bold text-[#0A1633] hover:bg-[#b8921f]"
            >
              <Download className="h-4 w-4" />
              Download PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
