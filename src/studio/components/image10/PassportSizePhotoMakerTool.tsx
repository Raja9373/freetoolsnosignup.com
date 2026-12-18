import React, { useState } from 'react';
import { Download, Camera } from 'lucide-react';

const PRESETS = [
  { label: 'India (3.5 x 4.5 cm)', w: 350, h: 450 },
  { label: 'US (2 x 2 inch)', w: 600, h: 600 },
  { label: 'UK / Europe (35 x 45 mm)', w: 350, h: 450 },
];

export const PassportPhotoMakerTool: React.FC = () => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [selectedPreset, setSelectedPreset] = useState(0);
  const [sheetUrl, setSheetUrl] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImageSrc(url);
      setSheetUrl(null);
    }
  };

  const generateSheet = async () => {
    if (!imageSrc) return;
    const img = new Image();
    img.src = imageSrc;
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = rej;
    });

    const preset = PRESETS[selectedPreset];
    const canvas = document.createElement('canvas');
    // A4 sheet at 300 DPI: 2480 x 3508 pixels
    canvas.width = 2480;
    canvas.height = 3508;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cols = 4;
    const rows = 6;
    const marginX = 180;
    const marginY = 180;
    const spacingX = 100;
    const spacingY = 100;

    const cellW = preset.w * 3; // upscale for crisp print
    const cellH = preset.h * 3;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = marginX + c * (cellW + spacingX);
        const y = marginY + r * (cellH + spacingY);
        // Draw crop border
        ctx.strokeStyle = '#CCCCCC';
        ctx.lineWidth = 4;
        ctx.strokeRect(x - 4, y - 4, cellW + 8, cellH + 8);
        ctx.drawImage(img, x, y, cellW, cellH);
      }
    }

    setSheetUrl(canvas.toDataURL('image/jpeg', 0.95));
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0A1633]">Passport Size Photo Maker</h2>
          <p className="text-xs text-[#0A1633]/70 mt-1">
            Crop and format ID/passport photos to official dimensions and generate a printable 4x6 / A4 photo sheet.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {PRESETS.map((p, idx) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setSelectedPreset(idx)}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs border cursor-pointer ${
                selectedPreset === idx
                  ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                  : 'bg-[#FAF8F3] text-[#0A1633]/70 border-[#0A1633]/15'
              }`}
            >
              {p.label}
            </button>
          ))}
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
          <Camera className="w-7 h-7" />
        </div>
        <p className="text-sm font-bold text-[#0A1633]">
          {imageSrc ? 'Photo uploaded successfully' : 'Upload portrait photo for passport or ID'}
        </p>
        <p className="text-xs text-[#0A1633]/60 mt-1">Supports clear front-facing portrait in JPG or PNG</p>
      </div>

      {imageSrc && (
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={() => void generateSheet()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-bold text-sm cursor-pointer"
          >
            Generate Printable 24-Photo A4 Sheet
          </button>
          {sheetUrl && (
            <a
              href={sheetUrl}
              download="passport-photo-sheet-a4.jpg"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C9A227] hover:bg-[#B8921F] text-[#0A1633] font-bold text-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Printable Sheet</span>
            </a>
          )}
        </div>
      )}

      {sheetUrl && (
        <div className="space-y-2 pt-4 border-t border-[#0A1633]/10">
          <span className="text-xs font-bold text-[#0A1633]/70">Printable Sheet Preview (A4 300 DPI)</span>
          <img src={sheetUrl} alt="Passport Sheet" className="max-h-80 rounded-xl border border-[#0A1633]/15 object-contain mx-auto" />
        </div>
      )}
    </div>
  );
};
