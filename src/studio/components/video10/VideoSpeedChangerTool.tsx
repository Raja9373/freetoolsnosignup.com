import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileVideo,
  Gauge,
  Loader2,
  Upload,
} from 'lucide-react';
import {
  changeVideoSpeedReal,
  ChangeVideoSpeedResult,
  formatSeconds,
  formatVideoBytes,
  probeVideoMetadata,
  triggerVideoDownload,
  VideoMetadata,
} from '../../engines/videoBatch3Engine';

const SPEED_OPTIONS = [
  { value: 0.5, label: '0.5x Slow-Mo' },
  { value: 0.75, label: '0.75x Smooth Slow' },
  { value: 1.25, label: '1.25x Brisk' },
  { value: 1.5, label: '1.5x Fast' },
  { value: 2, label: '2x Double Speed' },
  { value: 3, label: '3x Timelapse' },
];

export const VideoSpeedChangerTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<VideoMetadata | null>(null);
  const [speed, setSpeed] = useState(1.5);
  const [keepAudio, setKeepAudio] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ChangeVideoSpeedResult | null>(null);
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

  const handleApplySpeed = async () => {
    if (!file) return;
    setProcessing(true);
    setProgress(5);
    setStatus('Loading FFmpeg...');
    setError(null);
    try {
      const res = await changeVideoSpeedReal(file, speed, keepAudio, (pct, msg) => {
        setProgress(pct);
        if (msg) setStatus(msg);
      });
      setResult(res);
      setResultUrl(URL.createObjectURL(res.blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Speed change failed.');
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
          {file ? file.name : 'Upload Video to Speed Up or Slow Down'}
        </h3>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          {file && meta
            ? `Original: ${formatSeconds(meta.duration)} → Estimated at ${speed}x: ${formatSeconds(meta.duration / speed)}`
            : 'Adjust video speed from 0.5x slow-motion up to 3x timelapse with pitch-safe audio sync.'}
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
            <h4 className="text-sm font-bold text-[#0A1633]">Playback Speed</h4>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setSpeed(opt.value);
                    setResult(null);
                  }}
                  className={`rounded-xl border px-4 py-3 text-sm font-bold transition-colors tabular-nums ${
                    speed === opt.value
                      ? 'border-[#0A1633] bg-[#0A1633] text-white'
                      : 'border-slate-200 text-[#0A1633] hover:border-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={keepAudio}
              onChange={(e) => setKeepAudio(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#0A1633]"
            />
            Keep & synchronize audio tempo (pitch-safe atempo)
          </label>

          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600 tabular-nums">
                <span>{status || 'Adjusting speed...'}</span>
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
              onClick={handleApplySpeed}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  Processing {speed}x Video...
                </>
              ) : (
                <>
                  <Gauge className="h-4 w-4 text-[#C9A227]" />
                  Change Speed to {speed}x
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
                <h4 className="text-base font-bold text-[#0A1633]">
                  Speed Changed to {result.speed}x
                </h4>
                <p className="text-sm text-slate-700 tabular-nums">
                  {result.filename} &middot; New length ~{formatSeconds(result.estimatedDuration)} &middot;{' '}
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
              Download {result.speed}x MP4
            </button>
          </div>
          <video src={resultUrl} controls className="w-full max-h-80 rounded-xl bg-black" />
        </div>
      )}
    </div>
  );
};
