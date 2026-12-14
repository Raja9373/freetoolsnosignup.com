import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Sliders, Trash2, Upload } from 'lucide-react';
import {
  downloadBlobFile,
  encodeWavFromBuffer,
  formatBytes,
  formatDurationPrecise,
} from './media26Export';

export const AudioSpeedPitchTool: React.FC = () => {
  const [fileName, setFileName] = useState('');
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [speed, setSpeed] = useState(1.0);
  const [pitchSemitones, setPitchSemitones] = useState(0);
  const [processedBlob, setProcessedBlob] = useState<Blob | null>(null);
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);
  const [processedDuration, setProcessedDuration] = useState(0);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (processedUrl) URL.revokeObjectURL(processedUrl);
    };
  }, [processedUrl]);

  const processAudio = async (buf: AudioBuffer, spd: number, semitones: number) => {
    const pitchRatio = Math.pow(2, semitones / 12);
    const effectiveRate = Math.max(0.25, Math.min(4, spd * pitchRatio));
    const outLength = Math.max(1, Math.round(buf.length / effectiveRate));

    setRendering(true);
    setError(null);
    try {
      const offline = new OfflineAudioContext(buf.numberOfChannels, outLength, buf.sampleRate);
      const source = offline.createBufferSource();
      source.buffer = buf;
      source.playbackRate.value = effectiveRate;
      source.connect(offline.destination);
      source.start(0);
      const rendered = await offline.startRendering();
      const wavBlob = encodeWavFromBuffer(rendered);
      setProcessedDuration(rendered.duration);
      setProcessedBlob(wavBlob);
      setProcessedUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(wavBlob);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process audio speed & pitch.');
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
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      await ctx.close();
      setAudioBuffer(decoded);
      await processAudio(decoded, speed, pitchSemitones);
    } catch {
      setError('Could not decode this audio file. Upload a valid WAV, MP3, OGG, or M4A file.');
      setAudioBuffer(null);
    }
  };

  const effectiveRate = speed * Math.pow(2, pitchSemitones / 12);
  const origDuration = audioBuffer?.duration ?? 0;

  const handleCopy = async () => {
    if (!audioBuffer || !processedBlob) return;
    const summary = [
      `Audio File: ${fileName}`,
      `Speed Multiplier: ${speed.toFixed(2)}x`,
      `Pitch Shift: ${pitchSemitones >= 0 ? `+${pitchSemitones}` : pitchSemitones} semitones`,
      `Effective Playback Rate: ${effectiveRate.toFixed(2)}x`,
      `Original Duration: ${formatDurationPrecise(origDuration)}`,
      `Processed Duration: ${formatDurationPrecise(processedDuration)}`,
      `WAV Output Size: ${formatBytes(processedBlob.size)}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleClear = () => {
    if (processedUrl) URL.revokeObjectURL(processedUrl);
    setAudioBuffer(null);
    setFileName('');
    setProcessedBlob(null);
    setProcessedUrl(null);
    setProcessedDuration(0);
    setError(null);
    setCopied(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        aria-label="Upload Audio for Speed & Pitch"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Upload Audio to Adjust Speed (0.5x–2x) & Pitch (-12 to +12 Semitones)'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Real OfflineAudioContext + playbackRate resampling rendered to 16-bit WAV locally.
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
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
              <p className="text-xs text-white/75 font-semibold">Effective Rate</p>
              <p data-testid="asp-rate" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {effectiveRate.toFixed(2)}x
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Original Duration</p>
              <p data-testid="asp-orig-dur" className="mt-1 text-xl font-extrabold text-[#0A1633] tabular-nums">
                {formatDurationPrecise(origDuration)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Processed Duration</p>
              <p data-testid="asp-new-dur" className="mt-1 text-xl font-extrabold text-[#7C3AED] tabular-nums">
                {formatDurationPrecise(processedDuration)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Output WAV Size</p>
              <p className="mt-1 text-xl font-extrabold text-[#16A34A] tabular-nums">
                {processedBlob ? formatBytes(processedBlob.size) : '—'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <span>Speed (0.5x – 2.0x)</span>
                <span className="font-mono text-[#7C3AED]">{speed.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                aria-label="Audio Speed Slider"
                min={0.5}
                max={2.0}
                step={0.05}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </label>

            <label className="block space-y-1.5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <span>Pitch Shift (-12 to +12 Semitones)</span>
                <span className="font-mono text-[#7C3AED]">
                  {pitchSemitones >= 0 ? `+${pitchSemitones}` : pitchSemitones} st
                </span>
              </div>
              <input
                type="range"
                aria-label="Audio Pitch Slider"
                min={-12}
                max={12}
                step={1}
                value={pitchSemitones}
                onChange={(e) => setPitchSemitones(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={() => void processAudio(audioBuffer, speed, pitchSemitones)}
            disabled={rendering}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Sliders className="w-4 h-4" />
            <span>{rendering ? 'Processing Audio...' : 'Apply Speed & Pitch'}</span>
          </button>

          {processedUrl && processedBlob && (
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
              <p className="text-xs font-bold text-[#0A1633]">Processed Audio Playback</p>
              <audio controls src={processedUrl} data-testid="asp-audio-player" className="w-full" />
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    downloadBlobFile(
                      `${(fileName || 'audio').replace(/\.[^.]+$/, '')}-${speed.toFixed(2)}x-${pitchSemitones}st.wav`,
                      processedBlob,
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
                  <span>{copied ? 'Copied' : 'Copy Summary'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
