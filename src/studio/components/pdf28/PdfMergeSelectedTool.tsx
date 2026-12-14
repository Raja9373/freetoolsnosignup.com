import React, { useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { ArrowDown, ArrowUp, Download, Files, Trash2, Upload } from 'lucide-react';
import {
  downloadPdfBytes,
  formatBytes,
  parsePageRanges,
  renderPdfPageToCanvas,
} from './pdf28Export';

interface PdfMergeFile {
  id: string;
  name: string;
  size: number;
  bytes: Uint8Array;
  pageCount: number;
  rangeInput: string;
  thumbUrl: string;
}

export const PdfMergeSelectedTool: React.FC = () => {
  const [files, setFiles] = useState<PdfMergeFile[]>([]);
  const [merging, setMerging] = useState(false);
  const [lastMergedInfo, setLastMergedInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length === 0) return;
    setError(null);
    const remainingSlots = Math.max(0, 5 - files.length);
    const toLoad = picked.slice(0, remainingSlots);
    if (picked.length > remainingSlots) {
      setError('You can merge up to 5 PDF files at once. Extra files were skipped.');
    }

    const loaded: PdfMergeFile[] = [];
    for (const file of toLoad) {
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const doc = await PDFDocument.load(bytes);
        const pageCount = doc.getPageCount();
        let thumbUrl = '';
        try {
          const rendered = await renderPdfPageToCanvas(bytes, 1, 0.35);
          thumbUrl = rendered.dataUrl;
        } catch {
          thumbUrl = '';
        }
        loaded.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          size: file.size,
          bytes,
          pageCount,
          rangeInput: pageCount > 1 ? `1-${pageCount}` : '1',
          thumbUrl,
        });
      } catch {
        setError(`Could not read PDF: ${file.name}`);
      }
    }

    setFiles((prev) => [...prev, ...loaded]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const updateRange = (id: string, value: string) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, rangeInput: value } : f)));
  };

  const moveFile = (idx: number, delta: -1 | 1) => {
    setFiles((prev) => {
      const next = [...prev];
      const target = idx + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const clearAll = () => {
    setFiles([]);
    setLastMergedInfo(null);
    setError(null);
  };

  const totalSelectedPages = files.reduce(
    (sum, f) => sum + parsePageRanges(f.rangeInput, f.pageCount).length,
    0,
  );

  const handleMerge = async () => {
    if (files.length < 2 || totalSelectedPages === 0) return;
    setMerging(true);
    setError(null);
    try {
      const outDoc = await PDFDocument.create();
      let addedCount = 0;

      for (const f of files) {
        const pagesToCopy = parsePageRanges(f.rangeInput, f.pageCount);
        if (pagesToCopy.length === 0) continue;
        const srcDoc = await PDFDocument.load(f.bytes);
        const copied = await outDoc.copyPages(
          srcDoc,
          pagesToCopy.map((p) => p - 1),
        );
        copied.forEach((p) => {
          outDoc.addPage(p);
          addedCount += 1;
        });
      }

      if (addedCount === 0) {
        setError('No valid pages selected across uploaded PDFs.');
        return;
      }

      const outBytes = await outDoc.save();
      setLastMergedInfo(`${addedCount} pages merged (${formatBytes(outBytes.byteLength)})`);
      downloadPdfBytes('merged-selected-pages.pdf', outBytes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to merge selected PDF pages.');
    } finally {
      setMerging(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        multiple
        aria-label="Upload 2 to 5 PDF Files"
        onChange={(e) => void handleFilesChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {files.length > 0
              ? `${files.length} / 5 PDF Files Loaded (${totalSelectedPages} Selected Pages)`
              : 'Upload 2–5 PDF Files & Pick Exact Page Ranges to Merge'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Specify ranges like &ldquo;1-2&rdquo; or &ldquo;1, 3&rdquo; per PDF, reorder files Up/Down, and merge via pdf-lib.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={files.length >= 5}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{files.length > 0 ? 'Add PDFs' : 'Upload PDFs (2–5)'}</span>
          </button>
          {files.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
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

      {files.length > 0 && (
        <div className="space-y-4">
          <div data-testid="pms-list" className="space-y-3">
            {files.map((f, idx) => {
              const parsed = parsePageRanges(f.rangeInput, f.pageCount);
              return (
                <div
                  key={f.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-[#0A1633] text-[#E5C158] text-xs font-extrabold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    {f.thumbUrl && (
                      <img
                        src={f.thumbUrl}
                        alt={`${f.name} page 1 preview`}
                        className="w-11 h-14 object-contain rounded border border-[#0A1633]/15 bg-white shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#0A1633] truncate">{f.name}</p>
                      <p className="text-[11px] font-mono text-[#0A1633]/65">
                        {f.pageCount} page{f.pageCount === 1 ? '' : 's'} · {formatBytes(f.size)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A1633]">
                      <span>Pages:</span>
                      <input
                        type="text"
                        aria-label={`Selected pages for ${f.name}`}
                        value={f.rangeInput}
                        onChange={(e) => updateRange(f.id, e.target.value)}
                        placeholder={`1-${f.pageCount}`}
                        className="w-28 rounded-lg border border-[#0A1633]/20 bg-white px-2.5 py-1.5 text-xs font-mono font-bold text-[#0A1633]"
                      />
                      <span className="text-[11px] font-mono text-[#7C3AED]">
                        ({parsed.length} sel)
                      </span>
                    </label>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Move ${f.name} up`}
                        disabled={idx === 0}
                        onClick={() => moveFile(idx, -1)}
                        className="p-2 rounded-lg border border-[#0A1633]/15 bg-white disabled:opacity-35 text-[#0A1633] cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${f.name} down`}
                        disabled={idx === files.length - 1}
                        onClick={() => moveFile(idx, 1)}
                        className="p-2 rounded-lg border border-[#0A1633]/15 bg-white disabled:opacity-35 text-[#0A1633] cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${f.name}`}
                        onClick={() => removeFile(f.id)}
                        className="p-2 rounded-lg border border-[#0A1633]/15 bg-white text-[#0A1633]/70 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#0A1633] text-white p-4">
            <div className="flex items-center gap-2 text-xs">
              <Files className="w-4 h-4 text-[#E5C158]" />
              <span data-testid="pms-summary">
                {files.length < 2
                  ? 'Upload at least 2 PDF files to merge selected pages.'
                  : `Ready to merge ${totalSelectedPages} selected pages from ${files.length} PDFs.`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => void handleMerge()}
              disabled={files.length < 2 || totalSelectedPages === 0 || merging}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{merging ? 'Merging PDFs...' : 'Merge & Download PDF'}</span>
            </button>
          </div>

          {lastMergedInfo && (
            <p className="text-xs font-semibold text-[#16A34A]">Last merged output: {lastMergedInfo}</p>
          )}
        </div>
      )}
    </div>
  );
};
