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
  triggerBlobDownload,
  wordToPdfReal,
  WordToPdfResult,
} from '../../engines/pdfBatch2Engine';

export const WordToPdfTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WordToPdfResult | null>(null);

  const selectFile = (incoming: File) => {
    setError(null);
    setResult(null);
    const lower = incoming.name.toLowerCase();
    if (!lower.endsWith('.docx')) {
      setError('Please upload a Microsoft Word (.docx) document.');
      return;
    }
    setFile(incoming);
  };

  const handleConvert = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    try {
      const res = await wordToPdfReal(file);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Word to PDF conversion failed.');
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
          if (f) selectFile(f);
        }}
        className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center transition-colors hover:border-[#0A1633]/40"
      >
        <input
          ref={inputRef}
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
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
          {file ? file.name : 'Upload Word (.DOCX) to Convert to PDF'}
        </h3>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          {file
            ? `${formatFileSize(file.size)} · Preserves headings, lists, bold styling & A4 pagination`
            : 'Turn any .docx document into a clean, print-ready A4 PDF in seconds.'}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0A1633] hover:bg-slate-50"
          >
            <FileText className="h-4 w-4 text-[#7C3AED]" />
            {file ? 'Choose Another .DOCX' : 'Select Word File (.DOCX)'}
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
                  Generating PDF...
                </>
              ) : (
                <>
                  <FileOutput className="h-4 w-4 text-[#C9A227]" />
                  Convert to PDF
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
                <h4 className="text-base font-bold text-[#0A1633]">PDF Document Ready</h4>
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
              Download PDF
            </button>
          </div>

          {result.previewText && (
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Converted Content Preview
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
