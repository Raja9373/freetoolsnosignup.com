import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Upload,
  Download,
  Copy,
  Check,
  RotateCcw,
  ShieldCheck,
  Play,
  Square,
  VolumeX,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import type { LangCode, UIStrings } from '../i18n';
import {
  getToolsByStudio,
  getLocalizedToolName,
  getLocalizedToolDesc,
  type StudioTool,
} from '../toolsCatalog';
import { ToolIcon } from '../components/ToolIcon';

interface ToolWorkspacePageProps {
  tool: StudioTool;
  lang: LangCode;
  t: UIStrings;
  onNavigate: (path: string) => void;
}

export const ToolWorkspacePage: React.FC<ToolWorkspacePageProps> = ({
  tool,
  lang,
  t,
  onNavigate,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Text / form states
  const [textInput, setTextInput] = useState('');
  const [secondaryText, setSecondaryText] = useState('');
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('standard');
  const [caseMode, setCaseMode] = useState('title');
  const [domain, setDomain] = useState('https://freetoolsnosignup.com');
  const [pageTitle, setPageTitle] = useState('');
  const [metaDesc, setMetaDesc] = useState('');
  const [keywords, setKeywords] = useState('');
  const [count, setCount] = useState(3);
  const [passwordLength, setPasswordLength] = useState(18);
  const [includeUpper, setIncludeUpper] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [disallowPaths, setDisallowPaths] = useState('/admin/\n/private/');
  const [sitemapUrl, setSitemapUrl] = useState('https://freetoolsnosignup.com/sitemap.xml');

  // PDF & Media options
  const [angle, setAngle] = useState(90);
  const [pageSpec, setPageSpec] = useState('1');
  const [textOverlay, setTextOverlay] = useState('Approved — freetoolsnosignup.com');
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [signatureText, setSignatureText] = useState('Your Name');
  const [pageNumberPos, setPageNumberPos] = useState<'bottom-center' | 'bottom-right' | 'top-right'>('bottom-center');
  const [topText, setTopText] = useState('WHEN IT WORKS');
  const [bottomText, setBottomText] = useState('WITHOUT SIGNUP');
  const [gifWidth, setGifWidth] = useState(360);
  const [gifHeight, setGifHeight] = useState(270);
  const [gifFps, setGifFps] = useState(8);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(4);
  const [speed, setSpeed] = useState(1.5);
  const [cropMode, setCropMode] = useState<'square' | 'landscape' | 'portrait'>('square');
  const [filter, setFilter] = useState<'none' | 'grayscale' | 'bright' | 'contrast' | 'warm'>('contrast');

  // Execution & Output states
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [outputText, setOutputText] = useState<string>('');
  const [metrics, setMetrics] = useState<{ label: string; value: string }[]>([]);
  const [downloadBlob, setDownloadBlob] = useState<Blob | null>(null);
  const [downloadFilename, setDownloadFilename] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewKind, setPreviewKind] = useState<'image' | 'video' | 'audio' | null>(null);
  const [copied, setCopied] = useState(false);

  // Screen Recorder state
  const [isRecording, setIsRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const revokePreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
  };

  useEffect(() => {
    // Reset cleanly when switching tools
    setFiles([]);
    setError(null);
    setSummary(null);
    setOutputText('');
    setMetrics([]);
    setDownloadBlob(null);
    setDownloadFilename('');
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setPreviewKind(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
      }
    };
  }, [tool.slug]);

  const handleReset = () => {
    revokePreview();
    setFiles([]);
    setTextInput('');
    setSecondaryText('');
    setError(null);
    setSummary(null);
    setOutputText('');
    setMetrics([]);
    setDownloadBlob(null);
    setDownloadFilename('');
    setPreviewUrl(null);
    setPreviewKind(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const handleFilesSelected = (incoming: FileList | null) => {
    if (!incoming || !incoming.length) return;
    const list = Array.from(incoming);
    setFiles(tool.multiple ? [...files, ...list] : [list[0]]);
    setError(null);
  };

  const handleProcess = async () => {
    setError(null);
    setIsProcessing(true);
    try {
      if (tool.studio === 'pdf') {
        const { runPdfTool } = await import('../engines/pdfEngine');
        const res = await runPdfTool(tool.slug, files, {
          angle,
          pageSpec,
          textOverlay,
          watermarkText,
          signatureText,
          passwordNote: textOverlay,
          pageNumberPos,
        });
        revokePreview();
        setDownloadBlob(res.blob);
        setDownloadFilename(res.filename);
        setSummary(res.summary);
        setOutputText(res.previewText || '');
        if (res.previewImageUrl) {
          setPreviewUrl(res.previewImageUrl);
          setPreviewKind('image');
        } else {
          setPreviewUrl(null);
          setPreviewKind(null);
        }
      } else if (tool.studio === 'writing') {
        const { runWritingTool } = await import('../engines/writingEngine');
        const res = runWritingTool(tool.slug, {
          text: textInput,
          secondaryText,
          topic,
          tone,
          caseMode,
          domain,
          pageTitle,
          metaDesc,
          keywords,
          count,
          passwordLength,
          includeUpper,
          includeNumbers,
          includeSymbols,
          disallowPaths,
          sitemapUrl,
        });
        setOutputText(res.outputText);
        setMetrics(res.metrics || []);
        setSummary(res.summary);
        if (res.downloadFilename) {
          const blob = new Blob([res.outputText], { type: res.downloadMime || 'text/plain;charset=utf-8' });
          setDownloadBlob(blob);
          setDownloadFilename(res.downloadFilename);
        } else {
          setDownloadBlob(new Blob([res.outputText], { type: 'text/plain;charset=utf-8' }));
          setDownloadFilename(`${tool.slug}-output.txt`);
        }
      } else {
        const { runGifVideoTool } = await import('../engines/gifVideoEngine');
        const res = await runGifVideoTool(tool.slug, files, {
          width: gifWidth,
          height: gifHeight,
          fps: gifFps,
          startSec,
          endSec,
          topText,
          bottomText,
          speed,
          angle,
          cropMode,
          filter,
        });
        revokePreview();
        setDownloadBlob(res.blob);
        setDownloadFilename(res.filename);
        setPreviewUrl(res.previewUrl);
        setPreviewKind(res.previewKind);
        setSummary(res.summary);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong while processing.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStartRecording = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: true,
      });
      streamRef.current = stream;
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType });
        revokePreview();
        const url = URL.createObjectURL(blob);
        setDownloadBlob(blob);
        setDownloadFilename(`screen-recording-${Date.now()}.webm`);
        setPreviewUrl(url);
        setPreviewKind('video');
        setSummary(`Recording ready (${(blob.size / (1024 * 1024)).toFixed(2)} MB).`);
        setIsRecording(false);
        stream.getTracks().forEach((tr) => tr.stop());
      };
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        if (recorder.state !== 'inactive') recorder.stop();
      });
      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setError('Screen recording permission was canceled or is unavailable in this browser window.');
    }
  };

  const handleStopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const handleDownload = () => {
    if (!downloadBlob) return;
    const url = URL.createObjectURL(downloadBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = downloadFilename || `${tool.slug}-result`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopy = async () => {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Clipboard copy was blocked by the browser.');
    }
  };

  const studioPath =
    tool.studio === 'pdf'
      ? '/pdf-studio'
      : tool.studio === 'writing'
      ? '/writing-studio'
      : '/gif-studio';

  const accentBtn =
    tool.studio === 'pdf'
      ? 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white'
      : tool.studio === 'writing'
      ? 'bg-[#C9A227] hover:bg-[#B28D1C] text-[#0A1633]'
      : 'bg-[#7C3AED] hover:bg-[#6D28D9] text-white';

  const iconBg =
    tool.studio === 'pdf'
      ? 'bg-[#1D4ED8]/10 text-[#1D4ED8]'
      : tool.studio === 'writing'
      ? 'bg-[#C9A227]/15 text-[#9A7812]'
      : 'bg-[#7C3AED]/10 text-[#7C3AED]';

  const relatedTools = getToolsByStudio(tool.studio)
    .filter((item) => item.slug !== tool.slug)
    .slice(0, 6);

  return (
    <main className="flex-1">
      {/* Compact Tool Header */}
      <section className="bg-[#0A1633] text-white border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <button
              type="button"
              onClick={() => onNavigate(studioPath)}
              className="inline-flex items-center gap-2 text-white/75 hover:text-[#C9A227] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.studios[tool.studio].title}</span>
            </button>
            <span className="text-xs font-semibold text-[#E5C158]">{t.freeBadge}</span>
          </div>

          <div className="mt-5 flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/10 text-white flex items-center justify-center shrink-0">
              <ToolIcon name={tool.icon} className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                {getLocalizedToolName(tool, lang)}
              </h1>
              <p className="mt-1.5 text-sm sm:text-base text-white/75">
                {getLocalizedToolDesc(tool, lang)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Tool Card */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
          {/* SCREEN RECORDER MODE */}
          {tool.inputMode === 'recorder' && (
            <div className="text-center py-8 px-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 space-y-5">
              <div className={`w-14 h-14 mx-auto rounded-xl flex items-center justify-center ${iconBg}`}>
                <ToolIcon name={tool.icon} className="w-7 h-7" />
              </div>
              <p className="text-sm text-[#0A1633]/75 max-w-md mx-auto">
                Click Start Recording to select a screen, window, or browser tab. Recording stays 100% in your browser memory.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={handleStartRecording}
                    className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm cursor-pointer transition-colors ${accentBtn}`}
                  >
                    <Play className="w-4 h-4" />
                    <span>Start Recording</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStopRecording}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-red-600 hover:bg-red-700 text-white cursor-pointer transition-colors"
                  >
                    <Square className="w-4 h-4" />
                    <span>Stop Recording</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* FILE UPLOAD MODE (PDF & GIF/VIDEO) */}
          {(tool.inputMode === 'file' || tool.inputMode === 'files') && (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept={tool.accept}
                multiple={Boolean(tool.multiple)}
                onChange={(e) => handleFilesSelected(e.target.files)}
                className="hidden"
              />
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFilesSelected(e.dataTransfer.files);
                }}
                className={`rounded-xl border-2 border-dashed p-8 sm:p-10 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-[#C9A227] bg-[#FAF8F3]'
                    : 'border-[#0A1633]/20 bg-[#FAF8F3]/60 hover:border-[#0A1633]/40'
                }`}
              >
                <div className={`w-12 h-12 mx-auto rounded-xl flex items-center justify-center ${iconBg}`}>
                  <Upload className="w-6 h-6" />
                </div>
                <p className="mt-4 font-display font-bold text-base text-[#0A1633]">
                  {t.uploadTitle}
                </p>
                <p className="mt-1 text-xs sm:text-sm text-[#0A1633]/60">{t.uploadSubtitle}</p>
                <span className="mt-4 inline-block px-5 py-2.5 rounded-lg bg-[#0A1633] text-white text-xs sm:text-sm font-semibold">
                  {t.browseFiles}
                </span>
              </div>

              {files.length > 0 && (
                <div className="mt-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#0A1633]/70 mb-2">
                    <span>
                      {t.selectedFiles} ({files.length})
                    </span>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="text-[#0A1633]/60 hover:text-[#0A1633] cursor-pointer"
                    >
                      {t.resetButton}
                    </button>
                  </div>
                  <ul className="space-y-1.5 text-sm text-[#0A1633]">
                    {files.map((f, idx) => (
                      <li key={`${f.name}-${idx}`} className="flex items-center justify-between gap-2">
                        <span className="truncate font-medium">{f.name}</span>
                        <span className="text-xs text-[#0A1633]/55 tabular-nums shrink-0">
                          {(f.size / 1024).toFixed(1)} KB
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Contextual PDF / Media Options */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(tool.slug === 'rotate-pdf' || tool.slug === 'video-rotator') && (
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Rotation Angle</span>
                    <select
                      value={angle}
                      onChange={(e) => setAngle(Number(e.target.value))}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    >
                      <option value={90}>90° Clockwise</option>
                      <option value={180}>180° Flip</option>
                      <option value={270}>270° Counter-Clockwise</option>
                    </select>
                  </label>
                )}

                {(tool.slug === 'delete-pages' || tool.slug === 'extract-pages') && (
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">Page Numbers (e.g. 1, 3-5)</span>
                    <input
                      type="text"
                      value={pageSpec}
                      onChange={(e) => setPageSpec(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      placeholder="1, 2-3"
                    />
                  </label>
                )}

                {(tool.slug === 'edit-pdf' || tool.slug === 'protect-pdf') && (
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">
                      {tool.slug === 'edit-pdf' ? 'Text Note to Add' : 'Protection Stamp / Access Label'}
                    </span>
                    <input
                      type="text"
                      value={textOverlay}
                      onChange={(e) => setTextOverlay(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                )}

                {tool.slug === 'watermark-pdf' && (
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">Watermark Text</span>
                    <input
                      type="text"
                      value={watermarkText}
                      onChange={(e) => setWatermarkText(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                )}

                {tool.slug === 'sign-pdf' && (
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">Signature Name</span>
                    <input
                      type="text"
                      value={signatureText}
                      onChange={(e) => setSignatureText(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                )}

                {tool.slug === 'add-page-numbers' && (
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Position</span>
                    <select
                      value={pageNumberPos}
                      onChange={(e) => setPageNumberPos(e.target.value as 'bottom-center' | 'bottom-right' | 'top-right')}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    >
                      <option value="bottom-center">Bottom Center</option>
                      <option value="bottom-right">Bottom Right</option>
                      <option value="top-right">Top Right</option>
                    </select>
                  </label>
                )}

                {(tool.slug === 'video-to-gif' || tool.slug === 'mp4-to-gif' || tool.slug === 'video-trimmer') && (
                  <>
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Start Time (seconds)</span>
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={startSec}
                        onChange={(e) => setStartSec(Number(e.target.value))}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">End Time (seconds)</span>
                      <input
                        type="number"
                        min={0.5}
                        step={0.5}
                        value={endSec}
                        onChange={(e) => setEndSec(Number(e.target.value))}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                      />
                    </label>
                  </>
                )}

                {(tool.slug === 'video-to-gif' || tool.slug === 'mp4-to-gif' || tool.slug === 'gif-maker') && (
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Frame Rate (FPS)</span>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={gifFps}
                      onChange={(e) => setGifFps(Number(e.target.value))}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                    />
                  </label>
                )}

                {tool.slug === 'gif-resize' && (
                  <>
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Target Width (px)</span>
                      <input
                        type="number"
                        min={64}
                        max={800}
                        value={gifWidth}
                        onChange={(e) => setGifWidth(Number(e.target.value))}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Target Height (px)</span>
                      <input
                        type="number"
                        min={64}
                        max={800}
                        value={gifHeight}
                        onChange={(e) => setGifHeight(Number(e.target.value))}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                      />
                    </label>
                  </>
                )}

                {tool.slug === 'gif-crop' && (
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Crop Aspect</span>
                    <select
                      value={cropMode}
                      onChange={(e) => setCropMode(e.target.value as 'square' | 'landscape' | 'portrait')}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    >
                      <option value="square">Square (1:1)</option>
                      <option value="landscape">Widescreen (16:9)</option>
                      <option value="portrait">Vertical (9:16)</option>
                    </select>
                  </label>
                )}

                {tool.slug === 'gif-editor' && (
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Color Style</span>
                    <select
                      value={filter}
                      onChange={(e) => setFilter(e.target.value as 'none' | 'grayscale' | 'bright' | 'contrast' | 'warm')}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    >
                      <option value="contrast">High Contrast</option>
                      <option value="bright">Brighter</option>
                      <option value="warm">Warm Vintage</option>
                      <option value="grayscale">Black & White</option>
                      <option value="none">Original</option>
                    </select>
                  </label>
                )}

                {tool.slug === 'gif-speed-changer' && (
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Playback Speed ({speed}x)</span>
                    <input
                      type="range"
                      min={0.25}
                      max={3}
                      step={0.25}
                      value={speed}
                      onChange={(e) => setSpeed(Number(e.target.value))}
                      className="mt-2 w-full accent-[#7C3AED]"
                    />
                  </label>
                )}

                {(tool.slug === 'meme-generator' || tool.slug === 'add-text-to-gif') && (
                  <>
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Top Caption</span>
                      <input
                        type="text"
                        value={topText}
                        onChange={(e) => setTopText(e.target.value)}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Bottom Caption</span>
                      <input
                        type="text"
                        value={bottomText}
                        onChange={(e) => setBottomText(e.target.value)}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      />
                    </label>
                  </>
                )}

                {tool.slug === 'video-to-webp' && (
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Capture Timestamp (seconds)</span>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={startSec}
                      onChange={(e) => setStartSec(Number(e.target.value))}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                    />
                  </label>
                )}
              </div>
            </div>
          )}

          {/* TEXT & FORM MODES (WRITING & SEO STUDIO) */}
          {(tool.inputMode === 'text' || tool.inputMode === 'form') && (
            <div className="space-y-4">
              {tool.slug === 'password-generator' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">Password Length: {passwordLength}</span>
                    <input
                      type="range"
                      min={8}
                      max={64}
                      value={passwordLength}
                      onChange={(e) => setPasswordLength(Number(e.target.value))}
                      className="mt-2 w-full accent-[#C9A227]"
                    />
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-[#0A1633]">
                    <input type="checkbox" checked={includeUpper} onChange={(e) => setIncludeUpper(e.target.checked)} />
                    <span>Uppercase (A-Z)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-[#0A1633]">
                    <input type="checkbox" checked={includeNumbers} onChange={(e) => setIncludeNumbers(e.target.checked)} />
                    <span>Numbers (0-9)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-[#0A1633]">
                    <input type="checkbox" checked={includeSymbols} onChange={(e) => setIncludeSymbols(e.target.checked)} />
                    <span>Symbols (!@#$)</span>
                  </label>
                </div>
              )}

              {tool.slug === 'lorem-ipsum-generator' && (
                <label className="block text-sm">
                  <span className="font-semibold text-[#0A1633]">Number of Paragraphs</span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={count}
                    onChange={(e) => setCount(Number(e.target.value))}
                    className="mt-1.5 w-32 h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                  />
                </label>
              )}

              {(tool.slug === 'ai-writer' || tool.slug === 'youtube-title-generator' || tool.slug === 'hashtag-generator') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">Topic or Main Keyword</span>
                    <input
                      type="text"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="e.g. Remote work productivity tips"
                      className="mt-1.5 w-full h-11 px-3.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  {tool.slug === 'ai-writer' && (
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Writing Tone</span>
                      <select
                        value={tone}
                        onChange={(e) => setTone(e.target.value)}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      >
                        <option value="Professional">Professional</option>
                        <option value="Friendly">Friendly</option>
                        <option value="Concise">Concise</option>
                      </select>
                    </label>
                  )}
                </div>
              )}

              {(tool.slug === 'meta-tag-generator' || tool.slug === 'seo-score-checker') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">Page Title</span>
                    <input
                      type="text"
                      value={pageTitle}
                      onChange={(e) => setPageTitle(e.target.value)}
                      placeholder="Free PDF & Writing Tools — No Signup"
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">Meta Description</span>
                    <textarea
                      rows={2}
                      value={metaDesc}
                      onChange={(e) => setMetaDesc(e.target.value)}
                      placeholder="Describe your page in 120–160 characters..."
                      className="mt-1.5 w-full p-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Focus Keywords</span>
                    <input
                      type="text"
                      value={keywords}
                      onChange={(e) => setKeywords(e.target.value)}
                      placeholder="pdf tools, free online"
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  {tool.slug === 'meta-tag-generator' && (
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Canonical URL</span>
                      <input
                        type="url"
                        value={domain}
                        onChange={(e) => setDomain(e.target.value)}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      />
                    </label>
                  )}
                </div>
              )}

              {tool.slug === 'robots-txt-generator' && (
                <div className="grid grid-cols-1 gap-4">
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Sitemap URL</span>
                    <input
                      type="url"
                      value={sitemapUrl}
                      onChange={(e) => setSitemapUrl(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Disallowed Paths (one per line)</span>
                    <textarea
                      rows={3}
                      value={disallowPaths}
                      onChange={(e) => setDisallowPaths(e.target.value)}
                      className="mt-1.5 w-full p-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-mono"
                    />
                  </label>
                </div>
              )}

              {tool.slug === 'domain-authority-checker' && (
                <label className="block text-sm">
                  <span className="font-semibold text-[#0A1633]">Website Domain or URL</span>
                  <input
                    type="text"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    placeholder="https://freetoolsnosignup.com"
                    className="mt-1.5 w-full h-11 px-3.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                  />
                </label>
              )}

              {tool.slug === 'paraphrase-tool' && (
                <div className="flex flex-wrap gap-2">
                  {(['standard', 'formal', 'simple'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setTone(m)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer border ${
                        tone === m
                          ? 'bg-[#0A1633] text-white border-[#0A1633]'
                          : 'bg-white text-[#0A1633]/75 border-[#0A1633]/15'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              )}

              {tool.slug === 'case-converter' && (
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'upper', label: 'UPPERCASE' },
                    { id: 'lower', label: 'lowercase' },
                    { id: 'title', label: 'Title Case' },
                    { id: 'sentence', label: 'Sentence case' },
                    { id: 'camel', label: 'camelCase' },
                    { id: 'snake', label: 'snake_case' },
                    { id: 'kebab', label: 'kebab-case' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setCaseMode(m.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border ${
                        caseMode === m.id
                          ? 'bg-[#0A1633] text-white border-[#0A1633]'
                          : 'bg-white text-[#0A1633]/75 border-[#0A1633]/15'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              )}

              {tool.slug === 'text-to-speech' && (
                <div className="flex items-center gap-4">
                  <label className="text-sm font-semibold text-[#0A1633]">
                    Speed: {count === 3 ? 1 : count}x
                  </label>
                  <input
                    type="range"
                    min={0.5}
                    max={2}
                    step={0.25}
                    value={count === 3 ? 1 : count}
                    onChange={(e) => setCount(Number(e.target.value))}
                    className="w-40 accent-[#C9A227]"
                  />
                  <button
                    type="button"
                    onClick={() => window.speechSynthesis?.cancel()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#0A1633]/20 text-[#0A1633] cursor-pointer"
                  >
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>Stop</span>
                  </button>
                </div>
              )}

              {(tool.inputMode === 'text' || tool.slug === 'seo-score-checker') && (
                <label className="block text-sm">
                  <span className="font-semibold text-[#0A1633]">
                    {tool.slug === 'sitemap-generator'
                      ? 'Page URLs (one full https:// URL per line)'
                      : tool.slug === 'backlink-checker'
                      ? 'Paste Page HTML or URLs to Audit'
                      : 'Input Text'}
                  </span>
                  <textarea
                    rows={6}
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder={
                      tool.slug === 'sitemap-generator'
                        ? 'https://freetoolsnosignup.com/\nhttps://freetoolsnosignup.com/pdf-studio'
                        : 'Paste or type your content here...'
                    }
                    className="mt-1.5 w-full p-3.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/40 focus:bg-white text-sm leading-relaxed"
                  />
                </label>
              )}

              {tool.slug === 'plagiarism-checker' && (
                <label className="block text-sm">
                  <span className="font-semibold text-[#0A1633]">
                    Optional Reference Source (compare overlap between two texts)
                  </span>
                  <textarea
                    rows={4}
                    value={secondaryText}
                    onChange={(e) => setSecondaryText(e.target.value)}
                    placeholder="Paste a source article here to check shared phrases..."
                    className="mt-1.5 w-full p-3.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3]/40 focus:bg-white text-sm"
                  />
                </label>
              )}
            </div>
          )}

          {/* Action Row */}
          {tool.inputMode !== 'recorder' && (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                disabled={isProcessing}
                onClick={handleProcess}
                className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60 ${accentBtn}`}
              >
                {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isProcessing ? t.processingButton : t.processButton}</span>
              </button>

              {downloadBlob && (
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm bg-[#0A1633] hover:bg-[#13254D] text-white transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{t.downloadButton}</span>
                </button>
              )}

              {outputText && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm border border-[#0A1633]/20 hover:bg-[#FAF8F3] text-[#0A1633] transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? t.copiedLabel : t.copyButton}</span>
                </button>
              )}

              {(files.length > 0 || outputText || downloadBlob) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-sm text-[#0A1633]/65 hover:text-[#0A1633] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t.resetButton}</span>
                </button>
              )}
            </div>
          )}

          {/* Error Notice */}
          {error && (
            <div className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Result Summary, Metrics, Preview & Output */}
          {(summary || metrics.length > 0 || previewUrl || outputText) && (
            <div className="pt-5 border-t border-[#0A1633]/10 space-y-4">
              {summary && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[#0A1633]">{summary}</p>
                  {downloadBlob && tool.inputMode === 'recorder' && (
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm bg-[#0A1633] text-white cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>{t.downloadButton}</span>
                    </button>
                  )}
                </div>
              )}

              {metrics.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {metrics.map((m) => (
                    <div
                      key={m.label}
                      className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10"
                    >
                      <div className="text-xs text-[#0A1633]/60">{m.label}</div>
                      <div className="mt-1 font-display font-bold text-lg text-[#0A1633] tabular-nums">
                        {m.value}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {previewUrl && previewKind === 'image' && (
                <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 p-4 flex justify-center">
                  <img
                    src={previewUrl}
                    alt={`${tool.name} output preview`}
                    className="max-h-96 rounded-lg object-contain"
                  />
                </div>
              )}

              {previewUrl && previewKind === 'video' && (
                <div className="rounded-xl bg-[#0A1633] p-3">
                  <video src={previewUrl} controls className="w-full max-h-96 rounded-lg" />
                </div>
              )}

              {previewUrl && previewKind === 'audio' && (
                <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 p-4">
                  <audio src={previewUrl} controls className="w-full" />
                </div>
              )}

              {outputText && (
                <pre className="p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 text-xs sm:text-sm font-mono text-[#0A1633] whitespace-pre-wrap break-words max-h-96 overflow-y-auto">
                  {outputText}
                </pre>
              )}
            </div>
          )}

          {/* Mandatory Privacy Line */}
          <div className="pt-4 border-t border-[#0A1633]/10 flex items-center gap-2 text-xs text-[#0A1633]/65">
            <ShieldCheck className="w-4 h-4 text-[#0A1633] shrink-0" />
            <span>{t.privacyNote}</span>
          </div>
        </div>

        {/* Related Tools in Same Studio */}
        <div className="mt-10">
          <h2 className="font-display font-bold text-lg text-[#0A1633] mb-4">
            {t.studios[tool.studio].title}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {relatedTools.map((rt) => (
              <a
                key={rt.slug}
                href={`/tool/${rt.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/tool/${rt.slug}`);
                }}
                className="bg-white rounded-xl border border-[#0A1633]/10 hover:border-[#0A1633]/35 p-4 flex items-center gap-3 transition-colors"
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}>
                  <ToolIcon name={rt.icon} className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#0A1633] truncate">
                    {getLocalizedToolName(rt, lang)}
                  </div>
                  <div className="text-xs text-[#0A1633]/60 truncate">
                    {getLocalizedToolDesc(rt, lang)}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};
