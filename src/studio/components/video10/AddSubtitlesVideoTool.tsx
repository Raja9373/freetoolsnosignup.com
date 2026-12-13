import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  FileVideo,
  Loader2,
  Plus,
  Subtitles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  addSubtitlesToVideoReal,
  formatSeconds,
  formatVideoBytes,
  parseSrtText,
  probeVideoMetadata,
  SubtitleBurnResult,
  SubtitleCue,
  triggerVideoDownload,
  VideoMetadata,
} from '../../engines/videoBatch3Engine';

export const AddSubtitlesVideoTool: React.FC = () => {
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const srtInputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<VideoMetadata | null>(null);
  const [cues, setCues] = useState<SubtitleCue[]>([
    { id: 'cue-1', startSec: 0, endSec: 3, text: 'Welcome to this video!' },
    { id: 'cue-2', startSec: 3.2, endSec: 6.5, text: 'Subtitles burned cleanly with zero watermark.' },
  ]);
  const [fontSize, setFontSize] = useState(32);
  const [position, setPosition] = useState<'bottom' | 'center' | 'top'>('bottom');
  const [bgOpacity, setBgOpacity] = useState(0.75);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SubtitleBurnResult | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [resultUrl]);

  const handleVideoFile = async (incoming: File) => {
    setError(null);
    setResult(null);
    if (resultUrl) {
      URL.revokeObjectURL(resultUrl);
      setResultUrl(null);
    }
    setFile(incoming);
    const info = await probeVideoMetadata(incoming);
    setMeta(info);
    // Clamp default cue end times to video duration
    setCues((prev) =>
      prev.map((c, idx) =>
        idx === 0
          ? { ...c, startSec: 0, endSec: Math.min(c.endSec, Math.max(1, Number((info.duration / 2).toFixed(1)))) }
          : {
              ...c,
              startSec: Math.min(c.startSec, Math.max(0.5, Number((info.duration / 2).toFixed(1)))),
              endSec: Math.min(c.endSec, Number(info.duration.toFixed(1))),
            },
      ),
    );
  };

  const handleSrtUpload = async (srtFile: File) => {
    setError(null);
    const text = await srtFile.text();
    const parsed = parseSrtText(text);
    if (parsed.length === 0) {
      setError('No valid SRT timestamps found in that file. Check format (00:00:00,000 --> 00:00:03,000).');
      return;
    }
    setCues(parsed);
    setResult(null);
  };

  const updateCue = (id: string, patch: Partial<SubtitleCue>) => {
    setResult(null);
    setCues((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const addCue = () => {
    const lastEnd = cues.length > 0 ? cues[cues.length - 1].endSec : 0;
    const maxDur = meta?.duration || 15;
    const nextStart = Math.min(maxDur - 0.5, Number((lastEnd + 0.2).toFixed(1)));
    const nextEnd = Math.min(maxDur, Number((nextStart + 2.5).toFixed(1)));
    setCues((prev) => [
      ...prev,
      { id: `cue-${Date.now()}`, startSec: Math.max(0, nextStart), endSec: Math.max(nextStart + 0.5, nextEnd), text: '' },
    ]);
  };

  const removeCue = (id: string) => {
    setResult(null);
    setCues((prev) => prev.filter((c) => c.id !== id));
  };

  const handleBurn = async () => {
    if (!file) return;
    setProcessing(true);
    setProgress(5);
    setStatus('Loading FFmpeg...');
    setError(null);
    try {
      const res = await addSubtitlesToVideoReal(file, cues, { fontSize, position, bgOpacity }, (pct, msg) => {
        setProgress(pct);
        if (msg) setStatus(msg);
      });
      setResult(res);
      setResultUrl(URL.createObjectURL(res.blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to burn subtitles into video.');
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
          if (f) void handleVideoFile(f);
        }}
        className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center transition-colors hover:border-[#0A1633]/40"
      >
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*,.mp4,.mov,.webm"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleVideoFile(f);
            e.target.value = '';
          }}
        />
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0A1633] text-[#C9A227]">
          <Upload className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-[#0A1633]">
          {file ? file.name : 'Upload Video to Add & Burn Subtitles'}
        </h3>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          {file && meta
            ? `${meta.width}×${meta.height} · ${formatSeconds(meta.duration)} · ${formatVideoBytes(file.size)}`
            : 'Upload an .SRT subtitle file or type timed captions below — burned permanently into MP4.'}
        </p>
        <button
          type="button"
          onClick={() => videoInputRef.current?.click()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#142652]"
        >
          <FileVideo className="h-4 w-4 text-[#C9A227]" />
          {file ? 'Choose Another Video' : 'Select Video File'}
        </button>
      </div>

      {file && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h4 className="text-sm font-bold text-[#0A1633]">Subtitle Cues ({cues.length})</h4>
              <p className="text-xs text-slate-500">Edit timestamps & text manually or import an .SRT file.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={srtInputRef}
                type="file"
                accept=".srt,.vtt,.txt"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleSrtUpload(f);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => srtInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-50"
              >
                <FileText className="h-3.5 w-3.5 text-[#7C3AED]" />
                Import .SRT File
              </button>
              <button
                type="button"
                onClick={addCue}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#142652]"
              >
                <Plus className="h-3.5 w-3.5 text-[#C9A227]" />
                Add Caption Line
              </button>
            </div>
          </div>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {cues.map((cue, idx) => (
              <div
                key={cue.id}
                className="grid gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-[88px_88px_1fr_auto]"
              >
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500">Start (s)</label>
                  <input
                    type="number"
                    min={0}
                    step={0.1}
                    value={cue.startSec}
                    onChange={(e) => updateCue(cue.id, { startSec: Math.max(0, parseFloat(e.target.value) || 0) })}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500">End (s)</label>
                  <input
                    type="number"
                    min={0.1}
                    step={0.1}
                    value={cue.endSec}
                    onChange={(e) => updateCue(cue.id, { endSec: Math.max(0.1, parseFloat(e.target.value) || 0.5) })}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500">Caption #{idx + 1}</label>
                  <input
                    type="text"
                    value={cue.text}
                    placeholder="Type subtitle text..."
                    onChange={(e) => updateCue(cue.id, { text: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    aria-label="Delete subtitle"
                    onClick={() => removeCue(cue.id)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">Position</label>
              <select
                value={position}
                onChange={(e) => setPosition(e.target.value as 'bottom' | 'center' | 'top')}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0A1633]"
              >
                <option value="bottom">Bottom (Standard)</option>
                <option value="center">Center</option>
                <option value="top">Top</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 tabular-nums">
                Font Size ({fontSize}px)
              </label>
              <input
                type="range"
                min={20}
                max={48}
                step={2}
                value={fontSize}
                onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                className="mt-3 w-full accent-[#7C3AED]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 tabular-nums">
                Background Box ({Math.round(bgOpacity * 100)}%)
              </label>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={bgOpacity}
                onChange={(e) => setBgOpacity(parseFloat(e.target.value))}
                className="mt-3 w-full accent-[#0A1633]"
              />
            </div>
          </div>

          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600 tabular-nums">
                <span>{status || 'Burning subtitles...'}</span>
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
              onClick={handleBurn}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  Burning Subtitles...
                </>
              ) : (
                <>
                  <Subtitles className="h-4 w-4 text-[#C9A227]" />
                  Burn Subtitles & Export MP4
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
                <h4 className="text-base font-bold text-[#0A1633]">Subtitled Video Ready</h4>
                <p className="text-sm text-slate-700 tabular-nums">
                  {result.filename} &middot; {result.cueCount} captions burned &middot;{' '}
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
              Download Subtitled MP4
            </button>
          </div>
          <video src={resultUrl} controls className="w-full max-h-80 rounded-xl bg-black" />
        </div>
      )}
    </div>
  );
};
