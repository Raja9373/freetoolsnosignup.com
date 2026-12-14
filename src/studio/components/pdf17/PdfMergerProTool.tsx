import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FilePlus2,
  GripVertical,
  Layers,
  Loader2,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  formatFileSize,
  inspectPdfFile,
  mergePdfsWithMeta,
  renderPdfThumbnails,
  triggerBlobDownload,
  type MergePdfsProResult,
} from '../../engines/pdfBatch17Engine';

interface QueuedPdf {
  id: string;
  file: File;
  pageCount: number;
  thumbUrl: string | null;
}

export const PdfMergerProTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<QueuedPdf[]>([]);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MergePdfsProResult | null>(null);

  const appendFiles = async (incoming: FileList | null) => {
    if (!incoming || !incoming.length) return;
    setError(null);
    setResult(null);
    setIsLoadingFiles(true);

    try {
      const added: QueuedPdf[] = [];
      for (const file of Array.from(incoming)) {
        if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') continue;
        const info = await inspectPdfFile(file).catch(() => ({ pageCount: 1, isEncrypted: false, fileSize: file.size }));
        let thumbUrl: string | null = null;
        try {
          const thumbs = await renderPdfThumbnails(file, 1, 0.25);
          thumbUrl = thumbs.previews[0]?.dataUrl || null;
        } catch {
          thumbUrl = null;
        }
        added.push({
          id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          pageCount: info.pageCount || 1,
          thumbUrl,
        });
      }
      if (!added.length) {
        setError('Please select valid PDF (.pdf) files.');
      } else {
        setItems((prev) => [...prev, ...added]);
      }
    } finally {
      setIsLoadingFiles(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const moveItem = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    setItems((prev) => {
      const next = [...prev];
      const [picked] = next.splice(from, 1);
      next.splice(to, 0, picked);
      return next;
    });
    setResult(null);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
    setResult(null);
  };

  const handleMerge = async () => {
    if (items.length < 2) {
      setError('Add at least 2 PDF files to merge.');
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const res = await mergePdfsWithMeta(items.map((i) => i.file));
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to merge PDFs.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setItems([]);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const totalInputPages = items.reduce((sum, i) => sum + i.pageCount, 0);

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        onChange={(e) => void appendFiles(e.target.files)}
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
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingOver(false);
          void appendFiles(e.dataTransfer.files);
        }}
        className={`rounded-xl border-2 border-dashed p-7 text-center cursor-pointer transition-colors ${
          isDraggingOver
            ? 'border-[#E5C158] bg-[#FAF8F3]'
            : 'border-[#0A1633]/20 bg-[#FAF8F3]/70 hover:border-[#7C3AED]/60'
        }`}
      >
        <div className="w-12 h-12 mx-auto rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
          <FilePlus2 className="w-6 h-6" />
        </div>
        <p className="mt-3 font-display font-bold text-base text-[#0A1633]">
          Drop 2+ PDF files here or click to add PDFs
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Drag rows below to reorder your documents before merging with PDF-lib
        </p>
      </div>

      {isLoadingFiles && (
        <div className="flex items-center gap-2 text-xs text-[#0A1633]/70">
          <Loader2 className="w-4 h-4 animate-spin text-[#7C3AED]" />
          <span>Loading PDF previews...</span>
        </div>
      )}

      {items.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#0A1633]/75">
            <span>
              {items.length} file{items.length === 1 ? '' : 's'} queued • {totalInputPages} total pages
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-[#FAF8F3] border border-[#0A1633]/15 hover:border-[#0A1633]/35 text-[#0A1633] cursor-pointer"
              >
                + Add More PDFs
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#0A1633]/15 hover:bg-gray-50 text-[#0A1633]/70 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          <ul className="space-y-2">
            {items.map((item, idx) => (
              <li
                key={item.id}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragIdx !== null) moveItem(dragIdx, idx);
                  setDragIdx(null);
                }}
                onDragEnd={() => setDragIdx(null)}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors ${
                  dragIdx === idx
                    ? 'border-[#7C3AED] bg-[#7C3AED]/5'
                    : 'border-[#0A1633]/12 bg-[#FAF8F3]/70'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <GripVertical className="w-4 h-4 text-[#0A1633]/40 shrink-0 cursor-grab" />
                  <span className="w-6 h-6 rounded-md bg-[#0A1633] text-[#E5C158] text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  {item.thumbUrl && (
                    <img
                      src={item.thumbUrl}
                      alt={item.file.name}
                      className="w-9 h-12 object-cover rounded border border-[#0A1633]/15 bg-white shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0A1633] truncate">{item.file.name}</p>
                    <p className="text-xs text-[#0A1633]/60 tabular-nums">
                      {item.pageCount} page{item.pageCount === 1 ? '' : 's'} • {formatFileSize(item.file.size)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={`Move ${item.file.name} up`}
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, idx - 1)}
                    className="p-1.5 rounded-lg border border-[#0A1633]/15 bg-white text-[#0A1633] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${item.file.name} down`}
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(idx, idx + 1)}
                    className="p-1.5 rounded-lg border border-[#0A1633]/15 bg-white text-[#0A1633] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${item.file.name}`}
                    onClick={() => removeItem(item.id)}
                    className="p-1.5 rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="button"
        disabled={items.length < 2 || isProcessing}
        onClick={() => void handleMerge()}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer transition-colors"
      >
        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Layers className="w-4 h-4 text-[#E5C158]" />}
        <span>{isProcessing ? 'Merging PDFs...' : 'Merge PDFs Now'}</span>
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
                Merged {result.fileCount} PDFs into {result.totalPages} pages ({formatFileSize(result.totalBytes)})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => triggerBlobDownload(result.blob, result.filename)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Merged PDF</span>
          </button>
        </div>
      )}
    </div>
  );
};
