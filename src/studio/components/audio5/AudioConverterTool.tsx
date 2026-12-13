import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRightLeft,
  CheckCircle2,
  Download,
  FileAudio,
  Loader2,
  Upload,
} from 'lucide-react';
import {
  AudioTargetFormat,
  convertAudioReal,
  ConvertAudioResult,
  formatAudioBytes,
  formatAudioTime,
  probeAudioFile,
  triggerAudioDownload,
} from '../../engines/audioBatch4Engine';

const FORMAT_LIST: Array<{ id: AudioTargetFormat; label: string; desc: string }> = [
  { id: 'mp3', label: 'MP3 (Universal)', desc: 'Compact high-compatibility stereo audio' },
  { id: 'wav', label: 'WAV (Lossless PCM)', desc: 'Uncompressed 16-bit studio audio' },
  { id: 'ogg', label: 'OGG (Vorbis)', desc: 'Open web & gaming compressed audio' },
];

export const AudioConverterTool: React.FC<{ defaultFormat?: AudioTargetFormat }> = ({
  defaultFormat = 'mp3',
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [format, setFormat] = useState<AudioTargetFormat>(defaultFormat);
  const [bitrate, setBitrate] = useState<128 | 192 | 320>(192);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ConvertAudioResult | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  useEffect(() => {
    setFormat(defaultFormat);
  }, [defaultFormat]);

  useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [resultUrl]);

  const handleFile = async (incoming: File) => {
    setError(null);
    setResult(null);
    if (resultUrl) {
      URL.revokeObjectURL(resultUrl);
      setResultUrl(null);
    }
    setFile(incoming);
    const meta = await probeAudioFile(incoming);
    setDuration(meta.duration);
  };

  const handleConvert = async () => {
    if (!file) return;
    setProcessing(true);
    setProgress(8);
    setStatus('Loading FFmpeg...');
    setError(null);
    try {
      const res = await convertAudioReal(file, format, bitrate, (pct, msg) => {
        setProgress(pct);
        if (msg) setStatus(msg);
      });
      setResult(res);
      setResultUrl(URL.createObjectURL(res.blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Audio conversion failed.');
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
          if (f) void handleFile(f);
        }}
        className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center transition-colors hover:border-[#0A1633]/40"
      >
        <input
          ref={inputRef}
          type="file"
          accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
            e.target.value = '';
          }}
        />
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0A1633] text-[#C9A227]">
          <Upload className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-[#0A1633]">
          {file ? file.name : 'Upload Audio to Convert (MP3 / WAV / OGG)'}
        </h3>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          {file
            ? `${formatAudioBytes(file.size)}${duration !== null ? ` · ${formatAudioTime(duration)}` : ''}`
            : 'Convert between MP3, lossless WAV, and OGG Vorbis right inside your browser.'}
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

      {file && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div>
            <h4 className="text-sm font-bold text-[#0A1633]">Output Audio Format</h4>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {FORMAT_LIST.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setFormat(f.id);
                    setResult(null);
                  }}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    format === f.id
                      ? 'border-[#0A1633] bg-[#0A1633]/5 ring-1 ring-[#0A1633]'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-bold text-[#0A1633]">{f.label}</p>
                  <p className="mt-1 text-xs text-slate-600">{f.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {format !== 'wav' && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                Target Bitrate
              </label>
              <select
                value={bitrate}
                onChange={(e) => setBitrate(parseInt(e.target.value, 10) as 128 | 192 | 320)}
                className="mt-1.5 w-full max-w-xs rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0A1633]"
              >
                <option value={128}>128 kbps (Standard)</option>
                <option value={192}>192 kbps (High Quality)</option>
                <option value={320}>320 kbps (Studio)</option>
              </select>
            </div>
          )}

          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600 tabular-nums">
                <span>{status || 'Converting...'}</span>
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
              onClick={handleConvert}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  Converting to {format.toUpperCase()}...
                </>
              ) : (
                <>
                  <ArrowRightLeft className="h-4 w-4 text-[#C9A227]" />
                  Convert to {format.toUpperCase()}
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
                <h4 className="text-base font-bold text-[#0A1633]">
                  Converted to {result.format.toUpperCase()}
                </h4>
                <p className="text-sm text-slate-700 tabular-nums">
                  {result.filename} &middot; {formatAudioBytes(result.totalBytes)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerAudioDownload(result.blob, result.filename)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C9A227] px-5 py-2.5 text-sm font-bold text-[#0A1633] hover:bg-[#b8921f]"
            >
              <Download className="h-4 w-4" />
              Download .{result.format.toUpperCase()}
            </button>
          </div>
          <audio src={resultUrl} controls className="w-full" />
        </div>
      )}
    </div>
  );
};
