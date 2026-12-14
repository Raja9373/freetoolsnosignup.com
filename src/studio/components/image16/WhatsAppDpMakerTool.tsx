import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Loader2, RotateCcw, UserCheck } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import {
  BgFitMode,
  renderWhatsAppDpToCanvas,
} from '../../engines/imageBatch16Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

export const WhatsAppDpMakerTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [fitMode, setFitMode] = useState<BgFitMode>('blur');
  const [bgColor, setBgColor] = useState('#0A1633');
  const [zoom, setZoom] = useState(1);
  const [panXPct, setPanXPct] = useState(0);
  const [panYPct, setPanYPct] = useState(0);
  const [circleFrame, setCircleFrame] = useState(false);
  const [borderColor, setBorderColor] = useState('#E5C158');
  const [borderWidth, setBorderWidth] = useState(8);
  const [format, setFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderWhatsAppDpToCanvas(canvasRef.current, loaded.img, {
      fitMode,
      bgColor,
      zoom,
      panXPct,
      panYPct,
      circleFrame,
      borderColor,
      borderWidth,
      showGuideOverlay: !circleFrame,
    });
  }, [loaded, fitMode, bgColor, zoom, panXPct, panYPct, circleFrame, borderColor, borderWidth]);

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      const usePng = circleFrame || format === 'image/png';
      const outFmt = usePng ? 'image/png' : 'image/jpeg';
      renderWhatsAppDpToCanvas(exportCanvas, loaded.img, {
        fitMode,
        bgColor,
        zoom,
        panXPct,
        panYPct,
        circleFrame,
        borderColor,
        borderWidth,
        showGuideOverlay: false,
      });
      const ext = outFmt === 'image/png' ? 'png' : 'jpg';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'dp';
      await downloadCanvasAsFile(exportCanvas, `${base}-whatsapp-500x500.${ext}`, outFmt, 0.94);
      setStatusMsg(`Downloaded ${base}-whatsapp-500x500.${ext} (500 × 500px)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export WhatsApp DP.');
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
        extraMeta="Output: 500 × 500px 1:1 WhatsApp Profile DP"
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px] p-4 flex items-center justify-center min-h-[340px]">
            <canvas
              ref={canvasRef}
              data-testid="whatsapp-dp-preview-canvas"
              className="max-w-full max-h-[440px] rounded-xl shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <UserCheck className="w-4 h-4 text-[#7C3AED]" />
                <span>500×500 DP Crop Studio</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFitMode('blur');
                  setBgColor('#0A1633');
                  setZoom(1);
                  setPanXPct(0);
                  setPanYPct(0);
                  setCircleFrame(false);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setCircleFrame(false)}
                className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                  !circleFrame
                    ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                Square + Guide Ring
              </button>
              <button
                type="button"
                data-wa-circle="true"
                onClick={() => {
                  setCircleFrame(true);
                  setFormat('image/png');
                }}
                className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                  circleFrame
                    ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                Transparent Circle
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(['blur', 'solid', 'cover'] as BgFitMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setFitMode(m)}
                  className={`py-1.5 rounded-lg text-xs font-bold border capitalize cursor-pointer ${
                    fitMode === m
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  {m === 'blur' ? 'No-Crop Blur' : m === 'solid' ? 'Solid BG' : 'Zoom Fill'}
                </button>
              ))}
            </div>

            {fitMode === 'solid' && (
              <label className="bg-white rounded-lg border border-[#0A1633]/12 p-2.5 flex items-center justify-between text-xs font-bold text-[#0A1633]">
                <span>Background Color</span>
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-8 h-6 rounded border border-[#0A1633]/20 cursor-pointer"
                />
              </label>
            )}

            {circleFrame && (
              <div className="grid grid-cols-2 gap-2">
                <label className="bg-white rounded-lg border border-[#0A1633]/12 p-2 flex items-center justify-between text-xs font-bold text-[#0A1633]">
                  <span>Ring Color</span>
                  <input
                    type="color"
                    value={borderColor}
                    onChange={(e) => setBorderColor(e.target.value)}
                    className="w-7 h-6 rounded border border-[#0A1633]/20 cursor-pointer"
                  />
                </label>
                <div className="bg-white rounded-lg border border-[#0A1633]/12 p-2 text-xs font-bold text-[#0A1633]">
                  <span>Ring {borderWidth}px</span>
                  <input
                    type="range"
                    min={0}
                    max={24}
                    value={borderWidth}
                    onChange={(e) => setBorderWidth(Number(e.target.value))}
                    className="w-full accent-[#7C3AED]"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="wa-zoom-slider">Zoom &amp; Center</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{Math.round(zoom * 100)}%</span>
              </div>
              <input
                id="wa-zoom-slider"
                type="range"
                min={100}
                max={240}
                value={Math.round(zoom * 100)}
                onChange={(e) => setZoom(Number(e.target.value) / 100)}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            {!circleFrame && (
              <div className="grid grid-cols-2 gap-1.5">
                {(['image/jpeg', 'image/png'] as const).map((fmt) => (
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
                    {fmt === 'image/jpeg' ? 'JPG' : 'PNG'}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              data-testid="whatsapp-dp-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download 500×500 {circleFrame || format === 'image/png' ? 'PNG' : 'JPG'}</span>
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
