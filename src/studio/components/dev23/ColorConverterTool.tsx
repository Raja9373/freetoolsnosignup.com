import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { downloadTxtFile } from './dev23Export';

interface Rgb {
  r: number;
  g: number;
  b: number;
}

interface Hsl {
  h: number;
  s: number;
  l: number;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function parseHex(raw: string): Rgb | null {
  const clean = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return {
      r: parseInt(clean[0] + clean[0], 16),
      g: parseInt(clean[1] + clean[1], 16),
      b: parseInt(clean[2] + clean[2], 16),
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }
  return null;
}

function rgbToHex({ r, g, b }: Rgb): string {
  const toHex = (v: number) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function rgbToHsl({ r, g, b }: Rgb): Hsl {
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
    h *= 60;
  }

  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToRgb({ h, s, l }: Hsl): Rgb {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;

  if (hn < 60) [r1, g1, b1] = [c, x, 0];
  else if (hn < 120) [r1, g1, b1] = [x, c, 0];
  else if (hn < 180) [r1, g1, b1] = [0, c, x];
  else if (hn < 240) [r1, g1, b1] = [0, x, c];
  else if (hn < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];

  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

function relativeLuminance({ r, g, b }: Rgb): number {
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrastRatio(a: Rgb, b: Rgb): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

export const ColorConverterTool: React.FC = () => {
  const [hexInput, setHexInput] = useState('#0A1633');
  const [rgb, setRgb] = useState<Rgb>({ r: 10, g: 22, b: 51 });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const hexClean = useMemo(() => rgbToHex(rgb), [rgb]);
  const hsl = useMemo(() => rgbToHsl(rgb), [rgb]);
  const rgbString = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslString = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;

  const contrastWhite = useMemo(() => contrastRatio(rgb, { r: 255, g: 255, b: 255 }), [rgb]);
  const contrastBlack = useMemo(() => contrastRatio(rgb, { r: 0, g: 0, b: 0 }), [rgb]);

  const swatches = useMemo(() => {
    const makeSwatch = (label: string, hueOffset: number, lightOffset = 0) => {
      const nextHsl: Hsl = {
        h: (hsl.h + hueOffset + 360) % 360,
        s: hsl.s,
        l: clamp(hsl.l + lightOffset, 8, 92),
      };
      const nextRgb = hslToRgb(nextHsl);
      return { label, hex: rgbToHex(nextRgb), rgb: nextRgb };
    };
    return [
      { label: 'Base', hex: hexClean, rgb },
      makeSwatch('Complementary (+180°)', 180),
      makeSwatch('Analogous (-30°)', -30),
      makeSwatch('Analogous (+30°)', 30),
      makeSwatch('Light Tint (+25% L)', 0, 25),
    ];
  }, [hsl, hexClean, rgb]);

  useEffect(() => {
    setCopiedKey(null);
  }, [hexClean]);

  const handleHexChange = (value: string) => {
    setHexInput(value);
    const parsed = parseHex(value);
    if (parsed) setRgb(parsed);
  };

  const handleRgbChannel = (channel: keyof Rgb, raw: string) => {
    const val = clamp(Number(raw) || 0, 0, 255);
    const next = { ...rgb, [channel]: val };
    setRgb(next);
    setHexInput(rgbToHex(next));
  };

  const handleHslChannel = (channel: keyof Hsl, raw: string) => {
    const max = channel === 'h' ? 360 : 100;
    const val = clamp(Number(raw) || 0, 0, max);
    const nextHsl = { ...hsl, [channel]: val };
    const nextRgb = hslToRgb(nextHsl);
    setRgb(nextRgb);
    setHexInput(rgbToHex(nextRgb));
  };

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
    } catch {
      setCopiedKey(null);
    }
  };

  const handleDownload = () => {
    const content = [
      '=== COLOR CONVERTER & PALETTE REPORT ===',
      `HEX: ${hexClean}`,
      `RGB: ${rgbString}`,
      `HSL: ${hslString}`,
      `Contrast vs White (#FFFFFF): ${contrastWhite.toFixed(2)}:1 (${contrastWhite >= 4.5 ? 'WCAG AA Pass' : 'Fail AA'})`,
      `Contrast vs Black (#000000): ${contrastBlack.toFixed(2)}:1 (${contrastBlack >= 4.5 ? 'WCAG AA Pass' : 'Fail AA'})`,
      '',
      'Palette Swatches:',
      ...swatches.map((s) => `- ${s.label}: ${s.hex} (rgb(${s.rgb.r}, ${s.rgb.g}, ${s.rgb.b}))`),
    ].join('\n');
    downloadTxtFile(`color-${hexClean.slice(1).toLowerCase()}.txt`, content);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Live Swatch + Picker */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        <div className="rounded-xl border border-[#0A1633]/15 overflow-hidden flex flex-col">
          <svg viewBox="0 0 200 90" preserveAspectRatio="none" className="w-full h-28" role="img" aria-label={`Color preview ${hexClean}`}>
            <rect x="0" y="0" width="200" height="90" fill={hexClean} />
          </svg>
          <div className="p-3 bg-[#FAF8F3] flex items-center justify-between gap-2">
            <span className="font-mono text-sm font-extrabold text-[#0A1633]">{hexClean}</span>
            <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7C3AED] cursor-pointer">
              <span>Pick Color</span>
              <input
                type="color"
                aria-label="Color Picker"
                value={hexClean}
                onChange={(e) => handleHexChange(e.target.value)}
                className="w-7 h-7 rounded cursor-pointer border border-[#0A1633]/20"
              />
            </label>
          </div>
        </div>

        {/* Contrast vs White & Black */}
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 flex flex-col justify-between">
          <p className="text-xs font-bold text-[#0A1633]/70">WCAG Contrast vs White (#FFFFFF)</p>
          <p data-testid="contrast-white" className="text-3xl font-extrabold text-[#0A1633] tabular-nums">
            {contrastWhite.toFixed(2)}:1
          </p>
          <p className={`text-xs font-bold ${contrastWhite >= 4.5 ? 'text-[#16A34A]' : 'text-amber-700'}`}>
            {contrastWhite >= 7 ? 'AAA + AA Pass' : contrastWhite >= 4.5 ? 'AA Normal Pass' : 'Below AA (4.5:1)'}
          </p>
        </div>

        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 flex flex-col justify-between">
          <p className="text-xs font-bold text-[#0A1633]/70">WCAG Contrast vs Black (#000000)</p>
          <p data-testid="contrast-black" className="text-3xl font-extrabold text-[#0A1633] tabular-nums">
            {contrastBlack.toFixed(2)}:1
          </p>
          <p className={`text-xs font-bold ${contrastBlack >= 4.5 ? 'text-[#16A34A]' : 'text-amber-700'}`}>
            {contrastBlack >= 7 ? 'AAA + AA Pass' : contrastBlack >= 4.5 ? 'AA Normal Pass' : 'Below AA (4.5:1)'}
          </p>
        </div>
      </div>

      {/* HEX / RGB / HSL Two-Way Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0A1633]">HEX</span>
            <button
              type="button"
              onClick={() => void handleCopy('hex', hexClean)}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#7C3AED] cursor-pointer"
            >
              {copiedKey === 'hex' ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'hex' ? 'Copied' : 'Copy HEX'}</span>
            </button>
          </div>
          <input
            type="text"
            aria-label="HEX Color Input"
            data-testid="color-hex"
            value={hexInput}
            onChange={(e) => handleHexChange(e.target.value)}
            placeholder="#0A1633"
            spellCheck={false}
            className="w-full px-3 py-2.5 rounded-lg border border-[#0A1633]/20 bg-white font-mono text-sm font-bold text-[#0A1633]"
          />
        </div>

        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0A1633]">RGB</span>
            <button
              type="button"
              onClick={() => void handleCopy('rgb', rgbString)}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#7C3AED] cursor-pointer"
            >
              {copiedKey === 'rgb' ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'rgb' ? 'Copied' : 'Copy RGB'}</span>
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['r', 'g', 'b'] as const).map((ch) => (
              <input
                key={ch}
                type="number"
                min={0}
                max={255}
                aria-label={`RGB ${ch.toUpperCase()}`}
                value={rgb[ch]}
                onChange={(e) => handleRgbChannel(ch, e.target.value)}
                className="w-full px-2 py-2 rounded-lg border border-[#0A1633]/20 bg-white font-mono text-xs text-center font-bold text-[#0A1633] tabular-nums"
              />
            ))}
          </div>
          <p data-testid="color-rgb" className="font-mono text-xs text-[#0A1633]/80">
            {rgbString}
          </p>
        </div>

        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0A1633]">HSL</span>
            <button
              type="button"
              onClick={() => void handleCopy('hsl', hslString)}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#7C3AED] cursor-pointer"
            >
              {copiedKey === 'hsl' ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'hsl' ? 'Copied' : 'Copy HSL'}</span>
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['h', 's', 'l'] as const).map((ch) => (
              <input
                key={ch}
                type="number"
                min={0}
                max={ch === 'h' ? 360 : 100}
                aria-label={`HSL ${ch.toUpperCase()}`}
                value={hsl[ch]}
                onChange={(e) => handleHslChannel(ch, e.target.value)}
                className="w-full px-2 py-2 rounded-lg border border-[#0A1633]/20 bg-white font-mono text-xs text-center font-bold text-[#0A1633] tabular-nums"
              />
            ))}
          </div>
          <p data-testid="color-hsl" className="font-mono text-xs text-[#0A1633]/80">
            {hslString}
          </p>
        </div>
      </div>

      {/* Palette Swatches */}
      <div className="space-y-2">
        <p className="text-sm font-bold text-[#0A1633]">Complementary &amp; Analogous Palette Swatches</p>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {swatches.map((swatch) => (
            <button
              key={swatch.label}
              type="button"
              onClick={() => handleHexChange(swatch.hex)}
              className="rounded-xl border border-[#0A1633]/15 overflow-hidden text-left hover:border-[#7C3AED] cursor-pointer bg-white"
            >
              <svg viewBox="0 0 100 44" preserveAspectRatio="none" className="w-full h-12" aria-hidden="true">
                <rect x="0" y="0" width="100" height="44" fill={swatch.hex} />
              </svg>
              <div className="p-2.5 space-y-0.5">
                <p className="text-[11px] text-[#0A1633]/65 font-semibold truncate">{swatch.label}</p>
                <p className="font-mono text-xs font-extrabold text-[#0A1633]">{swatch.hex}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy('all', `${hexClean} | ${rgbString} | ${hslString}`)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copiedKey === 'all' ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copiedKey === 'all' ? 'All Formats Copied' : 'Copy All Formats'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .txt</span>
        </button>
      </div>
    </div>
  );
};
