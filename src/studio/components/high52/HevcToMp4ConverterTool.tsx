import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Download, Film, Play, ShieldCheck, Square, Upload } from 'lucide-react';
import { downloadBlobFile } from './high52Export';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDuration(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function pickSupportedCodec(): { mime: string; ext: 'mp4' | 'webm'; label: string } | null {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return null;
  }
  const candidates: Array<{ mime: string; ext: 'mp4' | 'webm'; label: string }> = [
    { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4', label: 'MP4 (H.264 / AAC)' },
    { mime: 'video/mp4', ext: 'mp4', label: 'MP4 Container' },
    { mime: 'video/webm;codecs=vp9,opus', ext: 'webm', label: 'WebM (VP9 / Opus)' },
    { mime: 'video/webm;codecs=vp8,opus', ext: 'webm', label: 'WebM (VP8 / Opus)' },
    { mime: 'video/webm', ext: 'webm', label: 'WebM Container' },
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mime)) return c;
  }
  return null;
}

export const HevcToMp4ConverterTool: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string>('');
  const [duration, setDuration] = useState<number>(0);
  const [resolution, setResolution] = useState<{ w: number; h: number } | null>(null);
  const [converting, setConverting] = useState<boolean>(false);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [convertedBlob, setConvertedBlob] = useState<Blob | null>(null);
  const [convertedUrl, setConvertedUrl] = useState<string>('');
  const [producedFormat, setProducedFormat] = useState<{ ext: string; label: string } | null>(null);
  const [error, setError] = useState<string>('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const rafRef = useRef<number | null>(null);

  const detectedCodec = useMemo(() => pickSupportedCodec(), []);

  const cleanupRecording = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }
    recorderRef.current = null;
  };

  useEffect(() => {
    return () => {
      cleanupRecording();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    };
  }, [sourceUrl]);

  useEffect(() => {
    return () => {
      if (convertedUrl) URL.revokeObjectURL(convertedUrl);
    };
  }, [convertedUrl]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    cleanupRecording();
    setError('');
    setConverting(false);
    setProgressPct(0);
    setConvertedBlob(null);
    setProducedFormat(null);
    setDuration(0);
    setResolution(null);

    const url = URL.createObjectURL(file);
    setSourceFile(file);
    setSourceUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
  };

  const handleStartConversion = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!sourceFile || !video || !canvas) return;

    const codec = pickSupportedCodec();
    if (!codec || typeof canvas.captureStream !== 'function') {
      setError(
        'MediaRecorder or Canvas.captureStream is not supported in this browser. Try Chrome, Edge, or Firefox.',
      );
      return;
    }

    if (video.videoWidth === 0 || video.videoHeight === 0) {
      setError(
        'This browser cannot decode the uploaded HEVC/video stream natively (videoWidth=0). Re-encode H.265/HEVC in Chromium/Safari on hardware-supported devices or upload an H.264/WebM clip.',
      );
      return;
    }

    setError('');
    setConvertedBlob(null);
    setProgressPct(0);
    setConverting(true);

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setConverting(false);
      setError('Unable to initialize 2D canvas context.');
      return;
    }

    const canvasStream = canvas.captureStream(30);
    // Preserve audio tracks if video.captureStream is supported
    const videoWithCapture = video as HTMLVideoElement & {
      captureStream?: () => MediaStream;
      mozCaptureStream?: () => MediaStream;
    };
    const vStream = videoWithCapture.captureStream?.() || videoWithCapture.mozCaptureStream?.();
    if (vStream) {
      for (const track of vStream.getAudioTracks()) {
        canvasStream.addTrack(track);
      }
    }

    const chunks: Blob[] = [];
    const recorder = new MediaRecorder(canvasStream, { mimeType: codec.mime });
    recorderRef.current = recorder;

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.onstop = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      const outBlob = new Blob(chunks, { type: codec.mime.split(';')[0] });
      const outUrl = URL.createObjectURL(outBlob);
      setConvertedBlob(outBlob);
      setProducedFormat({ ext: codec.ext, label: codec.label });
      setConvertedUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return outUrl;
      });
      setProgressPct(100);
      setConverting(false);
    };

    video.currentTime = 0;
    video.muted = true;

    const drawLoop = () => {
      if (!recorderRef.current || recorderRef.current.state !== 'recording') return;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dur = video.duration || duration || 1;
      setProgressPct(Math.min(99, Math.round((video.currentTime / dur) * 100)));
      if (video.ended || video.paused) {
        if (recorder.state === 'recording') recorder.stop();
        return;
      }
      rafRef.current = requestAnimationFrame(drawLoop);
    };

    try {
      recorder.start(250);
      await video.play();
      rafRef.current = requestAnimationFrame(drawLoop);
    } catch (err) {
      cleanupRecording();
      setConverting(false);
      const msg = err instanceof Error ? err.message : 'Playback failed';
      setError(`Conversion halted (${msg}).`);
    }
  };

  const handleStopEarly = () => {
    if (videoRef.current) videoRef.current.pause();
    cleanupRecording();
  };

  const handleDownloadConverted = () => {
    if (!convertedBlob || !producedFormat) return;
    const base = sourceFile ? sourceFile.name.replace(/\.[^.]+$/, '') : 'converted-video';
    downloadBlobFile(`${base}-converted.${producedFormat.ext}`, convertedBlob);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Film className="w-5 h-5 text-indigo-600" />
            HEVC / Video Converter (Browser Canvas + MediaRecorder)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Transcode your own local video file in-browser via HTML5 Video, Canvas, and MediaRecorder to{' '}
            <strong>{detectedCodec ? detectedCodec.label : 'WebM / MP4'}</strong>.
          </p>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            <strong>Own file only:</strong> Upload only local videos from your device. No third-party URLs or remote downloading. Actual container output produced by this browser:{' '}
            <strong>{detectedCodec ? detectedCodec.label : 'MediaRecorder unavailable'}</strong>.
          </span>
        </div>

        <label
          htmlFor="hevc-upload"
          className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center cursor-pointer hover:border-indigo-400 transition-colors"
        >
          <Upload className="w-6 h-6 text-indigo-600 mb-1.5" />
          <span className="text-xs font-semibold text-slate-800">
            {sourceFile ? `Loaded: ${sourceFile.name}` : 'Select Your Own HEVC / MOV / MP4 Video File'}
          </span>
          <span className="text-[11px] text-slate-500 mt-0.5">
            Processed 100% locally in your browser
          </span>
          <input
            id="hevc-upload"
            type="file"
            accept="video/*"
            onChange={handleFileUpload}
            className="sr-only"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" data-testid="hevc-stats">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Original Size</p>
            <p className="mt-1 text-lg font-black font-mono text-slate-900">
              {sourceFile ? formatBytes(sourceFile.size) : '—'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Duration &amp; Resolution</p>
            <p className="mt-1 text-lg font-black font-mono text-slate-900">
              {duration > 0 ? formatDuration(duration) : '—'}
              {resolution ? ` (${resolution.w}×${resolution.h})` : ''}
            </p>
          </div>
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5">
            <p className="text-[11px] font-semibold uppercase text-indigo-700">Output Format Produced</p>
            <p className="mt-1 text-base font-black font-mono text-indigo-950">
              {producedFormat ? producedFormat.label : detectedCodec ? detectedCodec.label : 'Unsupported'}
            </p>
          </div>
        </div>

        {sourceUrl && (
          <video
            ref={videoRef}
            src={sourceUrl}
            controls
            playsInline
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              setDuration(v.duration || 0);
              if (v.videoWidth > 0 && v.videoHeight > 0) {
                setResolution({ w: v.videoWidth, h: v.videoHeight });
              }
            }}
            onError={() => {
              setError(
                'Your browser could not decode this HEVC/video codec natively. Try Chromium/Safari with hardware HEVC support or another local video file.',
              );
            }}
            className="w-full max-h-64 rounded-xl bg-slate-900"
          />
        )}

        <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

        {(converting || progressPct > 0) && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>{converting ? 'Transcoding frames in real time...' : 'Conversion complete'}</span>
              <span className="font-mono">{progressPct}%</span>
            </div>
            <progress
              value={progressPct}
              max={100}
              aria-label="Video conversion progress"
              className="w-full h-2.5 rounded-full overflow-hidden accent-indigo-600"
            />
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          {!converting ? (
            <button
              type="button"
              onClick={handleStartConversion}
              disabled={!sourceFile || !detectedCodec}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <Play className="w-4 h-4" />
              Start Browser Conversion
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStopEarly}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
            >
              <Square className="w-4 h-4" />
              Stop &amp; Finalize
            </button>
          )}
          <button
            type="button"
            onClick={handleDownloadConverted}
            disabled={!convertedBlob}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Download {producedFormat ? `.${producedFormat.ext.toUpperCase()}` : 'Converted File'}
          </button>
        </div>

        {convertedUrl && convertedBlob && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-2">
            <p className="text-xs font-bold text-emerald-900">
              Converted File Ready ({producedFormat?.label} &middot; {formatBytes(convertedBlob.size)})
            </p>
            <video src={convertedUrl} controls className="w-full max-h-56 rounded-lg bg-slate-900" />
          </div>
        )}
      </div>
    </div>
  );
};
