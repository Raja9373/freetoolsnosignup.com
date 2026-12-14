import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, Copy, Download, Loader2, Pipette, Trash2 } from 'lucide-react';
import {
  downloadCanvasAsFile,
  getScaledDims,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import {
  buildSampledColor,
  renderColorPickerCardToCanvas,
  SampledColor,
} from '../../engines/imageBatch13Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

export const ImageColorPickerTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [picked, setPicked] = useState<SampledColor | null>(null);
  const [hoverColor, setHoverColor] = useState<SampledColor | null>(null);
  const [swatches, setSwatches] = useState<SampledColor[]>([]);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mainCanvasRef = useRef<HTMLCanvasElement>(null);
  const loupeCanvasRef = useRef<HTMLCanvasElement>(null);

  const drawZoomLoupe = (srcCanvas: HTMLCanvasElement, cx: number, cy: number) => {
    const loupe = loupeCanvasRef.current;
    if (!loupe) return;
    const lCtx = loupe.getContext('2d');
    const sCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
    if (!lCtx || !sCtx) return;

    const GRID = 11;
    const HALF = 5;
    const CELL = 12;
    loupe.width = GRID * CELL;
    loupe.height = GRID * CELL;
    lCtx.clearRect(0, 0, loupe.width, loupe.height);

    for (let dy = -HALF; dy <= HALF; dy++) {
      for (let dx = -HALF; dx <= HALF; dx++) {
        const px = cx + dx;
        const py = cy + dy;
        if (px >= 0 && px < srcCanvas.width && py >= 0 && py < srcCanvas.height) {
          const data = sCtx.getImageData(px, py, 1, 1).data;
          lCtx.fillStyle = `rgba(${data[0]},${data[1]},${data[2]},${data[3] / 255})`;
        } else {
          lCtx.fillStyle = '#E2E8F0';
        }
        lCtx.fillRect((dx + HALF) * CELL, (dy + HALF) * CELL, CELL, CELL);
      }
    }

    // Subtle pixel grid + crisp gold/navy crosshair on center pixel
    lCtx.strokeStyle = 'rgba(10, 22, 51, 0.14)';
    lCtx.lineWidth = 1;
    for (let i = 0; i <= GRID; i++) {
      lCtx.beginPath();
      lCtx.moveTo(i * CELL + 0.5, 0);
      lCtx.lineTo(i * CELL + 0.5, loupe.height);
      lCtx.moveTo(0, i * CELL + 0.5);
      lCtx.lineTo(loupe.width, i * CELL + 0.5);
      lCtx.stroke();
    }

    lCtx.strokeStyle = '#E5C158';
    lCtx.lineWidth = 2;
    lCtx.strokeRect(HALF * CELL + 1, HALF * CELL + 1, CELL - 2, CELL - 2);
  };

  useEffect(() => {
    if (!loaded || !mainCanvasRef.current) return;
    const canvas = mainCanvasRef.current;
    const { w, h } = getScaledDims(loaded.width, loaded.height, 920);
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(loaded.img, 0, 0, w, h);

    // Sample initial center pixel
    const cx = Math.floor(w / 2);
    const cy = Math.floor(h / 2);
    const px = ctx.getImageData(cx, cy, 1, 1).data;
    const initial = buildSampledColor(
      Math.round((cx / w) * loaded.width),
      Math.round((cy / h) * loaded.height),
      px[0],
      px[1],
      px[2],
      px[3],
    );
    setPicked(initial);
    setSwatches([initial]);
    drawZoomLoupe(canvas, cx, cy);
  }, [loaded]);

  const sampleAtClientPoint = (clientX: number, clientY: number, commitSwatch: boolean) => {
    const canvas = mainCanvasRef.current;
    if (!canvas || !loaded) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const px = Math.min(canvas.width - 1, Math.floor(nx * canvas.width));
    const py = Math.min(canvas.height - 1, Math.floor(ny * canvas.height));

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const d = ctx.getImageData(px, py, 1, 1).data;
    const natX = Math.min(loaded.width - 1, Math.round(nx * loaded.width));
    const natY = Math.min(loaded.height - 1, Math.round(ny * loaded.height));
    const color = buildSampledColor(natX, natY, d[0], d[1], d[2], d[3]);

    drawZoomLoupe(canvas, px, py);
    if (commitSwatch) {
      setPicked(color);
      setSwatches((prev) => {
        const deduped = prev.filter((item) => item.hex !== color.hex);
        return [color, ...deduped].slice(0, 6);
      });
    } else {
      setHoverColor(color);
    }
  };

  const handleCopy = async (label: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedField(label);
    } catch {
      setError('Clipboard access blocked. Please select and copy the color code manually.');
    }
  };

  const handleDownloadCard = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    try {
      const exportCanvas = document.createElement('canvas');
      const list = swatches.length > 0 ? swatches : picked ? [picked] : [];
      renderColorPickerCardToCanvas(exportCanvas, loaded.img, list);
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'palette';
      await downloadCanvasAsFile(exportCanvas, `${base}-color-swatches.png`, 'image/png', 0.95);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export color swatch card.');
    } finally {
      setIsExporting(false);
    }
  };

  const activeColor = hoverColor || picked;

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <ImageDropzoneBar
        loaded={loaded}
        onImageLoaded={(info) => {
          setLoaded(info);
          setHoverColor(null);
          setCopiedField(null);
        }}
        onError={setError}
        extraMeta={picked ? `Picked ${picked.hex}` : undefined}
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
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#0A1633]/70">
              <span className="font-semibold flex items-center gap-1.5">
                <Pipette className="w-3.5 h-3.5 text-[#7C3AED]" />
                Move over image to inspect pixels, click anywhere to lock color
              </span>
              {activeColor && (
                <span className="font-mono tabular-nums">
                  Pixel ({activeColor.x}, {activeColor.y})
                </span>
              )}
            </div>
            <div className="flex items-center justify-center min-h-[300px]">
              <canvas
                ref={mainCanvasRef}
                data-testid="color-picker-canvas"
                onMouseMove={(e) => sampleAtClientPoint(e.clientX, e.clientY, false)}
                onMouseLeave={() => setHoverColor(null)}
                onClick={(e) => sampleAtClientPoint(e.clientX, e.clientY, true)}
                className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/15 cursor-crosshair object-contain"
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Pipette className="w-4 h-4 text-[#7C3AED]" />
                <span>Zoom Loupe & Codes</span>
              </div>
              {activeColor && (
                <span className="text-[11px] font-mono tabular-nums text-[#0A1633]/65">
                  {activeColor.x}, {activeColor.y}px
                </span>
              )}
            </div>

            {/* 12x Zoom Loupe + Active Swatch */}
            <div className="flex items-center gap-4 bg-white rounded-xl border border-[#0A1633]/12 p-3">
              <canvas
                ref={loupeCanvasRef}
                data-testid="color-loupe-canvas"
                className="w-[100px] h-[100px] rounded-lg border border-[#0A1633]/20 shrink-0"
              />
              {activeColor && (
                <div className="flex-1 space-y-2 min-w-0">
                  <div
                    style={{ backgroundColor: activeColor.hex }}
                    className="w-full h-11 rounded-lg border border-[#0A1633]/20 shadow-inner"
                  />
                  <div className="font-mono text-sm font-extrabold text-[#0A1633] tabular-nums">
                    {activeColor.hex}
                  </div>
                  <div className="text-[11px] text-[#0A1633]/65">
                    {hoverColor ? 'Live hover preview' : 'Locked pixel sample'}
                  </div>
                </div>
              )}
            </div>

            {/* HEX / RGB / HSL Copy Rows */}
            {picked && (
              <div className="space-y-2">
                {[
                  { id: 'hex', label: 'HEX', val: picked.hex },
                  { id: 'rgb', label: 'RGB', val: picked.rgbText },
                  { id: 'hsl', label: 'HSL', val: picked.hslText },
                ].map((row) => (
                  <div
                    key={row.id}
                    className="flex items-center justify-between gap-2 bg-white rounded-lg border border-[#0A1633]/12 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A1633]/55 block">
                        {row.label}
                      </span>
                      <span
                        data-testid={`picked-${row.id}-value`}
                        className="font-mono text-xs sm:text-sm font-bold text-[#0A1633] truncate block"
                      >
                        {row.val}
                      </span>
                    </div>
                    <button
                      type="button"
                      data-testid={`copy-${row.id}-btn`}
                      onClick={() => handleCopy(row.id, row.val)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0A1633] hover:bg-[#142554] text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      {copiedField === row.id ? (
                        <Check className="w-3.5 h-3.5 text-[#E5C158]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#E5C158]" />
                      )}
                      <span>{copiedField === row.id ? 'Copied' : `Copy ${row.label}`}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Saved Swatches Strip */}
            {swatches.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0A1633]">Clicked Swatches</span>
                  <button
                    type="button"
                    onClick={() => setSwatches(picked ? [picked] : [])}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0A1633]/65 hover:text-[#0A1633] cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {swatches.map((sw) => (
                    <button
                      key={sw.hex}
                      type="button"
                      onClick={() => setPicked(sw)}
                      className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-white border border-[#0A1633]/12 hover:border-[#7C3AED] cursor-pointer text-left"
                    >
                      <span
                        style={{ backgroundColor: sw.hex }}
                        className="w-4 h-4 rounded border border-[#0A1633]/20 shrink-0"
                      />
                      <span className="font-mono text-[11px] font-bold text-[#0A1633] truncate">
                        {sw.hex}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              data-testid="color-picker-download-btn"
              onClick={handleDownloadCard}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" />
              ) : (
                <Download className="w-4 h-4 text-[#E5C158]" />
              )}
              <span>Download Swatch Sheet PNG</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
