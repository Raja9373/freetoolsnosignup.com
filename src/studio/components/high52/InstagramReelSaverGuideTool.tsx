import React, { useEffect, useState } from 'react';
import { BookOpen, Check, Copy, Download, ShieldCheck, Upload } from 'lucide-react';
import { copyTextToClipboard, downloadBlobFile, downloadTextFile } from './high52Export';

const REEL_STEPS = [
  'Open Instagram and go to your own Profile tab, then open the Reels tab.',
  'Open your own published Reel, tap the three-dot menu (...) at the bottom right.',
  'Select "Save to camera roll" / "Download" (available for your own original public reels) or use "Manage -> Save" before posting.',
  'For Reels you saved inside your Instagram Drafts or Archive: open Your Activity -> Archived or Settings -> Account Center -> Download Your Information -> Reels.',
  'Once downloaded to your device, select your own video file below to rename and store an organized backup.',
];

const CHECKLIST_ITEMS = [
  'Verified this is my own original Reel or I have explicit creator permission',
  'Checked camera roll / Downloads folder for original unwatermarked export',
  'Backed up caption & hashtags separately before archiving',
  'Renamed personal file cleanly with date or campaign label',
];

export const InstagramReelSaverGuideTool: React.FC = () => {
  const [checked, setChecked] = useState<boolean[]>([false, false, false, false]);
  const [ownFile, setOwnFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [customName, setCustomName] = useState<string>('my-instagram-reel-backup');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const guideText = [
    'How to Save Your Own Instagram Reel (Official Steps)',
    'Policy Note: For saving your own original Reels only — do not download another creator’s content without permission.',
    '',
    'Steps:',
    ...REEL_STEPS.map((s, i) => `${i + 1}. ${s}`),
  ].join('\n');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOwnFile(file);
    const cleanBase = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-');
    setCustomName(cleanBase || 'my-reel-backup');
    const url = URL.createObjectURL(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
  };

  const handleDownloadOwnFile = () => {
    if (!ownFile) return;
    const extMatch = ownFile.name.match(/(\.[a-zA-Z0-9]+)$/);
    const ext = extMatch ? extMatch[1] : '.mp4';
    const safeName = (customName.trim().replace(/[^a-zA-Z0-9._-]+/g, '-') || 'my-reel-backup').replace(/\.+$/, '');
    downloadBlobFile(`${safeName}${ext}`, ownFile);
  };

  const handleCopy = async () => {
    if (await copyTextToClipboard(guideText)) setCopied(true);
  };

  const handleDownloadGuide = () => {
    downloadTextFile('save-own-instagram-reel-guide.txt', guideText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            Save Your Own Instagram Reel — Official Guide &amp; Backup Organizer
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Official steps to save and archive your own Instagram Reels, plus a local browser renamer for your personal video files.
          </p>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            <strong>Own Reels Only:</strong> This tool does not scrape or download other users&apos; Instagram Reels. It helps creators archive and organize their own videos.
          </span>
        </div>

        <ol className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4" data-testid="irsg-steps">
          {REEL_STEPS.map((step, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-slate-800">
              <span className="shrink-0 inline-flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-bold text-white mt-0.5">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
          <p className="text-xs font-bold uppercase text-slate-600">Creator Backup Checklist</p>
          {CHECKLIST_ITEMS.map((item, idx) => (
            <label key={idx} className="flex items-center gap-2 text-xs text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={checked[idx]}
                onChange={(e) =>
                  setChecked((prev) => prev.map((v, i) => (i === idx ? e.target.checked : v)))
                }
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              {item}
            </label>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Guide Steps' : 'Copy Guide Steps'}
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

        <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Rename &amp; Save Your Own Reel File</h3>
          <label
            htmlFor="irsg-upload"
            className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-indigo-300 bg-white p-4 text-center cursor-pointer hover:border-indigo-500 transition-colors"
          >
            <Upload className="w-5 h-5 text-indigo-600 mb-1" />
            <span className="text-xs font-semibold text-slate-800">
              {ownFile ? `Selected: ${ownFile.name}` : 'Select your own local MP4 / MOV reel file'}
            </span>
            <input
              id="irsg-upload"
              type="file"
              accept="video/*"
              onChange={handleFileSelect}
              className="sr-only"
            />
          </label>
          {previewUrl && <video src={previewUrl} controls className="w-full max-h-48 rounded-lg bg-slate-900" />}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div className="sm:col-span-2">
              <label htmlFor="irsg-name" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Archive File Name
              </label>
              <input
                id="irsg-name"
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
              Save Own File
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
