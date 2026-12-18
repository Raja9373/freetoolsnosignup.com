import React, { useState } from 'react';
import { Copy, Check, Download, Image as ImageIcon } from 'lucide-react';

export const CompressImageTo50KbTool: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  const [compressedSize, setCompressedSize] = useState<string>('');
  const [originalSize, setOriginalSize] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setOriginalSize(`${(file.size / 1024).toFixed(1)} KB`);
    setPreviewUrl(URL.createObjectURL(file));
    setCompressedUrl(null);
    setCompressedSize('');
  };

  const processImage = async () => {
    if (!selectedFile) return;
    setIsProcessing(true);
    try {
      const img = new Image();
      const objectUrl = URL.createObjectURL(selectedFile);
      img.src = objectUrl;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      const maxDim = 1400;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context failed');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      let low = 0.05;
      let high = 0.95;
      let bestBlob: Blob | null = null;

      for (let i = 0; i < 9; i++) {
        const mid = (low + high) / 2;
        const blob: Blob = await new Promise((res) => canvas.toBlob((b) => res(b!), 'image/jpeg', mid));
        if (blob.size <= 50 * 1024) {
          bestBlob = blob;
          low = mid;
        } else {
          high = mid;
        }
      }

      if (!bestBlob) {
        bestBlob = await new Promise((res) => canvas.toBlob((b) => res(b!), 'image/jpeg', 0.1));
      }

      if (bestBlob) {
        const url = URL.createObjectURL(bestBlob);
        setCompressedUrl(url);
        setCompressedSize(`${(bestBlob.size / 1024).toFixed(1)} KB`);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to compress image.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!compressedUrl) return;
    const a = document.createElement('a');
    a.href = compressedUrl;
    a.download = `compressed-50kb-${selectedFile?.name || 'image.jpg'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0A1633]">Compress Image to 50KB</h2>
          <p className="text-xs text-[#0A1633]/70 mt-1">
            Reduce JPG or PNG photo size precisely to under 50KB for online portals and job applications.
          </p>
        </div>
      </div>

      <div className="border-2 border-dashed border-[#0A1633]/20 rounded-2xl p-8 text-center bg-[#FAF8F3]/50 hover:bg-[#FAF8F3] transition-colors relative">
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
          <ImageIcon className="w-7 h-7" />
        </div>
        <p className="text-sm font-bold text-[#0A1633]">
          {selectedFile ? selectedFile.name : 'Drop your image here or choose file'}
        </p>
        <p className="text-xs text-[#0A1633]/60 mt-1">
          {originalSize ? `Original size: ${originalSize}` : 'Supports JPG, PNG, WebP up to 25MB'}
        </p>
      </div>

      {selectedFile && (
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={processImage}
            disabled={isProcessing}
            className="px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] font-bold text-sm shadow cursor-pointer disabled:opacity-50"
          >
            {isProcessing ? 'Compressing to 50KB...' : 'Compress Image to 50KB'}
          </button>
          {compressedUrl && (
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-emerald-600">New Size: {compressedSize}</span>
              <button
                type="button"
                onClick={handleDownload}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C9A227] hover:bg-[#B8921F] text-[#0A1633] font-bold text-sm shadow cursor-pointer"
              >
                <Download className="w-4 h-4" /> Download 50KB Image
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
