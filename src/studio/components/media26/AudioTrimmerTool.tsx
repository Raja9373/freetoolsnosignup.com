import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Scissors, Trash2, Upload } from 'lucide-react';
import {
  downloadBlobFile,
  drawWaveformCanvas,
  encodeWavFromBuffer,
  formatBytes,
  formatDurationPrecise,
} from './media26Export';

export const AudioTrimmerTool: React.FC = () => {
  const [fileName, setFileName] = useState('');
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(0);
  const [trimmedBlob, setTrimmedBlob] = useState<Blob | null>(null);
  const [trimmedUrl, setTrimmedUrl] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      if (trimmedUrl) URL.revokeObjectURL(trimmedUrl);
    };
  }, [trimmedUrl]);

  useEffect(() => {
    if (!audioBuffer || !canvasRef.current) return;
    const dur = audioBuffer.duration || 1;
    drawWaveformCanvas(canvasRef.current, audioBuffer, {
      highlightStartRatio: startSec / dur,
      highlightEndRatio: endSec / dur,
    });
  }, [audioBuffer, startSec, endSec]);

  const renderTrimmedWav = async (buffer: AudioBuffer, sSec: number, eSec: number) => {
    const safeStart = Math.max(0, Math.min(buffer.duration - 0.05, sSec));
    const safeEnd = Math.max(safeStart + 0.05, Math.min(buffer.duration, eSec));
    const trimDuration = safeEnd - safeStart;
    const frameCount = Math.max(1, Math.round(trimDuration * buffer.sampleRate));

    setRendering(true);
    try {
      const offline = new OfflineAudioContext(buffer.numberOfChannels, frameCount, buffer.sampleRate);
      const source = offline.createBufferSource();
      source.buffer = buffer;
      source.connect(offline.destination);
      source.start(0, safeStart, trimDuration);
      const rendered = await offline.startRendering();
      const wavBlob = encodeWavFromBuffer(rendered);
      setTrimmedBlob(wavBlob);
      setTrimmedUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(wavBlob);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to trim audio.');
    } finally {
      setRendering(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setError(null);
    setCopied(false);
    setFileName(selected.name);
    try {
      const arrayBuf = await selected.arrayBuffer();
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      await ctx.close();
      setAudioBuffer(decoded);
      const initEnd = Number(decoded.duration.toFixed(2));
      setStartSec(0);
      setEndSec(initEnd);
      await renderTrimmedWav(decoded, 0, decoded.duration);
    } catch {
      setError('Could not decode this audio file. Please upload a valid WAV, MP3, OGG, or M4A file.');
      setAudioBuffer(null);
    }
  };

  const handleCopy = async () => {
    if (!audioBuffer || !trimmedBlob) return;
    const summary = [
      `Audio File: ${fileName}`,
      `Original Duration: ${formatDurationPrecise(audioBuffer.duration)}`,
      `Trim Range: ${formatDurationPrecise(startSec)} → ${formatDurationPrecise(endSec)}`,
      `Trimmed Duration: ${formatDurationPrecise(Math.max(0, endSec - startSec))}`,
      `WAV Size: ${formatBytes(trimmedBlob.size)}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleClear = () => {
    if (trimmedUrl) URL.revokeObjectURL(trimmedUrl);
    setAudioBuffer(null);
    setFileName('');
    setStartSec(0);
    setEndSec(0);
    setTrimmedBlob(null);
    setTrimmedUrl(null);
    setError(null);
    setCopied(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const origDuration = audioBuffer?.duration ?? 0;
  const trimmedDuration = Math.max(0, endSec - startSec);

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        aria-label="Upload Audio to Trim"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Upload Audio File (WAV, MP3, OGG, M4A)'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Real Web Audio decoding, Canvas waveform peak rendering, offline trim &amp; 16-bit WAV export.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{audioBuffer ? 'Change Audio' : 'Upload Audio'}</span>
          </button>
          {audioBuffer && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633]/75 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900">
          {error}
        </div>
      )}

      {audioBuffer && (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
              <p className="text-xs text-white/75 font-semibold">Original Duration</p>
              <p data-testid="at-orig-dur" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {formatDurationPrecise(origDuration)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Trimmed Duration</p>
              <p data-testid="at-trim-dur" className="mt-1 text-xl font-extrabold text-[#7C3AED] tabular-nums">
                {formatDurationPrecise(trimmedDuration)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">WAV Output Size</p>
              <p className="mt-1 text-xl font-extrabold text-[#16A34A] tabular-nums">
                {trimmedBlob ? formatBytes(trimmedBlob.size) : '—'}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3">
            <canvas
              ref={canvasRef}
              width={720}
              height={120}
              data-testid="at-waveform"
              className="w-full h-[120px] rounded-lg"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <span>Start Time</span>
                <span className="font-mono text-[#7C3AED]">{formatDurationPrecise(startSec)}</span>
              </div>
              <input
                type="range"
                aria-label="Trim Start Slider"
                min={0}
                max={Math.max(0, origDuration - 0.1)}
                step={0.05}
                value={startSec}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setStartSec(val);
                  if (val >= endSec - 0.05) {
                    setEndSec(Math.min(origDuration, val + 0.1));
                  }
                }}
                className="w-full accent-[#7C3AED]"
              />
            </label>

            <label className="block space-y-1.5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <span>End Time</span>
                <span className="font-mono text-[#7C3AED]">{formatDurationPrecise(endSec)}</span>
              </div>
              <input
                type="range"
                aria-label="Trim End Slider"
                min={0.1}
                max={origDuration}
                step={0.05}
                value={endSec}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setEndSec(val);
                  if (val <= startSec + 0.05) {
                    setStartSec(Math.max(0, val - 0.1));
                  }
                }}
                className="w-full accent-[#7C3AED]"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={() => void renderTrimmedWav(audioBuffer, startSec, endSec)}
            disabled={rendering}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Scissors className="w-4 h-4" />
            <span>{rendering ? 'Rendering Trimmed WAV...' : 'Apply Trim & Update Preview'}</span>
          </button>

          {trimmedUrl && trimmedBlob && (
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
              <p className="text-xs font-bold text-[#0A1633]">Trimmed Audio Playback</p>
              <audio controls src={trimmedUrl} data-testid="at-audio-player" className="w-full" />
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    downloadBlobFile(
                      `${(fileName || 'audio').replace(/\.[^.]+$/, '')}-trimmed.wav`,
                      trimmedBlob,
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download .wav</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] text-[#E5C158] text-xs font-bold cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied' : 'Copy Trim Info'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
