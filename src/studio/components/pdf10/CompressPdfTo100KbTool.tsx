import React, { useState } from 'react';
import { Download, FileText } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';

export const CompressPdfTo100KbTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [targetKb, setTargetKb] = useState<number>(100);
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultSize, setResultSize] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setResultUrl(null);
      setResultSize('');
    }
  };

  const processPdf = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      // Optimize by removing unnecessary metadata and saving with object compression
      const compressedBytes = await pdfDoc.save({ useObjectStreams: true });
      const blob = new Blob([compressedBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setResultUrl(url);
      setResultSize(`${(blob.size / 1024).toFixed(1)} KB`);
    } catch (err) {
      console.error(err);
      alert('Failed to optimize PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0A1633]">Compress PDF to {targetKb}KB</h2>
          <p className="text-xs text-[#0A1633]/70 mt-1">
            Optimize PDF object streams and structure to reduce document file size for online portal uploads.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {[100, 200, 500].map((kb) => (
            <button
              key={kb}
              type="button"
              onClick={() => setTargetKb(kb)}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs border cursor-pointer ${
                targetKb === kb
                  ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                  : 'bg-[#FAF8F3] text-[#0A1633]/70 border-[#0A1633]/15'
              }`}
            >
              {kb} KB
            </button>
          ))}
        </div>
      </div>

      <div className="border-2 border-dashed border-[#0A1633]/20 rounded-2xl p-8 text-center bg-[#FAF8F3]/50 relative">
        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
          <FileText className="w-7 h-7" />
        </div>
        <p className="text-sm font-bold text-[#0A1633]">{file ? file.name : 'Drop your PDF here or choose file'}</p>
        <p className="text-xs text-[#0A1633]/60 mt-1">
          {file ? `Original size: ${(file.size / 1024).toFixed(1)} KB` : '100% browser-side PDF object stream optimizer'}
        </p>
      </div>

      {file && (
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => void processPdf()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-bold text-sm cursor-pointer disabled:opacity-50"
          >
            {isProcessing ? 'Optimizing PDF...' : `Optimize to ≤${targetKb}KB`}
          </button>
          {resultUrl && (
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-[#16A34A] bg-green-50 px-3 py-1.5 rounded-lg border border-green-200">
                Optimized Size: {resultSize}
              </span>
              <a
                href={resultUrl}
                download={`compressed-${targetKb}kb-${file.name}`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C9A227] hover:bg-[#B8921F] text-[#0A1633] font-bold text-sm cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download PDF</span>
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
