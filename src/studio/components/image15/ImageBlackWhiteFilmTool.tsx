import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Camera, CheckCircle2, Download, Loader2, RotateCcw } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { ExportImageFormat } from '../../engines/imageBatch12Engine';
import {
  BwFilmPreset,
  renderBlackWhiteFilmToCanvas,
} from '../../engines/imageBatch15Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const FILM_STOCKS: { id: BwFilmPreset; label: string }[] = [
  { id: 'tri-x', label: 'Kodak Tri-X 400' },
  { id: 'ilford-hp5', label: 'Ilford HP5 Plus' },
  { id: 'silver-soft', label: 'Soft Silver Gelatin' },
];

export const ImageBlackWhiteFilmTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [preset, setPreset] = useState<BwFilmPreset>('tri-x');
  const [contrastPct, setContrastPct] = useState(32);
  const [grainAmount, setGrainAmount] = useState(18);
  const [vignettePct, setVignettePct] = useState(28);
  const [format, setFormat] = useState<ExportImageFormat>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderBlackWhiteFilmToCanvas(canvasRef.current, loaded.img, {
      preset,
      contrastPct,
      grainAmount,
      vignettePct,
      seed: 42,
      maxPreviewDim: 920,
    });
  }, [loaded, preset, contrastPct, grainAmount, vignettePct]);

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderBlackWhiteFilmToCanvas(exportCanvas, loaded.img, {
        preset,
        contrastPct,
        grainAmount,
        vignettePct,
        seed: 42,
      });
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-bw-film.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-bw-film.${ext} (${loaded.width} × ${loaded.height}px)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export B&W film image.');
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
        extraMeta={loaded ? `Contrast +${contrastPct}% · Grain ${grainAmount}` : undefined}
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
              data-testid="bw-film-preview-canvas"
              className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Camera className="w-4 h-4 text-[#7C3AED]" />
                <span>Monochrome Film Lab</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPreset('tri-x');
                  setContrastPct(32);
                  setGrainAmount(18);
                  setVignettePct(28);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Film Stock Profile</span>
              <div className="grid grid-cols-1 gap-1.5">
                {FILM_STOCKS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    data-bw-preset={s.id}
                    onClick={() => setPreset(s.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-bold border text-left cursor-pointer ${
                      preset === s.id
                        ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                        : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="bw-contrast-slider">Contrast Curve</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{contrastPct}%</span>
              </div>
              <input
                id="bw-contrast-slider"
                type="range"
                min={0}
                max={100}
                value={contrastPct}
                onChange={(e) => setContrastPct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="bw-grain-slider">Film Grain</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{grainAmount}</span>
              </div>
              <input
                id="bw-grain-slider"
                type="range"
                min={0}
                max={60}
                value={grainAmount}
                onChange={(e) => setGrainAmount(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="bw-vignette-slider">Edge Vignette</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{vignettePct}%</span>
              </div>
              <input
                id="bw-vignette-slider"
                type="range"
                min={0}
                max={80}
                value={vignettePct}
                onChange={(e) => setVignettePct(Number(e.target.value))}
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
              data-testid="bw-film-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download B&amp;W Film Photo</span>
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
