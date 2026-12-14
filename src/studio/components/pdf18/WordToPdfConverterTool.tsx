import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileOutput,
  Loader2,
  Upload,
} from 'lucide-react';
import {
  convertDocxToPdfPro,
  formatFileSize,
  renderPdfThumbnails,
  triggerBlobDownload,
  type DocxToPdfProResult,
} from '../../engines/pdfBatch18Engine';

export const WordToPdfConverterTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DocxToPdfProResult | null>(null);
  const [renderedThumb, setRenderedThumb] = useState<string | null>(null);

  const handleFile = (selected: File | undefined) => {
    if (!selected) return;
    setError(null);
    setResult(null);
    setRenderedThumb(null);
    setFile(selected);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleConvert = async () => {
    if (!file) {
      setError('Upload a Word (.docx) file first.');
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const res = await convertDocxToPdfPro(file);
      setResult(res);
      try {
        const outFile = new File([res.blob], res.filename, { type: 'application/pdf' });
        const rendered = await renderPdfThumbnails(outFile, 1, 0.45);
        setRenderedThumb(rendered.previews[0]?.dataUrl || null);
      } catch {
        setRenderedThumb(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Word to PDF conversion failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={inputRef}
        type="file"
        accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={(e) => handleFile(e.target.files?.[0])}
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
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className="rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3]/75 hover:border-[#7C3AED]/60 p-7 text-center cursor-pointer transition-colors"
      >
        <div className="w-12 h-12 mx-auto rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
          <Upload className="w-6 h-6" />
        </div>
        <p className="mt-3 font-display font-bold text-base text-[#0A1633]">
          {file ? `${file.name} (${formatFileSize(file.size)})` : 'Drop a Word (.docx) file here or click to upload'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Parses headings, lists, and paragraphs locally via Mammoth and renders a crisp A4 PDF via PDF-lib
        </p>
      </div>

      <button
        type="button"
        disabled={!file || isProcessing}
        onClick={() => void handleConvert()}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer transition-colors"
      >
        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <FileOutput className="w-4 h-4 text-[#E5C158]" />}
        <span>{isProcessing ? 'Generating PDF...' : 'Convert Word to PDF'}</span>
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
                  {result.pageCount} A4 page(s) • {result.wordCount.toLocaleString()} words ({formatFileSize(result.blob.size)})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerBlobDownload(result.blob, result.filename)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
            {renderedThumb && (
              <div className="rounded-xl border border-[#0A1633]/12 bg-white p-2.5 text-center">
                <img src={renderedThumb} alt="Generated PDF Page 1" className="mx-auto max-h-52 rounded border border-[#0A1633]/10" />
                <span className="mt-1.5 block text-[11px] font-semibold text-[#0A1633]/65">PDF Page 1 Preview</span>
              </div>
            )}
            <div className={`${renderedThumb ? 'md:col-span-2' : 'md:col-span-3'} rounded-xl border border-[#0A1633]/10 bg-white p-4 max-h-56 overflow-y-auto text-xs text-[#0A1633]/85 whitespace-pre-wrap leading-relaxed`}>
              {result.previewText}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
