import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Film, Loader2, RotateCcw } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { ExportImageFormat } from '../../engines/imageBatch12Engine';
import {
  renderVintageRetroToCanvas,
  VintagePreset,
} from '../../engines/imageBatch15Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const VINTAGE_PRESETS: { id: VintagePreset; label: string }[] = [
  { id: 'kodachrome', label: '70s Kodachrome' },
  { id: 'polaroid', label: '80s Polaroid Matte' },
  { id: 'disposable', label: '90s Disposable' },
  { id: 'amber-matte', label: 'Warm Amber Fade' },
];

export const ImageVintageRetroTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [preset, setPreset] = useState<VintagePreset>('kodachrome');
  const [strengthPct, setStrengthPct] = useState(80);
  const [fadePct, setFadePct] = useState(28);
  const [lightLeakPct, setLightLeakPct] = useState(35);
  const [format, setFormat] = useState<ExportImageFormat>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderVintageRetroToCanvas(canvasRef.current, loaded.img, {
      preset,
      strengthPct,
      fadePct,
      lightLeakPct,
      maxPreviewDim: 920,
    });
  }, [loaded, preset, strengthPct, fadePct, lightLeakPct]);

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderVintageRetroToCanvas(exportCanvas, loaded.img, {
        preset,
        strengthPct,
        fadePct,
        lightLeakPct,
      });
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-vintage-retro.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-vintage-retro.${ext} (${loaded.width} × ${loaded.height}px)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export vintage image.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <ImageDropzoneBar
        loaded={loaded}
        onImageLoaded={(info) => {
          setLoaded(info);
          setStatusMsg(null);
        }}
        onError={setError}
        extraMeta={loaded ? `Strength ${strengthPct}% · Fade ${fadePct}%` : undefined}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 sm:p-4 flex items-center justify-center min-h-[340px]">
            <canvas
              ref={canvasRef}
              data-testid="vintage-retro-preview-canvas"
              className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Film className="w-4 h-4 text-[#7C3AED]" />
                <span>Retro Color &amp; Light Leak</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPreset('kodachrome');
                  setStrengthPct(80);
                  setFadePct(28);
                  setLightLeakPct(35);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Vintage Preset</span>
              <div className="grid grid-cols-2 gap-1.5">
                {VINTAGE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    data-vintage-preset={p.id}
                    onClick={() => setPreset(p.id)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                      preset === p.id
                        ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                        : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="vintage-strength-slider">Effect Strength</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{strengthPct}%</span>
              </div>
              <input
                id="vintage-strength-slider"
                type="range"
                min={0}
                max={100}
                value={strengthPct}
                onChange={(e) => setStrengthPct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="vintage-fade-slider">Matte Shadow Fade</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{fadePct}%</span>
              </div>
              <input
                id="vintage-fade-slider"
                type="range"
                min={0}
                max={50}
                value={fadePct}
                onChange={(e) => setFadePct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="vintage-leak-slider">Warm Light Leak</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{lightLeakPct}%</span>
              </div>
              <input
                id="vintage-leak-slider"
                type="range"
                min={0}
                max={100}
                value={lightLeakPct}
                onChange={(e) => setLightLeakPct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(['image/png', 'image/jpeg', 'image/webp'] as ExportImageFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormat(fmt)}
                  className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                    format === fmt
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  {fmt === 'image/png' ? 'PNG' : fmt === 'image/jpeg' ? 'JPG' : 'WebP'}
                </button>
              ))}
            </div>

            <button
              type="button"
              data-testid="vintage-retro-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download Vintage Photo</span>
            </button>

            {statusMsg && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
