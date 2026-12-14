import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Trash2, Upload } from 'lucide-react';
import {
  downloadTextFile,
  drawWaveformCanvas,
  formatBytes,
  formatDuration,
} from './media26Export';

interface AudioMetaInfo {
  fileName: string;
  size: number;
  type: string;
  duration: number;
  sampleRate: number;
  channels: number;
  bitrateKbps: number;
  parsedArtist: string;
  parsedTitle: string;
}

function parseArtistTitleFromFilename(fileName: string): { artist: string; title: string } {
  const withoutExt = fileName.replace(/\.[^.]+$/, '').replace(/_/g, ' ').trim();
  const dashSplit = withoutExt.split(/\s+[-–—]\s+/);
  if (dashSplit.length >= 2) {
    return {
      artist: dashSplit[0].trim() || 'Unknown Artist',
      title: dashSplit.slice(1).join(' - ').trim() || withoutExt,
    };
  }
  return { artist: 'Unknown Artist', title: withoutExt || 'Untitled Track' };
}

export const AudioMetadataViewerTool: React.FC = () => {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [meta, setMeta] = useState<AudioMetaInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  useEffect(() => {
    if (audioBuffer && canvasRef.current) {
      drawWaveformCanvas(canvasRef.current, audioBuffer, { color: '#7C3AED' });
    }
  }, [audioBuffer]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setError(null);
    setCopied(false);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(URL.createObjectURL(selected));

    try {
      const arrayBuf = await selected.arrayBuffer();
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      await ctx.close();

      const parsed = parseArtistTitleFromFilename(selected.name);
      const bitrateKbps =
        decoded.duration > 0 ? Math.round((selected.size * 8) / decoded.duration / 1000) : 0;

      setAudioBuffer(decoded);
      setMeta({
        fileName: selected.name,
        size: selected.size,
        type: selected.type || 'audio/unknown',
        duration: decoded.duration,
        sampleRate: decoded.sampleRate,
        channels: decoded.numberOfChannels,
        bitrateKbps,
        parsedArtist: parsed.artist,
        parsedTitle: parsed.title,
      });
    } catch {
      setError('Could not decode this audio file. Upload a valid WAV, MP3, OGG, or M4A file.');
      setAudioBuffer(null);
      setMeta(null);
    }
  };

  const buildReport = (): string => {
    if (!meta) return '';
    return [
      'Audio Metadata Report (Local Browser Analysis)',
      '==============================================',
      `File Name: ${meta.fileName}`,
      `Parsed Artist: ${meta.parsedArtist}`,
      `Parsed Title: ${meta.parsedTitle}`,
      `MIME Type: ${meta.type}`,
      `File Size: ${formatBytes(meta.size)} (${meta.size.toLocaleString()} bytes)`,
      `Duration: ${formatDuration(meta.duration)} (${meta.duration.toFixed(2)}s)`,
      `Sample Rate: ${meta.sampleRate.toLocaleString()} Hz`,
      `Channels: ${meta.channels === 1 ? '1 (Mono)' : meta.channels === 2 ? '2 (Stereo)' : `${meta.channels} channels`}`,
      `Bitrate Estimate: ${meta.bitrateKbps > 0 ? `${meta.bitrateKbps.toLocaleString()} kbps` : 'N/A'}`,
    ].join('\n');
  };

  const handleCopy = async () => {
    const report = buildReport();
    if (!report) return;
    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const report = buildReport();
    if (!report || !meta) return;
    const base = meta.fileName.replace(/\.[^.]+$/, '');
    downloadTextFile(`${base}-audio-metadata.txt`, report);
  };

  const handleClear = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setAudioBuffer(null);
    setMeta(null);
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
        aria-label="Upload Audio for Metadata"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {meta ? meta.fileName : 'Upload Audio File (WAV, MP3, OGG, M4A)'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Decodes sample rate, channel layout, duration, waveform peaks, and Artist – Title locally.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{meta ? 'Change Audio' : 'Upload Audio'}</span>
          </button>
          {meta && (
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

      {meta && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
              <p className="text-xs text-white/75 font-semibold">Duration</p>
              <p data-testid="amv-duration" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {formatDuration(meta.duration)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Sample Rate</p>
              <p data-testid="amv-samplerate" className="mt-1 text-xl font-extrabold text-[#7C3AED] tabular-nums">
                {meta.sampleRate.toLocaleString()} Hz
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Channels</p>
              <p data-testid="amv-channels" className="mt-1 text-xl font-extrabold text-[#0A1633]">
                {meta.channels === 1 ? 'Mono (1)' : meta.channels === 2 ? 'Stereo (2)' : `${meta.channels} ch`}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">File Size</p>
              <p data-testid="amv-size" className="mt-1 text-xl font-extrabold text-[#16A34A] tabular-nums">
                {formatBytes(meta.size)}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#0A1633]/65 font-semibold">Parsed Artist (Filename)</span>
              <span data-testid="amv-artist" className="font-bold text-[#0A1633]">{meta.parsedArtist}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0A1633]/65 font-semibold">Parsed Title (Filename)</span>
              <span data-testid="amv-title" className="font-bold text-[#0A1633]">{meta.parsedTitle}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0A1633]/65 font-semibold">MIME Type</span>
              <span className="font-mono font-bold text-[#0A1633]">{meta.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0A1633]/65 font-semibold">Bitrate Estimate</span>
              <span className="font-mono font-bold text-[#0A1633]">
                {meta.bitrateKbps > 0 ? `${meta.bitrateKbps.toLocaleString()} kbps` : 'N/A'}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
            <p className="text-xs font-bold text-[#0A1633]">Waveform Preview &amp; Playback</p>
            <canvas
              ref={canvasRef}
              width={720}
              height={100}
              data-testid="amv-waveform"
              className="w-full h-[100px] rounded-lg"
            />
            {audioUrl && <audio controls src={audioUrl} data-testid="amv-audio" className="w-full" />}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Report Copied' : 'Copy Report'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download .txt</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
