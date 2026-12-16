import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, Copy, Download, Music, ShieldCheck, Upload } from 'lucide-react';
import { copyTextToClipboard, downloadBlobFile } from './high50Export';

function encodeAudioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const numFrames = buffer.length;
  const bitsPerSample = 16;
  const blockAlign = numChannels * (bitsPerSample / 8);
  const byteRate = sampleRate * blockAlign;
  const dataSize = numFrames * blockAlign;
  const headerSize = 44;

  const arrayBuffer = new ArrayBuffer(headerSize + dataSize);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let c = 0; c < numChannels; c++) {
      const sample = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

function formatDuration(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const OwnVideoToMp3Tool: React.FC = () => {
  const [sourceName, setSourceName] = useState<string>('');
  const [duration, setDuration] = useState<number>(0);
  const [sampleRate, setSampleRate] = useState<number>(0);
  const [channels, setChannels] = useState<number>(0);
  const [wavBlob, setWavBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [busy, setBusy] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setWavBlob(null);
    setSourceName(file.name);
    setBusy(true);
    setCopied(false);

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        throw new Error('Web Audio API is unavailable in this browser.');
      }

      const arrayBuffer = await file.arrayBuffer();
      const ctx = new AudioCtx();
      try {
        const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
        const wav = encodeAudioBufferToWav(audioBuffer);
        const url = URL.createObjectURL(wav);
        setDuration(audioBuffer.duration);
        setSampleRate(audioBuffer.sampleRate);
        setChannels(audioBuffer.numberOfChannels);
        setWavBlob(wav);
        setAudioUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      } finally {
        ctx.close().catch(() => {});
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to decode audio track from video';
      setError(
        `Could not extract audio from this file (${msg}). Make sure your MP4, WebM, or MOV file contains a valid audio track.`,
      );
    } finally {
      setBusy(false);
    }
  };

  const summaryText = wavBlob
    ? [
        `Source Video: ${sourceName}`,
        `Extracted Audio Container: WAV (16-bit PCM)`,
        `Duration: ${formatDuration(duration)} (${duration.toFixed(2)}s)`,
        `Sample Rate: ${sampleRate} Hz | Channels: ${channels}`,
        `Output File Size: ${formatSize(wavBlob.size)}`,
      ].join('\n')
    : '';

  const handleDownloadWav = () => {
    if (!wavBlob) return;
    const base = sourceName ? sourceName.replace(/\.[^.]+$/, '') : 'extracted-audio';
    downloadBlobFile(`${base}.wav`, wavBlob);
  };

  const handleCopyInfo = async () => {
    if (!summaryText) return;
    if (await copyTextToClipboard(summaryText)) setCopied(true);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Music className="w-5 h-5 text-indigo-600" />
            Own Video to Audio Extractor (WAV Container via Web Audio)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload your own local video file to decode its audio track via Web Audio API into a clean 16-bit PCM <strong>WAV container</strong> — instant and offline.
          </p>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            <strong>Own Video Files Only:</strong> This browser extractor works strictly on local files from your device. It does not accept YouTube links or third-party URLs, and outputs a standard <strong>WAV container</strong> directly from Web Audio.
          </span>
        </div>

        <label
          htmlFor="v2a-upload"
          className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center cursor-pointer hover:border-indigo-400 transition-colors"
        >
          <Upload className="w-6 h-6 text-indigo-600 mb-1.5" />
          <span className="text-xs font-semibold text-slate-800">
            {busy
              ? 'Decoding audio track via Web Audio...'
              : sourceName
                ? `Loaded: ${sourceName}`
                : 'Select Your Own Video File (MP4, WebM, MOV, MKV)'}
          </span>
          <span className="text-[11px] text-slate-500 mt-0.5">
            Output format: Lossless 16-bit PCM (.wav container)
          </span>
          <input
            id="v2a-upload"
            type="file"
            accept="video/*,audio/*"
            onChange={handleVideoUpload}
            className="sr-only"
          />
        </label>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" data-testid="v2a-stats">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Duration</p>
            <p className="mt-1 text-xl font-black font-mono text-slate-900">
              {wavBlob ? formatDuration(duration) : '—'}
            </p>
          </div>
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5">
            <p className="text-[11px] font-semibold uppercase text-indigo-700">Audio Container</p>
            <p className="mt-1 text-xl font-black font-mono text-indigo-950">
              {wavBlob ? `WAV (${sampleRate} Hz)` : 'WAV (16-bit PCM)'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Extracted Size</p>
            <p className="mt-1 text-xl font-black font-mono text-slate-900">
              {wavBlob ? formatSize(wavBlob.size) : '—'}
            </p>
          </div>
        </div>

        {audioUrl && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-600 mb-2">Audio Preview</p>
            <audio src={audioUrl} controls className="w-full" />
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleDownloadWav}
            disabled={!wavBlob}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Download WAV Audio
          </button>
          <button
            type="button"
            onClick={handleCopyInfo}
            disabled={!wavBlob}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Details' : 'Copy Audio Specs'}
          </button>
        </div>
      </div>
    </div>
  );
};
