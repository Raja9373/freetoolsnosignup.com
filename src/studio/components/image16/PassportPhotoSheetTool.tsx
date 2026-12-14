import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Camera, CheckCircle2, Download, Loader2, RotateCcw } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import {
  PassportPrintStandard,
  PassportSheetCount,
  renderPassportSheetToCanvas,
} from '../../engines/imageBatch16Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

export const PassportPhotoSheetTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [standard, setStandard] = useState<PassportPrintStandard>('35x45mm');
  const [sheetCount, setSheetCount] = useState<PassportSheetCount>(6);
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [zoom, setZoom] = useState(1);
  const [panXPct, setPanXPct] = useState(0);
  const [panYPct, setPanYPct] = useState(0);
  const [showCutGuides, setShowCutGuides] = useState(true);
  const [dimsLabel, setDimsLabel] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    const res = renderPassportSheetToCanvas(canvasRef.current, loaded.img, {
      standard,
      sheetCount,
      bgColor,
      zoom,
      panXPct,
      panYPct,
      showCutGuides,
    });
    setDimsLabel(`Tile ${res.tileW}×${res.tileH}px · Sheet ${res.sheetW}×${res.sheetH}px`);
  }, [loaded, standard, sheetCount, bgColor, zoom, panXPct, panYPct, showCutGuides]);

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      const res = renderPassportSheetToCanvas(exportCanvas, loaded.img, {
        standard,
        sheetCount,
        bgColor,
        zoom,
        panXPct,
        panYPct,
        showCutGuides,
      });
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'passport';
      await downloadCanvasAsFile(
        exportCanvas,
        `${base}-${standard}-${sheetCount}photos.jpg`,
        'image/jpeg',
        0.96,
      );
      setStatusMsg(
        `Downloaded ${base}-${standard}-${sheetCount}photos.jpg (${res.sheetW} × ${res.sheetH}px @ 300 DPI)`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export passport sheet.');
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
        extraMeta={dimsLabel || '35×45mm (413×531px) & 2×2in @ 300 DPI'}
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
              data-testid="passport-sheet-preview-canvas"
              className="max-w-full max-h-[500px] rounded-lg shadow-sm border border-[#0A1633]/15 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Camera className="w-4 h-4 text-[#7C3AED]" />
                <span>300 DPI Sheet Setup</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStandard('35x45mm');
                  setSheetCount(6);
                  setBgColor('#FFFFFF');
                  setZoom(1);
                  setPanXPct(0);
                  setPanYPct(0);
                  setShowCutGuides(true);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Photo Standard (300 DPI)</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  data-passport-std="35x45mm"
                  onClick={() => setStandard('35x45mm')}
                  className={`py-2 px-2 rounded-lg text-xs font-bold border cursor-pointer ${
                    standard === '35x45mm'
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  35×45mm (413×531)
                </button>
                <button
                  type="button"
                  data-passport-std="2x2in"
                  onClick={() => setStandard('2x2in')}
                  className={`py-2 px-2 rounded-lg text-xs font-bold border cursor-pointer ${
                    standard === '2x2in'
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  2×2 in (600×600)
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Sheet Layout</span>
              <div className="grid grid-cols-4 gap-1.5">
                {([1, 4, 6, 8] as PassportSheetCount[]).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    data-passport-count={cnt}
                    onClick={() => setSheetCount(cnt)}
                    className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                      sheetCount === cnt
                        ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                        : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                    }`}
                  >
                    {cnt === 1 ? 'Single' : `${cnt} Photos`}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="pass-zoom-slider">Head Framing Zoom</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{Math.round(zoom * 100)}%</span>
              </div>
              <input
                id="pass-zoom-slider"
                type="range"
                min={100}
                max={220}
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

            <label className="flex items-center gap-2 text-xs font-semibold text-[#0A1633] bg-white rounded-lg border border-[#0A1633]/12 px-3 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showCutGuides}
                onChange={(e) => setShowCutGuides(e.target.checked)}
                className="accent-[#7C3AED]"
              />
              <span>Show Scissor Trim Borders</span>
            </label>

            <button
              type="button"
              data-testid="passport-sheet-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download {sheetCount === 1 ? 'Single' : `${sheetCount}-Photo`} JPG</span>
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
