import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileVideo,
  Loader2,
  Minimize2,
  Upload,
} from 'lucide-react';
import {
  compressVideoReal,
  CompressVideoResult,
  formatSeconds,
  formatVideoBytes,
  probeVideoMetadata,
  triggerVideoDownload,
  VideoCompressQuality,
  VideoMetadata,
} from '../../engines/videoBatch3Engine';

const QUALITY_MODES: Array<{ id: VideoCompressQuality; label: string; desc: string }> = [
  { id: 'high', label: 'High Quality (HD)', desc: 'Up to 720p HD with sharp clarity and moderate size drop' },
  { id: 'medium', label: 'Medium (Recommended)', desc: 'Best balance for WhatsApp, email & web uploads' },
  { id: 'low', label: 'Small File (Max Save)', desc: 'Maximum compression for strict MB upload limits' },
];

export const VideoCompressorTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<VideoMetadata | null>(null);
  const [quality, setQuality] = useState<VideoCompressQuality>('medium');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CompressVideoResult | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [resultUrl]);

  const loadVideo = async (incoming: File) => {
    setError(null);
    setResult(null);
    if (resultUrl) {
      URL.revokeObjectURL(resultUrl);
      setResultUrl(null);
    }
    setFile(incoming);
    const info = await probeVideoMetadata(incoming);
    setMeta(info);
  };

  const handleCompress = async () => {
    if (!file) return;
    setProcessing(true);
    setProgress(4);
    setStatus('Initializing FFmpeg...');
    setError(null);
    try {
      const res = await compressVideoReal(file, quality, (pct, msg) => {
        setProgress(pct);
        if (msg) setStatus(msg);
      });
      setResult(res);
      setResultUrl(URL.createObjectURL(res.blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Video compression failed.');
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
          if (f) void loadVideo(f);
        }}
        className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center transition-colors hover:border-[#0A1633]/40"
      >
        <input
          ref={inputRef}
          type="file"
          accept="video/mp4,video/quicktime,video/webm,video/*,.mp4,.mov,.webm,.mkv"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void loadVideo(f);
            e.target.value = '';
          }}
        />
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0A1633] text-[#C9A227]">
          <Upload className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-[#0A1633]">
          {file ? file.name : 'Upload Video to Compress'}
        </h3>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          {file && meta
            ? `${formatVideoBytes(file.size)} · ${meta.width}×${meta.height} · ${formatSeconds(meta.duration)}`
            : 'Shrink MP4, MOV, or WebM video size locally using FFmpeg.wasm with clean audio-video sync.'}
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
            <h4 className="text-sm font-bold text-[#0A1633]">Compression Preset</h4>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {QUALITY_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setQuality(m.id);
                    setResult(null);
                  }}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    quality === m.id
                      ? 'border-[#0A1633] bg-[#0A1633]/5 ring-1 ring-[#0A1633]'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-bold text-[#0A1633]">{m.label}</p>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{m.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600 tabular-nums">
                <span>{status || 'Compressing...'}</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-[#7C3AED] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={processing}
              onClick={handleCompress}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  Compressing Video...
                </>
              ) : (
                <>
                  <Minimize2 className="h-4 w-4 text-[#C9A227]" />
                  Compress Video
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
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              <div>
                <h4 className="text-base font-bold text-[#0A1633]">Compressed Video Ready</h4>
                <p className="text-sm text-slate-700">{result.filename}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerVideoDownload(result.blob, result.filename)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C9A227] px-5 py-2.5 text-sm font-bold text-[#0A1633] hover:bg-[#b8921f]"
            >
              <Download className="h-4 w-4" />
              Download Compressed MP4
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Before Size</p>
              <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">
                {formatVideoBytes(result.beforeBytes)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">After Size</p>
              <p className="mt-1 text-xl font-extrabold text-[#0A1633] tabular-nums">
                {formatVideoBytes(result.afterBytes)}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Saved</p>
              <p className="mt-1 text-xl font-extrabold text-emerald-600 tabular-nums">{result.savedPct}%</p>
              <p className="text-xs text-slate-500 tabular-nums">
                Reduced by {formatVideoBytes(result.savedBytes)}
              </p>
            </div>
          </div>

          <video src={resultUrl} controls className="w-full max-h-80 rounded-xl bg-black" />
        </div>
      )}
    </div>
  );
};
