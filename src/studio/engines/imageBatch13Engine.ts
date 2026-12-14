// Batch 13 — Real HTML5 Canvas Pixel Processing + Binary EXIF & DPI Engine
// Pure client-side processing: EXIF binary parser, JPEG APP0 / PNG pHYs DPI injector,
// zoom loupe pixel sampler, flood-fill background color replacer, and edge-preserving bilateral denoiser.

import { getScaledDims } from './imageBatch11Engine';

// ─── Shared Color Math ────────────────────────────────────────────────────────
export interface SampledColor {
  x: number;
  y: number;
  r: number;
  g: number;
  b: number;
  a: number;
  hex: string;
  rgbText: string;
  hslText: string;
  h: number;
  s: number;
  l: number;
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0').toUpperCase())
      .join('')
  );
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function buildSampledColor(x: number, y: number, r: number, g: number, b: number, a = 255): SampledColor {
  const { h, s, l } = rgbToHsl(r, g, b);
  const hex = rgbToHex(r, g, b);
  return {
    x,
    y,
    r,
    g,
    b,
    a,
    hex,
    rgbText: `rgb(${r}, ${g}, ${b})`,
    hslText: `hsl(${h}°, ${s}%, ${l}%)`,
    h,
    s,
    l,
  };
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16) || 0,
      parseInt(clean[1] + clean[1], 16) || 0,
      parseInt(clean[2] + clean[2], 16) || 0,
    ];
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [Number.isFinite(r) ? r : 0, Number.isFinite(g) ? g : 0, Number.isFinite(b) ? b : 0];
}

// ─── 1. Color Picker Swatch Sheet Export ──────────────────────────────────────
export function renderColorPickerCardToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  swatches: SampledColor[],
): void {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const targetW = Math.max(680, Math.min(1400, nw));
  const imgH = Math.round((nh / Math.max(1, nw)) * targetW);
  const barH = swatches.length > 0 ? 136 : 0;

  canvas.width = targetW;
  canvas.height = imgH + barH;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, targetW, imgH);

  if (swatches.length > 0) {
    ctx.fillStyle = '#0A1633';
    ctx.fillRect(0, imgH, targetW, barH);
    const pad = 20;
    const cols = Math.min(6, swatches.length);
    const cardW = (targetW - pad * (cols + 1)) / cols;
    swatches.slice(0, cols).forEach((sw, idx) => {
      const cx = pad + idx * (cardW + pad);
      const cy = imgH + 18;
      ctx.fillStyle = sw.hex;
      ctx.fillRect(cx, cy, cardW, 56);
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx, cy, cardW, 56);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 16px monospace';
      ctx.fillText(sw.hex, cx, cy + 78);
      ctx.fillStyle = '#E5C158';
      ctx.font = '500 12px monospace';
      ctx.fillText(sw.rgbText, cx, cy + 98);
    });
  }
}

// ─── 2. Real Binary EXIF / Container Metadata Parser ──────────────────────────
export interface ExifEntry {
  tag: string;
  value: string;
  group: 'Camera' | 'Capture' | 'Image' | 'File';
}

export interface ParsedExifResult {
  hasExifSegment: boolean;
  containerType: string;
  detectedDpi: number | null;
  entries: ExifEntry[];
}

const TIFF_TAGS: Record<number, { label: string; group: ExifEntry['group'] }> = {
  0x010e: { label: 'Image Description', group: 'Image' },
  0x010f: { label: 'Camera Make', group: 'Camera' },
  0x0110: { label: 'Camera Model', group: 'Camera' },
  0x0112: { label: 'Orientation', group: 'Image' },
  0x011a: { label: 'X Resolution (DPI)', group: 'Image' },
  0x011b: { label: 'Y Resolution (DPI)', group: 'Image' },
  0x0128: { label: 'Resolution Unit', group: 'Image' },
  0x0131: { label: 'Software', group: 'Camera' },
  0x0132: { label: 'Date / Time Modified', group: 'Capture' },
  0x013b: { label: 'Artist / Author', group: 'Camera' },
  0x8298: { label: 'Copyright', group: 'Camera' },
  0x829a: { label: 'Exposure Time', group: 'Capture' },
  0x829d: { label: 'Aperture (F-Number)', group: 'Capture' },
  0x8827: { label: 'ISO Speed', group: 'Capture' },
  0x9003: { label: 'Date Taken (Original)', group: 'Capture' },
  0x9004: { label: 'Date Digitized', group: 'Capture' },
  0x9201: { label: 'Shutter Speed', group: 'Capture' },
  0x920a: { label: 'Focal Length', group: 'Capture' },
  0xa001: { label: 'Color Space', group: 'Image' },
  0xa002: { label: 'EXIF Width (px)', group: 'Image' },
  0xa003: { label: 'EXIF Height (px)', group: 'Image' },
  0xa434: { label: 'Lens Model', group: 'Camera' },
};

const ORIENTATION_LABELS: Record<number, string> = {
  1: '1 (Normal / 0°)',
  2: '2 (Mirrored Horizontal)',
  3: '3 (Rotated 180°)',
  4: '4 (Mirrored Vertical)',
  5: '5 (Mirrored + 270° CW)',
  6: '6 (Rotated 90° CW)',
  7: '7 (Mirrored + 90° CW)',
  8: '8 (Rotated 270° CW)',
};

function readAscii(view: DataView, offset: number, length: number): string {
  let out = '';
  const end = Math.min(view.byteLength, offset + length);
  for (let i = offset; i < end; i++) {
    const ch = view.getUint8(i);
    if (ch === 0) break;
    if (ch >= 32 && ch <= 126) out += String.fromCharCode(ch);
  }
  return out.trim();
}

function readTagValue(
  view: DataView,
  tiffStart: number,
  entryOffset: number,
  littleEndian: boolean,
): { num: number | null; text: string } {
  const type = view.getUint16(entryOffset + 2, littleEndian);
  const count = view.getUint32(entryOffset + 4, littleEndian);
  const typeSizes: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
  const totalBytes = (typeSizes[type] || 1) * count;
  const valOffset = totalBytes <= 4 ? entryOffset + 8 : tiffStart + view.getUint32(entryOffset + 8, littleEndian);

  if (valOffset < 0 || valOffset >= view.byteLength) return { num: null, text: '' };

  if (type === 2) {
    return { num: null, text: readAscii(view, valOffset, count) };
  }
  if (type === 3 && valOffset + 2 <= view.byteLength) {
    const v = view.getUint16(valOffset, littleEndian);
    return { num: v, text: String(v) };
  }
  if (type === 4 && valOffset + 4 <= view.byteLength) {
    const v = view.getUint32(valOffset, littleEndian);
    return { num: v, text: String(v) };
  }
  if ((type === 5 || type === 10) && valOffset + 8 <= view.byteLength) {
    const n = type === 10 ? view.getInt32(valOffset, littleEndian) : view.getUint32(valOffset, littleEndian);
    const d = type === 10 ? view.getInt32(valOffset + 4, littleEndian) : view.getUint32(valOffset + 4, littleEndian);
    if (d === 0) return { num: 0, text: '0' };
    const ratio = n / d;
    return { num: ratio, text: d === 1 ? String(n) : `${n}/${d} (${Number(ratio.toFixed(4))})` };
  }
  return { num: null, text: '' };
}

function readGpsCoord(view: DataView, tiffStart: number, entryOffset: number, littleEndian: boolean): number | null {
  const valOffset = tiffStart + view.getUint32(entryOffset + 8, littleEndian);
  if (valOffset + 24 > view.byteLength) return null;
  const deg = view.getUint32(valOffset, littleEndian) / Math.max(1, view.getUint32(valOffset + 4, littleEndian));
  const min = view.getUint32(valOffset + 8, littleEndian) / Math.max(1, view.getUint32(valOffset + 12, littleEndian));
  const sec = view.getUint32(valOffset + 16, littleEndian) / Math.max(1, view.getUint32(valOffset + 20, littleEndian));
  return deg + min / 60 + sec / 3600;
}

export function parseBinaryImageMetadata(
  buffer: ArrayBuffer,
  fileMeta: { name: string; type: string; size: number; width: number; height: number },
): ParsedExifResult {
  const view = new DataView(buffer);
  const entries: ExifEntry[] = [
    { tag: 'File Name', value: fileMeta.name, group: 'File' },
    { tag: 'MIME Type', value: fileMeta.type || 'Unknown', group: 'File' },
    { tag: 'File Size', value: `${(fileMeta.size / 1024).toFixed(2)} KB (${fileMeta.size.toLocaleString()} bytes)`, group: 'File' },
    { tag: 'Pixel Dimensions', value: `${fileMeta.width} × ${fileMeta.height} px`, group: 'Image' },
  ];

  let hasExifSegment = false;
  let detectedDpi: number | null = null;
  let containerType = 'Unknown Binary';

  // Detect PNG
  if (
    view.byteLength >= 24 &&
    view.getUint32(0) === 0x89504e47 &&
    view.getUint32(4) === 0x0d0a1a0a
  ) {
    containerType = 'PNG (Portable Network Graphics)';
    let pos = 8;
    while (pos + 12 <= view.byteLength) {
      const len = view.getUint32(pos);
      const chunkType = readAscii(view, pos + 4, 4);
      if (chunkType === 'pHYs' && len >= 9 && pos + 8 + 9 <= view.byteLength) {
        const ppmX = view.getUint32(pos + 8);
        const unit = view.getUint8(pos + 16);
        if (unit === 1 && ppmX > 0) {
          detectedDpi = Math.round(ppmX * 0.0254);
          entries.push({ tag: 'PNG Print Density (pHYs)', value: `${detectedDpi} DPI (${ppmX} px/m)`, group: 'Image' });
        }
      }
      if (chunkType === 'eXIf' && pos + 8 + len <= view.byteLength) {
        hasExifSegment = true;
      }
      pos += 12 + len;
      if (chunkType === 'IEND') break;
    }
  } else if (view.byteLength >= 4 && view.getUint16(0) === 0xffd8) {
    containerType = 'JPEG / JFIF';
    let pos = 2;
    while (pos + 4 <= view.byteLength) {
      if (view.getUint8(pos) !== 0xff) break;
      const marker = view.getUint8(pos + 1);
      if (marker === 0xda || marker === 0xd9) break; // SOS / EOI
      const segLen = view.getUint16(pos + 2);
      if (segLen < 2 || pos + 2 + segLen > view.byteLength) break;

      // APP0 JFIF DPI
      if (marker === 0xe0 && segLen >= 16 && readAscii(view, pos + 4, 4) === 'JFIF') {
        const units = view.getUint8(pos + 11);
        const xDen = view.getUint16(pos + 12);
        if (units === 1 && xDen > 0) {
          detectedDpi = xDen;
          entries.push({ tag: 'JFIF Density', value: `${xDen} DPI`, group: 'Image' });
        }
      }

      // APP1 EXIF
      if (marker === 0xe1 && segLen > 14 && readAscii(view, pos + 4, 4) === 'Exif') {
        hasExifSegment = true;
        const tiffStart = pos + 10;
        const endianSig = view.getUint16(tiffStart, false);
        const littleEndian = endianSig === 0x4949; // 'II'
        const firstIfdOffset = view.getUint32(tiffStart + 4, littleEndian);

        let exifIfdOffset: number | null = null;
        let gpsIfdOffset: number | null = null;

        const scanIfd = (ifdRelOffset: number) => {
          const abs = tiffStart + ifdRelOffset;
          if (abs + 2 > view.byteLength) return;
          const count = view.getUint16(abs, littleEndian);
          for (let i = 0; i < count; i++) {
            const eOff = abs + 2 + i * 12;
            if (eOff + 12 > view.byteLength) break;
            const tagId = view.getUint16(eOff, littleEndian);

            if (tagId === 0x8769) {
              exifIfdOffset = view.getUint32(eOff + 8, littleEndian);
              continue;
            }
            if (tagId === 0x8825) {
              gpsIfdOffset = view.getUint32(eOff + 8, littleEndian);
              continue;
            }

            const def = TIFF_TAGS[tagId];
            if (!def) continue;
            const parsed = readTagValue(view, tiffStart, eOff, littleEndian);
            if (!parsed.text) continue;

            let formatted = parsed.text;
            if (tagId === 0x0112 && parsed.num) {
              formatted = ORIENTATION_LABELS[parsed.num] || formatted;
            } else if (tagId === 0x011a && parsed.num) {
              detectedDpi = Math.round(parsed.num);
              formatted = `${Math.round(parsed.num)} DPI`;
            } else if (tagId === 0x011b && parsed.num) {
              formatted = `${Math.round(parsed.num)} DPI`;
            } else if (tagId === 0x829a && parsed.num) {
              formatted = parsed.num < 1 ? `1/${Math.round(1 / parsed.num)} sec` : `${parsed.num.toFixed(2)} sec`;
            } else if (tagId === 0x829d && parsed.num) {
              formatted = `f/${Number(parsed.num.toFixed(1))}`;
            } else if (tagId === 0x920a && parsed.num) {
              formatted = `${Number(parsed.num.toFixed(1))} mm`;
            } else if (tagId === 0xa001 && parsed.num) {
              formatted = parsed.num === 1 ? 'sRGB' : parsed.num === 65535 ? 'Uncalibrated' : String(parsed.num);
            }

            entries.push({ tag: def.label, value: formatted, group: def.group });
          }
        };

        scanIfd(firstIfdOffset);
        if (exifIfdOffset !== null) scanIfd(exifIfdOffset);

        if (gpsIfdOffset !== null) {
          const gpsAbs = tiffStart + gpsIfdOffset;
          if (gpsAbs + 2 <= view.byteLength) {
            const gCount = view.getUint16(gpsAbs, littleEndian);
            let latRef = 'N';
            let lonRef = 'E';
            let lat: number | null = null;
            let lon: number | null = null;
            for (let i = 0; i < gCount; i++) {
              const eOff = gpsAbs + 2 + i * 12;
              if (eOff + 12 > view.byteLength) break;
              const tagId = view.getUint16(eOff, littleEndian);
              if (tagId === 1) latRef = readTagValue(view, tiffStart, eOff, littleEndian).text || 'N';
              if (tagId === 2) lat = readGpsCoord(view, tiffStart, eOff, littleEndian);
              if (tagId === 3) lonRef = readTagValue(view, tiffStart, eOff, littleEndian).text || 'E';
              if (tagId === 4) lon = readGpsCoord(view, tiffStart, eOff, littleEndian);
            }
            if (lat !== null && lon !== null) {
              const sLat = latRef === 'S' ? -lat : lat;
              const sLon = lonRef === 'W' ? -lon : lon;
              entries.push({
                tag: 'GPS Coordinates',
                value: `${sLat.toFixed(6)}, ${sLon.toFixed(6)}`,
                group: 'Capture',
              });
            }
          }
        }
      }

      pos += 2 + segLen;
    }
  } else if (view.byteLength >= 12 && readAscii(view, 0, 4) === 'RIFF' && readAscii(view, 8, 4) === 'WEBP') {
    containerType = 'WebP (RIFF)';
  }

  return { hasExifSegment, containerType, detectedDpi, entries };
}

// ─── 3. Binary DPI Header Writer (Real JPEG JFIF APP0 & PNG pHYs) ────────────
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export async function exportImageWithExactDpi(
  img: HTMLImageElement,
  dpi: number,
  format: 'image/jpeg' | 'image/png',
): Promise<{ blob: Blob; dpi: number }> {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const canvas = document.createElement('canvas');
  canvas.width = nw;
  canvas.height = nh;
  const ctx = canvas.getContext('2d')!;
  if (format === 'image/jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, nw, nh);
  }
  ctx.drawImage(img, 0, 0, nw, nh);

  const rawBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to encode image.'))),
      format,
      0.95,
    );
  });

  const buf = new Uint8Array(await rawBlob.arrayBuffer());
  const clampedDpi = Math.max(36, Math.min(2400, Math.round(dpi)));

  if (format === 'image/jpeg') {
    // Check standard JFIF APP0 marker (FF D8 FF E0 len 'JFIF\0')
    if (
      buf.length >= 20 &&
      buf[0] === 0xff &&
      buf[1] === 0xd8 &&
      buf[2] === 0xff &&
      buf[3] === 0xe0 &&
      buf[6] === 0x4a &&
      buf[7] === 0x46 &&
      buf[8] === 0x49 &&
      buf[9] === 0x46
    ) {
      const patched = new Uint8Array(buf);
      patched[13] = 1; // units = pixels per inch
      patched[14] = (clampedDpi >> 8) & 0xff;
      patched[15] = clampedDpi & 0xff;
      patched[16] = (clampedDpi >> 8) & 0xff;
      patched[17] = clampedDpi & 0xff;
      return { blob: new Blob([patched], { type: 'image/jpeg' }), dpi: clampedDpi };
    }
    // Insert JFIF APP0 segment right after SOI (FF D8)
    const app0 = new Uint8Array([
      0xff, 0xe0, 0x00, 0x10,
      0x4a, 0x46, 0x49, 0x46, 0x00,
      0x01, 0x01,
      0x01, // DPI units
      (clampedDpi >> 8) & 0xff, clampedDpi & 0xff,
      (clampedDpi >> 8) & 0xff, clampedDpi & 0xff,
      0x00, 0x00,
    ]);
    const out = new Uint8Array(buf.length + app0.length);
    out.set(buf.slice(0, 2), 0);
    out.set(app0, 2);
    out.set(buf.slice(2), 2 + app0.length);
    return { blob: new Blob([out], { type: 'image/jpeg' }), dpi: clampedDpi };
  }

  // PNG: insert/replace pHYs chunk immediately after IHDR (byte 33 = 8 sig + 25 IHDR chunk)
  const ppm = Math.round(clampedDpi / 0.0254);
  const physPayload = new Uint8Array(13); // 4 bytes 'pHYs' + 9 bytes data
  physPayload[0] = 0x70; // p
  physPayload[1] = 0x48; // H
  physPayload[2] = 0x59; // Y
  physPayload[3] = 0x73; // s
  physPayload[4] = (ppm >>> 24) & 0xff;
  physPayload[5] = (ppm >>> 16) & 0xff;
  physPayload[6] = (ppm >>> 8) & 0xff;
  physPayload[7] = ppm & 0xff;
  physPayload[8] = (ppm >>> 24) & 0xff;
  physPayload[9] = (ppm >>> 16) & 0xff;
  physPayload[10] = (ppm >>> 8) & 0xff;
  physPayload[11] = ppm & 0xff;
  physPayload[12] = 1; // unit = meters

  const physCrc = crc32(physPayload);
  const physChunk = new Uint8Array(21);
  physChunk[3] = 9; // data length = 9
  physChunk.set(physPayload, 4);
  physChunk[17] = (physCrc >>> 24) & 0xff;
  physChunk[18] = (physCrc >>> 16) & 0xff;
  physChunk[19] = (physCrc >>> 8) & 0xff;
  physChunk[20] = physCrc & 0xff;

  // Strip any existing pHYs chunk cleanly when rebuilding chunks
  const parts: Uint8Array[] = [buf.slice(0, 8)];
  let pos = 8;
  let inserted = false;
  while (pos + 12 <= buf.length) {
    const len = ((buf[pos] << 24) | (buf[pos + 1] << 16) | (buf[pos + 2] << 8) | buf[pos + 3]) >>> 0;
    const typeStr = String.fromCharCode(buf[pos + 4], buf[pos + 5], buf[pos + 6], buf[pos + 7]);
    const chunkTotal = 12 + len;
    if (typeStr !== 'pHYs') {
      parts.push(buf.slice(pos, pos + chunkTotal));
    }
    if (typeStr === 'IHDR' && !inserted) {
      parts.push(physChunk);
      inserted = true;
    }
    pos += chunkTotal;
    if (typeStr === 'IEND') break;
  }

  return { blob: new Blob(parts, { type: 'image/png' }), dpi: clampedDpi };
}

// ─── 9. Image Background Color Changer (BFS Edge Flood-Fill + Keying) ─────────
export function renderBgColorReplaceToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    sampleXNorm: number;
    sampleYNorm: number;
    replacementColor: string | 'transparent';
    tolerance: number; // 5..120
    feather: number; // 0..30
    floodFillEdges: boolean;
    maxPreviewDim?: number;
  },
): { outWidth: number; outHeight: number; sampledHex: string; replacedCount: number } {
  const nw = img.naturalWidth || img.width || 800;
  const nh = img.naturalHeight || img.height || 600;
  const { w, h } = opts.maxPreviewDim ? getScaledDims(nw, nh, opts.maxPreviewDim) : { w: nw, h: nh };

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  const sx = Math.max(0, Math.min(w - 1, Math.round(opts.sampleXNorm * (w - 1))));
  const sy = Math.max(0, Math.min(h - 1, Math.round(opts.sampleYNorm * (h - 1))));
  const sIdx = (sy * w + sx) * 4;
  const [tr, tg, tb] = [d[sIdx], d[sIdx + 1], d[sIdx + 2]];
  const sampledHex = rgbToHex(tr, tg, tb);

  const tol = Math.max(5, Math.min(120, opts.tolerance)) * 1.9;
  const fth = Math.max(0, Math.min(40, opts.feather)) * 1.6;
  const isTransparent = opts.replacementColor === 'transparent';
  const [nr, ng, nb] = isTransparent ? [0, 0, 0] : hexToRgb(opts.replacementColor);

  const colorDist = (idx: number) => {
    const dr = d[idx] - tr;
    const dg = d[idx + 1] - tg;
    const db = d[idx + 2] - tb;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };

  let replacedCount = 0;

  if (opts.floodFillEdges) {
    const total = w * h;
    const visited = new Uint8Array(total);
    const mask = new Float32Array(total); // 0 = keep, 1 = replace
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const trySeed = (px: number, py: number) => {
      const p = py * w + px;
      if (visited[p]) return;
      const dist = colorDist(p * 4);
      if (dist <= tol + fth || d[p * 4 + 3] < 20) {
        visited[p] = 1;
        queue[tail++] = p;
      }
    };

    trySeed(sx, sy);
    // Also seed 4 corners when close to target color so detached edge borders clear cleanly
    trySeed(0, 0);
    trySeed(w - 1, 0);
    trySeed(0, h - 1);
    trySeed(w - 1, h - 1);

    while (head < tail) {
      const p = queue[head++];
      const idx = p * 4;
      const dist = d[idx + 3] < 20 ? 0 : colorDist(idx);
      const strength = dist <= tol ? 1 : fth > 0 ? Math.max(0, 1 - (dist - tol) / fth) : 0;
      mask[p] = strength;

      if (strength > 0.15) {
        const px = p % w;
        const py = (p / w) | 0;
        if (px > 0) trySeed(px - 1, py);
        if (px < w - 1) trySeed(px + 1, py);
        if (py > 0) trySeed(px, py - 1);
        if (py < h - 1) trySeed(px, py + 1);
      }
    }

    for (let p = 0; p < total; p++) {
      const m = mask[p];
      if (m <= 0) continue;
      const idx = p * 4;
      if (m >= 0.85) replacedCount++;
      if (isTransparent) {
        d[idx + 3] = Math.round(d[idx + 3] * (1 - m));
      } else {
        d[idx] = Math.round(d[idx] * (1 - m) + nr * m);
        d[idx + 1] = Math.round(d[idx + 1] * (1 - m) + ng * m);
        d[idx + 2] = Math.round(d[idx + 2] * (1 - m) + nb * m);
        d[idx + 3] = 255;
      }
    }
  } else {
    for (let i = 0; i < d.length; i += 4) {
      const dist = d[i + 3] < 20 ? 0 : colorDist(i);
      if (dist <= tol + fth) {
        const m = dist <= tol ? 1 : fth > 0 ? Math.max(0, 1 - (dist - tol) / fth) : 0;
        if (m >= 0.85) replacedCount++;
        if (isTransparent) {
          d[i + 3] = Math.round(d[i + 3] * (1 - m));
        } else {
          d[i] = Math.round(d[i] * (1 - m) + nr * m);
          d[i + 1] = Math.round(d[i + 1] * (1 - m) + ng * m);
          d[i + 2] = Math.round(d[i + 2] * (1 - m) + nb * m);
          d[i + 3] = 255;
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return { outWidth: nw, outHeight: nh, sampledHex, replacedCount };
}

// ─── 10. Image Noise / Grain Remover (Edge-Preserving Spatial Denoise) ────────
export function renderDenoisedToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  opts: {
    strengthPct: number; // 0..100
    radius: number; // 1..3
    edgePreserve: number; // 8..70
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

  const mix = Math.max(0, Math.min(100, opts.strengthPct)) / 100;
  if (mix <= 0) return { outWidth: nw, outHeight: nh };

  const rad = Math.max(1, Math.min(3, Math.round(opts.radius)));
  const rangeThresh = Math.max(6, Math.min(90, opts.edgePreserve));
  const twoSigmaR2 = 2 * rangeThresh * rangeThresh;

  const src = ctx.getImageData(0, 0, w, h);
  const dst = ctx.createImageData(w, h);
  const s = src.data;
  const d = dst.data;

  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - rad);
    const y1 = Math.min(h - 1, y + rad);
    for (let x = 0; x < w; x++) {
      const cIdx = (y * w + x) * 4;
      const cr = s[cIdx];
      const cg = s[cIdx + 1];
      const cb = s[cIdx + 2];

      let sumW = 0;
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;

      const x0 = Math.max(0, x - rad);
      const x1 = Math.min(w - 1, x + rad);

      for (let ny = y0; ny <= y1; ny++) {
        for (let nx = x0; nx <= x1; nx++) {
          const nIdx = (ny * w + nx) * 4;
          const dr = s[nIdx] - cr;
          const dg = s[nIdx + 1] - cg;
          const db = s[nIdx + 2] - cb;
          const colorDiff2 = (dr * dr + dg * dg + db * db) / 3;
          const weight = Math.exp(-colorDiff2 / twoSigmaR2);
          sumW += weight;
          sumR += s[nIdx] * weight;
          sumG += s[nIdx + 1] * weight;
          sumB += s[nIdx + 2] * weight;
        }
      }

      const br = sumR / sumW;
      const bg = sumG / sumW;
      const bb = sumB / sumW;

      d[cIdx] = Math.round(cr + (br - cr) * mix);
      d[cIdx + 1] = Math.round(cg + (bg - cg) * mix);
      d[cIdx + 2] = Math.round(cb + (bb - cb) * mix);
      d[cIdx + 3] = s[cIdx + 3];
    }
  }

  ctx.putImageData(dst, 0, 0);
  return { outWidth: nw, outHeight: nh };
}
