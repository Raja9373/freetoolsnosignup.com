import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, Download, Palette } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, parseHexColor, rgbToHsl } from './conv33Export';

export const HexToRgbTool: React.FC = () => {
  const [hexInput, setHexInput] = useState<string>('#0A1633');
  const [copiedKey, setCopiedKey] = useState<string>('');

  const parsed = useMemo(() => {
    const res = parseHexColor(hexInput);
    if (!res) return null;
    const hsl = rgbToHsl(res.rgb.r, res.rgb.g, res.rgb.b);
    const rgbString = `rgb(${res.rgb.r}, ${res.rgb.g}, ${res.rgb.b})`;
    const hslString = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
    return {
      hex: res.hex,
      rgb: res.rgb,
      hsl,
      rgbString,
      hslString,
    };
  }, [hexInput]);

  useEffect(() => {
    setCopiedKey('');
  }, [hexInput]);

  const buildAllFormats = () => {
    if (!parsed) return '';
    return [
      `HEX: ${parsed.hex}`,
      `RGB: ${parsed.rgbString}`,
      `HSL: ${parsed.hslString}`,
      `Channels: R=${parsed.rgb.r}, G=${parsed.rgb.g}, B=${parsed.rgb.b}`,
    ].join('\n');
  };

  const handleCopy = async (key: string, text: string) => {
    if (!text) return;
    const ok = await copyTextToClipboard(text);
    if (ok) setCopiedKey(key);
  };

  const handleDownload = () => {
    if (!parsed) return;
    downloadTextFile(`color-${parsed.hex.slice(1).toLowerCase()}.txt`, buildAllFormats());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Palette className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">HEX to RGB &amp; HSL Color Converter</h2>
              <p className="text-xs text-slate-500">Live HEX color code translation with native color picker &amp; swatch preview</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleCopy('all', buildAllFormats())}
              disabled={!parsed}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100 disabled:opacity-45"
            >
              {copiedKey === 'all' ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copiedKey === 'all' ? 'Copied All' : 'Copy All Formats'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!parsed}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550] disabled:opacity-45"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .txt
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
          <div className="space-y-4 md:col-span-7">
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex-1 min-w-[180px]">
                <label htmlFor="hex-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  HEX Color Code (#RRGGBB or #RGB)
                </label>
                <input
                  id="hex-input"
                  type="text"
                  value={hexInput}
                  onChange={(e) => setHexInput(e.target.value)}
                  placeholder="#0A1633"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 font-mono text-base font-bold uppercase text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="hex-color-picker" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Picker
                </label>
                <input
                  id="hex-color-picker"
                  type="color"
                  value={parsed ? parsed.hex : '#0A1633'}
                  onChange={(e) => setHexInput(e.target.value.toUpperCase())}
                  className="h-12 w-16 cursor-pointer rounded-xl border border-slate-300 bg-white p-1"
                />
              </div>
            </div>

            {!parsed ? (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                Enter a valid 3-digit or 6-digit HEX code (for example #0A1633 or #E5C158).
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">RGB Output</p>
                    <p data-testid="hex2rgb-rgb" className="mt-0.5 font-mono text-lg font-extrabold text-[#0A1633]">
                      {parsed.rgbString}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('rgb', parsed.rgbString)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0A1633] hover:bg-slate-50"
                  >
                    {copiedKey === 'rgb' ? <Check className="h-3.5 w-3.5 text-[#16A34A]" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedKey === 'rgb' ? 'Copied' : 'Copy RGB'}
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">HSL Output</p>
                    <p data-testid="hex2rgb-hsl" className="mt-0.5 font-mono text-lg font-extrabold text-[#0A1633]">
                      {parsed.hslString}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('hsl', parsed.hslString)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0A1633] hover:bg-slate-50"
                  >
                    {copiedKey === 'hsl' ? <Check className="h-3.5 w-3.5 text-[#16A34A]" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedKey === 'hsl' ? 'Copied' : 'Copy HSL'}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                    <p className="text-xs text-slate-500">Red (R)</p>
                    <p className="mt-0.5 text-xl font-extrabold text-red-600">{parsed.rgb.r}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                    <p className="text-xs text-slate-500">Green (G)</p>
                    <p className="mt-0.5 text-xl font-extrabold text-[#16A34A]">{parsed.rgb.g}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                    <p className="text-xs text-slate-500">Blue (B)</p>
                    <p className="mt-0.5 text-xl font-extrabold text-blue-600">{parsed.rgb.b}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="md:col-span-5">
            <p className="mb-1.5 text-xs font-semibold text-slate-700">Live Color Swatch</p>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <svg viewBox="0 0 320 200" className="h-48 w-full block" role="img" aria-label="Live color swatch">
                <rect width="320" height="200" fill={parsed ? parsed.hex : '#F1F5F9'} />
              </svg>
              <div className="border-t border-slate-200 bg-[#FAF8F3] px-4 py-3 text-xs font-semibold text-[#0A1633]">
                {parsed ? `${parsed.hex} · ${parsed.rgbString}` : 'Invalid HEX'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
