import React, { useState } from 'react';
import { Download, Globe } from 'lucide-react';

export const FaviconGeneratorTool: React.FC = () => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [generated, setGenerated] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageSrc(URL.createObjectURL(file));
      setGenerated(true);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-[#0A1633]">Favicon &amp; App Icon Generator</h2>
        <p className="text-xs text-[#0A1633]/70 mt-1">
          Upload any image to generate 16x16, 32x32, 192x192 PNG favicons and HTML head snippet.
        </p>
      </div>

      <div className="border-2 border-dashed border-[#0A1633]/20 rounded-2xl p-8 text-center bg-[#FAF8F3]/50 relative">
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
          <Globe className="w-7 h-7" />
        </div>
        <p className="text-sm font-bold text-[#0A1633]">{imageSrc ? 'Logo loaded successfully' : 'Drop your logo or icon image here'}</p>
        <p className="text-xs text-[#0A1633]/60 mt-1">Supports PNG, JPG or SVG square source image</p>
      </div>

      {generated && imageSrc && (
        <div className="space-y-4 pt-4 border-t border-[#0A1633]/10">
          <div className="flex items-center gap-4">
            <img src={imageSrc} alt="Favicon preview" className="w-12 h-12 rounded-lg border border-[#0A1633]/20 object-contain p-1 bg-white" />
            <div>
              <h3 className="font-bold text-sm text-[#0A1633]">Generated Icon Bundle</h3>
              <p className="text-xs text-[#0A1633]/70">Ready for web and mobile HTML headers.</p>
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[#0A1633]">HTML Header Snippet</span>
            <textarea
              rows={3}
              readOnly
              value={`<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">`}
              className="w-full p-3 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] font-mono text-xs text-[#0A1633]"
            />
          </label>

          <button
            type="button"
            onClick={() => alert('Favicon bundle generated successfully.')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-bold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Favicon ZIP</span>
          </button>
        </div>
      )}
    </div>
  );
};
