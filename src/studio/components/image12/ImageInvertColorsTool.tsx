import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Contrast, Download, Loader2, RotateCcw } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import {
  ExportImageFormat,
  InvertChannelMode,
  renderInvertColorsToCanvas,
} from '../../engines/imageBatch12Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const CHANNEL_MODES: { id: InvertChannelMode; label: string }[] = [
  { id: 'all', label: 'All RGB' },
  { id: 'red', label: 'Red Only' },
  { id: 'green', label: 'Green Only' },
  { id: 'blue', label: 'Blue Only' },
  { id: 'rg', label: 'Red + Green' },
  { id: 'rb', label: 'Red + Blue' },
];

export const ImageInvertColorsTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [strengthPct, setStrengthPct] = useState(100);
  const [channelMode, setChannelMode] = useState<InvertChannelMode>('all');
  const [format, setFormat] = useState<ExportImageFormat>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderInvertColorsToCanvas(canvasRef.current, loaded.img, {
      strengthPct,
      channelMode,
      maxPreviewDim: 920,
    });
  }, [loaded, strengthPct, channelMode]);

  const handleDownload = async () => {
    if (!loaded) return;
    setError(null);
    setStatusMsg(null);
    setIsExporting(true);
    try {
      const exportCanvas = document.createElement('canvas');
      renderInvertColorsToCanvas(exportCanvas, loaded.img, {
        strengthPct,
        channelMode,
      });
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-inverted.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-inverted.${ext} (${loaded.width} × ${loaded.height}px)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export inverted image.');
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
        extraMeta={loaded ? `${strengthPct}% · ${channelMode.toUpperCase()}` : undefined}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 sm:p-4 flex flex-col items-center justify-center min-h-[340px]">
            <canvas
              ref={canvasRef}
              data-testid="invert-colors-preview-canvas"
              className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Contrast className="w-4 h-4 text-[#7C3AED]" />
                <span>RGB Inversion (255 - C)</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStrengthPct(100);
                  setChannelMode('all');
                  setStatusMsg(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Full Negative</span>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="invert-strength-slider">Inversion Strength</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{strengthPct}%</span>
              </div>
              <input
                id="invert-strength-slider"
                type="range"
                min={0}
                max={100}
                value={strengthPct}
                onChange={(e) => setStrengthPct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
              <div className="flex justify-between text-[11px] font-mono tabular-nums text-[#0A1633]/55">
                <span>0% Original</span>
                <span>50%</span>
                <span>100% Negative</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Color Channels</span>
              <div className="grid grid-cols-2 gap-1.5">
                {CHANNEL_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setChannelMode(m.id)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                      channelMode === m.id
                        ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                        : 'bg-white text-[#0A1633] border-[#0A1633]/15 hover:border-[#7C3AED]/40'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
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
              data-testid="invert-colors-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download Inverted Image</span>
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
