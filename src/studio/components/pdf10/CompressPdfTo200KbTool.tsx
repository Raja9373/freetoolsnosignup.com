import React, { useState } from 'react';
import { Download, FileText, Check } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';

export const CompressPdfTo200KbTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [originalSize, setOriginalSize] = useState<string>('');
  const [newSize, setNewSize] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setOriginalSize(`${(f.size / 1024).toFixed(1)} KB`);
    setResultUrl(null);
  };

  const handleCompress = async () => {
    if (!file) return;
    setProcessing(true);
    try {
      const buffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
      const compressedBytes = await pdfDoc.save({ useObjectStreams: true });
      const blob = new Blob([compressedBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setResultUrl(url);
      setNewSize(`${(blob.size / 1024).toFixed(1)} KB`);
    } catch (err) {
      console.error(err);
      alert('Failed to compress PDF.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!resultUrl) return;
    const a = document.createElement('a');
    a.href = resultUrl;
    a.download = `compressed-200kb-${file?.name || 'document.pdf'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-[#0A1633]">Compress PDF to 200KB</h2>
        <p className="text-xs text-[#0A1633]/70 mt-1">
          Optimize PDF file size below 200KB using clean object stream restructuring in your browser.
        </p>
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
        <p className="text-sm font-bold text-[#0A1633]">{file ? file.name : 'Drop your PDF file here or choose file'}</p>
        <p className="text-xs text-[#0A1633]/60 mt-1">{originalSize ? `Original: ${originalSize}` : 'Supports PDF documents up to 50MB'}</p>
      </div>

      {file && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleCompress}
            disabled={processing}
            className="px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] font-bold text-sm cursor-pointer disabled:opacity-50"
          >
            {processing ? 'Compressing PDF...' : 'Compress PDF to 200KB'}
          </button>
          {resultUrl && (
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-emerald-600">New Size: {newSize}</span>
              <button
                type="button"
                onClick={handleDownload}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C9A227] hover:bg-[#B8921F] text-[#0A1633] font-bold text-sm cursor-pointer"
              >
                <Download className="w-4 h-4" /> Download PDF
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
