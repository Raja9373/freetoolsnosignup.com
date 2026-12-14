import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, FileAudio, Info, Trash2, Upload } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadBlobFile,
  encodeWavFromBuffer,
  formatBytes,
  formatDuration,
} from './conv33Export';

interface DecodedAudioState {
  fileName: string;
  originalBytes: number;
  durationSec: number;
  sampleRate: number;
  channels: number;
  wavBlob: Blob;
  wavUrl: string;
  buffer: AudioBuffer;
}

function pickBestCompressedMime(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const candidates = ['audio/ogg;codecs=opus', 'audio/webm;codecs=opus', 'audio/webm'];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return '';
}

export const WavToMp3Tool: React.FC = () => {
  const [audioState, setAudioState] = useState<DecodedAudioState | null>(null);
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  const [compressedMime, setCompressedMime] = useState<string>('');
  const [decoding, setDecoding] = useState<boolean>(false);
  const [encodingOgg, setEncodingOgg] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (audioState?.wavUrl) URL.revokeObjectURL(audioState.wavUrl);
      if (compressedUrl) URL.revokeObjectURL(compressedUrl);
    };
  }, [audioState, compressedUrl]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    setError(null);
    setCopied(false);
    setDecoding(true);
    setCompressedBlob(null);
    if (compressedUrl) {
      URL.revokeObjectURL(compressedUrl);
      setCompressedUrl(null);
    }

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
      const wavUrl = URL.createObjectURL(wavBlob);

      setAudioState((prev) => {
        if (prev?.wavUrl) URL.revokeObjectURL(prev.wavUrl);
        return {
          fileName: selected.name,
          originalBytes: selected.size,
          durationSec: decoded.duration,
          sampleRate: decoded.sampleRate,
          channels: decoded.numberOfChannels,
          wavBlob,
          wavUrl,
          buffer: decoded,
        };
      });
    } catch {
      setError('Could not decode this audio file. Please upload a valid WAV or browser-supported audio file.');
    } finally {
      setDecoding(false);
    }
  };

  const handleEncodeCompressed = async () => {
    if (!audioState) return;
    const mime = pickBestCompressedMime();
    if (!mime) {
      setError('This browser does not support MediaRecorder OGG/WebM audio encoding.');
      return;
    }

    setEncodingOgg(true);
    setError(null);
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const dest = ctx.createMediaStreamDestination();
      const source = ctx.createBufferSource();
      source.buffer = audioState.buffer;
      source.connect(dest);

      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(dest.stream, { mimeType: mime });

      const resultBlob = await new Promise<Blob>((resolve, reject) => {
        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunks.push(ev.data);
        };
        recorder.onerror = () => reject(new Error('MediaRecorder failed'));
        recorder.onstop = () => resolve(new Blob(chunks, { type: mime }));

        source.onended = () => {
          if (recorder.state === 'recording') {
            recorder.stop();
          }
        };

        recorder.start();
        source.start(0);
      });

      await ctx.close();
      const url = URL.createObjectURL(resultBlob);
      setCompressedMime(mime);
      setCompressedBlob(resultBlob);
      setCompressedUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    } catch {
      setError('Could not record compressed OGG/WebM stream in this browser. Clean WAV re-encode remains ready.');
    } finally {
      setEncodingOgg(false);
    }
  };

  const handleClear = () => {
    if (audioState?.wavUrl) URL.revokeObjectURL(audioState.wavUrl);
    if (compressedUrl) URL.revokeObjectURL(compressedUrl);
    setAudioState(null);
    setCompressedBlob(null);
    setCompressedUrl(null);
    setCompressedMime('');
    setError(null);
    setCopied(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const buildReport = () => {
    if (!audioState) return '';
    return [
      'WAV AUDIO RE-ENCODE & COMPRESSION REPORT',
      `Source File: ${audioState.fileName}`,
      `Duration: ${formatDuration(audioState.durationSec)} (${audioState.durationSec.toFixed(2)}s)`,
      `Sample Rate: ${audioState.sampleRate} Hz | Channels: ${audioState.channels}`,
      `Original Size: ${formatBytes(audioState.originalBytes)}`,
      `Standard 16-bit WAV Re-encode: ${formatBytes(audioState.wavBlob.size)}`,
      compressedBlob
        ? `Compressed Stream (${compressedMime}): ${formatBytes(compressedBlob.size)}`
        : 'Compressed Stream: Not generated yet',
      'Note: Browsers cannot encode patent-licensed MP3 frames natively without an external LAME encoder; authentic WAV and Opus WebM/OGG streams are provided.',
    ].join('\n');
  };

  const handleCopy = async () => {
    if (!audioState) return;
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const baseName = audioState?.fileName.replace(/\.[^.]+$/, '') || 'audio';
  const compressedExt = compressedMime.includes('ogg') ? 'ogg' : 'webm';

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <FileAudio className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">WAV Converter (WAV Re-Encode &amp; Browser OGG/WebM)</h2>
              <p className="text-xs text-slate-500">Honest browser audio conversion — decodes WAV cleanly with zero fake MP3 headers</p>
            </div>
          </div>

          {audioState && (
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
                {copied ? 'Copied' : 'Copy Report'}
              </button>
              <button
                type="button"
                onClick={() => downloadBlobFile(`${baseName}-pcm.wav`, audioState.wavBlob)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
              >
                <Download className="h-4 w-4 text-[#E5C158]" />
                Download .wav
              </button>
            </div>
          )}
        </div>

        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p>
            <strong>Honest Browser Codec Notice:</strong> Native web browsers cannot encode true MPEG-Layer 3 (MP3) files without bundling a dedicated external encoder library. Rather than exporting a fake renamed file, this tool decodes your audio cleanly and gives you a verified <strong>16-bit PCM WAV</strong> re-encode plus a compressed <strong>WebM/OGG (Opus)</strong> option via <code>MediaRecorder</code>.
          </p>
        </div>

        <label
          htmlFor="wav-mp3-upload"
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-[#FAF8F3] px-6 py-8 text-center transition-colors hover:border-[#0A1633]"
        >
          <Upload className="mb-2 h-8 w-8 text-[#0A1633]" />
          <span className="text-sm font-bold text-[#0A1633]">
            {decoding ? 'Decoding WAV Audio...' : 'Upload WAV Audio File'}
          </span>
          <span className="mt-1 text-xs text-slate-500">100% browser decoding via AudioContext</span>
          <input
            ref={fileInputRef}
            id="wav-mp3-upload"
            type="file"
            accept=".wav,audio/wav,audio/*"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        {audioState && (
          <div className="mt-6 space-y-5">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl bg-[#0A1633] p-4 text-white">
                <p className="text-xs text-slate-300">Duration</p>
                <p data-testid="wavmp3-duration" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
                  {formatDuration(audioState.durationSec)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">Sample Rate</p>
                <p className="mt-1 text-2xl font-extrabold text-[#0A1633]">{audioState.sampleRate} Hz</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">Original Size</p>
                <p className="mt-1 text-2xl font-extrabold text-[#0A1633]">{formatBytes(audioState.originalBytes)}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">WAV Re-encode Size</p>
                <p data-testid="wavmp3-wav-size" className="mt-1 text-2xl font-extrabold text-[#16A34A]">
                  {formatBytes(audioState.wavBlob.size)}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600">
                Play Decoded WAV Output
              </p>
              <audio controls src={audioState.wavUrl} className="w-full" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div>
                <p className="text-sm font-bold text-[#0A1633]">Compressed Browser Stream (OGG / WebM Opus)</p>
                <p className="text-xs text-slate-500">
                  Plays in real time via MediaRecorder ({audioState.durationSec.toFixed(1)}s) to produce compressed audio.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleEncodeCompressed}
                  disabled={encodingOgg}
                  className="rounded-lg bg-[#16A34A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#15803D] disabled:opacity-50"
                >
                  {encodingOgg ? 'Recording Stream...' : 'Encode Compressed OGG/WebM'}
                </button>
                {compressedBlob && compressedUrl && (
                  <button
                    type="button"
                    onClick={() => downloadBlobFile(`${baseName}.${compressedExt}`, compressedBlob)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
                  >
                    <Download className="h-4 w-4 text-[#E5C158]" />
                    Download .{compressedExt} ({formatBytes(compressedBlob.size)})
                  </button>
                )}
              </div>
            </div>

            {compressedUrl && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600">
                  Play Compressed .{compressedExt} Output
                </p>
                <audio controls src={compressedUrl} className="w-full" />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
