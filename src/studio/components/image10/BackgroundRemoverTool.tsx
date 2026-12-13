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
type PreviewViewMode = 'cutout' | 'split' | 'original';

export const BackgroundRemoverTool: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeResultRef = useRef<BgRemovalResult | null>(null);
  const activeRunIdRef = useRef(0);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [mode, setMode] = useState<BgRemovalMode>('refine');
  const [hairRefinement, setHairRefinement] = useState<boolean>(true);
  const [featherPx, setFeatherPx] = useState<2 | 3>(3);
  const [edgeTrim, setEdgeTrim] = useState<number>(20);
  const [backdrop, setBackdrop] = useState<PreviewBackdrop>('transparent');
  const [customColor, setCustomColor] = useState('#0A1633');
  const [viewMode, setViewMode] = useState<PreviewViewMode>('cutout');
  const [compareSplit, setCompareSplit] = useState<number>(50);

  const [isProcessing, setIsProcessing] = useState(false);
  const [progressLabel, setProgressLabel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BgRemovalResult | null>(null);

  const revokeUrls = (res: BgRemovalResult | null) => {
    if (!res) return;
    URL.revokeObjectURL(res.previewUrl);
    URL.revokeObjectURL(res.whiteBgPreviewUrl);
    URL.revokeObjectURL(res.originalUrl);
  };

  useEffect(() => {
    return () => {
      revokeUrls(activeResultRef.current);
      activeResultRef.current = null;
    };
  }, []);

  const processFile = async (
    file: File,
    runMode: BgRemovalMode,
    runFeather: 2 | 3,
    runTrim: number,
    runHairRefine: boolean,
  ) => {
    const runId = ++activeRunIdRef.current;
    // Clear stale result & confidence before running
    revokeUrls(activeResultRef.current);
    activeResultRef.current = null;
    setResult(null);
    setError(null);
    setIsProcessing(true);
    setProgressLabel('Step 1/4: Loading full-resolution image...');

    try {
      const res = await removeBackgroundBrowser(file, {
        mode: runMode,
        featherPx: runFeather,
        edgeTrim: runTrim,
        hairRefinement: runHairRefine,
        onProgress: (stage, pct) => {
          if (activeRunIdRef.current === runId) {
            setProgressLabel(`${stage} (${pct}%)`);
          }
        },
      });

      if (activeRunIdRef.current !== runId) {
        revokeUrls(res);
        return;
      }

      if (!res.maskApplied) {
        revokeUrls(res);
        throw new Error('Segmentation Failed - Try Again (Alpha mask did not remove background).');
      }

      activeResultRef.current = res;
      setResult(res);
      setViewMode('cutout');
      setCompareSplit(50);
    } catch (err) {
      if (activeRunIdRef.current !== runId) return;
      const rawMsg = err instanceof Error ? err.message : 'Segmentation Failed - Try Again';
      setError(rawMsg.includes('Segmentation Failed') ? rawMsg : `Segmentation Failed - Try Again (${rawMsg})`);
    } finally {
      if (activeRunIdRef.current === runId) {
        setIsProcessing(false);
        setProgressLabel(null);
      }
    }
  };

  const handleSelectFile = (file: File | undefined) => {
    if (!file) return;
    setSourceFile(file);
    processFile(file, mode, featherPx, edgeTrim, hairRefinement);
  };

  const triggerBlobDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    activeRunIdRef.current++;
    revokeUrls(activeResultRef.current);
    activeResultRef.current = null;
    setSourceFile(null);
    setError(null);
    setResult(null);
    setMode('refine');
    setHairRefinement(true);
    setFeatherPx(3);
    setEdgeTrim(20);
    setViewMode('cutout');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const backdropStyle: React.CSSProperties =
    backdrop === 'transparent'
      ? {
          backgroundImage:
            'linear-gradient(45deg, #D1D5DB 25%, transparent 25%), linear-gradient(-45deg, #D1D5DB 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #D1D5DB 75%), linear-gradient(-45deg, transparent 75%, #D1D5DB 75%)',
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
          {sourceFile ? `Loaded: ${sourceFile.name}` : 'Upload Full-Res Portrait, Product, or Photo'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Preserves original Full HD resolution with ISNet HD Full + Hair Alpha Matting, 2–3px Gaussian feathering & white-halo decontamination
        </p>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-[#0A1633]/70 mb-2">
            AI Segmentation Mode
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'refine' as const, label: 'HD Full + Hair' },
                { id: 'standard' as const, label: 'Fast FP16' },
              ]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setMode(opt.id);
                  const nextFeather: 2 | 3 = opt.id === 'refine' ? 3 : 2;
                  setFeatherPx(nextFeather);
                  if (sourceFile) processFile(sourceFile, opt.id, nextFeather, edgeTrim, hairRefinement);
                }}
                className={`py-2 px-2 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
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
            Hair Matting Refinement
          </span>
          <button
            type="button"
            onClick={() => {
              const next = !hairRefinement;
              setHairRefinement(next);
              if (sourceFile) processFile(sourceFile, mode, featherPx, edgeTrim, next);
            }}
            className={`w-full py-2 px-3 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
              hairRefinement
                ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                : 'bg-white text-[#0A1633] border-[#0A1633]/15'
            }`}
          >
            {hairRefinement ? 'Hair Matting: ON (Smooth Strands)' : 'Hair Matting: OFF'}
          </button>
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
                  if (sourceFile) processFile(sourceFile, mode, px, edgeTrim, hairRefinement);
                }}
                className={`py-2 px-2.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                  featherPx === px
                    ? 'bg-[#0A1633] text-white border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                {px}px Feather
              </button>
            ))}
          </div>
        </div>

        <label className="block text-sm">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#0A1633]/70 mb-2">
            <span>Edge Trim</span>
            <span className="text-[#7C3AED] tabular-nums">{edgeTrim}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={edgeTrim}
            onChange={(e) => setEdgeTrim(Number(e.target.value))}
            onMouseUp={() => {
              if (sourceFile) processFile(sourceFile, mode, featherPx, edgeTrim, hairRefinement);
            }}
            onTouchEnd={() => {
              if (sourceFile) processFile(sourceFile, mode, featherPx, edgeTrim, hairRefinement);
            }}
            onKeyUp={() => {
              if (sourceFile) processFile(sourceFile, mode, featherPx, edgeTrim, hairRefinement);
            }}
            className="w-full accent-[#7C3AED]"
          />
          <div className="flex justify-between text-[10px] text-[#0A1633]/55 mt-0.5 tabular-nums">
            <span>0% Keep All</span>
            <span>20% Default</span>
            <span>100% Tight</span>
          </div>
        </label>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!sourceFile || isProcessing}
          onClick={() => sourceFile && processFile(sourceFile, mode, featherPx, edgeTrim, hairRefinement)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
        >
          {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Sparkles className="w-4 h-4 text-[#E5C158]" />}
          <span>{isProcessing ? progressLabel || 'Running ISNet HD...' : 'Remove Background (HD)'}</span>
        </button>

        {result && result.maskApplied && (
          <>
            <button
              type="button"
              onClick={() => triggerBlobDownload(result.blob, result.filename)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C9A227] hover:bg-[#B28E1D] text-[#0A1633] font-bold text-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Transparent PNG (Full HD)</span>
            </button>

            <button
              type="button"
              onClick={() => triggerBlobDownload(result.whiteBgBlob, result.whiteBgFilename)}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download White Background (Full HD)</span>
            </button>
          </>
        )}

        {(sourceFile || result || error) && (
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
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 space-y-3">
          <div className="flex items-start gap-2.5 text-sm text-red-900">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-700" />
            <div className="space-y-1">
              <div className="font-bold">Segmentation Failed - Try Again</div>
              <div className="text-xs text-red-800">{error}</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-red-200/70 text-xs font-semibold text-red-900 tabular-nums">
            <div className="flex flex-wrap items-center gap-4">
              <span>Mask Applied: NO</span>
              <span>Background Pixels Removed: 0%</span>
            </div>
            {sourceFile && !isProcessing && (
              <button
                type="button"
                onClick={() => processFile(sourceFile, mode, featherPx, edgeTrim, hairRefinement)}
                className="px-3 py-1.5 rounded-lg bg-[#0A1633] text-white font-semibold text-xs cursor-pointer"
              >
                Try Again
              </button>
            )}
          </div>
        </div>
      )}

      {result && result.maskApplied && (
        <div className="pt-5 border-t border-[#0A1633]/10 space-y-4">
          {result.warning && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-700" />
              <span>{result.warning}</span>
            </div>
          )}

          {/* Real Metrics & Mask Verification Debug Readout */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">Mask Applied</div>
              <div className="mt-1 font-display font-bold text-lg text-[#059669] tabular-nums flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                {result.maskApplied ? 'YES' : 'NO'}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">Background Pixels Removed</div>
              <div className="mt-1 font-display font-bold text-lg text-[#0A1633] tabular-nums">
                {result.removedBgPercent}%
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">AI Confidence</div>
              <div className="mt-1 font-display font-bold text-lg text-[#0A1633] tabular-nums">
                {result.confidence}%
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">Output Resolution</div>
              <div className="mt-1 font-display font-bold text-lg text-[#0A1633] tabular-nums">
                {result.width}×{result.height}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">Full HD PNG Size</div>
              <div className="mt-1 font-display font-bold text-lg text-[#0A1633] tabular-nums">
                {(result.blob.size / 1024).toFixed(0)} KB
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-[#0A1633]/[0.03] border border-[#0A1633]/10 text-xs text-[#0A1633]/80 tabular-nums">
            <span>
              Engine: <strong>{result.modelLabel}</strong> · Mask Applied: <strong>{result.maskApplied ? 'YES' : 'NO'}</strong> · Background Pixels Removed: <strong>{result.removedBgPercent}%</strong> · Hair Matting: <strong>{result.hairRefined ? 'ON' : 'OFF'}</strong> · Feather: <strong>{result.featherPx}px</strong> · Edge Trim: <strong>{result.edgeTrimPercent}%</strong>
            </span>
          </div>

          {/* Preview View & Backdrop Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-[#0A1633]/70 mr-1">View:</span>
              {(
                [
                  { id: 'cutout' as const, label: 'Cutout Result' },
                  { id: 'split' as const, label: 'Split Compare' },
                  { id: 'original' as const, label: 'Original' },
                ]
              ).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setViewMode(v.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    viewMode === v.id
                      ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-[#0A1633]/70 mr-1">Backdrop:</span>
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

          {/* Cutout / Split / Original Preview Canvas */}
          <div
            className="relative rounded-xl overflow-hidden border border-[#0A1633]/15 flex items-center justify-center p-4 min-h-[280px]"
            style={viewMode === 'original' ? { backgroundColor: '#FAF8F3' } : backdropStyle}
          >
            {viewMode === 'cutout' && (
              <img
                src={backdrop === 'white' ? result.whiteBgPreviewUrl : result.previewUrl}
                alt="Full HD transparent cutout with background removed"
                className="max-h-[480px] max-w-full w-auto h-auto object-contain block select-none"
              />
            )}

            {viewMode === 'original' && (
              <img
                src={result.originalUrl}
                alt="Original photo before background removal"
                className="max-h-[480px] max-w-full w-auto h-auto object-contain block select-none"
              />
            )}

            {viewMode === 'split' && (
              <>
                <img
                  src={result.originalUrl}
                  alt="Original side of comparison"
                  className="max-h-[480px] w-full object-contain block select-none"
                  style={{ clipPath: `inset(0 0 0 ${compareSplit}%)` }}
                />
                <img
                  src={result.previewUrl}
                  alt="Removed background side of comparison"
                  className="absolute inset-4 w-[calc(100%-2rem)] h-[calc(100%-2rem)] object-contain pointer-events-none select-none"
                  style={{ clipPath: `inset(0 ${100 - compareSplit}% 0 0)` }}
                />
                <div
                  className="absolute inset-y-0 w-0.5 bg-[#C9A227] shadow-[0_0_8px_rgba(0,0,0,0.5)] pointer-events-none"
                  style={{ left: `${compareSplit}%` }}
                />
              </>
            )}
          </div>

          {viewMode === 'split' && (
            <label className="flex items-center gap-3 text-xs font-semibold text-[#0A1633] tabular-nums">
              <span>Cutout vs Original Split ({compareSplit}%)</span>
              <input
                type="range"
                min={0}
                max={100}
                value={compareSplit}
                onChange={(e) => setCompareSplit(Number(e.target.value))}
                className="flex-1 accent-[#7C3AED]"
              />
            </label>
          )}
        </div>
      )}
    </div>
  );
};
