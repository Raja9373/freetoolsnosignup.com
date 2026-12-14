import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, PenTool, Trash2, Upload } from 'lucide-react';
import {
  closePdf28Document,
  downloadPdfBytes,
  getPdf28Js,
  renderPdfPageToCanvas,
} from './pdf28Export';

export const PdfAddSignatureImageTool: React.FC = () => {
  const [pdfName, setPdfName] = useState('');
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [targetPage, setTargetPage] = useState(1);

  const [sigName, setSigName] = useState('');
  const [sigBytes, setSigBytes] = useState<Uint8Array | null>(null);
  const [sigImg, setSigImg] = useState<HTMLImageElement | null>(null);
  const [sigUrl, setSigUrl] = useState<string | null>(null);

  // Position X/Y as percentage (0-100% of page width/height from top-left) and width % (10-60%)
  const [posX, setPosX] = useState(60);
  const [posY, setPosY] = useState(78);
  const [sizePct, setSizePct] = useState(26);

  const [baseCanvas, setBaseCanvas] = useState<HTMLCanvasElement | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const sigInputRef = useRef<HTMLInputElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      if (sigUrl) URL.revokeObjectURL(sigUrl);
    };
  }, [sigUrl]);

  // Render selected PDF page whenever PDF or targetPage changes
  useEffect(() => {
    if (!pdfBytes || numPages === 0) return;
    let cancelled = false;
    void renderPdfPageToCanvas(pdfBytes, targetPage, 1.5)
      .then((res) => {
        if (!cancelled) setBaseCanvas(res.canvas);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to render page.');
      });
    return () => {
      cancelled = true;
    };
  }, [pdfBytes, numPages, targetPage]);

  // Composite live preview (PDF page + positioned signature PNG) directly on Canvas
  useEffect(() => {
    const out = previewCanvasRef.current;
    if (!out || !baseCanvas) return;
    out.width = baseCanvas.width;
    out.height = baseCanvas.height;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, out.width, out.height);
    ctx.drawImage(baseCanvas, 0, 0);

    if (sigImg) {
      const drawW = (out.width * sizePct) / 100;
      const drawH = (drawW * sigImg.naturalHeight) / Math.max(1, sigImg.naturalWidth);
      const x = ((out.width - drawW) * posX) / 100;
      const y = ((out.height - drawH) * posY) / 100;

      ctx.drawImage(sigImg, x, y, drawW, drawH);
      ctx.strokeStyle = 'rgba(124, 58, 237, 0.7)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(x, y, drawW, drawH);
      ctx.setLineDash([]);
    }
  }, [baseCanvas, sigImg, posX, posY, sizePct]);

  const handlePdfChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      setError('Could not open this PDF file.');
    }
  };

  const handleSigChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setError(null);
    try {
      const bytes = new Uint8Array(await selected.arrayBuffer());
      const url = URL.createObjectURL(selected);
      const img = new Image();
      await new Promise<void>((res, rej) => {
        img.onload = () => res();
        img.onerror = () => rej(new Error('Invalid signature image'));
        img.src = url;
      });
      if (sigUrl) URL.revokeObjectURL(sigUrl);
      setSigUrl(url);
      setSigImg(img);
      setSigBytes(bytes);
      setSigName(selected.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please upload a valid PNG or JPG signature image.');
    }
  };

  const handleDownloadSigned = async () => {
    if (!pdfBytes || !sigBytes || !sigImg) return;
    setSaving(true);
    setError(null);
    try {
      const pdfDoc = await PDFDocument.load(pdfBytes);
      const isJpg = sigBytes.length >= 3 && sigBytes[0] === 0xff && sigBytes[1] === 0xd8 && sigBytes[2] === 0xff;
      const embedded = isJpg ? await pdfDoc.embedJpg(sigBytes) : await pdfDoc.embedPng(sigBytes);

      const page = pdfDoc.getPage(targetPage - 1);
      const { width: pw, height: ph } = page.getSize();
      const drawW = (pw * sizePct) / 100;
      const drawH = (drawW * embedded.height) / Math.max(1, embedded.width);
      const x = ((pw - drawW) * posX) / 100;
      // Convert top-down UI Y% to PDF bottom-up Y coordinates
      const yFromTop = ((ph - drawH) * posY) / 100;
      const pdfY = ph - yFromTop - drawH;

      page.drawImage(embedded, {
        x,
        y: pdfY,
        width: drawW,
        height: drawH,
      });

      const outBytes = await pdfDoc.save();
      const base = (pdfName || 'document').replace(/\.pdf$/i, '');
      downloadPdfBytes(`${base}-signed.pdf`, outBytes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to embed signature into PDF.');
    } finally {
      setSaving(false);
    }
  };

  const handleClear = () => {
    if (sigUrl) URL.revokeObjectURL(sigUrl);
    setPdfName('');
    setPdfBytes(null);
    setNumPages(0);
    setSigName('');
    setSigBytes(null);
    setSigImg(null);
    setSigUrl(null);
    setBaseCanvas(null);
    setError(null);
    if (pdfInputRef.current) pdfInputRef.current.value = '';
    if (sigInputRef.current) sigInputRef.current.value = '';
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={pdfInputRef}
        type="file"
        accept=".pdf,application/pdf"
        aria-label="Upload PDF to Sign"
        onChange={(e) => void handlePdfChange(e)}
        className="hidden"
      />
      <input
        ref={sigInputRef}
        type="file"
        accept="image/png,image/jpeg"
        aria-label="Upload Signature PNG Image"
        onChange={(e) => void handleSigChange(e)}
        className="hidden"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-4">
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#0A1633] truncate">
              1. PDF Document: {pdfName || 'Not selected'}
            </p>
            <p className="text-[11px] text-[#0A1633]/65">
              {numPages > 0 ? `${numPages} page${numPages > 1 ? 's' : ''} loaded` : 'Upload PDF to sign'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => pdfInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{pdfBytes ? 'Change PDF' : 'Upload PDF'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#7C3AED]/30 bg-[#FAF8F3] p-4">
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#0A1633] truncate">
              2. Signature PNG: {sigName || 'Not selected'}
            </p>
            <p className="text-[11px] text-[#0A1633]/65">Transparent PNG recommended</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => sigInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>{sigBytes ? 'Change PNG' : 'Upload Signature'}</span>
            </button>
            {(pdfBytes || sigBytes) && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear files"
                className="p-2 rounded-xl border border-[#0A1633]/15 bg-white text-[#0A1633]/70 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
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
              <span className="text-xs font-bold text-[#0A1633]">Target Page</span>
              <select
                aria-label="Target Signature Page"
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
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <span>Horizontal Position (X)</span>
                <span className="font-mono text-[#7C3AED]">{posX}%</span>
              </div>
              <input
                type="range"
                aria-label="Signature X Position"
                min={0}
                max={100}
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
                aria-label="Signature Y Position"
                min={0}
                max={100}
                value={posY}
                onChange={(e) => setPosY(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-xs font-bold text-[#0A1633]">
                <span>Signature Width</span>
                <span className="font-mono text-[#7C3AED]">{sizePct}% of page</span>
              </div>
              <input
                type="range"
                aria-label="Signature Size"
                min={8}
                max={65}
                value={sizePct}
                onChange={(e) => setSizePct(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </label>

            <button
              type="button"
              onClick={() => void handleDownloadSigned()}
              disabled={!sigBytes || saving}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{saving ? 'Embedding Signature...' : 'Download Signed PDF'}</span>
            </button>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
            <p className="text-xs font-bold text-[#0A1633]/75">
              Live Signature Placement Preview (Page {targetPage})
            </p>
            <canvas
              ref={previewCanvasRef}
              data-testid="pasi-canvas"
              className="mx-auto max-w-full max-h-[440px] object-contain rounded-lg border border-[#0A1633]/15 bg-white shadow-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
};
