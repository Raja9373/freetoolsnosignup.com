import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Upload,
} from 'lucide-react';
import {
  convertPdfToDocxPro,
  formatFileSize,
  renderPdfThumbnails,
  triggerBlobDownload,
  type PdfToDocxProResult,
} from '../../engines/pdfBatch18Engine';

export const PdfToWordConverterTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfToDocxProResult | null>(null);

  const loadPdf = async (selected: File | undefined) => {
    if (!selected) return;
    setError(null);
    setResult(null);
    setFile(selected);
    try {
      const rendered = await renderPdfThumbnails(selected, 1, 0.4);
      setThumbUrl(rendered.previews[0]?.dataUrl || null);
    } catch {
      setThumbUrl(null);
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleConvert = async () => {
    if (!file) {
      setError('Upload a PDF file first.');
      return;
    }
    setError(null);
    setIsProcessing(true);
    setProgress('Analyzing PDF paragraphs & headings...');
    try {
      const res = await convertPdfToDocxPro(file, (cur, total) => {
        setProgress(`Converting page ${cur} of ${total}...`);
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF to Word conversion failed.');
    } finally {
      setProgress(null);
      setIsProcessing(false);
    }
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
          {file ? `${file.name} (${formatFileSize(file.size)})` : 'Drop a PDF file here or click to upload'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Rebuilds headings, body paragraphs, and page breaks into an editable Microsoft Word (.docx) file
        </p>
      </div>

      {file && thumbUrl && (
        <div className="flex items-center gap-4 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
          <img src={thumbUrl} alt="PDF Page 1 Preview" className="w-14 h-20 object-contain rounded border border-[#0A1633]/15 bg-white" />
          <div>
            <p className="text-sm font-bold text-[#0A1633]">{file.name}</p>
            <p className="text-xs text-[#0A1633]/65">Ready to convert to structured .docx document</p>
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={!file || isProcessing}
        onClick={() => void handleConvert()}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer transition-colors"
      >
        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <FileText className="w-4 h-4 text-[#E5C158]" />}
        <span>{progress || 'Convert PDF to Word (.DOCX)'}</span>
      </button>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      {result && (
        <div className="rounded-xl border border-[#7C3AED]/25 bg-[#FAF8F3] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-[#0A1633]">{result.filename}</p>
                <p className="text-xs text-[#0A1633]/70">
                  {result.pageCount} page(s) • {result.paragraphCount} paragraphs • {result.wordCount.toLocaleString()} words ({formatFileSize(result.blob.size)})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerBlobDownload(result.blob, result.filename)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Word (.DOCX)</span>
            </button>
          </div>

          {result.previewText && (
            <div className="rounded-xl border border-[#0A1633]/10 bg-white p-4 max-h-56 overflow-y-auto text-xs text-[#0A1633]/85 whitespace-pre-wrap leading-relaxed">
              {result.previewText}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
