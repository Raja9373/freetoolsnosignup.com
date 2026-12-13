import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FilePlus2,
  FileVideo,
  Film,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  formatSeconds,
  formatVideoBytes,
  mergeVideosReal,
  MergeVideosResult,
  probeVideoMetadata,
  triggerVideoDownload,
} from '../../engines/videoBatch3Engine';

interface QueuedClip {
  id: string;
  file: File;
  duration: number | null;
  width: number | null;
  height: number | null;
}

export const VideoMergerTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [clips, setClips] = useState<QueuedClip[]>([]);
  const [resolution, setResolution] = useState<'720p' | '480p' | 'match-first'>('match-first');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MergeVideosResult | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [resultUrl]);

  const addClips = async (fileList: FileList | File[]) => {
    setError(null);
    setResult(null);
    const incoming = Array.from(fileList).filter(
      (f) => f.type.startsWith('video/') || /\.(mp4|mov|webm|mkv|avi)$/i.test(f.name),
    );
    if (incoming.length === 0) {
      setError('Please upload valid video files (MP4, MOV, WebM).');
      return;
    }

    const added: QueuedClip[] = incoming.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      file,
      duration: null,
      width: null,
      height: null,
    }));
    setClips((prev) => [...prev, ...added]);

    for (const clip of added) {
      const meta = await probeVideoMetadata(clip.file);
      setClips((prev) =>
        prev.map((c) =>
          c.id === clip.id ? { ...c, duration: meta.duration, width: meta.width, height: meta.height } : c,
        ),
      );
    }
  };

  const moveClip = (from: number, to: number) => {
    if (to < 0 || to >= clips.length || from === to) return;
    setResult(null);
    setClips((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const removeClip = (id: string) => {
    setResult(null);
    setClips((prev) => prev.filter((c) => c.id !== id));
  };

  const handleMerge = async () => {
    if (clips.length < 2) {
      setError('Upload at least 2 videos to merge.');
      return;
    }
    setProcessing(true);
    setProgress(5);
    setStatus('Loading FFmpeg...');
    setError(null);
    try {
      const res = await mergeVideosReal(
        clips.map((c) => c.file),
        resolution,
        (pct, msg) => {
          setProgress(pct);
          if (msg) setStatus(msg);
        },
      );
      setResult(res);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      setResultUrl(URL.createObjectURL(res.blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Video merge failed.');
    } finally {
      setProcessing(false);
    }
  };

  const totalSec = clips.reduce((sum, c) => sum + (c.duration || 0), 0);

  return (
    <div className="space-y-6">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files?.length) void addClips(e.dataTransfer.files);
        }}
        className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center transition-colors hover:border-[#0A1633]/40"
      >
        <input
          ref={inputRef}
          type="file"
          accept="video/*,.mp4,.mov,.webm"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) void addClips(e.target.files);
            e.target.value = '';
          }}
        />
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0A1633] text-[#C9A227]">
          <Upload className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-[#0A1633]">
          {clips.length === 0 ? 'Upload 2 or More Videos to Merge' : 'Add More Video Clips'}
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Combine multiple clips into one seamless MP4 with unified resolution and synchronized audio.
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#142652]"
        >
          <FilePlus2 className="h-4 w-4 text-[#C9A227]" />
          Select Video Clips
        </button>
      </div>

      {clips.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h4 className="text-sm font-bold text-[#0A1633]">
                Merge Sequence ({clips.length} {clips.length === 1 ? 'clip' : 'clips'})
              </h4>
              <p className="text-xs text-slate-500 tabular-nums">
                Estimated total duration: {formatSeconds(totalSec)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={resolution}
                onChange={(e) => setResolution(e.target.value as '720p' | '480p' | 'match-first')}
                className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0A1633]"
              >
                <option value="match-first">Match First Clip</option>
                <option value="720p">720p HD (1280×720)</option>
                <option value="480p">480p Fast (854×480)</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  setClips([]);
                  setResult(null);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-rose-600"
              >
                Clear All
              </button>
            </div>
          </div>

          <ul className="divide-y divide-slate-100">
            {clips.map((clip, idx) => (
              <li key={clip.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0A1633] text-xs font-bold text-[#C9A227] tabular-nums">
                    {idx + 1}
                  </span>
                  <FileVideo className="h-5 w-5 shrink-0 text-[#7C3AED]" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{clip.file.name}</p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {formatVideoBytes(clip.file.size)}
                      {clip.duration !== null && ` · ${formatSeconds(clip.duration)}`}
                      {clip.width && clip.height ? ` · ${clip.width}×${clip.height}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label="Move up"
                    disabled={idx === 0}
                    onClick={() => moveClip(idx, idx - 1)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    disabled={idx === clips.length - 1}
                    onClick={() => moveClip(idx, idx + 1)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Remove clip"
                    onClick={() => removeClip(clip.id)}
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
                <span>{status || 'Merging clips...'}</span>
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
              Add Clip
            </button>

            <button
              type="button"
              disabled={processing || clips.length < 2}
              onClick={handleMerge}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  Merging Videos...
                </>
              ) : (
                <>
                  <Film className="h-4 w-4 text-[#C9A227]" />
                  Merge {clips.length} Videos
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
                <h4 className="text-base font-bold text-[#0A1633]">Merged Video Ready</h4>
                <p className="text-sm text-slate-700 tabular-nums">
                  {result.filename} &middot; {result.clipCount} clips combined &middot;{' '}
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
              Download Merged MP4
            </button>
          </div>
          <video src={resultUrl} controls className="w-full max-h-80 rounded-xl bg-black" />
        </div>
      )}
    </div>
  );
};
