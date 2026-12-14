import React, { useEffect, useRef, useState } from 'react';
import { Camera, Check, Copy, Download, Grid, Trash2, Upload } from 'lucide-react';
import { downloadBlobFile, formatDurationPrecise } from './media26Export';

interface CapturedThumb {
  label: string;
  timeSec: number;
  dataUrl: string;
  width: number;
  height: number;
}

function seekVideoOnce(video: HTMLVideoElement, targetTime: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const clamped = Math.max(0, Math.min(video.duration || 0, targetTime));
    const onSeeked = () => {
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
      resolve();
    };
    const onError = () => {
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
      reject(new Error('Failed to seek video frame'));
    };
    video.addEventListener('seeked', onSeeked, { once: true });
    video.addEventListener('error', onError, { once: true });
    if (Math.abs(video.currentTime - clamped) < 0.01 && video.readyState >= 2) {
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
      resolve();
      return;
    }
    video.currentTime = clamped;
  });
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mime = header.match(/data:([^;]+)/)?.[1] ?? 'image/png';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export const VideoThumbnailExtractorTool: React.FC = () => {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [duration, setDuration] = useState(0);
  const [seekTime, setSeekTime] = useState(0);
  const [singleThumb, setSingleThumb] = useState<CapturedThumb | null>(null);
  const [trioThumbs, setTrioThumbs] = useState<CapturedThumb[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(URL.createObjectURL(selected));
    setFileName(selected.name);
    setDuration(0);
    setSeekTime(0);
    setSingleThumb(null);
    setTrioThumbs([]);
    setError(null);
    setCopied(false);
  };

  const drawCurrentVideoFrame = (label: string): CapturedThumb | null => {
    const v = videoRef.current;
    const c = canvasRef.current;
    if (!v || !c || v.videoWidth === 0 || v.videoHeight === 0) return null;
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(v, 0, 0, c.width, c.height);
    return {
      label,
      timeSec: v.currentTime,
      dataUrl: c.toDataURL('image/png'),
      width: c.width,
      height: c.height,
    };
  };

  const handleCaptureSingle = () => {
    const thumb = drawCurrentVideoFrame(`Frame @ ${formatDurationPrecise(seekTime)}`);
    if (!thumb) {
      setError('Wait for the video to load before capturing a frame.');
      return;
    }
    setSingleThumb(thumb);
    setError(null);
    setCopied(false);
  };

  const handleCaptureTrio = async () => {
    const v = videoRef.current;
    if (!v || duration <= 0) return;
    setBusy(true);
    setError(null);
    try {
      v.pause();
      const points: Array<{ label: string; time: number }> = [
        { label: 'Start', time: Math.min(0.05, duration * 0.05) },
        { label: 'Middle', time: duration * 0.5 },
        { label: 'End', time: Math.max(0, duration - Math.min(0.15, duration * 0.1)) },
      ];
      const captured: CapturedThumb[] = [];
      for (const pt of points) {
        await seekVideoOnce(v, pt.time);
        const frame = drawCurrentVideoFrame(pt.label);
        if (frame) captured.push(frame);
      }
      setTrioThumbs(captured);
      if (captured.length > 0 && !singleThumb) {
        setSingleThumb(captured[0]);
      }
      setSeekTime(v.currentTime);
    } catch {
      setError('Could not seek video to capture 3 frames.');
    } finally {
      setBusy(false);
    }
  };

  const downloadThumb = (thumb: CapturedThumb, format: 'png' | 'jpeg') => {
    const base = (fileName || 'video').replace(/\.[^.]+$/, '');
    const safeLabel = thumb.label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (format === 'png') {
      downloadBlobFile(`${base}-${safeLabel}.png`, dataUrlToBlob(thumb.dataUrl));
      return;
    }
    const c = canvasRef.current;
    if (!c) return;
    const img = new Image();
    img.onload = () => {
      c.width = thumb.width;
      c.height = thumb.height;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const jpgUrl = c.toDataURL('image/jpeg', 0.92);
      downloadBlobFile(`${base}-${safeLabel}.jpg`, dataUrlToBlob(jpgUrl));
    };
    img.src = thumb.dataUrl;
  };

  const handleCopySummary = async () => {
    const lines = [
      `Video: ${fileName}`,
      `Duration: ${formatDurationPrecise(duration)}`,
      ...(singleThumb ? [`Captured Frame: ${singleThumb.label} (${singleThumb.width}×${singleThumb.height})`] : []),
      ...(trioThumbs.length > 0
        ? [
            '3-Frame Strip:',
            ...trioThumbs.map(
              (t) => `- ${t.label} @ ${formatDurationPrecise(t.timeSec)} (${t.width}×${t.height})`,
            ),
          ]
        : []),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleClear = () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(null);
    setFileName('');
    setDuration(0);
    setSeekTime(0);
    setSingleThumb(null);
    setTrioThumbs([]);
    setError(null);
    setCopied(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        aria-label="Upload Video for Thumbnails"
        onChange={handleFileChange}
        className="hidden"
      />
      <canvas ref={canvasRef} className="hidden" />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Upload Video to Extract High-Res Thumbnails'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Seek to any exact frame or grab Start / Middle / End frames directly on HTML5 Canvas.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{videoUrl ? 'Change Video' : 'Upload Video'}</span>
          </button>
          {videoUrl && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633]/75 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900">
          {error}
        </div>
      )}

      {videoUrl && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 space-y-3">
              <video
                ref={videoRef}
                src={videoUrl}
                controls
                playsInline
                onLoadedMetadata={() => {
                  const v = videoRef.current;
                  if (v && Number.isFinite(v.duration)) {
                    setDuration(v.duration);
                  }
                }}
                onTimeUpdate={() => {
                  if (videoRef.current) setSeekTime(videoRef.current.currentTime);
                }}
                className="w-full max-h-[280px] rounded-xl bg-black border border-[#0A1633]/15"
              />
              <label className="block space-y-1.5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
                <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
                  <span>Seek Frame Position</span>
                  <span className="font-mono text-[#7C3AED]">
                    {formatDurationPrecise(seekTime)} / {formatDurationPrecise(duration)}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Seek Frame Slider"
                  min={0}
                  max={Math.max(0.01, duration)}
                  step={0.05}
                  value={seekTime}
                  onChange={(e) => {
                    const t = Number(e.target.value);
                    setSeekTime(t);
                    if (videoRef.current) videoRef.current.currentTime = t;
                  }}
                  className="w-full accent-[#7C3AED]"
                />
              </label>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleCaptureSingle}
                  disabled={duration <= 0 || busy}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>Capture Frame</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCaptureTrio()}
                  disabled={duration <= 0 || busy}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
                >
                  <Grid className="w-4 h-4" />
                  <span>{busy ? 'Capturing 3 Frames...' : 'Capture 3 Frames (Start/Middle/End)'}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <p className="text-xs font-bold text-[#0A1633]/70 uppercase tracking-wide">Captured Frame Preview</p>
              {singleThumb ? (
                <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
                  <img
                    src={singleThumb.dataUrl}
                    alt={singleThumb.label}
                    data-testid="vte-single-preview"
                    className="w-full max-h-[240px] object-contain rounded-lg bg-black"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#0A1633]/75">
                    <span className="font-bold">{singleThumb.label}</span>
                    <span className="font-mono">
                      {singleThumb.width}×{singleThumb.height}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => downloadThumb(singleThumb, 'png')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PNG</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadThumb(singleThumb, 'jpeg')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download JPG</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopySummary()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633] cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Info Copied' : 'Copy Info'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-10 text-center text-xs text-[#0A1633]/55">
                  Click &ldquo;Capture Frame&rdquo; or &ldquo;Capture 3 Frames&rdquo; to extract real Canvas thumbnails.
                </div>
              )}
            </div>
          </div>

          {trioThumbs.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-[#0A1633]/10">
              <p className="text-sm font-bold text-[#0A1633]">Start / Middle / End Thumbnail Grid</p>
              <div data-testid="vte-trio-grid" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {trioThumbs.map((thumb) => (
                  <div
                    key={thumb.label}
                    className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 space-y-2"
                  >
                    <img
                      src={thumb.dataUrl}
                      alt={`${thumb.label} thumbnail`}
                      className="w-full h-36 object-contain rounded-lg bg-black"
                    />
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#0A1633]">{thumb.label}</span>
                      <span className="font-mono text-[#0A1633]/65">{formatDurationPrecise(thumb.timeSec)}</span>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => downloadThumb(thumb, 'png')}
                        className="flex-1 py-1.5 rounded-lg bg-[#7C3AED] text-white text-[11px] font-bold cursor-pointer"
                      >
                        PNG
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadThumb(thumb, 'jpeg')}
                        className="flex-1 py-1.5 rounded-lg bg-[#0A1633] text-[#E5C158] text-[11px] font-bold cursor-pointer"
                      >
                        JPG
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
