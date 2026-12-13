import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileAudio,
  FileVideo,
  Loader2,
  Upload,
} from 'lucide-react';
import {
  formatSeconds,
  formatVideoBytes,
  probeVideoMetadata,
  triggerVideoDownload,
  VideoMetadata,
  videoToMp3Real,
  VideoToMp3Result,
} from '../../engines/videoBatch3Engine';

const BITRATES: Array<{ kbps: 128 | 192 | 320; label: string; desc: string }> = [
  { kbps: 128, label: '128 kbps (Standard)', desc: 'Compact MP3 size for speech & podcasts' },
  { kbps: 192, label: '192 kbps (High)', desc: 'Crisp everyday music & video audio' },
  { kbps: 320, label: '320 kbps (Studio)', desc: 'Maximum MP3 fidelity with zero artifacts' },
];

export const VideoToMp3Tool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<VideoMetadata | null>(null);
  const [bitrate, setBitrate] = useState<128 | 192 | 320>(192);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VideoToMp3Result | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const handleFile = async (incoming: File) => {
    setError(null);
    setResult(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setFile(incoming);
    setMeta(await probeVideoMetadata(incoming));
  };

  const handleExtract = async () => {
    if (!file) return;
    setProcessing(true);
    setProgress(6);
    setStatus('Loading FFmpeg...');
    setError(null);
    try {
      const res = await videoToMp3Real(file, bitrate, (pct, msg) => {
        setProgress(pct);
        if (msg) setStatus(msg);
      });
      setResult(res);
      setAudioUrl(URL.createObjectURL(res.blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'MP3 extraction failed.');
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
          accept="video/*,.mp4,.mov,.webm,.mkv,.avi"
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
          {file ? file.name : 'Upload Video to Extract MP3 Audio'}
        </h3>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          {file && meta
            ? `${formatVideoBytes(file.size)} · Duration ${formatSeconds(meta.duration)}`
            : 'Extract a clean, playable MP3 audio track from any MP4, MOV, or WebM video locally.'}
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
            <h4 className="text-sm font-bold text-[#0A1633]">MP3 Audio Quality</h4>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {BITRATES.map((b) => (
                <button
                  key={b.kbps}
                  type="button"
                  onClick={() => {
                    setBitrate(b.kbps);
                    setResult(null);
                  }}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    bitrate === b.kbps
                      ? 'border-[#0A1633] bg-[#0A1633]/5 ring-1 ring-[#0A1633]'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-bold text-[#0A1633] tabular-nums">{b.label}</p>
                  <p className="mt-1 text-xs text-slate-600">{b.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600 tabular-nums">
                <span>{status || 'Extracting audio...'}</span>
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
              onClick={handleExtract}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  Extracting MP3...
                </>
              ) : (
                <>
                  <FileAudio className="h-4 w-4 text-[#C9A227]" />
                  Extract MP3 Audio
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

      {result && audioUrl && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              <div>
                <h4 className="text-base font-bold text-[#0A1633]">MP3 Audio Ready</h4>
                <p className="text-sm text-slate-700 tabular-nums">
                  {result.filename} &middot; {result.bitrateKbps} kbps &middot;{' '}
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
              Download MP3
            </button>
          </div>
          <audio src={audioUrl} controls className="w-full" />
        </div>
      )}
    </div>
  );
};
