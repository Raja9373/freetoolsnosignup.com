import React, { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  AlertCircle,
  Barcode,
  Camera,
  CameraOff,
  Check,
  Copy,
  Download,
  Upload,
} from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './final48Export';

interface DetectedBarcode {
  rawValue: string;
  format: string;
}

interface BarcodeDetectorLike {
  detect: (source: ImageBitmapSource) => Promise<DetectedBarcode[]>;
}

interface BarcodeDetectorCtor {
  new (options?: { formats?: string[] }): BarcodeDetectorLike;
  getSupportedFormats?: () => Promise<string[]>;
}

const TARGET_FORMATS = [
  'ean_13',
  'ean_8',
  'upc_a',
  'upc_e',
  'code_128',
  'code_39',
  'code_93',
  'codabar',
  'itf',
  'qr_code',
  'data_matrix',
  'pdf417',
  'aztec',
];

function createBarcodeDetector(): BarcodeDetectorLike | null {
  if (typeof window === 'undefined') return null;
  const ctor = (window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;
  if (!ctor) return null;
  try {
    return new ctor({ formats: TARGET_FORMATS });
  } catch {
    try {
      return new ctor();
    } catch {
      return null;
    }
  }
}

export const BarcodeScannerTool: React.FC = () => {
  const [detected, setDetected] = useState<DetectedBarcode | null>(null);
  const [sourceLabel, setSourceLabel] = useState<string>('');
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string>('');
  const [uploadError, setUploadError] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const busyRef = useRef<boolean>(false);

  const hasNativeDetector =
    typeof window !== 'undefined' &&
    Boolean((window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector);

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

  const decodeCanvas = useCallback(async (canvas: HTMLCanvasElement): Promise<DetectedBarcode | null> => {
    const detector = createBarcodeDetector();
    if (detector) {
      try {
        const list = await detector.detect(canvas);
        if (list.length > 0 && list[0].rawValue) {
          return {
            rawValue: list[0].rawValue,
            format: list[0].format || 'unknown',
          };
        }
      } catch {
        // Fall through to jsQR fallback for 2D QR codes
      }
    }

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (ctx && canvas.width > 0 && canvas.height > 0) {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const qr = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'attemptBoth',
      });
      if (qr) {
        return { rawValue: qr.data, format: 'qr_code' };
      }
    }
    return null;
  }, []);

  const startCamera = async () => {
    setCameraError('');
    setUploadError('');
    setCopied(false);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Camera is unavailable in this browser. Please use the Upload Barcode Image fallback below.',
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

      const tick = () => {
        const v = videoRef.current;
        const c = canvasRef.current;
        if (!streamRef.current || !v || !c) return;

        if (v.readyState >= 2 && v.videoWidth > 0 && v.videoHeight > 0 && !busyRef.current) {
          busyRef.current = true;
          c.width = v.videoWidth;
          c.height = v.videoHeight;
          const ctx = c.getContext('2d', { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(v, 0, 0, c.width, c.height);
            decodeCanvas(c)
              .then((res) => {
                busyRef.current = false;
                if (res) {
                  setDetected(res);
                  setSourceLabel('Live Camera');
                  stopCamera();
                } else if (streamRef.current) {
                  rafRef.current = requestAnimationFrame(tick);
                }
              })
              .catch(() => {
                busyRef.current = false;
                if (streamRef.current) {
                  rafRef.current = requestAnimationFrame(tick);
                }
              });
            return;
          }
          busyRef.current = false;
        }
        if (streamRef.current) {
          rafRef.current = requestAnimationFrame(tick);
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch (err) {
      stopCamera();
      const msg = err instanceof Error ? err.message : 'Camera permission denied';
      setCameraError(
        `Camera access denied or unavailable (${msg}). Use the Upload Barcode Image fallback below.`,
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
        setUploadError('Unable to decode image canvas.');
        return;
      }
      ctx.drawImage(img, 0, 0);
      const res = await decodeCanvas(canvas);
      if (res) {
        setDetected(res);
        setSourceLabel(`Uploaded Image (${file.name})`);
      } else {
        setDetected(null);
        setSourceLabel('');
        setUploadError(
          hasNativeDetector
            ? 'No supported barcode detected in this image. Ensure the barcode bars are crisp and well-lit.'
            : 'Your browser does not expose the native BarcodeDetector API for 1D barcodes (EAN/UPC/Code128). Try Chrome or Edge on desktop/Android, or scan a 2D QR code.',
        );
      }
    };
    img.onerror = () => {
      setUploadError('Could not load the selected image file.');
    };
    img.src = objectUrl;
  };

  const handleCopy = async () => {
    if (!detected) return;
    if (await copyTextToClipboard(detected.rawValue)) setCopied(true);
  };

  const handleDownload = () => {
    if (!detected) return;
    const content = [
      'Barcode Scan Result',
      `Format: ${detected.format.toUpperCase()}`,
      `Code: ${detected.rawValue}`,
      `Source: ${sourceLabel || 'Browser BarcodeDetector'}`,
    ].join('\n');
    downloadTextFile('barcode-scan-result.txt', content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Barcode className="w-5 h-5 text-indigo-600" />
            Barcode Scanner (EAN, UPC, Code 128, Code 39 & QR)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Scan retail and shipping barcodes directly in your browser using the native BarcodeDetector API via live camera or image upload.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Camera Option */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Camera className="w-4 h-4 text-indigo-600" />
                Option 1: Live Camera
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
                  Point your camera at an EAN-13, UPC-A, Code 128, or Code 39 barcode, or upload a photo on the right.
                </p>
              )}
            </div>
          </div>

          {/* Image Upload Fallback */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Upload className="w-4 h-4 text-indigo-600" />
              Option 2: Upload Barcode Image
            </h3>
            <label
              htmlFor="barcode-upload-input"
              className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white p-5 text-center cursor-pointer hover:border-indigo-400 transition-colors"
            >
              <Upload className="w-6 h-6 text-indigo-500 mb-1.5" />
              <span className="text-xs font-semibold text-slate-700">
                Upload a clear photo of any barcode (PNG, JPG, WebP)
              </span>
              <span className="text-[11px] text-slate-500 mt-0.5">
                All scanning runs locally in your browser
              </span>
              <input
                id="barcode-upload-input"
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
                  alt="Uploaded barcode preview"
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
            <p className="text-[11px] font-semibold uppercase text-indigo-700">Decoded Barcode Value</p>
            <p
              className="mt-1 text-lg font-mono font-black text-slate-900 break-all"
              data-testid="barcode-scanner-output"
            >
              {detected ? detected.rawValue : 'Waiting for barcode scan or image upload...'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Detected Format</p>
            <p className="mt-1 text-lg font-mono font-bold text-indigo-700 uppercase">
              {detected ? detected.format : '—'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!detected}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Code' : 'Copy Code'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!detected}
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
