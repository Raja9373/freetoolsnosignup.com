import React, { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { AlertCircle, Archive, CheckCircle2, Download, Layers, Loader2 } from 'lucide-react';
import {
  getScaledDims,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import { ImageDropzoneBar } from '../image11/ImageDropzoneBar';

interface SplitTile {
  row: number;
  col: number;
  url: string;
  blob: Blob;
  width: number;
  height: number;
  filename: string;
}

const GRID_PRESETS = [
  { id: '2x2', label: '2 × 2 (4 Tiles)', rows: 2, cols: 2 },
  { id: '3x3', label: '3 × 3 (9 Tiles)', rows: 3, cols: 3 },
  { id: '4x4', label: '4 × 4 (16 Tiles)', rows: 4, cols: 4 },
];

export const ImageSplitterTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [tiles, setTiles] = useState<SplitTile[]>([]);
  const [isZipping, setIsZipping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    return () => {
      tiles.forEach((t) => URL.revokeObjectURL(t.url));
    };
  }, [tiles]);

  useEffect(() => {
    if (!loaded) return;
    let cancelled = false;

    // Render live grid overlay preview canvas
    if (previewCanvasRef.current) {
      const c = previewCanvasRef.current;
      const { w, h } = getScaledDims(loaded.width, loaded.height, 840);
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d')!;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(loaded.img, 0, 0, w, h);

      ctx.strokeStyle = '#E5C158';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      for (let i = 1; i < cols; i++) {
        const x = (w * i) / cols;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let j = 1; j < rows; j++) {
        const y = (h * j) / rows;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // Slice exact full-resolution Canvas tiles
    (async () => {
      const nw = loaded.width;
      const nh = loaded.height;
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'image';
      const generated: SplitTile[] = [];

      for (let r = 0; r < rows; r++) {
        const y0 = Math.round((r * nh) / rows);
        const y1 = Math.round(((r + 1) * nh) / rows);
        const th = Math.max(1, y1 - y0);
        for (let c = 0; c < cols; c++) {
          const x0 = Math.round((c * nw) / cols);
          const x1 = Math.round(((c + 1) * nw) / cols);
          const tw = Math.max(1, x1 - x0);

          const tileCanvas = document.createElement('canvas');
          tileCanvas.width = tw;
          tileCanvas.height = th;
          const tCtx = tileCanvas.getContext('2d')!;
          tCtx.drawImage(loaded.img, x0, y0, tw, th, 0, 0, tw, th);

          const blob = await new Promise<Blob>((resolve, reject) =>
            tileCanvas.toBlob(
              (b) => (b ? resolve(b) : reject(new Error('Tile encoding failed'))),
              'image/png',
            ),
          );
          if (cancelled) return;
          generated.push({
            row: r + 1,
            col: c + 1,
            url: URL.createObjectURL(blob),
            blob,
            width: tw,
            height: th,
            filename: `${base}-r${r + 1}-c${c + 1}.png`,
          });
        }
      }
      if (!cancelled) {
        setTiles(generated);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [loaded, rows, cols]);

  const handleDownloadSingle = (tile: SplitTile) => {
    const a = document.createElement('a');
    a.href = tile.url;
    a.download = tile.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleDownloadZip = async () => {
    if (!loaded || tiles.length === 0) return;
    setIsZipping(true);
    setError(null);
    setStatusMsg(null);
    try {
      const zip = new JSZip();
      tiles.forEach((tile) => {
        zip.file(tile.filename, tile.blob);
      });
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'image';
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${base}-${rows}x${cols}-tiles.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatusMsg(`Downloaded ${tiles.length} PNG tiles inside ${base}-${rows}x${cols}-tiles.zip`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build ZIP archive.');
    } finally {
      setIsZipping(false);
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
        extraMeta={loaded ? `${rows} × ${cols} (${rows * cols} PNG Tiles)` : undefined}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 sm:p-4 flex items-center justify-center min-h-[300px]">
              <canvas
                ref={previewCanvasRef}
                data-testid="splitter-preview-canvas"
                className="max-w-full max-h-[480px] rounded-lg shadow-sm border border-[#0A1633]/10 object-contain"
              />
            </div>

            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 sm:p-5 space-y-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                <Layers className="w-4 h-4 text-[#7C3AED]" />
                <span>Grid Cut Layout</span>
              </div>

              <div className="grid grid-cols-1 gap-1.5">
                {GRID_PRESETS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    data-grid-preset={g.id}
                    onClick={() => {
                      setRows(g.rows);
                      setCols(g.cols);
                    }}
                    className={`px-3 py-2.5 rounded-lg text-xs font-bold border cursor-pointer text-left flex justify-between items-center ${
                      rows === g.rows && cols === g.cols
                        ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                        : 'bg-white text-[#0A1633] border-[#0A1633]/15 hover:border-[#7C3AED]/40'
                    }`}
                  >
                    <span>{g.label}</span>
                    <span className="font-mono text-[11px]">
                      {Math.round(loaded.width / g.cols)}×{Math.round(loaded.height / g.rows)}px
                    </span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1 text-xs font-bold text-[#0A1633]">
                  <span>Rows (1–6)</span>
                  <input
                    type="number"
                    min={1}
                    max={6}
                    value={rows}
                    onChange={(e) => setRows(Math.max(1, Math.min(6, Number(e.target.value) || 2)))}
                    className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/20 bg-white font-mono text-sm"
                  />
                </label>
                <label className="space-y-1 text-xs font-bold text-[#0A1633]">
                  <span>Columns (1–6)</span>
                  <input
                    type="number"
                    min={1}
                    max={6}
                    value={cols}
                    onChange={(e) => setCols(Math.max(1, Math.min(6, Number(e.target.value) || 2)))}
                    className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/20 bg-white font-mono text-sm"
                  />
                </label>
              </div>

              <button
                type="button"
                data-testid="splitter-download-zip-btn"
                onClick={handleDownloadZip}
                disabled={isZipping || tiles.length === 0}
                className="w-full py-3 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                {isZipping ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" />
                ) : (
                  <Archive className="w-4 h-4 text-[#E5C158]" />
                )}
                <span>Download All {rows * cols} Tiles (.ZIP)</span>
              </button>

              {statusMsg && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{statusMsg}</span>
                </div>
              )}
            </div>
          </div>

          {tiles.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-[#0A1633]/10">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0A1633]">
                Individual Tile PNGs ({tiles.length})
              </p>
              <div
                style={{ gridTemplateColumns: `repeat(${Math.min(4, cols)}, minmax(0, 1fr))` }}
                className="grid gap-3"
              >
                {tiles.map((tile) => (
                  <div
                    key={tile.filename}
                    className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-2.5 space-y-2"
                  >
                    <img
                      src={tile.url}
                      alt={tile.filename}
                      className="w-full h-24 object-contain rounded bg-white border border-[#0A1633]/10"
                    />
                    <button
                      type="button"
                      data-testid={`tile-dl-r${tile.row}-c${tile.col}`}
                      onClick={() => handleDownloadSingle(tile)}
                      className="w-full py-1.5 rounded-lg bg-white hover:bg-[#C9A227]/15 border border-[#0A1633]/15 text-[11px] font-bold text-[#0A1633] flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3 h-3 text-[#7C3AED]" />
                      <span>
                        R{tile.row}·C{tile.col} ({tile.width}×{tile.height})
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
