import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { PDFDocument as CantooPDFDocument } from '@cantoo/pdf-lib';
import JSZip from 'jszip';
import { Document, HeadingLevel, PageBreak, Packer, Paragraph, TextRun } from 'docx';
import mammoth from 'mammoth';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

let pdfjsPromise: Promise<typeof import('pdfjs-dist')> | null = null;

export async function getPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import('pdfjs-dist').then((pdfjsLib) => {
      if (pdfjsLib.GlobalWorkerOptions) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
      }
      return pdfjsLib;
    });
  }
  return pdfjsPromise;
}

async function closePdfDocument(pdf: unknown): Promise<void> {
  try {
    const doc = pdf as { destroy?: () => Promise<void> | void; cleanup?: () => Promise<void> | void };
    if (typeof doc?.destroy === 'function') {
      await doc.destroy();
    } else if (typeof doc?.cleanup === 'function') {
      await doc.cleanup();
    }
  } catch {
    // Ignore cleanup errors across pdfjs versions
  }
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}

function stripExt(name: string): string {
  return name.replace(/\.[^.]+$/, '') || 'document';
}

function sanitizeWinAnsiText(input: string): string {
  return input
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u201C|\u201D/g, '"')
    .replace(/\u2013|\u2014/g, '-')
    .replace(/\u2022/g, '*')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/\u20B9/g, 'INR ')
    .replace(/\u20AC/g, 'EUR ')
    .replace(/\u00A3/g, 'GBP ')
    .replace(/\u00A5/g, 'JPY ')
    .replace(/[^\x20-\x7E\xA0-\xFF\n\r\t]/g, ' ');
}

function bytesToBlob(bytes: Uint8Array, mime: string): Blob {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy], { type: mime });
}

export interface PdfInspection {
  pageCount: number;
  isEncrypted: boolean;
  fileSize: number;
}

export async function inspectPdfFile(file: File): Promise<PdfInspection> {
  const raw = new Uint8Array(await file.arrayBuffer());
  try {
    const doc = await PDFDocument.load(raw);
    return {
      pageCount: doc.getPageCount(),
      isEncrypted: doc.isEncrypted,
      fileSize: file.size,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    const looksEncrypted = msg.includes('encrypt') || msg.includes('password');
    try {
      const pdfjs = await getPdfJs();
      const loadingTask = pdfjs.getDocument({ data: raw.slice() });
      const pdf = await loadingTask.promise;
      const count = pdf.numPages;
      await closePdfDocument(pdf);
      return { pageCount: count, isEncrypted: looksEncrypted, fileSize: file.size };
    } catch (pdfjsErr: unknown) {
      const name = (pdfjsErr as { name?: string })?.name || '';
      if (name === 'PasswordException' || looksEncrypted) {
        return { pageCount: 0, isEncrypted: true, fileSize: file.size };
      }
      throw new Error('Could not read PDF file. Make sure it is a valid PDF document.');
    }
  }
}

export interface PdfPagePreview {
  pageNumber: number;
  dataUrl: string;
  width: number;
  height: number;
}

export async function renderPdfThumbnails(
  file: File,
  maxPages = 24,
  scale = 0.45,
): Promise<{ totalPages: number; previews: PdfPagePreview[] }> {
  const pdfjs = await getPdfJs();
  const raw = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data: raw }).promise;
  const totalPages = pdf.numPages;
  const limit = Math.min(totalPages, maxPages);
  const previews: PdfPagePreview[] = [];

  for (let i = 1; i <= limit; i += 1) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvas, canvasContext: ctx, viewport }).promise;
      previews.push({
        pageNumber: i,
        dataUrl: canvas.toDataURL('image/jpeg', 0.78),
        width: canvas.width,
        height: canvas.height,
      });
    }
    page.cleanup();
  }

  await closePdfDocument(pdf);
  return { totalPages, previews };
}

/* ============================================================================
   1. MERGE PDF
   ============================================================================ */
export interface MergePdfResult {
  blob: Blob;
  filename: string;
  totalPages: number;
  totalBytes: number;
  fileCount: number;
}

export async function mergePdfsReal(files: File[]): Promise<MergePdfResult> {
  if (files.length < 2) {
    throw new Error('Please upload at least 2 PDF files to merge.');
  }

  const merged = await PDFDocument.create();
  let totalPages = 0;

  for (const file of files) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    let src: PDFDocument;
    try {
      src = await PDFDocument.load(bytes, { ignoreEncryption: true });
    } catch {
      throw new Error(`"${file.name}" could not be read. If it is password-locked, unlock it first.`);
    }
    const indices = src.getPageIndices();
    const copied = await merged.copyPages(src, indices);
    copied.forEach((p) => merged.addPage(p));
    totalPages += copied.length;
  }

  merged.setTitle('Merged PDF Document');
  merged.setProducer('FreeToolsNoSignup PDF Merger');
  const outBytes = await merged.save();
  const blob = bytesToBlob(outBytes, 'application/pdf');
  const base = stripExt(files[0].name);

  return {
    blob,
    filename: `${base}-merged-${totalPages}pages.pdf`,
    totalPages,
    totalBytes: outBytes.byteLength,
    fileCount: files.length,
  };
}

/* ============================================================================
   2. SPLIT PDF
   ============================================================================ */
export interface SplitPart {
  name: string;
  pagesLabel: string;
  pageCount: number;
  bytes: number;
  blob: Blob;
}

export interface SplitPdfResult {
  zipBlob: Blob;
  zipFilename: string;
  parts: SplitPart[];
  totalPages: number;
}

export function parseSplitRanges(spec: string, totalPages: number): Array<{ label: string; pages: number[] }> {
  const cleaned = spec.trim();
  if (!cleaned) {
    throw new Error('Enter page ranges such as 1-3, 5 or choose "Split every page".');
  }

  const tokens = cleaned
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length === 0) {
    throw new Error('No valid page ranges found.');
  }

  const groups: Array<{ label: string; pages: number[] }> = [];

  for (const token of tokens) {
    if (token.includes('-')) {
      const [startRaw, endRaw, extra] = token.split('-').map((x) => x.trim());
      if (extra !== undefined) {
        throw new Error(`Invalid range "${token}". Use format like 1-3, 5.`);
      }
      const start = parseInt(startRaw, 10);
      const end = parseInt(endRaw, 10);
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end > totalPages || start > end) {
        throw new Error(`Range "${token}" is out of bounds. Document has ${totalPages} page(s).`);
      }
      const pages: number[] = [];
      for (let p = start; p <= end; p += 1) pages.push(p);
      groups.push({ label: start === end ? `page-${start}` : `pages-${start}-${end}`, pages });
    } else {
      const pageNum = parseInt(token, 10);
      if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > totalPages) {
        throw new Error(`Page "${token}" is out of bounds. Document has ${totalPages} page(s).`);
      }
      groups.push({ label: `page-${pageNum}`, pages: [pageNum] });
    }
  }

  return groups;
}

export async function splitPdfReal(
  file: File,
  mode: 'ranges' | 'each-page',
  rangesText: string,
): Promise<SplitPdfResult> {
  const raw = new Uint8Array(await file.arrayBuffer());
  const src = await PDFDocument.load(raw, { ignoreEncryption: true });
  const totalPages = src.getPageCount();
  const base = stripExt(file.name);

  const groups =
    mode === 'each-page'
      ? Array.from({ length: totalPages }, (_, idx) => ({
          label: `page-${idx + 1}`,
          pages: [idx + 1],
        }))
      : parseSplitRanges(rangesText, totalPages);

  const zip = new JSZip();
  const parts: SplitPart[] = [];

  for (let i = 0; i < groups.length; i += 1) {
    const group = groups[i];
    const outDoc = await PDFDocument.create();
    const zeroBased = group.pages.map((p) => p - 1);
    const copied = await outDoc.copyPages(src, zeroBased);
    copied.forEach((p) => outDoc.addPage(p));
    const bytes = await outDoc.save();
    const partName = `${base}-${group.label}.pdf`;
    const blob = bytesToBlob(bytes, 'application/pdf');
    zip.file(partName, bytes);
    parts.push({
      name: partName,
      pagesLabel:
        group.pages.length === 1
          ? `Page ${group.pages[0]}`
          : `Pages ${group.pages[0]}–${group.pages[group.pages.length - 1]}`,
      pageCount: group.pages.length,
      bytes: bytes.byteLength,
      blob,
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
   3. COMPRESS PDF
   ============================================================================ */
export type CompressionQuality = 'high' | 'medium' | 'low';

export interface CompressPdfResult {
  blob: Blob;
  filename: string;
  beforeBytes: number;
  afterBytes: number;
  savedBytes: number;
  savedPct: number;
  pageCount: number;
  strategy: 'lossless-streams' | 'smart-reencode';
}

export async function compressPdfReal(
  file: File,
  quality: CompressionQuality,
  onProgress?: (current: number, total: number) => void,
): Promise<CompressPdfResult> {
  const raw = new Uint8Array(await file.arrayBuffer());
  const beforeBytes = raw.byteLength;
  const base = stripExt(file.name);

  // Candidate A: Lossless structural optimization (rebuild + strip metadata + object streams)
  const srcDoc = await PDFDocument.load(raw, { ignoreEncryption: true });
  const pageCount = srcDoc.getPageCount();
  const losslessDoc = await PDFDocument.create();
  const copiedPages = await losslessDoc.copyPages(srcDoc, srcDoc.getPageIndices());
  copiedPages.forEach((p) => losslessDoc.addPage(p));
  losslessDoc.setTitle('');
  losslessDoc.setAuthor('');
  losslessDoc.setSubject('');
  losslessDoc.setKeywords([]);
  losslessDoc.setCreator('');
  losslessDoc.setProducer('');
  const losslessBytes = await losslessDoc.save({ useObjectStreams: true, addDefaultPage: false });

  // Candidate B: Crisp page recompression at quality-appropriate DPI & JPEG setting
  const presets: Record<CompressionQuality, { scale: number; jpegQuality: number }> = {
    high: { scale: 1.9, jpegQuality: 0.84 },
    medium: { scale: 1.45, jpegQuality: 0.68 },
    low: { scale: 1.15, jpegQuality: 0.48 },
  };
  const { scale, jpegQuality } = presets[quality];

  let reencodedBytes: Uint8Array | null = null;
  try {
    const pdfjs = await getPdfJs();
    const pdf = await pdfjs.getDocument({ data: raw.slice() }).promise;
    const outDoc = await PDFDocument.create();

    for (let i = 1; i <= pdf.numPages; i += 1) {
      onProgress?.(i, pdf.numPages);
      const page = await pdf.getPage(i);
      const origViewport = page.getViewport({ scale: 1.0 });
      const renderViewport = page.getViewport({ scale });

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(renderViewport.width));
      canvas.height = Math.max(1, Math.round(renderViewport.height));
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvas, canvasContext: ctx, viewport: renderViewport }).promise;

      const jpgBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Canvas JPEG encode failed'))),
          'image/jpeg',
          jpegQuality,
        );
      });
      const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
      const embedded = await outDoc.embedJpg(jpgBytes);
      const newPage = outDoc.addPage([origViewport.width, origViewport.height]);
      newPage.drawImage(embedded, {
        x: 0,
        y: 0,
        width: origViewport.width,
        height: origViewport.height,
      });
      page.cleanup();
    }

    await closePdfDocument(pdf);
    reencodedBytes = await outDoc.save({ useObjectStreams: true });
  } catch {
    reencodedBytes = null;
  }

  let bestBytes = losslessBytes;
  let strategy: 'lossless-streams' | 'smart-reencode' = 'lossless-streams';

  if (reencodedBytes) {
    // Always choose the genuinely smaller valid PDF; if high quality lossless already saved >= 20%, keep crisp vector
    const losslessSavedPct = ((beforeBytes - losslessBytes.byteLength) / beforeBytes) * 100;
    if (quality === 'high' && losslessSavedPct >= 20 && losslessBytes.byteLength <= reencodedBytes.byteLength * 1.15) {
      bestBytes = losslessBytes;
      strategy = 'lossless-streams';
    } else if (reencodedBytes.byteLength < losslessBytes.byteLength) {
      bestBytes = reencodedBytes;
      strategy = 'smart-reencode';
    }
  }

  // Never return a file larger than the original if original was already maximally tiny
  if (bestBytes.byteLength > beforeBytes) {
    bestBytes = raw;
    strategy = 'lossless-streams';
  }

  const afterBytes = bestBytes.byteLength;
  const savedBytes = Math.max(0, beforeBytes - afterBytes);
  const savedPct = beforeBytes > 0 ? Math.round((savedBytes / beforeBytes) * 1000) / 10 : 0;

  return {
    blob: bytesToBlob(bestBytes, 'application/pdf'),
    filename: `${base}-compressed-${quality}.pdf`,
    beforeBytes,
    afterBytes,
    savedBytes,
    savedPct,
    pageCount,
    strategy,
  };
}

/* ============================================================================
   4. PDF TO WORD (.DOCX)
   ============================================================================ */
export interface PdfToWordResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  wordCount: number;
  paragraphCount: number;
  previewText: string;
}

interface PositionedItem {
  str: string;
  x: number;
  y: number;
  fontSize: number;
}

export async function pdfToWordReal(
  file: File,
  onProgress?: (current: number, total: number) => void,
): Promise<PdfToWordResult> {
  const pdfjs = await getPdfJs();
  const raw = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data: raw }).promise;
  const pageCount = pdf.numPages;

  const docChildren: Paragraph[] = [];
  const previewBlocks: string[] = [];
  let totalWords = 0;
  let paragraphCount = 0;

  for (let p = 1; p <= pageCount; p += 1) {
    onProgress?.(p, pageCount);
    const page = await pdf.getPage(p);
    const textContent = await page.getTextContent();

    const items: PositionedItem[] = [];
    for (const rawItem of textContent.items) {
      if (!('str' in rawItem) || typeof rawItem.str !== 'string') continue;
      const text = rawItem.str;
      if (!text.trim()) continue;
      const t = rawItem.transform;
      const fontSize = Math.max(6, Math.hypot(t[0], t[1]) || rawItem.height || 11);
      items.push({ str: text, x: t[4], y: t[5], fontSize });
    }

    // Group items by Y baseline into visual lines
    items.sort((a, b) => (Math.abs(b.y - a.y) > 3.5 ? b.y - a.y : a.x - b.x));

    const lines: Array<{ y: number; text: string; avgFontSize: number }> = [];
    for (const item of items) {
      const last = lines[lines.length - 1];
      if (last && Math.abs(last.y - item.y) <= Math.max(3.5, item.fontSize * 0.4)) {
        const needsSpace = !last.text.endsWith(' ') && !item.str.startsWith(' ') && !/^[,.;:!?)]/.test(item.str);
        last.text += (needsSpace ? ' ' : '') + item.str;
        last.avgFontSize = (last.avgFontSize + item.fontSize) / 2;
      } else {
        lines.push({ y: item.y, text: item.str.trim(), avgFontSize: item.fontSize });
      }
    }

    const sizes = lines.map((l) => l.avgFontSize).sort((a, b) => a - b);
    const medianSize = sizes.length > 0 ? sizes[Math.floor(sizes.length / 2)] : 11;

    // Merge adjacent body lines into real paragraphs, preserving headings & bullets
    const blocks: Array<{ text: string; isHeading1: boolean; isHeading2: boolean }> = [];
    for (let idx = 0; idx < lines.length; idx += 1) {
      const line = lines[idx];
      const cleaned = line.text.replace(/\s+/g, ' ').trim();
      if (!cleaned) continue;

      const isHeading1 = line.avgFontSize >= medianSize * 1.45 && cleaned.length < 140;
      const isHeading2 = !isHeading1 && line.avgFontSize >= medianSize * 1.2 && cleaned.length < 160;
      const isBullet = /^[•\-*▪–]\s+/.test(cleaned) || /^\d+[.)]\s+/.test(cleaned);
      const prevLine = idx > 0 ? lines[idx - 1] : null;
      const verticalGap = prevLine ? Math.abs(prevLine.y - line.y) : 999;

      const prevBlock = blocks[blocks.length - 1];
      const canMerge =
        prevBlock &&
        !prevBlock.isHeading1 &&
        !prevBlock.isHeading2 &&
        !isHeading1 &&
        !isHeading2 &&
        !isBullet &&
        verticalGap <= medianSize * 1.85;

      if (canMerge) {
        prevBlock.text = `${prevBlock.text} ${cleaned}`;
      } else {
        blocks.push({ text: cleaned, isHeading1, isHeading2 });
      }
    }

    if (blocks.length === 0) {
      docChildren.push(
        new Paragraph({
          children: [new TextRun({ text: `[Page ${p} — No selectable text detected]`, italics: true, color: '666666' })],
        }),
      );
    } else {
      for (const blk of blocks) {
        totalWords += blk.text.split(/\s+/).filter(Boolean).length;
        paragraphCount += 1;
        previewBlocks.push(blk.text);

        if (blk.isHeading1) {
          docChildren.push(
            new Paragraph({
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 240, after: 120 },
              children: [new TextRun({ text: blk.text, bold: true, size: 32 })],
            }),
          );
        } else if (blk.isHeading2) {
          docChildren.push(
            new Paragraph({
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 200, after: 100 },
              children: [new TextRun({ text: blk.text, bold: true, size: 26 })],
            }),
          );
        } else {
          docChildren.push(
            new Paragraph({
              spacing: { after: 140, line: 276 },
              children: [new TextRun({ text: blk.text, size: 22 })],
            }),
          );
        }
      }
    }

    if (p < pageCount) {
      docChildren.push(new Paragraph({ children: [new PageBreak()] }));
    }
    page.cleanup();
  }

  await closePdfDocument(pdf);

  const docxDoc = new Document({
    creator: 'FreeToolsNoSignup PDF to Word',
    title: stripExt(file.name),
    sections: [
      {
        properties: {},
        children: docChildren,
      },
    ],
  });

  const blob = await Packer.toBlob(docxDoc);
  return {
    blob,
    filename: `${stripExt(file.name)}.docx`,
    pageCount,
    wordCount: totalWords,
    paragraphCount,
    previewText: previewBlocks.slice(0, 12).join('\n\n'),
  };
}

/* ============================================================================
   5. WORD (.DOCX) TO PDF
   ============================================================================ */
export interface WordToPdfResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  wordCount: number;
  previewText: string;
}

interface ParsedDocBlock {
  kind: 'h1' | 'h2' | 'h3' | 'li' | 'p';
  text: string;
  bold: boolean;
}

export async function wordToPdfReal(file: File): Promise<WordToPdfResult> {
  const buffer = await file.arrayBuffer();
  const { value: html } = await mammoth.convertToHtml({ arrayBuffer: buffer });

  const parser = new DOMParser();
  const dom = parser.parseFromString(html || '', 'text/html');
  const blocks: ParsedDocBlock[] = [];

  const elements = dom.body.querySelectorAll('h1, h2, h3, h4, p, li, tr');
  elements.forEach((el) => {
    // Avoid duplicating nested <p> inside <li> or <td>
    if (el.tagName === 'P' && (el.closest('li') || el.closest('tr'))) return;
    const rawText = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!rawText) return;
    const tag = el.tagName.toLowerCase();
    const kind: ParsedDocBlock['kind'] =
      tag === 'h1' ? 'h1' : tag === 'h2' ? 'h2' : tag === 'h3' || tag === 'h4' ? 'h3' : tag === 'li' ? 'li' : 'p';
    const bold = kind === 'h1' || kind === 'h2' || kind === 'h3' || el.querySelector('strong, b') !== null;
    blocks.push({ kind, text: sanitizeWinAnsiText(rawText), bold });
  });

  if (blocks.length === 0) {
    const rawFallback = await mammoth.extractRawText({ arrayBuffer: buffer });
    const lines = rawFallback.value
      .split(/\n+/)
      .map((l) => sanitizeWinAnsiText(l.trim()))
      .filter(Boolean);
    lines.forEach((line) => blocks.push({ kind: 'p', text: line, bold: false }));
  }

  if (blocks.length === 0) {
    throw new Error('This Word document appears to be empty or unsupported. Please upload a valid .docx file.');
  }

  const pdfDoc = await PDFDocument.create();
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595.28; // A4
  const pageHeight = 841.89;
  const marginX = 54;
  const marginTop = 58;
  const marginBottom = 56;
  const contentWidth = pageWidth - marginX * 2;

  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let cursorY = pageHeight - marginTop;

  const ensureSpace = (needed: number) => {
    if (cursorY - needed < marginBottom) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      cursorY = pageHeight - marginTop;
    }
  };

  for (const blk of blocks) {
    const font = blk.bold ? boldFont : regularFont;
    const fontSize = blk.kind === 'h1' ? 18 : blk.kind === 'h2' ? 14.5 : blk.kind === 'h3' ? 12.5 : 11;
    const lineHeight = fontSize * 1.48;
    const indent = blk.kind === 'li' ? 16 : 0;
    const maxW = contentWidth - indent;
    const displayText = blk.kind === 'li' ? `•  ${blk.text}` : blk.text;
    const color = blk.kind === 'h1' ? rgb(0.04, 0.09, 0.2) : blk.kind === 'h2' ? rgb(0.11, 0.16, 0.31) : rgb(0.12, 0.14, 0.18);

    if (blk.kind === 'h1' || blk.kind === 'h2') {
      cursorY -= 6;
    }

    const words = displayText.split(/\s+/);
    const wrappedLines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      const w = font.widthOfTextAtSize(candidate, fontSize);
      if (w > maxW && currentLine) {
        wrappedLines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = candidate;
      }
    }
    if (currentLine) wrappedLines.push(currentLine);

    for (const line of wrappedLines) {
      ensureSpace(lineHeight);
      page.drawText(line, {
        x: marginX + indent,
        y: cursorY,
        size: fontSize,
        font,
        color,
      });
      cursorY -= lineHeight;
    }

    cursorY -= blk.kind === 'li' ? 4 : 9;
  }

  // Add subtle page numbers in footer
  const pages = pdfDoc.getPages();
  pages.forEach((p, idx) => {
    const label = `Page ${idx + 1} of ${pages.length}`;
    const labelWidth = regularFont.widthOfTextAtSize(label, 9);
    p.drawText(label, {
      x: (pageWidth - labelWidth) / 2,
      y: 26,
      size: 9,
      font: regularFont,
      color: rgb(0.45, 0.5, 0.58),
    });
  });

  pdfDoc.setTitle(stripExt(file.name));
  pdfDoc.setProducer('FreeToolsNoSignup Word to PDF');

  const outBytes = await pdfDoc.save();
  const fullText = blocks.map((b) => b.text).join('\n');
  const wordCount = fullText.split(/\s+/).filter(Boolean).length;

  return {
    blob: bytesToBlob(outBytes, 'application/pdf'),
    filename: `${stripExt(file.name)}.pdf`,
    pageCount: pages.length,
    wordCount,
    previewText: blocks
      .slice(0, 10)
      .map((b) => b.text)
      .join('\n\n'),
  };
}

/* ============================================================================
   6. PDF TO JPG
   ============================================================================ */
export interface RenderedJpgPage {
  pageNumber: number;
  filename: string;
  blob: Blob;
  url: string;
  width: number;
  height: number;
  bytes: number;
}

export interface PdfToJpgResult {
  zipBlob: Blob;
  zipFilename: string;
  pages: RenderedJpgPage[];
}

export async function pdfToJpgReal(
  file: File,
  options: { scale: number; quality: number },
  onProgress?: (current: number, total: number) => void,
): Promise<PdfToJpgResult> {
  const pdfjs = await getPdfJs();
  const raw = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data: raw }).promise;
  const base = stripExt(file.name);
  const zip = new JSZip();
  const pages: RenderedJpgPage[] = [];

  for (let i = 1; i <= pdf.numPages; i += 1) {
    onProgress?.(i, pdf.numPages);
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: options.scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvas, canvasContext: ctx, viewport }).promise;

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error(`Failed to export page ${i} to JPG`))),
        'image/jpeg',
        options.quality,
      );
    });
    const filename = `${base}-page-${String(i).padStart(2, '0')}.jpg`;
    zip.file(filename, blob);

    pages.push({
      pageNumber: i,
      filename,
      blob,
      url: URL.createObjectURL(blob),
      width: canvas.width,
      height: canvas.height,
      bytes: blob.size,
    });
    page.cleanup();
  }

  await closePdfDocument(pdf);
  const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  return {
    zipBlob,
    zipFilename: `${base}-jpg-${pages.length}pages.zip`,
    pages,
  };
}

/* ============================================================================
   7. JPG TO PDF
   ============================================================================ */
export interface JpgToPdfOptions {
  pageSize: 'fit' | 'a4' | 'letter';
  orientation: 'auto' | 'portrait' | 'landscape';
  margin: 'none' | 'small' | 'medium';
}

export interface JpgToPdfResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  totalBytes: number;
}

async function normalizeImageToEmbeddable(file: File): Promise<{ kind: 'jpg' | 'png'; bytes: Uint8Array }> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = file.type.toLowerCase();
  const name = file.name.toLowerCase();

  if (mime === 'image/jpeg' || mime === 'image/jpg' || name.endsWith('.jpg') || name.endsWith('.jpeg')) {
    return { kind: 'jpg', bytes };
  }
  if (mime === 'image/png' || name.endsWith('.png')) {
    return { kind: 'png', bytes };
  }

  // Convert WebP / GIF / BMP to high-quality JPEG via browser canvas
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Failed to decode image "${file.name}"`));
      el.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Image conversion failed'))), 'image/jpeg', 0.92);
    });
    return { kind: 'jpg', bytes: new Uint8Array(await blob.arrayBuffer()) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function jpgToPdfReal(files: File[], options: JpgToPdfOptions): Promise<JpgToPdfResult> {
  if (files.length === 0) {
    throw new Error('Please upload at least one image.');
  }

  const pdfDoc = await PDFDocument.create();
  const marginPts = options.margin === 'none' ? 0 : options.margin === 'small' ? 24 : 48;

  for (const file of files) {
    const { kind, bytes } = await normalizeImageToEmbeddable(file);
    const image = kind === 'png' ? await pdfDoc.embedPng(bytes) : await pdfDoc.embedJpg(bytes);
    const imgW = image.width;
    const imgH = image.height;

    if (options.pageSize === 'fit') {
      const pageW = imgW + marginPts * 2;
      const pageH = imgH + marginPts * 2;
      const page = pdfDoc.addPage([pageW, pageH]);
      page.drawImage(image, { x: marginPts, y: marginPts, width: imgW, height: imgH });
    } else {
      const baseW = options.pageSize === 'a4' ? 595.28 : 612;
      const baseH = options.pageSize === 'a4' ? 841.89 : 792;
      const isLandscape =
        options.orientation === 'landscape' || (options.orientation === 'auto' && imgW > imgH);
      const pageW = isLandscape ? baseH : baseW;
      const pageH = isLandscape ? baseW : baseH;
      const availW = Math.max(10, pageW - marginPts * 2);
      const availH = Math.max(10, pageH - marginPts * 2);
      const ratio = Math.min(availW / imgW, availH / imgH);
      const drawW = imgW * ratio;
      const drawH = imgH * ratio;
      const x = (pageW - drawW) / 2;
      const y = (pageH - drawH) / 2;

      const page = pdfDoc.addPage([pageW, pageH]);
      page.drawImage(image, { x, y, width: drawW, height: drawH });
    }
  }

  pdfDoc.setTitle('Images to PDF');
  pdfDoc.setProducer('FreeToolsNoSignup JPG to PDF');
  const outBytes = await pdfDoc.save();
  const base = stripExt(files[0].name);

  return {
    blob: bytesToBlob(outBytes, 'application/pdf'),
    filename: `${base}-images-${files.length}pages.pdf`,
    pageCount: files.length,
    totalBytes: outBytes.byteLength,
  };
}

/* ============================================================================
   8. PROTECT PDF (REAL AES-256 ENCRYPTION)
   ============================================================================ */
export interface ProtectPdfOptions {
  userPassword: string;
  ownerPassword?: string;
  allowPrinting: boolean;
  allowCopying: boolean;
  allowModifying: boolean;
}

export interface ProtectPdfResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  totalBytes: number;
  algorithm: 'AES-256';
}

export async function protectPdfReal(file: File, options: ProtectPdfOptions): Promise<ProtectPdfResult> {
  const userPassword = options.userPassword.trim();
  if (!userPassword) {
    throw new Error('Please enter a password to protect this PDF.');
  }

  const raw = new Uint8Array(await file.arrayBuffer());
  let doc: CantooPDFDocument;
  try {
    doc = await CantooPDFDocument.load(raw, { ignoreEncryption: true });
  } catch {
    throw new Error('Could not open this PDF. If it is already password-locked, unlock it first.');
  }

  const pageCount = doc.getPageCount();
  doc.encrypt({
    userPassword,
    ownerPassword: options.ownerPassword?.trim() || userPassword,
    algorithm: 'AES-256',
    permissions: {
      printing: options.allowPrinting ? 'highResolution' : false,
      copying: options.allowCopying,
      modifying: options.allowModifying,
      annotating: options.allowModifying,
      fillingForms: options.allowModifying,
      contentAccessibility: true,
      documentAssembly: options.allowModifying,
    },
  });

  const encryptedBytes = await doc.save({ useObjectStreams: false });
  return {
    blob: bytesToBlob(encryptedBytes, 'application/pdf'),
    filename: `${stripExt(file.name)}-protected.pdf`,
    pageCount,
    totalBytes: encryptedBytes.byteLength,
    algorithm: 'AES-256',
  };
}

/* ============================================================================
   9. UNLOCK PDF (REAL DECRYPTION)
   ============================================================================ */
export interface UnlockPdfResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  totalBytes: number;
  wasEncrypted: boolean;
  method: 'lossless-decrypt' | 'rendered-decrypt';
}

export async function unlockPdfReal(file: File, password: string): Promise<UnlockPdfResult> {
  const raw = new Uint8Array(await file.arrayBuffer());
  const base = stripExt(file.name);

  // First check whether the PDF can be opened directly via @cantoo/pdf-lib using the supplied password
  let wasEncrypted = false;
  try {
    const probe = await CantooPDFDocument.load(raw);
    wasEncrypted = probe.isEncrypted;
  } catch {
    wasEncrypted = true;
  }

  if (wasEncrypted && !password) {
    throw new Error('This PDF is password-protected. Please enter the current password to unlock it.');
  }

  // Path 1: Lossless structural decryption via @cantoo/pdf-lib
  try {
    const decryptedSrc = await CantooPDFDocument.load(raw, { password });
    const cleanDoc = await CantooPDFDocument.create();
    const copied = await cleanDoc.copyPages(decryptedSrc, decryptedSrc.getPageIndices());
    copied.forEach((p) => cleanDoc.addPage(p));
    const cleanBytes = await cleanDoc.save();

    return {
      blob: bytesToBlob(cleanBytes, 'application/pdf'),
      filename: `${base}-unlocked.pdf`,
      pageCount: copied.length,
      totalBytes: cleanBytes.byteLength,
      wasEncrypted,
      method: 'lossless-decrypt',
    };
  } catch (cantooErr) {
    // Path 2: Fallback via pdfjs-dist native RC4/AES-128/AES-256 decryptor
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
      await closePdfDocument(pdf);
      const outBytes = await outDoc.save();
      return {
        blob: bytesToBlob(outBytes, 'application/pdf'),
        filename: `${base}-unlocked.pdf`,
        pageCount,
        totalBytes: outBytes.byteLength,
        wasEncrypted: true,
        method: 'rendered-decrypt',
      };
    } catch (pdfjsErr: unknown) {
      const errName = (pdfjsErr as { name?: string })?.name || '';
      const msg = (cantooErr instanceof Error ? cantooErr.message : '').toLowerCase();
      if (errName === 'PasswordException' || msg.includes('password') || msg.includes('encrypt')) {
        throw new Error('Incorrect password. Please verify the PDF password and try again.');
      }
      throw new Error('Unable to unlock this PDF file. Please confirm the file is valid and try again.');
    }
  }
}
