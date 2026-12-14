// Batch 15 — Real HTML5 Canvas & ImageData Artistic / Film / LUT Pixel Engine
// Pure client-side Canvas & ImageData processing — zero CSS-only filters or fake previews.

import { getScaledDims } from './imageBatch11Engine';
import { hexToRgb } from './imageBatch13Engine';

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
}

function makeSeededRng(seed: number): () => number {
  let state = (seed + 98765) >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// Fast O(W*H) sliding-window separable box blur (horizontal + vertical)
function fastBoxBlurRgba(src: Uint8ClampedArray, w: number, h: number, radius: number): Uint8ClampedArray {
  if (radius < 1) return new Uint8ClampedArray(src);
  const r = Math.max(1, Math.round(radius));
  const tmp = new Uint8ClampedArray(src.length);
  const out = new Uint8ClampedArray(src.length);
  const win = r * 2 + 1;

  for (let y = 0; y < h; y++) {
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let sumA = 0;
    for (let k = -r; k <= r; k++) {
      const sx = k < 0 ? 0 : k >= w ? w - 1 : k;
      const idx = (y * w + sx) * 4;
      sumR += src[idx];
      sumG += src[idx + 1];
      sumB += src[idx + 2];
      sumA += src[idx + 3];
    }
    for (let x = 0; x < w; x++) {
      const oIdx = (y * w + x) * 4;
      tmp[oIdx] = Math.round(sumR / win);
      tmp[oIdx + 1] = Math.round(sumG / win);
      tmp[oIdx + 2] = Math.round(sumB / win);
      tmp[oIdx + 3] = Math.round(sumA / win);

      const outX = x - r < 0 ? 0 : x - r;
      const inX = x + r + 1 >= w ? w - 1 : x + r + 1;
      const outIdx = (y * w + outX) * 4;
      const inIdx = (y * w + inX) * 4;
      sumR += src[inIdx] - src[outIdx];
      sumG += src[inIdx + 1] - src[outIdx + 1];
      sumB += src[inIdx + 2] - src[outIdx + 2];
      sumA += src[inIdx + 3] - src[outIdx + 3];
    }
  }

  for (let x = 0; x < w; x++) {
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let sumA = 0;
    for (let k = -r; k <= r; k++) {
      const sy = k < 0 ? 0 : k >= h ? h - 1 : k;
      const idx = (sy * w + x) * 4;
      sumR += tmp[idx];
      sumG += tmp[idx + 1];
      sumB += tmp[idx + 2];
      sumA += tmp[idx + 3];
    }
    for (let y = 0; y < h; y++) {
      const oIdx = (y * w + x) * 4;
      out[oIdx] = Math.round(sumR / win);
      out[oIdx + 1] = Math.round(sumG / win);
      out[oIdx + 2] = Math.round(sumB / win);
      out[oIdx + 3] = Math.round(sumA / win);

      const outY = y - r < 0 ? 0 : y - r;
      const inY = y + r + 1 >= h ? h - 1 : y + r + 1;
      const outIdx = (outY * w + x) * 4;
      const inIdx = (inY * w + x) * 4;
      sumR += tmp[inIdx] - tmp[outIdx];
      sumG += tmp[inIdx + 1] - tmp[outIdx + 1];
      sumB += tmp[inIdx + 2] - tmp[outIdx + 2];
      sumA += tmp[inIdx + 3] - tmp[outIdx + 3];
    }
  }
  return out;
}

// Compute Sobel gradient magnitude [0..255] on luminance array
function computeSobelMagnitude(data: Uint8ClampedArray, w: number, h: number): Float32Array {
  const lum = new Float32Array(w * h);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    lum[p] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }
  const mag = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const tl = lum[(y - 1) * w + (x - 1)];
      const tc = lum[(y - 1) * w + x];
      const tr = lum[(y - 1) * w + (x + 1)];
      const ml = lum[y * w + (x - 1)];
      const mr = lum[y * w + (x + 1)];
      const bl = lum[(y + 1) * w + (x - 1)];
      const bc = lum[(y + 1) * w + x];
      const br = lum[(y + 1) * w + (x + 1)];

      const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
      mag[y * w + x] = Math.min(255, Math.sqrt(gx * gx + gy * gy) * 0.55);
    }
  }
  return mag;
}

// ─── 1. Image Black & White Film ──────────────────────────────────────────────
export type BwFilmPreset = 'tri-x' | 'ilford-hp5' | 'silver-soft';

export function renderBlackWhiteFilmToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    preset: BwFilmPreset;
    contrastPct: number; // 0..100
    grainAmount: number; // 0..60
    vignettePct: number; // 0..80
    seed?: number;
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

  // Channel weights emulate physical film stocks
  const weights =
    opts.preset === 'tri-x'
      ? [0.36, 0.54, 0.1]
      : opts.preset === 'ilford-hp5'
      ? [0.28, 0.59, 0.13]
      : [0.3, 0.56, 0.14];

  const cFactor = 1 + (opts.contrastPct / 100) * 1.4;
  const shadowLift = opts.preset === 'silver-soft' ? 12 : 4;
  const cx = w / 2;
  const cy = h / 2;
  const maxDist = Math.hypot(cx, cy) || 1;
  const vigStrength = Math.max(0, Math.min(0.85, opts.vignettePct / 100));
  const rand = makeSeededRng(opts.seed ?? 42);
  const grainScale = opts.grainAmount * 1.15;

  for (let y = 0; y < h; y++) {
    const dy = y - cy;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      let lum = d[i] * weights[0] + d[i + 1] * weights[1] + d[i + 2] * weights[2];

      // S-curve contrast around midpoint 128
      const norm = lum / 255;
      const sCurve = norm * norm * (3 - 2 * norm);
      lum = (lum - 128) * cFactor + 128;
      lum = lum * 0.72 + sCurve * 255 * 0.28;
      lum = shadowLift + (lum / 255) * (255 - shadowLift * 1.2);

      // Vignette falloff
      if (vigStrength > 0) {
        const distNorm = Math.hypot(x - cx, dy) / maxDist;
        const falloff = Math.max(0, (distNorm - 0.35) / 0.65);
        lum *= 1 - vigStrength * falloff * falloff;
      }

      // Organic seeded silver halide grain
      if (grainScale > 0) {
        const noise = (rand() + rand() - 1) * grainScale;
        lum += noise;
      }

      const v = clampByte(lum);
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return { outWidth: nw, outHeight: nh };
}

// ─── 2. Image Vintage / Retro ─────────────────────────────────────────────────
export type VintagePreset = 'kodachrome' | 'polaroid' | 'disposable' | 'amber-matte';

export function renderVintageRetroToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    preset: VintagePreset;
    strengthPct: number; // 0..100
    fadePct: number; // 0..50
    lightLeakPct: number; // 0..100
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
  const str = Math.max(0, Math.min(1, opts.strengthPct / 100));
  const fadeFloor = (opts.fadePct / 100) * 58;
  const leakStr = (opts.lightLeakPct / 100) * 0.65;

  const profile =
    opts.preset === 'kodachrome'
      ? { rMul: 1.12, gMul: 1.03, bMul: 0.84, shR: 16, shG: 8, shB: 2 }
      : opts.preset === 'polaroid'
      ? { rMul: 1.04, gMul: 1.06, bMul: 0.92, shR: 12, shG: 18, shB: 22 }
      : opts.preset === 'disposable'
      ? { rMul: 1.06, gMul: 1.09, bMul: 0.88, shR: 8, shG: 18, shB: 10 }
      : { rMul: 1.16, gMul: 1.02, bMul: 0.78, shR: 20, shG: 12, shB: 0 };

  const cx = w / 2;
  const cy = h / 2;
  const maxDist = Math.hypot(cx, cy) || 1;

  for (let y = 0; y < h; y++) {
    const yn = y / Math.max(1, h);
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const origR = d[i];
      const origG = d[i + 1];
      const origB = d[i + 2];

      // Desaturate slightly + warm vintage color matrix + shadow matte lift
      const gray = 0.299 * origR + 0.587 * origG + 0.114 * origB;
      let r = origR * 0.8 + gray * 0.2;
      let g = origG * 0.8 + gray * 0.2;
      let b = origB * 0.8 + gray * 0.2;

      r = fadeFloor + r * profile.rMul * (1 - fadeFloor / 255) + profile.shR * (1 - gray / 255);
      g = fadeFloor * 0.95 + g * profile.gMul * (1 - fadeFloor / 255) + profile.shG * (1 - gray / 255);
      b = fadeFloor * 1.05 + b * profile.bMul * (1 - fadeFloor / 255) + profile.shB * (1 - gray / 255);

      // Soft warm corner light leak on top-left & right-edge
      if (leakStr > 0) {
        const xn = x / Math.max(1, w);
        const leak1 = Math.max(0, 1 - Math.hypot(xn - 0.08, yn - 0.15) * 1.7);
        const leak2 = Math.max(0, 1 - Math.hypot(xn - 0.96, yn - 0.6) * 2.1);
        const leakGlow = (leak1 * leak1 + leak2 * leak2 * 0.75) * leakStr;
        r += leakGlow * 235;
        g += leakGlow * 120;
        b += leakGlow * 35;
      }

      // Subtle retro edge vignette
      const distNorm = Math.hypot(x - cx, y - cy) / maxDist;
      const vig = 1 - 0.34 * str * Math.max(0, distNorm - 0.35);

      d[i] = clampByte((origR * (1 - str) + r * str) * vig);
      d[i + 1] = clampByte((origG * (1 - str) + g * str) * vig);
      d[i + 2] = clampByte((origB * (1 - str) + b * str) * vig);
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return { outWidth: nw, outHeight: nh };
}

// ─── 3. Image HDR Effect (Local Contrast + Tone Mapping) ───────────────────────
export function renderHdrEffectToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    strengthPct: number; // 0..150
    radius: number; // 2..24
    vibrancePct: number; // 0..60
    compareSplitPct?: number | null; // null = full processed, 0..100 = split before/after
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

  const srcData = ctx.getImageData(0, 0, w, h);
  const s = srcData.data;
  const blurRadius = Math.max(2, Math.round(opts.radius * scale));
  const localMean = fastBoxBlurRgba(s, w, h, blurRadius);

  const outData = ctx.createImageData(w, h);
  const d = outData.data;
  const detailBoost = (opts.strengthPct / 100) * 1.45;
  const vibFactor = opts.vibrancePct / 100;
  const splitX =
    typeof opts.compareSplitPct === 'number'
      ? Math.round((Math.max(0, Math.min(100, opts.compareSplitPct)) / 100) * w)
      : -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (splitX >= 0 && x < splitX) {
        d[i] = s[i];
        d[i + 1] = s[i + 1];
        d[i + 2] = s[i + 2];
        d[i + 3] = s[i + 3];
        continue;
      }

      // Shadow/highlight tone compression + local micro-contrast detail
      let r = s[i] + (s[i] - localMean[i]) * detailBoost;
      let g = s[i + 1] + (s[i + 1] - localMean[i + 1]) * detailBoost;
      let b = s[i + 2] + (s[i + 2] - localMean[i + 2]) * detailBoost;

      // Shadow recovery & highlight compression
      const lum = (0.299 * s[i] + 0.587 * s[i + 1] + 0.114 * s[i + 2]) / 255;
      const lift = lum < 0.35 ? (0.35 - lum) * 42 * (opts.strengthPct / 100) : 0;
      r += lift;
      g += lift;
      b += lift;

      if (vibFactor > 0) {
        const avg = (r + g + b) / 3;
        const maxCh = Math.max(r, g, b);
        const amt = (1 - Math.min(1, Math.abs(maxCh - avg) / 128)) * vibFactor;
        r = avg + (r - avg) * (1 + amt);
        g = avg + (g - avg) * (1 + amt);
        b = avg + (b - avg) * (1 + amt);
      }

      d[i] = clampByte(r);
      d[i + 1] = clampByte(g);
      d[i + 2] = clampByte(b);
      d[i + 3] = s[i + 3];
    }
  }

  ctx.putImageData(outData, 0, 0);

  if (splitX > 0 && splitX < w) {
    ctx.save();
    ctx.strokeStyle = '#E5C158';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX, h);
    ctx.stroke();
    ctx.restore();
  }

  return { outWidth: nw, outHeight: nh };
}

// ─── 4. Image Cartoon Effect (Smoothing + Color Quantization + Ink Edges) ──────
export function renderCartoonEffectToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    colorLevels: number; // 3..12
    edgeThreshold: number; // 15..120
    edgeThickness: number; // 0..100 (%)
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
  const smooth = fastBoxBlurRgba(src.data, w, h, 2);
  const edges = computeSobelMagnitude(smooth, w, h);

  const levels = Math.max(2, Math.min(16, Math.round(opts.colorLevels)));
  const step = 255 / (levels - 1);
  const inkAlpha = Math.max(0, Math.min(1, opts.edgeThickness / 100));

  const dst = ctx.createImageData(w, h);
  const d = dst.data;

  for (let p = 0, i = 0; i < smooth.length; i += 4, p++) {
    // Boost saturation slightly + quantize into flat cartoon bands
    const r = Math.round(Math.round(smooth[i] / step) * step);
    const g = Math.round(Math.round(smooth[i + 1] / step) * step);
    const b = Math.round(Math.round(smooth[i + 2] / step) * step);

    const mag = edges[p];
    if (mag >= opts.edgeThreshold && inkAlpha > 0) {
      const dark = Math.min(1, ((mag - opts.edgeThreshold) / 60 + 0.5) * inkAlpha);
      d[i] = clampByte(r * (1 - dark) + 12 * dark);
      d[i + 1] = clampByte(g * (1 - dark) + 16 * dark);
      d[i + 2] = clampByte(b * (1 - dark) + 28 * dark);
    } else {
      d[i] = clampByte(r);
      d[i + 1] = clampByte(g);
      d[i + 2] = clampByte(b);
    }
    d[i + 3] = src.data[i + 3];
  }

  ctx.putImageData(dst, 0, 0);
  return { outWidth: nw, outHeight: nh };
}

// ─── 5. Image Oil Painting (Intensity-Bucket Brush Smear) ─────────────────────
export function renderOilPaintingToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    brushRadius: number; // 2..7
    intensityLevels: number; // 8..36
    maxPreviewDim?: number;
  },
): { outWidth: number; outHeight: number } {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  // Cap working pixel buffer to 1200px max side even on export to guarantee sub-second responsiveness, then scale cleanly if larger
  const workCap = opts.maxPreviewDim || 1200;
  const { w, h } = getScaledDims(nw, nh, workCap);
  const outW = opts.maxPreviewDim ? w : nw;
  const outH = opts.maxPreviewDim ? h : nh;

  const workCanvas = document.createElement('canvas');
  workCanvas.width = w;
  workCanvas.height = h;
  const wCtx = workCanvas.getContext('2d', { willReadFrequently: true })!;
  wCtx.drawImage(img, 0, 0, w, h);

  const src = wCtx.getImageData(0, 0, w, h);
  const s = src.data;
  const dst = wCtx.createImageData(w, h);
  const d = dst.data;

  const radius = Math.max(1, Math.min(7, Math.round(opts.brushRadius)));
  const levels = Math.max(4, Math.min(48, Math.round(opts.intensityLevels)));

  const lumIndex = new Uint8Array(w * h);
  for (let p = 0, i = 0; i < s.length; i += 4, p++) {
    const lum = (0.299 * s[i] + 0.587 * s[i + 1] + 0.114 * s[i + 2]) / 255;
    lumIndex[p] = Math.min(levels - 1, Math.floor(lum * levels));
  }

  const countBuf = new Int32Array(levels);
  const sumR = new Int32Array(levels);
  const sumG = new Int32Array(levels);
  const sumB = new Int32Array(levels);

  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(h - 1, y + radius);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(w - 1, x + radius);

      countBuf.fill(0);
      sumR.fill(0);
      sumG.fill(0);
      sumB.fill(0);

      for (let ny = y0; ny <= y1; ny++) {
        for (let nx = x0; nx <= x1; nx++) {
          const np = ny * w + nx;
          const bucket = lumIndex[np];
          const ni = np * 4;
          countBuf[bucket]++;
          sumR[bucket] += s[ni];
          sumG[bucket] += s[ni + 1];
          sumB[bucket] += s[ni + 2];
        }
      }

      let bestBucket = 0;
      let bestCount = -1;
      for (let b = 0; b < levels; b++) {
        if (countBuf[b] > bestCount) {
          bestCount = countBuf[b];
          bestBucket = b;
        }
      }

      const oIdx = (y * w + x) * 4;
      d[oIdx] = Math.round(sumR[bestBucket] / Math.max(1, bestCount));
      d[oIdx + 1] = Math.round(sumG[bestBucket] / Math.max(1, bestCount));
      d[oIdx + 2] = Math.round(sumB[bestBucket] / Math.max(1, bestCount));
      d[oIdx + 3] = s[oIdx + 3];
    }
  }

  wCtx.putImageData(dst, 0, 0);

  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(workCanvas, 0, 0, outW, outH);

  return { outWidth: nw, outHeight: nh };
}

// ─── 6. Image Pencil Sketch (Grayscale + Sobel + Color Dodge Invert Blend) ────
export function renderPencilSketchToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    darknessPct: number; // 30..160
    paperTone: 'white' | 'ivory';
    sketchStyle: 'graphite' | 'charcoal';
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
  const s = src.data;
  const blurred = fastBoxBlurRgba(s, w, h, opts.sketchStyle === 'charcoal' ? 5 : 3);
  const sobel = computeSobelMagnitude(s, w, h);

  const dst = ctx.createImageData(w, h);
  const d = dst.data;
  const darkMul = opts.darknessPct / 100;
  const paperTint = opts.paperTone === 'ivory' ? [252, 248, 236] : [255, 255, 255];

  for (let p = 0, i = 0; i < s.length; i += 4, p++) {
    const gray = 0.299 * s[i] + 0.587 * s[i + 1] + 0.114 * s[i + 2];
    const blurGray = 0.299 * blurred[i] + 0.587 * blurred[i + 1] + 0.114 * blurred[i + 2];
    const invBlur = 255 - blurGray;

    // Color dodge blend between gray & blurred negative
    const denom = Math.max(1, 255 - invBlur);
    const dodge = Math.min(255, (gray * 255) / denom);

    // Combine with Sobel stroke lines scaled by darkness slider
    const strokeVal = Math.max(0, 255 - sobel[p] * darkMul * 1.45);
    const shadeWeight = opts.sketchStyle === 'charcoal' ? 0.58 : 0.35;
    const combined = Math.min(strokeVal, dodge * (1 - shadeWeight) + strokeVal * shadeWeight);
    const norm = Math.max(0, Math.min(1, combined / 255));

    d[i] = clampByte(norm * paperTint[0]);
    d[i + 1] = clampByte(norm * paperTint[1]);
    d[i + 2] = clampByte(norm * paperTint[2]);
    d[i + 3] = s[i + 3];
  }

  ctx.putImageData(dst, 0, 0);
  return { outWidth: nw, outHeight: nh };
}

// ─── 7. Image Watercolor (Soft Pigment Bleed + Cold-Press Paper Texture) ─────
export function renderWatercolorToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    bleedRadius: number; // 2..10
    texturePct: number; // 0..80
    pigmentPct: number; // 0..100
    seed?: number;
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
  const s = src.data;
  const r1 = fastBoxBlurRgba(s, w, h, Math.max(1, Math.round(opts.bleedRadius)));
  const r2 = fastBoxBlurRgba(r1, w, h, Math.max(1, Math.round(opts.bleedRadius * 0.6)));
  const wetEdges = computeSobelMagnitude(r1, w, h);

  const dst = ctx.createImageData(w, h);
  const d = dst.data;
  const rand = makeSeededRng(opts.seed ?? 77);
  const texAmp = (opts.texturePct / 100) * 32;
  const satBoost = 1 + (opts.pigmentPct / 100) * 0.55;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const i = p * 4;

      // Soft quantized watercolor wash + pigment boost + wet dark pool edge
      let r = r2[i] * 0.72 + s[i] * 0.28;
      let g = r2[i + 1] * 0.72 + s[i + 1] * 0.28;
      let b = r2[i + 2] * 0.72 + s[i + 2] * 0.28;

      // Slight lift for luminous translucent watercolor paper glow
      r = 14 + r * 0.94;
      g = 12 + g * 0.94;
      b = 10 + b * 0.94;

      const avg = (r + g + b) / 3;
      r = avg + (r - avg) * satBoost;
      g = avg + (g - avg) * satBoost;
      b = avg + (b - avg) * satBoost;

      // Wet-on-dry pigment pooling at wash boundaries
      const pool = Math.min(0.28, (wetEdges[p] / 255) * 0.35);
      r *= 1 - pool;
      g *= 1 - pool;
      b *= 1 - pool;

      // Cotton cold-press fiber grain
      if (texAmp > 0) {
        const fiber =
          (Math.sin(x * 0.37) * Math.cos(y * 0.31) * 0.5 + (rand() - 0.5)) * texAmp;
        r += fiber;
        g += fiber;
        b += fiber * 0.9;
      }

      d[i] = clampByte(r);
      d[i + 1] = clampByte(g);
      d[i + 2] = clampByte(b);
      d[i + 3] = s[i + 3];
    }
  }

  ctx.putImageData(dst, 0, 0);
  return { outWidth: nw, outHeight: nh };
}

// ─── 8. Image Pop Art (4-Color Split Panels) ──────────────────────────────────
export interface PopArtPanelColors {
  bg: string;
  mid: string;
  ink: string;
}

export function renderPopArtToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    panels: [PopArtPanelColors, PopArtPanelColors, PopArtPanelColors, PopArtPanelColors];
    gutterPx: number; // 0..16
    maxPreviewDim?: number;
  },
): { outWidth: number; outHeight: number } {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const { w, h } = opts.maxPreviewDim ? getScaledDims(nw, nh, opts.maxPreviewDim) : { w: nw, h: nh };
  const scale = w / Math.max(1, nw);
  const gap = Math.max(0, Math.round(opts.gutterPx * scale));

  const pw = Math.max(20, Math.floor((w - gap) / 2));
  const ph = Math.max(20, Math.floor((h - gap) / 2));

  // Sample scaled source once at quadrant size
  const qCanvas = document.createElement('canvas');
  qCanvas.width = pw;
  qCanvas.height = ph;
  const qCtx = qCanvas.getContext('2d', { willReadFrequently: true })!;
  qCtx.drawImage(img, 0, 0, pw, ph);
  const srcData = qCtx.getImageData(0, 0, pw, ph).data;

  const outW = pw * 2 + gap;
  const outH = ph * 2 + gap;
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0A1633';
  ctx.fillRect(0, 0, outW, outH);

  const offsets = [
    [0, 0],
    [pw + gap, 0],
    [0, ph + gap],
    [pw + gap, ph + gap],
  ];

  for (let q = 0; q < 4; q++) {
    const palette = opts.panels[q];
    const [inkR, inkG, inkB] = hexToRgb(palette.ink);
    const [midR, midG, midB] = hexToRgb(palette.mid);
    const [bgR, bgG, bgB] = hexToRgb(palette.bg);

    const panelImg = ctx.createImageData(pw, ph);
    const pd = panelImg.data;

    for (let i = 0; i < srcData.length; i += 4) {
      const lum = 0.299 * srcData[i] + 0.587 * srcData[i + 1] + 0.114 * srcData[i + 2];
      if (lum < 85) {
        pd[i] = inkR;
        pd[i + 1] = inkG;
        pd[i + 2] = inkB;
      } else if (lum < 170) {
        pd[i] = midR;
        pd[i + 1] = midG;
        pd[i + 2] = midB;
      } else {
        pd[i] = bgR;
        pd[i + 1] = bgG;
        pd[i + 2] = bgB;
      }
      pd[i + 3] = srcData[i + 3];
    }

    ctx.putImageData(panelImg, offsets[q][0], offsets[q][1]);
  }

  return { outWidth: nw, outHeight: nh };
}

// ─── 9. Image Neon Glow (Sobel Edges + Chromatic Bloom Blur + Dark Blend) ────
export function renderNeonGlowToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    glowColor: string;
    intensityPct: number; // 40..250
    bgDarknessPct: number; // 20..100
    edgeThreshold: number; // 10..110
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
  const s = src.data;
  const edges = computeSobelMagnitude(s, w, h);
  const [gr, gg, gb] = hexToRgb(opts.glowColor);

  // Build crisp neon core buffer
  const glowRaw = new Uint8ClampedArray(s.length);
  for (let p = 0, i = 0; i < s.length; i += 4, p++) {
    const mag = edges[p];
    if (mag > opts.edgeThreshold) {
      const k = Math.min(1, (mag - opts.edgeThreshold) / Math.max(25, 190 - opts.edgeThreshold));
      glowRaw[i] = clampByte(gr * k);
      glowRaw[i + 1] = clampByte(gg * k);
      glowRaw[i + 2] = clampByte(gb * k);
      glowRaw[i + 3] = 255;
    } else {
      glowRaw[i + 3] = 255;
    }
  }

  // Spread outer neon halo via separable blur
  const halo = fastBoxBlurRgba(glowRaw, w, h, 4);
  const dst = ctx.createImageData(w, h);
  const d = dst.data;

  const bgKeep = 1 - Math.max(0, Math.min(100, opts.bgDarknessPct)) / 100;
  const gain = opts.intensityPct / 100;

  for (let i = 0; i < s.length; i += 4) {
    // Additive neon blend: darkened original + colored bloom + bright white-hot core
    const bloomR = halo[i] * gain * 1.45;
    const bloomG = halo[i + 1] * gain * 1.45;
    const bloomB = halo[i + 2] * gain * 1.45;
    const core = Math.max(glowRaw[i], glowRaw[i + 1], glowRaw[i + 2]) > 80 ? 0.55 * gain : 0;

    d[i] = clampByte(s[i] * bgKeep + bloomR + glowRaw[i] * gain + core * 200);
    d[i + 1] = clampByte(s[i + 1] * bgKeep + bloomG + glowRaw[i + 1] * gain + core * 200);
    d[i + 2] = clampByte(s[i + 2] * bgKeep + bloomB + glowRaw[i + 2] * gain + core * 200);
    d[i + 3] = s[i + 3];
  }

  ctx.putImageData(dst, 0, 0);
  return { outWidth: nw, outHeight: nh };
}

// ─── 10. Image Heatmap / Thermal (Real 256-entry RGB Gradient LUT) ───────────
export type ThermalPaletteId = 'flir-thermal' | 'ironbow' | 'arctic-gold' | 'crimson-heat';

const THERMAL_STOPS: Record<ThermalPaletteId, [number, number, number][]> = {
  // Blue -> Cyan -> Green -> Yellow -> Red
  'flir-thermal': [
    [10, 22, 110],
    [0, 175, 235],
    [22, 205, 85],
    [250, 225, 25],
    [235, 35, 20],
  ],
  // Black -> Indigo -> Magenta -> Orange -> White-Hot
  ironbow: [
    [10, 10, 28],
    [95, 20, 145],
    [215, 45, 95],
    [250, 165, 20],
    [255, 252, 225],
  ],
  // Deep Navy -> Purple -> Gold -> Cream
  'arctic-gold': [
    [10, 22, 51],
    [91, 33, 182],
    [201, 162, 39],
    [250, 220, 110],
    [255, 252, 240],
  ],
  // Dark Charcoal -> Deep Red -> Bright Orange -> White
  'crimson-heat': [
    [15, 12, 20],
    [140, 16, 28],
    [225, 65, 20],
    [250, 185, 35],
    [255, 255, 235],
  ],
};

function buildThermalLut(palette: ThermalPaletteId): Uint8Array {
  const stops = THERMAL_STOPS[palette];
  const lut = new Uint8Array(256 * 3);
  const segs = stops.length - 1;
  for (let v = 0; v < 256; v++) {
    const t = (v / 255) * segs;
    const idx = Math.min(segs - 1, Math.floor(t));
    const local = t - idx;
    const a = stops[idx];
    const b = stops[idx + 1];
    lut[v * 3] = clampByte(a[0] + (b[0] - a[0]) * local);
    lut[v * 3 + 1] = clampByte(a[1] + (b[1] - a[1]) * local);
    lut[v * 3 + 2] = clampByte(a[2] + (b[2] - a[2]) * local);
  }
  return lut;
}

export function renderHeatmapThermalToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    palette: ThermalPaletteId;
    contrastPct: number; // -30..80
    invertHeat: boolean;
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
  const lut = buildThermalLut(opts.palette);
  const cFactor = 1 + opts.contrastPct / 100;

  for (let i = 0; i < d.length; i += 4) {
    let lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    lum = clampByte((lum - 128) * cFactor + 128);
    if (opts.invertHeat) lum = 255 - lum;
    const li = lum * 3;
    d[i] = lut[li];
    d[i + 1] = lut[li + 1];
    d[i + 2] = lut[li + 2];
  }

  ctx.putImageData(imgData, 0, 0);
  return { outWidth: nw, outHeight: nh };
}
