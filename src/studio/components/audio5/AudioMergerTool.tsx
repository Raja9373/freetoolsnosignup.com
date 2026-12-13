import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FileAudio,
  FilePlus2,
  Layers,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  formatAudioBytes,
  formatAudioTime,
  mergeAudiosReal,
  MergeAudioResult,
  probeAudioFile,
  triggerAudioDownload,
} from '../../engines/audioBatch4Engine';

interface QueuedTrack {
  id: string;
  file: File;
  duration: number | null;
}

export const AudioMergerTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [tracks, setTracks] = useState<QueuedTrack[]>([]);
  const [bitrate, setBitrate] = useState<128 | 192 | 320>(192);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MergeAudioResult | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [resultUrl]);

  const addTracks = async (fileList: FileList | File[]) => {
    setError(null);
    setResult(null);
    const valid = Array.from(fileList).filter(
      (f) => f.type.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|flac|aac)$/i.test(f.name),
    );
    if (valid.length === 0) {
      setError('Please upload valid audio tracks (MP3, WAV, OGG, M4A).');
      return;
    }
    const added: QueuedTrack[] = valid.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      file,
      duration: null,
    }));
    setTracks((prev) => [...prev, ...added]);

    for (const item of added) {
      const info = await probeAudioFile(item.file);
      setTracks((prev) => prev.map((t) => (t.id === item.id ? { ...t, duration: info.duration } : t)));
    }
  };

  const moveTrack = (from: number, to: number) => {
    if (to < 0 || to >= tracks.length || from === to) return;
    setResult(null);
    setTracks((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const removeTrack = (id: string) => {
    setResult(null);
    setTracks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleMerge = async () => {
    if (tracks.length < 2) {
      setError('Upload at least 2 audio files to merge.');
      return;
    }
    setProcessing(true);
    setProgress(8);
    setStatus('Loading FFmpeg...');
    setError(null);
    try {
      const res = await mergeAudiosReal(
        tracks.map((t) => t.file),
        bitrate,
        (pct, msg) => {
          setProgress(pct);
          if (msg) setStatus(msg);
        },
      );
      setResult(res);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      setResultUrl(URL.createObjectURL(res.blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Audio merge failed.');
    } finally {
      setProcessing(false);
    }
  };

  const totalSec = tracks.reduce((sum, t) => sum + (t.duration || 0), 0);

  return (
    <div className="space-y-6">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files?.length) void addTracks(e.dataTransfer.files);
        }}
        className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center transition-colors hover:border-[#0A1633]/40"
      >
        <input
          ref={inputRef}
          type="file"
          accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) void addTracks(e.target.files);
            e.target.value = '';
          }}
        />
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0A1633] text-[#C9A227]">
          <Upload className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-[#0A1633]">
          {tracks.length === 0 ? 'Upload 2+ MP3 / Audio Files to Merge' : 'Add More Audio Tracks'}
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Join multiple MP3, WAV, or OGG clips in exact order into one seamless downloadable MP3.
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#142652]"
        >
          <FilePlus2 className="h-4 w-4 text-[#C9A227]" />
          Select Audio Files
        </button>
      </div>

      {tracks.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h4 className="text-sm font-bold text-[#0A1633]">
                Track Order ({tracks.length} {tracks.length === 1 ? 'track' : 'tracks'})
              </h4>
              <p className="text-xs text-slate-500 tabular-nums">
                Combined length: {formatAudioTime(totalSec)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={bitrate}
                onChange={(e) => setBitrate(parseInt(e.target.value, 10) as 128 | 192 | 320)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0A1633]"
              >
                <option value={128}>128 kbps MP3</option>
                <option value={192}>192 kbps MP3</option>
                <option value={320}>320 kbps MP3</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  setTracks([]);
                  setResult(null);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-rose-600"
              >
                Clear All
              </button>
            </div>
          </div>

          <ul className="divide-y divide-slate-100">
            {tracks.map((track, idx) => (
              <li key={track.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0A1633] text-xs font-bold text-[#C9A227] tabular-nums">
                    {idx + 1}
                  </span>
                  <FileAudio className="h-5 w-5 shrink-0 text-[#7C3AED]" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{track.file.name}</p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {formatAudioBytes(track.file.size)}
                      {track.duration !== null && ` · ${formatAudioTime(track.duration)}`}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label="Move up"
                    disabled={idx === 0}
                    onClick={() => moveTrack(idx, idx - 1)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    disabled={idx === tracks.length - 1}
                    onClick={() => moveTrack(idx, idx + 1)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Remove track"
                    onClick={() => removeTrack(track.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600 tabular-nums">
                <span>{status || 'Merging tracks...'}</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-[#7C3AED] transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#0A1633] hover:bg-slate-50"
            >
              <FilePlus2 className="h-4 w-4" />
              Add Track
            </button>
            <button
              type="button"
              disabled={processing || tracks.length < 2}
              onClick={handleMerge}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  Merging Audio...
                </>
              ) : (
                <>
                  <Layers className="h-4 w-4 text-[#C9A227]" />
                  Merge {tracks.length} Audio Files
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
                <h4 className="text-base font-bold text-[#0A1633]">Merged MP3 Ready</h4>
                <p className="text-sm text-slate-700 tabular-nums">
                  {result.filename} &middot; {result.trackCount} tracks combined &middot;{' '}
                  {formatAudioBytes(result.totalBytes)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerAudioDownload(result.blob, result.filename)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C9A227] px-5 py-2.5 text-sm font-bold text-[#0A1633] hover:bg-[#b8921f]"
            >
              <Download className="h-4 w-4" />
              Download Merged MP3
            </button>
          </div>
          <audio src={resultUrl} controls className="w-full" />
        </div>
      )}
    </div>
  );
};
