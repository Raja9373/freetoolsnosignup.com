// Batch 11 — Real HTML5 Canvas Image Processing Engine (Photopea / TinyWow Benchmark)
// Pure client-side Canvas & ImageData pixel manipulation — zero fake filters or mock previews.

export interface LoadedImageInfo {
  img: HTMLImageElement;
  name: string;
  width: number;
  height: number;
}

export function loadImageFromFile(file: File): Promise<LoadedImageInfo> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({
        img,
        name: file.name || 'image.png',
        width: img.naturalWidth || img.width || 800,
        height: img.naturalHeight || img.height || 600,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode image. Please upload a valid JPG, PNG, or WebP file.'));
    };
    img.src = url;
  });
}

/**
 * Generates a vibrant multi-color sample landscape canvas (800x520) as an HTMLImageElement
 * so users or automated tests can test tools in 1 click without needing a local file.
 */
export function createSampleDemoImage(): Promise<LoadedImageInfo> {
  return new Promise((resolve, reject) => {
    const c = document.createElement('canvas');
    c.width = 800;
    c.height = 520;
    const ctx = c.getContext('2d')!;

    // Sky gradient (blue -> warm sunset)
    const sky = ctx.createLinearGradient(0, 0, 800, 320);
    sky.addColorStop(0, '#1D4ED8');
    sky.addColorStop(0.55, '#7C3AED');
    sky.addColorStop(1, '#F59E0B');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 800, 340);

    // Sun
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(620, 120, 48, 0, Math.PI * 2);
    ctx.fill();

    // Mountains
    ctx.fillStyle = '#0A1633';
    ctx.beginPath();
    ctx.moveTo(0, 340);
    ctx.lineTo(180, 175);
    ctx.lineTo(360, 340);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1E3A8A';
    ctx.beginPath();
    ctx.moveTo(230, 340);
    ctx.lineTo(460, 150);
    ctx.lineTo(710, 340);
    ctx.closePath();
    ctx.fill();

    // Foreground meadow
    const meadow = ctx.createLinearGradient(0, 340, 0, 520);
    meadow.addColorStop(0, '#10B981');
    meadow.addColorStop(1, '#047857');
    ctx.fillStyle = meadow;
    ctx.fillRect(0, 340, 800, 180);

    // Vivid foreground geometric landmark for crisp edge/rotation verification
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(90, 260, 110, 150);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(122, 300, 46, 56);

    const dataUrl = c.toDataURL('image/png');
    const img = new Image();
    img.onload = () => {
      resolve({
        img,
        name: 'sample-landscape.png',
        width: 800,
        height: 520,
      });
    };
    img.onerror = () => reject(new Error('Failed to create sample image.'));
    img.src = dataUrl;
  });
}

export async function downloadCanvasAsFile(
  canvas: HTMLCanvasElement,
  filename: string,
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp' = 'image/png',
  quality = 0.94,
): Promise<void> {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), mimeType, quality),
  );
  if (!blob) throw new Error('Failed to encode output image.');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function getScaledDims(w: number, h: number, maxDim = 960): { w: number; h: number } {
  const scale = Math.min(1, maxDim / Math.max(w, h, 1));
  return {
    w: Math.max(1, Math.round(w * scale)),
    h: Math.max(1, Math.round(h * scale)),
  };
}

// ─── 1 & 2. Rotate & Flip ─────────────────────────────────────────────────────
export function renderTransformToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    angleDeg: number; // 0, 90, 180, 270 or custom
    flipH: boolean;
    flipV: boolean;
    maxPreviewDim?: number;
  },
): { outWidth: number; outHeight: number } {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const scale = opts.maxPreviewDim ? Math.min(1, opts.maxPreviewDim / Math.max(nw, nh)) : 1;
  const srcW = Math.max(1, Math.round(nw * scale));
  const srcH = Math.max(1, Math.round(nh * scale));

  const rad = (opts.angleDeg * Math.PI) / 180;
  const absCos = Math.abs(Math.cos(rad));
  const absSin = Math.abs(Math.sin(rad));

  const outW = Math.max(1, Math.round(srcW * absCos + srcH * absSin));
  const outH = Math.max(1, Math.round(srcW * absSin + srcH * absCos));

  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, outW, outH);
  ctx.save();
  ctx.translate(outW / 2, outH / 2);
  ctx.rotate(rad);
  ctx.scale(opts.flipH ? -1 : 1, opts.flipV ? -1 : 1);
  ctx.drawImage(img, -srcW / 2, -srcH / 2, srcW, srcH);
  ctx.restore();

  // Compute true full-resolution output dimensions even during preview scaling
  const fullOutW = Math.max(1, Math.round(nw * absCos + nh * absSin));
  const fullOutH = Math.max(1, Math.round(nw * absSin + nh * absCos));
  return { outWidth: fullOutW, outHeight: fullOutH };
}

// ─── 3. Image Sharpener (Real 3x3 Unsharp Convolution Kernel) ──────────────────
export function renderSharpenedToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  strengthPct: number, // 0..200
  maxPreviewDim?: number,
): void {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const { w, h } = maxPreviewDim ? getScaledDims(nw, nh, maxPreviewDim) : { w: nw, h: nh };

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);

  const amount = Math.max(0, Math.min(200, strengthPct)) / 100;
  if (amount <= 0 || w < 3 || h < 3) return;

  const srcData = ctx.getImageData(0, 0, w, h);
  const dstData = ctx.createImageData(w, h);
  const s = srcData.data;
  const d = dstData.data;

  // Real 3x3 sharpen kernel: [0, -a, 0, -a, 1 + 4a, -a, 0, -a, 0]
  const a = amount * 0.9;
  const center = 1 + 4 * a;

  for (let y = 0; y < h; y++) {
    const yUp = Math.max(0, y - 1);
    const yDn = Math.min(h - 1, y + 1);
    for (let x = 0; x < w; x++) {
      const xLt = Math.max(0, x - 1);
      const xRt = Math.min(w - 1, x + 1);
      const idx = (y * w + x) * 4;
      const up = (yUp * w + x) * 4;
      const dn = (yDn * w + x) * 4;
      const lt = (y * w + xLt) * 4;
      const rt = (y * w + xRt) * 4;

      for (let c = 0; c < 3; c++) {
        const v = s[idx + c] * center - (s[up + c] + s[dn + c] + s[lt + c] + s[rt + c]) * a;
        d[idx + c] = v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
      }
      d[idx + 3] = s[idx + 3];
    }
  }
  ctx.putImageData(dstData, 0, 0);
}

// ─── 4. Image Blur Tool (Global Blur + Interactive Brush Strokes) ─────────────
export interface BlurBrushStroke {
  nx: number; // normalized 0..1 x
  ny: number; // normalized 0..1 y
  radiusNorm: number; // relative to min(w,h)
}

export function renderBlurToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    globalBlurPx: number;
    brushBlurPx: number;
    strokes: BlurBrushStroke[];
    maxPreviewDim?: number;
  },
): void {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const { w, h } = opts.maxPreviewDim ? getScaledDims(nw, nh, opts.maxPreviewDim) : { w: nw, h: nh };

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  // Base layer with optional global blur
  ctx.save();
  if (opts.globalBlurPx > 0) {
    ctx.filter = `blur(${opts.globalBlurPx}px)`;
  }
  // Draw slightly oversized into edge to avoid transparent edge bleed on blur
  ctx.drawImage(img, 0, 0, w, h);
  ctx.restore();

  // If user painted brush blur strokes, create an offscreen heavily-blurred layer and stamp clipped circles
  if (opts.strokes.length > 0 && opts.brushBlurPx > 0) {
    const blurLayer = document.createElement('canvas');
    blurLayer.width = w;
    blurLayer.height = h;
    const bCtx = blurLayer.getContext('2d')!;
    bCtx.filter = `blur(${opts.brushBlurPx}px)`;
    bCtx.drawImage(img, 0, 0, w, h);

    const minDim = Math.min(w, h);
    ctx.save();
    ctx.beginPath();
    for (const s of opts.strokes) {
      const cx = s.nx * w;
      const cy = s.ny * h;
      const r = Math.max(4, s.radiusNorm * minDim);
      ctx.moveTo(cx + r, cy);
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
    }
    ctx.clip();
    ctx.drawImage(blurLayer, 0, 0, w, h);
    ctx.restore();
  }
}

// ─── 5. Image Grayscale (Real ITU-R BT.709 Luminance) ─────────────────────────
export function renderGrayscaleToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: { intensityPct: number; contrastPct: number; maxPreviewDim?: number },
): void {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const { w, h } = opts.maxPreviewDim ? getScaledDims(nw, nh, opts.maxPreviewDim) : { w: nw, h: nh };

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const mix = Math.max(0, Math.min(100, opts.intensityPct)) / 100;
  const cVal = Math.max(-100, Math.min(100, opts.contrastPct)) * 2.55;
  const cFactor = (259 * (cVal + 255)) / (255 * (259 - cVal));

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    let nr = r * (1 - mix) + lum * mix;
    let ng = g * (1 - mix) + lum * mix;
    let nb = b * (1 - mix) + lum * mix;

    if (opts.contrastPct !== 0) {
      nr = cFactor * (nr - 128) + 128;
      ng = cFactor * (ng - 128) + 128;
      nb = cFactor * (nb - 128) + 128;
    }

    d[i] = Math.max(0, Math.min(255, Math.round(nr)));
    d[i + 1] = Math.max(0, Math.min(255, Math.round(ng)));
    d[i + 2] = Math.max(0, Math.min(255, Math.round(nb)));
  }
  ctx.putImageData(imgData, 0, 0);
}

// ─── 6. Image Sepia (Real Sepia Tone Matrix) ──────────────────────────────────
export function renderSepiaToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: { intensityPct: number; warmthPct: number; vignette: boolean; maxPreviewDim?: number },
): void {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const { w, h } = opts.maxPreviewDim ? getScaledDims(nw, nh, opts.maxPreviewDim) : { w: nw, h: nh };

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const mix = Math.max(0, Math.min(100, opts.intensityPct)) / 100;
  const warmBoost = (opts.warmthPct || 0) * 0.35;

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];

    const sr = 0.393 * r + 0.769 * g + 0.189 * b + warmBoost;
    const sg = 0.349 * r + 0.686 * g + 0.168 * b + warmBoost * 0.3;
    const sb = 0.272 * r + 0.534 * g + 0.131 * b - warmBoost * 0.25;

    d[i] = Math.max(0, Math.min(255, Math.round(r * (1 - mix) + sr * mix)));
    d[i + 1] = Math.max(0, Math.min(255, Math.round(g * (1 - mix) + sg * mix)));
    d[i + 2] = Math.max(0, Math.min(255, Math.round(b * (1 - mix) + sb * mix)));
  }
  ctx.putImageData(imgData, 0, 0);

  if (opts.vignette) {
    const grad = ctx.createRadialGradient(
      w / 2,
      h / 2,
      Math.min(w, h) * 0.32,
      w / 2,
      h / 2,
      Math.max(w, h) * 0.75,
    );
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(38,22,8,0.52)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
}

// ─── 7. Image Brightness / Contrast / Saturation ──────────────────────────────
export function renderBrightnessContrastToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    brightness: number; // -100..+100 (0 default)
    contrast: number; // -100..+100 (0 default)
    saturation: number; // -100..+100 (0 default)
    maxPreviewDim?: number;
  },
): void {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const { w, h } = opts.maxPreviewDim ? getScaledDims(nw, nh, opts.maxPreviewDim) : { w: nw, h: nh };

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  const bOffset = (opts.brightness / 100) * 140;
  const cClamped = Math.max(-99, Math.min(99, opts.contrast)) * 2.55;
  const cFactor = (259 * (cClamped + 255)) / (255 * (259 - cClamped));
  const satMult = 1 + opts.saturation / 100;

  for (let i = 0; i < d.length; i += 4) {
    let r = d[i] + bOffset;
    let g = d[i + 1] + bOffset;
    let b = d[i + 2] + bOffset;

    r = cFactor * (r - 128) + 128;
    g = cFactor * (g - 128) + 128;
    b = cFactor * (b - 128) + 128;

    if (satMult !== 1) {
      const gray = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      r = gray + (r - gray) * satMult;
      g = gray + (g - gray) * satMult;
      b = gray + (b - gray) * satMult;
    }

    d[i] = r < 0 ? 0 : r > 255 ? 255 : Math.round(r);
    d[i + 1] = g < 0 ? 0 : g > 255 ? 255 : Math.round(g);
    d[i + 2] = b < 0 ? 0 : b > 255 ? 255 : Math.round(b);
  }
  ctx.putImageData(imgData, 0, 0);
}

// ─── 8. Image Border / Frame ──────────────────────────────────────────────────
export type FrameStyle = 'solid' | 'double' | 'polaroid';

export function renderBorderFrameToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    borderWidth: number; // px in full res
    borderColor: string;
    matWidth: number;
    matColor: string;
    style: FrameStyle;
    caption?: string;
    maxPreviewDim?: number;
  },
): { outWidth: number; outHeight: number } {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;

  const bwFull = Math.max(0, Math.round(opts.borderWidth));
  const mwFull = opts.style === 'double' ? Math.max(0, Math.round(opts.matWidth)) : 0;
  const polaroidExtraFull = opts.style === 'polaroid' ? Math.max(48, Math.round(nw * 0.12)) : 0;

  const fullOutW = nw + (bwFull + mwFull) * 2;
  const fullOutH = nh + (bwFull + mwFull) * 2 + polaroidExtraFull;

  const scale = opts.maxPreviewDim ? Math.min(1, opts.maxPreviewDim / Math.max(fullOutW, fullOutH)) : 1;
  const cw = Math.max(1, Math.round(fullOutW * scale));
  const ch = Math.max(1, Math.round(fullOutH * scale));
  const bw = Math.round(bwFull * scale);
  const mw = Math.round(mwFull * scale);
  const imgW = Math.max(1, Math.round(nw * scale));
  const imgH = Math.max(1, Math.round(nh * scale));

  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, cw, ch);

  // Outer border fill
  ctx.fillStyle = opts.borderColor;
  ctx.fillRect(0, 0, cw, ch);

  // Inner mat if double frame
  if (mw > 0) {
    ctx.fillStyle = opts.matColor;
    ctx.fillRect(bw, bw, cw - bw * 2, ch - bw * 2 - Math.round(polaroidExtraFull * scale));
  }

  // Draw photo inside frame
  const imgX = bw + mw;
  const imgY = bw + mw;
  ctx.drawImage(img, imgX, imgY, imgW, imgH);

  // Subtle inner hairline on double frame
  if (opts.style === 'double' && bw > 2) {
    ctx.strokeStyle = opts.matColor;
    ctx.lineWidth = Math.max(1, Math.round(2 * scale));
    ctx.strokeRect(
      Math.round(bw * 0.45),
      Math.round(bw * 0.45),
      cw - Math.round(bw * 0.9),
      ch - Math.round(bw * 0.9),
    );
  }

  // Polaroid bottom caption
  if (opts.style === 'polaroid' && opts.caption?.trim()) {
    const bottomCenterY = imgY + imgH + Math.round((ch - (imgY + imgH)) / 2);
    const fontSize = Math.max(14, Math.round(polaroidExtraFull * scale * 0.36));
    ctx.fillStyle = opts.borderColor === '#0A1633' || opts.borderColor === '#111827' ? '#FFFFFF' : '#0A1633';
    ctx.font = `700 ${fontSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(opts.caption.trim(), cw / 2, bottomCenterY, cw - bw * 2);
  }

  return { outWidth: fullOutW, outHeight: fullOutH };
}

// ─── 9. Image Round Corner (Transparent Corners PNG) ───────────────────────────
export function renderRoundCornerToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  radiusPx: number,
  maxPreviewDim?: number,
): { appliedRadius: number } {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const maxAllowed = Math.floor(Math.min(nw, nh) / 2);
  const clampedFullR = Math.max(0, Math.min(maxAllowed, Math.round(radiusPx)));

  const scale = maxPreviewDim ? Math.min(1, maxPreviewDim / Math.max(nw, nh)) : 1;
  const w = Math.max(1, Math.round(nw * scale));
  const h = Math.max(1, Math.round(nh * scale));
  const r = Math.min(Math.floor(Math.min(w, h) / 2), Math.round(clampedFullR * scale));

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h); // Guarantees transparent RGBA corners

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(w - r, 0);
  ctx.quadraticCurveTo(w, 0, w, r);
  ctx.lineTo(w, h - r);
  ctx.quadraticCurveTo(w, h, w - r, h);
  ctx.lineTo(r, h);
  ctx.quadraticCurveTo(0, h, 0, h - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(img, 0, 0, w, h);
  ctx.restore();

  return { appliedRadius: clampedFullR };
}

// ─── 10. Meme Generator (1080x1080 JPG + Built-in Templates + Outlined Text) ──
export interface MemeTemplateDef {
  id: string;
  label: string;
  defaultTop: string;
  defaultBottom: string;
}

export const MEME_TEMPLATES: MemeTemplateDef[] = [
  { id: 'drake', label: 'Two-Choice Approval', defaultTop: 'WRITING REGEX BY HAND', defaultBottom: 'TESTING ONE CLEAN TOOL' },
  { id: 'focus', label: 'Spotlight Drama', defaultTop: 'ME AT 11:59 PM', defaultBottom: 'FIXING ONE LAST PIXEL' },
  { id: 'stonks', label: 'Productivity Surge', defaultTop: 'ZERO SIGNUPS NEEDED', defaultBottom: 'INSTANT JPG DOWNLOAD' },
  { id: 'brain', label: 'Galaxy Mind', defaultTop: 'READING THE DOCS', defaultBottom: 'RUNNING LIVE TESTS FIRST' },
  { id: 'classic-gold', label: 'Gold Burst Classic', defaultTop: 'WHEN THE BUILD PASSES', defaultBottom: 'ON THE VERY FIRST TRY' },
  { id: 'minimal-dark', label: 'Dark Studio Caption', defaultTop: 'EXPECTATION: 5 MINUTES', defaultBottom: 'REALITY: 3 HOURS LATER' },
];

function drawMemeTemplateBackground(
  ctx: CanvasRenderingContext2D,
  templateId: string,
  size: number,
): void {
  if (templateId === 'drake') {
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(0, 0, size, size / 2);
    ctx.fillStyle = '#DBEAFE';
    ctx.fillRect(0, size / 2, size, size / 2);
    ctx.strokeStyle = '#0A1633';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.moveTo(size * 0.42, 0);
    ctx.lineTo(size * 0.42, size);
    ctx.stroke();

    // Stylized disapproval / approval icons in left panels
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(size * 0.21, size * 0.25, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(size * 0.21 - 45, size * 0.25 - 45);
    ctx.lineTo(size * 0.21 + 45, size * 0.25 + 45);
    ctx.moveTo(size * 0.21 + 45, size * 0.25 - 45);
    ctx.lineTo(size * 0.21 - 45, size * 0.25 + 45);
    ctx.stroke();

    ctx.fillStyle = '#16A34A';
    ctx.beginPath();
    ctx.arc(size * 0.21, size * 0.75, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(size * 0.21 - 50, size * 0.75 + 5);
    ctx.lineTo(size * 0.21 - 12, size * 0.75 + 45);
    ctx.lineTo(size * 0.21 + 55, size * 0.75 - 40);
    ctx.stroke();
    return;
  }

  if (templateId === 'stonks') {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#0F172A');
    grad.addColorStop(1, '#1E3A8A');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;
    for (let p = 120; p < size; p += 120) {
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();
    }
    // Upward arrow
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 28;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(110, 820);
    ctx.lineTo(360, 620);
    ctx.lineTo(540, 700);
    ctx.lineTo(930, 260);
    ctx.stroke();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(960, 220);
    ctx.lineTo(840, 250);
    ctx.lineTo(935, 345);
    ctx.closePath();
    ctx.fill();
    return;
  }

  if (templateId === 'brain') {
    const g = ctx.createRadialGradient(size / 2, size / 2, 40, size / 2, size / 2, size * 0.65);
    g.addColorStop(0, '#E879F9');
    g.addColorStop(0.35, '#7C3AED');
    g.addColorStop(1, '#090D16');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 3;
    for (let r = 100; r <= 480; r += 90) {
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    return;
  }

  if (templateId === 'classic-gold') {
    const g = ctx.createRadialGradient(size / 2, size / 2, 60, size / 2, size / 2, size * 0.72);
    g.addColorStop(0, '#FDE68A');
    g.addColorStop(0.5, '#D97706');
    g.addColorStop(1, '#78350F');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    return;
  }

  if (templateId === 'minimal-dark') {
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#E5C158';
    ctx.lineWidth = 8;
    ctx.strokeRect(36, 36, size - 72, size - 72);
    return;
  }

  // 'focus' default
  const bg = ctx.createLinearGradient(0, 0, size, size);
  bg.addColorStop(0, '#0A1633');
  bg.addColorStop(0.5, '#4C1D95');
  bg.addColorStop(1, '#C9A227');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);
  const spot = ctx.createRadialGradient(size * 0.5, size * 0.5, 30, size * 0.5, size * 0.5, 420);
  spot.addColorStop(0, 'rgba(255,255,255,0.28)');
  spot.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, size, size);
}

function wrapMemeText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

export function renderMeme1080Canvas(
  canvas: HTMLCanvasElement,
  opts: {
    customImg: HTMLImageElement | null;
    templateId: string;
    topText: string;
    bottomText: string;
    fontSize: number; // ~44..110 on 1080 scale
    textColor: string;
    strokeColor: string;
    uppercase: boolean;
    fitMode?: 'cover' | 'contain';
  },
): void {
  const SIZE = 1080;
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d')!;

  // Background fill (pure opaque so JPG export never turns black/muddy)
  ctx.fillStyle = '#0A1633';
  ctx.fillRect(0, 0, SIZE, SIZE);

  if (opts.customImg) {
    const img = opts.customImg;
    const nw = img.naturalWidth || img.width || SIZE;
    const nh = img.naturalHeight || img.height || SIZE;
    const scale =
      opts.fitMode === 'contain'
        ? Math.min(SIZE / nw, SIZE / nh)
        : Math.max(SIZE / nw, SIZE / nh);
    const dw = nw * scale;
    const dh = nh * scale;
    const dx = (SIZE - dw) / 2;
    const dy = (SIZE - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    drawMemeTemplateBackground(ctx, opts.templateId, SIZE);
  }

  const fontSize = Math.max(36, Math.min(120, Math.round(opts.fontSize)));
  ctx.font = `900 ${fontSize}px Impact, "Arial Black", "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;
  ctx.lineWidth = Math.max(6, Math.round(fontSize * 0.16));
  ctx.strokeStyle = opts.strokeColor;
  ctx.fillStyle = opts.textColor;

  const maxWidth = SIZE - 96;
  const lineHeight = Math.round(fontSize * 1.15);

  const rawTop = opts.uppercase ? opts.topText.toUpperCase() : opts.topText;
  const topLines = wrapMemeText(ctx, rawTop, maxWidth);
  ctx.textBaseline = 'top';
  topLines.forEach((line, idx) => {
    const y = 44 + idx * lineHeight;
    ctx.strokeText(line, SIZE / 2, y);
    ctx.fillText(line, SIZE / 2, y);
  });

  const rawBottom = opts.uppercase ? opts.bottomText.toUpperCase() : opts.bottomText;
  const bottomLines = wrapMemeText(ctx, rawBottom, maxWidth);
  ctx.textBaseline = 'bottom';
  bottomLines.forEach((line, idx) => {
    const fromBottomIdx = bottomLines.length - 1 - idx;
    const y = SIZE - 44 - fromBottomIdx * lineHeight;
    ctx.strokeText(line, SIZE / 2, y);
    ctx.fillText(line, SIZE / 2, y);
  });
}
