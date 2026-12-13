import React, { useRef, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Scissors,
  Upload,
} from 'lucide-react';
import {
  formatFileSize,
  PdfPagePreview,
  renderPdfThumbnails,
  splitPdfReal,
  SplitPdfResult,
  triggerBlobDownload,
} from '../../engines/pdfBatch2Engine';

export const SplitPdfTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [previews, setPreviews] = useState<PdfPagePreview[]>([]);
  const [loadingPreviews, setLoadingPreviews] = useState(false);
  const [mode, setMode] = useState<'ranges' | 'each-page'>('ranges');
  const [rangesText, setRangesText] = useState('1-2');
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SplitPdfResult | null>(null);

  const loadFile = async (incoming: File) => {
    setError(null);
    setResult(null);
    if (incoming.type !== 'application/pdf' && !incoming.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a valid PDF (.pdf) document.');
      return;
    }
    setFile(incoming);
    setLoadingPreviews(true);
    setPreviews([]);
    setSelectedPages([]);
    try {
      const { totalPages: count, previews: thumbs } = await renderPdfThumbnails(incoming, 24, 0.4);
      setTotalPages(count);
      setPreviews(thumbs);
      if (count >= 4) {
        const mid = Math.ceil(count / 2);
        setRangesText(`1-${mid}, ${mid + 1}-${count}`);
      } else if (count >= 2) {
        setRangesText(`1, 2${count > 2 ? `-${count}` : ''}`);
      } else {
        setRangesText('1');
      }
    } catch {
      setError('Could not preview this PDF. Make sure it is not password-locked or corrupted.');
      setFile(null);
    } finally {
      setLoadingPreviews(false);
    }
  };

  const togglePageSelection = (pageNumber: number) => {
    setMode('ranges');
    setResult(null);
    setSelectedPages((prev) => {
      const next = prev.includes(pageNumber)
        ? prev.filter((p) => p !== pageNumber)
        : [...prev, pageNumber].sort((a, b) => a - b);
      if (next.length > 0) {
        // Compress consecutive runs into range syntax like 1-3, 5
        const parts: string[] = [];
        let start = next[0];
        let end = next[0];
        for (let i = 1; i < next.length; i += 1) {
          if (next[i] === end + 1) {
            end = next[i];
          } else {
            parts.push(start === end ? `${start}` : `${start}-${end}`);
            start = next[i];
            end = next[i];
          }
        }
        parts.push(start === end ? `${start}` : `${start}-${end}`);
        setRangesText(parts.join(', '));
      }
      return next;
    });
  };

  const handleSplit = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    try {
      const res = await splitPdfReal(file, mode, rangesText);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to split PDF.');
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
          const f = e.dataTransfer.files?.[0];
          if (f) void loadFile(f);
        }}
        className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center transition-colors hover:border-[#0A1633]/40"
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void loadFile(f);
            e.target.value = '';
          }}
        />
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0A1633] text-[#C9A227]">
          <Upload className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-[#0A1633]">
          {file ? file.name : 'Upload a PDF to Split'}
        </h3>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          {file
            ? `${totalPages} ${totalPages === 1 ? 'page' : 'pages'} · ${formatFileSize(file.size)}`
            : 'Extract specific page ranges (e.g. 1-3, 5) or burst every page into separate PDFs in a ZIP.'}
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#142652]"
        >
          <FileText className="h-4 w-4 text-[#C9A227]" />
          {file ? 'Choose Another PDF' : 'Select PDF File'}
        </button>
      </div>

      {loadingPreviews && (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          <Loader2 className="h-4 w-4 animate-spin text-[#7C3AED]" />
          Rendering page previews...
        </div>
      )}

      {file && !loadingPreviews && totalPages > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setMode('ranges');
                setResult(null);
              }}
              className={`rounded-xl border p-4 text-left transition-colors ${
                mode === 'ranges'
                  ? 'border-[#0A1633] bg-[#0A1633]/5'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-bold text-[#0A1633]">Split by Page Ranges</p>
              <p className="mt-0.5 text-xs text-slate-600">
                Create one PDF per range group (example: 1-3, 5).
              </p>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('each-page');
                setResult(null);
              }}
              className={`rounded-xl border p-4 text-left transition-colors ${
                mode === 'each-page'
                  ? 'border-[#0A1633] bg-[#0A1633]/5'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-bold text-[#0A1633]">Extract Every Page</p>
              <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
                Split all {totalPages} pages into individual 1-page PDFs inside a ZIP.
              </p>
            </button>
          </div>

          {mode === 'ranges' && (
            <div>
              <label htmlFor="split-ranges-input" className="block text-sm font-semibold text-[#0A1633]">
                Page Ranges (comma-separated, 1 to {totalPages})
              </label>
              <input
                id="split-ranges-input"
                type="text"
                value={rangesText}
                onChange={(e) => {
                  setRangesText(e.target.value);
                  setResult(null);
                }}
                placeholder="e.g. 1-3, 5, 7-9"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-900 focus:border-[#7C3AED] focus:outline-none"
              />
              <p className="mt-1 text-xs text-slate-500">
                Tip: Click page thumbnails below to build ranges automatically, or type ranges directly.
              </p>
            </div>
          )}

          {previews.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Page Preview {totalPages > previews.length ? `(Showing first ${previews.length} of ${totalPages})` : ''}
              </p>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
                {previews.map((p) => {
                  const isSelected = selectedPages.includes(p.pageNumber);
                  return (
                    <button
                      key={p.pageNumber}
                      type="button"
                      onClick={() => togglePageSelection(p.pageNumber)}
                      className={`group rounded-xl border p-2 text-center transition-all ${
                        isSelected
                          ? 'border-[#7C3AED] bg-[#7C3AED]/10 ring-2 ring-[#7C3AED]/30'
                          : 'border-slate-200 bg-slate-50 hover:border-[#0A1633]/40'
                      }`}
                    >
                      <img
                        src={p.dataUrl}
                        alt={`Page ${p.pageNumber}`}
                        className="mx-auto aspect-[3/4] w-full rounded-md object-contain bg-white"
                      />
                      <span className="mt-1.5 block text-xs font-bold text-[#0A1633] tabular-nums">
                        Page {p.pageNumber}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={processing}
              onClick={handleSplit}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  Splitting PDF...
                </>
              ) : (
                <>
                  <Scissors className="h-4 w-4 text-[#C9A227]" />
                  Split PDF Now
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
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              <div>
                <h4 className="text-base font-bold text-[#0A1633]">
                  Split Complete ({result.parts.length} {result.parts.length === 1 ? 'PDF' : 'PDFs'})
                </h4>
                <p className="text-sm text-slate-700 tabular-nums">
                  Archive ready: {result.zipFilename} ({formatFileSize(result.zipBlob.size)})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerBlobDownload(result.zipBlob, result.zipFilename)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C9A227] px-5 py-2.5 text-sm font-bold text-[#0A1633] hover:bg-[#b8921f]"
            >
              <Archive className="h-4 w-4" />
              Download All as ZIP
            </button>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {result.parts.map((part) => (
              <div
                key={part.name}
                className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200/80 bg-white px-4 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#0A1633]">{part.name}</p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {part.pagesLabel} &middot; {formatFileSize(part.bytes)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => triggerBlobDownload(part.blob, part.name)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0A1633] hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  PDF
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
