import React, { useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, Download, Image as ImageIcon, ShieldCheck } from 'lucide-react';
import { copyTextToClipboard, downloadBlobFile, downloadTextFile } from './high49Export';

const SAMPLE_URL = 'https://www.youtube.com/watch?v=jNQXAC9IVRw';

function extractYoutubeVideoId(raw: string): string | null {
  const input = raw.trim();
  if (!input) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return input;

  try {
    const normalized = input.startsWith('http://') || input.startsWith('https://') ? input : `https://${input}`;
    const url = new URL(normalized);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      const v = url.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;

      const parts = url.pathname.split('/').filter(Boolean);
      if ((parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live' || parts[0] === 'v') && parts[1]) {
        return /^[a-zA-Z0-9_-]{11}$/.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    // Fallback regex
  }

  const m = input.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

interface ThumbVariant {
  key: string;
  label: string;
  dimensions: string;
  url: string;
}

export const YoutubeThumbnailDownloaderTool: React.FC = () => {
  const [urlInput, setUrlInput] = useState<string>(SAMPLE_URL);
  const [copiedKey, setCopiedKey] = useState<string>('');
  const [downloadingKey, setDownloadingKey] = useState<string>('');

  const videoId = useMemo(() => extractYoutubeVideoId(urlInput), [urlInput]);

  const thumbnails = useMemo<ThumbVariant[]>(() => {
    if (!videoId) return [];
    return [
      {
        key: 'maxres',
        label: 'Max Resolution HD (maxresdefault)',
        dimensions: '1280 × 720',
        url: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
      },
      {
        key: 'hq',
        label: 'High Quality (hqdefault)',
        dimensions: '480 × 360',
        url: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      },
      {
        key: 'mq',
        label: 'Medium Quality (mqdefault)',
        dimensions: '320 × 180',
        url: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
      },
      {
        key: 'default',
        label: 'Standard Default (default)',
        dimensions: '120 × 90',
        url: `https://i.ytimg.com/vi/${videoId}/default.jpg`,
      },
    ];
  }, [videoId]);

  const handleCopy = async (key: string, text: string) => {
    if (await copyTextToClipboard(text)) setCopiedKey(key);
  };

  const handleDownloadImage = async (thumb: ThumbVariant) => {
    if (!videoId) return;
    setDownloadingKey(thumb.key);
    try {
      const response = await fetch(thumb.url, { mode: 'cors' });
      if (response.ok) {
        const blob = await response.blob();
        downloadBlobFile(`youtube-${videoId}-${thumb.key}.jpg`, blob);
        setDownloadingKey('');
        return;
      }
    } catch {
      // Fallback to direct anchor download attribute below
    }
    const a = document.createElement('a');
    a.href = thumb.url;
    a.download = `youtube-${videoId}-${thumb.key}.jpg`;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setDownloadingKey('');
  };

  const handleDownloadLinksTxt = () => {
    if (!videoId || thumbnails.length === 0) return;
    const content = [
      `YouTube Video ID: ${videoId}`,
      '',
      ...thumbnails.map((t) => `${t.label} (${t.dimensions}):\n${t.url}`),
    ].join('\n\n');
    downloadTextFile(`youtube-thumbnails-${videoId}.txt`, content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-indigo-600" />
            YouTube Thumbnail Downloader (HD / HQ / MQ / Default)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Paste any YouTube video or Shorts URL to extract the video ID and preview or download official thumbnail images via i.ytimg.com.
          </p>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
          <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
          <span>
            <strong>Thumbnails Only:</strong> This tool fetches public preview thumbnails only — it does not download YouTube videos or audio streams.
          </span>
        </div>

        <div>
          <label htmlFor="ytd-url" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            YouTube Video URL or 11-Character Video ID
          </label>
          <input
            id="ytd-url"
            type="text"
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              setCopiedKey('');
            }}
            placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
          {videoId ? (
            <p className="mt-1.5 text-xs text-emerald-700 font-semibold" data-testid="ytd-videoid">
              Extracted Video ID: <span className="font-mono">{videoId}</span>
            </p>
          ) : (
            <p className="mt-1.5 text-xs text-rose-600 font-medium flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4" />
              Enter a valid YouTube watch, Shorts, embed, or youtu.be link.
            </p>
          )}
        </div>

        {thumbnails.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="ytd-grid">
              {thumbnails.map((thumb) => (
                <div
                  key={thumb.key}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">{thumb.label}</span>
                    <span className="text-[11px] font-mono text-slate-500">{thumb.dimensions}</span>
                  </div>
                  <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-900 aspect-video flex items-center justify-center">
                    <img
                      src={thumb.url}
                      alt={`${thumb.label} thumbnail for ${videoId}`}
                      className="w-full h-full object-contain"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadImage(thumb)}
                      disabled={downloadingKey === thumb.key}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {downloadingKey === thumb.key ? 'Saving...' : 'Download JPG'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(thumb.key, thumb.url)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {copiedKey === thumb.key ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedKey === thumb.key ? 'Copied URL' : 'Copy URL'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() =>
                  handleCopy('all', thumbnails.map((t) => `${t.label}: ${t.url}`).join('\n'))
                }
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {copiedKey === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedKey === 'all' ? 'Copied All URLs' : 'Copy All Thumbnail URLs'}
              </button>
              <button
                type="button"
                onClick={handleDownloadLinksTxt}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Download className="w-4 h-4" />
                Download URLs .txt
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
