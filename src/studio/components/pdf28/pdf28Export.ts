import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

let pdfjsPromise: Promise<typeof import('pdfjs-dist')> | null = null;

export async function getPdf28Js(): Promise<typeof import('pdfjs-dist')> {
  if (!pdfjsPromise) {
    pdfjsPromise = import('pdfjs-dist');
  }
  const pdfjsLib = await pdfjsPromise;
  if (pdfjsLib.GlobalWorkerOptions) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
  }
  return pdfjsLib;
}

export async function closePdf28Document(pdf: unknown): Promise<void> {
  try {
    const doc = pdf as { destroy?: () => Promise<void> | void; cleanup?: () => Promise<void> | void };
    if (typeof doc?.destroy === 'function') {
      await doc.destroy();
    } else if (typeof doc?.cleanup === 'function') {
      await doc.cleanup();
    }
  } catch {
    // ignore cleanup errors across pdfjs-dist versions
  }
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  downloadBlobFile(filename, blob);
}

export function downloadBlobFile(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  queueMicrotask(() => URL.revokeObjectURL(url));
}

export function downloadPdfBytes(filename: string, bytes: Uint8Array): void {
  const safeName = filename.toLowerCase().endsWith('.pdf') ? filename : `${filename}.pdf`;
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: 'application/pdf' });
  downloadBlobFile(safeName, blob);
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType = 'image/png',
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
          return;
        }
        try {
          const dataUrl = canvas.toDataURL(mimeType, quality);
          const bin = atob((dataUrl.split(',')[1] || ''));
          const arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i += 1) arr[i] = bin.charCodeAt(i);
          resolve(new Blob([arr], { type: mimeType }));
        } catch (err) {
          reject(err);
        }
      },
      mimeType,
      quality,
    );
  });
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export interface RenderedPdfPage {
  canvas: HTMLCanvasElement;
  dataUrl: string;
  width: number;
  height: number;
  origWidth: number;
  origHeight: number;
}

export interface PdfThumbItem {
  pageNumber: number;
  dataUrl: string;
  width: number;
  height: number;
  origWidth: number;
  origHeight: number;
}

export async function renderPdfPageToCanvas(
  pdfBytes: Uint8Array,
  pageNumber: number,
  scale = 1.5,
  extraRotation = 0,
): Promise<RenderedPdfPage> {
  const pdfjsLib = await getPdf28Js();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(pdfBytes.slice(0)) });
  const pdf = await loadingTask.promise;
  try {
    const safePage = Math.max(1, Math.min(pdf.numPages, pageNumber));
    const page = await pdf.getPage(safePage);
    const baseVp = page.getViewport({ scale: 1 });
    const totalRot = ((page.rotate || 0) + extraRotation) % 360;
    const viewport = page.getViewport({ scale, rotation: totalRot });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    return {
      canvas,
      dataUrl: canvas.toDataURL('image/png'),
      width: canvas.width,
      height: canvas.height,
      origWidth: Math.round(baseVp.width),
      origHeight: Math.round(baseVp.height),
    };
  } finally {
    await closePdf28Document(pdf);
  }
}

export async function renderAllPdfThumbnails(
  pdfBytes: Uint8Array,
  targetWidth = 180,
): Promise<{ numPages: number; thumbs: PdfThumbItem[] }> {
  const pdfjsLib = await getPdf28Js();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(pdfBytes.slice(0)) });
  const pdf = await loadingTask.promise;
  const thumbs: PdfThumbItem[] = [];
  try {
    for (let i = 1; i <= pdf.numPages; i += 1) {
      const page = await pdf.getPage(i);
      const baseVp = page.getViewport({ scale: 1 });
      const scale = Math.min(1.5, targetWidth / Math.max(1, baseVp.width));
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvas, canvasContext: ctx, viewport }).promise;
      thumbs.push({
        pageNumber: i,
        dataUrl: canvas.toDataURL('image/png'),
        width: canvas.width,
        height: canvas.height,
        origWidth: Math.round(baseVp.width),
        origHeight: Math.round(baseVp.height),
      });
    }
    return { numPages: pdf.numPages, thumbs };
  } finally {
    await closePdf28Document(pdf);
  }
}

export function parseHexRgbNormalized(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0');
  const num = parseInt(full.slice(0, 6), 16);
  return {
    r: ((num >> 16) & 255) / 255,
    g: ((num >> 8) & 255) / 255,
    b: (num & 255) / 255,
  };
}

export function parsePageRanges(spec: string, maxPages: number): number[] {
  const cleaned = spec.trim();
  if (!cleaned) {
    return Array.from({ length: maxPages }, (_, idx) => idx + 1);
  }
  const result: number[] = [];
  const parts = cleaned.split(',');
  for (const raw of parts) {
    const part = raw.trim();
    if (!part) continue;
    if (part.includes('-')) {
      const [aStr, bStr] = part.split('-').map((s) => s.trim());
      const a = Math.max(1, Math.min(maxPages, parseInt(aStr, 10) || 1));
      const b = Math.max(1, Math.min(maxPages, parseInt(bStr, 10) || maxPages));
      const step = a <= b ? 1 : -1;
      for (let p = a; step > 0 ? p <= b : p >= b; p += step) {
        if (!result.includes(p)) result.push(p);
      }
    } else {
      const n = parseInt(part, 10);
      if (Number.isFinite(n) && n >= 1 && n <= maxPages && !result.includes(n)) {
        result.push(n);
      }
    }
  }
  return result;
}
