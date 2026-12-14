import React, { useRef, useState } from 'react';
import { Check, Copy, Download, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, formatBytes } from './conv33Export';

interface EncodedImageState {
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  dataUrl: string;
  rawBase64: string;
}

export const ImageToBase64Tool: React.FC = () => {
  const [encoded, setEncoded] = useState<EncodedImageState | null>(null);
  const [includePrefix, setIncludePrefix] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    setError(null);
    setCopied(false);

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result.startsWith('data:')) {
        setError('Could not read the selected file as a Data URL.');
        return;
      }
      const commaIdx = result.indexOf(',');
      const rawBase64 = commaIdx >= 0 ? result.slice(commaIdx + 1) : result;
      setEncoded({
        fileName: selected.name,
        mimeType: selected.type || 'image/unknown',
        fileSizeBytes: selected.size,
        dataUrl: result,
        rawBase64,
      });
    };
    reader.onerror = () => {
      setError('Failed to read the image file locally.');
    };
    reader.readAsDataURL(selected);
  };

  const activeString = encoded ? (includePrefix ? encoded.dataUrl : encoded.rawBase64) : '';
  const previewTruncated =
    activeString.length > 360
      ? `${activeString.slice(0, 240)}\n...\n${activeString.slice(-80)}`
      : activeString;

  const handleCopy = async () => {
    if (!activeString) return;
    const ok = await copyTextToClipboard(activeString);
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    if (!encoded || !activeString) return;
    const baseName = encoded.fileName.replace(/\.[^.]+$/, '') || 'image';
    downloadTextFile(`${baseName}-base64.txt`, activeString);
  };

  const handleClear = () => {
    setEncoded(null);
    setError(null);
    setCopied(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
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
              <h2 className="text-lg font-bold text-[#0A1633]">Image to Base64 Data URL Converter</h2>
              <p className="text-xs text-slate-500">Reads local PNG, JPG, GIF, WebP, or SVG images via FileReader into Base64</p>
            </div>
          </div>

          {encoded && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
              >
                {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied' : 'Copy Full Base64'}
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
              >
                <Download className="h-4 w-4 text-[#E5C158]" />
                Download .txt
              </button>
            </div>
          )}
        </div>

        <label
          htmlFor="img-b64-upload"
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-[#FAF8F3] px-6 py-8 text-center transition-colors hover:border-[#0A1633]"
        >
          <Upload className="mb-2 h-8 w-8 text-[#0A1633]" />
          <span className="text-sm font-bold text-[#0A1633]">Upload Image to Encode as Base64</span>
          <span className="mt-1 text-xs text-slate-500">PNG, JPG, WebP, GIF, SVG — stays 100% in your browser</span>
          <input
            ref={fileInputRef}
            id="img-b64-upload"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        {encoded && (
          <div className="mt-6 space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-[#0A1633] p-4 text-white">
                <p className="text-xs text-slate-300">Base64 Length</p>
                <p data-testid="imgb64-chars" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
                  {activeString.length.toLocaleString()} chars
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">Original File Size</p>
                <p data-testid="imgb64-size" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
                  {formatBytes(encoded.fileSizeBytes)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">MIME Type</p>
                <p className="mt-1 truncate text-lg font-extrabold text-[#0A1633]">{encoded.mimeType}</p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0A1633]">
                <input
                  type="checkbox"
                  checked={includePrefix}
                  onChange={(e) => {
                    setIncludePrefix(e.target.checked);
                    setCopied(false);
                  }}
                  className="h-4 w-4 rounded accent-[#0A1633]"
                />
                Include <code>data:{encoded.mimeType};base64,</code> Data URL prefix
              </label>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600">Image Preview</p>
                <img
                  data-testid="imgb64-preview"
                  src={encoded.dataUrl}
                  alt={encoded.fileName}
                  className="max-h-52 w-full rounded-lg border border-slate-200 bg-white object-contain p-2"
                />
              </div>
              <div className="md:col-span-2">
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600">
                  Base64 Output Preview (Full string copied on Copy)
                </p>
                <textarea
                  readOnly
                  rows={8}
                  data-testid="imgb64-output"
                  value={previewTruncated}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 font-mono text-xs text-[#0A1633]"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
