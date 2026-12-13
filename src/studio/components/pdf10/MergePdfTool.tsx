import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FilePlus2,
  FileText,
  GripVertical,
  Layers,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  formatFileSize,
  inspectPdfFile,
  mergePdfsReal,
  MergePdfResult,
  triggerBlobDownload,
} from '../../engines/pdfBatch2Engine';

interface QueuedPdf {
  id: string;
  file: File;
  pageCount: number | null;
}

export const MergePdfTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [items, setItems] = useState<QueuedPdf[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [isDraggingUpload, setIsDraggingUpload] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MergePdfResult | null>(null);

  const addFiles = async (fileList: FileList | File[]) => {
    setError(null);
    setResult(null);
    const incoming = Array.from(fileList).filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'),
    );
    if (incoming.length === 0) {
      setError('Please select valid PDF (.pdf) files.');
      return;
    }

    const newEntries: QueuedPdf[] = incoming.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      pageCount: null,
    }));

    setItems((prev) => [...prev, ...newEntries]);

    // Inspect page counts asynchronously
    for (const entry of newEntries) {
      try {
        const info = await inspectPdfFile(entry.file);
        setItems((prev) =>
          prev.map((item) => (item.id === entry.id ? { ...item, pageCount: info.pageCount } : item)),
        );
      } catch {
        // Keep null if unreadable until merge validation reports it
      }
    }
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
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleMerge = async () => {
    if (items.length < 2) {
      setError('Add at least 2 PDF files to merge them together.');
      return;
    }
    setProcessing(true);
    setError(null);
    try {
      const merged = await mergePdfsReal(items.map((i) => i.file));
      setResult(merged);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to merge PDFs.');
    } finally {
      setProcessing(false);
    }
  };

  const totalKnownPages = items.reduce((sum, i) => sum + (i.pageCount || 0), 0);
  const totalInputBytes = items.reduce((sum, i) => sum + i.file.size, 0);

  return (
    <div className="space-y-6">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingUpload(true);
        }}
        onDragLeave={() => setIsDraggingUpload(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingUpload(false);
          if (e.dataTransfer.files?.length) {
            void addFiles(e.dataTransfer.files);
          }
        }}
        className={`rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
          isDraggingUpload
            ? 'border-[#7C3AED] bg-[#7C3AED]/5'
            : 'border-slate-300 bg-slate-50/70 hover:border-[#0A1633]/40'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) void addFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0A1633] text-[#C9A227]">
          <Upload className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-[#0A1633]">
          {items.length === 0 ? 'Drop PDF files here to merge' : 'Add more PDF files'}
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Select multiple PDF documents, drag rows to reorder, and combine them into one clean PDF.
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#142652]"
        >
          <FilePlus2 className="h-4 w-4 text-[#C9A227]" />
          Select PDF Files
        </button>
      </div>

      {items.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h4 className="text-base font-bold text-[#0A1633]">
                Merge Order ({items.length} {items.length === 1 ? 'file' : 'files'})
              </h4>
              <p className="text-xs text-slate-500 tabular-nums">
                Drag items to reorder &middot; {totalKnownPages > 0 ? `${totalKnownPages} total pages` : 'Reading pages...'} &middot;{' '}
                {formatFileSize(totalInputBytes)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setItems([]);
                setResult(null);
                setError(null);
              }}
              className="text-xs font-semibold text-slate-500 hover:text-rose-600"
            >
              Clear All
            </button>
          </div>

          <ul className="mt-3 divide-y divide-slate-100">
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
                className={`flex items-center justify-between gap-3 py-3 px-2 rounded-xl transition-colors cursor-grab active:cursor-grabbing ${
                  dragOverIndex === idx && dragIndex !== idx ? 'bg-[#7C3AED]/10' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <GripVertical className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0A1633] text-xs font-bold text-[#C9A227] tabular-nums">
                    {idx + 1}
                  </span>
                  <FileText className="h-5 w-5 shrink-0 text-[#7C3AED]" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{item.file.name}</p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {formatFileSize(item.file.size)}
                      {item.pageCount !== null && ` · ${item.pageCount} ${item.pageCount === 1 ? 'page' : 'pages'}`}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label="Move up"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, idx - 1)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-[#0A1633] disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(idx, idx + 1)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-[#0A1633] disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Remove file"
                    onClick={() => removeItem(item.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0A1633] hover:bg-slate-50"
            >
              <FilePlus2 className="h-4 w-4" />
              Add More PDFs
            </button>

            <button
              type="button"
              disabled={processing || items.length < 2}
              onClick={handleMerge}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  Merging PDFs...
                </>
              ) : (
                <>
                  <Layers className="h-4 w-4 text-[#C9A227]" />
                  Merge {items.length} PDFs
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
                <h4 className="text-base font-bold text-[#0A1633]">Merged PDF Ready</h4>
                <p className="mt-0.5 text-sm text-slate-700 tabular-nums">
                  {result.filename} &middot; <strong>{result.totalPages} pages</strong> combined from {result.fileCount}{' '}
                  files &middot; {formatFileSize(result.totalBytes)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerBlobDownload(result.blob, result.filename)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C9A227] px-5 py-2.5 text-sm font-bold text-[#0A1633] transition-colors hover:bg-[#b8921f]"
            >
              <Download className="h-4 w-4" />
              Download Merged PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
