import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Loader2, RotateCcw, Youtube } from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import {
  BgFitMode,
  renderYouTubeThumbnailToCanvas,
} from '../../engines/imageBatch16Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const BG_PRESETS = ['#0A1633', '#1E1B4B', '#7F1D1D', '#064E3B', '#111827', '#E5C158'];

export const YouTubeThumbnailCanvasTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [heightMode, setHeightMode] = useState<640 | 720>(640);
  const [bgColor, setBgColor] = useState('#0A1633');
  const [fitMode, setFitMode] = useState<BgFitMode>('cover');
  const [headline, setHeadline] = useState('HOW I DID THIS IN 5 MINUTES!');
  const [badgeText, setBadgeText] = useState('FULL GUIDE');
  const [textColor, setTextColor] = useState('#E5C158');
  const [strokeColor, setStrokeColor] = useState('#0A1633');
  const [fontSize, setFontSize] = useState(74);
  const [textYPct, setTextYPct] = useState(74);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    renderYouTubeThumbnailToCanvas(canvasRef.current, loaded?.img ?? null, {
      width: 1280,
      height: heightMode,
      bgColor,
      fitMode,
      headline,
      badgeText,
      textColor,
      strokeColor,
      fontSize,
      textYPct,
    });
  }, [loaded, heightMode, bgColor, fitMode, headline, badgeText, textColor, strokeColor, fontSize, textYPct]);

  const handleDownload = async () => {
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderYouTubeThumbnailToCanvas(exportCanvas, loaded?.img ?? null, {
        width: 1280,
        height: heightMode,
        bgColor,
        fitMode,
        headline,
        badgeText,
        textColor,
        strokeColor,
        fontSize,
        textYPct,
      });
      const base = loaded?.name.replace(/\.[^.]+$/, '') || 'youtube-thumbnail';
      await downloadCanvasAsFile(exportCanvas, `${base}-1280x${heightMode}.jpg`, 'image/jpeg', 0.94);
      setStatusMsg(`Downloaded ${base}-1280x${heightMode}.jpg (1280 × ${heightMode}px)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export YouTube thumbnail.');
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
        extraMeta={`Output: 1280 × ${heightMode}px JPG`}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_350px] gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 sm:p-4 flex items-center justify-center min-h-[300px]">
          <canvas
            ref={canvasRef}
            data-testid="yt-thumb-preview-canvas"
            className="max-w-full max-h-[460px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
          />
        </div>

        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
              <Youtube className="w-4 h-4 text-[#7C3AED]" />
              <span>Thumbnail Canvas</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setHeightMode(640);
                setBgColor('#0A1633');
                setFitMode('cover');
                setHeadline('HOW I DID THIS IN 5 MINUTES!');
                setBadgeText('FULL GUIDE');
                setTextColor('#E5C158');
                setStrokeColor('#0A1633');
                setFontSize(74);
                setTextYPct(74);
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {([640, 720] as const).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHeightMode(h)}
                className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                  heightMode === h
                    ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                1280 × {h}px
              </button>
            ))}
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold text-[#0A1633]">Headline Text</span>
            <input
              type="text"
              data-testid="yt-thumb-headline-input"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Enter bold video headline..."
              className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/15 bg-white text-xs font-semibold text-[#0A1633]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold text-[#0A1633]">Top Corner Badge</span>
            <input
              type="text"
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              placeholder="e.g. TUTORIAL"
              className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/15 bg-white text-xs font-semibold text-[#0A1633]"
            />
          </label>

          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[#0A1633] block">Background Color</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {BG_PRESETS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setBgColor(hex)}
                  style={{ backgroundColor: hex }}
                  className={`w-7 h-7 rounded-lg border-2 cursor-pointer ${
                    bgColor.toLowerCase() === hex.toLowerCase()
                      ? 'border-[#7C3AED] ring-2 ring-[#7C3AED]/30'
                      : 'border-[#0A1633]/20'
                  }`}
                />
              ))}
              <input
                type="color"
                aria-label="Custom background color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="w-8 h-7 rounded border border-[#0A1633]/20 cursor-pointer bg-white"
              />
            </div>
          </div>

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
              <span>Text Fill</span>
              <input
                type="color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="w-7 h-6 rounded border border-[#0A1633]/20 cursor-pointer"
              />
            </label>
            <label className="bg-white rounded-lg border border-[#0A1633]/12 p-2 flex items-center justify-between text-xs font-bold text-[#0A1633]">
              <span>Outline</span>
              <input
                type="color"
                value={strokeColor}
                onChange={(e) => setStrokeColor(e.target.value)}
                className="w-7 h-6 rounded border border-[#0A1633]/20 cursor-pointer"
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold text-[#0A1633]">
              <label htmlFor="yt-fontsize-slider">Font Size</label>
              <span className="font-mono tabular-nums text-[#7C3AED]">{fontSize}px</span>
            </div>
            <input
              id="yt-fontsize-slider"
              type="range"
              min={36}
              max={120}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-full accent-[#7C3AED]"
            />
          </div>

          <button
            type="button"
            data-testid="yt-thumb-download-btn"
            onClick={handleDownload}
            disabled={isExporting}
            className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
            <span>Download Thumbnail JPG</span>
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
