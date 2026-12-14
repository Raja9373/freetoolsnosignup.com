import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FlipHorizontal2,
  FlipVertical2,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import {
  downloadCanvasAsFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { ExportImageFormat } from '../../engines/imageBatch12Engine';
import {
  MirrorHalfMode,
  renderMirrorAdvancedToCanvas,
} from '../../engines/imageBatch14Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

const MIRROR_MODES: { id: MirrorHalfMode; label: string }[] = [
  { id: 'none', label: 'No Split Mirror' },
  { id: 'left-to-right', label: 'Mirror Left → Right' },
  { id: 'right-to-left', label: 'Mirror Right → Left' },
  { id: 'top-to-bottom', label: 'Mirror Top → Bottom' },
  { id: 'bottom-to-top', label: 'Mirror Bottom → Top' },
];

export const ImageMirrorAdvancedTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [mirrorHalf, setMirrorHalf] = useState<MirrorHalfMode>('left-to-right');
  const [format, setFormat] = useState<ExportImageFormat>('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    renderMirrorAdvancedToCanvas(canvasRef.current, loaded.img, {
      flipH,
      flipV,
      mirrorHalf,
      maxPreviewDim: 920,
    });
  }, [loaded, flipH, flipV, mirrorHalf]);

  const handleDownload = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      renderMirrorAdvancedToCanvas(exportCanvas, loaded.img, {
        flipH,
        flipV,
        mirrorHalf,
      });
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-mirrored.${ext}`, format, 0.94);
      setStatusMsg(`Downloaded ${base}-mirrored.${ext} (${loaded.width} × ${loaded.height}px)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export mirrored image.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <ImageDropzoneBar
        loaded={loaded}
        onImageLoaded={(info) => {
          setLoaded(info);
          setStatusMsg(null);
        }}
        onError={setError}
        extraMeta={loaded ? `${mirrorHalf} · Flip ${flipH ? 'H' : '-'}/${flipV ? 'V' : '-'}` : undefined}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 sm:p-4 flex items-center justify-center min-h-[340px]">
            <canvas
              ref={canvasRef}
              data-testid="mirror-advanced-preview-canvas"
              className="max-w-full max-h-[520px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <FlipHorizontal2 className="w-4 h-4 text-[#7C3AED]" />
                <span>Mirror & Flip Transform</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFlipH(false);
                  setFlipV(false);
                  setMirrorHalf('none');
                  setStatusMsg(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Axis Flip</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="mirror-flip-h-btn"
                  onClick={() => setFlipH((v) => !v)}
                  className={`py-2.5 px-3 rounded-lg text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                    flipH
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  <FlipHorizontal2 className="w-4 h-4" />
                  <span>Flip Horizontal</span>
                </button>
                <button
                  type="button"
                  data-testid="mirror-flip-v-btn"
                  onClick={() => setFlipV((v) => !v)}
                  className={`py-2.5 px-3 rounded-lg text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                    flipV
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  <FlipVertical2 className="w-4 h-4" />
                  <span>Flip Vertical</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#0A1633] block">Symmetry Half Mirror</span>
              <div className="grid grid-cols-1 gap-1.5">
                {MIRROR_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    data-mirror-mode={m.id}
                    onClick={() => setMirrorHalf(m.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-bold border text-left cursor-pointer ${
                      mirrorHalf === m.id
                        ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                        : 'bg-white text-[#0A1633] border-[#0A1633]/15 hover:border-[#7C3AED]/40'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(['image/png', 'image/jpeg', 'image/webp'] as ExportImageFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormat(fmt)}
                  className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                    format === fmt
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                  }`}
                >
                  {fmt === 'image/png' ? 'PNG' : fmt === 'image/jpeg' ? 'JPG' : 'WebP'}
                </button>
              ))}
            </div>

            <button
              type="button"
              data-testid="mirror-advanced-download-btn"
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Download className="w-4 h-4 text-[#E5C158]" />}
              <span>Download Mirrored Image</span>
            </button>

            {statusMsg && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
