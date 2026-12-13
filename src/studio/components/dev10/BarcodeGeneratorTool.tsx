import React, { useEffect, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';
import { AlertCircle, Barcode, Download } from 'lucide-react';

type BarcodeFormat = 'CODE128' | 'EAN13' | 'UPC' | 'CODE39' | 'ITF14';

const FORMAT_META: Record<BarcodeFormat, { label: string; sample: string; hint: string }> = {
  CODE128: { label: 'CODE128 (Universal)', sample: 'FTNS-2026-8841', hint: 'Accepts any ASCII letters, numbers, and symbols.' },
  EAN13: { label: 'EAN-13 (Retail Global)', sample: '590123412345', hint: 'Enter 12 or 13 digits (check digit auto-calculated).' },
  UPC: { label: 'UPC-A (US Retail)', sample: '01234567890', hint: 'Enter 11 or 12 digits.' },
  CODE39: { label: 'CODE39 (Inventory)', sample: 'INV-4092-A', hint: 'Uppercase A–Z, digits 0–9, and - . $ / + % space.' },
  ITF14: { label: 'ITF-14 (Shipping)', sample: '1001234567890', hint: 'Enter 13 or 14 digits.' },
};

export const BarcodeGeneratorTool: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [format, setFormat] = useState<BarcodeFormat>('CODE128');
  const [value, setValue] = useState<string>('FTNS-2026-8841');
  const [barWidth, setBarWidth] = useState<number>(2);
  const [barHeight, setBarHeight] = useState<number>(96);
  const [displayValue, setDisplayValue] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const clean = value.trim();
    if (!clean) {
      setError('Enter text or digits to generate a scannable barcode.');
      return;
    }
    setError(null);
    const options = {
      format,
      width: barWidth,
      height: barHeight,
      displayValue,
      margin: 18, // Generous white quiet zone for reliable phone & laser barcode scanners
      background: '#FFFFFF',
      lineColor: '#0A1633',
      fontSize: 16,
      fontOptions: 'bold',
    };

    try {
      if (canvasRef.current) {
        JsBarcode(canvasRef.current, clean, options);
      }
      if (svgRef.current) {
        JsBarcode(svgRef.current, clean, options);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? `Invalid ${format} value: ${err.message}. ${FORMAT_META[format].hint}`
          : `Invalid value for ${format}. ${FORMAT_META[format].hint}`,
      );
    }
  }, [value, format, barWidth, barHeight, displayValue]);

  const handleFormatChange = (next: BarcodeFormat) => {
    setFormat(next);
    setValue(FORMAT_META[next].sample);
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas || error || !value.trim()) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `barcode-${format.toLowerCase()}-${value.trim().replace(/[^a-zA-Z0-9_-]/g, '')}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }, 'image/png');
  };

  const handleDownloadSvg = () => {
    const svgEl = svgRef.current;
    if (!svgEl || error || !value.trim()) return;
    const serialized = new XMLSerializer().serializeToString(svgEl);
    const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `barcode-${format.toLowerCase()}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-7 space-y-6">
      {/* Format Selector */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
        {(Object.keys(FORMAT_META) as BarcodeFormat[]).map((fmt) => (
          <button
            key={fmt}
            type="button"
            onClick={() => handleFormatChange(fmt)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              format === fmt
                ? 'bg-[#0A1633] text-white'
                : 'text-[#0A1633]/75 hover:text-[#0A1633] hover:bg-white'
            }`}
          >
            {FORMAT_META[fmt].label}
          </button>
        ))}
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div className="md:col-span-2 space-y-1.5">
          <label htmlFor="barcode-value" className="block text-xs font-semibold text-[#0A1633]/75">
            Barcode Data ({format})
          </label>
          <input
            id="barcode-value"
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={FORMAT_META[format].sample}
            className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-base font-mono font-bold text-[#0A1633] focus:outline-none focus:border-[#7C3AED] focus:bg-white"
          />
          <p className="text-xs text-[#0A1633]/60">{FORMAT_META[format].hint}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor="bc-width" className="block text-xs font-semibold text-[#0A1633]/70">
              Bar Width ({barWidth}px)
            </label>
            <input
              id="bc-width"
              type="range"
              min="1"
              max="4"
              step="0.5"
              value={barWidth}
              onChange={(e) => setBarWidth(Number(e.target.value))}
              className="w-full accent-[#7C3AED]"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="bc-height" className="block text-xs font-semibold text-[#0A1633]/70">
              Height ({barHeight}px)
            </label>
            <input
              id="bc-height"
              type="range"
              min="50"
              max="160"
              step="10"
              value={barHeight}
              onChange={(e) => setBarHeight(Number(e.target.value))}
              className="w-full accent-[#7C3AED]"
            />
          </div>
          <label className="col-span-2 inline-flex items-center gap-2 text-xs font-semibold text-[#0A1633]/80 cursor-pointer">
            <input
              type="checkbox"
              checked={displayValue}
              onChange={(e) => setDisplayValue(e.target.checked)}
              className="rounded border-[#0A1633]/25 text-[#7C3AED]"
            />
            <span>Show text below barcode</span>
          </label>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Rendered Scannable Barcode Stage */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-6 flex flex-col items-center gap-5">
        <div className="bg-white rounded-xl border border-[#0A1633]/10 p-4 max-w-full overflow-x-auto">
          <canvas
            ref={canvasRef}
            data-testid="barcode-canvas"
            className={error ? 'hidden' : 'block mx-auto'}
          />
          <svg ref={svgRef} className="hidden" aria-hidden="true" />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={!!error || !value.trim()}
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13244D] text-white text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 text-[#C9A227]" />
            <span>Download PNG</span>
          </button>
          <button
            type="button"
            disabled={!!error || !value.trim()}
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#0A1633]/15 hover:border-[#7C3AED] text-[#0A1633] text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Barcode className="w-4 h-4 text-[#7C3AED]" />
            <span>Download SVG</span>
          </button>
        </div>
      </div>
    </div>
  );
};
