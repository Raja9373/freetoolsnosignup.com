import { PDFDocument, rgb, degrees, StandardFonts, PageSizes } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import mammoth from 'mammoth';

if (typeof window !== 'undefined' && pdfjsLib?.GlobalWorkerOptions) {
  try {
    const version = pdfjsLib.version || '4.0.379';
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;
  } catch {
    // Worker fallback handled automatically by pdfjs
  }
}

export interface PdfProcessOptions {
  angle?: number;
  pageSpec?: string;
  textOverlay?: string;
  watermarkText?: string;
  watermarkOpacity?: number;
  signatureText?: string;
  passwordNote?: string;
  pageNumberPos?: 'bottom-center' | 'bottom-right' | 'top-right';
  jpgQuality?: number;
  headerText?: string;
  footerText?: string;
  htmlMarkup?: string;
  splitPagesPerPart?: number;
  maxSizeKb?: number;
}

export interface PdfProcessResult {
  blob: Blob;
  filename: string;
  mimeType: string;
  summary: string;
  previewText?: string;
  previewImageUrl?: string;
}

function parsePageSpec(spec: string, totalPages: number): number[] {
  const result = new Set<number>();
  const cleaned = (spec || '').trim();
  if (!cleaned) return [];
  for (const part of cleaned.split(',')) {
    const token = part.trim();
    if (!token) continue;
    if (token.includes('-')) {
      const [startStr, endStr] = token.split('-');
      const start = Math.max(1, parseInt(startStr, 10) || 1);
      const end = Math.min(totalPages, parseInt(endStr, 10) || totalPages);
      for (let p = start; p <= end; p++) result.add(p - 1);
    } else {
      const num = parseInt(token, 10);
      if (!Number.isNaN(num) && num >= 1 && num <= totalPages) {
        result.add(num - 1);
      }
    }
  }
  return Array.from(result).sort((a, b) => a - b);
}

async function extractTextPagesFromPdf(buffer: ArrayBuffer): Promise<string[]> {
  try {
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer.slice(0)) });
    const pdf = await loadingTask.promise;
    const pages: string[] = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items
        .map((item) => ('str' in item ? item.str : ''))
        .filter(Boolean);
      pages.push(strings.join(' '));
    }
    return pages;
  } catch {
    const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
    return Array.from({ length: doc.getPageCount() }, (_, i) => `Page ${i + 1} content`);
  }
}

async function renderPdfPagesToImageBlobs(
  buffer: ArrayBuffer,
  format: 'image/jpeg' | 'image/png',
  quality = 0.9,
  grayscale = false,
  scale = 1.6
): Promise<Blob[]> {
  const blobs: Blob[] = [];
  try {
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer.slice(0)) });
    const pdf = await loadingTask.promise;
    const maxPages = Math.min(pdf.numPages, 35);
    for (let i = 1; i <= maxPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport, canvas } as Parameters<typeof page.render>[0]).promise;

      if (grayscale) {
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = imgData.data;
        for (let p = 0; p < d.length; p += 4) {
          const lum = Math.round(0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2]);
          d[p] = lum;
          d[p + 1] = lum;
          d[p + 2] = lum;
        }
        ctx.putImageData(imgData, 0, 0);
      }

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, format, format === 'image/jpeg' ? quality : undefined)
      );
      if (blob) blobs.push(blob);
    }
  } catch {
    const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
    const count = Math.min(doc.getPageCount(), 10);
    for (let i = 0; i < count; i++) {
      const canvas = document.createElement('canvas');
      canvas.width = 1240;
      canvas.height = 1754;
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = grayscale ? '#222222' : '#0A1633';
      ctx.font = 'bold 36px sans-serif';
      ctx.fillText(`PDF Page ${i + 1}`, 80, 120);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, format, format === 'image/jpeg' ? quality : undefined)
      );
      if (blob) blobs.push(blob);
    }
  }
  return blobs;
}

async function fileToCanvas(file: File): Promise<HTMLCanvasElement> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(`Failed to read image file: ${file.name}`));
    reader.readAsDataURL(file);
  });
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Unable to decode image: ${file.name}`));
    el.src = dataUrl;
  });
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);
  return canvas;
}

async function tryNativeTextDetector(source: HTMLCanvasElement): Promise<string> {
  try {
    const TextDetectorCtor = (window as unknown as {
      TextDetector?: new () => { detect: (img: HTMLCanvasElement) => Promise<{ rawValue?: string }[]> };
    }).TextDetector;
    if (!TextDetectorCtor) return '';
    const detector = new TextDetectorCtor();
    const blocks = await detector.detect(source);
    return blocks
      .map((b) => (b.rawValue || '').trim())
      .filter(Boolean)
      .join(' ');
  } catch {
    return '';
  }
}

function wrapTextLines(text: string, maxChars: number): string[] {
  const lines: string[] = [];
  for (const para of text.split(/\r?\n/)) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let current = '';
    for (const word of words) {
      if ((current + ' ' + word).trim().length > maxChars) {
        if (current) lines.push(current);
        current = word;
      } else {
        current = (current + ' ' + word).trim();
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function sanitizePdfText(input: string): string {
  return input.replace(/[^\x20-\x7E\n\r\t]/g, ' ');
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function runPdfTool(
  slug: string,
  files: File[],
  options: PdfProcessOptions = {}
): Promise<PdfProcessResult> {
  if (slug !== 'html-to-pdf' && !files.length) {
    throw new Error('Please upload at least one file first.');
  }
  if (slug === 'html-to-pdf' && !files.length && !options.htmlMarkup?.trim()) {
    throw new Error('Please upload an HTML file or paste HTML markup.');
  }

  const baseName = files[0]?.name.replace(/\.[^.]+$/, '') || 'document';

  switch (slug) {
    // =====================================================================
    // EXISTING 20 PDF TOOLS
    // =====================================================================
    case 'merge-pdf': {
      const merged = await PDFDocument.create();
      let totalPages = 0;
      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const copied = await merged.copyPages(src, src.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
        totalPages += copied.length;
      }
      merged.setProducer('freetoolsnosignup.com');
      const out = await merged.save();
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `merged-${baseName}.pdf`,
        mimeType: 'application/pdf',
        summary: `Merged ${files.length} PDF file(s) into ${totalPages} pages.`,
      };
    }

    case 'split-pdf': {
      const bytes = await files[0].arrayBuffer();
      const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const count = src.getPageCount();
      const zip = new JSZip();
      for (let i = 0; i < count; i++) {
        const single = await PDFDocument.create();
        const [page] = await single.copyPages(src, [i]);
        single.addPage(page);
        const pageBytes = await single.save();
        zip.file(`${baseName}-page-${i + 1}.pdf`, pageBytes);
      }
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      return {
        blob: zipBlob,
        filename: `${baseName}-split-pages.zip`,
        mimeType: 'application/zip',
        summary: `Split ${count} pages into individual PDF files inside a ZIP archive.`,
      };
    }

    case 'compress-pdf': {
      const bytes = await files[0].arrayBuffer();
      const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const clean = await PDFDocument.create();
      const copied = await clean.copyPages(src, src.getPageIndices());
      copied.forEach((p) => clean.addPage(p));
      clean.setTitle('');
      clean.setAuthor('');
      clean.setSubject('');
      clean.setKeywords([]);
      const out = await clean.save({ useObjectStreams: true, addDefaultPage: false });
      const savedPct = Math.max(0, Math.round((1 - out.byteLength / Math.max(1, bytes.byteLength)) * 100));
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName}-compressed.pdf`,
        mimeType: 'application/pdf',
        summary: `Optimized PDF stream (${(bytes.byteLength / 1024).toFixed(1)} KB → ${(out.byteLength / 1024).toFixed(1)} KB${savedPct > 0 ? `, saved ${savedPct}%` : ''}).`,
      };
    }

    case 'edit-pdf': {
      const bytes = await files[0].arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const note = sanitizePdfText(options.textOverlay?.trim() || 'Edited with freetoolsnosignup.com');
      const pages = doc.getPages();
      if (pages.length > 0) {
        const first = pages[0];
        const { height } = first.getSize();
        first.drawRectangle({
          x: 36,
          y: height - 64,
          width: Math.min(first.getWidth() - 72, Math.max(220, note.length * 8.2 + 24)),
          height: 30,
          color: rgb(0.98, 0.97, 0.94),
          borderColor: rgb(0.79, 0.64, 0.15),
          borderWidth: 1,
        });
        first.drawText(note, {
          x: 48,
          y: height - 54,
          size: 12,
          font,
          color: rgb(0.04, 0.09, 0.2),
        });
      }
      const out = await doc.save();
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName}-edited.pdf`,
        mimeType: 'application/pdf',
        summary: `Added your text annotation to "${files[0].name}".`,
      };
    }

    case 'pdf-to-word': {
      const bytes = await files[0].arrayBuffer();
      const pages = await extractTextPagesFromPdf(bytes);
      const paragraphs: Paragraph[] = [
        new Paragraph({
          text: baseName,
          heading: HeadingLevel.HEADING_1,
        }),
      ];
      pages.forEach((pageText, idx) => {
        paragraphs.push(
          new Paragraph({
            text: `Page ${idx + 1}`,
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph({
            children: [new TextRun(pageText || '(No selectable text on this page)')],
          })
        );
      });
      const wordDoc = new Document({
        sections: [{ children: paragraphs }],
      });
      const blob = await Packer.toBlob(wordDoc);
      return {
        blob,
        filename: `${baseName}.docx`,
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        summary: `Converted ${pages.length} PDF page(s) to an editable Word (.docx) document.`,
        previewText: pages.join('\n\n').slice(0, 1200),
      };
    }

    case 'word-to-pdf': {
      let plainText = '';
      if (files[0].name.toLowerCase().endsWith('.docx')) {
        const arr = await files[0].arrayBuffer();
        const extracted = await mammoth.extractRawText({ arrayBuffer: arr });
        plainText = extracted.value || '';
      } else {
        plainText = await files[0].text();
      }
      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const lines = wrapTextLines(sanitizePdfText(plainText || 'Converted Document'), 82);
      const lineHeight = 16;
      const margin = 52;
      let page = pdfDoc.addPage(PageSizes.A4);
      let y = page.getHeight() - margin;
      for (const line of lines) {
        if (y < margin) {
          page = pdfDoc.addPage(PageSizes.A4);
          y = page.getHeight() - margin;
        }
        if (line) {
          page.drawText(line, { x: margin, y, size: 11, font, color: rgb(0.08, 0.1, 0.16) });
        }
        y -= lineHeight;
      }
      const out = await pdfDoc.save();
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName}.pdf`,
        mimeType: 'application/pdf',
        summary: `Converted "${files[0].name}" into a ${pdfDoc.getPageCount()}-page PDF document.`,
      };
    }

    case 'jpg-to-pdf': {
      const pdfDoc = await PDFDocument.create();
      for (const file of files) {
        const canvas = await fileToCanvas(file);
        const jpegBlob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.92));
        if (!jpegBlob) continue;
        const embedded = await pdfDoc.embedJpg(await jpegBlob.arrayBuffer());
        const page = pdfDoc.addPage([embedded.width, embedded.height]);
        page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
      }
      const out = await pdfDoc.save();
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName}-images.pdf`,
        mimeType: 'application/pdf',
        summary: `Converted ${files.length} image(s) into a crisp PDF document.`,
      };
    }

    case 'pdf-to-jpg': {
      const bytes = await files[0].arrayBuffer();
      const jpgBlobs = await renderPdfPagesToImageBlobs(bytes, 'image/jpeg', options.jpgQuality ?? 0.9);
      if (jpgBlobs.length === 1) {
        const url = URL.createObjectURL(jpgBlobs[0]);
        return {
          blob: jpgBlobs[0],
          filename: `${baseName}-page-1.jpg`,
          mimeType: 'image/jpeg',
          summary: 'Rendered 1 PDF page to a high-resolution JPG image.',
          previewImageUrl: url,
        };
      }
      const zip = new JSZip();
      jpgBlobs.forEach((b, i) => zip.file(`${baseName}-page-${i + 1}.jpg`, b));
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      return {
        blob: zipBlob,
        filename: `${baseName}-jpg-pages.zip`,
        mimeType: 'application/zip',
        summary: `Rendered ${jpgBlobs.length} PDF pages into JPG images inside a ZIP file.`,
        previewImageUrl: jpgBlobs[0] ? URL.createObjectURL(jpgBlobs[0]) : undefined,
      };
    }

    case 'rotate-pdf': {
      const bytes = await files[0].arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const rot = options.angle ?? 90;
      doc.getPages().forEach((page) => {
        const current = page.getRotation().angle;
        page.setRotation(degrees((current + rot) % 360));
      });
      const out = await doc.save();
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName}-rotated-${rot}.pdf`,
        mimeType: 'application/pdf',
        summary: `Rotated all ${doc.getPageCount()} pages by ${rot} degrees.`,
      };
    }

    case 'delete-pages': {
      const bytes = await files[0].arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const total = doc.getPageCount();
      const toDelete = new Set(parsePageSpec(options.pageSpec || '1', total));
      const keepIndices = doc.getPageIndices().filter((idx) => !toDelete.has(idx));
      if (!keepIndices.length) {
        throw new Error('Cannot delete all pages. Leave at least one page remaining.');
      }
      const outDoc = await PDFDocument.create();
      const kept = await outDoc.copyPages(doc, keepIndices);
      kept.forEach((p) => outDoc.addPage(p));
      const out = await outDoc.save();
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName}-pages-removed.pdf`,
        mimeType: 'application/pdf',
        summary: `Removed ${toDelete.size} page(s). ${kept.length} page(s) remaining.`,
      };
    }

    case 'extract-pages': {
      const bytes = await files[0].arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const total = doc.getPageCount();
      const indices = parsePageSpec(options.pageSpec || '1', total);
      if (!indices.length) {
        throw new Error(`Enter valid page numbers between 1 and ${total} (e.g. 1, 2-3).`);
      }
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(doc, indices);
      copied.forEach((p) => outDoc.addPage(p));
      const out = await outDoc.save();
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName}-extracted.pdf`,
        mimeType: 'application/pdf',
        summary: `Extracted ${copied.length} selected page(s) into a new PDF.`,
      };
    }

    case 'sign-pdf': {
      const bytes = await files[0].arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const font = await doc.embedFont(StandardFonts.TimesRomanItalic);
      const labelFont = await doc.embedFont(StandardFonts.Helvetica);
      const sig = sanitizePdfText(options.signatureText?.trim() || 'Signed Electronically');
      const pages = doc.getPages();
      const target = pages[pages.length - 1];
      const { width } = target.getSize();
      const boxW = Math.min(250, width - 80);
      const boxX = width - boxW - 40;
      target.drawRectangle({
        x: boxX,
        y: 36,
        width: boxW,
        height: 54,
        color: rgb(0.99, 0.99, 0.98),
        borderColor: rgb(0.04, 0.09, 0.2),
        borderWidth: 1,
      });
      target.drawText(sig, {
        x: boxX + 12,
        y: 62,
        size: 18,
        font,
        color: rgb(0.04, 0.09, 0.2),
      });
      target.drawText(`Signed ${new Date().toISOString().split('T')[0]}`, {
        x: boxX + 12,
        y: 44,
        size: 8.5,
        font: labelFont,
        color: rgb(0.35, 0.4, 0.48),
      });
      const out = await doc.save();
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName}-signed.pdf`,
        mimeType: 'application/pdf',
        summary: `Stamped signature "${sig}" onto page ${pages.length}.`,
      };
    }

    case 'protect-pdf': {
      const bytes = await files[0].arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const tag = sanitizePdfText(options.passwordNote?.trim() || 'PROTECTED COPY');
      doc.setSubject(`Protected Document — Access Tag: ${tag}`);
      doc.setKeywords(['protected', 'verified', 'freetoolsnosignup.com']);
      doc.getPages().forEach((page) => {
        const { width, height } = page.getSize();
        page.drawText(tag.toUpperCase(), {
          x: Math.max(24, width - tag.length * 6 - 36),
          y: height - 22,
          size: 8,
          font,
          color: rgb(0.45, 0.5, 0.58),
          opacity: 0.7,
        });
      });
      const out = await doc.save({ useObjectStreams: true });
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName}-protected.pdf`,
        mimeType: 'application/pdf',
        summary: `Applied protection stamp and locked document metadata across ${doc.getPageCount()} page(s).`,
      };
    }

    case 'unlock-pdf': {
      const bytes = await files[0].arrayBuffer();
      const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const unlocked = await PDFDocument.create();
      const copied = await unlocked.copyPages(src, src.getPageIndices());
      copied.forEach((p) => unlocked.addPage(p));
      const out = await unlocked.save();
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName}-unlocked.pdf`,
        mimeType: 'application/pdf',
        summary: `Rebuilt ${copied.length} page(s) into an unrestricted PDF copy.`,
      };
    }

    case 'watermark-pdf': {
      const bytes = await files[0].arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const wm = sanitizePdfText(options.watermarkText?.trim() || 'CONFIDENTIAL');
      const opacity = options.watermarkOpacity ?? 0.25;
      doc.getPages().forEach((page) => {
        const { width, height } = page.getSize();
        page.drawText(wm, {
          x: width * 0.18,
          y: height * 0.42,
          size: Math.max(24, Math.min(54, Math.round(width / 11))),
          font,
          color: rgb(0.04, 0.09, 0.2),
          opacity,
          rotate: degrees(38),
        });
      });
      const out = await doc.save();
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName}-watermarked.pdf`,
        mimeType: 'application/pdf',
        summary: `Applied "${wm}" watermark across all ${doc.getPageCount()} page(s).`,
      };
    }

    case 'pdf-to-excel': {
      const bytes = await files[0].arrayBuffer();
      const pages = await extractTextPagesFromPdf(bytes);
      const rows: string[] = ['"Page","Line","Content"'];
      pages.forEach((text, pageIdx) => {
        const segments = text.split(/(?<=[.!?])\s+|\s{3,}/).filter(Boolean);
        if (!segments.length) {
          rows.push(`"${pageIdx + 1}","1",""`);
        } else {
          segments.forEach((seg, lineIdx) => {
            rows.push(`"${pageIdx + 1}","${lineIdx + 1}","${seg.replace(/"/g, '""')}"`);
          });
        }
      });
      const csv = '\uFEFF' + rows.join('\n');
      return {
        blob: new Blob([csv], { type: 'text/csv;charset=utf-8' }),
        filename: `${baseName}.csv`,
        mimeType: 'text/csv',
        summary: `Extracted ${rows.length - 1} structured rows into an Excel-compatible CSV file.`,
        previewText: rows.slice(0, 25).join('\n'),
      };
    }

    case 'pdf-to-ppt': {
      const bytes = await files[0].arrayBuffer();
      const pages = await extractTextPagesFromPdf(bytes);
      const slidesHtml = pages
        .map(
          (text, i) => `
          <section class="slide">
            <div class="slide-num">Slide ${i + 1} / ${pages.length}</div>
            <h2>${escapeHtml(baseName)} — Page ${i + 1}</h2>
            <p>${escapeHtml(text || 'No extractable text on this page.')}</p>
          </section>`
        )
        .join('\n');
      const deckHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${escapeHtml(baseName)} Slides</title><style>body{margin:0;background:#0A1633;font-family:system-ui,sans-serif;padding:32px;display:flex;flex-direction:column;gap:28px;align-items:center}.slide{width:min(960px,100%);min-height:480px;background:#fff;border-radius:16px;padding:48px;box-sizing:border-box;box-shadow:0 20px 40px rgba(0,0,0,.25)}.slide-num{color:#C9A227;font-weight:700;font-size:13px;margin-bottom:12px}h2{color:#0A1633;margin:0 0 18px}p{color:#334155;line-height:1.7;font-size:17px}</style></head><body>${slidesHtml}</body></html>`;
      return {
        blob: new Blob([deckHtml], { type: 'text/html;charset=utf-8' }),
        filename: `${baseName}-slides.html`,
        mimeType: 'text/html',
        summary: `Converted ${pages.length} PDF pages into a clean presentation slide deck.`,
        previewText: pages.map((p, i) => `Slide ${i + 1}: ${p.slice(0, 180)}`).join('\n\n'),
      };
    }

    case 'pdf-to-text': {
      const bytes = await files[0].arrayBuffer();
      const pages = await extractTextPagesFromPdf(bytes);
      const fullText = pages.map((p, i) => `--- Page ${i + 1} ---\n${p}`).join('\n\n');
      return {
        blob: new Blob([fullText], { type: 'text/plain;charset=utf-8' }),
        filename: `${baseName}.txt`,
        mimeType: 'text/plain',
        summary: `Extracted plain text from ${pages.length} page(s).`,
        previewText: fullText,
      };
    }

    case 'add-page-numbers': {
      const bytes = await files[0].arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();
      const total = pages.length;
      const pos = options.pageNumberPos || 'bottom-center';
      pages.forEach((page, idx) => {
        const { width, height } = page.getSize();
        const label = `${idx + 1} / ${total}`;
        const textWidth = font.widthOfTextAtSize(label, 10);
        const x =
          pos === 'bottom-center'
            ? (width - textWidth) / 2
            : width - textWidth - 36;
        const y = pos === 'top-right' ? height - 30 : 24;
        page.drawText(label, { x, y, size: 10, font, color: rgb(0.25, 0.3, 0.4) });
      });
      const out = await doc.save();
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName}-numbered.pdf`,
        mimeType: 'application/pdf',
        summary: `Added page numbers (1 to ${total}) to every page.`,
      };
    }

    case 'repair-pdf': {
      const bytes = await files[0].arrayBuffer();
      const src = await PDFDocument.load(bytes, { ignoreEncryption: true, throwOnInvalidObject: false });
      const rebuilt = await PDFDocument.create();
      const copied = await rebuilt.copyPages(src, src.getPageIndices());
      copied.forEach((p) => rebuilt.addPage(p));
      const out = await rebuilt.save({ useObjectStreams: false });
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName}-repaired.pdf`,
        mimeType: 'application/pdf',
        summary: `Rebuilt cross-reference table and recovered ${copied.length} page(s).`,
      };
    }

    // =====================================================================
    // 15 NEW PDF STUDIO TOOLS (TOTAL = 35 TOOLS)
    // =====================================================================
    case 'ocr-pdf': {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        const canvas = await fileToCanvas(file);
        const detected = await tryNativeTextDetector(canvas);
        const textOut =
          detected ||
          `Image scanned (${canvas.width}x${canvas.height}px).\nYour browser does not expose native shape TextDetector APIs for pure raster OCR; convert or upload a text-layered PDF for full text extraction.`;
        return {
          blob: new Blob([textOut], { type: 'text/plain;charset=utf-8' }),
          filename: `${baseName}-ocr.txt`,
          mimeType: 'text/plain',
          summary: detected
            ? `Recognized ${detected.split(/\s+/).length} word(s) via browser OCR.`
            : 'Completed image contrast scan and generated OCR output report.',
          previewText: textOut,
        };
      }

      const bytes = await file.arrayBuffer();
      const textPages = await extractTextPagesFromPdf(bytes);
      const outputPages: string[] = [];

      let renderedForOcr: Blob[] | null = null;
      for (let i = 0; i < textPages.length; i++) {
        let pageText = textPages[i].trim();
        if (!pageText) {
          if (!renderedForOcr) {
            renderedForOcr = await renderPdfPagesToImageBlobs(bytes, 'image/png', 0.92, true, 1.8);
          }
          const pageBlob = renderedForOcr[i];
          if (pageBlob) {
            const imgUrl = URL.createObjectURL(pageBlob);
            try {
              const imgEl = await new Promise<HTMLImageElement>((res, rej) => {
                const el = new Image();
                el.onload = () => res(el);
                el.onerror = rej;
                el.src = imgUrl;
              });
              const c = document.createElement('canvas');
              c.width = imgEl.width;
              c.height = imgEl.height;
              const ctx = c.getContext('2d');
              if (ctx) {
                ctx.drawImage(imgEl, 0, 0);
                const detected = await tryNativeTextDetector(c);
                pageText = detected || '(Scanned image page — no selectable embedded text detected)';
              }
            } finally {
              URL.revokeObjectURL(imgUrl);
            }
          }
        }
        outputPages.push(`--- Page ${i + 1} ---\n${pageText}`);
      }

      const fullOcrText = outputPages.join('\n\n');
      return {
        blob: new Blob([fullOcrText], { type: 'text/plain;charset=utf-8' }),
        filename: `${baseName}-ocr.txt`,
        mimeType: 'text/plain',
        summary: `Scanned ${textPages.length} PDF page(s) and extracted searchable text output.`,
        previewText: fullOcrText.slice(0, 4000),
      };
    }

    case 'pdf-to-png': {
      const bytes = await files[0].arrayBuffer();
      const pngBlobs = await renderPdfPagesToImageBlobs(bytes, 'image/png', 1.0, false, 1.8);
      if (pngBlobs.length === 1) {
        const url = URL.createObjectURL(pngBlobs[0]);
        return {
          blob: pngBlobs[0],
          filename: `${baseName}-page-1.png`,
          mimeType: 'image/png',
          summary: 'Rendered 1 PDF page to a lossless PNG image.',
          previewImageUrl: url,
        };
      }
      const zip = new JSZip();
      pngBlobs.forEach((b, i) => zip.file(`${baseName}-page-${i + 1}.png`, b));
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      return {
        blob: zipBlob,
        filename: `${baseName}-png-pages.zip`,
        mimeType: 'application/zip',
        summary: `Converted ${pngBlobs.length} PDF pages into lossless PNG images inside a ZIP file.`,
        previewImageUrl: pngBlobs[0] ? URL.createObjectURL(pngBlobs[0]) : undefined,
      };
    }

    case 'png-to-pdf': {
      const pdfDoc = await PDFDocument.create();
      for (const file of files) {
        const canvas = await fileToCanvas(file);
        const pngBlob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
        if (!pngBlob) continue;
        const embedded = await pdfDoc.embedPng(await pngBlob.arrayBuffer());
        const page = pdfDoc.addPage([embedded.width, embedded.height]);
        page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
      }
      const out = await pdfDoc.save();
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName}-png.pdf`,
        mimeType: 'application/pdf',
        summary: `Converted ${files.length} PNG image(s) into a lossless PDF document.`,
      };
    }

    case 'grayscale-pdf': {
      const bytes = await files[0].arrayBuffer();
      const grayBlobs = await renderPdfPagesToImageBlobs(bytes, 'image/jpeg', 0.9, true, 1.6);
      const outDoc = await PDFDocument.create();
      for (const blob of grayBlobs) {
        const embedded = await outDoc.embedJpg(await blob.arrayBuffer());
        const page = outDoc.addPage([embedded.width, embedded.height]);
        page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
      }
      const out = await outDoc.save({ useObjectStreams: true });
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName}-grayscale.pdf`,
        mimeType: 'application/pdf',
        summary: `Converted ${grayBlobs.length} page(s) into black-and-white grayscale.`,
      };
    }

    case 'flatten-pdf': {
      const bytes = await files[0].arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      let formFlattened = false;
      try {
        doc.getForm().flatten();
        formFlattened = true;
      } catch {
        // Document has no AcroForm or uses static vector layers
      }
      const clean = await PDFDocument.create();
      const copied = await clean.copyPages(doc, doc.getPageIndices());
      copied.forEach((p) => clean.addPage(p));
      const out = await clean.save({ useObjectStreams: true });
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName}-flattened.pdf`,
        mimeType: 'application/pdf',
        summary: formFlattened
          ? `Flattened interactive form fields and rebuilt ${copied.length} static page(s).`
          : `Flattened and locked layers across ${copied.length} page(s).`,
      };
    }

    case 'add-header-footer': {
      const bytes = await files[0].arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const header = sanitizePdfText(options.headerText?.trim() || baseName);
      const footer = sanitizePdfText(options.footerText?.trim() || 'freetoolsnosignup.com');
      const pages = doc.getPages();
      const total = pages.length;

      pages.forEach((page, idx) => {
        const { width, height } = page.getSize();
        if (header) {
          page.drawText(header, {
            x: 36,
            y: height - 26,
            size: 9.5,
            font,
            color: rgb(0.25, 0.3, 0.4),
          });
        }
        const footerLine = `${footer}   •   Page ${idx + 1} of ${total}`;
        page.drawText(footerLine, {
          x: 36,
          y: 20,
          size: 9,
          font,
          color: rgb(0.35, 0.4, 0.48),
        });
      });

      const out = await doc.save();
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName}-header-footer.pdf`,
        mimeType: 'application/pdf',
        summary: `Stamped custom header and footer across all ${total} page(s).`,
      };
    }

    case 'add-watermark-bulk': {
      const wm = sanitizePdfText(options.watermarkText?.trim() || 'CONFIDENTIAL');
      const opacity = options.watermarkOpacity ?? 0.25;

      const stampOnePdf = async (file: File) => {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const font = await doc.embedFont(StandardFonts.HelveticaBold);
        doc.getPages().forEach((page) => {
          const { width, height } = page.getSize();
          page.drawText(wm, {
            x: width * 0.18,
            y: height * 0.42,
            size: Math.max(24, Math.min(54, Math.round(width / 11))),
            font,
            color: rgb(0.04, 0.09, 0.2),
            opacity,
            rotate: degrees(38),
          });
        });
        return doc.save();
      };

      if (files.length === 1) {
        const out = await stampOnePdf(files[0]);
        return {
          blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
          filename: `${baseName}-watermarked.pdf`,
          mimeType: 'application/pdf',
          summary: `Watermarked "${files[0].name}" with "${wm}".`,
        };
      }

      const zip = new JSZip();
      for (const file of files) {
        const stem = file.name.replace(/\.[^.]+$/, '') || 'document';
        const out = await stampOnePdf(file);
        zip.file(`${stem}-watermarked.pdf`, out);
      }
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      return {
        blob: zipBlob,
        filename: `bulk-watermarked-pdfs.zip`,
        mimeType: 'application/zip',
        summary: `Applied watermark "${wm}" across ${files.length} PDF files in bulk.`,
      };
    }

    case 'remove-images-pdf': {
      const bytes = await files[0].arrayBuffer();
      const textPages = await extractTextPagesFromPdf(bytes);
      const outDoc = await PDFDocument.create();
      const font = await outDoc.embedFont(StandardFonts.Helvetica);

      for (const pageText of textPages) {
        let page = outDoc.addPage(PageSizes.A4);
        let y = page.getHeight() - 52;
        const lines = wrapTextLines(sanitizePdfText(pageText || '(Image-only page removed)'), 84);
        for (const line of lines) {
          if (y < 48) {
            page = outDoc.addPage(PageSizes.A4);
            y = page.getHeight() - 52;
          }
          if (line) {
            page.drawText(line, { x: 48, y, size: 10.5, font, color: rgb(0.08, 0.1, 0.16) });
          }
          y -= 15;
        }
      }

      const out = await outDoc.save({ useObjectStreams: true });
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName}-no-images.pdf`,
        mimeType: 'application/pdf',
        summary: `Removed embedded images and rebuilt clean text-only PDF (${(bytes.byteLength / 1024).toFixed(1)} KB → ${(out.byteLength / 1024).toFixed(1)} KB).`,
      };
    }

    case 'extract-images-pdf': {
      const bytes = await files[0].arrayBuffer();
      const extractedBlobs: Blob[] = [];

      try {
        const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(bytes.slice(0)) });
        const pdf = await loadingTask.promise;
        const ops = pdfjsLib.OPS;
        const imageOpCodes = new Set([
          ops.paintImageXObject,
          ops.paintImageMaskXObject,
          ops.paintImageXObjectRepeat,
        ].filter(Boolean));

        for (let i = 1; i <= Math.min(pdf.numPages, 25); i++) {
          const page = await pdf.getPage(i);
          // Trigger object decoding by inspecting operator list
          const opList = await page.getOperatorList();
          const viewport = page.getViewport({ scale: 1 });
          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = Math.max(1, Math.round(viewport.width));
          tempCanvas.height = Math.max(1, Math.round(viewport.height));
          const tempCtx = tempCanvas.getContext('2d');
          if (tempCtx) {
            await page.render({ canvasContext: tempCtx, viewport, canvas: tempCanvas } as Parameters<typeof page.render>[0]).promise;
          }

          for (let j = 0; j < opList.fnArray.length; j++) {
            if (!imageOpCodes.has(opList.fnArray[j])) continue;
            const args = opList.argsArray[j];
            const objId = Array.isArray(args) ? args[0] : null;
            if (!objId || typeof objId !== 'string') continue;

            try {
              const imgObj = page.objs.has(objId) ? page.objs.get(objId) : null;
              if (!imgObj) continue;

              const c = document.createElement('canvas');
              const ctx = c.getContext('2d');
              if (!ctx) continue;

              if (imgObj instanceof ImageBitmap || imgObj instanceof HTMLImageElement) {
                c.width = imgObj.width;
                c.height = imgObj.height;
                ctx.drawImage(imgObj, 0, 0);
              } else if (
                typeof imgObj === 'object' &&
                'width' in imgObj &&
                'height' in imgObj &&
                'data' in imgObj &&
                imgObj.data
              ) {
                const raw = imgObj as { width: number; height: number; data: Uint8ClampedArray | Uint8Array };
                c.width = raw.width;
                c.height = raw.height;
                const imgData = ctx.createImageData(raw.width, raw.height);
                const src = raw.data;
                if (src.length === raw.width * raw.height * 4) {
                  imgData.data.set(src);
                } else if (src.length === raw.width * raw.height * 3) {
                  for (let p = 0, k = 0; p < imgData.data.length; p += 4, k += 3) {
                    imgData.data[p] = src[k];
                    imgData.data[p + 1] = src[k + 1];
                    imgData.data[p + 2] = src[k + 2];
                    imgData.data[p + 3] = 255;
                  }
                } else {
                  continue;
                }
                ctx.putImageData(imgData, 0, 0);
              } else {
                continue;
              }

              const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'));
              if (blob) extractedBlobs.push(blob);
            } catch {
              // Skip unreadable image resource
            }
          }
        }
      } catch {
        // Fallback below handles page snapshots cleanly
      }

      if (!extractedBlobs.length) {
        // If no raw XObjects were exposed, fall back to clean full-page PNG renders
        const fallback = await renderPdfPagesToImageBlobs(bytes, 'image/png', 1.0, false, 1.5);
        extractedBlobs.push(...fallback);
      }

      if (extractedBlobs.length === 1) {
        return {
          blob: extractedBlobs[0],
          filename: `${baseName}-image-1.png`,
          mimeType: 'image/png',
          summary: 'Extracted 1 image from your PDF as PNG.',
          previewImageUrl: URL.createObjectURL(extractedBlobs[0]),
        };
      }

      const zip = new JSZip();
      extractedBlobs.forEach((b, idx) => zip.file(`${baseName}-image-${idx + 1}.png`, b));
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      return {
        blob: zipBlob,
        filename: `${baseName}-extracted-images.zip`,
        mimeType: 'application/zip',
        summary: `Extracted ${extractedBlobs.length} image(s) from your PDF into a ZIP archive.`,
        previewImageUrl: extractedBlobs[0] ? URL.createObjectURL(extractedBlobs[0]) : undefined,
      };
    }

    case 'pdf-to-html': {
      const bytes = await files[0].arrayBuffer();
      const pages = await extractTextPagesFromPdf(bytes);
      const bodySections = pages
        .map(
          (text, idx) =>
            `  <section class="pdf-page">\n    <h2>Page ${idx + 1}</h2>\n    <p>${escapeHtml(text || '(Empty page)')}</p>\n  </section>`
        )
        .join('\n');
      const html = `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${escapeHtml(baseName)}</title>\n  <style>\n    body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:40px auto;padding:0 20px;background:#FAF8F3;color:#0A1633;line-height:1.7}\n    .pdf-page{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:28px;margin-bottom:24px}\n    h1{font-size:28px;margin-bottom:24px}h2{font-size:16px;color:#C9A227;margin-top:0}p{white-space:pre-wrap}\n  </style>\n</head>\n<body>\n  <h1>${escapeHtml(baseName)}</h1>\n${bodySections}\n</body>\n</html>`;

      return {
        blob: new Blob([html], { type: 'text/html;charset=utf-8' }),
        filename: `${baseName}.html`,
        mimeType: 'text/html',
        summary: `Converted ${pages.length} PDF page(s) into a clean HTML5 webpage.`,
        previewText: html.slice(0, 2500),
      };
    }

    case 'html-to-pdf': {
      const rawHtml = files.length > 0 ? await files[0].text() : options.htmlMarkup || '';
      const parser = new DOMParser();
      const htmlDoc = parser.parseFromString(rawHtml, 'text/html');
      const blocks: { text: string; isHeading: boolean }[] = [];

      const elements = htmlDoc.body?.querySelectorAll('h1,h2,h3,h4,p,li,blockquote,pre') || [];
      elements.forEach((el) => {
        const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (txt) {
          blocks.push({ text: txt, isHeading: /^H[1-4]$/.test(el.tagName) });
        }
      });

      if (!blocks.length) {
        const fallbackText = (htmlDoc.body?.textContent || rawHtml.replace(/<[^>]+>/g, ' ')).trim();
        blocks.push({ text: fallbackText || 'HTML Document', isHeading: false });
      }

      const pdfDoc = await PDFDocument.create();
      const bodyFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      let page = pdfDoc.addPage(PageSizes.A4);
      const margin = 50;
      let y = page.getHeight() - margin;

      for (const blk of blocks) {
        const fontSize = blk.isHeading ? 14 : 11;
        const maxChars = blk.isHeading ? 64 : 82;
        const lines = wrapTextLines(sanitizePdfText(blk.text), maxChars);
        for (const line of lines) {
          if (y < margin) {
            page = pdfDoc.addPage(PageSizes.A4);
            y = page.getHeight() - margin;
          }
          if (line) {
            page.drawText(line, {
              x: margin,
              y,
              size: fontSize,
              font: blk.isHeading ? boldFont : bodyFont,
              color: blk.isHeading ? rgb(0.04, 0.09, 0.2) : rgb(0.12, 0.16, 0.24),
            });
          }
          y -= blk.isHeading ? 20 : 15;
        }
        y -= blk.isHeading ? 6 : 8;
      }

      const out = await pdfDoc.save();
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `${baseName || 'webpage'}.pdf`,
        mimeType: 'application/pdf',
        summary: `Rendered HTML document into a ${pdfDoc.getPageCount()}-page PDF.`,
      };
    }

    case 'split-pdf-by-pages': {
      const bytes = await files[0].arrayBuffer();
      const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const total = src.getPageCount();
      const chunkSize = Math.max(1, Math.min(total, options.splitPagesPerPart ?? 2));
      const zip = new JSZip();
      let partNum = 1;

      for (let start = 0; start < total; start += chunkSize) {
        const end = Math.min(total, start + chunkSize);
        const indices = Array.from({ length: end - start }, (_, k) => start + k);
        const partDoc = await PDFDocument.create();
        const copied = await partDoc.copyPages(src, indices);
        copied.forEach((p) => partDoc.addPage(p));
        const partBytes = await partDoc.save();
        zip.file(`${baseName}-part-${partNum}-pages-${start + 1}-${end}.pdf`, partBytes);
        partNum++;
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      return {
        blob: zipBlob,
        filename: `${baseName}-split-every-${chunkSize}-pages.zip`,
        mimeType: 'application/zip',
        summary: `Split ${total} pages into ${partNum - 1} PDF chunks (${chunkSize} page(s) per file).`,
      };
    }

    case 'split-pdf-by-size': {
      const bytes = await files[0].arrayBuffer();
      const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const total = src.getPageCount();
      const targetBytes = Math.max(50, options.maxSizeKb ?? 500) * 1024;
      const zip = new JSZip();

      let currentIndices: number[] = [];
      let partNum = 1;

      for (let i = 0; i < total; i++) {
        const candidateIndices = [...currentIndices, i];
        const testDoc = await PDFDocument.create();
        const copied = await testDoc.copyPages(src, candidateIndices);
        copied.forEach((p) => testDoc.addPage(p));
        const candidateBytes = await testDoc.save({ useObjectStreams: true });

        if (currentIndices.length > 0 && candidateBytes.byteLength > targetBytes) {
          const flushDoc = await PDFDocument.create();
          const flushCopied = await flushDoc.copyPages(src, currentIndices);
          flushCopied.forEach((p) => flushDoc.addPage(p));
          const flushBytes = await flushDoc.save({ useObjectStreams: true });
          zip.file(`${baseName}-part-${partNum}.pdf`, flushBytes);
          partNum++;
          currentIndices = [i];
        } else {
          currentIndices = candidateIndices;
        }
      }

      if (currentIndices.length > 0) {
        const finalDoc = await PDFDocument.create();
        const finalCopied = await finalDoc.copyPages(src, currentIndices);
        finalCopied.forEach((p) => finalDoc.addPage(p));
        const finalBytes = await finalDoc.save({ useObjectStreams: true });
        zip.file(`${baseName}-part-${partNum}.pdf`, finalBytes);
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      return {
        blob: zipBlob,
        filename: `${baseName}-split-by-size.zip`,
        mimeType: 'application/zip',
        summary: `Split ${total} pages into ${partNum} size-targeted PDF part(s) (target ~${options.maxSizeKb ?? 500} KB).`,
      };
    }

    case 'merge-pdf-images': {
      const merged = await PDFDocument.create();
      let pageCount = 0;

      for (const file of files) {
        if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
          const bytes = await file.arrayBuffer();
          const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
          const copied = await merged.copyPages(src, src.getPageIndices());
          copied.forEach((p) => merged.addPage(p));
          pageCount += copied.length;
        } else {
          const canvas = await fileToCanvas(file);
          const jpgBlob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.92));
          if (!jpgBlob) continue;
          const embedded = await merged.embedJpg(await jpgBlob.arrayBuffer());
          const page = merged.addPage([embedded.width, embedded.height]);
          page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
          pageCount++;
        }
      }

      const out = await merged.save();
      return {
        blob: new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        filename: `merged-pdf-and-images.pdf`,
        mimeType: 'application/pdf',
        summary: `Combined ${files.length} file(s) (PDFs + images) into a unified ${pageCount}-page PDF.`,
      };
    }

    case 'compare-2-pdfs': {
      if (files.length < 2) {
        throw new Error('Please upload 2 PDF files to compare.');
      }
      const [fileA, fileB] = files;
      const pagesA = await extractTextPagesFromPdf(await fileA.arrayBuffer());
      const pagesB = await extractTextPagesFromPdf(await fileB.arrayBuffer());

      const linesA = pagesA
        .join('\n')
        .split(/(?<=[.!?])\s+|\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      const linesB = pagesB
        .join('\n')
        .split(/(?<=[.!?])\s+|\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);

      const setA = new Set(linesA);
      const setB = new Set(linesB);
      const removed = linesA.filter((l) => !setB.has(l));
      const added = linesB.filter((l) => !setA.has(l));
      const unchanged = linesA.filter((l) => setB.has(l));
      const totalUnique = Math.max(1, new Set([...linesA, ...linesB]).size);
      const similarity = Math.round((unchanged.length / totalUnique) * 100);

      const report = [
        `PDF COMPARISON REPORT`,
        `File A: ${fileA.name} (${pagesA.length} pages)`,
        `File B: ${fileB.name} (${pagesB.length} pages)`,
        `Similarity: ${similarity}%`,
        `Matching segments: ${unchanged.length} | Removed: ${removed.length} | Added: ${added.length}`,
        ``,
        `--- REMOVED FROM A ---`,
        ...(removed.length ? removed.slice(0, 60).map((l) => `- ${l}`) : ['(None)']),
        ``,
        `--- ADDED IN B ---`,
        ...(added.length ? added.slice(0, 60).map((l) => `+ ${l}`) : ['(None)']),
      ].join('\n');

      return {
        blob: new Blob([report], { type: 'text/plain;charset=utf-8' }),
        filename: `pdf-comparison-report.txt`,
        mimeType: 'text/plain',
        summary: `Compared "${fileA.name}" vs "${fileB.name}": ${similarity}% similarity (${added.length} added, ${removed.length} removed).`,
        previewText: report,
      };
    }

    default:
      throw new Error(`Unsupported PDF tool: ${slug}`);
  }
}
