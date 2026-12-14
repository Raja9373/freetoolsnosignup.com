import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Grid, Trash2, Upload } from 'lucide-react';
import {
  buildPngIcoBlob,
  canvasToBlob,
  CHECKERBOARD_BG_CLASS,
  downloadBlobFile,
  formatBytes,
  loadImageFromFile,
} from './image27Export';

const ICON_SIZES = [16, 32, 48, 64, 128, 256] as const;

interface GeneratedIcon {
  size: number;
  dataUrl: string;
  blob: Blob;
  bytes: Uint8Array;
}

export const ImageToIconTool: React.FC = () => {
  const [fileName, setFileName] = useState('');
  const [icons, setIcons] = useState<GeneratedIcon[]>([]);
  const [icoBlob, setIcoBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const htmlSnippet = [
    '<link rel="icon" type="image/x-icon" href="/favicon.ico" />',
    '<link rel="icon" type="image/png" sizes="16x16" href="/icon-16x16.png" />',
    '<link rel="icon" type="image/png" sizes="32x32" href="/icon-32x32.png" />',
    '<link rel="icon" type="image/png" sizes="48x48" href="/icon-48x48.png" />',
    '<link rel="icon" type="image/png" sizes="64x64" href="/icon-64x64.png" />',
    '<link rel="apple-touch-icon" sizes="128x128" href="/icon-128x128.png" />',
    '<link rel="icon" type="image/png" sizes="256x256" href="/icon-256x256.png" />',
  ].join('\n');

  useEffect(() => {
    return () => {
      setIcons([]);
      setIcoBlob(null);
    };
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setError(null);
    setCopied(false);

    try {
      const { img, objectUrl } = await loadImageFromFile(selected);
      const generated: GeneratedIcon[] = [];
      for (const size of ICON_SIZES) {
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        if (!ctx) continue;
        ctx.clearRect(0, 0, size, size);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Center-fit square cover crop so non-square uploads become crisp square icons
        const side = Math.min(img.naturalWidth, img.naturalHeight);
        const sx = Math.floor((img.naturalWidth - side) / 2);
        const sy = Math.floor((img.naturalHeight - side) / 2);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);

        const blob = await canvasToBlob(c, 'image/png');
        const arrBuf = await blob.arrayBuffer();
        generated.push({
          size,
          dataUrl: c.toDataURL('image/png'),
          blob,
          bytes: new Uint8Array(arrBuf),
        });
      }
      URL.revokeObjectURL(objectUrl);

      setFileName(selected.name);
      setIcons(generated);
      // Pack 16/32/48/64/128/256 PNG frames into a real multi-size ICO binary container
      setIcoBlob(buildPngIcoBlob(generated.map((g) => ({ size: g.size, bytes: g.bytes }))));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate icons.');
    }
  };

  const handleClear = () => {
    setFileName('');
    setIcons([]);
    setIcoBlob(null);
    setError(null);
    setCopied(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownloadAllPngs = () => {
    const base = (fileName || 'icon').replace(/\.[^.]+$/, '');
    icons.forEach((icon) => {
      downloadBlobFile(`${base}-${icon.size}x${icon.size}.png`, icon.blob);
    });
  };

  const handleDownloadIco = () => {
    if (!icoBlob) return;
    const base = (fileName || 'favicon').replace(/\.[^.]+$/, '');
    downloadBlobFile(`${base}.ico`, icoBlob);
  };

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(htmlSnippet);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        aria-label="Upload Image to Convert to Icons"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {fileName || 'Upload Any Image to Generate 16, 32, 48, 64, 128 & 256px Icons'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Renders all 6 square icon sizes via HTML5 Canvas + packs a real multi-size PNG-encoded .ico file.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{icons.length > 0 ? 'Change Image' : 'Upload Image'}</span>
          </button>
          {icons.length > 0 && (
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

      {icons.length > 0 && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleDownloadIco}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>
                Download .ico (PNG-encoded ICO{icoBlob ? ` · ${formatBytes(icoBlob.size)}` : ''})
              </span>
            </button>
            <button
              type="button"
              onClick={handleDownloadAllPngs}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
            >
              <Grid className="w-4 h-4" />
              <span>Download All 6 PNGs</span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopySnippet()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633] cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'HTML Snippet Copied' : 'Copy HTML Link Snippet'}</span>
            </button>
          </div>

          <div data-testid="iti-grid" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {icons.map((icon) => (
              <div
                key={icon.size}
                className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 flex flex-col items-center justify-between gap-2.5"
              >
                <span className="text-xs font-extrabold text-[#0A1633] font-mono">
                  {icon.size}×{icon.size}
                </span>
                <div
                  className={`w-20 h-20 rounded-lg border border-[#0A1633]/10 flex items-center justify-center p-1.5 ${CHECKERBOARD_BG_CLASS}`}
                >
                  <img
                    src={icon.dataUrl}
                    alt={`${icon.size}x${icon.size} icon preview`}
                    width={Math.min(64, icon.size)}
                    height={Math.min(64, icon.size)}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
                <span className="text-[11px] font-mono text-[#0A1633]/65">{formatBytes(icon.blob.size)}</span>
                <button
                  type="button"
                  onClick={() => {
                    const base = (fileName || 'icon').replace(/\.[^.]+$/, '');
                    downloadBlobFile(`${base}-${icon.size}x${icon.size}.png`, icon.blob);
                  }}
                  className="w-full inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-[11px] font-bold cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>PNG</span>
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#0A1633]/75 uppercase tracking-wide">
              HTML &lt;head&gt; Link Snippet
            </p>
            <pre
              data-testid="iti-snippet"
              className="rounded-xl bg-[#0A1633] text-[#E5C158] p-4 text-xs font-mono overflow-x-auto leading-relaxed"
            >
              {htmlSnippet}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
