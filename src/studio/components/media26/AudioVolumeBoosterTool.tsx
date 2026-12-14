import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Check, Copy, Download, Trash2, Upload, Volume2 } from 'lucide-react';
import {
  downloadBlobFile,
  drawWaveformCanvas,
  encodeWavFromBuffer,
  formatBytes,
} from './media26Export';

function measurePeakAmplitude(buffer: AudioBuffer): number {
  let maxAbs = 0;
  for (let ch = 0; ch < buffer.numberOfChannels; ch += 1) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i += 1) {
      const a = Math.abs(data[i]);
      if (a > maxAbs) maxAbs = a;
    }
  }
  return maxAbs;
}

function amplitudeToDb(amp: number): number {
  if (amp <= 0.00001) return -96;
  return 20 * Math.log10(amp);
}

export const AudioVolumeBoosterTool: React.FC = () => {
  const [fileName, setFileName] = useState('');
  const [origBuffer, setOrigBuffer] = useState<AudioBuffer | null>(null);
  const [origUrl, setOrigUrl] = useState<string | null>(null);
  const [boostedBuffer, setBoostedBuffer] = useState<AudioBuffer | null>(null);
  const [boostedBlob, setBoostedBlob] = useState<Blob | null>(null);
  const [boostedUrl, setBoostedUrl] = useState<string | null>(null);
  const [gainFactor, setGainFactor] = useState(1.5);
  const [normalizeMinus1Db, setNormalizeMinus1Db] = useState(false);
  const [origPeakDb, setOrigPeakDb] = useState(-96);
  const [outputPeakDb, setOutputPeakDb] = useState(-96);
  const [isClipping, setIsClipping] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const beforeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const afterCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      if (origUrl) URL.revokeObjectURL(origUrl);
      if (boostedUrl) URL.revokeObjectURL(boostedUrl);
    };
  }, [origUrl, boostedUrl]);

  useEffect(() => {
    if (origBuffer && beforeCanvasRef.current) {
      drawWaveformCanvas(beforeCanvasRef.current, origBuffer, { color: '#0A1633' });
    }
  }, [origBuffer]);

  useEffect(() => {
    if (boostedBuffer && afterCanvasRef.current) {
      drawWaveformCanvas(afterCanvasRef.current, boostedBuffer, {
        color: isClipping ? '#DC2626' : '#7C3AED',
      });
    }
  }, [boostedBuffer, isClipping]);

  const renderBoosted = async (buf: AudioBuffer, gain: number, normalize: boolean) => {
    setRendering(true);
    setError(null);
    try {
      const origPeak = measurePeakAmplitude(buf);
      setOrigPeakDb(amplitudeToDb(origPeak));

      let appliedGain = gain;
      if (normalize && origPeak > 0.00001) {
        // -1 dB target amplitude = 10^(-1/20) ≈ 0.89125
        const targetAmp = Math.pow(10, -1 / 20);
        appliedGain = targetAmp / origPeak;
      }

      const offline = new OfflineAudioContext(buf.numberOfChannels, buf.length, buf.sampleRate);
      const source = offline.createBufferSource();
      source.buffer = buf;
      const gainNode = offline.createGain();
      gainNode.gain.value = appliedGain;
      source.connect(gainNode);
      gainNode.connect(offline.destination);
      source.start(0);

      const rendered = await offline.startRendering();
      const outPeak = measurePeakAmplitude(rendered);
      const outDb = amplitudeToDb(outPeak);
      setOutputPeakDb(outDb);
      setIsClipping(outDb > 0.01);
      setBoostedBuffer(rendered);

      const wavBlob = encodeWavFromBuffer(rendered);
      setBoostedBlob(wavBlob);
      setBoostedUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(wavBlob);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Volume boost failed.');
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
    if (origUrl) URL.revokeObjectURL(origUrl);
    setOrigUrl(URL.createObjectURL(selected));

    try {
      const arrayBuf = await selected.arrayBuffer();
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      await ctx.close();
      setOrigBuffer(decoded);
      await renderBoosted(decoded, gainFactor, normalizeMinus1Db);
    } catch {
      setError('Could not decode this audio file. Upload a valid WAV, MP3, OGG, or M4A file.');
      setOrigBuffer(null);
    }
  };

  const handleCopy = async () => {
    if (!boostedBlob) return;
    const summary = [
      `Audio File: ${fileName}`,
      `Mode: ${normalizeMinus1Db ? 'Normalize to -1.0 dB' : `Manual Gain ${gainFactor.toFixed(1)}x`}`,
      `Original Peak: ${origPeakDb.toFixed(2)} dB`,
      `Boosted Peak: ${outputPeakDb.toFixed(2)} dB`,
      `Clipping: ${isClipping ? 'YES (> 0 dB — enable Normalize to prevent distortion)' : 'None (Safe)'}`,
      `WAV Output Size: ${formatBytes(boostedBlob.size)}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleClear = () => {
    if (origUrl) URL.revokeObjectURL(origUrl);
    if (boostedUrl) URL.revokeObjectURL(boostedUrl);
    setOrigBuffer(null);
    setBoostedBuffer(null);
    setOrigUrl(null);
    setBoostedUrl(null);
    setBoostedBlob(null);
    setFileName('');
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
        aria-label="Upload Audio for Volume Boost"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Upload Audio to Boost Volume (0.5x–3x) or Normalize to -1 dB'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Real Web Audio GainNode + OfflineAudioContext with peak dB metering &amp; clipping detection.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{origBuffer ? 'Change Audio' : 'Upload Audio'}</span>
          </button>
          {origBuffer && (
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

      {origBuffer && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
              <p className="text-xs text-white/75 font-semibold">Original Peak</p>
              <p data-testid="avb-orig-peak" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {origPeakDb.toFixed(1)} dB
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Boosted Peak</p>
              <p
                data-testid="avb-out-peak"
                className={`mt-1 text-xl font-extrabold tabular-nums ${
                  isClipping ? 'text-red-600' : 'text-[#16A34A]'
                }`}
              >
                {outputPeakDb.toFixed(1)} dB
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Output Status</p>
              <p
                data-testid="avb-clip-status"
                className={`mt-1 text-lg font-extrabold ${isClipping ? 'text-red-600' : 'text-[#7C3AED]'}`}
              >
                {isClipping ? 'Clipping (> 0 dB)' : 'Clean Headroom'}
              </p>
            </div>
          </div>

          {isClipping && (
            <div
              role="alert"
              data-testid="avb-clip-warning"
              className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
              <span>
                Clipping Warning: Output peak ({outputPeakDb.toFixed(1)} dB) exceeds 0 dB. Enable &ldquo;Normalize to -1 dB&rdquo; or lower gain to prevent distortion.
              </span>
            </div>
          )}

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-4">
            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <span>Volume Gain (0.5x – 3.0x)</span>
                <span className="font-mono text-[#7C3AED]">
                  {normalizeMinus1Db ? 'Auto (-1 dB Normalize)' : `${gainFactor.toFixed(1)}x`}
                </span>
              </div>
              <input
                type="range"
                aria-label="Volume Gain Slider"
                min={0.5}
                max={3.0}
                step={0.1}
                disabled={normalizeMinus1Db}
                value={gainFactor}
                onChange={(e) => setGainFactor(Number(e.target.value))}
                className="w-full accent-[#7C3AED] disabled:opacity-45"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A1633] cursor-pointer">
                <input
                  type="checkbox"
                  checked={normalizeMinus1Db}
                  onChange={(e) => setNormalizeMinus1Db(e.target.checked)}
                  className="w-4 h-4 accent-[#7C3AED]"
                />
                <span>Normalize peak to -1 dB (prevents clipping)</span>
              </label>

              <button
                type="button"
                onClick={() => void renderBoosted(origBuffer, gainFactor, normalizeMinus1Db)}
                disabled={rendering}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>{rendering ? 'Rendering...' : 'Apply Volume Boost'}</span>
              </button>
            </div>
          </div>

          {/* Before / After Waveforms + Audio Players */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2.5">
              <p className="text-xs font-bold text-[#0A1633]">Before (Original Waveform)</p>
              <canvas ref={beforeCanvasRef} width={360} height={84} className="w-full h-[84px] rounded-lg" />
              {origUrl && <audio controls src={origUrl} className="w-full" />}
            </div>

            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2.5">
              <p className="text-xs font-bold text-[#0A1633]">After (Boosted Waveform)</p>
              <canvas ref={afterCanvasRef} width={360} height={84} className="w-full h-[84px] rounded-lg" />
              {boostedUrl && <audio controls src={boostedUrl} data-testid="avb-boosted-audio" className="w-full" />}
            </div>
          </div>

          {boostedBlob && (
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() =>
                  downloadBlobFile(
                    `${(fileName || 'audio').replace(/\.[^.]+$/, '')}-boosted.wav`,
                    boostedBlob,
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Boosted .wav</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] text-[#E5C158] text-xs font-bold cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied' : 'Copy Report'}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
