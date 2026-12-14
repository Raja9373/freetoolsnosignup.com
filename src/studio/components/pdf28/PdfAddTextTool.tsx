import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { Download, Trash2, Type, Upload } from 'lucide-react';
import {
  closePdf28Document,
  downloadPdfBytes,
  getPdf28Js,
  parseHexRgbNormalized,
  renderPdfPageToCanvas,
} from './pdf28Export';

export const PdfAddTextTool: React.FC = () => {
  const [pdfName, setPdfName] = useState('');
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [targetPage, setTargetPage] = useState(1);

  const [text, setText] = useState('Approved — FreeToolsNoSignup');
  const [posX, setPosX] = useState(12);
  const [posY, setPosY] = useState(14);
  const [fontSize, setFontSize] = useState(22);
  const [colorHex, setColorHex] = useState('#7C3AED');

  const [baseCanvas, setBaseCanvas] = useState<HTMLCanvasElement | null>(null);
  const [origPageSize, setOrigPageSize] = useState<{ w: number; h: number }>({ w: 595, h: 842 });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!pdfBytes || numPages === 0) return;
    let cancelled = false;
    void renderPdfPageToCanvas(pdfBytes, targetPage, 1.5)
      .then((res) => {
        if (!cancelled) {
          setBaseCanvas(res.canvas);
          setOrigPageSize({ w: res.origWidth, h: res.origHeight });
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to render PDF page.');
      });
    return () => {
      cancelled = true;
    };
  }, [pdfBytes, numPages, targetPage]);

  // Composite live text directly on Canvas over rendered PDF page
  useEffect(() => {
    const out = previewCanvasRef.current;
    if (!out || !baseCanvas) return;
    out.width = baseCanvas.width;
    out.height = baseCanvas.height;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, out.width, out.height);
    ctx.drawImage(baseCanvas, 0, 0);

    if (text.trim()) {
      const renderScale = out.width / Math.max(1, origPageSize.w);
      const pxSize = Math.max(8, fontSize * renderScale);
      const x = (out.width * posX) / 100;
      const y = (out.height * posY) / 100;

      ctx.fillStyle = colorHex;
      ctx.font = `${pxSize}px Helvetica, Arial, sans-serif`;
      ctx.textBaseline = 'top';
      ctx.fillText(text, x, y);
    }
  }, [baseCanvas, origPageSize, text, posX, posY, fontSize, colorHex]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setError(null);
    try {
      const bytes = new Uint8Array(await selected.arrayBuffer());
      const pdfjsLib = await getPdf28Js();
      const doc = await pdfjsLib.getDocument({ data: new Uint8Array(bytes.slice(0)) }).promise;
      const total = doc.numPages;
      await closePdf28Document(doc);

      setPdfName(selected.name);
      setPdfBytes(bytes);
      setNumPages(total);
      setTargetPage(1);
    } catch {
      setError('Could not load this PDF file. Upload a valid, unencrypted PDF.');
    }
  };

  const handleDownloadPdf = async () => {
    if (!pdfBytes || !text.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const pdfDoc = await PDFDocument.load(pdfBytes);
      const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const page = pdfDoc.getPage(targetPage - 1);
      const { width: pw, height: ph } = page.getSize();
      const { r, g, b } = parseHexRgbNormalized(colorHex);

      // Sanitize to WinAnsi-safe characters for StandardFonts.Helvetica
      const safeText = text.replace(/[^\x20-\x7E\xA0-\xFF]/g, '-');
      const x = (pw * posX) / 100;
      const yTop = (ph * posY) / 100;
      const pdfY = Math.max(4, ph - yTop - fontSize);

      page.drawText(safeText, {
        x,
        y: pdfY,
        size: fontSize,
        font: helvetica,
        color: rgb(r, g, b),
      });

      const outBytes = await pdfDoc.save();
      const base = (pdfName || 'document').replace(/\.pdf$/i, '');
      downloadPdfBytes(`${base}-text-added.pdf`, outBytes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to embed text into PDF.');
    } finally {
      setSaving(false);
    }
  };

  const handleClear = () => {
    setPdfName('');
    setPdfBytes(null);
    setNumPages(0);
    setBaseCanvas(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        aria-label="Upload PDF to Add Text"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {pdfName || 'Upload a PDF to Add Custom Text (Helvetica) on Any Page'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Position text with X/Y sliders, font size, and color picker with live Canvas preview &amp; pdf-lib export.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{pdfBytes ? 'Change PDF' : 'Upload PDF'}</span>
          </button>
          {pdfBytes && (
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

      {pdfBytes && numPages > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#0A1633] flex items-center gap-1.5">
                <Type className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>Text to Embed</span>
              </span>
              <input
                type="text"
                aria-label="Text to Embed in PDF"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type annotation or label..."
                className="w-full rounded-lg border border-[#0A1633]/20 bg-white px-3 py-2 text-xs font-semibold text-[#0A1633]"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#0A1633]">Target Page</span>
                <select
                  aria-label="Select Target Page"
                  value={targetPage}
                  onChange={(e) => setTargetPage(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#0A1633]/20 bg-white px-3 py-2 text-xs font-mono font-bold text-[#0A1633]"
                >
                  {Array.from({ length: numPages }, (_, i) => i + 1).map((p) => (
                    <option key={p} value={p}>
                      Page {p} of {numPages}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#0A1633]">Text Color</span>
                <div className="flex items-center gap-2 rounded-lg border border-[#0A1633]/20 bg-white px-2.5 py-1.5">
                  <input
                    type="color"
                    aria-label="Text Color Picker"
                    value={colorHex}
                    onChange={(e) => setColorHex(e.target.value)}
                    className="w-6 h-6 cursor-pointer rounded border-0"
                  />
                  <span className="text-xs font-mono font-bold text-[#0A1633]">{colorHex.toUpperCase()}</span>
                </div>
              </label>
            </div>

            <label className="block space-y-1">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <span>Font Size (Helvetica)</span>
                <span className="font-mono text-[#7C3AED]">{fontSize} pt</span>
              </div>
              <input
                type="range"
                aria-label="Font Size Slider"
                min={10}
                max={72}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <span>Horizontal Position (X)</span>
                <span className="font-mono text-[#7C3AED]">{posX}%</span>
              </div>
              <input
                type="range"
                aria-label="Text X Position"
                min={0}
                max={90}
                value={posX}
                onChange={(e) => setPosX(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <span>Vertical Position (Y)</span>
                <span className="font-mono text-[#7C3AED]">{posY}%</span>
              </div>
              <input
                type="range"
                aria-label="Text Y Position"
                min={0}
                max={92}
                value={posY}
                onChange={(e) => setPosY(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </label>

            <button
              type="button"
              onClick={() => void handleDownloadPdf()}
              disabled={!text.trim() || saving}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{saving ? 'Embedding Text...' : 'Download PDF with Text'}</span>
            </button>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
            <p className="text-xs font-bold text-[#0A1633]/75">
              Live Text Overlay Preview (Page {targetPage})
            </p>
            <canvas
              ref={previewCanvasRef}
              data-testid="pat-canvas"
              className="mx-auto max-w-full max-h-[440px] object-contain rounded-lg border border-[#0A1633]/15 bg-white shadow-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
};
