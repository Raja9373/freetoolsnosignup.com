import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, Download, Image as ImageIcon, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadBlobFile, formatBytes } from './conv33Export';

// Valid 1x1 Navy PNG sample so the page starts with live real Base64 decoding
const SAMPLE_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAGUlEQVR4nGNkwAb+///PjC5GRyM46kD6JwMA9fYF+w7b3m4AAAAASUVORK5CYII=';

type DetectedFormat = 'PNG' | 'JPG' | 'GIF' | 'WEBP' | 'SVG' | 'Unknown';

function detectImageFormat(bytes: Uint8Array, mimeHint: string): { format: DetectedFormat; mime: string } {
  if (bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return { format: 'PNG', mime: 'image/png' };
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { format: 'JPG', mime: 'image/jpeg' };
  }
  if (bytes.length >= 4 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) {
    return { format: 'GIF', mime: 'image/gif' };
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
    return { format: 'WEBP', mime: 'image/webp' };
  }
  if (mimeHint.includes('svg')) return { format: 'SVG', mime: 'image/svg+xml' };
  if (mimeHint.includes('png')) return { format: 'PNG', mime: 'image/png' };
  if (mimeHint.includes('jpeg') || mimeHint.includes('jpg')) return { format: 'JPG', mime: 'image/jpeg' };
  if (mimeHint.includes('gif')) return { format: 'GIF', mime: 'image/gif' };
  return { format: 'Unknown', mime: mimeHint || 'application/octet-stream' };
}

export const Base64ToImageTool: React.FC = () => {
  const [rawInput, setRawInput] = useState<string>(SAMPLE_PNG_DATA_URL);
  const [dimensions, setDimensions] = useState<{ w: number; h: number } | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const decoded = useMemo(() => {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      return { error: null, blob: null as Blob | null, format: 'Unknown' as DetectedFormat, mime: '', byteLength: 0, dataUrl: '' };
    }

    let mimeHint = '';
    let base64Part = trimmed;

    const dataUrlMatch = /^data:([^;,]+)?(?:;charset=[^;,]+)?(;base64)?,(.*)$/i.exec(trimmed);
    if (dataUrlMatch) {
      mimeHint = (dataUrlMatch[1] || '').toLowerCase();
      base64Part = dataUrlMatch[3] || '';
    }

    const cleanB64 = base64Part.replace(/\s+/g, '');
    if (!cleanB64 || cleanB64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(cleanB64)) {
      return {
        error: 'Invalid Base64 string. Ensure input contains valid Base64 characters (A-Z, a-z, 0-9, +, /) with proper padding.',
        blob: null,
        format: 'Unknown' as DetectedFormat,
        mime: '',
        byteLength: 0,
        dataUrl: '',
      };
    }

    try {
      const binary = atob(cleanB64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      const detected = detectImageFormat(bytes, mimeHint);
      if (detected.format === 'Unknown') {
        return {
          error: 'Decoded Base64 bytes do not match a recognized PNG, JPG, GIF, WebP, or SVG image signature.',
          blob: null,
          format: 'Unknown' as DetectedFormat,
          mime: '',
          byteLength: bytes.length,
          dataUrl: '',
        };
      }
      const blob = new Blob([bytes], { type: detected.mime });
      return {
        error: null,
        blob,
        format: detected.format,
        mime: detected.mime,
        byteLength: bytes.length,
        dataUrl: `data:${detected.mime};base64,${cleanB64}`,
      };
    } catch {
      return {
        error: 'Failed to decode Base64 payload.',
        blob: null,
        format: 'Unknown' as DetectedFormat,
        mime: '',
        byteLength: 0,
        dataUrl: '',
      };
    }
  }, [rawInput]);

  const objectUrl = useMemo(() => {
    if (!decoded.blob) return '';
    return URL.createObjectURL(decoded.blob);
  }, [decoded.blob]);

  useEffect(() => {
    setCopied(false);
    setDimensions(null);
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const handleDownloadAs = async (targetFormat: 'png' | 'jpg') => {
    if (!decoded.blob || !objectUrl) return;
    if (
      (targetFormat === 'png' && decoded.format === 'PNG') ||
      (targetFormat === 'jpg' && decoded.format === 'JPG')
    ) {
      downloadBlobFile(`decoded-image.${targetFormat}`, decoded.blob);
      return;
    }

    const img = new Image();
    img.src = objectUrl;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image render failed'));
    });

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || 64;
    canvas.height = img.naturalHeight || 64;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (targetFormat === 'jpg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0);

    const outBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, targetFormat === 'png' ? 'image/png' : 'image/jpeg', 0.92),
    );
    if (outBlob) {
      downloadBlobFile(`decoded-image.${targetFormat}`, outBlob);
    }
  };

  const handleCopy = async () => {
    if (!decoded.dataUrl) return;
    const ok = await copyTextToClipboard(decoded.dataUrl);
    setCopied(ok);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Base64 to Image Decoder</h2>
              <p className="text-xs text-slate-500">Validates Base64, detects PNG/JPG/GIF/WebP magic bytes, previews live &amp; exports PNG/JPG</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRawInput('')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!decoded.blob}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100 disabled:opacity-45"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Data URL'}
            </button>
            <button
              type="button"
              onClick={() => handleDownloadAs('png')}
              disabled={!decoded.blob}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550] disabled:opacity-45"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download PNG
            </button>
            <button
              type="button"
              onClick={() => handleDownloadAs('jpg')}
              disabled={!decoded.blob}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#15803D] disabled:opacity-45"
            >
              <Download className="h-4 w-4" />
              Download JPG
            </button>
          </div>
        </div>

        <label htmlFor="b64-img-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
          Paste Base64 String or Data URL
        </label>
        <textarea
          id="b64-img-input"
          rows={5}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder="data:image/png;base64,iVBORw0KGgo..."
          className="w-full rounded-xl border border-slate-300 p-3.5 font-mono text-xs leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
        />

        {decoded.error && (
          <div
            data-testid="b64img-error"
            className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {decoded.error}
          </div>
        )}

        {decoded.blob && objectUrl && (
          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-[#0A1633] p-4 text-white">
                <p className="text-xs text-slate-300">Detected Format</p>
                <p data-testid="b64img-format" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
                  {decoded.format}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">Decoded Size</p>
                <p className="mt-1 text-2xl font-extrabold text-[#0A1633]">{formatBytes(decoded.byteLength)}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">Dimensions</p>
                <p className="mt-1 text-2xl font-extrabold text-[#0A1633]">
                  {dimensions ? `${dimensions.w} × ${dimensions.h}` : 'Loading...'}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-5 text-center">
              <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                Decoded Image Preview
              </p>
              <img
                data-testid="b64img-preview"
                src={objectUrl}
                alt="Decoded from Base64"
                onLoad={(ev) =>
                  setDimensions({
                    w: ev.currentTarget.naturalWidth,
                    h: ev.currentTarget.naturalHeight,
                  })
                }
                className="mx-auto max-h-64 min-h-24 min-w-24 rounded-lg border border-slate-200 bg-white object-contain p-2"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
