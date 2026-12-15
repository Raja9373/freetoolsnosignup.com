import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Pipette } from 'lucide-react';
import {
  contrastRatio,
  copyTextToClipboard,
  downloadTextFile,
  hexToRgb,
  normalizeHex,
  relativeLuminance,
  rgbToHsl,
} from './web41Export';

const QUICK_SWATCHES = ['#4F46E5', '#0EA5E9', '#10B981', '#F59E0B', '#EF4444', '#111827'];

function wcagRating(ratio: number): string {
  if (ratio >= 7) return 'AAA Pass';
  if (ratio >= 4.5) return 'AA Pass';
  if (ratio >= 3) return 'AA Large';
  return 'Fail';
}

export const HtmlColorPickerTool: React.FC = () => {
  const [hexValue, setHexValue] = useState<string>('#4F46E5');
  const [hexInput, setHexInput] = useState<string>('#4F46E5');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const colorInfo = useMemo(() => {
    const rgb = hexToRgb(hexValue);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const lum = relativeLuminance(rgb.r, rgb.g, rgb.b);
    const vsWhite = contrastRatio(lum, 1.0);
    const vsBlack = contrastRatio(lum, 0.0);
    const rgbStr = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
    const hslStr = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
    return {
      hex: hexValue,
      rgb,
      hsl,
      rgbStr,
      hslStr,
      vsWhite,
      vsBlack,
      whiteRating: wcagRating(vsWhite),
      blackRating: wcagRating(vsBlack),
    };
  }, [hexValue]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Main live swatch background
    ctx.fillStyle = colorInfo.hex;
    ctx.fillRect(0, 0, w, h);

    // Sample text contrast preview in white & black
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`White Text (${colorInfo.vsWhite.toFixed(2)}:1 — ${colorInfo.whiteRating})`, 20, 52);

    ctx.fillStyle = '#000000';
    ctx.fillText(`Black Text (${colorInfo.vsBlack.toFixed(2)}:1 — ${colorInfo.blackRating})`, 20, 102);
  }, [colorInfo]);

  const handleHexTextChange = (raw: string) => {
    setHexInput(raw);
    const norm = normalizeHex(raw);
    if (norm) {
      setHexValue(norm);
    }
    setCopiedKey(null);
  };

  const handlePickerChange = (val: string) => {
    const upper = val.toUpperCase();
    setHexValue(upper);
    setHexInput(upper);
    setCopiedKey(null);
  };

  const allFormatsText = useMemo(
    () =>
      [
        'HTML Color Picker Export',
        '========================',
        `HEX: ${colorInfo.hex}`,
        `RGB: ${colorInfo.rgbStr}`,
        `HSL: ${colorInfo.hslStr}`,
        `CSS Custom Property: --brand-color: ${colorInfo.hex};`,
        `Contrast vs White (#FFFFFF): ${colorInfo.vsWhite.toFixed(2)}:1 (${colorInfo.whiteRating})`,
        `Contrast vs Black (#000000): ${colorInfo.vsBlack.toFixed(2)}:1 (${colorInfo.blackRating})`,
      ].join('\n'),
    [colorInfo],
  );

  const handleCopy = async (key: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) setCopiedKey(key);
  };

  const handleDownload = () => {
    downloadTextFile('html-color-palette.txt', allFormatsText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Pipette className="w-5 h-5 text-indigo-600" />
              HTML Color Picker & WCAG Contrast Checker
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pick any color or enter a HEX value to get live HEX, RGB, and HSL codes plus WCAG contrast ratios against white and black.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_SWATCHES.map((sw) => (
              <button
                key={sw}
                type="button"
                onClick={() => handlePickerChange(sw)}
                className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 font-mono text-xs font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {sw}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label htmlFor="hcp-picker" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Visual Color Picker
            </label>
            <input
              id="hcp-picker"
              type="color"
              value={hexValue}
              onChange={(e) => handlePickerChange(e.target.value)}
              className="w-full h-12 rounded-xl border border-slate-300 bg-white p-1 cursor-pointer"
            />
          </div>
          <div>
            <label htmlFor="hcp-hex" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              HEX Code Input (#RRGGBB)
            </label>
            <input
              id="hcp-hex"
              type="text"
              value={hexInput}
              onChange={(e) => handleHexTextChange(e.target.value)}
              placeholder="#4F46E5"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">
            Live Color Swatch & Text Contrast Preview
          </span>
          <canvas
            ref={canvasRef}
            width={640}
            height={130}
            className="w-full h-32 rounded-2xl border border-slate-200 block"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {[
            { key: 'hex', label: 'HEX', value: colorInfo.hex },
            { key: 'rgb', label: 'RGB', value: colorInfo.rgbStr },
            { key: 'hsl', label: 'HSL', value: colorInfo.hslStr },
          ].map((fmt) => (
            <div
              key={fmt.key}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex items-center justify-between gap-2"
            >
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-500">{fmt.label}</p>
                <p className="font-mono text-sm font-extrabold text-slate-900 mt-0.5">{fmt.value}</p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(fmt.key, fmt.value)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {copiedKey === fmt.key ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey === fmt.key ? 'Copied' : 'Copy'}
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Contrast vs White (#FFFFFF)</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {colorInfo.vsWhite.toFixed(2)}:1{' '}
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                {colorInfo.whiteRating}
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Contrast vs Black (#000000)</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {colorInfo.vsBlack.toFixed(2)}:1{' '}
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                {colorInfo.blackRating}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => handleCopy('all', allFormatsText)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copiedKey === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedKey === 'all' ? 'Copied All Formats' : 'Copy All Formats'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download Palette .txt
          </button>
        </div>
      </div>
    </div>
  );
};
