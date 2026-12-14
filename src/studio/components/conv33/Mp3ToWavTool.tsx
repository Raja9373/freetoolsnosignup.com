import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, FileAudio, Trash2, Upload } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadBlobFile,
  encodeWavFromBuffer,
  formatBytes,
  formatDuration,
} from './conv33Export';

interface ConvertedWavInfo {
  fileName: string;
  originalBytes: number;
  wavBytes: number;
  durationSec: number;
  sampleRate: number;
  channels: number;
  blob: Blob;
  url: string;
}

export const Mp3ToWavTool: React.FC = () => {
  const [info, setInfo] = useState<ConvertedWavInfo | null>(null);
  const [processing, setProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (info?.url) URL.revokeObjectURL(info.url);
    };
  }, [info]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    setError(null);
    setCopied(false);
    setProcessing(true);

    try {
      const arrayBuf = await selected.arrayBuffer();
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      let decoded: AudioBuffer;
      try {
        decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      } finally {
        await ctx.close();
      }

      const wavBlob = encodeWavFromBuffer(decoded);
      const url = URL.createObjectURL(wavBlob);

      setInfo((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return {
          fileName: selected.name,
          originalBytes: selected.size,
          wavBytes: wavBlob.size,
          durationSec: decoded.duration,
          sampleRate: decoded.sampleRate,
          channels: decoded.numberOfChannels,
          blob: wavBlob,
          url,
        };
      });
    } catch {
      setError('Could not decode this audio file via Web Audio API. Please upload a valid MP3, AAC, M4A, or OGG file.');
    } finally {
      setProcessing(false);
    }
  };

  const handleClear = () => {
    if (info?.url) URL.revokeObjectURL(info.url);
    setInfo(null);
    setError(null);
    setCopied(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const buildReport = () => {
    if (!info) return '';
    return [
      'MP3 TO WAV (16-BIT PCM) CONVERSION REPORT',
      `Source File: ${info.fileName}`,
      `Duration: ${formatDuration(info.durationSec)} (${info.durationSec.toFixed(2)}s)`,
      `Sample Rate: ${info.sampleRate} Hz`,
      `Channels: ${info.channels === 1 ? 'Mono (1)' : `Stereo / Multi (${info.channels})`}`,
      `Original Size: ${formatBytes(info.originalBytes)}`,
      `Converted WAV Size: ${formatBytes(info.wavBytes)} (16-bit uncompressed PCM)`,
    ].join('\n');
  };

  const handleCopy = async () => {
    if (!info) return;
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadWav = () => {
    if (!info) return;
    const baseName = info.fileName.replace(/\.[^.]+$/, '') || 'converted';
    downloadBlobFile(`${baseName}.wav`, info.blob);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <FileAudio className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">MP3 to WAV Converter (16-Bit PCM)</h2>
              <p className="text-xs text-slate-500">Real Web Audio API decoding &amp; uncompressed 16-bit PCM WAV encoding in browser</p>
            </div>
          </div>

          {info && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
              >
                {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied' : 'Copy Details'}
              </button>
              <button
                type="button"
                onClick={handleDownloadWav}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
              >
                <Download className="h-4 w-4 text-[#E5C158]" />
                Download .wav
              </button>
            </div>
          )}
        </div>

        <label
          htmlFor="mp3-wav-upload"
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-[#FAF8F3] px-6 py-8 text-center transition-colors hover:border-[#0A1633]"
        >
          <Upload className="mb-2 h-8 w-8 text-[#0A1633]" />
          <span className="text-sm font-bold text-[#0A1633]">
            {processing ? 'Decoding Audio & Encoding WAV...' : 'Choose an MP3 or Audio File'}
          </span>
          <span className="mt-1 text-xs text-slate-500">
            Decodes locally via AudioContext.decodeAudioData — zero server upload
          </span>
          <input
            ref={fileInputRef}
            id="mp3-wav-upload"
            type="file"
            accept=".mp3,audio/mpeg,audio/*"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        {info && (
          <div className="mt-6 space-y-5">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl bg-[#0A1633] p-4 text-white">
                <p className="text-xs text-slate-300">Duration</p>
                <p data-testid="mp3wav-duration" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
                  {formatDuration(info.durationSec)}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-300">{info.durationSec.toFixed(2)}s total</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">Sample Rate</p>
                <p data-testid="mp3wav-samplerate" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
                  {info.sampleRate} Hz
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {info.channels === 1 ? 'Mono' : `${info.channels} Channels`}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">Original Size</p>
                <p data-testid="mp3wav-orig-size" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
                  {formatBytes(info.originalBytes)}
                </p>
              </div>
              <div className="rounded-xl border border-[#16A34A]/25 bg-[#16A34A]/10 p-4">
                <p className="text-xs font-semibold text-[#15803D]">WAV Output Size</p>
                <p data-testid="mp3wav-wav-size" className="mt-1 text-2xl font-extrabold text-[#15803D]">
                  {formatBytes(info.wavBytes)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#15803D]">16-bit PCM</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600">
                Preview Converted WAV Audio
              </p>
              <audio controls src={info.url} className="w-full" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
