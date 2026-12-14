import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSearch,
  Image as ImageIcon,
  Loader2,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  downloadCanvasAsFile,
  getScaledDims,
  loadImageFromFile,
  LoadedImageInfo,
} from '../../engines/imageBatch11Engine';
import {
  parseBinaryImageMetadata,
  ParsedExifResult,
} from '../../engines/imageBatch13Engine';

export const ImageExifViewerTool: React.FC = () => {
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [rawFile, setRawFile] = useState<File | null>(null);
  const [parsed, setParsed] = useState<ParsedExifResult | null>(null);
  const [dragging, setDragging] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setStatusMsg(null);
    try {
      const [info, buffer] = await Promise.all([loadImageFromFile(file), file.arrayBuffer()]);
      const meta = parseBinaryImageMetadata(buffer, {
        name: file.name || 'image.jpg',
        type: file.type || 'image/jpeg',
        size: file.size,
        width: info.width,
        height: info.height,
      });
      setRawFile(file);
      setLoaded(info);
      setParsed(meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse image file.');
    }
  };

  useEffect(() => {
    if (!loaded || !previewCanvasRef.current) return;
    const canvas = previewCanvasRef.current;
    const { w, h } = getScaledDims(loaded.width, loaded.height, 840);
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(loaded.img, 0, 0, w, h);
  }, [loaded]);

  const handleDownloadStripped = async () => {
    if (!loaded) return;
    setIsExporting(true);
    setError(null);
    setStatusMsg(null);
    try {
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = loaded.width;
      exportCanvas.height = loaded.height;
      const ctx = exportCanvas.getContext('2d')!;
      const isJpg = rawFile?.type === 'image/jpeg' || /\.jpe?g$/i.test(loaded.name);
      if (isJpg) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, loaded.width, loaded.height);
      }
      ctx.drawImage(loaded.img, 0, 0, loaded.width, loaded.height);
      const mime = isJpg ? 'image/jpeg' : 'image/png';
      const ext = isJpg ? 'jpg' : 'png';
      const base = loaded.name.replace(/\.[^.]+$/, '') || 'photo';
      await downloadCanvasAsFile(exportCanvas, `${base}-no-exif.${ext}`, mime, 0.94);
      setStatusMsg(`Downloaded ${base}-no-exif.${ext} with EXIF/GPS metadata removed`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export clean image.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadJson = () => {
    if (!parsed || !loaded) return;
    const payload = JSON.stringify(
      {
        file: loaded.name,
        containerType: parsed.containerType,
        hasExifSegment: parsed.hasExifSegment,
        detectedDpi: parsed.detectedDpi,
        entries: parsed.entries,
      },
      null,
      2,
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const base = loaded.name.replace(/\.[^.]+$/, '') || 'image';
    a.download = `${base}-exif-metadata.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <input
        ref={inputRef}
        data-testid="exif-file-input"
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {!loaded ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`rounded-xl border-2 border-dashed p-8 sm:p-10 text-center space-y-4 transition-colors ${
            dragging ? 'border-[#7C3AED] bg-[#7C3AED]/5' : 'border-[#0A1633]/20 bg-[#FAF8F3]'
          }`}
        >
          <div className="mx-auto w-12 h-12 rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
            <FileSearch className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <p className="text-sm sm:text-base font-bold text-[#0A1633]">
              Drop a JPG, PNG, or WebP photo to inspect real EXIF metadata
            </p>
            <p className="text-xs text-[#0A1633]/65">
              Reads binary TIFF/APP1 camera headers, orientation, date taken, exposure & GPS locally — zero uploads
            </p>
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#142554] text-white text-xs sm:text-sm font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4 text-[#E5C158]" />
            <span>Upload Photo</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#0A1633]/10">
          <div className="flex items-center gap-3 text-xs sm:text-sm text-[#0A1633]">
            <ImageIcon className="w-4 h-4 text-[#7C3AED] shrink-0" />
            <span className="font-bold truncate max-w-[240px]">{loaded.name}</span>
            <span className="text-[#0A1633]/40">·</span>
            <span className="font-mono tabular-nums">
              {loaded.width} × {loaded.height}px
            </span>
            {parsed && (
              <>
                <span className="text-[#0A1633]/40">·</span>
                <span className="font-semibold text-[#7C3AED]">{parsed.containerType}</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0A1633]/15 bg-[#FAF8F3] hover:bg-[#C9A227]/15 text-xs font-bold text-[#0A1633] cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Inspect Another Image</span>
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loaded && parsed && (
        <div className="grid grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)] gap-6 items-start">
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-4">
            <canvas
              ref={previewCanvasRef}
              data-testid="exif-preview-canvas"
              className="w-full max-h-[300px] rounded-lg border border-[#0A1633]/10 bg-white object-contain"
            />
            <div className="rounded-lg bg-white border border-[#0A1633]/10 p-3 text-xs text-[#0A1633]/80 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
              <span>
                {parsed.hasExifSegment
                  ? `EXIF APP1 block detected (${parsed.entries.length} verified tags extracted from file bytes).`
                  : 'No EXIF camera block found in this file (likely stripped or screenshot). Showing true binary container headers.'}
              </span>
            </div>
            <div className="space-y-2">
              <button
                type="button"
                data-testid="exif-download-clean-btn"
                onClick={handleDownloadStripped}
                disabled={isExporting}
                className="w-full py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#142554] disabled:opacity-50 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                {isExporting ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" />
                ) : (
                  <Download className="w-4 h-4 text-[#E5C158]" />
                )}
                <span>Download EXIF-Stripped Image</span>
              </button>
              <button
                type="button"
                data-testid="exif-download-json-btn"
                onClick={handleDownloadJson}
                className="w-full py-2 rounded-xl border border-[#0A1633]/20 bg-white hover:bg-[#C9A227]/15 text-[#0A1633] text-xs font-bold cursor-pointer"
              >
                Export Metadata JSON
              </button>
            </div>
            {statusMsg && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 overflow-hidden">
            <div className="bg-[#0A1633] px-4 py-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-white">
              <span>Verified Image Metadata Table</span>
              <span className="font-mono text-[#E5C158]">{parsed.entries.length} Fields</span>
            </div>
            <div className="overflow-x-auto">
              <table data-testid="exif-metadata-table" className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#FAF8F3] border-b border-[#0A1633]/10 text-[#0A1633]/70 text-xs">
                  <tr>
                    <th className="px-4 py-2.5 font-bold">Tag / Property</th>
                    <th className="px-4 py-2.5 font-bold">Category</th>
                    <th className="px-4 py-2.5 font-bold">Decoded Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0A1633]/8">
                  {parsed.entries.map((entry, idx) => (
                    <tr key={`${entry.tag}-${idx}`} className="bg-white hover:bg-[#FAF8F3]/60">
                      <td className="px-4 py-2.5 font-semibold text-[#0A1633]">{entry.tag}</td>
                      <td className="px-4 py-2.5 text-xs text-[#7C3AED] font-semibold">{entry.group}</td>
                      <td className="px-4 py-2.5 font-mono text-xs sm:text-sm text-[#0A1633] break-all">
                        {entry.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
