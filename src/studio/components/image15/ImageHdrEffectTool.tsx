import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  GitCompareArrows,
  Loader2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { ExportImageFormat } from '../../engines/imageBatch12Engine';
import { renderHdrEffectToCanvas } from '../../engines/imageBatch15Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

export const ImageHdrEffectTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [strengthPct, setStrengthPct] = useState(75);
  const [radius, setRadius] = useState(10);
  const [vibrancePct, setVibrancePct] = useState(25);
  const [compareSplit, setCompareSplit] = useState(false);
  const [splitPct, setSplitPct] = useState(50);
  const [format, setFormat] = useState<ExportImageFormat>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderHdrEffectToCanvas(canvasRef.current, loaded.img, {
      strengthPct,
      radius,
      vibrancePct,
      compareSplitPct: compareSplit ? splitPct : null,
      maxPreviewDim: 860,
    });
  }, [loaded, strengthPct, radius, vibrancePct, compareSplit, splitPct]);

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderHdrEffectToCanvas(exportCanvas, loaded.img, {
        strengthPct,
        radius,
        vibrancePct,
        compareSplitPct: null,
      });
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-hdr-effect.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-hdr-effect.${ext} (HDR Strength ${strengthPct}%)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export HDR image.');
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
        extraMeta={loaded ? `HDR ${strengthPct}% · Radius ${radius}px` : undefined}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                data-testid="hdr-compare-toggle"
                onClick={() => setCompareSplit((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  compareSplit
                    ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                <GitCompareArrows className="w-3.5 h-3.5" />
                <span>{compareSplit ? 'Before / After Split: ON' : 'Compare Before / After'}</span>
              </button>
              {compareSplit && (
                <div className="flex items-center gap-2 text-xs font-bold text-[#0A1633]">
                  <span>Before {splitPct}%</span>
                  <input
                    type="range"
                    min={10}
                    max={90}
                    value={splitPct}
                    onChange={(e) => setSplitPct(Number(e.target.value))}
                    className="w-28 accent-[#7C3AED]"
                  />
                </div>
              )}
            </div>
            <div className="flex items-center justify-center min-h-[320px]">
              <canvas
                ref={canvasRef}
                data-testid="hdr-effect-preview-canvas"
                className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Sparkles className="w-4 h-4 text-[#7C3AED]" />
                <span>HDR Local Contrast</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStrengthPct(75);
                  setRadius(10);
                  setVibrancePct(25);
                  setCompareSplit(false);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="hdr-strength-slider">Local Contrast Strength</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{strengthPct}%</span>
              </div>
              <input
                id="hdr-strength-slider"
                type="range"
                min={10}
                max={150}
                value={strengthPct}
                onChange={(e) => setStrengthPct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="hdr-radius-slider">Detail Radius</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{radius}px</span>
              </div>
              <input
                id="hdr-radius-slider"
                type="range"
                min={2}
                max={24}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="hdr-vibrance-slider">Color Vibrance</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">+{vibrancePct}%</span>
              </div>
              <input
                id="hdr-vibrance-slider"
                type="range"
                min={0}
                max={60}
                value={vibrancePct}
                onChange={(e) => setVibrancePct(Number(e.target.value))}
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
              data-testid="hdr-effect-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download HDR Image</span>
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
