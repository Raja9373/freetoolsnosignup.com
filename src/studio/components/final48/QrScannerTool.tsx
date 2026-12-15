import React, { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  AlertCircle,
  Camera,
  CameraOff,
  Check,
  Copy,
  Download,
  ExternalLink,
  QrCode,
  Upload,
} from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './final48Export';

interface BarcodeDetectorLike {
  detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue: string; format?: string }>>;
}

interface BarcodeDetectorCtor {
  new (options?: { formats?: string[] }): BarcodeDetectorLike;
}

function getNativeQrDetector(): BarcodeDetectorLike | null {
  if (typeof window === 'undefined') return null;
  const ctor = (window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;
  if (!ctor) return null;
  try {
    return new ctor({ formats: ['qr_code'] });
  } catch {
    return null;
  }
}

function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value.trim());
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export const QrScannerTool: React.FC = () => {
  const [decodedText, setDecodedText] = useState<string>('');
  const [scanSource, setScanSource] = useState<string>('');
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string>('');
  const [uploadError, setUploadError] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const scanningBusyRef = useRef<boolean>(false);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const decodeCanvas = useCallback(async (canvas: HTMLCanvasElement): Promise<string | null> => {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx || canvas.width === 0 || canvas.height === 0) return null;

    // 1. Try native BarcodeDetector when available
    const detector = getNativeQrDetector();
    if (detector) {
      try {
        const results = await detector.detect(canvas);
        if (results.length > 0 && results[0].rawValue) {
          return results[0].rawValue;
        }
      } catch {
        // Fall through to jsQR
      }
    }

    // 2. Universal browser fallback via jsQR
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const qr = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: 'attemptBoth',
    });
    return qr ? qr.data : null;
  }, []);

  const startCamera = async () => {
    setCameraError('');
    setUploadError('');
    setCopied(false);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Camera API is unavailable in this browser or context. Please use the Upload QR Image option below.',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);

      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play();
      }

      const scanFrame = () => {
        const v = videoRef.current;
        const c = canvasRef.current;
        if (!streamRef.current || !v || !c) return;

        if (v.readyState >= 2 && v.videoWidth > 0 && v.videoHeight > 0 && !scanningBusyRef.current) {
          scanningBusyRef.current = true;
          c.width = v.videoWidth;
          c.height = v.videoHeight;
          const ctx = c.getContext('2d', { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(v, 0, 0, c.width, c.height);
            decodeCanvas(c)
              .then((found) => {
                scanningBusyRef.current = false;
                if (found) {
                  setDecodedText(found);
                  setScanSource('Live Camera');
                  stopCamera();
                } else if (streamRef.current) {
                  rafRef.current = requestAnimationFrame(scanFrame);
                }
              })
              .catch(() => {
                scanningBusyRef.current = false;
                if (streamRef.current) {
                  rafRef.current = requestAnimationFrame(scanFrame);
                }
              });
            return;
          }
          scanningBusyRef.current = false;
        }
        if (streamRef.current) {
          rafRef.current = requestAnimationFrame(scanFrame);
        }
      };

      rafRef.current = requestAnimationFrame(scanFrame);
    } catch (err) {
      stopCamera();
      const msg = err instanceof Error ? err.message : 'Camera permission denied';
      setCameraError(
        `Camera access denied or unavailable (${msg}). Use the Upload QR Image fallback below to decode a QR code from a file.`,
      );
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setCopied(false);

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return objectUrl;
    });

    const img = new Image();
    img.onload = async () => {
      const canvas = canvasRef.current || document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        setUploadError('Unable to read image pixels on canvas.');
        return;
      }
      ctx.drawImage(img, 0, 0);
      const found = await decodeCanvas(canvas);
      if (found) {
        setDecodedText(found);
        setScanSource(`Uploaded Image (${file.name})`);
      } else {
        setDecodedText('');
        setScanSource('');
        setUploadError('No QR code could be detected in this image. Try a sharper, higher-contrast photo.');
      }
    };
    img.onerror = () => {
      setUploadError('Could not load the selected image file. Please choose a valid PNG, JPG, or WebP image.');
    };
    img.src = objectUrl;
  };

  const handleCopy = async () => {
    if (!decodedText) return;
    if (await copyTextToClipboard(decodedText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!decodedText) return;
    const report = [
      'QR Code Scan Result',
      `Source: ${scanSource || 'Browser Scanner'}`,
      '---',
      decodedText,
    ].join('\n');
    downloadTextFile('qr-scan-result.txt', report);
  };

  const isUrl = decodedText ? isHttpUrl(decodedText) : false;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <QrCode className="w-5 h-5 text-indigo-600" />
            QR Code Scanner (Image Upload & Live Camera)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Decode QR codes privately inside your browser using your camera or by uploading an image. Powered by jsQR and native BarcodeDetector.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Camera Panel */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Camera className="w-4 h-4 text-indigo-600" />
                Option 1: Live Camera Scan
              </h3>
              {!cameraActive ? (
                <button
                  type="button"
                  onClick={startCamera}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Start Camera
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  <CameraOff className="w-3.5 h-3.5" />
                  Stop Camera
                </button>
              )}
            </div>

            {cameraError && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{cameraError}</span>
              </div>
            )}

            <div className="relative overflow-hidden rounded-lg bg-slate-900 aspect-video flex items-center justify-center">
              <video
                ref={videoRef}
                playsInline
                muted
                className={cameraActive ? 'w-full h-full object-cover' : 'hidden'}
              />
              {!cameraActive && (
                <p className="text-xs text-slate-400 px-4 text-center">
                  Click &ldquo;Start Camera&rdquo; to scan a QR code live, or use the Upload Image fallback on the right.
                </p>
              )}
            </div>
          </div>

          {/* Upload Fallback Panel */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Upload className="w-4 h-4 text-indigo-600" />
              Option 2: Upload QR Image (Always Available)
            </h3>
            <label
              htmlFor="qr-upload-input"
              className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white p-5 text-center cursor-pointer hover:border-indigo-400 transition-colors"
            >
              <Upload className="w-6 h-6 text-indigo-500 mb-1.5" />
              <span className="text-xs font-semibold text-slate-700">
                Choose PNG, JPG, or WebP containing a QR code
              </span>
              <span className="text-[11px] text-slate-500 mt-0.5">
                Processed 100% locally in your browser — never uploaded
              </span>
              <input
                id="qr-upload-input"
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>

            {previewUrl && (
              <div className="flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2">
                <img
                  src={previewUrl}
                  alt="Uploaded QR preview"
                  className="max-h-32 object-contain rounded"
                />
              </div>
            )}

            {uploadError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{uploadError}</span>
              </div>
            )}
          </div>
        </div>

        <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

        {/* Result Box */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="qr-decoded-output" className="text-xs font-semibold uppercase text-slate-600">
              Decoded QR Content {scanSource ? `(${scanSource})` : ''}
            </label>
            {isUrl && (
              <a
                href={decodedText.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Open URL <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
          <textarea
            id="qr-decoded-output"
            rows={4}
            readOnly
            value={decodedText}
            data-testid="qr-scanner-output"
            placeholder="Scan a QR code with your camera or upload an image to see the decoded text or URL here..."
            className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 text-sm text-slate-900 font-mono focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!decodedText}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Text' : 'Copy Decoded Text'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!decodedText}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>
      </div>
    </div>
  );
};
