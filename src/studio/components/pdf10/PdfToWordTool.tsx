import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileOutput,
  FileText,
  Loader2,
  Upload,
} from 'lucide-react';
import {
  formatFileSize,
  pdfToWordReal,
  PdfToWordResult,
  triggerBlobDownload,
} from '../../engines/pdfBatch2Engine';

export const PdfToWordTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfToWordResult | null>(null);

  const selectFile = (incoming: File) => {
    setError(null);
    setResult(null);
    if (incoming.type !== 'application/pdf' && !incoming.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a valid PDF (.pdf) document.');
      return;
    }
    setFile(incoming);
  };

  const handleConvert = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setProgress(null);
    try {
      const res = await pdfToWordReal(file, (current, total) => setProgress({ current, total }));
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF to Word conversion failed.');
    } finally {
      setProcessing(false);
      setProgress(null);
    }
  };

  return (
    <div className="space-y-6">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) selectFile(f);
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
            if (f) selectFile(f);
            e.target.value = '';
          }}
        />
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0A1633] text-[#C9A227]">
          <Upload className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-[#0A1633]">
          {file ? file.name : 'Upload PDF to Convert to Word (.DOCX)'}
        </h3>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          {file
            ? `${formatFileSize(file.size)} · Ready to extract headings, paragraphs & page breaks`
            : 'Convert PDF documents into editable Microsoft Word (.docx) files with text structure preserved.'}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0A1633] hover:bg-slate-50"
          >
            <FileText className="h-4 w-4 text-[#7C3AED]" />
            {file ? 'Choose Another PDF' : 'Select PDF File'}
          </button>

          {file && (
            <button
              type="button"
              disabled={processing}
              onClick={handleConvert}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  {progress ? `Converting page ${progress.current}/${progress.total}...` : 'Converting...'}
                </>
              ) : (
                <>
                  <FileOutput className="h-4 w-4 text-[#C9A227]" />
                  Convert to Word (.DOCX)
                </>
              )}
            </button>
          )}
        </div>
      </div>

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
                <h4 className="text-base font-bold text-[#0A1633]">Word Document Ready</h4>
                <p className="text-sm text-slate-700 tabular-nums">
                  {result.filename} &middot; {result.pageCount} {result.pageCount === 1 ? 'page' : 'pages'} &middot;{' '}
                  {result.wordCount.toLocaleString()} words &middot; {formatFileSize(result.blob.size)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerBlobDownload(result.blob, result.filename)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C9A227] px-5 py-2.5 text-sm font-bold text-[#0A1633] hover:bg-[#b8921f]"
            >
              <Download className="h-4 w-4" />
              Download .DOCX
            </button>
          </div>

          {result.previewText && (
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Extracted Text Preview
              </p>
              <pre className="mt-2 max-h-48 overflow-y-auto whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700">
                {result.previewText}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
