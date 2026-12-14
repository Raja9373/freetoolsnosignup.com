import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Upload,
} from 'lucide-react';
import {
  convertExcelToPdfPro,
  formatFileSize,
  parseExcelPreviewPro,
  renderPdfThumbnails,
  triggerBlobDownload,
  type ExcelSheetPreview,
  type ExcelToPdfProResult,
} from '../../engines/pdfBatch18Engine';

export const ExcelToPdfConverterTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [sheets, setSheets] = useState<ExcelSheetPreview[]>([]);
  const [orientation, setOrientation] = useState<'landscape' | 'portrait'>('landscape');
  const [fontSize, setFontSize] = useState(9);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExcelToPdfProResult | null>(null);
  const [pdfThumb, setPdfThumb] = useState<string | null>(null);

  const handleFile = async (selected: File | undefined) => {
    if (!selected) return;
    setError(null);
    setResult(null);
    setPdfThumb(null);
    try {
      const parsed = await parseExcelPreviewPro(selected);
      if (parsed.length === 0) {
        setError('This spreadsheet appears to be empty. Upload a valid .xlsx, .xls, or .csv workbook.');
        return;
      }
      setFile(selected);
      setSheets(parsed);
    } catch {
      setError('Could not read Excel workbook. Make sure the file is a valid .xlsx spreadsheet.');
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleConvert = async () => {
    if (!file) {
      setError('Upload an Excel (.xlsx) file first.');
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const res = await convertExcelToPdfPro(file, { orientation, fontSize });
      setResult(res);
      try {
        const outFile = new File([res.blob], res.filename, { type: 'application/pdf' });
        const rendered = await renderPdfThumbnails(outFile, 1, 0.42);
        setPdfThumb(rendered.previews[0]?.dataUrl || null);
      } catch {
        setPdfThumb(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Excel to PDF conversion failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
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
          {file ? `${file.name} (${sheets.length} sheet${sheets.length === 1 ? '' : 's'})` : 'Drop an Excel (.xlsx) file here or click to upload'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Renders worksheets as crisp multi-page PDF tables with headers, zebra rows, and column auto-sizing
        </p>
      </div>

      {sheets.length > 0 && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-sm font-semibold text-[#0A1633] mb-1.5">Page Orientation</span>
              <div className="flex gap-2">
                {(['landscape', 'portrait'] as const).map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => {
                      setOrientation(o);
                      setResult(null);
                    }}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold capitalize border cursor-pointer ${
                      orientation === o
                        ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                        : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>

            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Table Font Size: {fontSize} pt</span>
              <input
                type="range"
                min={7}
                max={12}
                value={fontSize}
                onChange={(e) => {
                  setFontSize(Number(e.target.value));
                  setResult(null);
                }}
                className="mt-2.5 w-full accent-[#7C3AED]"
              />
            </label>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
            <p className="text-xs font-bold text-[#0A1633]">
              Preview — Sheet &ldquo;{sheets[0].name}&rdquo; ({sheets[0].totalRows} rows × {sheets[0].totalCols} cols)
            </p>
            <div className="overflow-x-auto rounded-lg border border-[#0A1633]/10 bg-white">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-[#0A1633] text-[#E5C158]">
                    {sheets[0].rows[0]?.map((cell, cIdx) => (
                      <th key={cIdx} className="px-2.5 py-1.5 font-semibold border-r border-white/10 whitespace-nowrap">
                        {cell || `Col ${cIdx + 1}`}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sheets[0].rows.slice(1, 7).map((row, rIdx) => (
                    <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-[#FAF8F3]' : 'bg-white'}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-2.5 py-1.5 border-t border-[#0A1633]/10 text-[#0A1633] whitespace-nowrap">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={!file || isProcessing}
        onClick={() => void handleConvert()}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer transition-colors"
      >
        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <FileSpreadsheet className="w-4 h-4 text-[#E5C158]" />}
        <span>{isProcessing ? 'Rendering PDF Tables...' : 'Convert Excel to PDF'}</span>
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
                  {result.sheetCount} sheet(s) • {result.totalRows} rows • {result.pageCount} PDF page(s) ({formatFileSize(result.blob.size)})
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

          {pdfThumb && (
            <div className="rounded-xl border border-[#0A1633]/12 bg-white p-3 text-center">
              <img src={pdfThumb} alt="Generated PDF Table Preview" className="mx-auto max-h-60 rounded border border-[#0A1633]/10" />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
