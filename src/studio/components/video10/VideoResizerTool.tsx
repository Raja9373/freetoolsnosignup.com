import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileVideo,
  Loader2,
  Maximize2,
  Upload,
} from 'lucide-react';
import {
  formatSeconds,
  formatVideoBytes,
  probeVideoMetadata,
  RESIZE_PRESETS,
  resizeVideoReal,
  ResizeVideoResult,
  triggerVideoDownload,
  VideoMetadata,
  VideoResizeFitMode,
  VideoResizePreset,
} from '../../engines/videoBatch3Engine';

const FIT_MODES: Array<{ id: VideoResizeFitMode; label: string; desc: string }> = [
  { id: 'pad-blur', label: 'Blurred Fill Background', desc: 'Fits full frame inside canvas with sleek blurred backdrop' },
  { id: 'crop-fill', label: 'Zoom & Fill Frame', desc: 'Center-crops video to fill every pixel without bars' },
  { id: 'pad-dark', label: 'Clean Navy Letterbox', desc: 'Keeps entire original frame with clean Royal Navy bars' },
];

export const VideoResizerTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<VideoMetadata | null>(null);
  const [preset, setPreset] = useState<VideoResizePreset>('reels-9-16');
  const [fitMode, setFitMode] = useState<VideoResizeFitMode>('pad-blur');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResizeVideoResult | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [resultUrl]);

  const handleFile = async (incoming: File) => {
    setError(null);
    setResult(null);
    if (resultUrl) {
      URL.revokeObjectURL(resultUrl);
      setResultUrl(null);
    }
    setFile(incoming);
    setMeta(await probeVideoMetadata(incoming));
  };

  const handleResize = async () => {
    if (!file) return;
    setProcessing(true);
    setProgress(5);
    setStatus('Loading FFmpeg...');
    setError(null);
    try {
      const res = await resizeVideoReal(file, preset, fitMode, (pct, msg) => {
        setProgress(pct);
        if (msg) setStatus(msg);
      });
      setResult(res);
      setResultUrl(URL.createObjectURL(res.blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Video resize failed.');
    } finally {
      setProcessing(false);
    }
  };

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
          {file ? file.name : 'Upload Video to Resize for YouTube, Instagram & Reels'}
        </h3>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          {file && meta
            ? `Original: ${meta.width}×${meta.height} · ${formatSeconds(meta.duration)} · ${formatVideoBytes(file.size)}`
            : 'Instantly convert any clip to YouTube 16:9, Instagram 1:1, or Reels/Shorts 9:16.'}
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
          <div>
            <h4 className="text-sm font-bold text-[#0A1633]">Target Aspect Ratio</h4>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {(Object.keys(RESIZE_PRESETS) as VideoResizePreset[]).map((key) => {
                const p = RESIZE_PRESETS[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setPreset(key);
                      setResult(null);
                    }}
                    className={`rounded-xl border p-4 text-left transition-colors ${
                      preset === key
                        ? 'border-[#0A1633] bg-[#0A1633]/5 ring-1 ring-[#0A1633]'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <p className="text-sm font-bold text-[#0A1633]">{p.label}</p>
                    <p className="mt-1 text-xs font-semibold text-[#7C3AED] tabular-nums">
                      {p.width} × {p.height} px
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-[#0A1633]">Frame Fit Style</h4>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {FIT_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setFitMode(m.id);
                    setResult(null);
                  }}
                  className={`rounded-xl border p-3.5 text-left transition-colors ${
                    fitMode === m.id
                      ? 'border-[#7C3AED] bg-[#7C3AED]/5 ring-1 ring-[#7C3AED]'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <p className="text-xs font-bold text-[#0A1633]">{m.label}</p>
                  <p className="mt-0.5 text-[11px] text-slate-600">{m.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600 tabular-nums">
                <span>{status || 'Resizing...'}</span>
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
              onClick={handleResize}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  Resizing Video...
                </>
              ) : (
                <>
                  <Maximize2 className="h-4 w-4 text-[#C9A227]" />
                  Resize Video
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

      {result && resultUrl && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              <div>
                <h4 className="text-base font-bold text-[#0A1633]">Resized Video Ready</h4>
                <p className="text-sm text-slate-700 tabular-nums">
                  {result.filename} &middot; <strong>{result.width}×{result.height}</strong> &middot;{' '}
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
              Download Resized MP4
            </button>
          </div>
          <video src={resultUrl} controls className="mx-auto max-h-80 rounded-xl bg-black" />
        </div>
      )}
    </div>
  );
};
