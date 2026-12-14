import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, RotateCcw, Upload } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
  loadImageFromFile,
  MEME_TEMPLATES,
  renderMeme1080Canvas,
} from '../../engines/imageBatch11Engine';

export const MemeGeneratorTool: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [templateId, setTemplateId] = useState<string>(MEME_TEMPLATES[0].id);
  const [customLoaded, setCustomLoaded] = useState<LoadedImageInfo | null>(null);
  const [topText, setTopText] = useState<string>(MEME_TEMPLATES[0].defaultTop);
  const [bottomText, setBottomText] = useState<string>(MEME_TEMPLATES[0].defaultBottom);
  const [fontSize, setFontSize] = useState<number>(68);
  const [textColor, setTextColor] = useState<string>('#FFFFFF');
  const [strokeColor, setStrokeColor] = useState<string>('#000000');
  const [uppercase, setUppercase] = useState<boolean>(true);
  const [fitMode, setFitMode] = useState<'cover' | 'contain'>('cover');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderMeme1080Canvas(canvas, {
      customImg: customLoaded?.img ?? null,
      templateId,
      topText,
      bottomText,
      fontSize,
      textColor,
      strokeColor,
      uppercase,
      fitMode,
    });
  }, [customLoaded, templateId, topText, bottomText, fontSize, textColor, strokeColor, uppercase, fitMode]);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      const info = await loadImageFromFile(file);
      setCustomLoaded(info);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load custom image.');
    }
  };

  const handleDownloadJpg = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    await downloadCanvasAsFile(canvas, 'meme-1080x1080.jpg', 'image/jpeg', 0.94);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-800">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <div className="lg:col-span-5 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0A1633]">
                1. Background Photo or Template
              </span>
              {customLoaded && (
                <button
                  type="button"
                  onClick={() => setCustomLoaded(null)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Use Template</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0A1633] hover:bg-[#142554] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5 text-[#E5C158]" />
                <span>{customLoaded ? 'Change Photo' : 'Upload Photo'}</span>
              </button>
              {customLoaded && (
                <select
                  value={fitMode}
                  onChange={(e) => setFitMode(e.target.value as 'cover' | 'contain')}
                  className="px-3 py-2 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-xs font-bold text-[#0A1633]"
                >
                  <option value="cover">Fill 1080×1080</option>
                  <option value="contain">Fit Full Photo</option>
                </select>
              )}
              <input
                ref={fileInputRef}
                data-testid="meme-file-input"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(e) => handleUpload(e.target.files?.[0])}
              />
            </div>

            {!customLoaded && (
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {MEME_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setTemplateId(tpl.id);
                      setTopText(tpl.defaultTop);
                      setBottomText(tpl.defaultBottom);
                    }}
                    className={`px-2.5 py-2 rounded-lg text-left text-xs font-bold border cursor-pointer truncate ${
                      templateId === tpl.id
                        ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                        : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/12'
                    }`}
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3 pt-2 border-t border-[#0A1633]/10">
            <div>
              <label htmlFor="meme-top-text" className="block text-xs font-bold text-[#0A1633] mb-1">
                2. Top Text
              </label>
              <input
                id="meme-top-text"
                data-testid="meme-top-input"
                type="text"
                placeholder="Enter top meme caption..."
                value={topText}
                onChange={(e) => setTopText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] text-sm font-bold text-[#0A1633]"
              />
            </div>

            <div>
              <label htmlFor="meme-bottom-text" className="block text-xs font-bold text-[#0A1633] mb-1">
                3. Bottom Text
              </label>
              <input
                id="meme-bottom-text"
                data-testid="meme-bottom-input"
                type="text"
                placeholder="Enter bottom meme caption..."
                value={bottomText}
                onChange={(e) => setBottomText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] text-sm font-bold text-[#0A1633]"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-[#0A1633]/10">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="meme-font-size" className="text-xs font-bold text-[#0A1633]">
                  Caption Font Size
                </label>
                <span className="font-mono tabular-nums text-xs font-bold text-[#7C3AED]">
                  {fontSize}px
                </span>
              </div>
              <input
                id="meme-font-size"
                type="range"
                min={36}
                max={110}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full accent-[#7C3AED] cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-3 gap-3 items-center">
              <div>
                <label className="block text-[11px] font-bold text-[#0A1633]/75 mb-1">
                  Text Fill
                </label>
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  className="w-full h-8 rounded border border-[#0A1633]/20 cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#0A1633]/75 mb-1">
                  Outline
                </label>
                <input
                  type="color"
                  value={strokeColor}
                  onChange={(e) => setStrokeColor(e.target.value)}
                  className="w-full h-8 rounded border border-[#0A1633]/20 cursor-pointer"
                />
              </div>
              <label className="flex items-center gap-1.5 pt-4 cursor-pointer text-xs font-bold text-[#0A1633]">
                <input
                  type="checkbox"
                  checked={uppercase}
                  onChange={(e) => setUppercase(e.target.checked)}
                  className="accent-[#7C3AED] w-4 h-4"
                />
                <span>ALL CAPS</span>
              </label>
            </div>
          </div>

          <button
            type="button"
            data-testid="download-btn"
            onClick={handleDownloadJpg}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#C9A227] hover:bg-[#B8911E] text-[#0A1633] text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Download Meme JPG (1080×1080)</span>
          </button>
        </div>

        {/* Live 1080x1080 Square Meme Canvas Preview */}
        <div className="lg:col-span-7 rounded-2xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4 flex flex-col items-center justify-center">
          <canvas
            ref={canvasRef}
            data-testid="meme-preview-canvas"
            className="w-full max-w-[480px] aspect-square rounded-xl shadow-md"
          />
          <div className="mt-2.5 text-xs font-mono tabular-nums text-[#0A1633]/70">
            Canvas Resolution: 1080 × 1080px · Export Format: JPG
          </div>
        </div>
      </div>
    </div>
  );
};
