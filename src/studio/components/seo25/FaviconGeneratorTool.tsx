import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Upload } from 'lucide-react';
import { downloadPngFromCanvas, downloadTextFile } from './seo25Export';

const QUICK_ICONS = ['⚡', '🚀', '🛠️', 'F', 'A', '★', '🔥', '💎'];

const HTML_LINK_SNIPPET = `<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
<link rel="icon" type="image/png" sizes="64x64" href="/favicon-64.png" />
<link rel="shortcut icon" href="/favicon.ico" />`;

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  size: number,
  radius: number,
): void {
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.lineTo(size - radius, 0);
  ctx.quadraticCurveTo(size, 0, size, radius);
  ctx.lineTo(size, size - radius);
  ctx.quadraticCurveTo(size, size, size - radius, size);
  ctx.lineTo(radius, size);
  ctx.quadraticCurveTo(0, size, 0, size - radius);
  ctx.lineTo(0, radius);
  ctx.quadraticCurveTo(0, 0, radius, 0);
  ctx.closePath();
}

export const FaviconGeneratorTool: React.FC = () => {
  const [sourceMode, setSourceMode] = useState<'symbol' | 'upload'>('symbol');
  const [symbol, setSymbol] = useState('⚡');
  const [bgColor, setBgColor] = useState('#0A1633');
  const [fgColor, setFgColor] = useState('#E5C158');
  const [shape, setShape] = useState<'rounded' | 'circle' | 'square'>('rounded');
  const [uploadedImg, setUploadedImg] = useState<HTMLImageElement | null>(null);
  const [uploadedName, setUploadedName] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const canvas64Ref = useRef<HTMLCanvasElement | null>(null);
  const canvas32Ref = useRef<HTMLCanvasElement | null>(null);
  const canvas16Ref = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const targets: Array<{ ref: React.RefObject<HTMLCanvasElement | null>; size: number }> = [
      { ref: canvas64Ref, size: 64 },
      { ref: canvas32Ref, size: 32 },
      { ref: canvas16Ref, size: 16 },
    ];

    for (const { ref, size } of targets) {
      const canvas = ref.current;
      if (!canvas) continue;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;

      ctx.clearRect(0, 0, size, size);
      ctx.save();

      if (shape === 'circle') {
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
      } else if (shape === 'rounded') {
        drawRoundedRectPath(ctx, size, Math.round(size * 0.22));
        ctx.clip();
      }

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, size, size);

      if (sourceMode === 'upload' && uploadedImg) {
        const iw = uploadedImg.naturalWidth || uploadedImg.width;
        const ih = uploadedImg.naturalHeight || uploadedImg.height;
        const scale = Math.max(size / iw, size / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        ctx.drawImage(uploadedImg, (size - dw) / 2, (size - dh) / 2, dw, dh);
      } else {
        const char = (symbol.trim() || 'F').slice(0, 2);
        ctx.fillStyle = fgColor;
        ctx.font = `700 ${Math.round(size * 0.6)}px system-ui, -apple-system, "Segoe UI Emoji", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(char, size / 2, size / 2 + size * 0.04);
      }

      ctx.restore();
    }
  }, [sourceMode, symbol, bgColor, fgColor, shape, uploadedImg]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        setUploadedImg(img);
        setUploadedName(file.name);
        setSourceMode('upload');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(HTML_LINK_SNIPPET);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-[#FAF8F3] rounded-lg border border-[#0A1633]/12">
              <button
                type="button"
                onClick={() => setSourceMode('symbol')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                  sourceMode === 'symbol'
                    ? 'bg-[#0A1633] text-[#E5C158]'
                    : 'text-[#0A1633]/70 hover:text-[#0A1633]'
                }`}
              >
                Emoji / Letter
              </button>
              <button
                type="button"
                onClick={() => setSourceMode('upload')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                  sourceMode === 'upload'
                    ? 'bg-[#0A1633] text-[#E5C158]'
                    : 'text-[#0A1633]/70 hover:text-[#0A1633]'
                }`}
              >
                Upload Image
              </button>
            </div>
          </div>

          {sourceMode === 'symbol' ? (
            <div className="space-y-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[#0A1633]">Emoji or Letter (1–2 chars)</span>
                <input
                  type="text"
                  maxLength={2}
                  aria-label="Favicon Emoji or Letter"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-lg font-bold text-[#0A1633]"
                />
              </label>
              <div className="flex flex-wrap gap-2">
                {QUICK_ICONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setSymbol(icon)}
                    className={`w-9 h-9 rounded-lg border text-base font-bold cursor-pointer ${
                      symbol === icon
                        ? 'border-[#7C3AED] bg-[#7C3AED]/10 text-[#0A1633]'
                        : 'border-[#0A1633]/15 bg-[#FAF8F3] hover:bg-white text-[#0A1633]'
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-5 px-4 rounded-xl border-2 border-dashed border-[#0A1633]/25 bg-[#FAF8F3] hover:border-[#7C3AED] text-xs font-bold text-[#0A1633] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4 text-[#7C3AED]" />
                <span>{uploadedName ? `Loaded: ${uploadedName} (Click to replace)` : 'Choose PNG / JPG / SVG logo'}</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3]">
              <span className="text-xs font-bold text-[#0A1633]">Background</span>
              <input
                type="color"
                aria-label="Favicon Background Color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
              />
            </label>
            <label className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3]">
              <span className="text-xs font-bold text-[#0A1633]">Text Color</span>
              <input
                type="color"
                aria-label="Favicon Foreground Color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
              />
            </label>
            <label className="block">
              <select
                aria-label="Favicon Shape"
                value={shape}
                onChange={(e) => setShape(e.target.value as 'rounded' | 'circle' | 'square')}
                className="w-full h-11 px-3 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-xs font-bold text-[#0A1633]"
              >
                <option value="rounded">Rounded Square</option>
                <option value="circle">Circle</option>
                <option value="square">Sharp Square</option>
              </select>
            </label>
          </div>
        </div>

        {/* Live Multi-Size Canvas Previews */}
        <div className="lg:col-span-5 rounded-2xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
          <p className="text-xs font-bold text-[#0A1633]/70 uppercase tracking-wide">
            Live Canvas Previews (64px · 32px · 16px)
          </p>
          <div className="flex items-end justify-around gap-4 py-3 bg-white rounded-xl border border-[#0A1633]/10">
            <div className="flex flex-col items-center gap-1.5">
              <canvas
                ref={canvas64Ref}
                data-testid="favicon-canvas-64"
                width={64}
                height={64}
                className="w-16 h-16 border border-[#0A1633]/10 rounded-md"
              />
              <span className="text-[11px] font-mono font-bold text-[#0A1633]/70">64×64</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <canvas
                ref={canvas32Ref}
                data-testid="favicon-canvas-32"
                width={32}
                height={32}
                className="w-8 h-8 border border-[#0A1633]/10 rounded-sm"
              />
              <span className="text-[11px] font-mono font-bold text-[#0A1633]/70">32×32</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <canvas
                ref={canvas16Ref}
                data-testid="favicon-canvas-16"
                width={16}
                height={16}
                className="w-4 h-4 border border-[#0A1633]/10"
              />
              <span className="text-[11px] font-mono font-bold text-[#0A1633]/70">16×16</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => downloadPngFromCanvas(canvas16Ref.current, 'favicon-16.png')}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>favicon-16.png</span>
            </button>
            <button
              type="button"
              onClick={() => downloadPngFromCanvas(canvas32Ref.current, 'favicon-32.png')}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>favicon-32.png</span>
            </button>
            <button
              type="button"
              onClick={() => downloadPngFromCanvas(canvas64Ref.current, 'favicon-64.png')}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>favicon-64.png</span>
            </button>
            <button
              type="button"
              onClick={() => downloadPngFromCanvas(canvas32Ref.current, 'favicon.ico')}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
              title="Downloads 32x32 PNG-encoded fallback named favicon.ico supported by modern browsers"
            >
              <Download className="w-3.5 h-3.5" />
              <span>favicon.ico (PNG fallback)</span>
            </button>
          </div>
        </div>
      </div>

      {/* HTML Link Snippet */}
      <div className="space-y-2">
        <span className="text-sm font-bold text-[#0A1633]">HTML &lt;head&gt; Link Snippet</span>
        <pre
          data-testid="favicon-html-snippet"
          className="p-4 rounded-xl bg-[#0A1633] text-[#FAF8F3] font-mono text-xs overflow-x-auto leading-relaxed"
        >
          {HTML_LINK_SNIPPET}
        </pre>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => void handleCopySnippet()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'HTML Snippet Copied' : 'Copy HTML Snippet'}</span>
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile('favicon-links.html', HTML_LINK_SNIPPET + '\n', 'text/html;charset=utf-8')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 bg-white hover:bg-[#FAF8F3] text-[#0A1633] text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Download HTML Snippet</span>
          </button>
        </div>
      </div>
    </div>
  );
};
