import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FilePenLine,
  Loader2,
  Upload,
} from 'lucide-react';
import {
  fillPdfFormFieldsPro,
  formatFileSize,
  inspectPdfFormFieldsPro,
  renderPdfThumbnails,
  triggerBlobDownload,
  type DetectedPdfField,
  type FillPdfFormResult,
} from '../../engines/pdfBatch18Engine';

export const PdfFormFillerTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [fields, setFields] = useState<DetectedPdfField[]>([]);
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const [flatten, setFlatten] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FillPdfFormResult | null>(null);

  const loadPdf = async (selected: File | undefined) => {
    if (!selected) return;
    setError(null);
    setResult(null);
    setIsLoading(true);
    try {
      const inspected = await inspectPdfFormFieldsPro(selected);
      setFile(selected);
      setPageCount(inspected.pageCount);
      setFields(inspected.fields);
      const initial: Record<string, string | boolean> = {};
      for (const f of inspected.fields) {
        initial[f.name] = f.value;
      }
      setValues(initial);
      try {
        const rendered = await renderPdfThumbnails(selected, 1, 0.45);
        setThumbUrl(rendered.previews[0]?.dataUrl || null);
      } catch {
        setThumbUrl(null);
      }
    } catch {
      setError('Could not inspect PDF form fields. Ensure this is a valid, unlocked PDF.');
    } finally {
      setIsLoading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const updateField = (name: string, val: string | boolean) => {
    setValues((prev) => ({ ...prev, [name]: val }));
    setResult(null);
  };

  const handleSave = async () => {
    if (!file) {
      setError('Upload a fillable PDF form first.');
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const res = await fillPdfFormFieldsPro(file, values, flatten);
      setResult(res);
      try {
        const filledFile = new File([res.blob], res.filename, { type: 'application/pdf' });
        const rendered = await renderPdfThumbnails(filledFile, 1, 0.45);
        if (rendered.previews[0]?.dataUrl) setThumbUrl(rendered.previews[0].dataUrl);
      } catch {
        // Keep existing thumbnail
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fill PDF form.');
    } finally {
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
          {file ? `${file.name} (${pageCount} page${pageCount === 1 ? '' : 's'})` : 'Drop a fillable PDF form here or click to upload'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Automatically detects AcroForm text inputs, checkboxes, dropdowns, and radio groups via PDF-lib
        </p>
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 text-xs text-[#0A1633]/70">
          <Loader2 className="w-4 h-4 animate-spin text-[#7C3AED]" />
          <span>Scanning PDF AcroForm fields...</span>
        </div>
      )}

      {file && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {thumbUrl && (
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 text-center">
              <img src={thumbUrl} alt="PDF Form Preview" className="mx-auto max-h-60 rounded border border-[#0A1633]/10 bg-white" />
              <p className="mt-2 text-xs font-semibold text-[#0A1633]/75">
                {fields.length} interactive field{fields.length === 1 ? '' : 's'} detected
              </p>
            </div>
          )}

          <div className={`${thumbUrl ? 'md:col-span-2' : 'md:col-span-3'} rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-4`}>
            {fields.length === 0 ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                No interactive AcroForm fields were found inside this PDF. Upload a fillable PDF form (such as tax, application, or onboarding forms) to edit its form fields directly.
              </div>
            ) : (
              <>
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {fields.map((field) => (
                    <div key={field.name} className="rounded-lg border border-[#0A1633]/10 bg-white p-3">
                      {field.type === 'checkbox' ? (
                        <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#0A1633] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(values[field.name])}
                            onChange={(e) => updateField(field.name, e.target.checked)}
                            className="accent-[#7C3AED] w-4 h-4"
                          />
                          <span>{field.name}</span>
                        </label>
                      ) : field.type === 'dropdown' || field.type === 'radio' || field.type === 'optionlist' ? (
                        <label className="block text-sm">
                          <span className="font-semibold text-[#0A1633]">{field.name}</span>
                          <select
                            value={String(values[field.name] ?? '')}
                            onChange={(e) => updateField(field.name, e.target.value)}
                            className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                          >
                            <option value="">-- Select --</option>
                            {(field.options || []).map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </label>
                      ) : field.multiline ? (
                        <label className="block text-sm">
                          <span className="font-semibold text-[#0A1633]">{field.name}</span>
                          <textarea
                            rows={3}
                            value={String(values[field.name] ?? '')}
                            onChange={(e) => updateField(field.name, e.target.value)}
                            placeholder={`Enter ${field.name}`}
                            className="mt-1.5 w-full p-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                          />
                        </label>
                      ) : (
                        <label className="block text-sm">
                          <span className="font-semibold text-[#0A1633]">{field.name}</span>
                          <input
                            type="text"
                            value={String(values[field.name] ?? '')}
                            onChange={(e) => updateField(field.name, e.target.value)}
                            placeholder={`Enter ${field.name}`}
                            className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                          />
                        </label>
                      )}
                    </div>
                  ))}
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0A1633] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={flatten}
                    onChange={(e) => {
                      setFlatten(e.target.checked);
                      setResult(null);
                    }}
                    className="accent-[#7C3AED]"
                  />
                  <span>Flatten form fields (lock filled text as permanent non-editable content)</span>
                </label>
              </>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={!file || fields.length === 0 || isProcessing}
        onClick={() => void handleSave()}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer transition-colors"
      >
        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <FilePenLine className="w-4 h-4 text-[#E5C158]" />}
        <span>{isProcessing ? 'Saving Filled Form...' : 'Fill Form & Save PDF'}</span>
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
                Updated {result.filledCount} field(s) across {result.pageCount} page(s) ({formatFileSize(result.totalBytes)})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => triggerBlobDownload(result.blob, result.filename)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Filled PDF</span>
          </button>
        </div>
      )}
    </div>
  );
};
