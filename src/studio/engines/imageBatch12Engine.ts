// Batch 12 — Real HTML5 Canvas & ImageData Pixel Processing Engine
// Zero CSS-only filters or fake overlays — every pixel transformation renders to Canvas ImageData for real download.

import { getScaledDims } from './imageBatch11Engine';

export type ExportImageFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export type WatermarkPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center-left'
  | 'center'
  | 'center-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'
  | 'tile';

export interface WatermarkOptions {
  text: string;
  position: WatermarkPosition;
  opacityPct: number; // 5..100
  fontSize: number; // 12..140 (in full-res px)
  color: string;
  angleDeg: number; // -45..+45
  bold: boolean;
  outline: boolean;
  maxPreviewDim?: number;
}

// ─── 5. Image Watermark ───────────────────────────────────────────────────────
export function renderWatermarkToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: WatermarkOptions,
): { outWidth: number; outHeight: number } {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const { w, h } = opts.maxPreviewDim ? getScaledDims(nw, nh, opts.maxPreviewDim) : { w: nw, h: nh };
  const scale = w / Math.max(1, nw);

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const label = opts.text.trim();
  if (!label) return { outWidth: nw, outHeight: nh };

  const scaledFontSize = Math.max(10, Math.round(opts.fontSize * scale));
  const alpha = Math.max(0.05, Math.min(1, opts.opacityPct / 100));
  const rad = (opts.angleDeg * Math.PI) / 180;
  const pad = Math.max(14, Math.round(scaledFontSize * 0.8));

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${opts.bold ? '800' : '600'} ${scaledFontSize}px "Plus Jakarta Sans", Inter, system-ui, sans-serif`;
  ctx.fillStyle = opts.color;
  ctx.strokeStyle = opts.color.toLowerCase() === '#0a1633' || opts.color.toLowerCase() === '#000000'
    ? 'rgba(255,255,255,0.85)'
    : 'rgba(10,22,51,0.75)';
  ctx.lineWidth = Math.max(2, Math.round(scaledFontSize * 0.08));
  ctx.lineJoin = 'round';

  const drawLabelAt = (cx: number, cy: number, align: CanvasTextAlign, baseline: CanvasTextBaseline) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rad);
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    if (opts.outline) {
      ctx.strokeText(label, 0, 0);
    }
    ctx.fillText(label, 0, 0);
    ctx.restore();
  };

  if (opts.position === 'tile') {
    const metrics = ctx.measureText(label);
    const stepX = Math.max(scaledFontSize * 3.5, Math.round(metrics.width + scaledFontSize * 1.8));
    const stepY = Math.max(scaledFontSize * 2.8, Math.round(scaledFontSize * 3.2));
    for (let y = -h * 0.25; y <= h * 1.25; y += stepY) {
      const rowShift = Math.round(y / stepY) % 2 === 0 ? 0 : stepX * 0.5;
      for (let x = -w * 0.25; x <= w * 1.25; x += stepX) {
        drawLabelAt(x + rowShift, y, 'center', 'middle');
      }
    }
  } else {
    const xMap: Record<string, { x: number; align: CanvasTextAlign }> = {
      left: { x: pad, align: 'left' },
      center: { x: w / 2, align: 'center' },
      right: { x: w - pad, align: 'right' },
    };
    const yMap: Record<string, { y: number; baseline: CanvasTextBaseline }> = {
      top: { y: pad, baseline: 'top' },
      center: { y: h / 2, baseline: 'middle' },
      bottom: { y: h - pad, baseline: 'bottom' },
    };

    let rowKey = 'center';
    let colKey = 'center';
    if (opts.position !== 'center') {
      const parts = opts.position.split('-');
      rowKey = parts[0] || 'center';
      colKey = parts[1] || 'center';
    }
    const xCfg = xMap[colKey] || xMap.center;
    const yCfg = yMap[rowKey] || yMap.center;

    // When rotated around edge anchor, measure text center offset cleanly so text stays in-bounds
    if (opts.angleDeg !== 0 && opts.position !== 'center') {
      const metrics = ctx.measureText(label);
      const halfW = metrics.width / 2;
      const halfH = scaledFontSize / 2;
      const centerX = colKey === 'left' ? pad + halfW : colKey === 'right' ? w - pad - halfW : w / 2;
      const centerY = rowKey === 'top' ? pad + halfH : rowKey === 'bottom' ? h - pad - halfH : h / 2;
      drawLabelAt(centerX, centerY, 'center', 'middle');
    } else {
      drawLabelAt(xCfg.x, yCfg.y, xCfg.align, yCfg.baseline);
    }
  }

  ctx.restore();
  return { outWidth: nw, outHeight: nh };
}

// ─── 6. Image Opacity (Real RGBA Alpha Channel Pixel Scaling) ─────────────────
export function renderOpacityToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opacityPct: number, // 0..100
  maxPreviewDim?: number,
): { outWidth: number; outHeight: number; alphaByte: number } {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const { w, h } = maxPreviewDim ? getScaledDims(nw, nh, maxPreviewDim) : { w: nw, h: nh };

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const alphaScale = Math.max(0, Math.min(100, opacityPct)) / 100;
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  for (let i = 3; i < d.length; i += 4) {
    d[i] = Math.max(0, Math.min(255, Math.round(d[i] * alphaScale)));
  }
  ctx.putImageData(imgData, 0, 0);

  return {
    outWidth: nw,
    outHeight: nh,
    alphaByte: Math.round(255 * alphaScale),
  };
}

// ─── 7. Image Hue / Saturation (Direct Per-Pixel RGB <-> HSL in ImageData) ─────
function hue2rgb(p: number, q: number, t: number): number {
  let tt = t;
  if (tt < 0) tt += 1;
  if (tt > 1) tt -= 1;
  if (tt < 1 / 6) return p + (q - p) * 6 * tt;
  if (tt < 1 / 2) return q;
  if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
  return p;
}

export function renderHueSaturationToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    hueDeg: number; // -180..+180
    saturationPct: number; // 0..200 (100 neutral)
    lightnessOffset: number; // -50..+50 (0 neutral)
    maxPreviewDim?: number;
  },
): { outWidth: number; outHeight: number } {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const { w, h } = opts.maxPreviewDim ? getScaledDims(nw, nh, opts.maxPreviewDim) : { w: nw, h: nh };

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);

  const hueShift = ((opts.hueDeg % 360) + 360) % 360 / 360; // normalized 0..1
  const satMult = Math.max(0, Math.min(200, opts.saturationPct)) / 100;
  const lightShift = Math.max(-50, Math.min(50, opts.lightnessOffset)) / 100;

  if (opts.hueDeg === 0 && opts.saturationPct === 100 && opts.lightnessOffset === 0) {
    return { outWidth: nw, outHeight: nh };
  }

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / 255;
    const g = d[i + 1] / 255;
    const b = d[i + 2] / 255;

    const max = r > g ? (r > b ? r : b) : (g > b ? g : b);
    const min = r < g ? (r < b ? r : b) : (g < b ? g : b);
    let hVal = 0;
    let sVal = 0;
    let lVal = (max + min) / 2;

    if (max !== min) {
      const delta = max - min;
      sVal = lVal > 0.5 ? delta / (2 - max - min) : delta / (max + min);
      if (max === r) {
        hVal = (g - b) / delta + (g < b ? 6 : 0);
      } else if (max === g) {
        hVal = (b - r) / delta + 2;
      } else {
        hVal = (r - g) / delta + 4;
      }
      hVal /= 6;
    }

    // Apply Hue shift, Saturation multiplier, Lightness offset
    hVal = (hVal + hueShift) % 1;
    if (hVal < 0) hVal += 1;
    sVal = Math.max(0, Math.min(1, sVal * satMult));
    lVal = Math.max(0, Math.min(1, lVal + lightShift));

    let nr: number;
    let ng: number;
    let nb: number;
    if (sVal === 0) {
      nr = ng = nb = lVal;
    } else {
      const q = lVal < 0.5 ? lVal * (1 + sVal) : lVal + sVal - lVal * sVal;
      const p = 2 * lVal - q;
      nr = hue2rgb(p, q, hVal + 1 / 3);
      ng = hue2rgb(p, q, hVal);
      nb = hue2rgb(p, q, hVal - 1 / 3);
    }

    d[i] = Math.round(nr * 255);
    d[i + 1] = Math.round(ng * 255);
    d[i + 2] = Math.round(nb * 255);
  }

  ctx.putImageData(imgData, 0, 0);
  return { outWidth: nw, outHeight: nh };
}

// ─── 8. Image Invert Colors (True 255 - RGB Pixel Inversion) ──────────────────
export type InvertChannelMode = 'all' | 'red' | 'green' | 'blue' | 'rg' | 'rb' | 'gb';

export function renderInvertColorsToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    strengthPct: number; // 0..100 (default 100 -> 255 - C)
    channelMode: InvertChannelMode;
    maxPreviewDim?: number;
  },
): { outWidth: number; outHeight: number } {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const { w, h } = opts.maxPreviewDim ? getScaledDims(nw, nh, opts.maxPreviewDim) : { w: nw, h: nh };

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);

  const mix = Math.max(0, Math.min(100, opts.strengthPct)) / 100;
  if (mix <= 0) return { outWidth: nw, outHeight: nh };

  const invR = opts.channelMode === 'all' || opts.channelMode === 'red' || opts.channelMode === 'rg' || opts.channelMode === 'rb';
  const invG = opts.channelMode === 'all' || opts.channelMode === 'green' || opts.channelMode === 'rg' || opts.channelMode === 'gb';
  const invB = opts.channelMode === 'all' || opts.channelMode === 'blue' || opts.channelMode === 'rb' || opts.channelMode === 'gb';

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    if (invR) {
      const r = d[i];
      d[i] = Math.round(r + (255 - 2 * r) * mix);
    }
    if (invG) {
      const g = d[i + 1];
      d[i + 1] = Math.round(g + (255 - 2 * g) * mix);
    }
    if (invB) {
      const b = d[i + 2];
      d[i + 2] = Math.round(b + (255 - 2 * b) * mix);
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return { outWidth: nw, outHeight: nh };
}

// ─── 9. Image Pixelate (Real Block-Averaged Mosaic in ImageData) ───────────────
export function renderPixelatedToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    pixelSize: number; // 2..80 in full-resolution pixels
    gridLines?: boolean;
    maxPreviewDim?: number;
  },
): { outWidth: number; outHeight: number; blockCountX: number; blockCountY: number } {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const { w, h } = opts.maxPreviewDim ? getScaledDims(nw, nh, opts.maxPreviewDim) : { w: nw, h: nh };
  const scale = w / Math.max(1, nw);

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);

  const fullBlock = Math.max(2, Math.min(100, Math.round(opts.pixelSize)));
  const bs = Math.max(2, Math.round(fullBlock * scale));

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  for (let by = 0; by < h; by += bs) {
    const maxY = Math.min(h, by + bs);
    for (let bx = 0; bx < w; bx += bs) {
      const maxX = Math.min(w, bx + bs);
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      let sumA = 0;
      let count = 0;

      for (let y = by; y < maxY; y++) {
        let rowOffset = (y * w + bx) * 4;
        for (let x = bx; x < maxX; x++) {
          sumR += d[rowOffset];
          sumG += d[rowOffset + 1];
          sumB += d[rowOffset + 2];
          sumA += d[rowOffset + 3];
          count++;
          rowOffset += 4;
        }
      }

      const avgR = Math.round(sumR / count);
      const avgG = Math.round(sumG / count);
      const avgB = Math.round(sumB / count);
      const avgA = Math.round(sumA / count);

      for (let y = by; y < maxY; y++) {
        let rowOffset = (y * w + bx) * 4;
        for (let x = bx; x < maxX; x++) {
          d[rowOffset] = avgR;
          d[rowOffset + 1] = avgG;
          d[rowOffset + 2] = avgB;
          d[rowOffset + 3] = avgA;
          rowOffset += 4;
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  if (opts.gridLines && bs >= 6) {
    ctx.save();
    ctx.strokeStyle = 'rgba(10, 22, 51, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = bs; x < w; x += bs) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = bs; y < h; y += bs) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();
    ctx.restore();
  }

  return {
    outWidth: nw,
    outHeight: nh,
    blockCountX: Math.ceil(nw / fullBlock),
    blockCountY: Math.ceil(nh / fullBlock),
  };
}

// ─── 10. Image Vignette (Direct Elliptical Radial Falloff in ImageData) ────────
function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [r || 0, g || 0, b || 0];
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [Number.isFinite(r) ? r : 0, Number.isFinite(g) ? g : 0, Number.isFinite(b) ? b : 0];
}

export function renderVignetteToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    strengthPct: number; // 0..100
    radiusPct: number; // 15..85
    featherPct: number; // 15..85
    tintHex: string; // e.g. '#000000', '#0A1633', '#2A160B', '#FFFFFF'
    maxPreviewDim?: number;
  },
): { outWidth: number; outHeight: number } {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const { w, h } = opts.maxPreviewDim ? getScaledDims(nw, nh, opts.maxPreviewDim) : { w: nw, h: nh };

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);

  const strength = Math.max(0, Math.min(100, opts.strengthPct)) / 100;
  if (strength <= 0) return { outWidth: nw, outHeight: nh };

  const [tr, tg, tb] = hexToRgbTuple(opts.tintHex);
  const cx = w / 2;
  const cy = h / 2;
  const rx = Math.max(1, w / 2);
  const ry = Math.max(1, h / 2);

  // Corner normalized elliptical distance is ~1.414
  const inner = (Math.max(10, Math.min(90, opts.radiusPct)) / 100) * 1.15;
  const span = Math.max(0.15, (opts.featherPct / 100) * 1.1);
  const outer = inner + span;

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  for (let y = 0; y < h; y++) {
    const dy = (y - cy) / ry;
    const dy2 = dy * dy;
    let rowIdx = y * w * 4;
    for (let x = 0; x < w; x++) {
      const dx = (x - cx) / rx;
      const dist = Math.sqrt(dx * dx + dy2);

      if (dist > inner) {
        const norm = Math.min(1, (dist - inner) / (outer - inner));
        // Smoothstep curve for natural optical lens falloff
        const smooth = norm * norm * (3 - 2 * norm);
        const factor = smooth * strength;
        const keep = 1 - factor;
        d[rowIdx] = Math.round(d[rowIdx] * keep + tr * factor);
        d[rowIdx + 1] = Math.round(d[rowIdx + 1] * keep + tg * factor);
        d[rowIdx + 2] = Math.round(d[rowIdx + 2] * keep + tb * factor);
      }
      rowIdx += 4;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return { outWidth: nw, outHeight: nh };
}
