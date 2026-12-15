import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, ShieldCheck, Smartphone, Upload } from 'lucide-react';
import { copyTextToClipboard, downloadBlobFile } from './high49Export';

const STICKERS = ['None', '✨', '🔥', '❤️', '🎉', '🚀', '😎', '🌟', '🙏'];

const BG_THEMES = [
  { id: 'indigo', label: 'Indigo Night', top: '#1e1b4b', bottom: '#4338ca' },
  { id: 'sunset', label: 'Sunset Glow', top: '#9f1239', bottom: '#ea580c' },
  { id: 'emerald', label: 'Emerald Forest', top: '#064e3b', bottom: '#059669' },
  { id: 'slate', label: 'Minimal Charcoal', top: '#0f172a', bottom: '#334155' },
];

export const WhatsappStatusMakerTool: React.FC = () => {
  const [caption, setCaption] = useState<string>('Weekend vibes — keep moving forward!');
  const [sticker, setSticker] = useState<string>('✨');
  const [themeId, setThemeId] = useState<string>('indigo');
  const [textPosition, setTextPosition] = useState<'top' | 'center' | 'bottom'>('bottom');
  const [mediaType, setMediaType] = useState<'none' | 'image' | 'video'>('none');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaUrl, setMediaUrl] = useState<string>('');
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    return () => {
      if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    };
  }, [mediaUrl]);

  const drawStatusCanvas = (
    target: HTMLCanvasElement,
    width: number,
    height: number,
  ) => {
    const ctx = target.getContext('2d');
    if (!ctx) return;

    target.width = width;
    target.height = height;

    const theme = BG_THEMES.find((t) => t.id === themeId) || BG_THEMES[0];
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, theme.top);
    grad.addColorStop(1, theme.bottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Draw uploaded image or current video frame cropped cleanly to 9:16
    const drawCover = (source: CanvasImageSource, sw: number, sh: number) => {
      if (sw <= 0 || sh <= 0) return;
      const targetRatio = width / height;
      const sourceRatio = sw / sh;
      let sx = 0;
      let sy = 0;
      let cropW = sw;
      let cropH = sh;

      if (sourceRatio > targetRatio) {
        cropW = sh * targetRatio;
        sx = (sw - cropW) / 2;
      } else {
        cropH = sw / targetRatio;
        sy = (sh - cropH) / 2;
      }
      ctx.drawImage(source, sx, sy, cropW, cropH, 0, 0, width, height);
      // Subtle dark scrim for text legibility
      ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
      ctx.fillRect(0, 0, width, height);
    };

    if (mediaType === 'image' && imgRef.current && imgRef.current.complete) {
      drawCover(imgRef.current, imgRef.current.naturalWidth, imgRef.current.naturalHeight);
    } else if (mediaType === 'video' && videoRef.current && videoRef.current.videoWidth > 0) {
      drawCover(videoRef.current, videoRef.current.videoWidth, videoRef.current.videoHeight);
    }

    // Draw sticker emoji
    const scale = width / 360;
    if (sticker !== 'None') {
      ctx.font = `${Math.round(52 * scale)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sticker, width / 2, height * 0.22);
    }

    // Wrap & draw caption text
    const trimmed = caption.trim();
    if (trimmed) {
      const fontSize = Math.round(24 * scale);
      ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const maxLineWidth = width * 0.82;
      const words = trimmed.split(/\s+/);
      const lines: string[] = [];
      let current = '';
      for (const w of words) {
        const test = current ? `${current} ${w}` : w;
        if (ctx.measureText(test).width > maxLineWidth && current) {
          lines.push(current);
          current = w;
        } else {
          current = test;
        }
      }
      if (current) lines.push(current);

      const lineHeight = fontSize * 1.35;
      const blockHeight = lines.length * lineHeight;
      let startY = height * 0.78 - blockHeight / 2;
      if (textPosition === 'top') startY = height * 0.34;
      if (textPosition === 'center') startY = height * 0.52 - blockHeight / 2;

      const padX = Math.round(18 * scale);
      const padY = Math.round(14 * scale);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.62)';
      ctx.fillRect(
        width * 0.07,
        startY - padY,
        width * 0.86,
        blockHeight + padY * 2,
      );

      ctx.fillStyle = '#ffffff';
      lines.forEach((line, idx) => {
        ctx.fillText(line, width / 2, startY + idx * lineHeight + lineHeight / 2);
      });
    }
  };

  useEffect(() => {
    if (canvasRef.current) {
      drawStatusCanvas(canvasRef.current, 360, 640);
    }
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCopied(false);

    const url = URL.createObjectURL(file);
    setMediaUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    setMediaFile(file);

    if (file.type.startsWith('video/')) {
      setMediaType('video');
      setVideoDuration(0);
    } else if (file.type.startsWith('image/')) {
      setMediaType('image');
      setVideoDuration(0);
      const img = new Image();
      img.onload = () => {
        imgRef.current = img;
        if (canvasRef.current) drawStatusCanvas(canvasRef.current, 360, 640);
      };
      img.src = url;
    }
  };

  const handleDownloadJpg = () => {
    const exportCanvas = document.createElement('canvas');
    drawStatusCanvas(exportCanvas, 1080, 1920);
    exportCanvas.toBlob(
      (blob) => {
        if (blob) downloadBlobFile('whatsapp-status-9x16.jpg', blob);
      },
      'image/jpeg',
      0.92,
    );
  };

  const handleDownloadOwnVideo = () => {
    if (!mediaFile || mediaType !== 'video') return;
    const ext = mediaFile.name.split('.').pop() || 'mp4';
    downloadBlobFile(`whatsapp-status-clip.${ext}`, mediaFile);
  };

  const handleCopyCaption = async () => {
    const text = sticker !== 'None' ? `${sticker} ${caption}`.trim() : caption.trim();
    if (!text) return;
    if (await copyTextToClipboard(text)) setCopied(true);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-indigo-600" />
            WhatsApp Status Maker (9:16 Canvas Editor)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Create vertical 9:16 (1080&times;1920) WhatsApp Status cards from your own image, video frame, text, and emoji stickers directly in your browser.
          </p>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            <strong>Own Files Only:</strong> Upload only your own photos or videos. Everything renders privately on your local HTML5 Canvas — nothing leaves your device.
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Controls */}
          <div className="lg:col-span-7 space-y-4">
            <label
              htmlFor="wsm-upload"
              className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center cursor-pointer hover:border-indigo-400 transition-colors"
            >
              <Upload className="w-5 h-5 text-indigo-600 mb-1" />
              <span className="text-xs font-semibold text-slate-700">
                {mediaFile ? `Loaded: ${mediaFile.name}` : 'Upload Your Own Photo or Video (Optional)'}
              </span>
              <span className="text-[11px] text-slate-500 mt-0.5">
                Auto-cropped to 9:16 portrait (1080&times;1920 JPG export)
              </span>
              <input
                id="wsm-upload"
                type="file"
                accept="image/*,video/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            {mediaType === 'video' && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 space-y-2">
                <p>
                  <strong>30-Second WhatsApp Status Trim Note:</strong> WhatsApp Status supports video clips up to{' '}
                  <strong>30 seconds</strong>.
                  {videoDuration > 0 && (
                    <>
                      {' '}
                      Your uploaded clip is <strong>{videoDuration.toFixed(1)}s</strong>
                      {videoDuration > 30
                        ? ' — trim it to 30 seconds inside WhatsApp or our Video Trimmer before posting.'
                        : ' — fits within the 30-second WhatsApp limit.'}
                    </>
                  )}
                </p>
                <video
                  ref={videoRef}
                  src={mediaUrl}
                  controls
                  muted
                  onLoadedMetadata={(e) => {
                    setVideoDuration(e.currentTarget.duration || 0);
                    if (canvasRef.current) drawStatusCanvas(canvasRef.current, 360, 640);
                  }}
                  onSeeked={() => {
                    if (canvasRef.current) drawStatusCanvas(canvasRef.current, 360, 640);
                  }}
                  className="w-full max-h-40 rounded-lg bg-slate-900"
                />
              </div>
            )}

            <div>
              <label htmlFor="wsm-text" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Status Text Overlay
              </label>
              <textarea
                id="wsm-text"
                rows={3}
                value={caption}
                onChange={(e) => {
                  setCaption(e.target.value);
                  setCopied(false);
                }}
                className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                placeholder="Write your status caption..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="wsm-theme" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                  Background Gradient
                </label>
                <select
                  id="wsm-theme"
                  value={themeId}
                  onChange={(e) => setThemeId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  {BG_THEMES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="wsm-pos" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                  Text Position
                </label>
                <select
                  id="wsm-pos"
                  value={textPosition}
                  onChange={(e) => setTextPosition(e.target.value as 'top' | 'center' | 'bottom')}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="top">Top</option>
                  <option value="center">Center</option>
                  <option value="bottom">Bottom</option>
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">
                Sticker Emoji
              </span>
              <div className="flex flex-wrap gap-1.5">
                {STICKERS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSticker(s)}
                    className={`rounded-lg px-2.5 py-1.5 text-sm font-semibold border transition-colors ${
                      sticker === s
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleDownloadJpg}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Download className="w-4 h-4" />
                Download 9:16 Status JPG
              </button>
              {mediaType === 'video' && (
                <button
                  type="button"
                  onClick={handleDownloadOwnVideo}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <Download className="w-4 h-4" />
                  Download Video File
                </button>
              )}
              <button
                type="button"
                onClick={handleCopyCaption}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Caption' : 'Copy Caption'}
              </button>
            </div>
          </div>

          {/* 9:16 Live Preview */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <p className="text-xs font-semibold uppercase text-slate-500 mb-2">
              Live 9:16 Status Preview (1080&times;1920 Export)
            </p>
            <div className="rounded-2xl border-4 border-slate-800 bg-slate-900 p-1.5 shadow-lg">
              <canvas
                ref={canvasRef}
                width={360}
                height={640}
                data-testid="wsm-canvas"
                className="w-56 sm:w-64 aspect-[9/16] rounded-xl block"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
