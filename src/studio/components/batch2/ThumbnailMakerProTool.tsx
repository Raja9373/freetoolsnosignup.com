import React, { useEffect, useRef, useState } from 'react';
import { Download, Shapes, Upload } from 'lucide-react';

type ThumbFontStyle = 'Bold' | 'Impact' | 'Modern';
type BackdropShape = 'none' | 'rect' | 'circle';

const THUMB_EMOJIS = ['🔥', '🚀', '😱', '💯', '⚡', '🎯', '🏆', '💥', '✅', '👀'];

export const ThumbnailMakerProTool: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);

  const [bgImg, setBgImg] = useState<HTMLImageElement | null>(null);
  const [bgColor1, setBgColor1] = useState('#0A1633');
  const [bgColor2, setBgColor2] = useState('#7C3AED');

  const [title, setTitle] = useState('10X FASTER WORKFLOW!');
  const [subtitle, setSubtitle] = useState('ZERO SIGNUP • FREE STEP-BY-STEP GUIDE');
  const [emoji, setEmoji] = useState('🔥');
  const [fontStyle, setFontStyle] = useState<ThumbFontStyle>('Impact');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [textSize, setTextSize] = useState(86);

  const [shape, setShape] = useState<BackdropShape>('rect');
  const [shapeColor, setShapeColor] = useState('#C9A227');

  // Position in 1280x720 coordinates (drag on canvas to reposition!)
  const [textPos, setTextPos] = useState({ x: 88, y: 310 });
  const [isDraggingText, setIsDraggingText] = useState(false);

  const handleUploadBg = (file: File | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      setBgImg(img);
    };
    img.src = url;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1280;
    const H = 720;

    // 1. Draw background gradient or uploaded image cover
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, bgColor1);
    grad.addColorStop(1, bgColor2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    if (bgImg) {
      const scale = Math.max(W / bgImg.width, H / bgImg.height);
      const dw = bgImg.width * scale;
      const dh = bgImg.height * scale;
      ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
      // Contrast scrim so headline always pops like a YouTube thumbnail
      const scrim = ctx.createLinearGradient(0, 0, W, 0);
      scrim.addColorStop(0, 'rgba(10,22,51,0.75)');
      scrim.addColorStop(1, 'rgba(10,22,51,0.22)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, W, H);
    } else {
      // Subtle radial glow + diagonal accents
      const glow = ctx.createRadialGradient(W * 0.78, H * 0.35, 30, W * 0.78, H * 0.35, 420);
      glow.addColorStop(0, 'rgba(201,162,39,0.42)');
      glow.addColorStop(1, 'rgba(201,162,39,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Crisp creator border
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, W - 10, H - 10);

    // 3. Configure font
    const fontFamily =
      fontStyle === 'Impact'
        ? 'Impact, "Arial Black", sans-serif'
        : fontStyle === 'Modern'
          ? '"Plus Jakarta Sans", system-ui, sans-serif'
          : '"Arial Black", system-ui, sans-serif';

    ctx.font = `900 ${textSize}px ${fontFamily}`;
    const displayTitle = title.trim() || 'YOUR TITLE HERE';
    const titleWords = displayTitle.split(/\s+/);
    const lines: string[] = [];
    let current = '';
    for (const w of titleWords) {
      const test = (current + ' ' + w).trim();
      if (ctx.measureText(test).width > W - 180 && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    const lineHeight = textSize * 1.1;
    const blockW = Math.max(...lines.map((l) => ctx.measureText(l).width), 280) + 56;
    const blockH = lines.length * lineHeight + 28;

    // 4. Optional shape behind text
    if (shape === 'rect') {
      ctx.save();
      ctx.fillStyle = shapeColor;
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.roundRect(textPos.x - 24, textPos.y - textSize * 0.88, blockW, blockH, 20);
      ctx.fill();
      ctx.restore();
    } else if (shape === 'circle') {
      ctx.save();
      ctx.fillStyle = shapeColor;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.arc(textPos.x + blockW * 0.45, textPos.y + blockH * 0.15, Math.max(180, blockH * 0.82), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Title text with heavy outline + shadow
    ctx.save();
    ctx.font = `900 ${textSize}px ${fontFamily}`;
    ctx.textBaseline = 'alphabetic';
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    ctx.lineWidth = Math.max(6, Math.round(textSize * 0.09));
    ctx.strokeStyle = '#0A1633';
    ctx.fillStyle = textColor;

    lines.forEach((line, idx) => {
      const ly = textPos.y + idx * lineHeight;
      ctx.strokeText(line, textPos.x, ly);
      ctx.fillText(line, textPos.x, ly);
    });
    ctx.restore();

    // 6. Subtitle pill
    if (subtitle.trim()) {
      ctx.save();
      ctx.font = '800 32px system-ui, sans-serif';
      const subText = subtitle.trim();
      const sw = ctx.measureText(subText).width + 44;
      const sy = textPos.y + lines.length * lineHeight + 18;
      ctx.fillStyle = '#0A1633';
      ctx.beginPath();
      ctx.roundRect(textPos.x, sy - 38, sw, 52, 12);
      ctx.fill();
      ctx.fillStyle = '#E5C158';
      ctx.fillText(subText, textPos.x + 22, sy);
      ctx.restore();
    }

    // 7. Emoji sticker
    if (emoji) {
      ctx.save();
      ctx.font = '148px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 18;
      ctx.fillText(emoji, W - 230, H - 110);
      ctx.restore();
    }
  }, [bgImg, bgColor1, bgColor2, title, subtitle, emoji, fontStyle, textColor, textSize, shape, shapeColor, textPos]);

  const moveFromPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(40, Math.min(920, ((e.clientX - rect.left) / rect.width) * 1280));
    const y = Math.max(90, Math.min(540, ((e.clientY - rect.top) / rect.height) * 720));
    setTextPos({ x: Math.round(x), y: Math.round(y) });
  };

  const handleDownloadJpg = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'thumbnail-1280x720.jpg';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      },
      'image/jpeg',
      0.94,
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <input
        ref={bgInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => handleUploadBg(e.target.files?.[0])}
        className="hidden"
      />

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Title Text (Bold Headline)</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-bold"
          />
        </label>

        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Subtitle Tag</span>
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          />
        </label>

        <div className="grid grid-cols-3 gap-2">
          <label className="block text-xs">
            <span className="font-semibold text-[#0A1633]">Font</span>
            <select
              value={fontStyle}
              onChange={(e) => setFontStyle(e.target.value as ThumbFontStyle)}
              className="mt-1 w-full h-9 px-2 rounded-lg border border-[#0A1633]/20 bg-white text-xs"
            >
              <option value="Bold">Bold</option>
              <option value="Impact">Impact</option>
              <option value="Modern">Modern</option>
            </select>
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[#0A1633]">Text Color</span>
            <input
              type="color"
              value={textColor}
              onChange={(e) => setTextColor(e.target.value)}
              className="mt-1 block w-full h-9 rounded-lg border border-[#0A1633]/20 cursor-pointer"
            />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[#0A1633]">Size ({textSize}px)</span>
            <input
              type="range"
              min={48}
              max={120}
              value={textSize}
              onChange={(e) => setTextSize(Number(e.target.value))}
              className="mt-3 w-full accent-[#7C3AED]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <button
            type="button"
            onClick={() => bgInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#0A1633] text-white text-xs font-semibold cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{bgImg ? 'Change BG Image' : 'Upload BG'}</span>
          </button>
          {bgImg && (
            <button
              type="button"
              onClick={() => setBgImg(null)}
              className="h-9 px-2.5 text-xs font-semibold text-red-600 cursor-pointer"
            >
              Use Gradient
            </button>
          )}
          <input
            type="color"
            value={bgColor1}
            onChange={(e) => setBgColor1(e.target.value)}
            aria-label="Background color 1"
            className="w-9 h-9 rounded-lg border border-[#0A1633]/20 cursor-pointer"
          />
          <input
            type="color"
            value={bgColor2}
            onChange={(e) => setBgColor2(e.target.value)}
            aria-label="Background color 2"
            className="w-9 h-9 rounded-lg border border-[#0A1633]/20 cursor-pointer"
          />
        </div>

        {/* Shape Behind Text */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-[#0A1633]">
            <Shapes className="w-3.5 h-3.5" /> Shape:
          </span>
          {(['none', 'rect', 'circle'] as const).map((sh) => (
            <button
              key={sh}
              type="button"
              onClick={() => setShape(sh)}
              className={`px-2.5 py-1.5 rounded-lg font-semibold border cursor-pointer capitalize ${
                shape === sh ? 'bg-[#0A1633] text-white border-[#0A1633]' : 'bg-white border-[#0A1633]/15'
              }`}
            >
              {sh === 'rect' ? 'Rectangle' : sh}
            </button>
          ))}
          <input
            type="color"
            value={shapeColor}
            onChange={(e) => setShapeColor(e.target.value)}
            aria-label="Shape backdrop color"
            className="w-8 h-8 rounded border border-[#0A1633]/20 cursor-pointer"
          />
        </div>

        {/* Emoji / Sticker Picker */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="font-semibold text-[#0A1633] mr-1">Sticker:</span>
          {THUMB_EMOJIS.map((em) => (
            <button
              key={em}
              type="button"
              onClick={() => setEmoji(em)}
              className={`w-8 h-8 rounded-lg border text-base cursor-pointer ${
                emoji === em ? 'bg-[#0A1633] border-[#0A1633]' : 'bg-white border-[#0A1633]/15'
              }`}
            >
              {em}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setEmoji('')}
            className="px-2 py-1 text-xs text-[#0A1633]/65 cursor-pointer"
          >
            None
          </button>
        </div>
      </div>

      {/* Live 1280x720 Canvas Preview */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#0A1633]/75">
            Live Preview (1280×720) — Drag directly on canvas to move text
          </span>
          <button
            type="button"
            onClick={handleDownloadJpg}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#B28E1D] text-[#0A1633] text-xs sm:text-sm font-bold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Thumbnail JPG (1280×720)</span>
          </button>
        </div>

        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          onPointerDown={(e) => {
            setIsDraggingText(true);
            moveFromPointer(e);
          }}
          onPointerMove={(e) => {
            if (isDraggingText) moveFromPointer(e);
          }}
          onPointerUp={() => setIsDraggingText(false)}
          onPointerLeave={() => setIsDraggingText(false)}
          className="w-full h-auto rounded-xl border border-[#0A1633]/15 shadow-md cursor-move touch-none"
        />
      </div>
    </div>
  );
};
