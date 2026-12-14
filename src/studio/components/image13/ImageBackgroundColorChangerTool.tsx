import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eraser,
  Loader2,
  Pipette,
  RotateCcw,
} from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { renderBgColorReplaceToCanvas } from '../../engines/imageBatch13Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const BG_OPTIONS: { value: string | 'transparent'; label: string }[] = [
  { value: '#0A1633', label: 'Royal Navy' },
  { value: '#FFFFFF', label: 'Pure White' },
  { value: '#E5C158', label: 'Gold' },
  { value: '#7C3AED', label: 'Royal Purple' },
  { value: '#10B981', label: 'Emerald' },
  { value: 'transparent', label: 'Transparent' },
];

export const ImageBackgroundColorChangerTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [samplePoint, setSamplePoint] = useState({ x: 0.02, y: 0.02 });
  const [sampledHex, setSampledHex] = useState('#FFFFFF');
  const [replacementColor, setReplacementColor] = useState<string | 'transparent'>('#0A1633');
  const [tolerance, setTolerance] = useState(35);
  const [feather, setFeather] = useState(8);
  const [floodFillEdges, setFloodFillEdges] = useState(true);
  const [replacedCount, setReplacedCount] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    const stats = renderBgColorReplaceToCanvas(canvasRef.current, loaded.img, {
      sampleXNorm: samplePoint.x,
      sampleYNorm: samplePoint.y,
      replacementColor,
      tolerance,
      feather,
      floodFillEdges,
      maxPreviewDim: 920,
    });
    setSampledHex(stats.sampledHex);
    setReplacedCount(stats.replacedCount);
  }, [loaded, samplePoint, replacementColor, tolerance, feather, floodFillEdges]);

  const handleSampleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    setSamplePoint({
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    });
  };

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderBgColorReplaceToCanvas(exportCanvas, loaded.img, {
        sampleXNorm: samplePoint.x,
        sampleYNorm: samplePoint.y,
        replacementColor,
        tolerance,
        feather,
        floodFillEdges,
      });
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-bg-changed.png`, 'image/png', 0.95);
      setStatusMsg(
        `Downloaded ${base}-bg-changed.png (${replacementColor === 'transparent' ? 'Transparent PNG' : replacementColor})`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export background-replaced PNG.');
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
          setSamplePoint({ x: 0.02, y: 0.02 });
          setStatusMsg(null);
        }}
        onError={setError}
        extraMeta={loaded ? `Target ${sampledHex} → ${replacementColor}` : undefined}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#0A1633]/75">
              <span className="font-semibold flex items-center gap-1.5">
                <Pipette className="w-3.5 h-3.5 text-[#7C3AED]" />
                Click any background area on the canvas to sample color to replace
              </span>
              <span className="font-mono tabular-nums">
                {replacedCount.toLocaleString()} preview px replaced
              </span>
            </div>
            <div className="flex items-center justify-center min-h-[320px]">
              <div className="rounded-lg border border-[#0A1633]/15 shadow-sm overflow-hidden bg-[image:linear-gradient(45deg,#E2E8F0_25%,transparent_25%),linear-gradient(-45deg,#E2E8F0_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#E2E8F0_75%),linear-gradient(-45deg,transparent_75%,#E2E8F0_75%)] bg-[length:20px_20px] bg-[position:0_0,0_10px,10px_-10px,-10px_0] bg-white">
                <canvas
                  ref={canvasRef}
                  data-testid="bg-changer-preview-canvas"
                  onClick={handleSampleClick}
                  className="max-w-full max-h-[500px] block cursor-crosshair object-contain"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Eraser className="w-4 h-4 text-[#7C3AED]" />
                <span>Background Replacement</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSamplePoint({ x: 0.02, y: 0.02 });
                  setTolerance(35);
                  setFeather(8);
                  setFloodFillEdges(true);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="flex items-center justify-between bg-white rounded-lg border border-[#0A1633]/12 px-3 py-2 text-xs">
              <span className="font-semibold text-[#0A1633]">Sampled Source BG:</span>
              <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[#0A1633]">
                <span
                  style={{ backgroundColor: sampledHex }}
                  className="w-4 h-4 rounded border border-[#0A1633]/25"
                />
                {sampledHex}
              </span>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">New Background Color</span>
              <div className="grid grid-cols-2 gap-1.5">
                {BG_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    data-bg-choice={opt.value}
                    onClick={() => setReplacementColor(opt.value)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-bold border flex items-center gap-2 cursor-pointer ${
                      replacementColor === opt.value
                        ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                        : 'bg-white text-[#0A1633] border-[#0A1633]/15 hover:border-[#7C3AED]/40'
                    }`}
                  >
                    <span
                      style={{
                        backgroundColor: opt.value === 'transparent' ? '#FFFFFF' : opt.value,
                      }}
                      className="w-3.5 h-3.5 rounded-full border border-[#0A1633]/25 shrink-0"
                    />
                    <span className="truncate">{opt.label}</span>
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between pt-1 text-xs font-semibold text-[#0A1633]">
                <span>Or pick custom color:</span>
                <input
                  type="color"
                  aria-label="Custom background replacement color"
                  value={replacementColor === 'transparent' ? '#0A1633' : replacementColor}
                  onChange={(e) => setReplacementColor(e.target.value)}
                  className="w-10 h-7 rounded border border-[#0A1633]/20 cursor-pointer bg-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="bg-tolerance-slider">Color Tolerance</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{tolerance}</span>
              </div>
              <input
                id="bg-tolerance-slider"
                type="range"
                min={5}
                max={115}
                value={tolerance}
                onChange={(e) => setTolerance(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="bg-feather-slider">Edge Feather Blend</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{feather}px</span>
              </div>
              <input
                id="bg-feather-slider"
                type="range"
                min={0}
                max={30}
                value={feather}
                onChange={(e) => setFeather(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-[#0A1633] bg-white rounded-lg border border-[#0A1633]/12 px-3 py-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={floodFillEdges}
                onChange={(e) => setFloodFillEdges(e.target.checked)}
                className="accent-[#7C3AED]"
              />
              <span>Connected Edge Flood-Fill (Protects Subject)</span>
            </label>

            <button
              type="button"
              data-testid="bg-changer-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" />
              ) : (
                <Download className="w-4 h-4 text-[#E5C158]" />
              )}
              <span>Download Background Replaced PNG</span>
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
