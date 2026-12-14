import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FilePenLine,
  Loader2,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {
  formatFileSize,
  readPdfMetadataPro,
  renderPdfThumbnails,
  triggerBlobDownload,
  writePdfMetadataPro,
  type UpdatePdfMetadataResult,
} from '../../engines/pdfBatch17Engine';

export const PdfMetadataEditorTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [subject, setSubject] = useState('');
  const [keywords, setKeywords] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UpdatePdfMetadataResult | null>(null);

  const loadPdf = async (selected: File | undefined) => {
    if (!selected) return;
    setError(null);
    setResult(null);
    try {
      const meta = await readPdfMetadataPro(selected);
      setFile(selected);
      setPageCount(meta.pageCount);
      setTitle(meta.title);
      setAuthor(meta.author);
      setSubject(meta.subject);
      setKeywords(meta.keywords);
      try {
        const rendered = await renderPdfThumbnails(selected, 1, 0.38);
        setThumbUrl(rendered.previews[0]?.dataUrl || null);
      } catch {
        setThumbUrl(null);
      }
    } catch {
      setError('Could not read metadata from this PDF. Make sure it is a valid PDF file.');
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleSave = async () => {
    if (!file) {
      setError('Upload a PDF file first.');
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const res = await writePdfMetadataPro(file, { title, author, subject, keywords });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update metadata.');
    } finally {
      setIsProcessing(false);
    }
  };

  const clearFields = () => {
    setTitle('');
    setAuthor('');
    setSubject('');
    setKeywords('');
    setResult(null);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={(e) => void loadPdf(e.target.files?.[0])}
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
          void loadPdf(e.dataTransfer.files?.[0]);
        }}
        className="rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3]/75 hover:border-[#7C3AED]/60 p-7 text-center cursor-pointer transition-colors"
      >
        <div className="w-12 h-12 mx-auto rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
          <Upload className="w-6 h-6" />
        </div>
        <p className="mt-3 font-display font-bold text-base text-[#0A1633]">
          {file ? `${file.name} (${pageCount} pages)` : 'Drop a PDF file here or click to upload'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Inspect existing Title, Author, Subject, and Keywords and write clean metadata directly into the PDF
        </p>
      </div>

      {file && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
          {thumbUrl && (
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 text-center">
              <img src={thumbUrl} alt="Page 1 thumbnail" className="mx-auto max-h-48 rounded bg-white border border-[#0A1633]/10" />
              <p className="mt-2 text-xs font-semibold text-[#0A1633]/75">{pageCount} page(s)</p>
            </div>
          )}

          <div className={`${thumbUrl ? 'md:col-span-2' : 'md:col-span-3'} rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3`}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-[#0A1633]">PDF Properties</p>
              <button
                type="button"
                onClick={clearFields}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-sm">
                <span className="font-semibold text-[#0A1633]">Document Title</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setResult(null);
                  }}
                  placeholder="Annual Report 2026"
                  className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                />
              </label>

              <label className="block text-sm">
                <span className="font-semibold text-[#0A1633]">Author</span>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => {
                    setAuthor(e.target.value);
                    setResult(null);
                  }}
                  placeholder="Alex Rivera"
                  className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                />
              </label>

              <label className="block text-sm sm:col-span-2">
                <span className="font-semibold text-[#0A1633]">Subject</span>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    setResult(null);
                  }}
                  placeholder="Quarterly summary & financial review"
                  className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                />
              </label>

              <label className="block text-sm sm:col-span-2">
                <span className="font-semibold text-[#0A1633]">Keywords (comma-separated)</span>
                <input
                  type="text"
                  value={keywords}
                  onChange={(e) => {
                    setKeywords(e.target.value);
                    setResult(null);
                  }}
                  placeholder="finance, report, 2026"
                  className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={!file || isProcessing}
        onClick={() => void handleSave()}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer transition-colors"
      >
        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <FilePenLine className="w-4 h-4 text-[#E5C158]" />}
        <span>{isProcessing ? 'Updating Metadata...' : 'Save Metadata & Export PDF'}</span>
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
                Updated PDF properties • {result.pageCount} page(s) ({formatFileSize(result.totalBytes)})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => triggerBlobDownload(result.blob, result.filename)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Updated PDF</span>
          </button>
        </div>
      )}
    </div>
  );
};
