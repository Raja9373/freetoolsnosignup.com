import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Trash2, Upload } from 'lucide-react';
import { downloadTextFile, formatBytes, formatDuration } from './media26Export';

interface VideoMeta {
  name: string;
  size: number;
  type: string;
  duration: number;
  width: number;
  height: number;
  bitrateKbps: number;
  fpsEstimate: string;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export const VideoMetadataViewerTool: React.FC = () => {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<VideoMeta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    const nextUrl = URL.createObjectURL(selected);
    setFile(selected);
    setVideoUrl(nextUrl);
    setMeta(null);
    setError(null);
    setCopied(false);
  };

  const handleLoadedMetadata = () => {
    const v = videoRef.current;
    if (!v || !file) return;
    const duration = Number.isFinite(v.duration) ? v.duration : 0;
    const bitrateKbps = duration > 0 ? Math.round((file.size * 8) / duration / 1000) : 0;
    setMeta({
      name: file.name,
      size: file.size,
      type: file.type || 'video/unknown',
      duration,
      width: v.videoWidth,
      height: v.videoHeight,
      bitrateKbps,
      fpsEstimate: 'Play video to estimate',
    });
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v || !meta) return;
    if (typeof v.getVideoPlaybackQuality === 'function' && v.currentTime > 0.25) {
      const q = v.getVideoPlaybackQuality();
      if (q.totalVideoFrames > 2) {
        const fps = (q.totalVideoFrames / v.currentTime).toFixed(1);
        if (meta.fpsEstimate !== `~${fps} fps`) {
          setMeta((prev) => (prev ? { ...prev, fpsEstimate: `~${fps} fps` } : prev));
        }
      }
    }
  };

  const handleClear = () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(null);
    setFile(null);
    setMeta(null);
    setError(null);
    setCopied(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const aspectRatio =
    meta && meta.width > 0 && meta.height > 0
      ? `${meta.width / gcd(meta.width, meta.height)}:${meta.height / gcd(meta.width, meta.height)}`
      : '—';

  const buildReport = (): string => {
    if (!meta) return '';
    return [
      'Video Metadata Report (Browser Local Inspection)',
      '================================================',
      `File Name: ${meta.name}`,
      `MIME Type: ${meta.type}`,
      `File Size: ${formatBytes(meta.size)} (${meta.size.toLocaleString()} bytes)`,
      `Duration: ${formatDuration(meta.duration)} (${meta.duration.toFixed(2)}s)`,
      `Resolution: ${meta.width} × ${meta.height} (${aspectRatio})`,
      `Bitrate Estimate: ${meta.bitrateKbps > 0 ? `${meta.bitrateKbps.toLocaleString()} kbps` : 'N/A'}`,
      `Frame Rate Estimate: ${meta.fpsEstimate}`,
    ].join('\n');
  };

  const handleCopy = async () => {
    const text = buildReport();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const text = buildReport();
    if (!text || !meta) return;
    const base = meta.name.replace(/\.[^.]+$/, '');
    downloadTextFile(`${base}-metadata.txt`, text);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        aria-label="Upload Video File"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {file ? file.name : 'Select a Video File (MP4, WebM, MOV, OGG)'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Inspected 100% locally via HTML5 &lt;video&gt; — never uploaded to any server.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{file ? 'Change Video' : 'Upload Video'}</span>
          </button>
          {file && (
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

      {videoUrl && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-2">
            <p className="text-xs font-bold text-[#0A1633]/70 uppercase tracking-wide">Live Video Preview</p>
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              playsInline
              data-testid="vmv-video"
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={handleTimeUpdate}
              onError={() => setError('Browser could not decode this video format. Try MP4 (H.264) or WebM.')}
              className="w-full max-h-[320px] rounded-xl bg-black border border-[#0A1633]/15"
            />
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
                <p className="text-xs text-white/75 font-semibold">Duration</p>
                <p data-testid="vmv-duration" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                  {meta ? formatDuration(meta.duration) : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
                <p className="text-xs text-[#0A1633]/65 font-semibold">Resolution</p>
                <p data-testid="vmv-resolution" className="mt-1 text-xl font-extrabold text-[#7C3AED] tabular-nums">
                  {meta ? `${meta.width}×${meta.height}` : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
                <p className="text-xs text-[#0A1633]/65 font-semibold">File Size</p>
                <p data-testid="vmv-size" className="mt-1 text-lg font-extrabold text-[#0A1633] tabular-nums">
                  {meta ? formatBytes(meta.size) : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
                <p className="text-xs text-[#0A1633]/65 font-semibold">Bitrate Est.</p>
                <p data-testid="vmv-bitrate" className="mt-1 text-lg font-extrabold text-[#16A34A] tabular-nums">
                  {meta && meta.bitrateKbps > 0 ? `${meta.bitrateKbps.toLocaleString()} kbps` : '—'}
                </p>
              </div>
            </div>

            {meta && (
              <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#0A1633]/65 font-semibold">MIME Type</span>
                  <span className="font-mono font-bold text-[#0A1633]">{meta.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#0A1633]/65 font-semibold">Aspect Ratio</span>
                  <span className="font-mono font-bold text-[#0A1633]">{aspectRatio}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#0A1633]/65 font-semibold">Frame Rate Est.</span>
                  <span className="font-mono font-bold text-[#0A1633]">{meta.fpsEstimate}</span>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => void handleCopy()}
                disabled={!meta}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Report Copied' : 'Copy Report'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                disabled={!meta}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download .txt</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
