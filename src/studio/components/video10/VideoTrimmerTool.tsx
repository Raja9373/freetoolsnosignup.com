import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileVideo,
  Loader2,
  Scissors,
  Upload,
} from 'lucide-react';
import {
  formatSeconds,
  formatVideoBytes,
  probeVideoMetadata,
  triggerVideoDownload,
  trimVideoReal,
  TrimVideoResult,
} from '../../engines/videoBatch3Engine';

export const VideoTrimmerTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(10);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(5);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrimVideoResult | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [sourceUrl, resultUrl]);

  const handleFile = async (incoming: File) => {
    setError(null);
    setResult(null);
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (resultUrl) {
      URL.revokeObjectURL(resultUrl);
      setResultUrl(null);
    }
    setFile(incoming);
    setSourceUrl(URL.createObjectURL(incoming));
    const meta = await probeVideoMetadata(incoming);
    const dur = Math.max(0.5, Number(meta.duration.toFixed(1)));
    setDuration(dur);
    setStartSec(0);
    setEndSec(Math.min(dur, Number(Math.max(1, dur / 2).toFixed(1))));
  };

  const handleStartChange = (val: number) => {
    const next = Math.max(0, Math.min(val, Math.max(0, endSec - 0.5)));
    setStartSec(Number(next.toFixed(1)));
    setResult(null);
    if (videoRef.current) videoRef.current.currentTime = next;
  };

  const handleEndChange = (val: number) => {
    const next = Math.min(duration, Math.max(val, startSec + 0.5));
    setEndSec(Number(next.toFixed(1)));
    setResult(null);
    if (videoRef.current) videoRef.current.currentTime = next;
  };

  const handleTrim = async () => {
    if (!file) return;
    setProcessing(true);
    setProgress(5);
    setStatus('Loading FFmpeg...');
    setError(null);
    try {
      const res = await trimVideoReal(file, startSec, endSec, (pct, msg) => {
        setProgress(pct);
        if (msg) setStatus(msg);
      });
      setResult(res);
      setResultUrl(URL.createObjectURL(res.blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to trim video.');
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
          accept="video/mp4,video/quicktime,video/webm,video/*,.mp4,.mov,.webm"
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
          {file ? file.name : 'Upload Video to Trim / Cut'}
        </h3>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          {file
            ? `Total duration: ${formatSeconds(duration)} · ${formatVideoBytes(file.size)}`
            : 'Set exact Start and End timestamps with visual preview and export a clean MP4 cut.'}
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

      {file && sourceUrl && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <video ref={videoRef} src={sourceUrl} controls className="w-full max-h-80 rounded-xl bg-black" />

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="trim-start-slider" className="text-sm font-bold text-[#0A1633]">
                  Start Time
                </label>
                <span className="text-sm font-bold text-[#7C3AED] tabular-nums">{formatSeconds(startSec)}</span>
              </div>
              <input
                id="trim-start-slider"
                type="range"
                min={0}
                max={Math.max(0.5, duration - 0.5)}
                step={0.1}
                value={startSec}
                onChange={(e) => handleStartChange(parseFloat(e.target.value))}
                className="mt-2 w-full accent-[#7C3AED]"
              />
              <input
                id="trim-start-number"
                type="number"
                min={0}
                max={Math.max(0, endSec - 0.5)}
                step={0.1}
                value={startSec}
                onChange={(e) => handleStartChange(parseFloat(e.target.value) || 0)}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold tabular-nums"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="trim-end-slider" className="text-sm font-bold text-[#0A1633]">
                  End Time
                </label>
                <span className="text-sm font-bold text-[#7C3AED] tabular-nums">{formatSeconds(endSec)}</span>
              </div>
              <input
                id="trim-end-slider"
                type="range"
                min={0.5}
                max={duration}
                step={0.1}
                value={endSec}
                onChange={(e) => handleEndChange(parseFloat(e.target.value))}
                className="mt-2 w-full accent-[#0A1633]"
              />
              <input
                id="trim-end-number"
                type="number"
                min={startSec + 0.5}
                max={duration}
                step={0.1}
                value={endSec}
                onChange={(e) => handleEndChange(parseFloat(e.target.value) || duration)}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold tabular-nums"
              />
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-[#0A1633] tabular-nums">
            Selected Clip Length: <span className="text-[#7C3AED]">{(endSec - startSec).toFixed(1)}s</span> ({formatSeconds(startSec)} → {formatSeconds(endSec)})
          </div>

          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600 tabular-nums">
                <span>{status || 'Trimming...'}</span>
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
              onClick={handleTrim}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  Trimming Video...
                </>
              ) : (
                <>
                  <Scissors className="h-4 w-4 text-[#C9A227]" />
                  Trim Video Now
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
                <h4 className="text-base font-bold text-[#0A1633]">Trimmed Video Ready</h4>
                <p className="text-sm text-slate-700 tabular-nums">
                  {result.filename} &middot; {result.durationSec.toFixed(1)}s &middot;{' '}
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
              Download Trimmed MP4
            </button>
          </div>
          <video src={resultUrl} controls className="w-full max-h-80 rounded-xl bg-black" />
        </div>
      )}
    </div>
  );
};
