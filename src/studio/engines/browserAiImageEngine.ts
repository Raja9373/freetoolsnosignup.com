export type BgRemovalMode = 'local' | 'neural';

export interface BgRemovalResult {
  blob: Blob;
  filename: string;
  previewUrl: string;
  originalUrl: string;
  width: number;
  height: number;
  modeUsed: BgRemovalMode;
  summary: string;
}

export interface UpscaleResult {
  blob: Blob;
  filename: string;
  previewUrl: string;
  originalUrl: string;
  originalWidth: number;
  originalHeight: number;
  upscaledWidth: number;
  upscaledHeight: number;
  summary: string;
}

export interface ColorSwatch {
  hex: string;
  name: string;
  percentage: number;
}

export interface ImagePromptResult {
  originalUrl: string;
  width: number;
  height: number;
  aspectRatioLabel: string;
  lighting: string;
  styleCue: string;
  mood: string;
  detectedObjects: string[];
  colors: ColorSwatch[];
  midjourneyPrompt: string;
  dallePrompt: string;
  stableDiffusionPrompt: string;
  negativePrompt: string;
  summary: string;
}

export type PassportSizePreset = '35x45mm' | '2x2in' | '51x51mm';

export interface PassportPhotoResult {
  singleBlob: Blob;
  singleUrl: string;
  singleFilename: string;
  sheetBlob: Blob;
  sheetUrl: string;
  sheetFilename: string;
  presetLabel: string;
  dimensionsLabel: string;
  summary: string;
}

export type AvatarStyle =
  | 'cartoon'
  | 'sketch'
  | 'oil-painting'
  | 'black-white'
  | 'neon'
  | 'vintage';

export interface ProfilePicResult {
  blob: Blob;
  filename: string;
  previewUrl: string;
  originalUrl: string;
  style: AvatarStyle;
  summary: string;
}

async function loadImageFromFile(file: File): Promise<{ img: HTMLImageElement; url: string }> {
  const url = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Could not decode image "${file.name}". Please upload a valid JPG, PNG, or WebP file.`));
    el.src = url;
  });
  return { img, url };
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) reject(new Error('Failed to encode PNG output in browser canvas.'));
      else resolve(blob);
    }, 'image/png');
  });
}

function computeSobelEdges(gray: Float32Array, w: number, h: number): Float32Array {
  const edges = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    const row = y * w;
    for (let x = 1; x < w - 1; x++) {
      const gx =
        -gray[row - w + x - 1] +
        gray[row - w + x + 1] -
        2 * gray[row + x - 1] +
        2 * gray[row + x + 1] -
        gray[row + w + x - 1] +
        gray[row + w + x + 1];
      const gy =
        -gray[row - w + x - 1] -
        2 * gray[row - w + x] -
        gray[row - w + x + 1] +
        gray[row + w + x - 1] +
        2 * gray[row + w + x] +
        gray[row + w + x + 1];
      edges[row + x] = Math.min(255, Math.sqrt(gx * gx + gy * gy) * 0.5);
    }
  }
  return edges;
}

/**
 * Pure Canvas edge-aware foreground segmentation.
 * Works 100% locally offline with zero API keys or external CDN fetches.
 */
function buildForegroundAlphaMask(
  srcCanvas: HTMLCanvasElement,
  sensitivity: number,
): HTMLCanvasElement {
  const maxDim = 540;
  const scale = Math.min(1, maxDim / Math.max(srcCanvas.width, srcCanvas.height));
  const w = Math.max(24, Math.round(srcCanvas.width * scale));
  const h = Math.max(24, Math.round(srcCanvas.height * scale));

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const wCtx = work.getContext('2d');
  if (!wCtx) throw new Error('Canvas 2D context unavailable.');
  wCtx.drawImage(srcCanvas, 0, 0, w, h);

  const imgData = wCtx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const total = w * h;
  const gray = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const p = i * 4;
    gray[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
  }
  const edges = computeSobelEdges(gray, w, h);

  // Sample border ring colors (top, left, right, upper corners)
  const samples: [number, number, number][] = [];
  const stepX = Math.max(1, Math.floor(w / 24));
  const stepY = Math.max(1, Math.floor(h / 24));
  for (let x = 0; x < w; x += stepX) {
    const top = x * 4;
    samples.push([data[top], data[top + 1], data[top + 2]]);
    const bot = ((h - 1) * w + x) * 4;
    samples.push([data[bot], data[bot + 1], data[bot + 2]]);
  }
  for (let y = 0; y < h; y += stepY) {
    const left = (y * w) * 4;
    samples.push([data[left], data[left + 1], data[left + 2]]);
    const right = (y * w + (w - 1)) * 4;
    samples.push([data[right], data[right + 1], data[right + 2]]);
  }

  // Median-like centroid + adaptive clusters from border samples (top 3 clusters)
  const clusters: [number, number, number][] = [];
  for (const s of samples) {
    const near = clusters.some(
      (c) => Math.hypot(c[0] - s[0], c[1] - s[1], c[2] - s[2]) < 36,
    );
    if (!near && clusters.length < 6) clusters.push(s);
  }
  if (!clusters.length) clusters.push([255, 255, 255]);

  const colorTol = 26 + (sensitivity / 100) * 68; // ~26..94
  const stepTol = 14 + (sensitivity / 100) * 28;
  const edgeBarrier = 42 + (100 - sensitivity) * 0.45;

  const isBg = new Uint8Array(total);
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const pushBorder = (idx: number) => {
    if (visited[idx]) return;
    visited[idx] = 1;
    const p = idx * 4;
    const minDist = clusters.reduce(
      (best, c) =>
        Math.min(best, Math.hypot(data[p] - c[0], data[p + 1] - c[1], data[p + 2] - c[2])),
      999,
    );
    if (minDist <= colorTol * 1.15) {
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    pushBorder(x);
    pushBorder((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    pushBorder(y * w);
    pushBorder(y * w + (w - 1));
  }

  const dirs = [-1, 1, -w, w];
  while (head < tail) {
    const curr = queue[head++];
    const cx = curr % w;
    const cy = (curr - cx) / w;
    const cp = curr * 4;

    for (let d = 0; d < 4; d++) {
      const nx = cx + (d === 0 ? -1 : d === 1 ? 1 : 0);
      const ny = cy + (d === 2 ? -1 : d === 3 ? 1 : 0);
      if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
      const nIdx = curr + dirs[d];
      if (visited[nIdx]) continue;
      if (edges[nIdx] > edgeBarrier) continue;

      const np = nIdx * 4;
      const localDiff = Math.hypot(
        data[np] - data[cp],
        data[np + 1] - data[cp + 1],
        data[np + 2] - data[cp + 2],
      );
      if (localDiff > stepTol) continue;

      const clusterDist = clusters.reduce(
        (best, c) =>
          Math.min(best, Math.hypot(data[np] - c[0], data[np + 1] - c[1], data[np + 2] - c[2])),
        999,
      );
      if (clusterDist <= colorTol) {
        visited[nIdx] = 1;
        isBg[nIdx] = 1;
        queue[tail++] = nIdx;
      }
    }
  }

  // Build soft-feathered alpha mask canvas
  const alpha = new Uint8ClampedArray(total);
  for (let i = 0; i < total; i++) {
    alpha[i] = isBg[i] ? 0 : 255;
  }

  // Smooth 3x3 matte feathering along boundary
  const feathered = new Uint8ClampedArray(total);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
        feathered[idx] = alpha[idx];
        continue;
      }
      let sum = 0;
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          sum += alpha[(y + ky) * w + (x + kx)];
        }
      }
      const avg = sum / 9;
      if (alpha[idx] === 0 && avg < 110) feathered[idx] = 0;
      else if (alpha[idx] === 255 && avg > 205) feathered[idx] = 255;
      else feathered[idx] = Math.round(avg);
    }
  }

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = w;
  maskCanvas.height = h;
  const mCtx = maskCanvas.getContext('2d');
  if (!mCtx) throw new Error('Mask canvas unavailable.');
  const maskData = mCtx.createImageData(w, h);
  for (let i = 0; i < total; i++) {
    const p = i * 4;
    maskData.data[p] = 255;
    maskData.data[p + 1] = 255;
    maskData.data[p + 2] = 255;
    maskData.data[p + 3] = feathered[i];
  }
  mCtx.putImageData(maskData, 0, 0);

  const fullMask = document.createElement('canvas');
  fullMask.width = srcCanvas.width;
  fullMask.height = srcCanvas.height;
  const fCtx = fullMask.getContext('2d');
  if (!fCtx) throw new Error('Full mask canvas unavailable.');
  fCtx.imageSmoothingEnabled = true;
  fCtx.imageSmoothingQuality = 'high';
  fCtx.drawImage(maskCanvas, 0, 0, srcCanvas.width, srcCanvas.height);
  return fullMask;
}

async function applyLocalSegmentation(
  img: HTMLImageElement,
  sensitivity: number,
): Promise<HTMLCanvasElement> {
  const w = img.naturalWidth || 640;
  const h = img.naturalHeight || 480;
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = w;
  srcCanvas.height = h;
  const sCtx = srcCanvas.getContext('2d');
  if (!sCtx) throw new Error('Canvas unavailable.');
  sCtx.drawImage(img, 0, 0, w, h);

  const mask = buildForegroundAlphaMask(srcCanvas, sensitivity);
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const oCtx = out.getContext('2d');
  if (!oCtx) throw new Error('Output canvas unavailable.');
  oCtx.drawImage(srcCanvas, 0, 0);
  oCtx.globalCompositeOperation = 'destination-in';
  oCtx.drawImage(mask, 0, 0);
  oCtx.globalCompositeOperation = 'source-over';
  return out;
}

// =============================================================================
// 1. BACKGROUND REMOVER (GIF & VIDEO STUDIO)
// =============================================================================
export async function removeBackgroundBrowser(
  file: File,
  options: { sensitivity?: number; mode?: BgRemovalMode } = {},
): Promise<BgRemovalResult> {
  const { img, url: originalUrl } = await loadImageFromFile(file);
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'photo';
  const w = img.naturalWidth || 640;
  const h = img.naturalHeight || 480;
  const sensitivity = options.sensitivity ?? 48;
  const requestedMode = options.mode ?? 'neural';

  if (requestedMode === 'neural') {
    try {
      const mod = await import('@imgly/background-removal');
      const removeBackgroundFn = mod.removeBackground;
      if (typeof removeBackgroundFn === 'function') {
        const neuralBlob = await Promise.race<Blob>([
          removeBackgroundFn(file, {
            output: { format: 'image/png', quality: 0.95 },
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('Neural segmentation timed out')), 14000),
          ),
        ]);
        const previewUrl = URL.createObjectURL(neuralBlob);
        return {
          blob: neuralBlob,
          filename: `${baseName}-no-bg.png`,
          previewUrl,
          originalUrl,
          width: w,
          height: h,
          modeUsed: 'neural',
          summary: `Browser version (WebAssembly segmentation): Removed background locally (${w}×${h}px PNG, zero server upload).`,
        };
      }
    } catch {
      // Fall back cleanly to instant offline HTML5 Canvas segmentation
    }
  }

  const cutCanvas = await applyLocalSegmentation(img, sensitivity);
  const pngBlob = await canvasToPngBlob(cutCanvas);
  const previewUrl = URL.createObjectURL(pngBlob);
  return {
    blob: pngBlob,
    filename: `${baseName}-no-bg.png`,
    previewUrl,
    originalUrl,
    width: w,
    height: h,
    modeUsed: 'local',
    summary: `Browser version (Instant Canvas segmentation): Removed background cleanly at ${w}×${h}px. Adjust sensitivity if fine edges need more or less trim.`,
  };
}

// =============================================================================
// 2. IMAGE UPSCALER 2X (GIF & VIDEO STUDIO)
// =============================================================================
export async function upscaleImage2xBrowser(
  file: File,
  sharpenPercent = 55,
): Promise<UpscaleResult> {
  const { img, url: originalUrl } = await loadImageFromFile(file);
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
  const origW = img.naturalWidth || 640;
  const origH = img.naturalHeight || 480;

  // Compute safe 2x dimensions (cap extreme 4K+ inputs at 3840px longest edge)
  const rawW = origW * 2;
  const rawH = origH * 2;
  const capRatio = Math.min(1, 3840 / Math.max(rawW, rawH));
  const outW = Math.max(2, Math.round(rawW * capRatio));
  const outH = Math.max(2, Math.round(rawH * capRatio));

  // Two-pass progressive resize improves bicubic smoothness
  const midCanvas = document.createElement('canvas');
  midCanvas.width = Math.round((origW + outW) / 2);
  midCanvas.height = Math.round((origH + outH) / 2);
  const mCtx = midCanvas.getContext('2d');
  if (!mCtx) throw new Error('Canvas unavailable.');
  mCtx.imageSmoothingEnabled = true;
  mCtx.imageSmoothingQuality = 'high';
  mCtx.drawImage(img, 0, 0, midCanvas.width, midCanvas.height);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const oCtx = outCanvas.getContext('2d');
  if (!oCtx) throw new Error('Output canvas unavailable.');
  oCtx.imageSmoothingEnabled = true;
  oCtx.imageSmoothingQuality = 'high';
  oCtx.drawImage(midCanvas, 0, 0, outW, outH);

  // Unsharp-mask 3x3 sharpening convolution
  const amount = Math.max(0, Math.min(1, sharpenPercent / 100)) * 0.75;
  if (amount > 0.02) {
    const imgData = oCtx.getImageData(0, 0, outW, outH);
    const src = imgData.data;
    const copy = new Uint8ClampedArray(src);
    const rowBytes = outW * 4;

    for (let y = 1; y < outH - 1; y++) {
      const yOff = y * rowBytes;
      for (let x = 1; x < outW - 1; x++) {
        const p = yOff + x * 4;
        for (let c = 0; c < 3; c++) {
          const center = copy[p + c];
          const blur =
            (copy[p - rowBytes + c] +
              copy[p + rowBytes + c] +
              copy[p - 4 + c] +
              copy[p + 4 + c]) *
            0.25;
          const sharpened = center + (center - blur) * (1 + amount * 1.4);
          src[p + c] = sharpened < 0 ? 0 : sharpened > 255 ? 255 : Math.round(sharpened);
        }
      }
    }
    oCtx.putImageData(imgData, 0, 0);
  }

  const blob = await canvasToPngBlob(outCanvas);
  const previewUrl = URL.createObjectURL(blob);
  return {
    blob,
    filename: `${baseName}-upscaled-2x.png`,
    previewUrl,
    originalUrl,
    originalWidth: origW,
    originalHeight: origH,
    upscaledWidth: outW,
    upscaledHeight: outH,
    summary: `Browser version (2x Canvas Upscaling + Unsharp Mask): Enhanced from ${origW}×${origH}px to ${outW}×${outH}px locally with zero cloud AI API.`,
  };
}

// =============================================================================
// 4. IMAGE TO PROMPTS (WRITING STUDIO)
// =============================================================================
function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function describeColorName(r: number, g: number, b: number): string {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const sat = max === min ? 0 : (max - min) / (l > 127 ? 510 - max - min : max + min);
  if (l < 42) return 'Deep Charcoal';
  if (l > 225 && sat < 0.16) return 'Soft Ivory White';
  if (sat < 0.14) return l > 145 ? 'Silver Gray' : 'Slate Gray';

  let hue = 0;
  if (max === r) hue = ((g - b) / (max - min)) * 60;
  else if (max === g) hue = (2 + (b - r) / (max - min)) * 60;
  else hue = (4 + (r - g) / (max - min)) * 60;
  if (hue < 0) hue += 360;

  const prefix = l > 175 ? 'Pastel ' : l < 85 ? 'Deep ' : 'Vibrant ';
  if (hue < 18 || hue >= 342) return `${prefix}Crimson Red`;
  if (hue < 42) return `${prefix}Amber Orange`;
  if (hue < 68) return `${prefix}Golden Yellow`;
  if (hue < 160) return `${prefix}Emerald Green`;
  if (hue < 195) return `${prefix}Teal Cyan`;
  if (hue < 252) return `${prefix}Cobalt Blue`;
  if (hue < 292) return `${prefix}Violet Purple`;
  return `${prefix}Magenta Rose`;
}

function computeAspectRatioTag(w: number, h: number): string {
  const ratio = w / Math.max(1, h);
  if (Math.abs(ratio - 1) < 0.1) return '1:1';
  if (Math.abs(ratio - 16 / 9) < 0.16) return '16:9';
  if (Math.abs(ratio - 9 / 16) < 0.12) return '9:16';
  if (Math.abs(ratio - 4 / 3) < 0.12) return '4:3';
  if (Math.abs(ratio - 3 / 4) < 0.12) return '3:4';
  return ratio > 1 ? '3:2' : '2:3';
}

export async function analyzeImageToPromptsBrowser(file: File): Promise<ImagePromptResult> {
  const { img, url: originalUrl } = await loadImageFromFile(file);
  const w = img.naturalWidth || 640;
  const h = img.naturalHeight || 480;

  const sampleSize = 140;
  const canvas = document.createElement('canvas');
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable.');
  ctx.drawImage(img, 0, 0, sampleSize, sampleSize);

  const imgData = ctx.getImageData(0, 0, sampleSize, sampleSize);
  const data = imgData.data;
  const total = sampleSize * sampleSize;
  const gray = new Float32Array(total);

  const buckets = new Map<string, { count: number; rSum: number; gSum: number; bSum: number }>();
  let lumSum = 0;
  let warmDiffSum = 0;
  let satSum = 0;
  let skyBluePixels = 0;
  let foliageGreenPixels = 0;
  let skinTonePixels = 0;

  for (let i = 0; i < total; i++) {
    const p = i * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const y = Math.floor(i / sampleSize);

    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    gray[i] = lum;
    lumSum += lum;
    warmDiffSum += r - b;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    satSum += sat;

    if (y < sampleSize * 0.42 && b > r + 18 && b > 105 && g > 75) skyBluePixels++;
    if (g > r + 12 && g > b + 10 && g > 65) foliageGreenPixels++;
    if (r > 95 && g > 45 && b > 25 && r > g && g > b && r - g > 14 && y > sampleSize * 0.15) {
      skinTonePixels++;
    }

    // Quantize into 24x24x24 bins for dominant color clustering
    const qr = r >> 5;
    const qg = g >> 5;
    const qb = b >> 5;
    const key = `${qr}-${qg}-${qb}`;
    const entry = buckets.get(key);
    if (entry) {
      entry.count++;
      entry.rSum += r;
      entry.gSum += g;
      entry.bSum += b;
    } else {
      buckets.set(key, { count: 1, rSum: r, gSum: g, bSum: b });
    }
  }

  const edges = computeSobelEdges(gray, sampleSize, sampleSize);
  let strongEdges = 0;
  let horizVertEdges = 0;
  for (let i = 0; i < total; i++) {
    if (edges[i] > 38) strongEdges++;
    if (edges[i] > 65) horizVertEdges++;
  }

  const sortedClusters = Array.from(buckets.values()).sort((a, b) => b.count - a.count);
  const colors: ColorSwatch[] = [];
  for (const c of sortedClusters) {
    const r = Math.round(c.rSum / c.count);
    const g = Math.round(c.gSum / c.count);
    const b = Math.round(c.bSum / c.count);
    const distinct = colors.every((existing) => {
      const er = parseInt(existing.hex.slice(1, 3), 16);
      const eg = parseInt(existing.hex.slice(3, 5), 16);
      const eb = parseInt(existing.hex.slice(5, 7), 16);
      return Math.hypot(r - er, g - eg, b - eb) > 48;
    });
    if (distinct) {
      colors.push({
        hex: rgbToHex(r, g, b),
        name: describeColorName(r, g, b),
        percentage: Math.max(1, Math.round((c.count / total) * 100)),
      });
    }
    if (colors.length >= 5) break;
  }

  const avgLum = lumSum / total;
  const avgSat = satSum / total;
  const avgWarm = warmDiffSum / total;
  const edgeRatio = strongEdges / total;

  const lighting =
    avgLum > 180
      ? 'High-key bright airy daylight'
      : avgLum > 120
      ? 'Balanced natural softbox lighting'
      : avgLum > 75
      ? 'Dramatic directional studio lighting'
      : 'Low-key moody chiaroscuro shadows';

  const mood =
    avgSat < 0.09
      ? 'Monochrome editorial timeless mood'
      : avgWarm > 18
      ? 'Warm golden-hour inviting atmosphere'
      : avgWarm < -14
      ? 'Cool crisp cinematic tone'
      : avgSat > 0.42
      ? 'Vibrant energetic high-chroma atmosphere'
      : 'Harmonious balanced organic palette';

  const styleCue =
    edgeRatio > 0.24
      ? 'Highly detailed intricate texture & crisp focus'
      : edgeRatio > 0.12
      ? 'Clean sharp editorial photography look'
      : 'Minimalist smooth gradient / clean graphic style';

  const detectedObjects: string[] = [];
  if (skinTonePixels / total > 0.08) detectedObjects.push('Portrait / Human Subject');
  if (skyBluePixels / (total * 0.42) > 0.18) detectedObjects.push('Open Sky / Horizon');
  if (foliageGreenPixels / total > 0.1) detectedObjects.push('Natural Foliage / Greenery');
  if (horizVertEdges / total > 0.1) detectedObjects.push('Architectural / Structured Geometry');
  if (avgSat < 0.08) detectedObjects.push('Monochrome Tone Study');
  if (!detectedObjects.length) detectedObjects.push('Centered Focal Subject & Clean Backdrop');

  const ar = computeAspectRatioTag(w, h);
  const aspectRatioLabel = `${w}×${h}px (--ar ${ar})`;
  const colorSummary = colors
    .slice(0, 3)
    .map((c) => `${c.name.toLowerCase()} (${c.hex})`)
    .join(', ');
  const subjectText = detectedObjects.slice(0, 3).join(', ').toLowerCase();

  const midjourneyPrompt = `${subjectText}, color palette of ${colorSummary}, ${lighting.toLowerCase()}, ${mood.toLowerCase()}, ${styleCue.toLowerCase()}, ultra crisp composition, depth of field --ar ${ar} --v 6.1 --style raw`;

  const dallePrompt = `Create a refined visual composition featuring ${subjectText}. Use a cohesive palette anchored by ${colorSummary}. Illuminate the scene with ${lighting.toLowerCase()} to evoke a ${mood.toLowerCase()}, rendered with ${styleCue.toLowerCase()} in clean ${ar} framing.`;

  const stableDiffusionPrompt = `(masterpiece, best quality:1.2), ${subjectText}, color palette [${colors.map((c) => c.name.toLowerCase()).join(', ')}], ${lighting.toLowerCase()}, ${mood.toLowerCase()}, ${styleCue.toLowerCase()}, crisp natural textures, balanced ${ar} composition`;

  const negativePrompt =
    'lowres, blurry, oversaturated artifacts, distorted geometry, watermark, signature, cluttered background, harsh clipping';

  return {
    originalUrl,
    width: w,
    height: h,
    aspectRatioLabel,
    lighting,
    styleCue,
    mood,
    detectedObjects,
    colors,
    midjourneyPrompt,
    dallePrompt,
    stableDiffusionPrompt,
    negativePrompt,
    summary: `Browser version (Canvas Visual Analysis): Extracted ${colors.length} dominant colors, ${detectedObjects.length} scene cues, lighting, and 3 ready prompts locally.`,
  };
}

// =============================================================================
// 5. PASSPORT PHOTO MAKER (NOTION STUDIO)
// =============================================================================
const PASSPORT_SPECS: Record<
  PassportSizePreset,
  { widthPx: number; heightPx: number; label: string; mmLabel: string }
> = {
  '35x45mm': {
    widthPx: 413,
    heightPx: 531,
    label: '35 × 45 mm (EU / India / UK)',
    mmLabel: '35×45 mm @ 300 DPI',
  },
  '2x2in': {
    widthPx: 600,
    heightPx: 600,
    label: '2 × 2 inch (US Standard)',
    mmLabel: '2×2 inch (600×600 px) @ 300 DPI',
  },
  '51x51mm': {
    widthPx: 602,
    heightPx: 602,
    label: '51 × 51 mm (Visa Square)',
    mmLabel: '51×51 mm (602×602 px) @ 300 DPI',
  },
};

export async function generatePassportPhotosBrowser(
  file: File,
  options: {
    preset?: PassportSizePreset;
    whiteBackground?: boolean;
    verticalOffset?: number;
  } = {},
): Promise<PassportPhotoResult> {
  const { img, url: tempUrl } = await loadImageFromFile(file);
  try {
    const preset = options.preset || '35x45mm';
    const whiteBg = options.whiteBackground ?? true;
    const verticalOffset = Math.max(-35, Math.min(35, options.verticalOffset ?? 0));
    const spec = PASSPORT_SPECS[preset];
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'passport';

    // Optionally apply local foreground segmentation & composite on clean white #FFFFFF backdrop
    let sourceCanvas: HTMLCanvasElement;
    if (whiteBg) {
      const cutCanvas = await applyLocalSegmentation(img, 42);
      sourceCanvas = document.createElement('canvas');
      sourceCanvas.width = cutCanvas.width;
      sourceCanvas.height = cutCanvas.height;
      const sCtx = sourceCanvas.getContext('2d');
      if (!sCtx) throw new Error('Passport canvas unavailable.');
      sCtx.fillStyle = '#FFFFFF';
      sCtx.fillRect(0, 0, sourceCanvas.width, sourceCanvas.height);
      sCtx.drawImage(cutCanvas, 0, 0);
    } else {
      sourceCanvas = document.createElement('canvas');
      sourceCanvas.width = img.naturalWidth || 600;
      sourceCanvas.height = img.naturalHeight || 600;
      const sCtx = sourceCanvas.getContext('2d');
      if (!sCtx) throw new Error('Passport canvas unavailable.');
      sCtx.drawImage(img, 0, 0);
    }

    // Center-crop / cover into exact passport dimensions with headroom alignment
    const singleCanvas = document.createElement('canvas');
    singleCanvas.width = spec.widthPx;
    singleCanvas.height = spec.heightPx;
    const pCtx = singleCanvas.getContext('2d');
    if (!pCtx) throw new Error('Passport single canvas unavailable.');
    pCtx.fillStyle = '#FFFFFF';
    pCtx.fillRect(0, 0, spec.widthPx, spec.heightPx);

    const srcRatio = sourceCanvas.width / Math.max(1, sourceCanvas.height);
    const dstRatio = spec.widthPx / spec.heightPx;
    let sx = 0,
      sy = 0,
      sw = sourceCanvas.width,
      sh = sourceCanvas.height;

    if (srcRatio > dstRatio) {
      sw = Math.round(sourceCanvas.height * dstRatio);
      sx = Math.round((sourceCanvas.width - sw) / 2);
    } else {
      sh = Math.round(sourceCanvas.width / dstRatio);
      // Slight upward bias (35% from top instead of 50%) keeps head & shoulders well framed
      const baseY = Math.round((sourceCanvas.height - sh) * 0.25);
      const shiftPx = Math.round((verticalOffset / 100) * sh);
      sy = Math.max(0, Math.min(sourceCanvas.height - sh, baseY + shiftPx));
    }

    pCtx.imageSmoothingEnabled = true;
    pCtx.imageSmoothingQuality = 'high';
    pCtx.drawImage(sourceCanvas, sx, sy, sw, sh, 0, 0, spec.widthPx, spec.heightPx);

    // Subtle crisp border for white-on-white cut accuracy
    pCtx.strokeStyle = '#E5E7EB';
    pCtx.lineWidth = 2;
    pCtx.strokeRect(1, 1, spec.widthPx - 2, spec.heightPx - 2);

    const singleBlob = await canvasToPngBlob(singleCanvas);
    const singleUrl = URL.createObjectURL(singleBlob);

    // 4-Photo Printable Sheet (6x4 inch @ 300 DPI = 1800 x 1200 px, clean white sheet)
    const sheetW = 1800;
    const sheetH = 1200;
    const sheetCanvas = document.createElement('canvas');
    sheetCanvas.width = sheetW;
    sheetCanvas.height = sheetH;
    const shCtx = sheetCanvas.getContext('2d');
    if (!shCtx) throw new Error('Sheet canvas unavailable.');
    shCtx.fillStyle = '#FFFFFF';
    shCtx.fillRect(0, 0, sheetW, sheetH);

    // Scale 4 photos cleanly to fit 2x2 grid on 1800x1200 sheet preserving true proportions
    const maxSlotW = 720;
    const maxSlotH = 480;
    const slotScale = Math.min(1, maxSlotW / spec.widthPx, maxSlotH / spec.heightPx);
    const drawW = Math.round(spec.widthPx * slotScale);
    const drawH = Math.round(spec.heightPx * slotScale);
    const gapX = 96;
    const gapY = 72;
    const totalGridW = drawW * 2 + gapX;
    const totalGridH = drawH * 2 + gapY;
    const startX = Math.round((sheetW - totalGridW) / 2);
    const startY = Math.round((sheetH - totalGridH) / 2) - 18;

    shCtx.fillStyle = '#111111';
    shCtx.font = 'bold 26px "Plus Jakarta Sans", Arial, sans-serif';
    shCtx.textAlign = 'center';
    shCtx.fillText(`Passport Print Sheet (4 Photos) — ${spec.mmLabel}`, sheetW / 2, 54);

    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        const x = startX + col * (drawW + gapX);
        const y = startY + row * (drawH + gapY);
        shCtx.drawImage(singleCanvas, x, y, drawW, drawH);

        // Corner cut marks
        shCtx.strokeStyle = '#9CA3AF';
        shCtx.lineWidth = 2;
        const m = 18;
        shCtx.beginPath();
        shCtx.moveTo(x - m, y);
        shCtx.lineTo(x + 8, y);
        shCtx.moveTo(x, y - m);
        shCtx.lineTo(x, y + 8);
        shCtx.moveTo(x + drawW + m, y);
        shCtx.lineTo(x + drawW - 8, y);
        shCtx.moveTo(x + drawW, y - m);
        shCtx.lineTo(x + drawW, y + 8);
        shCtx.moveTo(x - m, y + drawH);
        shCtx.lineTo(x + 8, y + drawH);
        shCtx.moveTo(x, y + drawH + m);
        shCtx.lineTo(x, y + drawH - 8);
        shCtx.moveTo(x + drawW + m, y + drawH);
        shCtx.lineTo(x + drawW - 8, y + drawH);
        shCtx.moveTo(x + drawW, y + drawH + m);
        shCtx.lineTo(x + drawW, y + drawH - 8);
        shCtx.stroke();
      }
    }

    shCtx.fillStyle = '#6B7280';
    shCtx.font = '18px Arial, sans-serif';
    shCtx.fillText(
      'Print at 100% scale (4×6 in / A6) — freetoolsnosignup.com Notion Studio',
      sheetW / 2,
      sheetH - 36,
    );

    const sheetBlob = await canvasToPngBlob(sheetCanvas);
    const sheetUrl = URL.createObjectURL(sheetBlob);

    return {
      singleBlob,
      singleUrl,
      singleFilename: `${baseName}-${preset}-passport.png`,
      sheetBlob,
      sheetUrl,
      sheetFilename: `${baseName}-${preset}-4photo-sheet.png`,
      presetLabel: spec.label,
      dimensionsLabel: `${spec.widthPx}×${spec.heightPx} px (${spec.mmLabel})`,
      summary: `Created ${spec.label} passport cutout${whiteBg ? ' on white studio background' : ''} plus a 4-photo printable layout sheet.`,
    };
  } finally {
    URL.revokeObjectURL(tempUrl);
  }
}

// =============================================================================
// 6. AI PROFILE PICTURE MAKER (GIF & VIDEO STUDIO)
// =============================================================================
export async function stylizeProfilePictureBrowser(
  file: File,
  style: AvatarStyle = 'cartoon',
): Promise<ProfilePicResult> {
  const { img, url: originalUrl } = await loadImageFromFile(file);
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'avatar';

  // Square portrait canvas (800x800 max for crisp avatar & fast pixel filter speed)
  const size = Math.min(800, Math.max(480, Math.min(img.naturalWidth || 640, img.naturalHeight || 640)));
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable.');

  const natW = img.naturalWidth || size;
  const natH = img.naturalHeight || size;
  const cropSide = Math.min(natW, natH);
  const sx = Math.round((natW - cropSide) / 2);
  const sy = Math.round((natH - cropSide) * 0.25);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, cropSide, cropSide, 0, 0, size, size);

  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  const total = size * size;
  const copy = new Uint8ClampedArray(data);

  if (style === 'cartoon') {
    // Cel-shading quantization + Sobel dark ink contour outlines
    const gray = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      gray[i] = 0.299 * copy[p] + 0.587 * copy[p + 1] + 0.114 * copy[p + 2];
    }
    const edges = computeSobelEdges(gray, size, size);

    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const idx = y * size + x;
        const p = idx * 4;
        // 3x3 gentle smoothing before quantization
        let sr = 0,
          sg = 0,
          sb = 0;
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const np = ((y + ky) * size + (x + kx)) * 4;
            sr += copy[np];
            sg += copy[np + 1];
            sb += copy[np + 2];
          }
        }
        const quant = (v: number) => Math.round((v / 9) / 36) * 36;
        let r = Math.min(255, quant(sr) + 10);
        let g = Math.min(255, quant(sg) + 6);
        let b = Math.min(255, quant(sb) + 4);
        if (edges[idx] > 48) {
          const ink = Math.max(0.12, 1 - (edges[idx] - 48) / 80);
          r = Math.round(r * ink);
          g = Math.round(g * ink);
          b = Math.round(b * ink);
        }
        data[p] = r;
        data[p + 1] = g;
        data[p + 2] = b;
      }
    }
  } else if (style === 'sketch') {
    // Graphite pencil sketch: grayscale + inverted box blur + Color Dodge
    const gray = new Uint8ClampedArray(total);
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      gray[i] = Math.round(0.299 * copy[p] + 0.587 * copy[p + 1] + 0.114 * copy[p + 2]);
    }
    const radius = 5;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        let invSum = 0;
        let count = 0;
        for (let ky = -radius; ky <= radius; ky += 2) {
          const yy = Math.max(0, Math.min(size - 1, y + ky));
          for (let kx = -radius; kx <= radius; kx += 2) {
            const xx = Math.max(0, Math.min(size - 1, x + kx));
            invSum += 255 - gray[yy * size + xx];
            count++;
          }
        }
        const blurInv = invSum / count;
        const base = gray[idx];
        const dodged = blurInv >= 254 ? 255 : Math.min(255, Math.round((base * 255) / (255 - blurInv)));
        // Contrast paper curve
        const toned = Math.max(18, Math.min(255, Math.round((dodged - 12) * 1.06)));
        const p = idx * 4;
        data[p] = toned;
        data[p + 1] = Math.max(15, toned - 3);
        data[p + 2] = Math.max(12, toned - 7);
      }
    }
  } else if (style === 'oil-painting') {
    // Painterly intensity-bin mode filter (radius 3, 16 bins)
    const radius = 3;
    const levels = 16;
    const intensityCount = new Int32Array(levels);
    const sumR = new Int32Array(levels);
    const sumG = new Int32Array(levels);
    const sumB = new Int32Array(levels);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        intensityCount.fill(0);
        sumR.fill(0);
        sumG.fill(0);
        sumB.fill(0);

        for (let ky = -radius; ky <= radius; ky++) {
          const yy = y + ky;
          if (yy < 0 || yy >= size) continue;
          for (let kx = -radius; kx <= radius; kx++) {
            const xx = x + kx;
            if (xx < 0 || xx >= size) continue;
            const np = (yy * size + xx) * 4;
            const r = copy[np];
            const g = copy[np + 1];
            const b = copy[np + 2];
            const bin = Math.min(levels - 1, Math.floor((((r + g + b) / 3) * levels) / 256));
            intensityCount[bin]++;
            sumR[bin] += r;
            sumG[bin] += g;
            sumB[bin] += b;
          }
        }

        let bestBin = 0;
        let maxCount = 0;
        for (let bIdx = 0; bIdx < levels; bIdx++) {
          if (intensityCount[bIdx] > maxCount) {
            maxCount = intensityCount[bIdx];
            bestBin = bIdx;
          }
        }
        const p = (y * size + x) * 4;
        data[p] = Math.min(255, Math.round((sumR[bestBin] / Math.max(1, maxCount)) * 1.05));
        data[p + 1] = Math.min(255, Math.round((sumG[bestBin] / Math.max(1, maxCount)) * 1.02));
        data[p + 2] = Math.round(sumB[bestBin] / Math.max(1, maxCount));
      }
    }
  } else if (style === 'black-white') {
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      const lum = 0.299 * copy[p] + 0.587 * copy[p + 1] + 0.114 * copy[p + 2];
      // S-curve contrast for crisp editorial monochrome portrait
      const norm = lum / 255;
      const curved = norm < 0.5 ? 2 * norm * norm : 1 - Math.pow(-2 * norm + 2, 2) / 2;
      const val = Math.round(curved * 255);
      data[p] = val;
      data[p + 1] = val;
      data[p + 2] = val;
    }
  } else if (style === 'neon') {
    const gray = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      gray[i] = 0.299 * copy[p] + 0.587 * copy[p + 1] + 0.114 * copy[p + 2];
    }
    const edges = computeSobelEdges(gray, size, size);
    for (let y = 0; y < size; y++) {
      const tGrad = y / size; // vertical gradient cyan -> violet -> magenta
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        const p = idx * 4;
        const glow = Math.min(1, Math.pow(edges[idx] / 72, 1.15));
        const baseR = copy[p] * 0.22 + 10;
        const baseG = copy[p + 1] * 0.18 + 16;
        const baseB = copy[p + 2] * 0.42 + 38;
        const neonR = 34 + tGrad * 205;
        const neonG = 211 - tGrad * 140;
        const neonB = 248;
        data[p] = Math.min(255, Math.round(baseR * (1 - glow) + neonR * glow));
        data[p + 1] = Math.min(255, Math.round(baseG * (1 - glow) + neonG * glow));
        data[p + 2] = Math.min(255, Math.round(baseB * (1 - glow) + neonB * glow));
      }
    }
  } else {
    // vintage: warm golden highlights, lifted faded shadows, radial vignette
    const half = size / 2;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        const p = idx * 4;
        const r = copy[p];
        const g = copy[p + 1];
        const b = copy[p + 2];
        const sr = Math.min(255, r * 0.62 + g * 0.38 + 26);
        const sg = Math.min(255, r * 0.26 + g * 0.64 + b * 0.08 + 18);
        const sb = Math.min(255, r * 0.14 + g * 0.3 + b * 0.44 + 22);
        const dist = Math.hypot(x - half, y - half) / half;
        const vig = Math.max(0.58, 1 - Math.max(0, dist - 0.52) * 0.72);
        data[p] = Math.round(sr * vig);
        data[p + 1] = Math.round(sg * vig);
        data[p + 2] = Math.round(sb * vig);
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const blob = await canvasToPngBlob(canvas);
  const previewUrl = URL.createObjectURL(blob);

  const labelMap: Record<AvatarStyle, string> = {
    cartoon: 'Cartoon Cel-Shaded',
    sketch: 'Pencil Sketch',
    'oil-painting': 'Oil Painting',
    'black-white': 'Black & White Editorial',
    neon: 'Neon Glow Contours',
    vintage: 'Warm Vintage Film',
  };

  return {
    blob,
    filename: `${baseName}-${style}-profile.png`,
    previewUrl,
    originalUrl,
    style,
    summary: `Browser version (${labelMap[style]}): Generated crisp ${size}×${size}px avatar locally on HTML5 Canvas.`,
  };
}
