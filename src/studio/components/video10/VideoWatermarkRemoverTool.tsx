import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Crop,
  Download,
  Eraser,
  FileVideo,
  Loader2,
  Upload,
} from 'lucide-react';
import {
  formatSeconds,
  formatVideoBytes,
  probeVideoMetadata,
  removeVideoWatermarkReal,
  RemoveWatermarkResult,
  triggerVideoDownload,
  VideoMetadata,
} from '../../engines/videoBatch3Engine';

export const VideoWatermarkRemoverTool: React.FC = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [meta, setMeta] = useState<VideoMetadata | null>(null);
  const [mode, setMode] = useState<'crop' | 'blur'>('crop');
  // In crop mode: rectangle of clean area to KEEP (defaults to trimming bottom 14% watermark bar)
  // In blur mode: rectangle of watermark box to BLUR
  const [xPct, setXPct] = useState(0);
  const [yPct, setYPct] = useState(0);
  const [wPct, setWPct] = useState(100);
  const [hPct, setHPct] = useState(86);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RemoveWatermarkResult | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [sourceUrl, resultUrl]);

  const handleFile = async (incoming: File) => {
    setError(null);
    setResult(null);
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (resultUrl) {
      URL.revokeObjectURL(resultUrl);
      setResultUrl(null);
    }
    setFile(incoming);
    setSourceUrl(URL.createObjectURL(incoming));
    setMeta(await probeVideoMetadata(incoming));
  };

  const applyPreset = (preset: 'bottom-bar' | 'top-bar' | 'right-logo' | 'corner-blur') => {
    setResult(null);
    if (preset === 'bottom-bar') {
      setMode('crop');
      setXPct(0);
      setYPct(0);
      setWPct(100);
      setHPct(85);
    } else if (preset === 'top-bar') {
      setMode('crop');
      setXPct(0);
      setYPct(15);
      setWPct(100);
      setHPct(85);
    } else if (preset === 'right-logo') {
      setMode('crop');
      setXPct(0);
      setYPct(0);
      setWPct(85);
      setHPct(100);
    } else {
      setMode('blur');
      setXPct(72);
      setYPct(80);
      setWPct(26);
      setHPct(16);
    }
  };

  const handleRemove = async () => {
    if (!file) return;
    setProcessing(true);
    setProgress(5);
    setStatus('Loading FFmpeg...');
    setError(null);
    try {
      const res = await removeVideoWatermarkReal(file, { mode, xPct, yPct, wPct, hPct }, (pct, msg) => {
        setProgress(pct);
        if (msg) setStatus(msg);
      });
      setResult(res);
      setResultUrl(URL.createObjectURL(res.blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Watermark removal failed.');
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
          accept="video/*,.mp4,.mov,.webm"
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
          {file ? file.name : 'Upload Video to Crop or Erase Watermark Area'}
        </h3>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          {file && meta
            ? `${meta.width}×${meta.height} · ${formatSeconds(meta.duration)} · ${formatVideoBytes(file.size)}`
            : 'Crop out corner/edge logos cleanly or blur a watermark region and download a clean MP4.'}
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#142652]"
        >
          <FileVideo className="h-4 w-4 text-[#C9A227]" />
          {file ? 'Choose Another Video' : 'Select Video File'}
        </button>
      </div>

      {file && sourceUrl && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setMode('crop');
                setXPct(0);
                setYPct(0);
                setWPct(100);
                setHPct(86);
              }}
              className={`rounded-xl border p-4 text-left transition-colors ${
                mode === 'crop'
                  ? 'border-[#0A1633] bg-[#0A1633]/5 ring-1 ring-[#0A1633]'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-bold text-[#0A1633]">Crop Watermark Edge</p>
              <p className="mt-0.5 text-xs text-slate-600">
                Keep the highlighted clean frame and slice off top/bottom/side watermarks.
              </p>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('blur');
                setXPct(70);
                setYPct(80);
                setWPct(28);
                setHPct(16);
              }}
              className={`rounded-xl border p-4 text-left transition-colors ${
                mode === 'blur'
                  ? 'border-[#0A1633] bg-[#0A1633]/5 ring-1 ring-[#0A1633]'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-bold text-[#0A1633]">Blur Watermark Box</p>
              <p className="mt-0.5 text-xs text-slate-600">
                Keep original dimensions and smoothly blur the selected watermark area.
              </p>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => applyPreset('bottom-bar')}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0A1633] hover:bg-slate-50"
            >
              Crop Bottom Bar (15%)
            </button>
            <button
              type="button"
              onClick={() => applyPreset('top-bar')}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0A1633] hover:bg-slate-50"
            >
              Crop Top Bar (15%)
            </button>
            <button
              type="button"
              onClick={() => applyPreset('right-logo')}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0A1633] hover:bg-slate-50"
            >
              Crop Right Edge (15%)
            </button>
            <button
              type="button"
              onClick={() => applyPreset('corner-blur')}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0A1633] hover:bg-slate-50"
            >
              Blur Bottom-Right Logo
            </button>
          </div>

          {/* Live visual selection preview over the video */}
          <div className="relative mx-auto max-w-xl overflow-hidden rounded-xl bg-black">
            <video src={sourceUrl} muted playsInline controls className="block w-full" />
            <div
              className={`pointer-events-none absolute border-2 ${
                mode === 'crop'
                  ? 'border-[#C9A227] bg-[#C9A227]/15'
                  : 'border-rose-500 bg-rose-500/25 backdrop-blur-sm'
              }`}
              style={{
                left: `${xPct}%`,
                top: `${yPct}%`,
                width: `${Math.min(100 - xPct, wPct)}%`,
                height: `${Math.min(100 - yPct, hPct)}%`,
              }}
            >
              <span className="inline-block bg-[#0A1633]/85 px-2 py-0.5 text-[10px] font-bold uppercase text-[#C9A227]">
                {mode === 'crop' ? 'Clean Keep Area' : 'Blur Watermark'}
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 tabular-nums">Left X ({xPct}%)</label>
              <input
                type="range"
                min={0}
                max={85}
                value={xPct}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  setXPct(v);
                  if (v + wPct > 100) setWPct(Math.max(10, 100 - v));
                }}
                className="mt-1.5 w-full accent-[#7C3AED]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 tabular-nums">Top Y ({yPct}%)</label>
              <input
                type="range"
                min={0}
                max={85}
                value={yPct}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  setYPct(v);
                  if (v + hPct > 100) setHPct(Math.max(10, 100 - v));
                }}
                className="mt-1.5 w-full accent-[#7C3AED]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 tabular-nums">Width ({wPct}%)</label>
              <input
                type="range"
                min={10}
                max={100 - xPct}
                value={Math.min(wPct, 100 - xPct)}
                onChange={(e) => setWPct(parseInt(e.target.value, 10))}
                className="mt-1.5 w-full accent-[#0A1633]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 tabular-nums">Height ({hPct}%)</label>
              <input
                type="range"
                min={10}
                max={100 - yPct}
                value={Math.min(hPct, 100 - yPct)}
                onChange={(e) => setHPct(parseInt(e.target.value, 10))}
                className="mt-1.5 w-full accent-[#0A1633]"
              />
            </div>
          </div>

          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600 tabular-nums">
                <span>{status || 'Processing clean video...'}</span>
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
              onClick={handleRemove}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" />
                  Exporting Clean Video...
                </>
              ) : mode === 'crop' ? (
                <>
                  <Crop className="h-4 w-4 text-[#C9A227]" />
                  Crop & Export Clean MP4
                </>
              ) : (
                <>
                  <Eraser className="h-4 w-4 text-[#C9A227]" />
                  Blur Watermark & Export MP4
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
                <h4 className="text-base font-bold text-[#0A1633]">Clean Video Ready</h4>
                <p className="text-sm text-slate-700 tabular-nums">
                  {result.filename} &middot; {result.outputWidth}×{result.outputHeight} &middot;{' '}
                  {formatVideoBytes(result.totalBytes)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerVideoDownload(result.blob, result.filename)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C9A227] px-5 py-2.5 text-sm font-bold text-[#0A1633] hover:bg-[#b8921f]"
            >
              <Download className="h-4 w-4" />
              Download Clean MP4
            </button>
          </div>
          <video src={resultUrl} controls className="w-full max-h-80 rounded-xl bg-black" />
        </div>
      )}
    </div>
  );
};
