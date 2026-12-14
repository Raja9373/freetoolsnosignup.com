import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Printer, Trash2, Upload } from 'lucide-react';
import {
  downloadTextFile,
  formatBytes,
  loadImageFromFile,
} from './image27Export';

type PrintUnit = 'in' | 'cm';

interface ImageDpiMeta {
  name: string;
  size: number;
  type: string;
  width: number;
  height: number;
}

const STANDARD_DPIS = [72, 150, 300] as const;

export const ImageDpiCheckerTool: React.FC = () => {
  const [meta, setMeta] = useState<ImageDpiMeta | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [unit, setUnit] = useState<PrintUnit>('in');
  const [printWidth, setPrintWidth] = useState('4');
  const [printHeight, setPrintHeight] = useState('3');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setError(null);
    setCopied(false);
    try {
      const { img, objectUrl: nextUrl } = await loadImageFromFile(selected);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setObjectUrl(nextUrl);
      setMeta({
        name: selected.name,
        size: selected.size,
        type: selected.type || 'image/unknown',
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
      // Default target print width to 4 in (or 10 cm) and proportional height
      const defaultW = unit === 'in' ? 4 : 10;
      const propH = (defaultW * img.naturalHeight) / Math.max(1, img.naturalWidth);
      setPrintWidth(defaultW.toFixed(1));
      setPrintHeight(propH.toFixed(1));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to inspect image.');
    }
  };

  const handleUnitSwitch = (nextUnit: PrintUnit) => {
    if (nextUnit === unit) return;
    const wNum = parseFloat(printWidth);
    const hNum = parseFloat(printHeight);
    if (Number.isFinite(wNum) && wNum > 0) {
      setPrintWidth((nextUnit === 'cm' ? wNum * 2.54 : wNum / 2.54).toFixed(2));
    }
    if (Number.isFinite(hNum) && hNum > 0) {
      setPrintHeight((nextUnit === 'cm' ? hNum * 2.54 : hNum / 2.54).toFixed(2));
    }
    setUnit(nextUnit);
  };

  const handleClear = () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setObjectUrl(null);
    setMeta(null);
    setCopied(false);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const wInches = (() => {
    const val = parseFloat(printWidth);
    if (!Number.isFinite(val) || val <= 0) return 0;
    return unit === 'in' ? val : val / 2.54;
  })();

  const hInches = (() => {
    const val = parseFloat(printHeight);
    if (!Number.isFinite(val) || val <= 0) return 0;
    return unit === 'in' ? val : val / 2.54;
  })();

  const dpiX = meta && wInches > 0 ? Math.round(meta.width / wInches) : 0;
  const dpiY = meta && hInches > 0 ? Math.round(meta.height / hInches) : 0;
  const effectiveDpi = dpiX > 0 && dpiY > 0 ? Math.min(dpiX, dpiY) : dpiX || dpiY;

  const qualityInfo = (() => {
    if (effectiveDpi >= 300) {
      return { label: 'Print Quality (300+ DPI)', badge: 'text-[#16A34A]' };
    }
    if (effectiveDpi >= 150) {
      return { label: 'Print (Standard 150–299 DPI)', badge: 'text-[#7C3AED]' };
    }
    if (effectiveDpi >= 72) {
      return { label: 'Web Quality (72–149 DPI)', badge: 'text-[#E5C158]' };
    }
    return { label: 'Low Resolution (<72 DPI)', badge: 'text-red-600' };
  })();

  const buildReport = (): string => {
    if (!meta) return '';
    const rows = STANDARD_DPIS.map((dpi) => {
      const inW = (meta.width / dpi).toFixed(2);
      const inH = (meta.height / dpi).toFixed(2);
      const cmW = ((meta.width / dpi) * 2.54).toFixed(2);
      const cmH = ((meta.height / dpi) * 2.54).toFixed(2);
      return `  @ ${dpi} DPI: ${inW}" × ${inH}" (${cmW} cm × ${cmH} cm)`;
    });

    return [
      'Image DPI & Print Resolution Report',
      '===================================',
      `File Name: ${meta.name}`,
      `MIME Type: ${meta.type}`,
      `File Size: ${formatBytes(meta.size)} (${meta.size.toLocaleString()} bytes)`,
      `Pixel Dimensions: ${meta.width} × ${meta.height} px`,
      `Target Print Size: ${printWidth} × ${printHeight} ${unit}`,
      `Estimated DPI (Horizontal / Vertical): ${dpiX} × ${dpiY} DPI`,
      `Effective DPI: ${effectiveDpi} DPI`,
      `Quality Assessment: ${qualityInfo.label}`,
      '',
      'Recommended Print Size Table:',
      ...rows,
    ].join('\n');
  };

  const handleCopy = async () => {
    const report = buildReport();
    if (!report) return;
    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const report = buildReport();
    if (!report || !meta) return;
    const base = meta.name.replace(/\.[^.]+$/, '');
    downloadTextFile(`${base}-dpi-report.txt`, report);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        aria-label="Upload Image to Check DPI"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {meta ? meta.name : 'Upload an Image to Check Print DPI & Quality Rating'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Calculates exact print DPI from real pixel dimensions, plus 72 / 150 / 300 DPI print size table.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{meta ? 'Change Image' : 'Upload Image'}</span>
          </button>
          {meta && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-xs font-bold text-[#0A1633]/75 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900">
          {error}
        </div>
      )}

      {meta && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
              <p className="text-xs text-white/75 font-semibold">Estimated DPI</p>
              <p data-testid="idc-dpi" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {effectiveDpi} DPI
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Quality Rating</p>
              <p data-testid="idc-quality" className={`mt-1 text-sm font-extrabold ${qualityInfo.badge}`}>
                {qualityInfo.label}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Pixel Dimensions</p>
              <p data-testid="idc-dims" className="mt-1 text-lg font-extrabold text-[#0A1633] tabular-nums">
                {meta.width}×{meta.height}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">File Size & Type</p>
              <p className="mt-1 text-sm font-extrabold text-[#0A1633] tabular-nums">
                {formatBytes(meta.size)} · {meta.type}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#0A1633] flex items-center gap-1.5">
                    <Printer className="w-3.5 h-3.5 text-[#7C3AED]" />
                    <span>Target Print Size</span>
                  </p>
                  <div className="flex items-center gap-1">
                    {(['in', 'cm'] as PrintUnit[]).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => handleUnitSwitch(u)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                          unit === u
                            ? 'bg-[#0A1633] text-[#E5C158]'
                            : 'bg-white border border-[#0A1633]/15 text-[#0A1633]'
                        }`}
                      >
                        {u === 'in' ? 'Inches' : 'cm'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#0A1633]/75">Width ({unit})</span>
                    <input
                      type="number"
                      min={0.1}
                      step={0.1}
                      aria-label="Target Print Width"
                      value={printWidth}
                      onChange={(e) => setPrintWidth(e.target.value)}
                      className="w-full rounded-lg border border-[#0A1633]/20 bg-white px-3 py-2 text-sm font-mono font-bold text-[#0A1633]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#0A1633]/75">Height ({unit})</span>
                    <input
                      type="number"
                      min={0.1}
                      step={0.1}
                      aria-label="Target Print Height"
                      value={printHeight}
                      onChange={(e) => setPrintHeight(e.target.value)}
                      className="w-full rounded-lg border border-[#0A1633]/20 bg-white px-3 py-2 text-sm font-mono font-bold text-[#0A1633]"
                    />
                  </label>
                </div>
                <p className="text-[11px] font-mono text-[#0A1633]/70">
                  Horizontal: {dpiX} DPI · Vertical: {dpiY} DPI
                </p>
              </div>

              {objectUrl && (
                <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3">
                  <img
                    src={objectUrl}
                    alt="Uploaded preview"
                    className="w-full max-h-[200px] object-contain rounded-lg bg-white"
                  />
                </div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-xl border border-[#0A1633]/12 overflow-hidden">
                <div className="bg-[#0A1633] text-white px-4 py-2.5 text-xs font-bold">
                  Maximum Print Size at Standard DPI Benchmarks
                </div>
                <table data-testid="idc-table" className="w-full text-xs">
                  <thead className="bg-[#FAF8F3] text-[#0A1633]/75 border-b border-[#0A1633]/10">
                    <tr>
                      <th className="text-left px-4 py-2.5 font-bold">DPI Standard</th>
                      <th className="text-left px-4 py-2.5 font-bold">Use Case</th>
                      <th className="text-right px-4 py-2.5 font-bold">Print Size (in)</th>
                      <th className="text-right px-4 py-2.5 font-bold">Print Size (cm)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0A1633]/10">
                    {STANDARD_DPIS.map((dpi) => {
                      const inW = (meta.width / dpi).toFixed(2);
                      const inH = (meta.height / dpi).toFixed(2);
                      const cmW = ((meta.width / dpi) * 2.54).toFixed(2);
                      const cmH = ((meta.height / dpi) * 2.54).toFixed(2);
                      const label =
                        dpi === 72 ? 'Web / Screen' : dpi === 150 ? 'Draft / Large Poster' : 'Sharp Photo Print';
                      return (
                        <tr key={dpi} className="bg-white">
                          <td className="px-4 py-2.5 font-extrabold font-mono text-[#7C3AED]">{dpi} DPI</td>
                          <td className="px-4 py-2.5 font-medium text-[#0A1633]/80">{label}</td>
                          <td className="px-4 py-2.5 text-right font-mono font-bold text-[#0A1633]">
                            {inW}&Prime; × {inH}&Prime;
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-[#0A1633]/75">
                            {cmW} × {cmH} cm
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Report Copied' : 'Copy Report'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download .txt</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
