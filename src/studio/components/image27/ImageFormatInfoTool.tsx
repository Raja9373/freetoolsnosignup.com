import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, FileSearch, Trash2, Upload } from 'lucide-react';
import {
  downloadTextFile,
  formatBytes,
  gcd,
  loadImageFromFile,
} from './image27Export';

interface FormatInfo {
  name: string;
  formatLabel: string;
  mimeType: string;
  width: number;
  height: number;
  aspectRatio: string;
  megapixels: string;
  size: number;
  colorDepth: string;
  hasTransparency: boolean;
  transparentPixelPct: number;
  exifOrientation: string;
}

const EXIF_ORIENTATION_LABELS: Record<number, string> = {
  1: '1 — Normal (0°)',
  2: '2 — Flipped Horizontally',
  3: '3 — Rotated 180°',
  4: '4 — Flipped Vertically',
  5: '5 — Transposed',
  6: '6 — Rotated 90° CW',
  7: '7 — Transverse',
  8: '8 — Rotated 270° CW',
};

function detectFormatFromMagic(bytes: Uint8Array, fallbackMime: string): string {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return 'PNG';
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'JPEG';
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'WebP';
  }
  if (bytes.length >= 6 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
    return 'GIF';
  }
  if (bytes.length >= 2 && bytes[0] === 0x42 && bytes[1] === 0x4d) {
    return 'BMP';
  }
  if (fallbackMime.includes('svg')) return 'SVG';
  if (fallbackMime.includes('avif')) return 'AVIF';
  return fallbackMime ? fallbackMime.replace('image/', '').toUpperCase() : 'Unknown';
}

function estimateColorDepth(bytes: Uint8Array, formatLabel: string, hasTransparency: boolean): string {
  // PNG IHDR chunk: bytes 24 = bit depth, 25 = color type
  if (formatLabel === 'PNG' && bytes.length >= 26) {
    const bitDepth = bytes[24];
    const colorType = bytes[25];
    if (colorType === 6) return `${bitDepth * 4}-bit RGBA (${bitDepth}-bit/ch)`;
    if (colorType === 2) return `${bitDepth * 3}-bit RGB (${bitDepth}-bit/ch)`;
    if (colorType === 4) return `${bitDepth * 2}-bit Grayscale+Alpha (${bitDepth}-bit/ch)`;
    if (colorType === 0) return `${bitDepth}-bit Grayscale`;
    if (colorType === 3) return `${bitDepth}-bit Indexed Palette`;
  }
  // JPEG SOF0/SOF2 marker (0xFFC0 / 0xFFC2)
  if (formatLabel === 'JPEG') {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let pos = 2;
    while (pos + 4 < bytes.length) {
      if (bytes[pos] !== 0xff) break;
      const marker = bytes[pos + 1];
      if (marker === 0xd9 || marker === 0xda) break;
      const segLen = view.getUint16(pos + 2, false);
      if ((marker === 0xc0 || marker === 0xc2) && pos + 9 < bytes.length) {
        const precision = bytes[pos + 4];
        const components = bytes[pos + 9];
        const label = components === 1 ? 'Grayscale' : components === 4 ? 'CMYK' : 'RGB (YCbCr)';
        return `${precision * components}-bit ${label} (${precision}-bit/ch)`;
      }
      pos += 2 + segLen;
    }
    return '24-bit RGB (8-bit/ch est.)';
  }
  if (formatLabel === 'GIF') return '8-bit Indexed (256 colors)';
  return hasTransparency ? '32-bit RGBA (8-bit/ch est.)' : '24-bit RGB (8-bit/ch est.)';
}

function parseJpegExifOrientation(bytes: Uint8Array): string {
  if (bytes.length < 14 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return 'Not present (non-JPEG or no EXIF header)';
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 2;
  while (offset + 4 < bytes.length) {
    if (bytes[offset] !== 0xff) break;
    const marker = bytes[offset + 1];
    if (marker === 0xda || marker === 0xd9) break;
    const length = view.getUint16(offset + 2, false);
    if (marker === 0xe1 && offset + 10 < bytes.length) {
      // Check "Exif\0\0"
      const isExif =
        bytes[offset + 4] === 0x45 &&
        bytes[offset + 5] === 0x78 &&
        bytes[offset + 6] === 0x69 &&
        bytes[offset + 7] === 0x66 &&
        bytes[offset + 8] === 0x00 &&
        bytes[offset + 9] === 0x00;
      if (isExif) {
        const tiffStart = offset + 10;
        if (tiffStart + 8 > bytes.length) break;
        const littleEndian = bytes[tiffStart] === 0x49 && bytes[tiffStart + 1] === 0x49;
        const firstIfdOffset = view.getUint32(tiffStart + 4, littleEndian);
        const ifdStart = tiffStart + firstIfdOffset;
        if (ifdStart + 2 > bytes.length) break;
        const entryCount = view.getUint16(ifdStart, littleEndian);
        for (let i = 0; i < entryCount; i += 1) {
          const entryPos = ifdStart + 2 + i * 12;
          if (entryPos + 12 > bytes.length) break;
          const tag = view.getUint16(entryPos, littleEndian);
          if (tag === 0x0112) {
            const val = view.getUint16(entryPos + 8, littleEndian);
            return EXIF_ORIENTATION_LABELS[val] || `${val} (Custom)`;
          }
        }
        return 'EXIF present (Orientation tag omitted — defaults to 1)';
      }
    }
    offset += 2 + length;
  }
  return 'Not present (no EXIF orientation tag)';
}

function inspectAlphaTransparency(img: HTMLImageElement): { hasTransparency: boolean; pct: number } {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext('2d');
  if (!ctx) return { hasTransparency: false, pct: 0 };
  ctx.drawImage(img, 0, 0);
  const { data } = ctx.getImageData(0, 0, c.width, c.height);
  let transparentCount = 0;
  const totalPixels = c.width * c.height;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 255) transparentCount += 1;
  }
  return {
    hasTransparency: transparentCount > 0,
    pct: totalPixels > 0 ? Number(((transparentCount / totalPixels) * 100).toFixed(2)) : 0,
  };
}

export const ImageFormatInfoTool: React.FC = () => {
  const [info, setInfo] = useState<FormatInfo | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setError(null);
    setCopied(false);

    try {
      const [buffer, loaded] = await Promise.all([
        selected.arrayBuffer(),
        loadImageFromFile(selected),
      ]);
      const bytes = new Uint8Array(buffer);
      const formatLabel = detectFormatFromMagic(bytes, selected.type);
      const alpha = inspectAlphaTransparency(loaded.img);
      const colorDepth = estimateColorDepth(bytes, formatLabel, alpha.hasTransparency);
      const exifOrientation = parseJpegExifOrientation(bytes);

      const w = loaded.img.naturalWidth;
      const h = loaded.img.naturalHeight;
      const d = gcd(w, h);

      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setObjectUrl(loaded.objectUrl);
      setInfo({
        name: selected.name,
        formatLabel,
        mimeType: selected.type || 'image/unknown',
        width: w,
        height: h,
        aspectRatio: `${w / d}:${h / d}`,
        megapixels: ((w * h) / 1_000_000).toFixed(2),
        size: selected.size,
        colorDepth,
        hasTransparency: alpha.hasTransparency,
        transparentPixelPct: alpha.pct,
        exifOrientation,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to inspect image format.');
    }
  };

  const handleClear = () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setObjectUrl(null);
    setInfo(null);
    setCopied(false);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const buildReport = (): string => {
    if (!info) return '';
    return [
      'Image Format & Pixel Metadata Report',
      '====================================',
      `File Name: ${info.name}`,
      `Format (Magic Header): ${info.formatLabel}`,
      `MIME Type: ${info.mimeType}`,
      `Dimensions: ${info.width} × ${info.height} px (${info.megapixels} MP, ${info.aspectRatio})`,
      `File Size: ${formatBytes(info.size)} (${info.size.toLocaleString()} bytes)`,
      `Color Depth Estimate: ${info.colorDepth}`,
      `Has Transparency (Alpha Scan): ${
        info.hasTransparency ? `Yes (${info.transparentPixelPct}% transparent pixels)` : 'No (100% opaque)'
      }`,
      `EXIF Orientation: ${info.exifOrientation}`,
    ].join('\n');
  };

  const handleCopy = async () => {
    const report = buildReport();
    if (!report) return;
    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const report = buildReport();
    if (!report || !info) return;
    const base = info.name.replace(/\.[^.]+$/, '');
    downloadTextFile(`${base}-format-info.txt`, report);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        aria-label="Upload Image to Inspect Format Info"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {info ? info.name : 'Upload an Image to Inspect Format, Alpha Transparency & EXIF Orientation'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Reads real file header bytes, full-image Canvas alpha channel, color depth, and EXIF Orientation tag.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{info ? 'Change Image' : 'Upload Image'}</span>
          </button>
          {info && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633]/75 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900">
          {error}
        </div>
      )}

      {info && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
              <p className="text-xs text-white/75 font-semibold">Format</p>
              <p data-testid="ifi-format" className="mt-1 text-xl font-extrabold text-[#E5C158]">
                {info.formatLabel}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Dimensions</p>
              <p data-testid="ifi-dims" className="mt-1 text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {info.width}×{info.height}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">File Size</p>
              <p data-testid="ifi-size" className="mt-1 text-lg font-extrabold text-[#0A1633] tabular-nums">
                {formatBytes(info.size)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Transparency</p>
              <p
                data-testid="ifi-alpha"
                className={`mt-1 text-lg font-extrabold ${
                  info.hasTransparency ? 'text-[#16A34A]' : 'text-[#0A1633]'
                }`}
              >
                {info.hasTransparency ? `Yes (${info.transparentPixelPct}%)` : 'No (Opaque)'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {objectUrl && (
              <div className="lg:col-span-5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
                <p className="text-xs font-bold text-[#0A1633]/75 flex items-center gap-1.5">
                  <FileSearch className="w-3.5 h-3.5 text-[#7C3AED]" />
                  <span>Live Image Preview</span>
                </p>
                <img
                  src={objectUrl}
                  alt="Inspected image preview"
                  className="w-full max-h-[260px] object-contain rounded-lg bg-white border border-[#0A1633]/10"
                />
              </div>
            )}

            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2.5 text-xs">
                <div className="flex justify-between gap-3">
                  <span className="text-[#0A1633]/65 font-semibold">MIME Type</span>
                  <span data-testid="ifi-mime" className="font-mono font-bold text-[#0A1633]">
                    {info.mimeType}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#0A1633]/65 font-semibold">Color Depth Estimate</span>
                  <span data-testid="ifi-depth" className="font-mono font-bold text-[#0A1633]">
                    {info.colorDepth}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#0A1633]/65 font-semibold">Aspect Ratio / Megapixels</span>
                  <span className="font-mono font-bold text-[#0A1633]">
                    {info.aspectRatio} · {info.megapixels} MP
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#0A1633]/65 font-semibold">EXIF Orientation</span>
                  <span data-testid="ifi-exif" className="font-mono font-bold text-[#7C3AED] text-right">
                    {info.exifOrientation}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Report Copied' : 'Copy Report'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download .txt</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
