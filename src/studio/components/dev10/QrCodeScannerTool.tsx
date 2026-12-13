import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  AlertCircle,
  Camera,
  Check,
  Copy,
  ExternalLink,
  RotateCcw,
  Square,
  Upload,
} from 'lucide-react';

function decodeQrFromImageElement(img: HTMLImageElement): { text: string; previewDataUrl: string } | null {
  const scales = [1, 1.5, 0.5];
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  for (const scale of scales) {
    const w = Math.max(64, Math.min(2048, Math.round(img.naturalWidth * scale)));
    const h = Math.max(64, Math.min(2048, Math.round(img.naturalHeight * scale)));
    canvas.width = w;
    canvas.height = h;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const imageData = ctx.getImageData(0, 0, w, h);
    const code = jsQR(imageData.data, w, h, { inversionAttempts: 'attemptBoth' });
    if (code && code.data) {
      // Draw crisp bounding box on detected QR for visual confirmation
      ctx.strokeStyle = '#7C3AED';
      ctx.lineWidth = Math.max(3, Math.round(w / 100));
      ctx.beginPath();
      ctx.moveTo(code.location.topLeftCorner.x, code.location.topLeftCorner.y);
      ctx.lineTo(code.location.topRightCorner.x, code.location.topRightCorner.y);
      ctx.lineTo(code.location.bottomRightCorner.x, code.location.bottomRightCorner.y);
      ctx.lineTo(code.location.bottomLeftCorner.x, code.location.bottomLeftCorner.y);
      ctx.closePath();
      ctx.stroke();

      return { text: code.data, previewDataUrl: canvas.toDataURL('image/png') };
    }
  }
  return null;
}

export const QrCodeScannerTool: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const [decodedText, setDecodedText] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [filename, setFilename] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [copied, setCopied] = useState(false);

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => () => stopCamera(), []);

  const handleFile = (file: File) => {
    stopCamera();
    setError(null);
    setDecodedText(null);
    setFilename(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onload = () => {
        const res = decodeQrFromImageElement(img);
        if (res) {
          setDecodedText(res.text);
          setPreviewUrl(res.previewDataUrl);
        } else {
          setPreviewUrl(dataUrl);
          setError('No readable QR code detected in this image. Ensure the QR code is sharp and well-lit.');
        }
      };
      img.onerror = () => setError('Could not load the selected image file.');
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const startCameraScan = async () => {
    setError(null);
    setDecodedText(null);
    setPreviewUrl(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);

      requestAnimationFrame(() => {
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        video.play().catch(() => {});

        const scanCanvas = document.createElement('canvas');
        const scanCtx = scanCanvas.getContext('2d', { willReadFrequently: true });

        const tick = () => {
          if (!streamRef.current || !videoRef.current) return;
          if (video.readyState === video.HAVE_ENOUGH_DATA && scanCtx) {
            scanCanvas.width = video.videoWidth;
            scanCanvas.height = video.videoHeight;
            scanCtx.drawImage(video, 0, 0, scanCanvas.width, scanCanvas.height);
            const imgData = scanCtx.getImageData(0, 0, scanCanvas.width, scanCanvas.height);
            const code = jsQR(imgData.data, imgData.width, imgData.height, {
              inversionAttempts: 'dontInvert',
            });
            if (code && code.data) {
              setDecodedText(code.data);
              setPreviewUrl(scanCanvas.toDataURL('image/png'));
              stopCamera();
              return;
            }
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      });
    } catch {
      setError('Camera permission denied or unavailable. Upload a QR code image instead.');
    }
  };

  const isValidHttpUrl = decodedText ? /^https?:\/\/\S+$/i.test(decodedText.trim()) : false;

  const handleCopy = async () => {
    if (!decodedText) return;
    await navigator.clipboard.writeText(decodedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleReset = () => {
    stopCamera();
    setDecodedText(null);
    setPreviewUrl(null);
    setFilename(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-7 space-y-6">
      {/* Upload Dropzone + Camera Trigger */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
        className="rounded-xl border-2 border-dashed border-[#0A1633]/20 hover:border-[#7C3AED] bg-[#FAF8F3] p-6 sm:p-8 text-center space-y-4 transition-colors"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,.png,.jpg,.jpeg,.webp"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
          className="hidden"
        />

        <div className="space-y-1">
          <p className="text-sm sm:text-base font-bold text-[#0A1633]">
            Upload a QR Code Image or Scan with Camera
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Decodes PNG, JPG, or WebP QR images 100% locally inside your browser — zero uploads.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13244D] text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="w-4 h-4 text-[#C9A227]" />
            <span>Upload QR Image</span>
          </button>

          {!cameraActive ? (
            <button
              type="button"
              onClick={startCameraScan}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-[#0A1633]/18 hover:border-[#7C3AED] text-[#0A1633] text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Camera className="w-4 h-4 text-[#7C3AED]" />
              <span>Scan with Camera</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopCamera}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Square className="w-4 h-4" />
              <span>Stop Camera</span>
            </button>
          )}

          {(decodedText || previewUrl || error) && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Camera Feed */}
      {cameraActive && (
        <div className="rounded-xl overflow-hidden bg-[#0A1633] p-3 text-center space-y-2">
          <video ref={videoRef} playsInline muted className="w-full max-w-md mx-auto rounded-lg" />
          <p className="text-xs text-white/75">Point your camera steadily at a QR code...</p>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm font-medium text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Decoded Output Panel */}
      {decodedText && (
        <div className="rounded-xl bg-[#0A1633] text-white p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#C9A227]">
              Decoded QR Content{filename ? ` · ${filename}` : ''}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white text-[#0A1633] text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Text'}</span>
              </button>
              {isValidHttpUrl && (
                <a
                  href={decodedText.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#C9A227] text-[#0A1633] text-xs font-bold whitespace-nowrap shrink-0"
                >
                  <span>Open Link</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <div
            data-testid="qr-decoded-output"
            className="p-4 rounded-xl bg-white/10 font-mono text-sm sm:text-base text-white break-all"
          >
            {decodedText}
          </div>
        </div>
      )}

      {/* Scanned Image Preview */}
      {previewUrl && (
        <div className="flex justify-center">
          <img
            src={previewUrl}
            alt="Scanned QR code preview"
            className="max-h-56 rounded-xl border border-[#0A1633]/12 bg-white p-2"
          />
        </div>
      )}
    </div>
  );
};
