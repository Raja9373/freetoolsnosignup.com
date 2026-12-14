import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Crop, Download, Loader2, RotateCcw } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import {
  BgFitMode,
  renderSocialCanvasResizer,
} from '../../engines/imageBatch16Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const BG_SWATCHES = ['#0A1633', '#FFFFFF', '#FAF8F3', '#111827', '#7C3AED', '#E5C158'];

export const InstagramPostResizerTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [fitMode, setFitMode] = useState<BgFitMode>('blur');
  const [bgColor, setBgColor] = useState('#0A1633');
  const [zoom, setZoom] = useState(1);
  const [panXPct, setPanXPct] = useState(0);
  const [panYPct, setPanYPct] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderSocialCanvasResizer(canvasRef.current, loaded.img, {
      targetW: 1080,
      targetH: 1080,
      fitMode,
      bgColor,
      zoom,
      panXPct,
      panYPct,
    });
  }, [loaded, fitMode, bgColor, zoom, panXPct, panYPct]);

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderSocialCanvasResizer(exportCanvas, loaded.img, {
        targetW: 1080,
        targetH: 1080,
        fitMode,
        bgColor,
        zoom,
        panXPct,
        panYPct,
      });
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-instagram-1080x1080.jpg`, 'image/jpeg', 0.94);
      setStatusMsg(`Downloaded ${base}-instagram-1080x1080.jpg (1080 × 1080px)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export Instagram post.');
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
        extraMeta="Output: 1080 × 1080px (1:1 Square JPG)"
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
              data-testid="ig-post-preview-canvas"
              className="max-w-full max-h-[500px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Crop className="w-4 h-4 text-[#7C3AED]" />
                <span>1080×1080 Square Fit</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFitMode('blur');
                  setBgColor('#0A1633');
                  setZoom(1);
                  setPanXPct(0);
                  setPanYPct(0);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Background Fill Mode</span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['blur', 'solid', 'cover'] as BgFitMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    data-igpost-fit={m}
                    onClick={() => setFitMode(m)}
                    className={`py-2 rounded-lg text-xs font-bold border capitalize cursor-pointer ${
                      fitMode === m
                        ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                        : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                    }`}
                  >
                    {m === 'blur' ? 'Blur BG' : m === 'solid' ? 'Solid BG' : 'Crop Fill'}
                  </button>
                ))}
              </div>
            </div>

            {fitMode === 'solid' && (
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#0A1633] block">Solid Backdrop Color</span>
                <div className="flex flex-wrap items-center gap-2">
                  {BG_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setBgColor(hex)}
                      style={{ backgroundColor: hex }}
                      className={`w-7 h-7 rounded-lg border-2 cursor-pointer ${
                        bgColor.toLowerCase() === hex.toLowerCase()
                          ? 'border-[#7C3AED] ring-2 ring-[#7C3AED]/30'
                          : 'border-[#0A1633]/25'
                      }`}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label="Custom solid backdrop color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-8 h-7 rounded border border-[#0A1633]/20 cursor-pointer bg-white"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="igpost-zoom-slider">Zoom Scale</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{Math.round(zoom * 100)}%</span>
              </div>
              <input
                id="igpost-zoom-slider"
                type="range"
                min={100}
                max={240}
                value={Math.round(zoom * 100)}
                onChange={(e) => setZoom(Number(e.target.value) / 100)}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <span className="text-xs font-bold text-[#0A1633]">Pan X ({panXPct}%)</span>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={panXPct}
                  onChange={(e) => setPanXPct(Number(e.target.value))}
                  className="w-full accent-[#7C3AED]"
                />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-[#0A1633]">Pan Y ({panYPct}%)</span>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={panYPct}
                  onChange={(e) => setPanYPct(Number(e.target.value))}
                  className="w-full accent-[#7C3AED]"
                />
              </div>
            </div>

            <button
              type="button"
              data-testid="ig-post-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download 1080×1080 JPG</span>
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
