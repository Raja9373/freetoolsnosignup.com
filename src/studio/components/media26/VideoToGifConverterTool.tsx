import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Film, Trash2, Upload } from 'lucide-react';
import {
  downloadBlobFile,
  formatBytes,
  formatDurationPrecise,
  pickSupportedVideoMime,
} from './media26Export';

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mime = header.match(/data:([^;]+)/)?.[1] ?? 'image/png';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export const VideoToGifConverterTool: React.FC = () => {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [duration, setDuration] = useState(0);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(3);
  const [fps, setFps] = useState<5 | 10 | 15>(10);
  const [outWidth, setOutWidth] = useState<320 | 480>(320);

  const [converting, setConverting] = useState(false);
  const [clipBlob, setClipBlob] = useState<Blob | null>(null);
  const [clipUrl, setClipUrl] = useState<string | null>(null);
  const [frames, setFrames] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      if (clipUrl) URL.revokeObjectURL(clipUrl);
    };
  }, [videoUrl, clipUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    if (clipUrl) URL.revokeObjectURL(clipUrl);
    setVideoUrl(URL.createObjectURL(selected));
    setFileName(selected.name);
    setDuration(0);
    setStartSec(0);
    setEndSec(3);
    setClipBlob(null);
    setClipUrl(null);
    setFrames([]);
    setError(null);
    setCopied(false);
  };

  const handleConvert = async () => {
    const v = videoRef.current;
    const c = canvasRef.current;
    if (!v || !c || duration <= 0) return;

    const safeStart = Math.max(0, Math.min(duration - 0.1, startSec));
    const safeEnd = Math.max(safeStart + 0.2, Math.min(duration, Math.min(safeStart + 5, endSec)));

    if (typeof MediaRecorder === 'undefined' || typeof c.captureStream !== 'function') {
      setError('Your browser does not support Canvas MediaRecorder clip recording.');
      return;
    }

    setConverting(true);
    setError(null);
    setFrames([]);
    if (clipUrl) {
      URL.revokeObjectURL(clipUrl);
      setClipUrl(null);
    }
    setClipBlob(null);

    try {
      const aspect = v.videoWidth > 0 && v.videoHeight > 0 ? v.videoHeight / v.videoWidth : 9 / 16;
      const targetH = Math.max(64, Math.round(outWidth * aspect));
      c.width = outWidth;
      c.height = targetH;
      const ctx = c.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');

      v.pause();
      v.muted = true;
      v.playbackRate = 1;

      await new Promise<void>((resolve) => {
        const onSeeked = () => {
          v.removeEventListener('seeked', onSeeked);
          resolve();
        };
        v.addEventListener('seeked', onSeeked, { once: true });
        v.currentTime = safeStart;
      });

      const stream = c.captureStream(fps);
      const mimeType = pickSupportedVideoMime();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const stopped = new Promise<Blob>((resolve) => {
        recorder.onstop = () => {
          resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
        };
      });

      const capturedFrames: string[] = [];
      const frameIntervalMs = 1000 / fps;
      let lastCaptureAt = 0;

      recorder.start();
      await v.play();

      const pump = (now: number) => {
        if (v.paused || v.ended || v.currentTime >= safeEnd) {
          v.pause();
          ctx.drawImage(v, 0, 0, c.width, c.height);
          if (capturedFrames.length < 6) {
            capturedFrames.push(c.toDataURL('image/png'));
          }
          if (recorder.state !== 'inactive') {
            recorder.stop();
          }
          rafRef.current = null;
          return;
        }
        if (now - lastCaptureAt >= frameIntervalMs) {
          ctx.drawImage(v, 0, 0, c.width, c.height);
          if (capturedFrames.length < 6) {
            capturedFrames.push(c.toDataURL('image/png'));
          }
          lastCaptureAt = now;
        }
        rafRef.current = requestAnimationFrame(pump);
      };

      rafRef.current = requestAnimationFrame(pump);
      const blob = await stopped;
      stream.getTracks().forEach((t) => t.stop());

      setClipBlob(blob);
      setClipUrl(URL.createObjectURL(blob));
      setFrames(capturedFrames);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record animated clip.');
    } finally {
      setConverting(false);
    }
  };

  const handleCopyInfo = async () => {
    if (!clipBlob) return;
    const summary = [
      `Source Video: ${fileName}`,
      `Clip Window: ${formatDurationPrecise(startSec)} → ${formatDurationPrecise(endSec)}`,
      `Settings: ${outWidth}px wide @ ${fps} FPS`,
      `Animated WebM Size: ${formatBytes(clipBlob.size)}`,
      `Sample PNG Frames Extracted: ${frames.length}`,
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
    if (clipUrl) URL.revokeObjectURL(clipUrl);
    setVideoUrl(null);
    setClipUrl(null);
    setClipBlob(null);
    setFrames([]);
    setFileName('');
    setDuration(0);
    setError(null);
    setCopied(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const clipLen = Math.max(0, Math.min(5, endSec - startSec));

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        aria-label="Upload Video for Animated Clip"
        onChange={handleFileChange}
        className="hidden"
      />
      <canvas ref={canvasRef} className="hidden" />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Upload Video to Record Looping Animated Clip (Max 5s)'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Recorded locally via Canvas + MediaRecorder — exports looping WebM clip + PNG frames.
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
            <div className="lg:col-span-6 space-y-4">
              <video
                ref={videoRef}
                src={videoUrl}
                controls
                muted
                playsInline
                onLoadedMetadata={() => {
                  const v = videoRef.current;
                  if (v && Number.isFinite(v.duration)) {
                    setDuration(v.duration);
                    setStartSec(0);
                    setEndSec(Math.min(5, Number(v.duration.toFixed(2))));
                  }
                }}
                className="w-full max-h-[260px] rounded-xl bg-black border border-[#0A1633]/15"
              />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#0A1633]">Start (sec)</span>
                  <input
                    type="number"
                    min={0}
                    max={Math.max(0, duration - 0.2)}
                    step={0.1}
                    aria-label="Clip Start Seconds"
                    value={startSec}
                    onChange={(e) => {
                      const s = Math.max(0, Number(e.target.value) || 0);
                      setStartSec(s);
                      if (endSec - s > 5) setEndSec(Number(Math.min(duration, s + 5).toFixed(2)));
                    }}
                    className="w-full h-10 px-2.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] font-mono text-xs text-[#0A1633]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#0A1633]">End (max +5s)</span>
                  <input
                    type="number"
                    min={0.2}
                    max={Math.min(duration, startSec + 5)}
                    step={0.1}
                    aria-label="Clip End Seconds"
                    value={endSec}
                    onChange={(e) => {
                      const val = Number(e.target.value) || 0.2;
                      setEndSec(Math.min(duration, Math.min(startSec + 5, val)));
                    }}
                    className="w-full h-10 px-2.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] font-mono text-xs text-[#0A1633]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#0A1633]">FPS</span>
                  <select
                    aria-label="Clip FPS"
                    value={fps}
                    onChange={(e) => setFps(Number(e.target.value) as 5 | 10 | 15)}
                    className="w-full h-10 px-2.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] text-xs font-bold text-[#0A1633]"
                  >
                    <option value={5}>5 FPS</option>
                    <option value={10}>10 FPS</option>
                    <option value={15}>15 FPS</option>
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#0A1633]">Width</span>
                  <select
                    aria-label="Clip Width"
                    value={outWidth}
                    onChange={(e) => setOutWidth(Number(e.target.value) as 320 | 480)}
                    className="w-full h-10 px-2.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] text-xs font-bold text-[#0A1633]"
                  >
                    <option value={320}>320 px</option>
                    <option value={480}>480 px</option>
                  </select>
                </label>
              </div>

              <button
                type="button"
                onClick={() => void handleConvert()}
                disabled={converting || duration <= 0}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
              >
                <Film className="w-4 h-4" />
                <span>
                  {converting
                    ? 'Recording Animated Clip...'
                    : `Record Animated Clip (${clipLen.toFixed(1)}s)`}
                </span>
              </button>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <p className="text-xs font-bold text-[#0A1633]/70 uppercase tracking-wide">
                Live Looping Animated Clip Preview
              </p>
              {clipUrl && clipBlob ? (
                <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
                  <video
                    src={clipUrl}
                    autoPlay
                    loop
                    muted
                    controls
                    playsInline
                    data-testid="vgif-preview"
                    className="w-full max-h-[240px] rounded-lg bg-black"
                  />
                  <p className="text-xs text-[#0A1633]/75 font-mono">
                    Animated WebM Clip · {formatBytes(clipBlob.size)} · {outWidth}px @ {fps} FPS
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        downloadBlobFile(
                          `${(fileName || 'clip').replace(/\.[^.]+$/, '')}-animated-clip.webm`,
                          clipBlob,
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download .webm (Animated Clip)</span>
                    </button>
                    {frames.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          downloadBlobFile(
                            `${(fileName || 'clip').replace(/\.[^.]+$/, '')}-frame-1.png`,
                            dataUrlToBlob(frames[0]),
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Frame PNG</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleCopyInfo()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633] cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied' : 'Copy Info'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-10 text-center text-xs text-[#0A1633]/55">
                  Select start/end times and click Record Animated Clip to generate a looping WebM + PNG frames locally.
                </div>
              )}
            </div>
          </div>

          {frames.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[#0A1633]/10">
              <p className="text-xs font-bold text-[#0A1633]/75">Extracted Key Frames (Click to Download PNG)</p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {frames.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      downloadBlobFile(
                        `${(fileName || 'clip').replace(/\.[^.]+$/, '')}-frame-${idx + 1}.png`,
                        dataUrlToBlob(src),
                      )
                    }
                    className="group rounded-lg overflow-hidden border border-[#0A1633]/15 bg-black cursor-pointer"
                    title={`Download Frame #${idx + 1} as PNG`}
                  >
                    <img src={src} alt={`Frame ${idx + 1}`} className="w-full h-16 object-cover group-hover:opacity-80" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
