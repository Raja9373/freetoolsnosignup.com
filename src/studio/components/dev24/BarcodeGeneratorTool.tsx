import React, { useEffect, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadPngFromCanvas } from './dev24Export';

const SAMPLE_BARCODE = 'FTNS-2026-8492';

export const BarcodeGeneratorTool: React.FC = () => {
  const [value, setValue] = useState(SAMPLE_BARCODE);
  const [barWidth, setBarWidth] = useState(2);
  const [barHeight, setBarHeight] = useState(90);
  const [showLabel, setShowLabel] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rendered, setRendered] = useState(false);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setCopied(false);
  }, [value]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const trimmed = value.trim();

    if (!trimmed) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      setRendered(false);
      setError(null);
      return;
    }

    // Code128 supports standard printable ASCII characters (32..126)
    if (!/^[\x20-\x7E]+$/.test(trimmed)) {
      setRendered(false);
      setError('Code128 supports standard ASCII letters, numbers, and punctuation (no emojis or non-ASCII characters).');
      return;
    }

    try {
      JsBarcode(canvas, trimmed, {
        format: 'CODE128',
        width: barWidth,
        height: barHeight,
        displayValue: showLabel,
        fontSize: 16,
        margin: 14,
        background: '#FFFFFF',
        lineColor: '#0A1633',
      });
      setError(null);
      setRendered(true);
    } catch (err) {
      setRendered(false);
      setError(err instanceof Error ? err.message : 'Unable to encode Code128 barcode.');
    }
  }, [value, barWidth, barHeight, showLabel]);

  const handleCopy = async () => {
    if (!value.trim()) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadPng = () => {
    if (!rendered || !canvasRef.current) return;
    const safeSlug = value.trim().replace(/[^A-Za-z0-9_-]+/g, '-').slice(0, 32) || 'code128';
    downloadPngFromCanvas(canvasRef.current, `barcode-${safeSlug}.png`);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="dev24-barcode-val" className="text-sm font-bold text-[#0A1633]">
                Code128 Text or Numbers
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setValue(SAMPLE_BARCODE)}
                  className="text-xs font-bold text-[#7C3AED] hover:underline cursor-pointer"
                >
                  Load Sample
                </button>
                <button
                  type="button"
                  onClick={() => setValue('')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            </div>
            <input
              id="dev24-barcode-val"
              type="text"
              aria-label="Barcode Value Input"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="FTNS-2026-8492"
              className="w-full h-11 px-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-sm text-[#0A1633]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
                <span>Bar Width</span>
                <span className="font-mono text-[#7C3AED]">{barWidth} px</span>
              </div>
              <input
                type="range"
                aria-label="Bar Width"
                min={1}
                max={4}
                step={0.5}
                value={barWidth}
                onChange={(e) => setBarWidth(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </label>

            <label className="block space-y-1.5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
                <span>Bar Height</span>
                <span className="font-mono text-[#7C3AED]">{barHeight} px</span>
              </div>
              <input
                type="range"
                aria-label="Bar Height"
                min={40}
                max={180}
                step={5}
                value={barHeight}
                onChange={(e) => setBarHeight(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </label>
          </div>

          <label className="inline-flex items-center gap-2.5 text-xs font-bold text-[#0A1633] cursor-pointer">
            <input
              type="checkbox"
              checked={showLabel}
              onChange={(e) => setShowLabel(e.target.checked)}
              className="w-4 h-4 accent-[#7C3AED]"
            />
            <span>Show value label below barcode</span>
          </label>

          {error && (
            <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-900 font-semibold">
              {error}
            </div>
          )}

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={!rendered}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Download PNG</span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopy()}
              disabled={!value.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Value Copied' : 'Copy Value'}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col items-center justify-center rounded-2xl border border-[#0A1633]/12 bg-[#FAF8F3] p-6 space-y-3 min-h-[240px]">
          <p className="text-xs font-bold text-[#0A1633]/70 uppercase tracking-wide">
            Live Code128 Barcode (Canvas)
          </p>
          <div className="p-4 rounded-xl bg-white border border-[#0A1633]/10 shadow-xs max-w-full overflow-x-auto flex items-center justify-center">
            <canvas
              ref={canvasRef}
              data-testid="barcode-canvas"
              className={`max-w-full h-auto ${rendered ? '' : 'hidden'}`}
            />
            {!rendered && (
              <div className="py-10 px-6 text-xs text-[#0A1633]/50 text-center">
                Enter ASCII text or digits to draw a real Code128 barcode on Canvas.
              </div>
            )}
          </div>
          <p className="text-[11px] text-[#0A1633]/60 text-center">
            Standard ISO/IEC 15417 Code128 rendered locally on HTML5 Canvas.
          </p>
        </div>
      </div>
    </div>
  );
};
