import React, { useEffect, useState } from 'react';
import { Bookmark, Check, Copy, Download, Globe, Image as ImageIcon, Upload } from 'lucide-react';
import { copyTextToClipboard, downloadBlobFile } from './web41Export';

interface FaviconExports {
  fileName: string;
  size16Url: string;
  size32Url: string;
  size48Url: string;
  blob16: Blob;
  blob32: Blob;
  blob48: Blob;
}

const FAVICON_HTML_SNIPPET = [
  '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />',
  '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />',
  '<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />',
].join('\n');

function renderResizedPng(img: HTMLImageElement, size: number): Promise<{ blob: Blob; url: string }> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Canvas context unavailable'));
      return;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, size, size);

    // Center-crop square fit so non-square logos don't stretch
    const minDim = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = Math.floor((img.naturalWidth - minDim) / 2);
    const sy = Math.floor((img.naturalHeight - minDim) / 2);
    ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);

    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error(`Failed to encode ${size}x${size} PNG`));
        return;
      }
      resolve({ blob, url: URL.createObjectURL(blob) });
    }, 'image/png');
  });
}

export const FaviconPreviewTool: React.FC = () => {
  const [siteTitle, setSiteTitle] = useState<string>('My Awesome Web App');
  const [exportsState, setExportsState] = useState<FaviconExports | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    return () => {
      if (exportsState) {
        URL.revokeObjectURL(exportsState.size16Url);
        URL.revokeObjectURL(exportsState.size32Url);
        URL.revokeObjectURL(exportsState.size48Url);
      }
    };
  }, [exportsState]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please upload a valid PNG, JPG, SVG, or WebP image.');
      return;
    }

    setErrorMsg(null);
    const srcUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = async () => {
      try {
        const [r16, r32, r48] = await Promise.all([
          renderResizedPng(img, 16),
          renderResizedPng(img, 32),
          renderResizedPng(img, 48),
        ]);
        URL.revokeObjectURL(srcUrl);
        setExportsState((prev) => {
          if (prev) {
            URL.revokeObjectURL(prev.size16Url);
            URL.revokeObjectURL(prev.size32Url);
            URL.revokeObjectURL(prev.size48Url);
          }
          return {
            fileName: file.name,
            size16Url: r16.url,
            size32Url: r32.url,
            size48Url: r48.url,
            blob16: r16.blob,
            blob32: r32.blob,
            blob48: r48.blob,
          };
        });
      } catch {
        URL.revokeObjectURL(srcUrl);
        setErrorMsg('Failed to resize favicon PNG sizes in Canvas.');
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(srcUrl);
      setErrorMsg('Could not decode the uploaded image.');
    };
    img.src = srcUrl;
  };

  const handleCopySnippet = async () => {
    const ok = await copyTextToClipboard(FAVICON_HTML_SNIPPET);
    if (ok) setCopied(true);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-indigo-600" />
            Favicon Live Preview & Multi-Size PNG Exporter (16 / 32 / 48)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload your logo to inspect real Canvas-resized 16×16, 32×32, and 48×48 favicons in browser-tab and bookmark bar mocks, then download PNGs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <label
            htmlFor="fav-upload"
            className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-5 cursor-pointer hover:bg-indigo-50 transition-colors"
          >
            <Upload className="w-6 h-6 text-indigo-600 mb-1.5" />
            <span className="text-sm font-bold text-indigo-900">
              {exportsState ? `Loaded: ${exportsState.fileName}` : 'Upload Logo / Icon Image'}
            </span>
            <span className="text-xs text-slate-500 mt-0.5">PNG, JPG, WebP, or SVG — stays in browser</span>
            <input
              id="fav-upload"
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="sr-only"
            />
          </label>

          <div>
            <label htmlFor="fav-title" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Mock Browser Tab & Bookmark Title
            </label>
            <input
              id="fav-title"
              type="text"
              value={siteTitle}
              onChange={(e) => setSiteTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {errorMsg}
          </div>
        )}

        {/* Browser Tab + Bookmark Bar Mock */}
        <div className="rounded-2xl border border-slate-300 overflow-hidden bg-slate-200">
          {/* Tab Strip */}
          <div className="px-3 pt-2.5 flex items-center gap-2 bg-slate-200">
            <div className="flex gap-1.5 mr-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
            </div>
            <div className="bg-white rounded-t-xl px-3.5 py-2 flex items-center gap-2 shadow-sm max-w-xs">
              {exportsState ? (
                <img src={exportsState.size16Url} alt="16x16 tab favicon" className="w-4 h-4 shrink-0" />
              ) : (
                <Globe className="w-4 h-4 text-indigo-600 shrink-0" />
              )}
              <span className="text-xs font-semibold text-slate-800 truncate">
                {siteTitle || 'My Website'}
              </span>
            </div>
            <div className="px-3 py-2 text-xs text-slate-500 hidden sm:block">New Tab</div>
          </div>

          {/* Address + Bookmark Bar */}
          <div className="bg-white px-4 py-2.5 border-b border-slate-200 flex items-center gap-2 text-xs text-slate-500">
            <span className="rounded-full bg-slate-100 px-3 py-1 flex-1 font-mono truncate">
              https://example.com
            </span>
          </div>
          <div className="bg-slate-50 px-4 py-2 flex flex-wrap items-center gap-4 text-xs text-slate-700">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              {exportsState ? (
                <img src={exportsState.size16Url} alt="16x16 bookmark favicon" className="w-4 h-4" />
              ) : (
                <Bookmark className="w-3.5 h-3.5 text-indigo-600" />
              )}
              {siteTitle || 'My Website'}
            </span>
            <span className="text-slate-400">|</span>
            <span className="text-slate-500">Bookmark Bar Preview (16×16)</span>
          </div>
        </div>

        {/* 16 / 32 / 48 Size Cards + Downloads */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { size: 16, url: exportsState?.size16Url, blob: exportsState?.blob16, desc: 'Browser Tabs & Bookmarks' },
            { size: 32, url: exportsState?.size32Url, blob: exportsState?.blob32, desc: 'Retina Tabs & Taskbar' },
            { size: 48, url: exportsState?.size48Url, blob: exportsState?.blob48, desc: 'Desktop Shortcuts & Search' },
          ].map((item) => (
            <div
              key={item.size}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col items-center justify-between gap-3 text-center"
            >
              <div>
                <p className="text-sm font-extrabold text-slate-900">
                  {item.size} × {item.size} px
                </p>
                <p className="text-xs text-slate-500">{item.desc}</p>
              </div>
              <div className="w-16 h-16 rounded-xl border border-slate-200 bg-white flex items-center justify-center">
                {item.url ? (
                  <img
                    src={item.url}
                    alt={`Favicon ${item.size}x${item.size}`}
                    width={item.size}
                    height={item.size}
                  />
                ) : (
                  <Globe className="w-6 h-6 text-slate-300" />
                )}
              </div>
              <button
                type="button"
                disabled={!item.blob}
                onClick={() => item.blob && downloadBlobFile(`favicon-${item.size}x${item.size}.png`, item.blob)}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5" />
                Download {item.size}×{item.size} PNG
              </button>
            </div>
          ))}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold uppercase text-slate-600">HTML Link Tag Snippet</span>
            <button
              type="button"
              onClick={handleCopySnippet}
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:underline"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied HTML Snippet' : 'Copy HTML Snippet'}
            </button>
          </div>
          <pre className="whitespace-pre-wrap font-mono text-xs bg-slate-900 text-sky-300 rounded-xl p-4 overflow-x-auto">
            {FAVICON_HTML_SNIPPET}
          </pre>
        </div>
      </div>
    </div>
  );
};
