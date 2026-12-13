import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  Printer,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {
  generatePassportPhotosBrowser,
  type PassportPhotoResult,
  type PassportSizePreset,
} from '../../engines/browserAiImageEngine';

export const PassportPhotoMakerTool: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [preset, setPreset] = useState<PassportSizePreset>('35x45mm');
  const [whiteBg, setWhiteBg] = useState(true);
  const [verticalOffset, setVerticalOffset] = useState(0);
  const [refineEdges, setRefineEdges] = useState(true);

  const [isWorking, setIsWorking] = useState(false);
  const [progressLabel, setProgressLabel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PassportPhotoResult | null>(null);

  useEffect(() => {
    return () => {
      if (result) {
        URL.revokeObjectURL(result.singleUrl);
        URL.revokeObjectURL(result.sheetUrl);
      }
    };
  }, [result]);

  const runGenerator = async (
    file: File,
    runPreset: PassportSizePreset,
    useWhite: boolean,
    offset: number,
    refine: boolean,
  ) => {
    setResult((prev) => {
      if (prev) {
        URL.revokeObjectURL(prev.singleUrl);
        URL.revokeObjectURL(prev.sheetUrl);
      }
      return null;
    });
    setError(null);
    setIsWorking(true);
    setProgressLabel('Segmenting subject & aligning head framing...');
    try {
      const res = await generatePassportPhotosBrowser(file, {
        preset: runPreset,
        whiteBackground: useWhite,
        verticalOffset: offset,
        refineEdges: refine,
        featherPx: 2,
        onProgress: (stage, pct) => setProgressLabel(`${stage} (${pct}%)`),
      });
      setResult(res);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Segmentation Failed - Try Again';
      setError(msg.includes('Segmentation Failed') ? msg : `Segmentation Failed - Try Again (${msg})`);
    } finally {
      setIsWorking(false);
      setProgressLabel(null);
    }
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setSourceFile(file);
    runGenerator(file, preset, whiteBg, verticalOffset, refineEdges);
  };

  const handleReset = () => {
    setSourceFile(null);
    setResult(null);
    setError(null);
    setVerticalOffset(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const triggerDownload = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={(e) => handleFile(e.target.files?.[0])}
        className="hidden"
      />

      {/* Upload Box */}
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
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className="rounded-xl border-2 border-dashed border-[#0A1633]/25 bg-[#FAF8F3]/75 hover:border-[#C9A227] p-7 text-center cursor-pointer transition-colors"
      >
        <div className="w-11 h-11 mx-auto rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
          <Upload className="w-5 h-5" />
        </div>
        <p className="mt-3 font-display font-bold text-base text-[#0A1633]">
          {sourceFile ? `Loaded: ${sourceFile.name}` : 'Upload Front-Facing Portrait for Passport Photo'}
        </p>
        <p className="mt-1 text-xs text-[#0A1633]/65">
          Uses shared ISNet AI segmentation → crops 35×45mm @ 300 DPI (413×531px), pure #FFFFFF background & 4-photo sheet
        </p>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">Passport Print Standard (300 DPI)</span>
          <select
            value={preset}
            onChange={(e) => {
              const next = e.target.value as PassportSizePreset;
              setPreset(next);
              if (sourceFile) runGenerator(sourceFile, next, whiteBg, verticalOffset, refineEdges);
            }}
            className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          >
            <option value="35x45mm">35 × 45 mm — 413×531 px (EU / India / UK)</option>
            <option value="2x2in">2 × 2 inch — 600×600 px (US Standard)</option>
            <option value="51x51mm">51 × 51 mm — 602×602 px (Visa Square)</option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">Vertical Headroom Shift ({verticalOffset}%)</span>
          <input
            type="range"
            min={-30}
            max={30}
            step={5}
            value={verticalOffset}
            onChange={(e) => setVerticalOffset(Number(e.target.value))}
            onMouseUp={() => {
              if (sourceFile) runGenerator(sourceFile, preset, whiteBg, verticalOffset, refineEdges);
            }}
            onTouchEnd={() => {
              if (sourceFile) runGenerator(sourceFile, preset, whiteBg, verticalOffset, refineEdges);
            }}
            className="mt-3 w-full accent-[#0A1633]"
          />
        </label>

        <label className="inline-flex items-center gap-2 text-sm text-[#0A1633] cursor-pointer">
          <input
            type="checkbox"
            checked={whiteBg}
            onChange={(e) => {
              const next = e.target.checked;
              setWhiteBg(next);
              if (sourceFile) runGenerator(sourceFile, preset, next, verticalOffset, refineEdges);
            }}
          />
          <span className="font-medium">Pure White Studio Background (#FFFFFF)</span>
        </label>

        <label className="inline-flex items-center gap-2 text-sm text-[#0A1633] cursor-pointer">
          <input
            type="checkbox"
            checked={refineEdges}
            onChange={(e) => {
              const next = e.target.checked;
              setRefineEdges(next);
              if (sourceFile) runGenerator(sourceFile, preset, whiteBg, verticalOffset, next);
            }}
          />
          <span className="font-medium">HD Hair & Collar Refinement (ISNet Full)</span>
        </label>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!sourceFile || isWorking}
          onClick={() => sourceFile && runGenerator(sourceFile, preset, whiteBg, verticalOffset, refineEdges)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
        >
          {isWorking && <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" />}
          <span>{isWorking ? progressLabel || 'Generating Passport Photo...' : 'Create Passport Photo'}</span>
        </button>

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
        <div className="pt-5 border-t border-[#0A1633]/10 space-y-5">
          {result.centeringWarning ? (
            <div className="flex items-start gap-2.5 p-4 rounded-xl bg-amber-50 border border-amber-300 text-sm text-amber-900">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-700" />
              <div>
                <p className="font-bold">Face Centering / Ears Visibility Warning</p>
                <p className="text-xs mt-0.5 text-amber-800">{result.centeringWarning}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Face centered & balanced — ready for official {result.dimensionsLabel} passport & visa submission.</span>
            </div>
          )}

          {/* Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">Print Dimensions</div>
              <div className="mt-1 font-display font-bold text-sm sm:text-base text-[#0A1633] tabular-nums">
                {result.dimensionsLabel}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">Mask Applied</div>
              <div className="mt-1 font-display font-bold text-lg text-[#059669] tabular-nums">
                {result.maskApplied ? 'YES' : 'NO'} ({result.removedBgPercent}% bg)
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">AI Cutout Confidence</div>
              <div className="mt-1 font-display font-bold text-lg text-[#0A1633] tabular-nums">
                {result.confidence}%
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
              <div className="text-xs text-[#0A1633]/60">Sheet Layout</div>
              <div className="mt-1 font-display font-bold text-sm sm:text-base text-[#0A1633] tabular-nums">
                4 Photos (4×6 in)
              </div>
            </div>
          </div>

          {/* Single Photo & 4-Photo Printable Sheet */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
            <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4 text-center space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#0A1633]/75">
                Single Digital Photo
              </div>
              <img
                src={result.singleUrl}
                alt="Single passport photo"
                className="mx-auto max-h-56 rounded-md border border-[#0A1633]/15 bg-white object-contain"
              />
              <button
                type="button"
                onClick={() => triggerDownload(result.singleUrl, result.singleFilename)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold bg-[#C9A227] hover:bg-[#B28E1D] text-[#0A1633] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Single PNG</span>
              </button>
            </div>

            <div
              id="notion-printable-sheet"
              className="md:col-span-2 rounded-xl bg-white border border-[#0A1633]/12 p-4 text-center space-y-3"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-[#0A1633]/75">
                4-Photo Printable Sheet (300 DPI)
              </div>
              <img
                src={result.sheetUrl}
                alt="4-photo printable passport sheet"
                className="mx-auto max-h-72 rounded-md border border-[#0A1633]/12 bg-white object-contain"
              />
              <div className="flex flex-wrap items-center justify-center gap-2.5 print:hidden">
                <button
                  type="button"
                  onClick={() => triggerDownload(result.sheetUrl, result.sheetFilename)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#0A1633] hover:bg-[#13254D] text-white cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download 4-Photo Sheet PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold border border-[#0A1633]/25 text-[#0A1633] cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print 4-Photo Page</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
