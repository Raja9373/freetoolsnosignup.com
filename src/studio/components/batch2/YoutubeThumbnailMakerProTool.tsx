import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Download, Upload } from 'lucide-react';

type YtTemplateId = 'Gaming' | 'Vlog' | 'Tech' | 'Finance' | 'Cooking';

const YT_TEMPLATES: Record<
  YtTemplateId,
  {
    bg1: string;
    bg2: string;
    accent: string;
    titleColor: string;
    tagLabel: string;
    defaultEmoji: string;
  }
> = {
  Gaming: {
    bg1: '#1E1B4B',
    bg2: '#7C3AED',
    accent: '#22D3EE',
    titleColor: '#FFFFFF',
    tagLabel: 'PRO GAMEPLAY',
    defaultEmoji: '🎮',
  },
  Vlog: {
    bg1: '#7C2D12',
    bg2: '#EA580C',
    accent: '#FDE047',
    titleColor: '#FFFFFF',
    tagLabel: 'DAILY VLOG',
    defaultEmoji: '✈️',
  },
  Tech: {
    bg1: '#0A1633',
    bg2: '#1D4ED8',
    accent: '#C9A227',
    titleColor: '#FFFFFF',
    tagLabel: 'HONEST REVIEW',
    defaultEmoji: '⚡',
  },
  Finance: {
    bg1: '#064E3B',
    bg2: '#059669',
    accent: '#FACC15',
    titleColor: '#FFFFFF',
    tagLabel: 'MONEY GUIDE',
    defaultEmoji: '📈',
  },
  Cooking: {
    bg1: '#7F1D1D',
    bg2: '#D97706',
    accent: '#FEF08A',
    titleColor: '#FFFFFF',
    tagLabel: '10-MIN RECIPE',
    defaultEmoji: '🍲',
  },
};

export const YoutubeThumbnailMakerProTool: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);

  const [template, setTemplate] = useState<YtTemplateId>('Tech');
  const [title, setTitle] = useState('STOP MAKING THIS MISTAKE!');
  const [channelName, setChannelName] = useState('@TechCreatorPro');
  const [duration, setDuration] = useState('12:45');
  const [emoji, setEmoji] = useState('⚡');
  const [bgImg, setBgImg] = useState<HTMLImageElement | null>(null);

  const handleTemplateSelect = (tpl: YtTemplateId) => {
    setTemplate(tpl);
    setEmoji(YT_TEMPLATES[tpl].defaultEmoji);
  };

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
    const cfg = YT_TEMPLATES[template];

    // Background gradient or uploaded photo
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, cfg.bg1);
    grad.addColorStop(1, cfg.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    if (bgImg) {
      const scale = Math.max(W / bgImg.width, H / bgImg.height);
      const dw = bgImg.width * scale;
      const dh = bgImg.height * scale;
      ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
      const overlay = ctx.createLinearGradient(0, 0, W, 0);
      overlay.addColorStop(0, 'rgba(10, 18, 38, 0.85)');
      overlay.addColorStop(0.65, 'rgba(10, 18, 38, 0.45)');
      overlay.addColorStop(1, 'rgba(10, 18, 38, 0.18)');
      ctx.fillStyle = overlay;
      ctx.fillRect(0, 0, W, H);
    } else {
      // Dynamic geometric accent stripes for non-photo template
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = cfg.accent;
      ctx.beginPath();
      ctx.arc(W * 0.84, H * 0.45, 290, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Accent bar
    ctx.fillStyle = cfg.accent;
    ctx.fillRect(0, 0, W, 12);

    // Top-left YouTube Tag pill
    ctx.save();
    ctx.font = '900 28px system-ui, sans-serif';
    const tagW = ctx.measureText(cfg.tagLabel).width + 40;
    ctx.fillStyle = cfg.accent;
    ctx.beginPath();
    ctx.roundRect(72, 68, tagW, 50, 10);
    ctx.fill();
    ctx.fillStyle = '#0A1633';
    ctx.fillText(cfg.tagLabel, 92, 103);
    ctx.restore();

    // Big Bold Headline (left 65% of canvas)
    ctx.save();
    ctx.font = '900 84px Impact, "Arial Black", sans-serif';
    const words = (title.trim() || 'WATCH THIS NOW').split(/\s+/);
    const lines: string[] = [];
    let line = '';
    for (const w of words) {
      const test = (line + ' ' + w).trim();
      if (ctx.measureText(test).width > 760 && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);

    ctx.shadowColor = 'rgba(0,0,0,0.75)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#090D16';
    lines.slice(0, 4).forEach((l, idx) => {
      const y = 245 + idx * 96;
      ctx.fillStyle = idx === 1 ? cfg.accent : cfg.titleColor;
      ctx.strokeText(l, 72, y);
      ctx.fillText(l, 72, y);
    });
    ctx.restore();

    // Channel Name badge bottom-left
    if (channelName.trim()) {
      ctx.save();
      ctx.font = '700 28px system-ui, sans-serif';
      const cw = ctx.measureText(channelName.trim()).width + 38;
      ctx.fillStyle = 'rgba(10, 22, 51, 0.88)';
      ctx.beginPath();
      ctx.roundRect(72, H - 98, cw, 48, 24);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(channelName.trim(), 91, H - 65);
      ctx.restore();
    }

    // Large Emoji Focal Badge right side
    if (emoji.trim()) {
      ctx.save();
      ctx.font = '185px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 24;
      ctx.fillText(emoji.trim(), W - 295, H * 0.56);
      ctx.restore();
    }

    // YouTube Duration Badge bottom-right (e.g. 12:45)
    if (duration.trim()) {
      ctx.save();
      ctx.font = '800 32px system-ui, sans-serif';
      const dw = ctx.measureText(duration.trim()).width + 32;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.88)';
      ctx.beginPath();
      ctx.roundRect(W - dw - 28, H - 76, dw, 48, 8);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(duration.trim(), W - dw - 12, H - 41);
      ctx.restore();
    }
  }, [template, title, channelName, duration, emoji, bgImg]);

  const handleDownloadJpg = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `youtube-thumbnail-${template.toLowerCase()}-1280x720.jpg`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      },
      'image/jpeg',
      0.95,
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

      {/* 5 Instant YouTube Templates */}
      <div className="bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10 space-y-4">
        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-[#0A1633]/70 mb-2">
            Choose YouTube Niche Template (5 Presets)
          </span>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(YT_TEMPLATES) as YtTemplateId[]).map((tpl) => (
              <button
                key={tpl}
                type="button"
                onClick={() => handleTemplateSelect(tpl)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                  template === tpl
                    ? 'bg-[#0A1633] text-white border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                {YT_TEMPLATES[tpl].defaultEmoji} {tpl}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <label className="sm:col-span-2 block text-xs">
            <span className="font-semibold text-[#0A1633]">Video Title Overlay</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-bold"
            />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[#0A1633]">Channel Name</span>
            <input
              type="text"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
            />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[#0A1633]">Duration Badge</span>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="12:45"
              className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-mono"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => bgInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0A1633] text-white text-xs font-semibold cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{bgImg ? 'Change Background Photo' : 'Upload Background Photo'}</span>
          </button>
          {bgImg && (
            <button
              type="button"
              onClick={() => setBgImg(null)}
              className="text-xs font-semibold text-red-600 cursor-pointer"
            >
              Reset to Template Background
            </button>
          )}
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0A1633]">
            <span>Emoji:</span>
            <input
              type="text"
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              className="w-14 h-9 px-2 text-center rounded-lg border border-[#0A1633]/20 bg-white text-base"
            />
          </label>
        </div>
      </div>

      {/* Live Preview */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" /> YouTube Ready · 1280×720 HD
          </span>
          <button
            type="button"
            onClick={handleDownloadJpg}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#B28E1D] text-[#0A1633] text-xs sm:text-sm font-bold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download YouTube JPG (1280×720)</span>
          </button>
        </div>

        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          className="w-full h-auto rounded-xl border border-[#0A1633]/15 shadow-md"
        />
      </div>
    </div>
  );
};
