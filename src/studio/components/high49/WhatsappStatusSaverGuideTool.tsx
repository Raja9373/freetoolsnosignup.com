import React, { useEffect, useState } from 'react';
import { BookOpen, Check, Copy, Download, ShieldCheck, Smartphone, Upload } from 'lucide-react';
import { copyTextToClipboard, downloadBlobFile, downloadTextFile } from './high49Export';

type Platform = 'android' | 'iphone';

const ANDROID_STEPS = [
  'Open WhatsApp and tap Updates → My Status to verify your own posted status.',
  'Open your phone’s built-in Files or My Files app and enable "Show hidden system files" in Settings.',
  'Navigate to Internal Storage → Android → media → com.whatsapp → WhatsApp → Media → .Statuses (or DCIM/Camera for your original recording).',
  'Copy your own photo or video into your Downloads or Pictures folder so it stays permanently after 24 hours.',
  'Optionally use the Own File Renamer below to give your personal file a clean, date-stamped name.',
];

const IPHONE_STEPS = [
  'Your original status photos and videos remain saved in the Apple Photos app unless manually deleted.',
  'Open WhatsApp → Updates → My Status → tap the three dots (...) next to your own status update.',
  'Tap Share or Save to store a copy back to your iPhone Photos Library or iCloud Drive (Files app).',
  'To keep an organized archive, select your own file in the Own File Renamer below and save a cleanly named copy.',
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const WhatsappStatusSaverGuideTool: React.FC = () => {
  const [platform, setPlatform] = useState<Platform>('android');
  const [ownFile, setOwnFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [customName, setCustomName] = useState<string>('my-whatsapp-status-backup');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const activeSteps = platform === 'android' ? ANDROID_STEPS : IPHONE_STEPS;

  const guideText = [
    `How to Save Your Own WhatsApp Status (${platform === 'android' ? 'Android' : 'iPhone / iOS'})`,
    'Note: For backing up your own personal media only — never download another person’s status without permission.',
    '',
    ...activeSteps.map((s, i) => `${i + 1}. ${s}`),
  ].join('\n');

  const handleOwnFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOwnFile(file);
    const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-');
    setCustomName(baseName || 'my-status-backup');
    const url = URL.createObjectURL(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
  };

  const handleDownloadOwnFile = () => {
    if (!ownFile) return;
    const extMatch = ownFile.name.match(/(\.[a-zA-Z0-9]+)$/);
    const ext = extMatch ? extMatch[1] : '';
    const safeName = (customName.trim().replace(/[^a-zA-Z0-9._-]+/g, '-') || 'my-status-backup').replace(/\.+$/, '');
    downloadBlobFile(`${safeName}${ext}`, ownFile);
  };

  const handleCopyGuide = async () => {
    if (await copyTextToClipboard(guideText)) setCopied(true);
  };

  const handleDownloadGuide = () => {
    downloadTextFile(`save-own-whatsapp-status-${platform}.txt`, guideText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            WhatsApp Status Saver Guide & Own File Backup Tool
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Step-by-step instructions to back up your own WhatsApp Status on Android and iPhone, plus a local browser renamer for your personal files.
          </p>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            <strong>Privacy & Policy Notice:</strong> This guide and file organizer is strictly for saving and renaming <strong>your own</strong> status media. It does not access WhatsApp servers or download other people’s statuses.
          </span>
        </div>

        {/* Platform Guide */}
        <div className="space-y-3">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => {
                setPlatform('android');
                setCopied(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                platform === 'android'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Android Steps
            </button>
            <button
              type="button"
              onClick={() => {
                setPlatform('iphone');
                setCopied(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                platform === 'iphone'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              iPhone / iOS Steps
            </button>
          </div>

          <ol className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4" data-testid="wssg-steps">
            {activeSteps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-800">
                <span className="shrink-0 inline-flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-bold text-white mt-0.5">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleCopyGuide}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied Guide' : 'Copy Guide Steps'}
            </button>
            <button
              type="button"
              onClick={handleDownloadGuide}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Download className="w-4 h-4" />
              Download Guide .txt
            </button>
          </div>
        </div>

        {/* Own File Uploader / Renamer */}
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Save & Rename Your Own Status File (Local Browser Tool)
          </h3>

          <label
            htmlFor="wssg-file"
            className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-indigo-300 bg-white p-5 text-center cursor-pointer hover:border-indigo-500 transition-colors"
          >
            <Upload className="w-5 h-5 text-indigo-600 mb-1" />
            <span className="text-xs font-semibold text-slate-800">
              {ownFile ? `${ownFile.name} (${formatBytes(ownFile.size)})` : 'Select your own photo or video file to rename & save'}
            </span>
            <input
              id="wssg-file"
              type="file"
              accept="image/*,video/*"
              onChange={handleOwnFileSelect}
              className="sr-only"
            />
          </label>

          {ownFile && previewUrl && (
            <div className="flex justify-center rounded-lg border border-slate-200 bg-white p-2">
              {ownFile.type.startsWith('video/') ? (
                <video src={previewUrl} controls className="max-h-48 rounded" />
              ) : (
                <img src={previewUrl} alt="Own status preview" className="max-h-48 object-contain rounded" />
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div className="sm:col-span-2">
              <label htmlFor="wssg-name" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                New File Name (without extension)
              </label>
              <input
                id="wssg-name"
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleDownloadOwnFile}
              disabled={!ownFile}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Download Own File
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
