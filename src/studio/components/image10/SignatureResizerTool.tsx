import React, { useState } from 'react';
import { Download, Sliders } from 'lucide-react';

export const SignatureResizerTool: React.FC = () => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);
  const [threshold, setThreshold] = useState<number>(180);
  const [targetWidth, setTargetWidth] = useState<number>(400);
  const [targetHeight, setTargetHeight] = useState<number>(200);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImageSrc(url);
      setProcessedUrl(null);
    }
  };

  const processSignature = async () => {
    if (!imageSrc) return;
    const img = new Image();
    img.src = imageSrc;
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = rej;
    });

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Pure white background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetWidth, targetHeight);

    // Draw centered scaled image
    const ratio = Math.min(targetWidth / img.width, targetHeight / img.height);
    const w = img.width * ratio;
    const h = img.height * ratio;
    const x = (targetWidth - w) / 2;
    const y = (targetHeight - h) / 2;
    ctx.drawImage(img, x, y, w, h);

    // Threshold black / white cleanup
    const imgData = ctx.getImageData(0, 0, targetWidth, targetHeight);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
      if (avg >= threshold) {
        data[i] = 255;
        data[i + 1] = 255;
        data[i + 2] = 255;
      } else {
        data[i] = 10;
        data[i + 1] = 22;
        data[i + 2] = 51;
      }
    }
    ctx.putImageData(imgData, 0, 0);
    setProcessedUrl(canvas.toDataURL('image/jpeg', 0.95));
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0A1633]">Government Form Signature Resizer</h2>
          <p className="text-xs text-[#0A1633]/70 mt-1">
            Clean up scanned signatures, remove background noise, and resize for govt portal uploads.
          </p>
        </div>
      </div>

      <div className="border-2 border-dashed border-[#0A1633]/20 rounded-2xl p-8 text-center bg-[#FAF8F3]/50 relative">
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
          <Sliders className="w-7 h-7" />
        </div>
        <p className="text-sm font-bold text-[#0A1633]">{imageSrc ? 'Signature loaded' : 'Upload signature image'}</p>
        <p className="text-xs text-[#0A1633]/60 mt-1">Supports photo or scan of signature on paper</p>
      </div>

      {imageSrc && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <label className="block space-y-1">
            <span className="text-xs font-bold text-[#0A1633]">Threshold ({threshold})</span>
            <input
              type="range"
              min={100}
              max={240}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-full accent-[#0A1633]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-bold text-[#0A1633]">Width (px)</span>
            <input
              type="number"
              value={targetWidth}
              onChange={(e) => setTargetWidth(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] text-sm font-mono"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-bold text-[#0A1633]">Height (px)</span>
            <input
              type="number"
              value={targetHeight}
              onChange={(e) => setTargetHeight(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] text-sm font-mono"
            />
          </label>
        </div>
      )}

      {imageSrc && (
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={() => void processSignature()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-bold text-sm cursor-pointer"
          >
            Clean & Resize Signature
          </button>
          {processedUrl && (
            <a
              href={processedUrl}
              download="clean-signature.jpg"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C9A227] hover:bg-[#B8921F] text-[#0A1633] font-bold text-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Signature JPG</span>
            </a>
          )}
        </div>
      )}

      {processedUrl && (
        <div className="space-y-2 pt-4 border-t border-[#0A1633]/10">
          <span className="text-xs font-bold text-[#0A1633]/70">Cleaned Signature Preview</span>
          <img src={processedUrl} alt="Clean Signature" className="max-h-48 rounded-xl border border-[#0A1633]/15 bg-white object-contain mx-auto p-4" />
        </div>
      )}
    </div>
  );
};
