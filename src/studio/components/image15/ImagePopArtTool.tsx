import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, LayoutTemplate, Loader2, RotateCcw } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { ExportImageFormat } from '../../engines/imageBatch12Engine';
import {
  PopArtPanelColors,
  renderPopArtToCanvas,
} from '../../engines/imageBatch15Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

type PanelQuad = [PopArtPanelColors, PopArtPanelColors, PopArtPanelColors, PopArtPanelColors];

const POP_PRESETS: { id: string; label: string; panels: PanelQuad }[] = [
  {
    id: 'warhol',
    label: 'Warhol Classic',
    panels: [
      { bg: '#FACC15', mid: '#EF4444', ink: '#0F172A' },
      { bg: '#22D3EE', mid: '#EC4899', ink: '#1E1B4B' },
      { bg: '#A3E635', mid: '#7C3AED', ink: '#111827' },
      { bg: '#FB923C', mid: '#2563EB', ink: '#0A1633' },
    ],
  },
  {
    id: 'navy-gold-purple',
    label: 'Royal Navy + Gold',
    panels: [
      { bg: '#E5C158', mid: '#7C3AED', ink: '#0A1633' },
      { bg: '#FAF8F3', mid: '#C9A227', ink: '#0A1633' },
      { bg: '#DDD6FE', mid: '#0A1633', ink: '#4C1D95' },
      { bg: '#FEF08A', mid: '#1D4ED8', ink: '#0A1633' },
    ],
  },
  {
    id: 'cyber-neon',
    label: 'Cyber Neon',
    panels: [
      { bg: '#F472B6', mid: '#6366F1', ink: '#090D16' },
      { bg: '#34D399', mid: '#0EA5E9', ink: '#0A1633' },
      { bg: '#FBBF24', mid: '#EC4899', ink: '#1E1B4B' },
      { bg: '#67E8F9', mid: '#A855F7', ink: '#111827' },
    ],
  },
  {
    id: 'retro-comic',
    label: 'Retro Comic',
    panels: [
      { bg: '#FEF3C7', mid: '#DC2626', ink: '#111827' },
      { bg: '#DBEAFE', mid: '#2563EB', ink: '#1E293B' },
      { bg: '#FCE7F3', mid: '#DB2777', ink: '#111827' },
      { bg: '#D1FAE5', mid: '#059669', ink: '#0F172A' },
    ],
  },
];

export const ImagePopArtTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [activePreset, setActivePreset] = useState('warhol');
  const [panels, setPanels] = useState<PanelQuad>(POP_PRESETS[0].panels);
  const [gutterPx, setGutterPx] = useState(6);
  const [format, setFormat] = useState<ExportImageFormat>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderPopArtToCanvas(canvasRef.current, loaded.img, {
      panels,
      gutterPx,
      maxPreviewDim: 920,
    });
  }, [loaded, panels, gutterPx]);

  const updatePanelColor = (idx: number, field: keyof PopArtPanelColors, hex: string) => {
    setActivePreset('custom');
    setPanels((prev) => {
      const next = [...prev] as PanelQuad;
      next[idx] = { ...next[idx], [field]: hex };
      return next;
    });
  };

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderPopArtToCanvas(exportCanvas, loaded.img, {
        panels,
        gutterPx,
      });
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-pop-art-4panel.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-pop-art-4panel.${ext}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export Pop Art image.');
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
        extraMeta={loaded ? `4-Panel Grid · Gutter ${gutterPx}px` : undefined}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 sm:p-4 flex items-center justify-center min-h-[340px]">
            <canvas
              ref={canvasRef}
              data-testid="pop-art-preview-canvas"
              className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <LayoutTemplate className="w-4 h-4 text-[#7C3AED]" />
                <span>4-Panel Pop Art Studio</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActivePreset('warhol');
                  setPanels(POP_PRESETS[0].panels);
                  setGutterPx(6);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Preset Quad Palettes</span>
              <div className="grid grid-cols-2 gap-1.5">
                {POP_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    data-pop-preset={p.id}
                    onClick={() => {
                      setActivePreset(p.id);
                      setPanels(p.panels);
                    }}
                    className={`px-2.5 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                      activePreset === p.id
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
              <span className="text-xs font-bold text-[#0A1633] block">Custom Panel Colors (Highlight / Mid / Ink)</span>
              <div className="grid grid-cols-2 gap-2">
                {panels.map((p, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-lg border border-[#0A1633]/12 p-2 space-y-1.5"
                  >
                    <div className="text-[11px] font-bold text-[#0A1633]/70">Panel {idx + 1}</div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        aria-label={`Panel ${idx + 1} background`}
                        value={p.bg}
                        onChange={(e) => updatePanelColor(idx, 'bg', e.target.value)}
                        className="w-7 h-6 rounded border border-[#0A1633]/20 cursor-pointer"
                      />
                      <input
                        type="color"
                        aria-label={`Panel ${idx + 1} midtone`}
                        value={p.mid}
                        onChange={(e) => updatePanelColor(idx, 'mid', e.target.value)}
                        className="w-7 h-6 rounded border border-[#0A1633]/20 cursor-pointer"
                      />
                      <input
                        type="color"
                        aria-label={`Panel ${idx + 1} ink`}
                        value={p.ink}
                        onChange={(e) => updatePanelColor(idx, 'ink', e.target.value)}
                        className="w-7 h-6 rounded border border-[#0A1633]/20 cursor-pointer"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="pop-gutter-slider">Panel Gutter Gap</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{gutterPx}px</span>
              </div>
              <input
                id="pop-gutter-slider"
                type="range"
                min={0}
                max={16}
                value={gutterPx}
                onChange={(e) => setGutterPx(Number(e.target.value))}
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
              data-testid="pop-art-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download 4-Panel Pop Art</span>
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
