import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Image as ImageIcon, ShieldCheck, Upload } from 'lucide-react';
import { copyTextToClipboard, downloadBlobFile, formatBytes, splitFileNameExt } from './file40Export';

interface CleanedImageState {
  originalName: string;
  originalSize: number;
  originalType: string;
  cleanedSize: number;
  cleanedBlob: Blob;
  cleanedUrl: string;
  cleanedFileName: string;
  width: number;
  height: number;
}

export const ImageExifRemoverTool: React.FC = () => {
  const [cleaned, setCleaned] = useState<CleanedImageState | null>(null);
  const [processing, setProcessing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    return () => {
      if (cleaned?.cleanedUrl) {
        URL.revokeObjectURL(cleaned.cleanedUrl);
      }
    };
  }, [cleaned]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!/^image\/(jpeg|jpg|png)$/i.test(file.type) && !/\.(jpe?g|png)$/i.test(file.name)) {
      setErrorMsg('Please upload a JPG or PNG image.');
      return;
    }

    setProcessing(true);
    setErrorMsg(null);
    setCopied(false);

    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          setProcessing(false);
          setErrorMsg('Canvas context unavailable in this browser.');
          return;
        }
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(objectUrl);

        const isPng = file.type === 'image/png' || /\.png$/i.test(file.name);
        const outMime = isPng ? 'image/png' : 'image/jpeg';
        const outExt = isPng ? '.png' : '.jpg';
        const { base } = splitFileNameExt(file.name);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              setProcessing(false);
              setErrorMsg('Could not re-encode cleaned image.');
              return;
            }
            const nextUrl = URL.createObjectURL(blob);
            setCleaned((prev) => {
              if (prev?.cleanedUrl) URL.revokeObjectURL(prev.cleanedUrl);
              return {
                originalName: file.name,
                originalSize: file.size,
                originalType: outMime,
                cleanedSize: blob.size,
                cleanedBlob: blob,
                cleanedUrl: nextUrl,
                cleanedFileName: `${base}_no-exif${outExt}`,
                width: img.naturalWidth,
                height: img.naturalHeight,
              };
            });
            setProcessing(false);
          },
          outMime,
          isPng ? undefined : 0.92,
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        setProcessing(false);
        setErrorMsg('Failed to process image via Canvas.');
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setProcessing(false);
      setErrorMsg('Unable to decode the selected image file.');
    };
    img.src = objectUrl;
  };

  const handleCopySummary = async () => {
    if (!cleaned) return;
    const report = [
      'Image EXIF Metadata Removal Report',
      '==================================',
      `Original File: ${cleaned.originalName}`,
      `Dimensions: ${cleaned.width} × ${cleaned.height} px`,
      `Original Size: ${formatBytes(cleaned.originalSize)} (${cleaned.originalSize} bytes)`,
      `Cleaned Size: ${formatBytes(cleaned.cleanedSize)} (${cleaned.cleanedSize} bytes)`,
      'Method: Full Canvas pixel re-encode (strips EXIF camera, GPS location, timestamp & software headers)',
      `Output File: ${cleaned.cleanedFileName}`,
    ].join('\n');
    const ok = await copyTextToClipboard(report);
    if (ok) setCopied(true);
  };

  const handleDownloadCleaned = () => {
    if (!cleaned) return;
    downloadBlobFile(cleaned.cleanedFileName, cleaned.cleanedBlob);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-indigo-600" />
            Image EXIF Metadata Remover (Canvas Re-Encode)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload a JPG or PNG image to redraw only its pixels onto an HTML5 Canvas, stripping hidden EXIF metadata locally in your browser.
          </p>
        </div>

        <label
          htmlFor="exif-upload"
          className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 p-6 cursor-pointer hover:bg-indigo-50 transition-colors"
        >
          <Upload className="w-7 h-7 text-indigo-600 mb-2" />
          <span className="text-sm font-bold text-indigo-900">
            {processing ? 'Cleaning image metadata...' : 'Click to Upload JPG or PNG Image'}
          </span>
          <span className="text-xs text-slate-500 mt-1">All pixels stay strictly in your browser</span>
          <input
            id="exif-upload"
            type="file"
            accept="image/jpeg,image/png,.jpg,.jpeg,.png"
            onChange={handleImageUpload}
            className="sr-only"
          />
        </label>

        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {errorMsg}
          </div>
        )}

        {cleaned && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-500">Original Size</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">{formatBytes(cleaned.originalSize)}</p>
                <p className="text-xs text-slate-500 mt-0.5">{cleaned.originalName}</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-semibold uppercase text-emerald-700">Cleaned Size</p>
                <p className="text-2xl font-extrabold text-emerald-950 mt-1">{formatBytes(cleaned.cleanedSize)}</p>
                <p className="text-xs text-emerald-700 mt-0.5">{cleaned.cleanedFileName}</p>
              </div>
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-semibold uppercase text-indigo-700">Dimensions</p>
                <p className="text-2xl font-extrabold text-indigo-950 mt-1">
                  {cleaned.width} × {cleaned.height}
                </p>
                <p className="text-xs text-indigo-700 mt-0.5">Exact pixel resolution preserved</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-900 space-y-1">
                <p className="font-bold uppercase">Before Cleaning (Original File)</p>
                <p>Camera photos often embed EXIF/XMP/IPTC headers including GPS latitude/longitude, camera model, lens details, capture timestamp, and editing software.</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-4 text-xs text-emerald-900 space-y-1">
                <p className="font-bold uppercase flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  After Cleaning (Canvas Output)
                </p>
                <p>Re-encoded strictly from raw RGBA canvas pixels. Non-pixel EXIF, GPS coordinates, and device tags are not copied into the new file.</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col items-center">
              <img
                src={cleaned.cleanedUrl}
                alt="Cleaned preview without EXIF metadata"
                className="max-h-72 rounded-lg border border-slate-200 object-contain bg-white"
              />
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleDownloadCleaned}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Download className="w-4 h-4" />
                Download Cleaned Image
              </button>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Report' : 'Copy Summary'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
