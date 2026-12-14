import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Palette } from 'lucide-react';
import {
  clampChannel,
  copyTextToClipboard,
  downloadTextFile,
  parseHexColor,
  rgbToHex,
  rgbToHsl,
} from './conv33Export';

export const RgbToHexTool: React.FC = () => {
  const [r, setR] = useState<number>(10);
  const [g, setG] = useState<number>(22);
  const [b, setB] = useState<number>(51);
  const [copiedKey, setCopiedKey] = useState<string>('');

  const color = useMemo(() => {
    const cr = clampChannel(r);
    const cg = clampChannel(g);
    const cb = clampChannel(b);
    const hex = rgbToHex(cr, cg, cb);
    const hsl = rgbToHsl(cr, cg, cb);
    return {
      r: cr,
      g: cg,
      b: cb,
      hex,
      rgbString: `rgb(${cr}, ${cg}, ${cb})`,
      hslString: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
    };
  }, [r, g, b]);

  useEffect(() => {
    setCopiedKey('');
  }, [color.hex]);

  const handleHexPickerSync = (hexVal: string) => {
    const parsed = parseHexColor(hexVal);
    if (!parsed) return;
    setR(parsed.rgb.r);
    setG(parsed.rgb.g);
    setB(parsed.rgb.b);
  };

  const buildReport = () =>
    [
      `HEX: ${color.hex}`,
      `RGB: ${color.rgbString}`,
      `HSL: ${color.hslString}`,
      `Channels: R=${color.r}, G=${color.g}, B=${color.b}`,
    ].join('\n');

  const handleCopy = async (key: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) setCopiedKey(key);
  };

  const handleDownload = () => {
    downloadTextFile(`rgb-to-hex-${color.hex.slice(1).toLowerCase()}.txt`, buildReport());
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
              <h2 className="text-lg font-bold text-[#0A1633]">RGB to HEX &amp; HSL Color Converter</h2>
              <p className="text-xs text-slate-500">Adjust R, G, B sliders (0–255) for instant HEX, RGB, HSL, and live swatch sync</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleCopy('hex', color.hex)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copiedKey === 'hex' ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copiedKey === 'hex' ? 'Copied HEX' : 'Copy HEX'}
            </button>
            <button
              type="button"
              onClick={() => handleCopy('all', buildReport())}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copiedKey === 'all' ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copiedKey === 'all' ? 'Copied All' : 'Copy All'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .txt
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="space-y-4 md:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4 space-y-4">
              <div>
                <div className="mb-1 flex items-center justify-between text-xs font-bold text-slate-700">
                  <label htmlFor="rgb-r-num">Red (R)</label>
                  <input
                    id="rgb-r-num"
                    type="number"
                    min={0}
                    max={255}
                    value={color.r}
                    onChange={(e) => setR(clampChannel(Number(e.target.value)))}
                    className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-right font-mono text-xs font-bold text-red-600"
                  />
                </div>
                <input
                  id="rgb-r-slider"
                  type="range"
                  min={0}
                  max={255}
                  value={color.r}
                  onChange={(e) => setR(Number(e.target.value))}
                  className="w-full accent-red-600"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs font-bold text-slate-700">
                  <label htmlFor="rgb-g-num">Green (G)</label>
                  <input
                    id="rgb-g-num"
                    type="number"
                    min={0}
                    max={255}
                    value={color.g}
                    onChange={(e) => setG(clampChannel(Number(e.target.value)))}
                    className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-right font-mono text-xs font-bold text-[#16A34A]"
                  />
                </div>
                <input
                  id="rgb-g-slider"
                  type="range"
                  min={0}
                  max={255}
                  value={color.g}
                  onChange={(e) => setG(Number(e.target.value))}
                  className="w-full accent-[#16A34A]"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs font-bold text-slate-700">
                  <label htmlFor="rgb-b-num">Blue (B)</label>
                  <input
                    id="rgb-b-num"
                    type="number"
                    min={0}
                    max={255}
                    value={color.b}
                    onChange={(e) => setB(clampChannel(Number(e.target.value)))}
                    className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-right font-mono text-xs font-bold text-blue-600"
                  />
                </div>
                <input
                  id="rgb-b-slider"
                  type="range"
                  min={0}
                  max={255}
                  value={color.b}
                  onChange={(e) => setB(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-[#0A1633] p-4 text-white">
                <p className="text-xs text-slate-300">HEX Code</p>
                <p data-testid="rgb2hex-hex" className="mt-1 font-mono text-xl font-extrabold text-[#E5C158]">
                  {color.hex}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">RGB String</p>
                <p data-testid="rgb2hex-rgb" className="mt-1 font-mono text-sm font-bold text-[#0A1633]">
                  {color.rgbString}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">HSL String</p>
                <p data-testid="rgb2hex-hsl" className="mt-1 font-mono text-sm font-bold text-[#0A1633]">
                  {color.hslString}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3 md:col-span-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Live Swatch &amp; Two-Way Sync</span>
              <input
                type="color"
                aria-label="Sync color picker"
                value={color.hex}
                onChange={(e) => handleHexPickerSync(e.target.value)}
                className="h-8 w-12 cursor-pointer rounded-lg border border-slate-300 bg-white p-0.5"
              />
            </div>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <svg viewBox="0 0 320 200" className="block h-48 w-full" role="img" aria-label="RGB live swatch">
                <rect width="320" height="200" fill={color.hex} />
              </svg>
              <div className="border-t border-slate-200 bg-[#FAF8F3] px-4 py-3 text-xs font-semibold text-[#0A1633]">
                {color.hex} · {color.rgbString}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
