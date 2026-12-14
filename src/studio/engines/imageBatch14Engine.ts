// Batch 14 — Real HTML5 Canvas & ImageData Artistic / Convolution / Geometric Effects Engine
// Pure client-side Canvas & ImageData pixel manipulation — zero CSS filters or fake previews.

import { getScaledDims } from './imageBatch11Engine';
import { hexToRgb } from './imageBatch13Engine';

export type MirrorHalfMode = 'none' | 'left-to-right' | 'right-to-left' | 'top-to-bottom' | 'bottom-to-top';

// ─── 1. Image Mirror / Flip Advanced ──────────────────────────────────────────
export function renderMirrorAdvancedToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    flipH: boolean;
    flipV: boolean;
    mirrorHalf: MirrorHalfMode;
    maxPreviewDim?: number;
  },
): { outWidth: number; outHeight: number } {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const { w, h } = opts.maxPreviewDim ? getScaledDims(nw, nh, opts.maxPreviewDim) : { w: nw, h: nh };

  // Step 1: render base H/V flipped image
  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = w;
  baseCanvas.height = h;
  const bCtx = baseCanvas.getContext('2d')!;
  bCtx.save();
  bCtx.translate(opts.flipH ? w : 0, opts.flipV ? h : 0);
  bCtx.scale(opts.flipH ? -1 : 1, opts.flipV ? -1 : 1);
  bCtx.drawImage(img, 0, 0, w, h);
  bCtx.restore();

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(baseCanvas, 0, 0, w, h);

  const halfW = Math.floor(w / 2);
  const halfH = Math.floor(h / 2);

  if (opts.mirrorHalf === 'left-to-right' && halfW > 0) {
    ctx.save();
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(baseCanvas, 0, 0, halfW, h, 0, 0, w - halfW, h);
    ctx.restore();
  } else if (opts.mirrorHalf === 'right-to-left' && halfW > 0) {
    const rightSrcW = w - halfW;
    ctx.save();
    ctx.translate(halfW, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(baseCanvas, halfW, 0, rightSrcW, h, 0, 0, halfW, h);
    ctx.restore();
  } else if (opts.mirrorHalf === 'top-to-bottom' && halfH > 0) {
    ctx.save();
    ctx.translate(0, h);
    ctx.scale(1, -1);
    ctx.drawImage(baseCanvas, 0, 0, w, halfH, 0, 0, w, h - halfH);
    ctx.restore();
  } else if (opts.mirrorHalf === 'bottom-to-top' && halfH > 0) {
    const botSrcH = h - halfH;
    ctx.save();
    ctx.translate(0, halfH);
    ctx.scale(1, -1);
    ctx.drawImage(baseCanvas, 0, halfH, w, botSrcH, 0, 0, w, halfH);
    ctx.restore();
  }

  return { outWidth: nw, outHeight: nh };
}

// ─── 2. Image Tilt-Shift (Real Multi-Pass Separable Blur + Smooth Focus Band) ─
function blurImageDataBox(src: Uint8ClampedArray, w: number, h: number, radius: number): Uint8ClampedArray {
  if (radius < 1) return new Uint8ClampedArray(src);
  const tmp = new Uint8ClampedArray(src.length);
  const out = new Uint8ClampedArray(src.length);
  const win = radius * 2 + 1;

  // Horizontal pass
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let k = -radius; k <= radius; k++) {
        const sx = x + k < 0 ? 0 : x + k >= w ? w - 1 : x + k;
        const idx = (y * w + sx) * 4;
        r += src[idx];
        g += src[idx + 1];
        b += src[idx + 2];
        a += src[idx + 3];
      }
      const oIdx = (y * w + x) * 4;
      tmp[oIdx] = Math.round(r / win);
      tmp[oIdx + 1] = Math.round(g / win);
      tmp[oIdx + 2] = Math.round(b / win);
      tmp[oIdx + 3] = Math.round(a / win);
    }
  }

  // Vertical pass
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let k = -radius; k <= radius; k++) {
        const sy = y + k < 0 ? 0 : y + k >= h ? h - 1 : y + k;
        const idx = (sy * w + x) * 4;
        r += tmp[idx];
        g += tmp[idx + 1];
        b += tmp[idx + 2];
        a += tmp[idx + 3];
      }
      const oIdx = (y * w + x) * 4;
      out[oIdx] = Math.round(r / win);
      out[oIdx + 1] = Math.round(g / win);
      out[oIdx + 2] = Math.round(b / win);
      out[oIdx + 3] = Math.round(a / win);
    }
  }
  return out;
}

export function renderTiltShiftToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    focusCenterPct: number; // 15..85
    focusBandPct: number; // 10..60
    blurStrength: number; // 2..16
    vibranceBoost: number; // 0..40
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

  const imgData = ctx.getImageData(0, 0, w, h);
  const orig = imgData.data;

  const rad = Math.max(1, Math.min(18, Math.round(opts.blurStrength * (w / Math.max(400, nw)) + 1)));
  // Two separable box-blur passes approximate clean Gaussian bokeh cleanly
  const pass1 = blurImageDataBox(orig, w, h, rad);
  const blurred = blurImageDataBox(pass1, w, h, Math.max(1, Math.round(rad * 0.8)));

  const centerY = (opts.focusCenterPct / 100) * h;
  const halfBand = ((opts.focusBandPct / 100) * h) / 2;
  const feather = Math.max(12, h * 0.22);
  const satMult = 1 + opts.vibranceBoost / 100;

  for (let y = 0; y < h; y++) {
    const dist = Math.abs(y - centerY);
    let blurFactor = 0;
    if (dist > halfBand) {
      const t = Math.min(1, (dist - halfBand) / feather);
      blurFactor = t * t * (3 - 2 * t);
    }
    const sharpFactor = 1 - blurFactor;

    let rowIdx = y * w * 4;
    for (let x = 0; x < w; x++) {
      let r = orig[rowIdx] * sharpFactor + blurred[rowIdx] * blurFactor;
      let g = orig[rowIdx + 1] * sharpFactor + blurred[rowIdx + 1] * blurFactor;
      let b = orig[rowIdx + 2] * sharpFactor + blurred[rowIdx + 2] * blurFactor;

      if (satMult !== 1) {
        const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        r = luma + (r - luma) * satMult;
        g = luma + (g - luma) * satMult;
        b = luma + (b - luma) * satMult;
      }

      orig[rowIdx] = r < 0 ? 0 : r > 255 ? 255 : Math.round(r);
      orig[rowIdx + 1] = g < 0 ? 0 : g > 255 ? 255 : Math.round(g);
      orig[rowIdx + 2] = b < 0 ? 0 : b > 255 ? 255 : Math.round(b);
      rowIdx += 4;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return { outWidth: nw, outHeight: nh };
}

// ─── 3. Image Duotone (Real 2-Color Gradient Mapping in ImageData) ───────────
export function renderDuotoneToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    darkColor: string;
    lightColor: string;
    contrastPct: number; // -40..+60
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

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const [dr, dg, db] = hexToRgb(opts.darkColor);
  const [lr, lg, lb] = hexToRgb(opts.lightColor);

  const cVal = Math.max(-80, Math.min(80, opts.contrastPct)) * 2.55;
  const cFactor = (259 * (cVal + 255)) / (255 * (259 - cVal));

  for (let i = 0; i < d.length; i += 4) {
    let luma = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    if (opts.contrastPct !== 0) {
      luma = cFactor * (luma - 128) + 128;
    }
    const t = Math.max(0, Math.min(1, luma / 255));
    d[i] = Math.round(dr + (lr - dr) * t);
    d[i + 1] = Math.round(dg + (lg - dg) * t);
    d[i + 2] = Math.round(db + (lb - db) * t);
  }

  ctx.putImageData(imgData, 0, 0);
  return { outWidth: nw, outHeight: nh };
}

// ─── 4. Image Posterize (Real 2..16 Level Channel Quantization) ───────────────
export function renderPosterizeToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    levels: number; // 2..16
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

  const lv = Math.max(2, Math.min(16, Math.round(opts.levels)));
  const step = 255 / (lv - 1);
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    d[i] = Math.round(Math.round((d[i] / 255) * (lv - 1)) * step);
    d[i + 1] = Math.round(Math.round((d[i + 1] / 255) * (lv - 1)) * step);
    d[i + 2] = Math.round(Math.round((d[i + 2] / 255) * (lv - 1)) * step);
  }

  ctx.putImageData(imgData, 0, 0);
  return { outWidth: nw, outHeight: nh };
}

// ─── 5. Image Solarize (Invert Channels Above Threshold) ──────────────────────
export function renderSolarizeToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    threshold: number; // 10..245
    strengthPct: number; // 0..100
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

  const thresh = Math.max(0, Math.min(255, Math.round(opts.threshold)));
  const mix = Math.max(0, Math.min(100, opts.strengthPct)) / 100;
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      const v = d[i + c];
      if (v > thresh) {
        const inv = 255 - v;
        d[i + c] = Math.round(v + (inv - v) * mix);
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return { outWidth: nw, outHeight: nh };
}

// ─── 6. Image Emboss (Real 3x3 Convolution Kernel) ────────────────────────────
export function renderEmbossToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    strengthPct: number; // 20..200
    grayscaleRelief: boolean;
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

  const src = ctx.getImageData(0, 0, w, h);
  const dst = ctx.createImageData(w, h);
  const s = src.data;
  const d = dst.data;

  const amt = Math.max(0.2, Math.min(2.2, opts.strengthPct / 100));

  // Classic 3x3 Emboss convolution kernel:
  // [-2*a, -1*a,  0  ]
  // [-1*a,  1,    1*a]
  // [ 0,    1*a,  2*a] + 128 offset in grayscale relief mode
  for (let y = 0; y < h; y++) {
    const y0 = y > 0 ? y - 1 : 0;
    const y2 = y < h - 1 ? y + 1 : h - 1;
    for (let x = 0; x < w; x++) {
      const x0 = x > 0 ? x - 1 : 0;
      const x2 = x < w - 1 ? x + 1 : w - 1;

      const idx = (y * w + x) * 4;
      const tl = (y0 * w + x0) * 4;
      const tc = (y0 * w + x) * 4;
      const ml = (y * w + x0) * 4;
      const mr = (y * w + x2) * 4;
      const bc = (y2 * w + x) * 4;
      const br = (y2 * w + x2) * 4;

      if (opts.grayscaleRelief) {
        const lum = (p: number) => 0.2126 * s[p] + 0.7152 * s[p + 1] + 0.0722 * s[p + 2];
        const delta =
          (-2 * lum(tl) - lum(tc) - lum(ml) + lum(mr) + lum(bc) + 2 * lum(br)) * amt;
        const val = Math.max(0, Math.min(255, Math.round(128 + delta)));
        d[idx] = val;
        d[idx + 1] = val;
        d[idx + 2] = val;
      } else {
        for (let c = 0; c < 3; c++) {
          const val =
            s[idx + c] +
            (-2 * s[tl + c] - s[tc + c] - s[ml + c] + s[mr + c] + s[bc + c] + 2 * s[br + c]) * amt;
          d[idx + c] = val < 0 ? 0 : val > 255 ? 255 : Math.round(val);
        }
      }
      d[idx + 3] = s[idx + 3];
    }
  }

  ctx.putImageData(dst, 0, 0);
  return { outWidth: nw, outHeight: nh };
}

// ─── 7. Image Edge Detector (True 3x3 Sobel Gx/Gy Gradient) ───────────────────
export type EdgeColorMode = 'white-on-black' | 'sketch-on-white' | 'color-edges';

export function renderSobelEdgeToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    threshold: number; // 0..180
    mode: EdgeColorMode;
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

  const src = ctx.getImageData(0, 0, w, h);
  const dst = ctx.createImageData(w, h);
  const s = src.data;
  const d = dst.data;

  // Precompute grayscale buffer for fast Sobel pass
  const lum = new Float32Array(w * h);
  for (let p = 0; p < w * h; p++) {
    const i = p * 4;
    lum[p] = 0.2126 * s[i] + 0.7152 * s[i + 1] + 0.0722 * s[i + 2];
  }

  const thresh = Math.max(0, Math.min(200, opts.threshold));

  for (let y = 0; y < h; y++) {
    const y0 = y > 0 ? y - 1 : 0;
    const y2 = y < h - 1 ? y + 1 : h - 1;
    for (let x = 0; x < w; x++) {
      const x0 = x > 0 ? x - 1 : 0;
      const x2 = x < w - 1 ? x + 1 : w - 1;

      const tl = lum[y0 * w + x0];
      const tc = lum[y0 * w + x];
      const tr = lum[y0 * w + x2];
      const ml = lum[y * w + x0];
      const mr = lum[y * w + x2];
      const bl = lum[y2 * w + x0];
      const bc = lum[y2 * w + x];
      const br = lum[y2 * w + x2];

      const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
      const mag = Math.sqrt(gx * gx + gy * gy);
      const val = mag < thresh ? 0 : Math.min(255, Math.round(mag));

      const idx = (y * w + x) * 4;
      if (opts.mode === 'sketch-on-white') {
        const inv = 255 - val;
        d[idx] = inv;
        d[idx + 1] = inv;
        d[idx + 2] = inv;
      } else if (opts.mode === 'color-edges') {
        const edgeRatio = val / 255;
        d[idx] = Math.round(s[idx] * edgeRatio);
        d[idx + 1] = Math.round(s[idx + 1] * edgeRatio);
        d[idx + 2] = Math.round(s[idx + 2] * edgeRatio);
      } else {
        d[idx] = val;
        d[idx + 1] = val;
        d[idx + 2] = val;
      }
      d[idx + 3] = s[idx + 3];
    }
  }

  ctx.putImageData(dst, 0, 0);
  return { outWidth: nw, outHeight: nh };
}

// ─── 8. Image Mosaic / Tile Effect ────────────────────────────────────────────
export function renderMosaicTilesToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    tileSize: number; // 8..64
    gap: number; // 0..10
    groutColor: string;
    roundedTiles: boolean;
    maxPreviewDim?: number;
  },
): { outWidth: number; outHeight: number } {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const { w, h } = opts.maxPreviewDim ? getScaledDims(nw, nh, opts.maxPreviewDim) : { w: nw, h: nh };
  const scale = w / Math.max(1, nw);

  // Sample pixel source cleanly at working dimensions
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = w;
  srcCanvas.height = h;
  const sCtx = srcCanvas.getContext('2d', { willReadFrequently: true })!;
  sCtx.drawImage(img, 0, 0, w, h);
  const srcData = sCtx.getImageData(0, 0, w, h).data;

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = opts.groutColor;
  ctx.fillRect(0, 0, w, h);

  const tilePx = Math.max(4, Math.round(opts.tileSize * scale));
  const gapPx = Math.max(0, Math.min(Math.floor(tilePx * 0.45), Math.round(opts.gap * scale)));

  for (let by = 0; by < h; by += tilePx) {
    const maxY = Math.min(h, by + tilePx);
    for (let bx = 0; bx < w; bx += tilePx) {
      const maxX = Math.min(w, bx + tilePx);
      let r = 0;
      let g = 0;
      let b = 0;
      let count = 0;
      for (let y = by; y < maxY; y++) {
        let idx = (y * w + bx) * 4;
        for (let x = bx; x < maxX; x++) {
          r += srcData[idx];
          g += srcData[idx + 1];
          b += srcData[idx + 2];
          count++;
          idx += 4;
        }
      }
      ctx.fillStyle = `rgb(${Math.round(r / count)},${Math.round(g / count)},${Math.round(b / count)})`;
      const drawW = Math.max(1, maxX - bx - gapPx);
      const drawH = Math.max(1, maxY - by - gapPx);
      const dx = bx + gapPx / 2;
      const dy = by + gapPx / 2;

      if (opts.roundedTiles && drawW >= 4 && drawH >= 4) {
        const rad = Math.min(6, Math.min(drawW, drawH) * 0.25);
        ctx.beginPath();
        ctx.moveTo(dx + rad, dy);
        ctx.lineTo(dx + drawW - rad, dy);
        ctx.quadraticCurveTo(dx + drawW, dy, dx + drawW, dy + rad);
        ctx.lineTo(dx + drawW, dy + drawH - rad);
        ctx.quadraticCurveTo(dx + drawW, dy + drawH, dx + drawW - rad, dy + drawH);
        ctx.lineTo(dx + rad, dy + drawH);
        ctx.quadraticCurveTo(dx, dy + drawH, dx, dy + drawH - rad);
        ctx.lineTo(dx, dy + rad);
        ctx.quadraticCurveTo(dx, dy, dx + rad, dy);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(dx, dy, drawW, drawH);
      }
    }
  }

  return { outWidth: nw, outHeight: nh };
}

// ─── 9. Image Kaleidoscope (Radial Symmetry Wedge Transform) ──────────────────
export function renderKaleidoscopeToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    segments: number; // 4..20 (even symmetry steps)
    rotationDeg: number; // 0..360
    zoomPct: number; // 80..200
    maxPreviewDim?: number;
  },
): { outWidth: number; outHeight: number } {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const { w, h } = opts.maxPreviewDim ? getScaledDims(nw, nh, opts.maxPreviewDim) : { w: nw, h: nh };

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0A1633';
  ctx.fillRect(0, 0, w, h);

  const segs = Math.max(4, Math.min(24, Math.round(opts.segments)));
  const wedgeAngle = (Math.PI * 2) / segs;
  const cx = w / 2;
  const cy = h / 2;
  const outerRadius = Math.hypot(cx, cy) + 2;
  const zoom = Math.max(0.6, Math.min(2.5, opts.zoomPct / 100));
  const rotRad = (opts.rotationDeg * Math.PI) / 180;

  // Source cover scaling so wedges have zero empty edges
  const baseScale = Math.max(w / Math.max(1, nw), h / Math.max(1, nh)) * zoom;
  const drawW = nw * baseScale;
  const drawH = nh * baseScale;

  for (let i = 0; i < segs; i++) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(i * wedgeAngle);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, outerRadius, -wedgeAngle / 2 - 0.004, wedgeAngle / 2 + 0.004);
    ctx.closePath();
    ctx.clip();

    if (i % 2 === 1) {
      ctx.scale(1, -1);
    }
    ctx.rotate(rotRad);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  }

  return { outWidth: nw, outHeight: nh };
}

// ─── 10. Image Glitch Effect (RGB Split + Scanlines + Seeded Slice Offset) ───
export function renderGlitchToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    rgbShiftPx: number; // 0..45
    sliceAmount: number; // 0..30
    scanlinePct: number; // 0..80
    seed: number;
    maxPreviewDim?: number;
  },
): { outWidth: number; outHeight: number } {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const { w, h } = opts.maxPreviewDim ? getScaledDims(nw, nh, opts.maxPreviewDim) : { w: nw, h: nh };
  const scale = w / Math.max(1, nw);

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);

  const src = ctx.getImageData(0, 0, w, h);
  const dst = ctx.createImageData(w, h);
  const s = src.data;
  const d = dst.data;

  // Deterministic PRNG from seed
  let state = (opts.seed + 1337) >>> 0;
  const rand = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };

  // Precompute horizontal row displacement array
  const rowShift = new Int32Array(h);
  const maxSliceShift = Math.round(opts.sliceAmount * 2.2 * scale);
  if (maxSliceShift > 0) {
    const sliceBands = Math.min(18, Math.max(3, Math.round(opts.sliceAmount * 0.6)));
    for (let b = 0; b < sliceBands; b++) {
      const yStart = Math.floor(rand() * h);
      const bandH = Math.max(2, Math.floor((rand() * 0.06 + 0.01) * h));
      const offset = Math.round((rand() * 2 - 1) * maxSliceShift);
      for (let y = yStart; y < Math.min(h, yStart + bandH); y++) {
        rowShift[y] = offset;
      }
    }
  }

  const rgbPx = Math.round(opts.rgbShiftPx * scale);
  const scanFactor = 1 - Math.max(0, Math.min(85, opts.scanlinePct)) / 100;

  for (let y = 0; y < h; y++) {
    const shift = rowShift[y];
    const isScan = opts.scanlinePct > 0 && y % 3 === 0;
    const lineMult = isScan ? scanFactor : 1;

    for (let x = 0; x < w; x++) {
      const baseX = (x + shift + w * 4) % w;
      const rx = (baseX - rgbPx + w * 4) % w;
      const bx = (baseX + rgbPx + w * 4) % w;

      const rIdx = (y * w + rx) * 4;
      const gIdx = (y * w + baseX) * 4;
      const bIdx = (y * w + bx) * 4;
      const oIdx = (y * w + x) * 4;

      d[oIdx] = Math.round(s[rIdx] * lineMult);
      d[oIdx + 1] = Math.round(s[gIdx + 1] * lineMult);
      d[oIdx + 2] = Math.round(s[bIdx + 2] * lineMult);
      d[oIdx + 3] = s[gIdx + 3];
    }
  }

  ctx.putImageData(dst, 0, 0);
  return { outWidth: nw, outHeight: nh };
}
