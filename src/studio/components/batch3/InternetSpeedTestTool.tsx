import React, { useState } from 'react';
import { AlertCircle, Gauge, Play, RotateCcw } from 'lucide-react';

type TestStage = 'idle' | 'ping' | 'download' | 'upload' | 'done';

export const InternetSpeedTestTool: React.FC = () => {
  const [stage, setStage] = useState<TestStage>('idle');
  const [pingMs, setPingMs] = useState<number | null>(null);
  const [downloadMbps, setDownloadMbps] = useState<number | null>(null);
  const [uploadMbps, setUploadMbps] = useState<number | null>(null);
  const [gaugeValue, setGaugeValue] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const measurePing = async (): Promise<number> => {
    const samples: number[] = [];
    for (let i = 0; i < 4; i++) {
      const t0 = performance.now();
      try {
        const res = await fetch(`https://speed.cloudflare.com/__down?bytes=0&t=${Date.now()}-${i}`, {
          cache: 'no-store',
        });
        if (!res.ok) throw new Error('cf ping failed');
      } catch {
        await fetch(`/api/speed/ping?t=${Date.now()}-${i}`, { cache: 'no-store' });
      }
      samples.push(Math.max(1, performance.now() - t0));
    }
    samples.sort((a, b) => a - b);
    return Math.round(samples[1] ?? samples[0]);
  };

  const measureDownload = async (): Promise<number> => {
    // 5 MB real binary payload from Cloudflare Edge CDN, with real origin binary fallback
    const targetBytes = 5_000_000;
    const t0 = performance.now();
    let byteLength = 0;
    try {
      const res = await fetch(`https://speed.cloudflare.com/__down?bytes=${targetBytes}&r=${Date.now()}`, {
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = await res.arrayBuffer();
      byteLength = buf.byteLength;
    } catch {
      const tFallback = performance.now();
      const res = await fetch(`/api/speed/download?bytes=${targetBytes}&r=${Date.now()}`, {
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`Download endpoint returned HTTP ${res.status}`);
      const buf = await res.arrayBuffer();
      const elapsedFallback = Math.max(0.02, (performance.now() - tFallback) / 1000);
      return Number(((buf.byteLength * 8) / (elapsedFallback * 1_000_000)).toFixed(2));
    }
    const elapsedSec = Math.max(0.02, (performance.now() - t0) / 1000);
    const mbps = (byteLength * 8) / (elapsedSec * 1_000_000);
    return Number(mbps.toFixed(2));
  };

  const measureUpload = async (): Promise<number> => {
    // 1 MB real binary payload POST to Cloudflare Edge, with real origin binary upload fallback
    const byteSize = 1_048_576;
    const payload = new Uint8Array(byteSize);
    for (let i = 0; i < byteSize; i += 4096) {
      payload[i] = (i * 31) & 0xff;
    }
    const blob = new Blob([payload], { type: 'application/octet-stream' });

    const t0 = performance.now();
    try {
      const res = await fetch(`https://speed.cloudflare.com/__up?r=${Date.now()}`, {
        method: 'POST',
        body: blob,
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const elapsedSec = Math.max(0.02, (performance.now() - t0) / 1000);
      return Number(((byteSize * 8) / (elapsedSec * 1_000_000)).toFixed(2));
    } catch {
      const tFallback = performance.now();
      const res = await fetch(`/api/speed/upload?r=${Date.now()}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: blob,
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`Upload endpoint returned HTTP ${res.status}`);
      const elapsedFallback = Math.max(0.02, (performance.now() - tFallback) / 1000);
      return Number(((byteSize * 8) / (elapsedFallback * 1_000_000)).toFixed(2));
    }
  };

  const handleStartTest = async () => {
    setError(null);
    setPingMs(null);
    setDownloadMbps(null);
    setUploadMbps(null);
    setGaugeValue(0);

    try {
      setStage('ping');
      const p = await measurePing();
      setPingMs(p);

      setStage('download');
      const dl = await measureDownload();
      setDownloadMbps(dl);
      setGaugeValue(dl);

      setStage('upload');
      const ul = await measureUpload();
      setUploadMbps(ul);

      setStage('done');
    } catch (err) {
      setStage('idle');
      setError(
        err instanceof Error
          ? `Speed test could not reach measurement server (${err.message}). Check network or try again.`
          : 'Speed test failed — please try again.',
      );
    }
  };

  const isRunning = stage === 'ping' || stage === 'download' || stage === 'upload';
  // Map 0..200 Mbps onto gauge angle (-90deg to +90deg)
  const clampedMbps = Math.min(200, Math.max(0, gaugeValue));
  const needleDeg = -90 + (clampedMbps / 200) * 180;
  const arcFillRatio = clampedMbps / 200;

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Gauge Display */}
      <div className="rounded-2xl bg-[#0A1633] text-white p-6 text-center space-y-4">
        <div className="max-w-xs mx-auto">
          <svg viewBox="0 0 240 135" className="w-full h-auto overflow-visible" aria-hidden="true">
            <path
              d="M 20 120 A 100 100 0 0 1 220 120"
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="16"
              strokeLinecap="round"
            />
            <path
              d="M 20 120 A 100 100 0 0 1 220 120"
              fill="none"
              stroke="#C9A227"
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray="314"
              strokeDashoffset={314 * (1 - arcFillRatio)}
              className="transition-all duration-300"
            />
            <g transform={`translate(120, 120) rotate(${needleDeg})`} className="transition-transform duration-300">
              <line x1="0" y1="0" x2="0" y2="-82" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="0" cy="0" r="7" fill="#C9A227" />
            </g>
          </svg>
        </div>

        <div>
          <div className="font-display font-extrabold text-3xl sm:text-4xl tabular-nums text-[#E5C158]">
            {downloadMbps !== null ? `${downloadMbps} Mbps` : isRunning ? 'Measuring...' : 'Ready'}
          </div>
          <p className="mt-1 text-xs sm:text-sm text-white/75">
            {stage === 'idle' && 'Click Start Speed Test to measure real Ping, 5MB Download & 1MB Upload speed'}
            {stage === 'ping' && 'Step 1/3: Measuring server round-trip Ping latency...'}
            {stage === 'download' && 'Step 2/3: Downloading real 5MB test payload from CDN...'}
            {stage === 'upload' && 'Step 3/3: Uploading real 1MB test payload...'}
            {stage === 'done' && 'Real browser speed measurement complete'}
          </p>
        </div>

        <button
          type="button"
          disabled={isRunning}
          onClick={handleStartTest}
          className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#C9A227] hover:bg-[#E5C158] text-[#0A1633] font-extrabold text-sm sm:text-base cursor-pointer disabled:opacity-60"
        >
          {stage === 'done' ? <RotateCcw className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          <span>
            {isRunning
              ? 'Testing...'
              : stage === 'done'
                ? 'Test Again'
                : 'Start Speed Test'}
          </span>
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 text-center">
          <div className="text-xs font-semibold text-[#0A1633]/60">Download Speed (5MB test)</div>
          <div className="mt-1 font-display font-extrabold text-2xl text-[#0A1633] tabular-nums">
            {downloadMbps !== null ? `${downloadMbps} Mbps` : '—'}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 text-center">
          <div className="text-xs font-semibold text-[#0A1633]/60">Upload Speed (1MB test)</div>
          <div className="mt-1 font-display font-extrabold text-2xl text-[#0A1633] tabular-nums">
            {uploadMbps !== null ? `${uploadMbps} Mbps` : '—'}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 text-center">
          <div className="text-xs font-semibold text-[#0A1633]/60">Ping Latency</div>
          <div className="mt-1 font-display font-extrabold text-2xl text-[#0A1633] tabular-nums">
            {pingMs !== null ? `${pingMs} ms` : '—'}
          </div>
        </div>
      </div>

      {downloadMbps !== null && (
        <div className="flex items-center gap-2 text-xs text-[#0A1633]/75 bg-[#FAF8F3] border border-[#0A1633]/10 rounded-xl px-4 py-3">
          <Gauge className="w-4 h-4 text-[#C9A227] shrink-0" />
          <span>
            {downloadMbps >= 25
              ? 'Great connection — ready for 4K streaming, cloud backups, and HD video calls.'
              : downloadMbps >= 5
                ? 'Good everyday speed — handles HD streaming, browsing, and Zoom calls smoothly.'
                : 'Moderate speed — standard browsing and SD video supported.'}
          </span>
        </div>
      )}
    </div>
  );
};
