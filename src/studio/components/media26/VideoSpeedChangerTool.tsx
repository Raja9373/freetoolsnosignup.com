import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Gauge, Trash2, Upload } from 'lucide-react';
import {
  downloadBlobFile,
  formatBytes,
  formatDurationPrecise,
  pickSupportedVideoMime,
} from './media26Export';

const SPEED_OPTIONS = [0.25, 0.5, 1, 1.5, 2] as const;

export const VideoSpeedChangerTool: React.FC = () => {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState<number>(1.5);
  const [exporting, setExporting] = useState(false);
  const [exportBlob, setExportBlob] = useState<Blob | null>(null);
  const [exportUrl, setExportUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  }, [speed]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      if (exportUrl) URL.revokeObjectURL(exportUrl);
    };
  }, [videoUrl, exportUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    if (exportUrl) URL.revokeObjectURL(exportUrl);
    setVideoUrl(URL.createObjectURL(selected));
    setFileName(selected.name);
    setDuration(0);
    setExportBlob(null);
    setExportUrl(null);
    setError(null);
    setCopied(false);
  };

  const handleExport = async () => {
    const v = videoRef.current;
    const c = canvasRef.current;
    if (!v || !c || duration <= 0) return;

    if (typeof MediaRecorder === 'undefined' || typeof c.captureStream !== 'function') {
      setError('Canvas MediaRecorder export is not supported in this browser.');
      return;
    }

    setExporting(true);
    setError(null);
    if (exportUrl) {
      URL.revokeObjectURL(exportUrl);
      setExportUrl(null);
    }
    setExportBlob(null);

    try {
      c.width = Math.min(960, v.videoWidth || 640);
      c.height = Math.round(c.width * ((v.videoHeight || 360) / (v.videoWidth || 640)));
      const ctx = c.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');

      // Cap capture to first 8 source seconds to keep browser export snappy
      const clipEnd = Math.min(duration, 8);
      v.pause();
      v.muted = true;
      v.playbackRate = speed;

      await new Promise<void>((resolve) => {
        const onSeeked = () => {
          v.removeEventListener('seeked', onSeeked);
          resolve();
        };
        v.addEventListener('seeked', onSeeked, { once: true });
        v.currentTime = 0;
      });

      const stream = c.captureStream(25);
      const mimeType = pickSupportedVideoMime();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const done = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
      });

      recorder.start();
      await v.play();

      const pump = () => {
        ctx.drawImage(v, 0, 0, c.width, c.height);
        if (v.paused || v.ended || v.currentTime >= clipEnd - 0.03) {
          v.pause();
          if (recorder.state !== 'inactive') recorder.stop();
          rafRef.current = null;
          return;
        }
        rafRef.current = requestAnimationFrame(pump);
      };
      rafRef.current = requestAnimationFrame(pump);

      const blob = await done;
      stream.getTracks().forEach((t) => t.stop());
      setExportBlob(blob);
      setExportUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Speed export failed.');
    } finally {
      setExporting(false);
    }
  };

  const exportDuration = duration > 0 ? duration / speed : 0;

  const handleCopy = async () => {
    if (!duration) return;
    const summary = [
      `Video: ${fileName}`,
      `Playback Speed: ${speed}x`,
      `Original Duration: ${formatDurationPrecise(duration)}`,
      `Export Duration: ${formatDurationPrecise(exportDuration)}`,
      ...(exportBlob ? [`Exported WebM Size: ${formatBytes(exportBlob.size)}`] : []),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleClear = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    if (exportUrl) URL.revokeObjectURL(exportUrl);
    setVideoUrl(null);
    setExportUrl(null);
    setExportBlob(null);
    setFileName('');
    setDuration(0);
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
        aria-label="Upload Video for Speed Change"
        onChange={handleFileChange}
        className="hidden"
      />
      <canvas ref={canvasRef} className="hidden" />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Upload Video to Speed Up or Slow Down (0.25x – 2x)'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Live HTML5 playback rate preview + Canvas MediaRecorder WebM export locally in your browser.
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
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
              <p className="text-xs text-white/75 font-semibold">Selected Speed</p>
              <p data-testid="vsc-speed" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {speed}x
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Original Duration</p>
              <p data-testid="vsc-orig-dur" className="mt-1 text-xl font-extrabold text-[#0A1633] tabular-nums">
                {formatDurationPrecise(duration)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Export Duration</p>
              <p data-testid="vsc-new-dur" className="mt-1 text-xl font-extrabold text-[#7C3AED] tabular-nums">
                {formatDurationPrecise(exportDuration)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSpeed(opt)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  speed === opt
                    ? 'bg-[#0A1633] text-[#E5C158]'
                    : 'border border-[#0A1633]/15 bg-[#FAF8F3] text-[#0A1633] hover:bg-white'
                }`}
              >
                {opt}x
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <div className="space-y-3">
              <p className="text-xs font-bold text-[#0A1633]/70 uppercase tracking-wide">
                Live Preview ({speed}x Playback)
              </p>
              <video
                ref={videoRef}
                src={videoUrl}
                controls
                playsInline
                onLoadedMetadata={() => {
                  const v = videoRef.current;
                  if (v && Number.isFinite(v.duration)) {
                    setDuration(v.duration);
                    v.playbackRate = speed;
                  }
                }}
                className="w-full max-h-[260px] rounded-xl bg-black border border-[#0A1633]/15"
              />
              <button
                type="button"
                onClick={() => void handleExport()}
                disabled={exporting || duration <= 0}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
              >
                <Gauge className="w-4 h-4" />
                <span>{exporting ? `Exporting at ${speed}x...` : `Export WebM at ${speed}x`}</span>
              </button>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-bold text-[#0A1633]/70 uppercase tracking-wide">Exported Clip</p>
              {exportUrl && exportBlob ? (
                <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
                  <video
                    src={exportUrl}
                    controls
                    playsInline
                    data-testid="vsc-export-video"
                    className="w-full max-h-[240px] rounded-lg bg-black"
                  />
                  <p className="text-xs font-mono text-[#0A1633]/75">
                    Ready · {formatBytes(exportBlob.size)} · WebM @ {speed}x
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        downloadBlobFile(
                          `${(fileName || 'video').replace(/\.[^.]+$/, '')}-${speed}x.webm`,
                          exportBlob,
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download .webm</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopy()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A1633] text-[#E5C158] text-xs font-bold cursor-pointer"
                    >
                      {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
                      <span>{copied ? 'Copied' : 'Copy Summary'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-10 text-center text-xs text-[#0A1633]/55">
                  Pick a speed (0.25x–2x) and click Export WebM to render a downloadable clip.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
