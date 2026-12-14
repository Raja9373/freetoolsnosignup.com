import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Loader2,
  Table,
  Upload,
} from 'lucide-react';
import {
  convertPdfToExcelPro,
  formatFileSize,
  renderPdfThumbnails,
  triggerBlobDownload,
  type PdfToExcelProResult,
} from '../../engines/pdfBatch18Engine';

export const PdfToExcelConverterTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfToExcelProResult | null>(null);

  const loadPdf = async (selected: File | undefined) => {
    if (!selected) return;
    setError(null);
    setResult(null);
    setFile(selected);
    try {
      const rendered = await renderPdfThumbnails(selected, 1, 0.38);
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
    setProgress('Detecting table rows and columns via PDF.js...');
    try {
      const res = await convertPdfToExcelPro(file, (cur, total) => {
        setProgress(`Extracting page ${cur} of ${total}...`);
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF to Excel conversion failed.');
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
          Detects PDF rows and column gaps via PDF.js and exports a real multi-sheet Excel (.xlsx) workbook with SheetJS
        </p>
      </div>

      {file && thumbUrl && (
        <div className="flex items-center gap-4 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
          <img src={thumbUrl} alt="PDF Page 1" className="w-14 h-20 object-contain rounded border border-[#0A1633]/15 bg-white" />
          <div>
            <p className="text-sm font-bold text-[#0A1633]">{file.name}</p>
            <p className="text-xs text-[#0A1633]/65">Ready to extract tabular data into Excel (.xlsx)</p>
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={!file || isProcessing}
        onClick={() => void handleConvert()}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer transition-colors"
      >
        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Table className="w-4 h-4 text-[#E5C158]" />}
        <span>{progress || 'Extract PDF Tables to Excel (.XLSX)'}</span>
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
                  {result.pageCount} sheet(s) • {result.totalRows} rows • up to {result.maxCols} columns ({formatFileSize(result.blob.size)})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerBlobDownload(result.blob, result.filename)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Excel (.XLSX)</span>
            </button>
          </div>

          {result.previewRows.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-[#0A1633]/12 bg-white">
              <table className="w-full text-xs text-left border-collapse">
                <tbody>
                  {result.previewRows.map((row, rIdx) => (
                    <tr key={rIdx} className={rIdx === 0 ? 'bg-[#0A1633] text-[#E5C158] font-bold' : rIdx % 2 === 1 ? 'bg-[#FAF8F3]' : 'bg-white'}>
                      {Array.from({ length: result.maxCols }, (_, cIdx) => (
                        <td key={cIdx} className="px-2.5 py-1.5 border border-[#0A1633]/10 whitespace-nowrap">
                          {row[cIdx] || ''}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
