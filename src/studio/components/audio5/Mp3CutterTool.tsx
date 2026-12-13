import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileAudio,
  Loader2,
  Scissors,
  Upload,
} from 'lucide-react';
import {
  AudioProbeInfo,
  cutAudioReal,
  CutAudioResult,
  formatAudioBytes,
  formatAudioTime,
  probeAudioFile,
  triggerAudioDownload,
} from '../../engines/audioBatch4Engine';

export const Mp3CutterTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [info, setInfo] = useState<AudioProbeInfo | null>(null);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(30);
  const [fadeSec, setFadeSec] = useState(0);
  const [bitrate, setBitrate] = useState<128 | 192 | 320>(192);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CutAudioResult | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [sourceUrl, resultUrl]);

  const loadAudio = async (incoming: File) => {
    setError(null);
    setResult(null);
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (resultUrl) {
      URL.revokeObjectURL(resultUrl);
      setResultUrl(null);
    }
    setFile(incoming);
    setSourceUrl(URL.createObjectURL(incoming));
    const meta = await probeAudioFile(incoming);
    setInfo(meta);
    const dur = Math.max(0.5, Number(meta.duration.toFixed(1)));
    setStartSec(0);
    setEndSec(Number(Math.min(dur, Math.max(1, dur / 2)).toFixed(1)));
  };

  const duration = info ? Math.max(0.5, Number(info.duration.toFixed(1))) : 60;

  const updateStart = (val: number) => {
    const next = Math.max(0, Math.min(val, Math.max(0, endSec - 0.5)));
    setStartSec(Number(next.toFixed(1)));
    setResult(null);
    if (audioRef.current) audioRef.current.currentTime = next;
  };

  const updateEnd = (val: number) => {
    const next = Math.min(duration, Math.max(val, startSec + 0.5));
    setEndSec(Number(next.toFixed(1)));
    setResult(null);
  };

  const handleCut = async () => {
    if (!file) return;
    setProcessing(true);
    setProgress(8);
    setStatus('Loading FFmpeg...');
    setError(null);
    try {
      const res = await cutAudioReal(file, startSec, endSec, fadeSec, bitrate, (pct, msg) => {
        setProgress(pct);
        if (msg) setStatus(msg);
      });
      setResult(res);
      setResultUrl(URL.createObjectURL(res.blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cut audio.');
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
          if (f) void loadAudio(f);
        }}
        className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center transition-colors hover:border-[#0A1633]/40"
      >
        <input
          ref={inputRef}
          type="file"
          accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void loadAudio(f);
            e.target.value = '';
          }}
        />
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0A1633] text-[#C9A227]">
          <Upload className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-[#0A1633]">
          {file ? file.name : 'Upload MP3 / Audio Track to Cut'}
        </h3>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          {file && info
            ? `Length ${formatAudioTime(info.duration)} · ${formatAudioBytes(file.size)}`
            : 'Trim exact start & end seconds with visual waveform preview and instant MP3 download.'}
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#142652]"
        >
          <FileAudio className="h-4 w-4 text-[#C9A227]" />
          {file ? 'Choose Another Audio File' : 'Select Audio File'}
        </button>
      </div>

      {file && info && sourceUrl && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          {/* Interactive Waveform Visualization */}
          <div className="rounded-xl bg-[#0A1633] p-4">
            <div className="relative flex h-24 items-center gap-[2px]">
              {info.peaks.map((pk, idx) => {
                const barPct = (idx / info.peaks.length) * 100;
                const startPct = (startSec / duration) * 100;
                const endPct = (endSec / duration) * 100;
                const inRange = barPct >= startPct && barPct <= endPct;
                return (
                  <div
                    key={idx}
                    className={`flex-1 rounded-full transition-colors ${
                      inRange ? 'bg-[#C9A227]' : 'bg-slate-600/50'
                    }`}
                    style={{ height: `${Math.max(12, Math.round(pk * 96))}%` }}
                  />
                );
              })}
            </div>
            <div className="mt-2 flex justify-between text-[11px] font-semibold text-slate-300 tabular-nums">
              <span>00:00.0</span>
              <span className="text-[#C9A227]">
                Selected: {formatAudioTime(startSec)} → {formatAudioTime(endSec)} ({(endSec - startSec).toFixed(1)}s)
              </span>
              <span>{formatAudioTime(duration)}</span>
            </div>
          </div>

          <audio ref={audioRef} src={sourceUrl} controls className="w-full" />

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-sm font-bold text-[#0A1633]">
                <label htmlFor="audio-cut-start">Start Time (sec)</label>
                <span className="text-[#7C3AED] tabular-nums">{formatAudioTime(startSec)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0.5, duration - 0.5)}
                step={0.1}
                value={startSec}
                onChange={(e) => updateStart(parseFloat(e.target.value))}
                className="mt-2 w-full accent-[#7C3AED]"
              />
              <input
                id="audio-cut-start"
                type="number"
                min={0}
                max={Math.max(0, endSec - 0.5)}
                step={0.1}
                value={startSec}
                onChange={(e) => updateStart(parseFloat(e.target.value) || 0)}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold tabular-nums"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm font-bold text-[#0A1633]">
                <label htmlFor="audio-cut-end">End Time (sec)</label>
                <span className="text-[#7C3AED] tabular-nums">{formatAudioTime(endSec)}</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={duration}
                step={0.1}
                value={endSec}
                onChange={(e) => updateEnd(parseFloat(e.target.value))}
                className="mt-2 w-full accent-[#0A1633]"
              />
              <input
                id="audio-cut-end"
                type="number"
                min={startSec + 0.5}
                max={duration}
                step={0.1}
                value={endSec}
                onChange={(e) => updateEnd(parseFloat(e.target.value) || duration)}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold tabular-nums"
              />
            </div>
          </div>

          <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                Smooth Fade In / Out
              </label>
              <select
                value={fadeSec}
                onChange={(e) => setFadeSec(parseFloat(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0A1633]"
              >
                <option value={0}>No Fade (Exact Cut)</option>
                <option value={0.5}>0.5 sec Fade</option>
                <option value={1.5}>1.5 sec Smooth Fade</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                MP3 Output Quality
              </label>
              <select
                value={bitrate}
                onChange={(e) => setBitrate(parseInt(e.target.value, 10) as 128 | 192 | 320)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0A1633]"
              >
                <option value={128}>128 kbps (Compact)</option>
                <option value={192}>192 kbps (High Quality)</option>
                <option value={320}>320 kbps (Studio)</option>
              </select>
            </div>
          </div>

          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600 tabular-nums">
                <span>{status || 'Cutting audio...'}</span>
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
              onClick={handleCut}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  Cutting MP3...
                </>
              ) : (
                <>
                  <Scissors className="h-4 w-4 text-[#C9A227]" />
                  Cut MP3 Now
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
                <h4 className="text-base font-bold text-[#0A1633]">Cut MP3 Ready</h4>
                <p className="text-sm text-slate-700 tabular-nums">
                  {result.filename} &middot; {result.durationSec.toFixed(1)}s &middot;{' '}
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
              Download Cut MP3
            </button>
          </div>
          <audio src={resultUrl} controls className="w-full" />
        </div>
      )}
    </div>
  );
};
