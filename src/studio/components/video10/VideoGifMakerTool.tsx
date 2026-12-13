import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileVideo,
  Loader2,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  formatSeconds,
  formatVideoBytes,
  probeVideoMetadata,
  triggerVideoDownload,
  VideoMetadata,
  videoToGifReal,
  VideoToGifResult,
} from '../../engines/videoBatch3Engine';

export const VideoGifMakerTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<VideoMetadata | null>(null);
  const [startSec, setStartSec] = useState(0);
  const [durationSec, setDurationSec] = useState(5);
  const [fps, setFps] = useState(12);
  const [width, setWidth] = useState(480);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VideoToGifResult | null>(null);
  const [gifUrl, setGifUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (gifUrl) URL.revokeObjectURL(gifUrl);
    };
  }, [gifUrl]);

  const handleFile = async (incoming: File) => {
    setError(null);
    setResult(null);
    if (gifUrl) {
      URL.revokeObjectURL(gifUrl);
      setGifUrl(null);
    }
    setFile(incoming);
    const info = await probeVideoMetadata(incoming);
    setMeta(info);
    setStartSec(0);
    setDurationSec(Math.min(5, Math.max(1, Number(info.duration.toFixed(1)))));
  };

  const handleMakeGif = async () => {
    if (!file) return;
    setProcessing(true);
    setProgress(6);
    setStatus('Loading FFmpeg...');
    setError(null);
    try {
      const res = await videoToGifReal(file, { startSec, durationSec, fps, width }, (pct, msg) => {
        setProgress(pct);
        if (msg) setStatus(msg);
      });
      setResult(res);
      setGifUrl(URL.createObjectURL(res.blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'GIF generation failed.');
    } finally {
      setProcessing(false);
    }
  };

  const maxDur = meta?.duration || 10;

  return (
    <div className="space-y-6">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) void handleFile(f);
        }}
        className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center transition-colors hover:border-[#0A1633]/40"
      >
        <input
          ref={inputRef}
          type="file"
          accept="video/*,.mp4,.mov,.webm"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
            e.target.value = '';
          }}
        />
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0A1633] text-[#C9A227]">
          <Upload className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-[#0A1633]">
          {file ? file.name : 'Upload MP4 Video to Create Animated GIF'}
        </h3>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          {file && meta
            ? `${meta.width}×${meta.height} · ${formatSeconds(meta.duration)} · ${formatVideoBytes(file.size)}`
            : 'Pick any 5-second highlight clip, tune FPS and width, and export a smooth high-color GIF.'}
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#142652]"
        >
          <FileVideo className="h-4 w-4 text-[#C9A227]" />
          {file ? 'Choose Another Video' : 'Select Video File'}
        </button>
      </div>

      {file && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="gif-start" className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                Start Time (sec)
              </label>
              <input
                id="gif-start"
                type="number"
                min={0}
                max={Math.max(0, maxDur - 0.5)}
                step={0.5}
                value={startSec}
                onChange={(e) => setStartSec(Math.max(0, parseFloat(e.target.value) || 0))}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-[#0A1633] tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="gif-duration" className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                Clip Length (sec)
              </label>
              <input
                id="gif-duration"
                type="number"
                min={0.5}
                max={Math.min(15, maxDur)}
                step={0.5}
                value={durationSec}
                onChange={(e) => setDurationSec(Math.max(0.5, Math.min(15, parseFloat(e.target.value) || 5)))}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-[#0A1633] tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="gif-fps" className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                Frame Rate (FPS)
              </label>
              <select
                id="gif-fps"
                value={fps}
                onChange={(e) => setFps(parseInt(e.target.value, 10))}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-[#0A1633] tabular-nums"
              >
                <option value={8}>8 FPS (Compact)</option>
                <option value={12}>12 FPS (Smooth)</option>
                <option value={15}>15 FPS (Crisp)</option>
                <option value={20}>20 FPS (Ultra Smooth)</option>
              </select>
            </div>

            <div>
              <label htmlFor="gif-width" className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                Output Width
              </label>
              <select
                id="gif-width"
                value={width}
                onChange={(e) => setWidth(parseInt(e.target.value, 10))}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-[#0A1633] tabular-nums"
              >
                <option value={320}>320 px (Small)</option>
                <option value={480}>480 px (Standard)</option>
                <option value={640}>640 px (HD GIF)</option>
              </select>
            </div>
          </div>

          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600 tabular-nums">
                <span>{status || 'Generating GIF...'}</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-[#7C3AED] transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={processing}
              onClick={handleMakeGif}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  Creating GIF...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-[#C9A227]" />
                  Create Animated GIF
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      {result && gifUrl && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              <div>
                <h4 className="text-base font-bold text-[#0A1633]">Animated GIF Ready</h4>
                <p className="text-sm text-slate-700 tabular-nums">
                  {result.filename} &middot; {result.durationSec}s @ {result.fps} FPS &middot; {result.width}px wide &middot;{' '}
                  {formatVideoBytes(result.totalBytes)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerVideoDownload(result.blob, result.filename)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C9A227] px-5 py-2.5 text-sm font-bold text-[#0A1633] hover:bg-[#b8921f]"
            >
              <Download className="h-4 w-4" />
              Download GIF
            </button>
          </div>
          <div className="flex justify-center rounded-xl bg-slate-900 p-3">
            <img src={gifUrl} alt="Generated GIF preview" className="max-h-72 rounded-lg" />
          </div>
        </div>
      )}
    </div>
  );
};
