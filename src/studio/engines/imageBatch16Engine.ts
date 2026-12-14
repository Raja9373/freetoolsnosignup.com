// Batch 16 — Real HTML5 Canvas Social Resizers, Passport Sheet, Signature, PDF & Format Engine
// Pure client-side Canvas, pdf-lib & pdfjs-dist processing — zero CSS-only filters or fake previews.

import { PDFDocument } from 'pdf-lib';
import { getPdfJs } from './pdfBatch2Engine';
import { hexToRgb } from './imageBatch13Engine';

export type BgFitMode = 'blur' | 'solid' | 'cover';

export interface CanvasTextLayer {
  text: string;
  color: string;
  strokeColor: string;
  fontSize: number;
  yPct: number; // 15..85
}

// Helper: draw image using cover or contain into a target rectangle
function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  targetW: number,
  targetH: number,
  zoom = 1,
  panXPct = 0,
  panYPct = 0,
): void {
  const nw = img.naturalWidth || img.width || 1;
  const nh = img.naturalHeight || img.height || 1;
  const baseScale = Math.max(targetW / nw, targetH / nh) * Math.max(1, zoom);
  const drawW = nw * baseScale;
  const drawH = nh * baseScale;
  const maxOffsetX = Math.max(0, (drawW - targetW) / 2);
  const maxOffsetY = Math.max(0, (drawH - targetH) / 2);
  const dx = (targetW - drawW) / 2 + (panXPct / 100) * maxOffsetX;
  const dy = (targetH - drawH) / 2 + (panYPct / 100) * maxOffsetY;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

function drawBlurredBackdrop(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  blurPx = 22,
): void {
  // Multi-pass low-res downscale/upscale for universally supported pixel blur (zero CSS filter dependency)
  const smallW = Math.max(16, Math.round(w / Math.max(8, blurPx)));
  const smallH = Math.max(16, Math.round(h / Math.max(8, blurPx)));
  const tmp = document.createElement('canvas');
  tmp.width = smallW;
  tmp.height = smallH;
  const tCtx = tmp.getContext('2d')!;
  tCtx.imageSmoothingEnabled = true;
  tCtx.imageSmoothingQuality = 'high';
  drawCoverImage(tCtx, img, smallW, smallH, 1.08, 0, 0);

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(tmp, 0, 0, w, h);
  ctx.fillStyle = 'rgba(10, 22, 51, 0.28)';
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function drawFittedBackdropAndSubject(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  opts: {
    fitMode: BgFitMode;
    bgColor: string;
    zoom?: number;
    panXPct?: number;
    panYPct?: number;
  },
): void {
  if (opts.fitMode === 'cover') {
    ctx.fillStyle = opts.bgColor;
    ctx.fillRect(0, 0, w, h);
    drawCoverImage(ctx, img, w, h, opts.zoom ?? 1, opts.panXPct ?? 0, opts.panYPct ?? 0);
    return;
  }

  if (opts.fitMode === 'blur') {
    drawBlurredBackdrop(ctx, img, w, h, 24);
  } else {
    ctx.fillStyle = opts.bgColor;
    ctx.fillRect(0, 0, w, h);
  }

  const nw = img.naturalWidth || img.width || 1;
  const nh = img.naturalHeight || img.height || 1;
  const scale = Math.min(w / nw, h / nh) * (opts.zoom ?? 1);
  const drawW = nw * scale;
  const drawH = nh * scale;
  const dx = (w - drawW) / 2 + ((opts.panXPct ?? 0) / 100) * Math.max(0, (w - drawW) * 0.5);
  const dy = (h - drawH) / 2 + ((opts.panYPct ?? 0) / 100) * Math.max(0, (h - drawH) * 0.5);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

function drawWrappedBoldText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  centerY: number,
  maxWidth: number,
  fontSize: number,
  fillColor: string,
  strokeColor: string,
): void {
  const clean = text.trim();
  if (!clean) return;
  ctx.save();
  ctx.font = `900 ${fontSize}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(4, Math.round(fontSize * 0.14));
  ctx.strokeStyle = strokeColor;
  ctx.fillStyle = fillColor;

  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);

  const lineHeight = fontSize * 1.15;
  const startY = centerY - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, idx) => {
    const y = startY + idx * lineHeight;
    ctx.strokeText(line, centerX, y);
    ctx.fillText(line, centerX, y);
  });
  ctx.restore();
}

// ─── 1. YouTube Thumbnail Maker (1280x640 Default / 1280x720 HD) ─────────────
export function renderYouTubeThumbnailToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement | null,
  opts: {
    width: number; // 1280
    height: number; // 640 or 720
    bgColor: string;
    fitMode: BgFitMode;
    headline: string;
    badgeText: string;
    textColor: string;
    strokeColor: string;
    fontSize: number;
    textYPct: number;
  },
): void {
  canvas.width = opts.width;
  canvas.height = opts.height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = opts.bgColor;
  ctx.fillRect(0, 0, opts.width, opts.height);

  if (img) {
    drawFittedBackdropAndSubject(ctx, img, opts.width, opts.height, {
      fitMode: opts.fitMode,
      bgColor: opts.bgColor,
    });
  }

  // Subtle dark gradient scrim for punchy readability when text exists
  if (opts.headline.trim()) {
    const grad = ctx.createLinearGradient(0, opts.height * 0.35, 0, opts.height);
    grad.addColorStop(0, 'rgba(10,22,51,0)');
    grad.addColorStop(1, 'rgba(10,22,51,0.58)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, opts.width, opts.height);

    drawWrappedBoldText(
      ctx,
      opts.headline,
      opts.width / 2,
      (opts.textYPct / 100) * opts.height,
      opts.width * 0.86,
      opts.fontSize,
      opts.textColor,
      opts.strokeColor,
    );
  }

  if (opts.badgeText.trim()) {
    const padX = 24;
    ctx.save();
    ctx.font = '800 30px Inter, system-ui, sans-serif';
    const label = opts.badgeText.trim().toUpperCase();
    const tw = ctx.measureText(label).width;
    const bw = tw + padX * 2;
    const bh = 52;
    const bx = 42;
    const by = 36;
    ctx.fillStyle = '#E5C158';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#0A1633';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + padX, by + bh / 2 + 1);
    ctx.restore();
  }
}

// ─── 2 & 3. Instagram Post (1080x1080) & Story (1080x1920) Resizer ────────────
export function renderSocialCanvasResizer(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    targetW: number;
    targetH: number;
    fitMode: BgFitMode;
    bgColor: string;
    zoom: number;
    panXPct: number;
    panYPct: number;
  },
): void {
  canvas.width = opts.targetW;
  canvas.height = opts.targetH;
  const ctx = canvas.getContext('2d')!;
  drawFittedBackdropAndSubject(ctx, img, opts.targetW, opts.targetH, opts);
}

// ─── 4. Facebook Cover Maker (820x312) ────────────────────────────────────────
export function renderFacebookCoverToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement | null,
  opts: {
    bgColor: string;
    fitMode: BgFitMode;
    zoom: number;
    panXPct: number;
    panYPct: number;
    headline: string;
    subtext: string;
    textColor: string;
  },
): void {
  const W = 820;
  const H = 312;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = opts.bgColor;
  ctx.fillRect(0, 0, W, H);

  if (img) {
    drawFittedBackdropAndSubject(ctx, img, W, H, opts);
  }

  if (opts.headline.trim() || opts.subtext.trim()) {
    const scrim = ctx.createLinearGradient(0, 0, W, 0);
    scrim.addColorStop(0, 'rgba(10,22,51,0.52)');
    scrim.addColorStop(0.5, 'rgba(10,22,51,0.34)');
    scrim.addColorStop(1, 'rgba(10,22,51,0.52)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, H);
  }

  if (opts.headline.trim()) {
    drawWrappedBoldText(ctx, opts.headline, W / 2, H * 0.44, W * 0.82, 42, opts.textColor, '#0A1633');
  }
  if (opts.subtext.trim()) {
    drawWrappedBoldText(ctx, opts.subtext, W / 2, H * 0.67, W * 0.8, 22, '#E5C158', '#0A1633');
  }
}

// ─── 5. WhatsApp DP Maker (500x500 Circle/Square Crop) ─────────────────────────
export function renderWhatsAppDpToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    fitMode: BgFitMode;
    bgColor: string;
    zoom: number;
    panXPct: number;
    panYPct: number;
    circleFrame: boolean;
    borderColor: string;
    borderWidth: number;
    showGuideOverlay?: boolean;
  },
): void {
  const SIZE = 500;
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, SIZE, SIZE);

  if (opts.circleFrame) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2 - Math.max(0, opts.borderWidth / 2), 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    drawFittedBackdropAndSubject(ctx, img, SIZE, SIZE, opts);
    ctx.restore();

    if (opts.borderWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2 - opts.borderWidth / 2, 0, Math.PI * 2);
      ctx.strokeStyle = opts.borderColor;
      ctx.lineWidth = opts.borderWidth;
      ctx.stroke();
      ctx.restore();
    }
  } else {
    drawFittedBackdropAndSubject(ctx, img, SIZE, SIZE, opts);
    if (opts.showGuideOverlay) {
      ctx.save();
      ctx.strokeStyle = 'rgba(229, 193, 88, 0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2 - 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

// ─── 6. Passport Photo Sheet Maker (35x45mm = 413x531px & 2x2in = 600x600px) ──
export type PassportPrintStandard = '35x45mm' | '2x2in';
export type PassportSheetCount = 1 | 4 | 6 | 8;

export function renderPassportSheetToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    standard: PassportPrintStandard;
    sheetCount: PassportSheetCount;
    bgColor: string; // #FFFFFF default
    zoom: number;
    panXPct: number;
    panYPct: number;
    showCutGuides: boolean;
  },
): { tileW: number; tileH: number; sheetW: number; sheetH: number } {
  const tileW = opts.standard === '35x45mm' ? 413 : 600;
  const tileH = opts.standard === '35x45mm' ? 531 : 600;

  // Render crisp single tile onto offscreen canvas
  const tileCanvas = document.createElement('canvas');
  tileCanvas.width = tileW;
  tileCanvas.height = tileH;
  const tCtx = tileCanvas.getContext('2d')!;
  tCtx.fillStyle = opts.bgColor;
  tCtx.fillRect(0, 0, tileW, tileH);
  drawCoverImage(tCtx, img, tileW, tileH, opts.zoom, opts.panXPct, opts.panYPct);

  if (opts.sheetCount === 1) {
    canvas.width = tileW;
    canvas.height = tileH;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(tileCanvas, 0, 0);
    return { tileW, tileH, sheetW: tileW, sheetH: tileH };
  }

  const cols = opts.sheetCount === 4 ? 2 : opts.sheetCount === 6 ? 3 : 4;
  const rows = 2;
  const pad = 44;
  const gap = 26;
  const sheetW = pad * 2 + cols * tileW + (cols - 1) * gap;
  const sheetH = pad * 2 + rows * tileH + (rows - 1) * gap;

  canvas.width = sheetW;
  canvas.height = sheetH;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, sheetW, sheetH);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const dx = pad + c * (tileW + gap);
      const dy = pad + r * (tileH + gap);
      ctx.drawImage(tileCanvas, dx, dy);
      if (opts.showCutGuides) {
        ctx.save();
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 2;
        ctx.strokeRect(dx, dy, tileW, tileH);
        ctx.restore();
      }
    }
  }

  return { tileW, tileH, sheetW, sheetH };
}

// ─── 8. Multi-Image to A4 PDF Generator & Canvas Preview ──────────────────────
export interface PdfPageInputItem {
  img: HTMLImageElement;
  name: string;
}

export function renderA4PreviewToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    orientation: 'portrait' | 'landscape';
    marginPx: number;
  },
): void {
  const W = opts.orientation === 'portrait' ? 595 : 842;
  const H = opts.orientation === 'portrait' ? 842 : 595;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  const usableW = Math.max(20, W - opts.marginPx * 2);
  const usableH = Math.max(20, H - opts.marginPx * 2);
  const nw = img.naturalWidth || img.width || 1;
  const nh = img.naturalHeight || img.height || 1;
  const scale = Math.min(usableW / nw, usableH / nh);
  const dw = nw * scale;
  const dh = nh * scale;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
}

export async function buildMultiImageA4Pdf(
  items: PdfPageInputItem[],
  opts: {
    orientation: 'portrait' | 'landscape';
    marginPt: number;
  },
): Promise<Blob> {
  if (items.length === 0) throw new Error('Please upload at least one image.');
  const doc = await PDFDocument.create();
  const pageW = opts.orientation === 'portrait' ? 595.28 : 841.89;
  const pageH = opts.orientation === 'portrait' ? 841.89 : 595.28;

  for (const item of items) {
    const tmpCanvas = document.createElement('canvas');
    const nw = item.img.naturalWidth || item.img.width || 800;
    const nh = item.img.naturalHeight || item.img.height || 600;
    tmpCanvas.width = nw;
    tmpCanvas.height = nh;
    const ctx = tmpCanvas.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, nw, nh);
    ctx.drawImage(item.img, 0, 0, nw, nh);

    const jpgBlob = await new Promise<Blob>((res, rej) => {
      tmpCanvas.toBlob((b) => (b ? res(b) : rej(new Error('Image encode failed'))), 'image/jpeg', 0.92);
    });
    const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
    const embedded = await doc.embedJpg(jpgBytes);

    const page = doc.addPage([pageW, pageH]);
    const usableW = Math.max(40, pageW - opts.marginPt * 2);
    const usableH = Math.max(40, pageH - opts.marginPt * 2);
    const scale = Math.min(usableW / nw, usableH / nh);
    const dw = nw * scale;
    const dh = nh * scale;

    page.drawImage(embedded, {
      x: (pageW - dw) / 2,
      y: (pageH - dh) / 2,
      width: dw,
      height: dh,
    });
  }

  const outBytes = await doc.save();
  const copy = new Uint8Array(outBytes.byteLength);
  copy.set(outBytes);
  return new Blob([copy], { type: 'application/pdf' });
}

// ─── 9. PDF to JPG Canvas Page Renderer (pdfjs-dist) ──────────────────────────
export interface RenderedPdfJpgPage {
  pageNumber: number;
  width: number;
  height: number;
  dataUrl: string;
  sizeBytes: number;
}

export async function renderPdfPagesToJpg(
  file: File,
  opts: {
    scale: number; // 1.5 | 2.0 | 2.5
    quality: number; // 0.85..0.95
    firstPageOnly?: boolean;
  },
): Promise<{ totalPages: number; rendered: RenderedPdfJpgPage[] }> {
  const raw = new Uint8Array(await file.arrayBuffer());
  const pdfjs = await getPdfJs();
  const pdf = await pdfjs.getDocument({ data: raw.slice() }).promise;
  const totalPages = pdf.numPages;
  const limit = opts.firstPageOnly ? 1 : totalPages;
  const rendered: RenderedPdfJpgPage[] = [];

  for (let p = 1; p <= limit; p++) {
    const page = await pdf.getPage(p);
    const viewport = page.getViewport({ scale: opts.scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    const jpgBlob = await new Promise<Blob>((res, rej) => {
      canvas.toBlob((b) => (b ? res(b) : rej(new Error('JPG encode failed'))), 'image/jpeg', opts.quality);
    });
    const dataUrl = canvas.toDataURL('image/jpeg', opts.quality);
    rendered.push({
      pageNumber: p,
      width: canvas.width,
      height: canvas.height,
      dataUrl,
      sizeBytes: jpgBlob.size,
    });
    page.cleanup();
  }

  const pdfCleanup = pdf as unknown as { destroy?: () => Promise<void> };
  if (typeof pdfCleanup.destroy === 'function') {
    await pdfCleanup.destroy();
  }
  return { totalPages, rendered };
}

// ─── 10. JPG to PNG Converter with Optional Transparency Key ──────────────────
export function renderJpgToPngToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    makeTransparent: boolean;
    keyHex: string;
    tolerance: number; // 5..90
  },
): { outWidth: number; outHeight: number } {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  canvas.width = nw;
  canvas.height = nh;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.clearRect(0, 0, nw, nh);
  ctx.drawImage(img, 0, 0, nw, nh);

  if (opts.makeTransparent) {
    const imgData = ctx.getImageData(0, 0, nw, nh);
    const d = imgData.data;
    const [kr, kg, kb] = hexToRgb(opts.keyHex);
    const maxDist = opts.tolerance * 1.75;
    const softBand = maxDist + 18;

    for (let i = 0; i < d.length; i += 4) {
      const dr = d[i] - kr;
      const dg = d[i + 1] - kg;
      const db = d[i + 2] - kb;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);
      if (dist <= maxDist) {
        d[i + 3] = 0;
      } else if (dist < softBand) {
        const factor = (dist - maxDist) / 18;
        d[i + 3] = Math.round(d[i + 3] * factor);
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  return { outWidth: nw, outHeight: nh };
}
