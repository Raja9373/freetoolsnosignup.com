import React, { useState, useRef } from 'react';
import { Upload, Copy, Check, Download, Pipette } from 'lucide-react';

export const ImageColorPickerTool: React.FC = () => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [color, setColor] = useState<{ hex: string; rgb: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImageSrc(url);
    setColor(null);

    const img = new Image();
    img.src = url;
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
    };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = Math.floor((e.clientX - rect.left) * scaleX);
    const y = Math.floor((e.clientY - rect.top) * scaleY);

    const pixel = ctx.getImageData(x, y, 1, 1).data;
    const r = pixel[0];
    const g = pixel[1];
    const b = pixel[2];
    const hex = '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase();
    const rgb = `rgb(${r}, ${g}, ${b})`;
    setColor({ hex, rgb });
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-[#0A1633]">Image Color Picker</h2>
        <p className="text-xs text-[#0A1633]/70 mt-1">
          Upload any image and click anywhere to inspect exact HEX and RGB color codes instantly.
        </p>
      </div>

      {!imageSrc ? (
        <div className="border-2 border-dashed border-[#0A1633]/20 rounded-2xl p-8 text-center bg-[#FAF8F3]/50 relative">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
            <Upload className="w-7 h-7" />
          </div>
          <p className="text-sm font-bold text-[#0A1633]">Upload image to pick colors</p>
          <p className="text-xs text-[#0A1633]/60 mt-1">Supports JPG, PNG, WebP</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0A1633]/70">Click anywhere on the image below to pick color:</span>
            <button
              type="button"
              onClick={() => setImageSrc(null)}
              className="text-xs font-bold text-[#7C3AED] hover:underline cursor-pointer"
            >
              Upload New Image
            </button>
          </div>
          <div className="overflow-auto border border-[#0A1633]/20 rounded-xl p-2 bg-[#FAF8F3] max-h-[450px] flex justify-center">
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              className="cursor-crosshair max-w-full h-auto rounded-lg shadow-sm"
            />
          </div>

          {color && (
            <div className="p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/15 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl border border-[#0A1633]/20 shadow-inner" style={{ backgroundColor: color.hex }} />
                <div>
                  <p className="font-extrabold text-sm text-[#0A1633]">{color.hex}</p>
                  <p className="text-xs text-[#0A1633]/60">{color.rgb}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(color.hex)}
                  className="flex items-center gap-1 px-4 py-2 rounded-xl bg-[#0A1633] text-white font-bold text-xs cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy HEX
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(color.rgb)}
                  className="flex items-center gap-1 px-4 py-2 rounded-xl bg-[#C9A227] text-[#0A1633] font-bold text-xs cursor-pointer"
                >
                  Copy RGB
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
