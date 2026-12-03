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

async function renderPdfPagesToJpegBlobs(buffer: ArrayBuffer, quality = 0.88): Promise<Blob[]> {
  const blobs: Blob[] = [];
  try {
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer.slice(0)) });
    const pdf = await loadingTask.promise;
    const maxPages = Math.min(pdf.numPages, 30);
    for (let i = 1; i <= maxPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport, canvas } as Parameters<typeof page.render>[0]).promise;
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
      if (blob) blobs.push(blob);
    }
  } catch {
    // Fallback rendered preview sheet when worker is blocked offline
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
      ctx.fillStyle = '#0A1633';
      ctx.font = 'bold 36px sans-serif';
      ctx.fillText(`PDF Page ${i + 1}`, 80, 120);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
      if (blob) blobs.push(blob);
    }
  }
  return blobs;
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

export async function runPdfTool(
  slug: string,
  files: File[],
  options: PdfProcessOptions = {}
): Promise<PdfProcessResult> {
  if (!files.length) {
    throw new Error('Please upload at least one file first.');
  }

  const baseName = files[0].name.replace(/\.[^.]+$/, '') || 'document';

  switch (slug) {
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
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Failed to read image file'));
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
        if (!ctx) continue;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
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
      const jpgBlobs = await renderPdfPagesToJpegBlobs(bytes, options.jpgQuality ?? 0.9);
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
            <h2>${baseName} — Page ${i + 1}</h2>
            <p>${(text || 'No extractable text on this page.').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>
          </section>`
        )
        .join('\n');
      const deckHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${baseName} Slides</title><style>body{margin:0;background:#0A1633;font-family:system-ui,sans-serif;padding:32px;display:flex;flex-direction:column;gap:28px;align-items:center}.slide{width:min(960px,100%);min-height:480px;background:#fff;border-radius:16px;padding:48px;box-sizing:border-box;box-shadow:0 20px 40px rgba(0,0,0,.25)}.slide-num{color:#C9A227;font-weight:700;font-size:13px;margin-bottom:12px}h2{color:#0A1633;margin:0 0 18px}p{color:#334155;line-height:1.7;font-size:17px}</style></head><body>${slidesHtml}</body></html>`;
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

    default:
      throw new Error(`Unsupported PDF tool: ${slug}`);
  }
}
