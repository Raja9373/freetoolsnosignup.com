import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { PDFDocument as CantooPDFDocument } from '@cantoo/pdf-lib';
import JSZip from 'jszip';
import {
  getPdfJs,
  inspectPdfFile,
  renderPdfThumbnails,
  triggerBlobDownload,
  formatFileSize,
  type PdfInspection,
  type PdfPagePreview,
} from './pdfBatch2Engine';

export {
  getPdfJs,
  inspectPdfFile,
  renderPdfThumbnails,
  triggerBlobDownload,
  formatFileSize,
  type PdfInspection,
  type PdfPagePreview,
};

function stripExt(name: string): string {
  return name.replace(/\.[^.]+$/, '') || 'document';
}

function bytesToBlob(bytes: Uint8Array, mime: string): Blob {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy], { type: mime });
}

function sanitizeWinAnsiText(input: string): string {
  return input
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u201C|\u201D/g, '"')
    .replace(/\u2013|\u2014/g, '-')
    .replace(/\u2022/g, '*')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ');
}

function hexToRgbUnit(hex: string): { r: number; g: number; b: number } {
  const cleaned = hex.replace('#', '').trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 0.04, g: 0.09, b: 0.2 };
  return {
    r: ((num >> 16) & 255) / 255,
    g: ((num >> 8) & 255) / 255,
    b: (num & 255) / 255,
  };
}

async function closePdfJsProxy(pdf: unknown): Promise<void> {
  try {
    const doc = pdf as { destroy?: () => Promise<void> | void; cleanup?: () => Promise<void> | void };
    if (typeof doc?.destroy === 'function') {
      await doc.destroy();
    } else if (typeof doc?.cleanup === 'function') {
      await doc.cleanup();
    }
  } catch {
    // Ignore cleanup differences across pdfjs builds
  }
}

export async function renderPdfPageThumbnailsWithSafeFallback(
  file: File,
  maxPages = 40,
  scale = 0.42,
): Promise<{ totalPages: number; previews: PdfPagePreview[] }> {
  return renderPdfThumbnails(file, maxPages, scale);
}

/* ============================================================================
   1. PDF MERGER
   ============================================================================ */
export interface MergePdfsProResult {
  blob: Blob;
  filename: string;
  totalPages: number;
  totalBytes: number;
  fileCount: number;
}

export async function mergePdfsWithMeta(files: File[]): Promise<MergePdfsProResult> {
  if (files.length < 2) {
    throw new Error('Please upload at least 2 PDF files to merge.');
  }

  const merged = await PDFDocument.create();
  let totalPages = 0;

  for (const file of files) {
    const raw = new Uint8Array(await file.arrayBuffer());
    let src: PDFDocument;
    try {
      src = await PDFDocument.load(raw, { ignoreEncryption: true });
    } catch {
      throw new Error(`Could not read "${file.name}". If it is password-locked, unlock it first.`);
    }
    const indices = src.getPageIndices();
    const copied = await merged.copyPages(src, indices);
    copied.forEach((p) => merged.addPage(p));
    totalPages += copied.length;
  }

  merged.setTitle('Merged PDF Document');
  merged.setProducer('FreeToolsNoSignup PDF Merger');
  const outBytes = await merged.save();

  return {
    blob: bytesToBlob(outBytes, 'application/pdf'),
    filename: `${stripExt(files[0].name)}-merged-${totalPages}pages.pdf`,
    totalPages,
    totalBytes: outBytes.byteLength,
    fileCount: files.length,
  };
}

/* ============================================================================
   2. PDF SPLITTER (PAGE RANGES OR EVERY N PAGES + ZIP DOWNLOAD)
   ============================================================================ */
export interface SplitPartFile {
  name: string;
  pagesLabel: string;
  pageCount: number;
  bytes: number;
  blob: Blob;
}

export interface SplitPdfProResult {
  zipBlob: Blob;
  zipFilename: string;
  parts: SplitPartFile[];
  totalPages: number;
}

function parseRangeGroups(spec: string, totalPages: number): Array<{ label: string; pages: number[] }> {
  const cleaned = spec.trim();
  if (!cleaned) {
    throw new Error('Enter page ranges such as 1-2, 3-4 or switch to Every N Pages.');
  }

  const tokens = cleaned
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length === 0) {
    throw new Error('Enter at least one valid page or range.');
  }

  const groups: Array<{ label: string; pages: number[] }> = [];

  for (const token of tokens) {
    if (token.includes('-')) {
      const parts = token.split('-').map((x) => x.trim());
      if (parts.length !== 2) {
        throw new Error(`Invalid range "${token}". Use syntax like 1-3, 4-6.`);
      }
      const start = parseInt(parts[0], 10);
      const end = parseInt(parts[1], 10);
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end > totalPages || start > end) {
        throw new Error(`Range "${token}" is out of range. PDF has ${totalPages} page(s).`);
      }
      const pages: number[] = [];
      for (let p = start; p <= end; p += 1) pages.push(p);
      groups.push({ label: start === end ? `page-${start}` : `pages-${start}-${end}`, pages });
    } else {
      const pageNum = parseInt(token, 10);
      if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > totalPages) {
        throw new Error(`Page "${token}" is out of range. PDF has ${totalPages} page(s).`);
      }
      groups.push({ label: `page-${pageNum}`, pages: [pageNum] });
    }
  }

  return groups;
}

export async function splitPdfPro(
  file: File,
  mode: 'ranges' | 'every-n' | 'each',
  options: { rangesText?: string; everyN?: number },
): Promise<SplitPdfProResult> {
  const raw = new Uint8Array(await file.arrayBuffer());
  const src = await PDFDocument.load(raw, { ignoreEncryption: true });
  const totalPages = src.getPageCount();
  const base = stripExt(file.name);

  let groups: Array<{ label: string; pages: number[] }> = [];

  if (mode === 'each') {
    groups = Array.from({ length: totalPages }, (_, idx) => ({
      label: `page-${idx + 1}`,
      pages: [idx + 1],
    }));
  } else if (mode === 'every-n') {
    const step = Math.max(1, Math.min(totalPages, Math.floor(options.everyN || 1)));
    for (let start = 1; start <= totalPages; start += step) {
      const end = Math.min(totalPages, start + step - 1);
      const pages: number[] = [];
      for (let p = start; p <= end; p += 1) pages.push(p);
      groups.push({
        label: start === end ? `page-${start}` : `pages-${start}-${end}`,
        pages,
      });
    }
  } else {
    groups = parseRangeGroups(options.rangesText || '', totalPages);
  }

  const zip = new JSZip();
  const parts: SplitPartFile[] = [];

  for (const group of groups) {
    const outDoc = await PDFDocument.create();
    const zeroBased = group.pages.map((p) => p - 1);
    const copied = await outDoc.copyPages(src, zeroBased);
    copied.forEach((p) => outDoc.addPage(p));
    const bytes = await outDoc.save();
    const partName = `${base}-${group.label}.pdf`;
    zip.file(partName, bytes);
    parts.push({
      name: partName,
      pagesLabel:
        group.pages.length === 1
          ? `Page ${group.pages[0]}`
          : `Pages ${group.pages[0]}–${group.pages[group.pages.length - 1]}`,
      pageCount: group.pages.length,
      bytes: bytes.byteLength,
      blob: bytesToBlob(bytes, 'application/pdf'),
    });
  }

  const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  return {
    zipBlob,
    zipFilename: `${base}-split-${parts.length}files.zip`,
    parts,
    totalPages,
  };
}

/* ============================================================================
   3. PDF COMPRESSOR (IMAGE RECOMPRESSION + METADATA REMOVAL)
   ============================================================================ */
export type CompressProPreset = 'balanced' | 'maximum' | 'lossless';

export interface CompressPdfProResult {
  blob: Blob;
  filename: string;
  beforeBytes: number;
  afterBytes: number;
  savedBytes: number;
  savedPct: number;
  pageCount: number;
  metadataRemoved: boolean;
  strategyLabel: string;
}

export async function compressPdfPro(
  file: File,
  preset: CompressProPreset,
  stripMetadata = true,
  onProgress?: (current: number, total: number) => void,
): Promise<CompressPdfProResult> {
  const raw = new Uint8Array(await file.arrayBuffer());
  const beforeBytes = raw.byteLength;
  const base = stripExt(file.name);

  // Structural optimization + metadata removal
  const srcDoc = await PDFDocument.load(raw, { ignoreEncryption: true });
  const pageCount = srcDoc.getPageCount();
  const cleanDoc = await PDFDocument.create();
  const copied = await cleanDoc.copyPages(srcDoc, srcDoc.getPageIndices());
  copied.forEach((p) => cleanDoc.addPage(p));

  if (stripMetadata) {
    cleanDoc.setTitle('');
    cleanDoc.setAuthor('');
    cleanDoc.setSubject('');
    cleanDoc.setKeywords([]);
    cleanDoc.setCreator('');
    cleanDoc.setProducer('');
  }

  const losslessBytes = await cleanDoc.save({ useObjectStreams: true, addDefaultPage: false });

  let chosenBytes = losslessBytes;
  let strategyLabel = stripMetadata ? 'Metadata Stripped + Object Streams' : 'Object Stream Compression';

  if (preset !== 'lossless') {
    const scale = preset === 'maximum' ? 1.05 : 1.45;
    const jpegQuality = preset === 'maximum' ? 0.44 : 0.66;

    try {
      const pdfjs = await getPdfJs();
      const pdf = await pdfjs.getDocument({ data: raw.slice() }).promise;
      const reencodedDoc = await PDFDocument.create();

      for (let i = 1; i <= pdf.numPages; i += 1) {
        onProgress?.(i, pdf.numPages);
        const page = await pdf.getPage(i);
        const origVp = page.getViewport({ scale: 1.0 });
        const renderVp = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(renderVp.width));
        canvas.height = Math.max(1, Math.round(renderVp.height));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvas, canvasContext: ctx, viewport: renderVp }).promise;
          const jpgBlob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
              (b) => (b ? resolve(b) : reject(new Error('Failed to encode compressed page image'))),
              'image/jpeg',
              jpegQuality,
            );
          });
          const embedded = await reencodedDoc.embedJpg(new Uint8Array(await jpgBlob.arrayBuffer()));
          const newPage = reencodedDoc.addPage([origVp.width, origVp.height]);
          newPage.drawImage(embedded, {
            x: 0,
            y: 0,
            width: origVp.width,
            height: origVp.height,
          });
        }
        page.cleanup();
      }

      await closePdfJsProxy(pdf);
      if (stripMetadata) {
        reencodedDoc.setTitle('');
        reencodedDoc.setAuthor('');
        reencodedDoc.setSubject('');
        reencodedDoc.setKeywords([]);
        reencodedDoc.setCreator('');
        reencodedDoc.setProducer('');
      }
      const reencodedBytes = await reencodedDoc.save({ useObjectStreams: true });
      if (reencodedBytes.byteLength < chosenBytes.byteLength) {
        chosenBytes = reencodedBytes;
        strategyLabel =
          preset === 'maximum'
            ? 'Image Recompression (Compact) + Metadata Stripped'
            : 'Image Recompression (Balanced) + Metadata Stripped';
      }
    } catch {
      // Fallback cleanly to lossless optimized stream
    }
  }

  const afterBytes = chosenBytes.byteLength;
  const savedBytes = beforeBytes - afterBytes;
  const savedPct = beforeBytes > 0 ? Math.round((savedBytes / beforeBytes) * 1000) / 10 : 0;

  return {
    blob: bytesToBlob(chosenBytes, 'application/pdf'),
    filename: `${base}-compressed.pdf`,
    beforeBytes,
    afterBytes,
    savedBytes,
    savedPct,
    pageCount,
    metadataRemoved: stripMetadata,
    strategyLabel,
  };
}

/* ============================================================================
   4. PDF PASSWORD PROTECTOR (USER + OWNER PASSWORD, AES ENCRYPTION)
   ============================================================================ */
export interface ProtectPdfProOptions {
  userPassword: string;
  ownerPassword: string;
  allowPrinting: boolean;
  allowCopying: boolean;
  allowModifying: boolean;
}

export interface ProtectPdfProResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  totalBytes: number;
}

export async function protectPdfAes256Pro(
  file: File,
  opts: ProtectPdfProOptions,
): Promise<ProtectPdfProResult> {
  const userPassword = opts.userPassword.trim();
  const ownerPassword = opts.ownerPassword.trim() || userPassword;

  if (!userPassword) {
    throw new Error('Please enter a User Open Password to encrypt this PDF.');
  }

  const raw = new Uint8Array(await file.arrayBuffer());
  let doc: CantooPDFDocument;
  try {
    doc = await CantooPDFDocument.load(raw, { ignoreEncryption: true });
  } catch {
    throw new Error('Could not load this PDF. Make sure the file is valid and unlocked first.');
  }

  const pageCount = doc.getPageCount();
  doc.encrypt({
    userPassword,
    ownerPassword,
    algorithm: 'AES-256',
    permissions: {
      printing: opts.allowPrinting ? 'highResolution' : false,
      copying: opts.allowCopying,
      modifying: opts.allowModifying,
      annotating: opts.allowModifying,
      fillingForms: opts.allowModifying,
      contentAccessibility: true,
      documentAssembly: opts.allowModifying,
    },
  });

  const encryptedBytes = await doc.save({ useObjectStreams: false });
  return {
    blob: bytesToBlob(encryptedBytes, 'application/pdf'),
    filename: `${stripExt(file.name)}-protected.pdf`,
    pageCount,
    totalBytes: encryptedBytes.byteLength,
  };
}

/* ============================================================================
   5. PDF PASSWORD REMOVER (DECRYPT WITH USER PASSWORD)
   ============================================================================ */
export interface UnlockPdfProResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  totalBytes: number;
  wasEncrypted: boolean;
}

export async function unlockPdfWithPassword(file: File, password: string): Promise<UnlockPdfProResult> {
  const raw = new Uint8Array(await file.arrayBuffer());
  const base = stripExt(file.name);

  let wasEncrypted = false;
  try {
    const probe = await CantooPDFDocument.load(raw);
    wasEncrypted = probe.isEncrypted;
  } catch {
    wasEncrypted = true;
  }

  if (wasEncrypted && !password.trim()) {
    throw new Error('This PDF requires a password. Enter the open or owner password to remove protection.');
  }

  try {
    const unlockedSrc = await CantooPDFDocument.load(raw, { password });
    const cleanDoc = await CantooPDFDocument.create();
    const copied = await cleanDoc.copyPages(unlockedSrc, unlockedSrc.getPageIndices());
    copied.forEach((p) => cleanDoc.addPage(p));
    const cleanBytes = await cleanDoc.save();
    return {
      blob: bytesToBlob(cleanBytes, 'application/pdf'),
      filename: `${base}-unlocked.pdf`,
      pageCount: copied.length,
      totalBytes: cleanBytes.byteLength,
      wasEncrypted,
    };
  } catch (cantooErr) {
    const pdfjs = await getPdfJs();
    try {
      const pdf = await pdfjs.getDocument({ data: raw.slice(), password }).promise;
      const outDoc = await PDFDocument.create();

      for (let i = 1; i <= pdf.numPages; i += 1) {
        const page = await pdf.getPage(i);
        const origVp = page.getViewport({ scale: 1.0 });
        const hiVp = page.getViewport({ scale: 2.0 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(hiVp.width));
        canvas.height = Math.max(1, Math.round(hiVp.height));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvas, canvasContext: ctx, viewport: hiVp }).promise;
          const jpgBlob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Render failed'))), 'image/jpeg', 0.92);
          });
          const embedded = await outDoc.embedJpg(new Uint8Array(await jpgBlob.arrayBuffer()));
          const newPage = outDoc.addPage([origVp.width, origVp.height]);
          newPage.drawImage(embedded, { x: 0, y: 0, width: origVp.width, height: origVp.height });
        }
        page.cleanup();
      }

      const pageCount = pdf.numPages;
      await closePdfJsProxy(pdf);
      const outBytes = await outDoc.save();
      return {
        blob: bytesToBlob(outBytes, 'application/pdf'),
        filename: `${base}-unlocked.pdf`,
        pageCount,
        totalBytes: outBytes.byteLength,
        wasEncrypted: true,
      };
    } catch (pdfjsErr: unknown) {
      const errName = (pdfjsErr as { name?: string })?.name || '';
      const msg = (cantooErr instanceof Error ? cantooErr.message : '').toLowerCase();
      if (errName === 'PasswordException' || msg.includes('password') || msg.includes('encrypt')) {
        throw new Error('Incorrect password. Please double-check the password and try again.');
      }
      throw new Error('Unable to unlock this PDF file. Please verify that the PDF is valid.');
    }
  }
}

/* ============================================================================
   6. PDF PAGE DELETER
   ============================================================================ */
export interface DeletePdfPagesResult {
  blob: Blob;
  filename: string;
  originalPages: number;
  keptPages: number;
  removedCount: number;
  totalBytes: number;
}

export async function deletePdfPagesPro(
  file: File,
  zeroBasedToDelete: Set<number>,
): Promise<DeletePdfPagesResult> {
  const raw = new Uint8Array(await file.arrayBuffer());
  const srcDoc = await PDFDocument.load(raw, { ignoreEncryption: true });
  const originalPages = srcDoc.getPageCount();
  const keptIndices = srcDoc.getPageIndices().filter((idx) => !zeroBasedToDelete.has(idx));

  if (keptIndices.length === 0) {
    throw new Error('You must keep at least 1 page in the final PDF.');
  }

  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(srcDoc, keptIndices);
  copied.forEach((p) => outDoc.addPage(p));
  const outBytes = await outDoc.save();

  return {
    blob: bytesToBlob(outBytes, 'application/pdf'),
    filename: `${stripExt(file.name)}-${keptIndices.length}pages.pdf`,
    originalPages,
    keptPages: keptIndices.length,
    removedCount: originalPages - keptIndices.length,
    totalBytes: outBytes.byteLength,
  };
}

/* ============================================================================
   7. PDF PAGE ROTATOR
   ============================================================================ */
export interface RotatePdfPagesResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  rotatedCount: number;
  totalBytes: number;
}

export async function rotatePdfPagesPro(
  file: File,
  deltaDegByZeroBasedPage: Record<number, number>,
): Promise<RotatePdfPagesResult> {
  const raw = new Uint8Array(await file.arrayBuffer());
  const doc = await PDFDocument.load(raw, { ignoreEncryption: true });
  const pages = doc.getPages();
  let rotatedCount = 0;

  pages.forEach((page, idx) => {
    const delta = deltaDegByZeroBasedPage[idx] || 0;
    const normalizedDelta = ((delta % 360) + 360) % 360;
    if (normalizedDelta !== 0) {
      const existing = page.getRotation().angle || 0;
      page.setRotation(degrees(((existing + normalizedDelta) % 360 + 360) % 360));
      rotatedCount += 1;
    }
  });

  const outBytes = await doc.save();
  return {
    blob: bytesToBlob(outBytes, 'application/pdf'),
    filename: `${stripExt(file.name)}-rotated.pdf`,
    pageCount: pages.length,
    rotatedCount,
    totalBytes: outBytes.byteLength,
  };
}

/* ============================================================================
   8. PDF WATERMARK (DIAGONAL / CENTER TEXT WATERMARK)
   ============================================================================ */
export interface WatermarkPdfOptions {
  text: string;
  layout: 'diagonal' | 'center';
  opacity: number; // 0.05..1
  fontSize: number; // 18..96
  colorHex: string;
}

export interface WatermarkPdfResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  totalBytes: number;
}

export async function addWatermarkPdfPro(
  file: File,
  opts: WatermarkPdfOptions,
): Promise<WatermarkPdfResult> {
  const safeText = sanitizeWinAnsiText(opts.text).trim();
  if (!safeText) {
    throw new Error('Please enter watermark text.');
  }

  const raw = new Uint8Array(await file.arrayBuffer());
  const doc = await PDFDocument.load(raw, { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const { r, g, b } = hexToRgbUnit(opts.colorHex);
  const clampedOpacity = Math.max(0.05, Math.min(1, opts.opacity));
  const size = Math.max(14, Math.min(120, opts.fontSize));
  const pages = doc.getPages();

  const textWidth = font.widthOfTextAtSize(safeText, size);
  const textHeight = font.heightAtSize(size);
  const isDiagonal = opts.layout === 'diagonal';
  const theta = isDiagonal ? Math.PI / 4 : 0;

  for (const page of pages) {
    const { width, height } = page.getSize();
    const cx = width / 2;
    const cy = height / 2;
    // Rotate origin offset so text visual center sits squarely on page center
    const dx = textWidth / 2;
    const dy = textHeight / 3;
    const x = cx - (dx * Math.cos(theta) - dy * Math.sin(theta));
    const y = cy - (dx * Math.sin(theta) + dy * Math.cos(theta));

    page.drawText(safeText, {
      x,
      y,
      size,
      font,
      color: rgb(r, g, b),
      opacity: clampedOpacity,
      rotate: degrees(isDiagonal ? 45 : 0),
    });
  }

  const outBytes = await doc.save();
  return {
    blob: bytesToBlob(outBytes, 'application/pdf'),
    filename: `${stripExt(file.name)}-watermarked.pdf`,
    pageCount: pages.length,
    totalBytes: outBytes.byteLength,
  };
}

/* ============================================================================
   9. PDF PAGE NUMBER ADDER
   ============================================================================ */
export interface PageNumbersPdfOptions {
  position: 'bottom-center' | 'bottom-right' | 'bottom-left';
  fontFamily: 'Helvetica' | 'TimesRoman' | 'Courier';
  startNumber: number;
  fontSize: number;
  format: 'number' | 'page-n' | 'n-of-total';
}

export interface PageNumbersPdfResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  totalBytes: number;
}

export async function addPageNumbersPdfPro(
  file: File,
  opts: PageNumbersPdfOptions,
): Promise<PageNumbersPdfResult> {
  const raw = new Uint8Array(await file.arrayBuffer());
  const doc = await PDFDocument.load(raw, { ignoreEncryption: true });

  const fontEnum =
    opts.fontFamily === 'TimesRoman'
      ? StandardFonts.TimesRoman
      : opts.fontFamily === 'Courier'
      ? StandardFonts.Courier
      : StandardFonts.Helvetica;
  const font = await doc.embedFont(fontEnum);
  const pages = doc.getPages();
  const totalPages = pages.length;
  const startNum = Number.isFinite(opts.startNumber) ? Math.max(0, Math.floor(opts.startNumber)) : 1;
  const fontSize = Math.max(8, Math.min(28, opts.fontSize || 11));
  const totalDisplay = startNum + totalPages - 1;
  const marginX = 34;
  const marginY = 24;

  pages.forEach((page, idx) => {
    const num = startNum + idx;
    const label =
      opts.format === 'page-n'
        ? `Page ${num}`
        : opts.format === 'n-of-total'
        ? `${num} of ${totalDisplay}`
        : `${num}`;

    const { width } = page.getSize();
    const labelWidth = font.widthOfTextAtSize(label, fontSize);
    const x =
      opts.position === 'bottom-left'
        ? marginX
        : opts.position === 'bottom-right'
        ? Math.max(marginX, width - marginX - labelWidth)
        : (width - labelWidth) / 2;

    page.drawText(label, {
      x,
      y: marginY,
      size: fontSize,
      font,
      color: rgb(0.14, 0.19, 0.31),
    });
  });

  const outBytes = await doc.save();
  return {
    blob: bytesToBlob(outBytes, 'application/pdf'),
    filename: `${stripExt(file.name)}-numbered.pdf`,
    pageCount: totalPages,
    totalBytes: outBytes.byteLength,
  };
}

/* ============================================================================
   10. PDF METADATA EDITOR
   ============================================================================ */
export interface PdfMetadataFields {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  pageCount: number;
}

export interface UpdatePdfMetadataResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  totalBytes: number;
}

export async function readPdfMetadataPro(file: File): Promise<PdfMetadataFields> {
  const raw = new Uint8Array(await file.arrayBuffer());
  const doc = await PDFDocument.load(raw, { ignoreEncryption: true });
  return {
    title: doc.getTitle() || '',
    author: doc.getAuthor() || '',
    subject: doc.getSubject() || '',
    keywords: doc.getKeywords() || '',
    pageCount: doc.getPageCount(),
  };
}

export async function writePdfMetadataPro(
  file: File,
  meta: { title: string; author: string; subject: string; keywords: string },
): Promise<UpdatePdfMetadataResult> {
  const raw = new Uint8Array(await file.arrayBuffer());
  const doc = await PDFDocument.load(raw, { ignoreEncryption: true });

  doc.setTitle(meta.title);
  doc.setAuthor(meta.author);
  doc.setSubject(meta.subject);
  const kwList = meta.keywords
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
  doc.setKeywords(kwList);

  const outBytes = await doc.save();
  return {
    blob: bytesToBlob(outBytes, 'application/pdf'),
    filename: `${stripExt(file.name)}-metadata.pdf`,
    pageCount: doc.getPageCount(),
    totalBytes: outBytes.byteLength,
  };
}
