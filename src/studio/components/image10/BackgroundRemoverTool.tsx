import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  removeBackgroundBrowser,
  type BgRemovalMode,
  type BgRemovalResult,
} from '../../engines/browserAiImageEngine';

type PreviewBackdrop = 'transparent' | 'white' | 'navy' | 'emerald' | 'custom';

export const BackgroundRemoverTool: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [mode, setMode] = useState<BgRemovalMode>('standard');
  const [featherPx, setFeatherPx] = useState<2 | 3>(2);
  const [sensitivity, setSensitivity] = useState<number>(48);
  const [backdrop, setBackdrop] = useState<PreviewBackdrop>('transparent');
  const [customColor, setCustomColor] = useState('#0A1633');
  const [compareSplit, setCompareSplit] = useState<number>(100);

  const [isProcessing, setIsProcessing] = useState(false);
  const [progressLabel, setProgressLabel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BgRemovalResult | null>(null);

  useEffect(() => {
    return () => {
      if (result) {
        URL.revokeObjectURL(result.previewUrl);
        URL.revokeObjectURL(result.originalUrl);
      }
    };
  }, [result]);

  const processFile = async (
    file: File,
    runMode: BgRemovalMode,
    runFeather: 2 | 3,
    runSens: number,
  ) => {
    setError(null);
    setIsProcessing(true);
    setProgressLabel('Initializing AI segmentation...');
    try {
      const res = await removeBackgroundBrowser(file, {
        mode: runMode,
        featherPx: runFeather,
        sensitivity: runSens,
        onProgress: (stage, pct) => setProgressLabel(`${stage} (${pct}%)`),
      });
      setResult((prev) => {
        if (prev) {
          URL.revokeObjectURL(prev.previewUrl);
          URL.revokeObjectURL(prev.originalUrl);
        }
        return res;
      });
      setCompareSplit(100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Background removal failed.');
    } finally {
      setIsProcessing(false);
      setProgressLabel(null);
    }
  };

  const handleSelectFile = (file: File | undefined) => {
    if (!file) return;
    setSourceFile(file);
    processFile(file, mode, featherPx, sensitivity);
  };

  const handleRefineEdges = () => {
    if (!sourceFile) return;
    setMode('refine');
    setFeatherPx(3);
    processFile(sourceFile, 'refine', 3, sensitivity);
  };

  const handleDownload = () => {
    if (!result) return;
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = result.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setSourceFile(null);
    setError(null);
    setResult(null);
    setMode('standard');
    setFeatherPx(2);
    setSensitivity(48);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const backdropStyle: React.CSSProperties =
    backdrop === 'transparent'
      ? {
          backgroundImage:
            'linear-gradient(45deg, #E5E7EB 25%, transparent 25%), linear-gradient(-45deg, #E5E7EB 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #E5E7EB 75%), linear-gradient(-45deg, transparent 75%, #E5E7EB 75%)',
          backgroundSize: '20px 20px',
          backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
          backgroundColor: '#FFFFFF',
        }
      : {
          backgroundColor:
            backdrop === 'white'
              ? '#FFFFFF'
              : backdrop === 'navy'
                ? '#0A1633'
                : backdrop === 'emerald'
                  ? '#10B981'
                  : customColor,
        };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={(e) => handleSelectFile(e.target.files?.[0])}
        className="hidden"
      />

      {/* Upload Zone */}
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
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleSelectFile(e.dataTransfer.files?.[0]);
        }}
        className="rounded-xl border-2 border-dashed border-[#7C3AED]/35 bg-[#FAF8F3]/75 hover:border-[#7C3AED] p-7 text-center cursor-pointer transition-colors"
      >
        <div className="w-11 h-11 mx-auto rounded-xl bg-[#7C3AED]/10 text-[#7C3AED] flex items-center justify-center">
          <Upload className="w-5 h-5" />
        </div>
        <p className="mt-3 font-display font-bold text-base text-[#0A1633]">
          {sourceFile ? `Loaded: ${sourceFile.name}` : 'Upload Portrait, Product, or Photo'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Preserves hair strands & white shirts automatically using ISNet neural segmentation + 2–3px edge feathering
        </p>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-[#0A1633]/70 mb-2">
            AI Segmentation Mode
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'standard' as const, label: 'ISNet FP16' },
                { id: 'refine' as const, label: 'HD Full + Hair' },
              ]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setMode(opt.id);
                  const nextFeather: 2 | 3 = opt.id === 'refine' ? 3 : 2;
                  setFeatherPx(nextFeather);
                  if (sourceFile) processFile(sourceFile, opt.id, nextFeather, sensitivity);
                }}
                className={`py-2 px-2.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                  mode === opt.id
                    ? 'bg-[#0A1633] text-white border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-[#0A1633]/70 mb-2">
            Edge Feather Smoothness
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {([2, 3] as const).map((px) => (
              <button
                key={px}
                type="button"
                onClick={() => {
                  setFeatherPx(px);
                  if (sourceFile) processFile(sourceFile, mode, px, sensitivity);
                }}
                className={`py-2 px-2.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                  featherPx === px
                    ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                {px}px Feather
              </button>
            ))}
          </div>
        </div>

        <label className="block text-sm">
          <span className="block text-xs font-bold uppercase tracking-wider text-[#0A1633]/70 mb-2">
            Edge Trim ({sensitivity}%)
          </span>
          <input
            type="range"
            min={20}
            max={80}
            value={sensitivity}
            onChange={(e) => setSensitivity(Number(e.target.value))}
            onMouseUp={() => {
              if (sourceFile) processFile(sourceFile, mode, featherPx, sensitivity);
            }}
            onTouchEnd={() => {
              if (sourceFile) processFile(sourceFile, mode, featherPx, sensitivity);
            }}
            className="w-full accent-[#7C3AED]"
          />
        </label>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!sourceFile || isProcessing}
          onClick={() => sourceFile && processFile(sourceFile, mode, featherPx, sensitivity)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
        >
          {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Sparkles className="w-4 h-4 text-[#E5C158]" />}
          <span>{isProcessing ? progressLabel || 'Removing Background...' : 'Remove Background'}</span>
        </button>

        {sourceFile && (
          <button
            type="button"
            disabled={isProcessing}
            onClick={handleRefineEdges}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
          >
            <span>Refine Hair & Edges</span>
          </button>
        )}

        {result && (
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C9A227] hover:bg-[#B28E1D] text-[#0A1633] font-bold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Transparent PNG</span>
          </button>
        )}

        {(sourceFile || result) && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl text-sm font-medium text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="pt-5 border-t border-[#0A1633]/10 space-y-4">
          {result.warning && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-700" />
              <span>{result.warning}</span>
            </div>
          )}

          {/* Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">AI Confidence</div>
              <div className="mt-1 font-display font-bold text-lg text-[#0A1633] tabular-nums flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                {result.confidence}%
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">Resolution</div>
              <div className="mt-1 font-display font-bold text-lg text-[#0A1633] tabular-nums">
                {result.width}×{result.height}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">Edge Feather</div>
              <div className="mt-1 font-display font-bold text-lg text-[#0A1633] tabular-nums">
                {featherPx}px
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">Output PNG</div>
              <div className="mt-1 font-display font-bold text-lg text-[#0A1633] tabular-nums">
                {(result.blob.size / 1024).toFixed(0)} KB
              </div>
            </div>
          </div>

          {/* Preview Backdrop Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-[#0A1633]/70 mr-1">Preview Backdrop:</span>
              {(
                [
                  { id: 'transparent' as const, label: 'Transparent' },
                  { id: 'white' as const, label: 'White' },
                  { id: 'navy' as const, label: 'Royal Navy' },
                  { id: 'emerald' as const, label: 'Studio Green' },
                ]
              ).map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => setBackdrop(bg.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    backdrop === bg.id
                      ? 'bg-[#0A1633] text-white border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  {bg.label}
                </button>
              ))}
              <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#0A1633]/15 text-xs font-semibold cursor-pointer">
                <input
                  type="color"
                  value={customColor}
                  onChange={(e) => {
                    setCustomColor(e.target.value);
                    setBackdrop('custom');
                  }}
                  className="w-5 h-5 rounded cursor-pointer border-0 p-0"
                />
                <span>Custom</span>
              </label>
            </div>
          </div>

          {/* Interactive Cutout + Split Compare */}
          <div
            className="relative rounded-xl overflow-hidden border border-[#0A1633]/15 flex items-center justify-center p-4 min-h-[260px]"
            style={backdropStyle}
          >
            <img
              src={result.originalUrl}
              alt="Original photo"
              className="max-h-[420px] w-full object-contain block select-none"
            />
            <img
              src={result.previewUrl}
              alt="Background removed result"
              className="absolute inset-4 w-[calc(100%-2rem)] h-[calc(100%-2rem)] object-contain pointer-events-none select-none"
              style={{ clipPath: `inset(0 ${100 - compareSplit}% 0 0)` }}
            />
            {compareSplit > 0 && compareSplit < 100 && (
              <div
                className="absolute inset-y-0 w-0.5 bg-[#C9A227] shadow-[0_0_8px_rgba(0,0,0,0.5)] pointer-events-none"
                style={{ left: `${compareSplit}%` }}
              />
            )}
          </div>

          <label className="flex items-center gap-3 text-xs font-semibold text-[#0A1633]">
            <span>Cutout / Original Split ({compareSplit}%)</span>
            <input
              type="range"
              min={0}
              max={100}
              value={compareSplit}
              onChange={(e) => setCompareSplit(Number(e.target.value))}
              className="flex-1 accent-[#7C3AED]"
            />
          </label>
        </div>
      )}
    </div>
  );
};
