import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadPngFromCanvas } from './dev24Export';

const SAMPLE_QR_TEXT = 'https://www.freetoolsnosignup.com/';

type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';
type QrSize = 256 | 512 | 1024;

export const QrCodeGeneratorTool: React.FC = () => {
  const [text, setText] = useState(SAMPLE_QR_TEXT);
  const [size, setSize] = useState<QrSize>(512);
  const [ecLevel, setEcLevel] = useState<ErrorCorrectionLevel>('M');
  const [fgColor, setFgColor] = useState('#0A1633');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [error, setError] = useState<string | null>(null);
  const [rendered, setRendered] = useState(false);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setCopied(false);
  }, [text]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const trimmed = text.trim();
    if (!trimmed) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      setRendered(false);
      setError(null);
      return;
    }

    let cancelled = false;
    QRCode.toCanvas(
      canvas,
      trimmed,
      {
        width: size,
        margin: 2,
        errorCorrectionLevel: ecLevel,
        color: {
          dark: fgColor,
          light: bgColor,
        },
      },
      (err) => {
        if (cancelled) return;
        if (err) {
          setError(err.message || 'Unable to generate QR code for this input.');
          setRendered(false);
        } else {
          setError(null);
          setRendered(true);
        }
      },
    );

    return () => {
      cancelled = true;
    };
  }, [text, size, ecLevel, fgColor, bgColor]);

  const handleCopy = async () => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadPng = () => {
    if (!rendered || !canvasRef.current) return;
    downloadPngFromCanvas(canvasRef.current, `qr-code-${size}px.png`);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="dev24-qr-text" className="text-sm font-bold text-[#0A1633]">
                Text or URL to Encode
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setText(SAMPLE_QR_TEXT)}
                  className="text-xs font-bold text-[#7C3AED] hover:underline cursor-pointer"
                >
                  Load Sample
                </button>
                <button
                  type="button"
                  onClick={() => setText('')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            </div>
            <textarea
              id="dev24-qr-text"
              rows={4}
              aria-label="QR Code Text Input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="https://www.freetoolsnosignup.com/"
              className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-xs sm:text-sm text-[#0A1633]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633]">Export Size (PNG)</span>
              <select
                aria-label="QR Code Size"
                value={size}
                onChange={(e) => setSize(Number(e.target.value) as QrSize)}
                className="w-full h-10 px-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] text-xs font-bold text-[#0A1633]"
              >
                <option value={256}>256 × 256 px</option>
                <option value={512}>512 × 512 px (Recommended)</option>
                <option value={1024}>1024 × 1024 px (Print HD)</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633]">Error Correction Level</span>
              <select
                aria-label="QR Error Correction"
                value={ecLevel}
                onChange={(e) => setEcLevel(e.target.value as ErrorCorrectionLevel)}
                className="w-full h-10 px-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] text-xs font-bold text-[#0A1633]"
              >
                <option value="L">L — Low (7% recovery)</option>
                <option value="M">M — Medium (15% recovery)</option>
                <option value="Q">Q — Quartile (25% recovery)</option>
                <option value="H">H — High (30% recovery)</option>
              </select>
            </label>

            <label className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3]">
              <span className="text-xs font-bold text-[#0A1633]">Foreground Color</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-[#0A1633]/75">{fgColor.toUpperCase()}</span>
                <input
                  type="color"
                  aria-label="Foreground Color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                />
              </div>
            </label>

            <label className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3]">
              <span className="text-xs font-bold text-[#0A1633]">Background Color</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-[#0A1633]/75">{bgColor.toUpperCase()}</span>
                <input
                  type="color"
                  aria-label="Background Color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                />
              </div>
            </label>
          </div>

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
              disabled={!text.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Text Copied' : 'Copy Text'}</span>
            </button>
          </div>
        </div>

        {/* Live Canvas Preview */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-2xl border border-[#0A1633]/12 bg-[#FAF8F3] p-6 space-y-3">
          <p className="text-xs font-bold text-[#0A1633]/70 uppercase tracking-wide">
            Live Canvas QR ({size}×{size} px · EC {ecLevel})
          </p>
          <div className="p-3 rounded-xl bg-white border border-[#0A1633]/10 shadow-xs flex items-center justify-center">
            <canvas
              ref={canvasRef}
              data-testid="qr-canvas"
              className={`max-w-[240px] max-h-[240px] w-full h-auto ${rendered ? '' : 'hidden'}`}
            />
            {!rendered && (
              <div className="w-[220px] h-[220px] flex items-center justify-center text-xs text-[#0A1633]/50 text-center px-4">
                Enter text or a URL to render a live QR code on Canvas.
              </div>
            )}
          </div>
          <p className="text-[11px] text-[#0A1633]/60 text-center">
            Generated 100% locally in your browser with HTML5 Canvas — no external API.
          </p>
        </div>
      </div>
    </div>
  );
};
