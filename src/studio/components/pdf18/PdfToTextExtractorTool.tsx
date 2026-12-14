import React, { useRef, useState } from 'react';
import {
  AlignLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Loader2,
  Upload,
} from 'lucide-react';
import {
  extractPdfToTextPro,
  formatFileSize,
  renderPdfThumbnails,
  triggerBlobDownload,
  type PdfToTextResult,
} from '../../engines/pdfBatch18Engine';

export const PdfToTextExtractorTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [includePageHeaders, setIncludePageHeaders] = useState(true);
  const [progress, setProgress] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<PdfToTextResult | null>(null);

  const runExtraction = async (selected: File, withHeaders: boolean) => {
    setError(null);
    setIsProcessing(true);
    setProgress('Extracting text with PDF.js...');
    try {
      const res = await extractPdfToTextPro(selected, withHeaders, (cur, total) => {
        setProgress(`Reading page ${cur} of ${total}...`);
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to extract text from PDF.');
    } finally {
      setProgress(null);
      setIsProcessing(false);
    }
  };

  const handleFile = async (selected: File | undefined) => {
    if (!selected) return;
    setFile(selected);
    setResult(null);
    setError(null);
    try {
      const thumbs = await renderPdfThumbnails(selected, 1, 0.36);
      setThumbUrl(thumbs.previews[0]?.dataUrl || null);
    } catch {
      setThumbUrl(null);
    }
    if (inputRef.current) inputRef.current.value = '';
    await runExtraction(selected, includePageHeaders);
  };

  const handleCopy = async () => {
    if (!result?.fullText) return;
    try {
      await navigator.clipboard.writeText(result.fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Clipboard access was blocked by the browser.');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={(e) => void handleFile(e.target.files?.[0])}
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
          void handleFile(e.dataTransfer.files?.[0]);
        }}
        className="rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3]/75 hover:border-[#7C3AED]/60 p-7 text-center cursor-pointer transition-colors"
      >
        <div className="w-12 h-12 mx-auto rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
          <Upload className="w-6 h-6" />
        </div>
        <p className="mt-3 font-display font-bold text-base text-[#0A1633]">
          {file ? `${file.name} (${formatFileSize(file.size)})` : 'Drop a PDF file here or click to extract text'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Extracts selectable text across every page directly in your browser using PDF.js
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 text-sm text-[#0A1633] cursor-pointer">
          <input
            type="checkbox"
            checked={includePageHeaders}
            onChange={(e) => {
              const checked = e.target.checked;
              setIncludePageHeaders(checked);
              if (file) void runExtraction(file, checked);
            }}
            className="accent-[#7C3AED]"
          />
          <span className="font-medium">Include page headers (=== Page N ===)</span>
        </label>

        {file && (
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => void runExtraction(file, includePageHeaders)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white text-xs font-semibold cursor-pointer"
          >
            {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <AlignLeft className="w-4 h-4 text-[#E5C158]" />}
            <span>{progress || 'Re-Extract Text'}</span>
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      {result && (
        <div className="rounded-xl border border-[#7C3AED]/25 bg-[#FAF8F3] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {thumbUrl && (
                <img
                  src={thumbUrl}
                  alt="PDF Page 1"
                  className="w-11 h-14 object-contain rounded border border-[#0A1633]/15 bg-white shrink-0"
                />
              )}
              <div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                  <p className="text-sm font-bold text-[#0A1633]">{result.filename}</p>
                </div>
                <p className="text-xs text-[#0A1633]/70 tabular-nums">
                  {result.pageCount} page(s) • {result.wordCount.toLocaleString()} words • {result.charCount.toLocaleString()} chars
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 bg-white hover:bg-gray-50 text-[#0A1633] font-semibold text-xs cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied!' : 'Copy Text'}</span>
              </button>
              <button
                type="button"
                onClick={() => triggerBlobDownload(result.blob, result.filename)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download .TXT</span>
              </button>
            </div>
          </div>

          <textarea
            readOnly
            rows={12}
            value={result.fullText}
            aria-label="Extracted PDF text"
            className="w-full p-3.5 rounded-xl border border-[#0A1633]/15 bg-white text-sm text-[#0A1633] font-mono leading-relaxed"
          />
        </div>
      )}
    </div>
  );
};
