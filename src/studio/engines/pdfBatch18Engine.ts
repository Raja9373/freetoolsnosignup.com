import {
  PDFCheckBox,
  PDFDocument,
  PDFDropdown,
  PDFOptionList,
  PDFRadioGroup,
  PDFTextField,
  StandardFonts,
  rgb,
} from 'pdf-lib';
import { PDFDocument as CantooPDFDocument } from '@cantoo/pdf-lib';
import { Document, HeadingLevel, PageBreak, Packer, Paragraph, TextRun } from 'docx';
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';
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
    .replace(/\u20B9/g, 'INR ')
    .replace(/\u20AC/g, 'EUR ')
    .replace(/\u00A3/g, 'GBP ')
    .replace(/\u00A5/g, 'JPY ')
    .replace(/[^\x20-\x7E\xA0-\xFF\n\r\t]/g, ' ');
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
    // Ignore pdfjs cleanup quirks
  }
}

interface PositionedTextToken {
  str: string;
  x: number;
  y: number;
  width: number;
  fontSize: number;
}

async function extractPositionedItemsPerPage(
  file: File,
  onProgress?: (cur: number, total: number) => void,
): Promise<{ pageCount: number; pages: PositionedTextToken[][] }> {
  const pdfjs = await getPdfJs();
  const raw = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data: raw }).promise;
  const pageCount = pdf.numPages;
  const pages: PositionedTextToken[][] = [];

  for (let p = 1; p <= pageCount; p += 1) {
    onProgress?.(p, pageCount);
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const tokens: PositionedTextToken[] = [];

    for (const rawItem of content.items) {
      if (!('str' in rawItem) || typeof rawItem.str !== 'string') continue;
      const text = rawItem.str;
      if (!text.trim()) continue;
      const t = rawItem.transform;
      const fontSize = Math.max(6, Math.hypot(t[0], t[1]) || rawItem.height || 11);
      tokens.push({
        str: text,
        x: t[4],
        y: t[5],
        width: typeof rawItem.width === 'number' ? rawItem.width : text.length * fontSize * 0.5,
        fontSize,
      });
    }

    pages.push(tokens);
    page.cleanup();
  }

  await closePdfJsProxy(pdf);
  return { pageCount, pages };
}

/* ============================================================================
   1. PDF TO TEXT EXTRACTOR
   ============================================================================ */
export interface PdfToTextResult {
  fullText: string;
  pagesText: string[];
  pageCount: number;
  wordCount: number;
  charCount: number;
  blob: Blob;
  filename: string;
}

export async function extractPdfToTextPro(
  file: File,
  includePageHeaders = true,
  onProgress?: (cur: number, total: number) => void,
): Promise<PdfToTextResult> {
  const { pageCount, pages } = await extractPositionedItemsPerPage(file, onProgress);
  const pagesText: string[] = [];

  for (let pIdx = 0; pIdx < pages.length; pIdx += 1) {
    const tokens = [...pages[pIdx]];
    tokens.sort((a, b) => (Math.abs(b.y - a.y) > 3.5 ? b.y - a.y : a.x - b.x));

    const lines: Array<{ y: number; text: string }> = [];
    for (const tok of tokens) {
      const last = lines[lines.length - 1];
      if (last && Math.abs(last.y - tok.y) <= Math.max(3.5, tok.fontSize * 0.42)) {
        const needsSpace = !last.text.endsWith(' ') && !tok.str.startsWith(' ') && !/^[,.;:!?)]/.test(tok.str);
        last.text += (needsSpace ? ' ' : '') + tok.str;
      } else {
        lines.push({ y: tok.y, text: tok.str.trim() });
      }
    }

    const pageStr = lines.map((l) => l.text.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
    pagesText.push(pageStr);
  }

  const fullText = pagesText
    .map((txt, idx) => (includePageHeaders ? `=== Page ${idx + 1} ===\n${txt || '(No selectable text on this page)'}` : txt))
    .filter(Boolean)
    .join('\n\n');

  const trimmed = fullText.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const charCount = trimmed.length;

  return {
    fullText: trimmed,
    pagesText,
    pageCount,
    wordCount,
    charCount,
    blob: new Blob([trimmed + '\n'], { type: 'text/plain;charset=utf-8' }),
    filename: `${stripExt(file.name)}.txt`,
  };
}

/* ============================================================================
   2. PDF TO WORD (.DOCX) CONVERTER (PARAGRAPH-PRESERVING)
   ============================================================================ */
export interface PdfToDocxProResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  paragraphCount: number;
  wordCount: number;
  previewText: string;
}

export async function convertPdfToDocxPro(
  file: File,
  onProgress?: (cur: number, total: number) => void,
): Promise<PdfToDocxProResult> {
  const { pageCount, pages } = await extractPositionedItemsPerPage(file, onProgress);
  const children: Paragraph[] = [];
  const previewBlocks: string[] = [];
  let paragraphCount = 0;
  let wordCount = 0;

  for (let pIdx = 0; pIdx < pages.length; pIdx += 1) {
    const tokens = [...pages[pIdx]];
    tokens.sort((a, b) => (Math.abs(b.y - a.y) > 3.5 ? b.y - a.y : a.x - b.x));

    const lines: Array<{ y: number; text: string; fontSize: number }> = [];
    for (const tok of tokens) {
      const last = lines[lines.length - 1];
      if (last && Math.abs(last.y - tok.y) <= Math.max(3.5, tok.fontSize * 0.42)) {
        const needsSpace = !last.text.endsWith(' ') && !tok.str.startsWith(' ') && !/^[,.;:!?)]/.test(tok.str);
        last.text += (needsSpace ? ' ' : '') + tok.str;
        last.fontSize = (last.fontSize + tok.fontSize) / 2;
      } else {
        lines.push({ y: tok.y, text: tok.str.trim(), fontSize: tok.fontSize });
      }
    }

    const sortedSizes = lines.map((l) => l.fontSize).sort((a, b) => a - b);
    const medianSize = sortedSizes.length ? sortedSizes[Math.floor(sortedSizes.length / 2)] : 11;

    const blocks: Array<{ text: string; level: 'h1' | 'h2' | 'body' }> = [];
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      const cleaned = line.text.replace(/\s+/g, ' ').trim();
      if (!cleaned) continue;
      const level: 'h1' | 'h2' | 'body' =
        line.fontSize >= medianSize * 1.4 && cleaned.length < 130
          ? 'h1'
          : line.fontSize >= medianSize * 1.18 && cleaned.length < 150
          ? 'h2'
          : 'body';
      const isBullet = /^[•\-*▪–]\s+/.test(cleaned) || /^\d+[.)]\s+/.test(cleaned);
      const prevLine = i > 0 ? lines[i - 1] : null;
      const yGap = prevLine ? Math.abs(prevLine.y - line.y) : 999;
      const prevBlock = blocks[blocks.length - 1];

      if (
        prevBlock &&
        prevBlock.level === 'body' &&
        level === 'body' &&
        !isBullet &&
        yGap <= medianSize * 1.8
      ) {
        prevBlock.text = `${prevBlock.text} ${cleaned}`;
      } else {
        blocks.push({ text: cleaned, level });
      }
    }

    if (blocks.length === 0) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: `[Page ${pIdx + 1} — No selectable text detected]`, italics: true, color: '666666' })],
        }),
      );
    } else {
      for (const blk of blocks) {
        paragraphCount += 1;
        wordCount += blk.text.split(/\s+/).filter(Boolean).length;
        previewBlocks.push(blk.text);

        if (blk.level === 'h1') {
          children.push(
            new Paragraph({
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 220, after: 110 },
              children: [new TextRun({ text: blk.text, bold: true, size: 32 })],
            }),
          );
        } else if (blk.level === 'h2') {
          children.push(
            new Paragraph({
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 180, after: 90 },
              children: [new TextRun({ text: blk.text, bold: true, size: 26 })],
            }),
          );
        } else {
          children.push(
            new Paragraph({
              spacing: { after: 140, line: 276 },
              children: [new TextRun({ text: blk.text, size: 22 })],
            }),
          );
        }
      }
    }

    if (pIdx < pages.length - 1) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }
  }

  const doc = new Document({
    creator: 'FreeToolsNoSignup PDF to Word Converter',
    title: stripExt(file.name),
    sections: [{ properties: {}, children }],
  });

  const blob = await Packer.toBlob(doc);
  return {
    blob,
    filename: `${stripExt(file.name)}.docx`,
    pageCount,
    paragraphCount,
    wordCount,
    previewText: previewBlocks.slice(0, 14).join('\n\n'),
  };
}

/* ============================================================================
   3. WORD (.DOCX) TO PDF CONVERTER (MAMMOTH + PDF-LIB)
   ============================================================================ */
export interface DocxToPdfProResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  wordCount: number;
  previewText: string;
}

export async function convertDocxToPdfPro(file: File): Promise<DocxToPdfProResult> {
  const buffer = await file.arrayBuffer();
  const { value: html } = await mammoth.convertToHtml({ arrayBuffer: buffer });

  const parser = new DOMParser();
  const dom = parser.parseFromString(html || '', 'text/html');
  const blocks: Array<{ kind: 'h1' | 'h2' | 'h3' | 'li' | 'p'; text: string; bold: boolean }> = [];

  dom.body.querySelectorAll('h1, h2, h3, h4, p, li, tr').forEach((el) => {
    if (el.tagName === 'P' && (el.closest('li') || el.closest('tr'))) return;
    const rawText = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!rawText) return;
    const tag = el.tagName.toLowerCase();
    const kind =
      tag === 'h1' ? 'h1' : tag === 'h2' ? 'h2' : tag === 'h3' || tag === 'h4' ? 'h3' : tag === 'li' ? 'li' : 'p';
    const bold = kind === 'h1' || kind === 'h2' || kind === 'h3' || el.querySelector('strong, b') !== null;
    blocks.push({ kind, text: sanitizeWinAnsiText(rawText), bold });
  });

  if (blocks.length === 0) {
    const raw = await mammoth.extractRawText({ arrayBuffer: buffer });
    raw.value
      .split(/\n+/)
      .map((line) => sanitizeWinAnsiText(line.trim()))
      .filter(Boolean)
      .forEach((line) => blocks.push({ kind: 'p', text: line, bold: false }));
  }

  if (blocks.length === 0) {
    throw new Error('This Word document is empty or unsupported. Please upload a valid .docx file.');
  }

  const pdfDoc = await PDFDocument.create();
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const marginX = 52;
  const marginTop = 56;
  const marginBottom = 52;
  const maxWidth = pageWidth - marginX * 2;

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
    const size = blk.kind === 'h1' ? 18 : blk.kind === 'h2' ? 14.5 : blk.kind === 'h3' ? 12.5 : 11;
    const lineHeight = size * 1.48;
    const indent = blk.kind === 'li' ? 16 : 0;
    const availW = maxWidth - indent;
    const text = blk.kind === 'li' ? `* ${blk.text}` : blk.text;
    const color =
      blk.kind === 'h1'
        ? rgb(0.04, 0.09, 0.2)
        : blk.kind === 'h2'
        ? rgb(0.11, 0.17, 0.32)
        : rgb(0.12, 0.15, 0.2);

    if (blk.kind === 'h1' || blk.kind === 'h2') cursorY -= 6;

    const words = text.split(/\s+/);
    const wrapped: string[] = [];
    let current = '';
    for (const w of words) {
      const candidate = current ? `${current} ${w}` : w;
      if (font.widthOfTextAtSize(candidate, size) > availW && current) {
        wrapped.push(current);
        current = w;
      } else {
        current = candidate;
      }
    }
    if (current) wrapped.push(current);

    for (const line of wrapped) {
      ensureSpace(lineHeight);
      page.drawText(line, { x: marginX + indent, y: cursorY, size, font, color });
      cursorY -= lineHeight;
    }

    cursorY -= blk.kind === 'li' ? 4 : 9;
  }

  const allPages = pdfDoc.getPages();
  allPages.forEach((p, idx) => {
    const footer = `Page ${idx + 1} of ${allPages.length}`;
    const fw = regularFont.widthOfTextAtSize(footer, 9);
    p.drawText(footer, {
      x: (pageWidth - fw) / 2,
      y: 24,
      size: 9,
      font: regularFont,
      color: rgb(0.45, 0.5, 0.58),
    });
  });

  pdfDoc.setTitle(stripExt(file.name));
  pdfDoc.setProducer('FreeToolsNoSignup Word to PDF');
  const outBytes = await pdfDoc.save();
  const fullText = blocks.map((b) => b.text).join('\n');

  return {
    blob: bytesToBlob(outBytes, 'application/pdf'),
    filename: `${stripExt(file.name)}.pdf`,
    pageCount: allPages.length,
    wordCount: fullText.split(/\s+/).filter(Boolean).length,
    previewText: blocks
      .slice(0, 12)
      .map((b) => b.text)
      .join('\n\n'),
  };
}

/* ============================================================================
   4. EXCEL (.XLSX) TO PDF CONVERTER (SHEETJS + PDF-LIB TABLE RENDERER)
   ============================================================================ */
export interface ExcelSheetPreview {
  name: string;
  rows: string[][];
  totalRows: number;
  totalCols: number;
}

export interface ExcelToPdfProResult {
  blob: Blob;
  filename: string;
  sheetCount: number;
  totalRows: number;
  pageCount: number;
  previews: ExcelSheetPreview[];
}

export async function parseExcelPreviewPro(file: File): Promise<ExcelSheetPreview[]> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const previews: ExcelSheetPreview[] = [];

  for (const name of wb.SheetNames) {
    const sheet = wb.Sheets[name];
    if (!sheet) continue;
    const rawRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' });
    const cleanRows = rawRows
      .map((r) => (Array.isArray(r) ? r.map((cell) => (cell === null || cell === undefined ? '' : String(cell))) : []))
      .filter((r) => r.some((cell) => cell.trim() !== ''));
    const maxCols = cleanRows.reduce((m, r) => Math.max(m, r.length), 0);
    if (cleanRows.length > 0 && maxCols > 0) {
      previews.push({
        name,
        rows: cleanRows.slice(0, 12).map((r) => Array.from({ length: maxCols }, (_, i) => r[i] || '')),
        totalRows: cleanRows.length,
        totalCols: maxCols,
      });
    }
  }

  return previews;
}

export async function convertExcelToPdfPro(
  file: File,
  options: { orientation: 'landscape' | 'portrait'; fontSize: number },
): Promise<ExcelToPdfProResult> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });

  const sheetsData: Array<{ name: string; rows: string[][]; colCount: number }> = [];
  for (const name of wb.SheetNames) {
    const ws = wb.Sheets[name];
    if (!ws) continue;
    const matrix = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: '' });
    const rows = matrix
      .map((r) => (Array.isArray(r) ? r.map((c) => sanitizeWinAnsiText(c === null || c === undefined ? '' : String(c)).trim()) : []))
      .filter((r) => r.some((c) => c !== ''));
    const colCount = rows.reduce((m, r) => Math.max(m, r.length), 0);
    if (rows.length > 0 && colCount > 0) {
      sheetsData.push({
        name: sanitizeWinAnsiText(name),
        rows: rows.map((r) => Array.from({ length: colCount }, (_, i) => r[i] || '')),
        colCount,
      });
    }
  }

  if (sheetsData.length === 0) {
    throw new Error('No populated cells found in this Excel workbook. Upload a valid .xlsx file with data.');
  }

  const pdfDoc = await PDFDocument.create();
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const isLandscape = options.orientation === 'landscape';
  const pageWidth = isLandscape ? 841.89 : 595.28;
  const pageHeight = isLandscape ? 595.28 : 841.89;
  const marginX = 34;
  const marginTop = 44;
  const marginBottom = 38;
  const tableWidth = pageWidth - marginX * 2;
  const fontSize = Math.max(7, Math.min(13, options.fontSize || 9));
  const rowHeight = Math.max(18, fontSize * 2.15);

  const fitText = (txt: string, font: typeof regularFont, maxW: number): string => {
    const avail = Math.max(8, maxW - 8);
    if (font.widthOfTextAtSize(txt, fontSize) <= avail) return txt;
    let out = txt;
    while (out.length > 1 && font.widthOfTextAtSize(`${out}...`, fontSize) > avail) {
      out = out.slice(0, -1);
    }
    return `${out}...`;
  };

  let totalRows = 0;

  for (const sheet of sheetsData) {
    const cols = sheet.colCount;
    // Proportional column widths based on max text length per column (bounded)
    const weights = Array.from({ length: cols }, (_, c) => {
      let maxLen = 6;
      for (let r = 0; r < Math.min(sheet.rows.length, 60); r += 1) {
        maxLen = Math.max(maxLen, Math.min(36, (sheet.rows[r][c] || '').length));
      }
      return maxLen;
    });
    const sumW = weights.reduce((a, b) => a + b, 0) || cols;
    const colWidths = weights.map((w) => (w / sumW) * tableWidth);

    const headerRow = sheet.rows[0];
    const bodyRows = sheet.rows.slice(1);
    totalRows += sheet.rows.length;

    let page = pdfDoc.addPage([pageWidth, pageHeight]);
    let cursorY = pageHeight - marginTop;

    const drawSheetHeader = (continued: boolean) => {
      const title = continued ? `${sheet.name} (continued)` : `Sheet: ${sheet.name}`;
      page.drawText(title, {
        x: marginX,
        y: cursorY,
        size: fontSize + 3,
        font: boldFont,
        color: rgb(0.04, 0.09, 0.2),
      });
      cursorY -= rowHeight + 4;

      // Draw table header row with Royal Navy fill
      let x = marginX;
      page.drawRectangle({
        x: marginX,
        y: cursorY,
        width: tableWidth,
        height: rowHeight,
        color: rgb(0.04, 0.09, 0.2),
      });
      for (let c = 0; c < cols; c += 1) {
        const w = colWidths[c];
        const cellText = fitText(headerRow[c] || `Col ${c + 1}`, boldFont, w);
        page.drawText(cellText, {
          x: x + 4,
          y: cursorY + (rowHeight - fontSize) / 2 + 1,
          size: fontSize,
          font: boldFont,
          color: rgb(0.95, 0.85, 0.45),
        });
        page.drawRectangle({
          x,
          y: cursorY,
          width: w,
          height: rowHeight,
          borderColor: rgb(0.2, 0.28, 0.45),
          borderWidth: 0.5,
        });
        x += w;
      }
      cursorY -= rowHeight;
    };

    drawSheetHeader(false);

    bodyRows.forEach((row, rIdx) => {
      if (cursorY < marginBottom) {
        page = pdfDoc.addPage([pageWidth, pageHeight]);
        cursorY = pageHeight - marginTop;
        drawSheetHeader(true);
      }

      if (rIdx % 2 === 1) {
        page.drawRectangle({
          x: marginX,
          y: cursorY,
          width: tableWidth,
          height: rowHeight,
          color: rgb(0.97, 0.96, 0.94),
        });
      }

      let x = marginX;
      for (let c = 0; c < cols; c += 1) {
        const w = colWidths[c];
        const val = fitText(row[c] || '', regularFont, w);
        page.drawText(val, {
          x: x + 4,
          y: cursorY + (rowHeight - fontSize) / 2 + 1,
          size: fontSize,
          font: regularFont,
          color: rgb(0.1, 0.13, 0.2),
        });
        page.drawRectangle({
          x,
          y: cursorY,
          width: w,
          height: rowHeight,
          borderColor: rgb(0.84, 0.86, 0.9),
          borderWidth: 0.4,
        });
        x += w;
      }
      cursorY -= rowHeight;
    });
  }

  const allPages = pdfDoc.getPages();
  allPages.forEach((p, i) => {
    const label = `Page ${i + 1} of ${allPages.length}`;
    const lw = regularFont.widthOfTextAtSize(label, 8.5);
    p.drawText(label, {
      x: (pageWidth - lw) / 2,
      y: 16,
      size: 8.5,
      font: regularFont,
      color: rgb(0.45, 0.5, 0.58),
    });
  });

  pdfDoc.setTitle(stripExt(file.name));
  pdfDoc.setProducer('FreeToolsNoSignup Excel to PDF');
  const outBytes = await pdfDoc.save();

  return {
    blob: bytesToBlob(outBytes, 'application/pdf'),
    filename: `${stripExt(file.name)}.pdf`,
    sheetCount: sheetsData.length,
    totalRows,
    pageCount: allPages.length,
    previews: sheetsData.map((s) => ({
      name: s.name,
      rows: s.rows.slice(0, 10),
      totalRows: s.rows.length,
      totalCols: s.colCount,
    })),
  };
}

/* ============================================================================
   5. PDF TO EXCEL (.XLSX) CONVERTER (PDF.JS TABLE EXTRACTION + SHEETJS)
   ============================================================================ */
export interface PdfToExcelProResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  totalRows: number;
  maxCols: number;
  previewRows: string[][];
}

export async function convertPdfToExcelPro(
  file: File,
  onProgress?: (cur: number, total: number) => void,
): Promise<PdfToExcelProResult> {
  const { pageCount, pages } = await extractPositionedItemsPerPage(file, onProgress);
  const workbook = XLSX.utils.book_new();
  const allCombinedRows: string[][] = [];
  let maxCols = 1;

  for (let pIdx = 0; pIdx < pages.length; pIdx += 1) {
    const tokens = [...pages[pIdx]];
    tokens.sort((a, b) => (Math.abs(b.y - a.y) > 3.5 ? b.y - a.y : a.x - b.x));

    // Group into horizontal rows by Y coordinate
    const rowBuckets: PositionedTextToken[][] = [];
    for (const tok of tokens) {
      const lastRow = rowBuckets[rowBuckets.length - 1];
      if (lastRow && Math.abs(lastRow[0].y - tok.y) <= Math.max(4, tok.fontSize * 0.45)) {
        lastRow.push(tok);
      } else {
        rowBuckets.push([tok]);
      }
    }

    // Split each row into cells whenever there is a significant horizontal gap (> 1.4 * fontSize)
    const sheetRows: string[][] = [];
    for (const bucket of rowBuckets) {
      bucket.sort((a, b) => a.x - b.x);
      const cells: string[] = [];
      let currentText = '';
      let prevRight = -Infinity;

      for (const tok of bucket) {
        const gap = tok.x - prevRight;
        if (currentText && gap > Math.max(14, tok.fontSize * 1.35)) {
          cells.push(currentText.trim());
          currentText = tok.str;
        } else if (!currentText) {
          currentText = tok.str;
        } else {
          const needsSpace = !currentText.endsWith(' ') && !tok.str.startsWith(' ') && gap > 1.5;
          currentText += (needsSpace ? ' ' : '') + tok.str;
        }
        prevRight = Math.max(prevRight, tok.x + Math.max(tok.width, tok.str.length * tok.fontSize * 0.45));
      }
      if (currentText.trim()) cells.push(currentText.trim());

      if (cells.length > 0) {
        maxCols = Math.max(maxCols, cells.length);
        sheetRows.push(cells);
        allCombinedRows.push(cells);
      }
    }

    const ws = XLSX.utils.aoa_to_sheet(sheetRows.length ? sheetRows : [['(No selectable text detected on this page)']]);
    XLSX.utils.book_append_sheet(workbook, ws, `Page_${pIdx + 1}`);
  }

  const xlsxArray = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
  const outBytes = new Uint8Array(xlsxArray);

  return {
    blob: bytesToBlob(
      outBytes,
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ),
    filename: `${stripExt(file.name)}.xlsx`,
    pageCount,
    totalRows: allCombinedRows.length,
    maxCols,
    previewRows: allCombinedRows.slice(0, 15),
  };
}

/* ============================================================================
   6. PDF SIGNER (DRAW / TYPE / UPLOAD SIGNATURE + DRAG PLACEMENT + PDF-LIB)
   ============================================================================ */
export interface SignaturePlacement {
  pageIndex: number; // 0-based
  xRatio: number; // 0..1 left
  yRatio: number; // 0..1 top
  widthRatio: number; // 0.08..0.85
  heightRatio: number; // 0.04..0.5
  signatureDataUrl: string; // PNG or JPG data URL
}

export interface SignPdfProResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  totalBytes: number;
}

export async function signPdfPro(file: File, placement: SignaturePlacement): Promise<SignPdfProResult> {
  if (!placement.signatureDataUrl) {
    throw new Error('Create or upload your signature before signing the PDF.');
  }

  const raw = new Uint8Array(await file.arrayBuffer());
  const pdfDoc = await PDFDocument.load(raw, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  const targetIdx = Math.max(0, Math.min(pages.length - 1, placement.pageIndex));
  const page = pages[targetIdx];

  const dataResp = await fetch(placement.signatureDataUrl);
  const sigBytes = new Uint8Array(await dataResp.arrayBuffer());
  const isJpeg = placement.signatureDataUrl.startsWith('data:image/jpeg') || placement.signatureDataUrl.startsWith('data:image/jpg');
  const embeddedImg = isJpeg ? await pdfDoc.embedJpg(sigBytes) : await pdfDoc.embedPng(sigBytes);

  const { width: pageW, height: pageH } = page.getSize();
  const drawW = Math.max(24, placement.widthRatio * pageW);
  const aspect = embeddedImg.height / Math.max(1, embeddedImg.width);
  const drawH = Math.max(16, Math.min(placement.heightRatio * pageH, drawW * aspect));
  const drawX = Math.max(0, Math.min(pageW - drawW, placement.xRatio * pageW));
  const drawY = Math.max(0, Math.min(pageH - drawH, pageH - placement.yRatio * pageH - drawH));

  page.drawImage(embeddedImg, {
    x: drawX,
    y: drawY,
    width: drawW,
    height: drawH,
  });

  const outBytes = await pdfDoc.save();
  return {
    blob: bytesToBlob(outBytes, 'application/pdf'),
    filename: `${stripExt(file.name)}-signed.pdf`,
    pageCount: pages.length,
    totalBytes: outBytes.byteLength,
  };
}

/* ============================================================================
   7. PDF FORM FILLER (DETECT ACROFORM FIELDS + FILL + EXPORT)
   ============================================================================ */
export interface DetectedPdfField {
  name: string;
  type: 'text' | 'checkbox' | 'dropdown' | 'radio' | 'optionlist';
  value: string | boolean;
  options?: string[];
  multiline?: boolean;
}

export interface FillPdfFormResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  filledCount: number;
  totalBytes: number;
}

export async function inspectPdfFormFieldsPro(file: File): Promise<{ pageCount: number; fields: DetectedPdfField[] }> {
  const raw = new Uint8Array(await file.arrayBuffer());
  const pdfDoc = await PDFDocument.load(raw, { ignoreEncryption: true });
  const form = pdfDoc.getForm();
  const rawFields = form.getFields();
  const detected: DetectedPdfField[] = [];

  for (const field of rawFields) {
    const name = field.getName();
    if (field instanceof PDFTextField) {
      detected.push({
        name,
        type: 'text',
        value: field.getText() || '',
        multiline: field.isMultiline(),
      });
    } else if (field instanceof PDFCheckBox) {
      detected.push({
        name,
        type: 'checkbox',
        value: field.isChecked(),
      });
    } else if (field instanceof PDFDropdown) {
      const selected = field.getSelected();
      detected.push({
        name,
        type: 'dropdown',
        value: selected[0] || '',
        options: field.getOptions(),
      });
    } else if (field instanceof PDFRadioGroup) {
      detected.push({
        name,
        type: 'radio',
        value: field.getSelected() || '',
        options: field.getOptions(),
      });
    } else if (field instanceof PDFOptionList) {
      const selected = field.getSelected();
      detected.push({
        name,
        type: 'optionlist',
        value: selected[0] || '',
        options: field.getOptions(),
      });
    }
  }

  return {
    pageCount: pdfDoc.getPageCount(),
    fields: detected,
  };
}

export async function fillPdfFormFieldsPro(
  file: File,
  values: Record<string, string | boolean>,
  flatten = false,
): Promise<FillPdfFormResult> {
  const raw = new Uint8Array(await file.arrayBuffer());
  const pdfDoc = await PDFDocument.load(raw, { ignoreEncryption: true });
  const form = pdfDoc.getForm();
  const fields = form.getFields();
  let filledCount = 0;

  for (const field of fields) {
    const name = field.getName();
    if (!(name in values)) continue;
    const val = values[name];

    if (field instanceof PDFTextField) {
      field.setText(String(val ?? ''));
      filledCount += 1;
    } else if (field instanceof PDFCheckBox) {
      if (val) field.check();
      else field.uncheck();
      filledCount += 1;
    } else if (field instanceof PDFDropdown) {
      const str = String(val ?? '');
      if (str) field.select(str);
      filledCount += 1;
    } else if (field instanceof PDFRadioGroup) {
      const str = String(val ?? '');
      if (str) field.select(str);
      filledCount += 1;
    } else if (field instanceof PDFOptionList) {
      const str = String(val ?? '');
      if (str) field.select(str);
      filledCount += 1;
    }
  }

  if (flatten && fields.length > 0) {
    try {
      form.flatten();
    } catch {
      // Some complex PDF widgets fail to flatten; keep updated AcroForm values intact
    }
  }

  const outBytes = await pdfDoc.save();
  return {
    blob: bytesToBlob(outBytes, 'application/pdf'),
    filename: `${stripExt(file.name)}-filled.pdf`,
    pageCount: pdfDoc.getPageCount(),
    filledCount,
    totalBytes: outBytes.byteLength,
  };
}

/* ============================================================================
   8. PDF REDACTOR (PERMANENT BLACK-OUT REDACTION VIA PDF-LIB / CANVAS BURN)
   ============================================================================ */
export interface RedactionBox {
  id: string;
  pageIndex: number; // 0-based
  xRatio: number; // 0..1 left
  yRatio: number; // 0..1 top
  widthRatio: number;
  heightRatio: number;
}

export interface RedactPdfProResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  redactionCount: number;
  burnedPermanent: boolean;
  totalBytes: number;
}

export async function redactPdfPro(
  file: File,
  boxes: RedactionBox[],
  burnPermanent = true,
): Promise<RedactPdfProResult> {
  if (boxes.length === 0) {
    throw new Error('Draw at least one redaction box on a PDF page before exporting.');
  }

  const raw = new Uint8Array(await file.arrayBuffer());

  if (burnPermanent) {
    // True permanent redaction: rasterize redacted pages onto Canvas with solid black cover so hidden text is permanently destroyed
    const pdfjs = await getPdfJs();
    const pdf = await pdfjs.getDocument({ data: raw.slice() }).promise;
    const srcPdfLib = await PDFDocument.load(raw, { ignoreEncryption: true });
    const outDoc = await PDFDocument.create();

    const boxesByPage = new Map<number, RedactionBox[]>();
    for (const b of boxes) {
      const list = boxesByPage.get(b.pageIndex) || [];
      list.push(b);
      boxesByPage.set(b.pageIndex, list);
    }

    for (let i = 0; i < pdf.numPages; i += 1) {
      const pageBoxes = boxesByPage.get(i);
      if (!pageBoxes || pageBoxes.length === 0) {
        const [copied] = await outDoc.copyPages(srcPdfLib, [i]);
        outDoc.addPage(copied);
      } else {
        const page = await pdf.getPage(i + 1);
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
          ctx.fillStyle = '#000000';
          for (const bx of pageBoxes) {
            ctx.fillRect(
              Math.round(bx.xRatio * canvas.width),
              Math.round(bx.yRatio * canvas.height),
              Math.max(4, Math.round(bx.widthRatio * canvas.width)),
              Math.max(4, Math.round(bx.heightRatio * canvas.height)),
            );
          }
          const jpgBlob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Failed to rasterize redacted page'))), 'image/jpeg', 0.93);
          });
          const embedded = await outDoc.embedJpg(new Uint8Array(await jpgBlob.arrayBuffer()));
          const newPage = outDoc.addPage([origVp.width, origVp.height]);
          newPage.drawImage(embedded, { x: 0, y: 0, width: origVp.width, height: origVp.height });
        }
        page.cleanup();
      }
    }

    const pageCount = pdf.numPages;
    await closePdfJsProxy(pdf);
    const outBytes = await outDoc.save();
    return {
      blob: bytesToBlob(outBytes, 'application/pdf'),
      filename: `${stripExt(file.name)}-redacted.pdf`,
      pageCount,
      redactionCount: boxes.length,
      burnedPermanent: true,
      totalBytes: outBytes.byteLength,
    };
  }

  // Vector redaction overlay via pdf-lib drawRectangle
  const doc = await PDFDocument.load(raw, { ignoreEncryption: true });
  const pages = doc.getPages();
  for (const bx of boxes) {
    const page = pages[bx.pageIndex];
    if (!page) continue;
    const { width, height } = page.getSize();
    const rx = bx.xRatio * width;
    const rw = bx.widthRatio * width;
    const rh = bx.heightRatio * height;
    const ry = height - bx.yRatio * height - rh;
    page.drawRectangle({
      x: rx,
      y: ry,
      width: rw,
      height: rh,
      color: rgb(0, 0, 0),
    });
  }

  const outBytes = await doc.save();
  return {
    blob: bytesToBlob(outBytes, 'application/pdf'),
    filename: `${stripExt(file.name)}-redacted.pdf`,
    pageCount: pages.length,
    redactionCount: boxes.length,
    burnedPermanent: false,
    totalBytes: outBytes.byteLength,
  };
}

/* ============================================================================
   9. PDF CROPPER (CROP BOX + MEDIA BOX WITH DRAG FRAME)
   ============================================================================ */
export interface CropFrameRatio {
  xRatio: number; // 0..1 left
  yRatio: number; // 0..1 top
  widthRatio: number; // 0.05..1
  heightRatio: number; // 0.05..1
}

export interface CropPdfProResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  croppedCount: number;
  croppedWidthPt: number;
  croppedHeightPt: number;
  totalBytes: number;
}

export async function cropPdfPagesPro(
  file: File,
  frame: CropFrameRatio,
  scope: 'all' | 'selected',
  selectedZeroBased: Set<number>,
): Promise<CropPdfProResult> {
  const raw = new Uint8Array(await file.arrayBuffer());
  const doc = await PDFDocument.load(raw, { ignoreEncryption: true });
  const pages = doc.getPages();

  let croppedCount = 0;
  let lastW = 0;
  let lastH = 0;

  pages.forEach((page, idx) => {
    if (scope === 'selected' && !selectedZeroBased.has(idx)) return;
    const media = page.getMediaBox();
    const cropX = media.x + frame.xRatio * media.width;
    const cropW = Math.max(24, frame.widthRatio * media.width);
    const cropH = Math.max(24, frame.heightRatio * media.height);
    const cropY = media.y + media.height - frame.yRatio * media.height - cropH;

    page.setCropBox(cropX, cropY, cropW, cropH);
    page.setMediaBox(cropX, cropY, cropW, cropH);
    croppedCount += 1;
    lastW = Math.round(cropW);
    lastH = Math.round(cropH);
  });

  if (croppedCount === 0) {
    throw new Error('Select at least 1 page to crop, or switch scope to All Pages.');
  }

  const outBytes = await doc.save();
  return {
    blob: bytesToBlob(outBytes, 'application/pdf'),
    filename: `${stripExt(file.name)}-cropped.pdf`,
    pageCount: pages.length,
    croppedCount,
    croppedWidthPt: lastW,
    croppedHeightPt: lastH,
    totalBytes: outBytes.byteLength,
  };
}

/* ============================================================================
   10. PDF UNLOCKER (OWNER-LOCKED RESTRICTIONS STRIPPER + PASSWORD DECRYPT)
   ============================================================================ */
export interface OwnerUnlockInspection {
  isEncrypted: boolean;
  canOpenWithoutPassword: boolean;
  pageCount: number;
}

export interface OwnerUnlockPdfResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  totalBytes: number;
  methodSummary: string;
}

export async function inspectOwnerLockPro(file: File): Promise<OwnerUnlockInspection> {
  const raw = new Uint8Array(await file.arrayBuffer());
  let isEncrypted = false;
  let canOpenWithoutPassword = false;
  let pageCount = 0;

  try {
    const doc = await CantooPDFDocument.load(raw, { password: '' });
    isEncrypted = doc.isEncrypted;
    canOpenWithoutPassword = true;
    pageCount = doc.getPageCount();
  } catch {
    isEncrypted = true;
    canOpenWithoutPassword = false;
    try {
      const pdfjs = await getPdfJs();
      const pdf = await pdfjs.getDocument({ data: raw.slice() }).promise;
      canOpenWithoutPassword = true;
      pageCount = pdf.numPages;
      await closePdfJsProxy(pdf);
    } catch {
      canOpenWithoutPassword = false;
    }
  }

  return { isEncrypted, canOpenWithoutPassword, pageCount };
}

export async function unlockOwnerLockedPdfPro(
  file: File,
  password: string,
): Promise<OwnerUnlockPdfResult> {
  const raw = new Uint8Array(await file.arrayBuffer());
  const base = stripExt(file.name);
  const supplied = password;

  // Attempt 1: Lossless owner-restriction strip or password decrypt via @cantoo/pdf-lib
  try {
    const src = await CantooPDFDocument.load(raw, { password: supplied || '' });
    const clean = await CantooPDFDocument.create();
    const copied = await clean.copyPages(src, src.getPageIndices());
    copied.forEach((p) => clean.addPage(p));
    const outBytes = await clean.save();

    return {
      blob: bytesToBlob(outBytes, 'application/pdf'),
      filename: `${base}-unlocked.pdf`,
      pageCount: copied.length,
      totalBytes: outBytes.byteLength,
      methodSummary: supplied
        ? 'Decrypted with password & rebuilt unencrypted PDF cleanly'
        : 'Stripped owner print/copy/edit restrictions losslessly',
    };
  } catch (cantooErr) {
    // Attempt 2: pdfjs-dist decrypt + clean PDF rebuild
    const pdfjs = await getPdfJs();
    try {
      const pdf = await pdfjs.getDocument({ data: raw.slice(), password: supplied || undefined }).promise;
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
            canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Page decode failed'))), 'image/jpeg', 0.93);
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
        methodSummary: 'Unlocked & rebuilt unrestricted PDF pages via PDF.js engine',
      };
    } catch (pdfjsErr: unknown) {
      const errName = (pdfjsErr as { name?: string })?.name || '';
      const msg = (cantooErr instanceof Error ? cantooErr.message : '').toLowerCase();
      if (errName === 'PasswordException' || msg.includes('password') || msg.includes('encrypt')) {
        throw new Error('This PDF requires a valid open or owner password. Enter the password and try again.');
      }
      throw new Error('Unable to unlock this PDF file. Please verify the file is a valid PDF.');
    }
  }
}
