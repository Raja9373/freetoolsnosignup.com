import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Facebook, Loader2, RotateCcw } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import {
  BgFitMode,
  renderFacebookCoverToCanvas,
} from '../../engines/imageBatch16Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

export const FacebookCoverMakerTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [bgColor, setBgColor] = useState('#0A1633');
  const [fitMode, setFitMode] = useState<BgFitMode>('cover');
  const [zoom, setZoom] = useState(1);
  const [panXPct, setPanXPct] = useState(0);
  const [panYPct, setPanYPct] = useState(0);
  const [headline, setHeadline] = useState('WELCOME TO OUR STUDIO');
  const [subtext, setSubtext] = useState('CREATIVE TOOLS & DIGITAL SOLUTIONS');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    renderFacebookCoverToCanvas(canvasRef.current, loaded?.img ?? null, {
      bgColor,
      fitMode,
      zoom,
      panXPct,
      panYPct,
      headline,
      subtext,
      textColor,
    });
  }, [loaded, bgColor, fitMode, zoom, panXPct, panYPct, headline, subtext, textColor]);

  const handleDownload = async () => {
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderFacebookCoverToCanvas(exportCanvas, loaded?.img ?? null, {
        bgColor,
        fitMode,
        zoom,
        panXPct,
        panYPct,
        headline,
        subtext,
        textColor,
      });
      const base = loaded?.name.replace(/\.[^.]+$/, '') || 'facebook-cover';
      await downloadCanvasAsFile(exportCanvas, `${base}-820x312.jpg`, 'image/jpeg', 0.94);
      setStatusMsg(`Downloaded ${base}-820x312.jpg (820 × 312px)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export Facebook cover.');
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
        extraMeta="Output: 820 × 312px Official Facebook Cover JPG"
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_350px] gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 sm:p-4 flex items-center justify-center min-h-[260px]">
          <canvas
            ref={canvasRef}
            data-testid="fb-cover-preview-canvas"
            className="max-w-full max-h-[380px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
          />
        </div>

        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
              <Facebook className="w-4 h-4 text-[#7C3AED]" />
              <span>820×312 Cover Banner</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setBgColor('#0A1633');
                setFitMode('cover');
                setZoom(1);
                setPanXPct(0);
                setPanYPct(0);
                setHeadline('WELCOME TO OUR STUDIO');
                setSubtext('CREATIVE TOOLS & DIGITAL SOLUTIONS');
                setTextColor('#FFFFFF');
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold text-[#0A1633]">Banner Headline</span>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Cover headline..."
              className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/15 bg-white text-xs font-semibold text-[#0A1633]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold text-[#0A1633]">Subtext Tagline</span>
            <input
              type="text"
              value={subtext}
              onChange={(e) => setSubtext(e.target.value)}
              placeholder="Tagline or website..."
              className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/15 bg-white text-xs font-semibold text-[#0A1633]"
            />
          </label>

          <div className="grid grid-cols-3 gap-1.5">
            {(['cover', 'blur', 'solid'] as BgFitMode[]).map((m) => (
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
                {m}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="bg-white rounded-lg border border-[#0A1633]/12 p-2 flex items-center justify-between text-xs font-bold text-[#0A1633]">
              <span>Backdrop</span>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="w-7 h-6 rounded border border-[#0A1633]/20 cursor-pointer"
              />
            </label>
            <label className="bg-white rounded-lg border border-[#0A1633]/12 p-2 flex items-center justify-between text-xs font-bold text-[#0A1633]">
              <span>Text Color</span>
              <input
                type="color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="w-7 h-6 rounded border border-[#0A1633]/20 cursor-pointer"
              />
            </label>
          </div>

          {loaded && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <label htmlFor="fb-zoom-slider">Crop Zoom &amp; Vertical Pan</label>
                <span className="font-mono tabular-nums text-[#7C3AED]">{Math.round(zoom * 100)}%</span>
              </div>
              <input
                id="fb-zoom-slider"
                type="range"
                min={100}
                max={240}
                value={Math.round(zoom * 100)}
                onChange={(e) => setZoom(Number(e.target.value) / 100)}
                className="w-full accent-[#7C3AED]"
              />
              <input
                type="range"
                min={-100}
                max={100}
                aria-label="Vertical pan"
                value={panYPct}
                onChange={(e) => setPanYPct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>
          )}

          <button
            type="button"
            data-testid="fb-cover-download-btn"
            onClick={handleDownload}
            disabled={isExporting}
            className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
            <span>Download 820×312 JPG</span>
          </button>

          {statusMsg && (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
