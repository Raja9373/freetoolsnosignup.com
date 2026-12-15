import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, ImageDown, Lock, Palette, Shuffle, Unlock } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadCanvasPng,
  downloadTextFile,
  getCryptoRandomInt,
} from './fun37Export';

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

function rgbToHex({ r, g, b }: RgbColor): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function rgbToHsl({ r, g, b }: RgbColor): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function randomRgb(prev?: RgbColor, locks?: { r: boolean; g: boolean; b: boolean }): RgbColor {
  return {
    r: locks?.r && prev ? prev.r : getCryptoRandomInt(256),
    g: locks?.g && prev ? prev.g : getCryptoRandomInt(256),
    b: locks?.b && prev ? prev.b : getCryptoRandomInt(256),
  };
}

function generatePalette5(primary: RgbColor, locks: { r: boolean; g: boolean; b: boolean }): RgbColor[] {
  return [
    primary,
    randomRgb(primary, locks),
    randomRgb(primary, locks),
    randomRgb(primary, locks),
    randomRgb(primary, locks),
  ];
}

export const RandomColorPickerTool: React.FC = () => {
  const [locks, setLocks] = useState<{ r: boolean; g: boolean; b: boolean }>({
    r: false,
    g: false,
    b: false,
  });
  const [primary, setPrimary] = useState<RgbColor>(() => randomRgb());
  const [palette, setPalette] = useState<RgbColor[]>(() =>
    generatePalette5(primary, { r: false, g: false, b: false }),
  );
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

  const swatchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const paletteCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const primaryMeta = useMemo(() => {
    const hex = rgbToHex(primary);
    const rgb = `rgb(${primary.r}, ${primary.g}, ${primary.b})`;
    const hslObj = rgbToHsl(primary);
    const hsl = `hsl(${hslObj.h}, ${hslObj.s}%, ${hslObj.l}%)`;
    return { hex, rgb, hsl };
  }, [primary]);

  const paletteMeta = useMemo(
    () =>
      palette.map((c) => {
        const hex = rgbToHex(c);
        const rgb = `rgb(${c.r}, ${c.g}, ${c.b})`;
        const hslObj = rgbToHsl(c);
        return { ...c, hex, rgb, hsl: `hsl(${hslObj.h}, ${hslObj.s}%, ${hslObj.l}%)` };
      }),
    [palette],
  );

  // Paint live primary color swatch on canvas (zero inline styles)
  useEffect(() => {
    const canvas = swatchCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = primaryMeta.hex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const luminance = (0.299 * primary.r + 0.587 * primary.g + 0.114 * primary.b) / 255;
    ctx.fillStyle = luminance > 0.58 ? '#0A1633' : '#FFFFFF';
    ctx.font = '800 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(primaryMeta.hex, canvas.width / 2, canvas.height / 2 + 4);
    ctx.font = '600 13px sans-serif';
    ctx.fillText(primaryMeta.rgb, canvas.width / 2, canvas.height / 2 + 28);
  }, [primary, primaryMeta]);

  // Paint 5-color palette canvas (also powers PNG export!)
  useEffect(() => {
    const canvas = paletteCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const segW = w / paletteMeta.length;

    paletteMeta.forEach((col, idx) => {
      const x = idx * segW;
      ctx.fillStyle = col.hex;
      ctx.fillRect(x, 0, segW, h);

      const lum = (0.299 * col.r + 0.587 * col.g + 0.114 * col.b) / 255;
      ctx.fillStyle = lum > 0.58 ? '#0A1633' : '#FFFFFF';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(col.hex, x + segW / 2, h - 22);
    });
  }, [paletteMeta]);

  const handleGenerate = () => {
    const nextPrimary = randomRgb(primary, locks);
    setPrimary(nextPrimary);
    setPalette(generatePalette5(nextPrimary, locks));
    setCopiedLabel(null);
  };

  const handleCopy = async (label: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) setCopiedLabel(label);
  };

  const handleDownloadTxt = () => {
    const content = [
      'CRYPTO-RANDOM COLOR & 5-COLOR PALETTE',
      `Primary HEX: ${primaryMeta.hex}`,
      `Primary RGB: ${primaryMeta.rgb}`,
      `Primary HSL: ${primaryMeta.hsl}`,
      `Channel Locks: R=${locks.r ? 'Locked' : 'Free'}, G=${locks.g ? 'Locked' : 'Free'}, B=${locks.b ? 'Locked' : 'Free'}`,
      '',
      '5-COLOR PALETTE:',
      ...paletteMeta.map((p, idx) => `${idx + 1}. ${p.hex} | ${p.rgb} | ${p.hsl}`),
    ].join('\n');
    downloadTextFile('random-color-palette.txt', content);
  };

  const handleDownloadPng = () => {
    if (!paletteCanvasRef.current) return;
    downloadCanvasPng(paletteCanvasRef.current, 'random-color-palette.png');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Palette className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Random Color &amp; 5-Color Palette Picker</h2>
              <p className="text-xs text-slate-500">Crypto-random HEX/RGB/HSL • Lock R/G/B channels • Export Palette PNG &amp; TXT</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleGenerate}
              data-testid="color-generate-btn"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5C158] px-3.5 py-2 text-xs font-extrabold text-[#0A1633] hover:bg-[#d8b347]"
            >
              <Shuffle className="h-4 w-4" />
              Generate Random
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <ImageDown className="h-4 w-4 text-[#E5C158]" />
              Download Palette PNG
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-50"
            >
              <Download className="h-4 w-4" />
              Download .TXT
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <canvas
              ref={swatchCanvasRef}
              width={480}
              height={150}
              className="w-full rounded-xl border border-slate-200"
            />
            <div className="mt-3 grid grid-cols-3 gap-2">
              {(['r', 'g', 'b'] as const).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setLocks((prev) => ({ ...prev, [ch]: !prev[ch] }))}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold ${
                    locks[ch]
                      ? 'border-[#0A1633] bg-[#0A1633] text-[#E5C158]'
                      : 'border-slate-300 bg-[#FAF8F3] text-[#0A1633]'
                  }`}
                >
                  {locks[ch] ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                  {ch.toUpperCase()}: {primary[ch]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#FAF8F3] px-4 py-3">
              <div>
                <p className="text-[11px] font-semibold text-slate-500">HEX Code</p>
                <p data-testid="color-hex" className="font-mono text-lg font-extrabold text-[#0A1633]">
                  {primaryMeta.hex}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('hex', primaryMeta.hex)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0A1633] hover:bg-slate-50"
              >
                {copiedLabel === 'hex' ? <Check className="h-3.5 w-3.5 text-[#16A34A]" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedLabel === 'hex' ? 'Copied' : 'Copy HEX'}
              </button>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#FAF8F3] px-4 py-3">
              <div>
                <p className="text-[11px] font-semibold text-slate-500">RGB</p>
                <p data-testid="color-rgb" className="font-mono text-base font-extrabold text-[#0A1633]">
                  {primaryMeta.rgb}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('rgb', primaryMeta.rgb)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0A1633] hover:bg-slate-50"
              >
                {copiedLabel === 'rgb' ? <Check className="h-3.5 w-3.5 text-[#16A34A]" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedLabel === 'rgb' ? 'Copied' : 'Copy RGB'}
              </button>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#FAF8F3] px-4 py-3">
              <div>
                <p className="text-[11px] font-semibold text-slate-500">HSL</p>
                <p data-testid="color-hsl" className="font-mono text-base font-extrabold text-[#0A1633]">
                  {primaryMeta.hsl}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('hsl', primaryMeta.hsl)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0A1633] hover:bg-slate-50"
              >
                {copiedLabel === 'hsl' ? <Check className="h-3.5 w-3.5 text-[#16A34A]" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedLabel === 'hsl' ? 'Copied' : 'Copy HSL'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">5-Color Crypto Palette (Canvas Exportable PNG)</h3>
        <canvas
          ref={paletteCanvasRef}
          width={600}
          height={140}
          className="w-full rounded-xl border border-slate-200"
        />
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-5">
          {paletteMeta.map((p, idx) => (
            <div key={`${p.hex}-${idx}`} className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-2.5 text-center">
              <p className="font-mono text-xs font-extrabold text-[#0A1633]">{p.hex}</p>
              <p className="mt-0.5 text-[10px] font-mono text-slate-500">{p.rgb}</p>
              <button
                type="button"
                onClick={() => handleCopy(`p-${idx}`, p.hex)}
                className="mt-1.5 w-full rounded-md border border-slate-300 bg-white py-1 text-[10px] font-bold text-[#0A1633] hover:bg-slate-50"
              >
                {copiedLabel === `p-${idx}` ? 'Copied' : 'Copy HEX'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
