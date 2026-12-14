import React, { useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Check, Copy, Download, FileText, Trash2, Upload } from 'lucide-react';
import {
  downloadTextFile,
  formatBytes,
  renderPdfPageToCanvas,
} from './pdf28Export';

interface PageDimRow {
  pageNumber: number;
  widthPt: number;
  heightPt: number;
  widthIn: string;
  heightIn: string;
}

interface PdfMetadataReport {
  fileName: string;
  fileSize: number;
  pdfVersion: string;
  pageCount: number;
  title: string;
  author: string;
  subject: string;
  creator: string;
  producer: string;
  creationDate: string;
  pageSizes: PageDimRow[];
  firstPagePreview: string;
}

function detectPdfVersion(bytes: Uint8Array): string {
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, 32));
  const match = head.match(/%PDF-(\d+\.\d+)/);
  return match ? `PDF ${match[1]}` : 'Unknown';
}

export const PdfInfoViewerTool: React.FC = () => {
  const [info, setInfo] = useState<PdfMetadataReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setError(null);
    setCopied(false);
    setLoading(true);

    try {
      const bytes = new Uint8Array(await selected.arrayBuffer());
      const pdfVersion = detectPdfVersion(bytes);
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const pages = doc.getPages();

      const pageSizes: PageDimRow[] = pages.map((p, idx) => {
        const { width, height } = p.getSize();
        return {
          pageNumber: idx + 1,
          widthPt: Math.round(width),
          heightPt: Math.round(height),
          widthIn: (width / 72).toFixed(2),
          heightIn: (height / 72).toFixed(2),
        };
      });

      const created = doc.getCreationDate();
      let firstPagePreview = '';
      try {
        const rendered = await renderPdfPageToCanvas(bytes, 1, 1.1);
        firstPagePreview = rendered.dataUrl;
      } catch {
        firstPagePreview = '';
      }

      setInfo({
        fileName: selected.name,
        fileSize: selected.size,
        pdfVersion,
        pageCount: pages.length,
        title: doc.getTitle() || 'Not set',
        author: doc.getAuthor() || 'Not set',
        subject: doc.getSubject() || 'Not set',
        creator: doc.getCreator() || 'Not set',
        producer: doc.getProducer() || 'Not set',
        creationDate: created ? created.toISOString() : 'Not set',
        pageSizes,
        firstPagePreview,
      });
    } catch {
      setError('Could not inspect this PDF file. Upload a valid PDF document.');
      setInfo(null);
    } finally {
      setLoading(false);
    }
  };

  const buildReport = (): string => {
    if (!info) return '';
    const sizeLines = info.pageSizes.map(
      (p) => `  Page ${p.pageNumber}: ${p.widthPt} × ${p.heightPt} pt (${p.widthIn}" × ${p.heightIn}")`,
    );
    return [
      'PDF Metadata & Structure Report',
      '===============================',
      `File Name: ${info.fileName}`,
      `File Size: ${formatBytes(info.fileSize)} (${info.fileSize.toLocaleString()} bytes)`,
      `PDF Version: ${info.pdfVersion}`,
      `Pages: ${info.pageCount}`,
      `Title: ${info.title}`,
      `Author: ${info.author}`,
      `Subject: ${info.subject}`,
      `Creator: ${info.creator}`,
      `Producer: ${info.producer}`,
      `Creation Date: ${info.creationDate}`,
      '',
      'Page Dimensions:',
      ...sizeLines,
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
    if (!report || !info) return;
    const base = info.fileName.replace(/\.pdf$/i, '');
    downloadTextFile(`${base}-pdf-info.txt`, report);
  };

  const handleClear = () => {
    setInfo(null);
    setCopied(false);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        aria-label="Upload PDF to Inspect Metadata"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#0A1633]/20 bg-[#FAF8F3] p-5">
        <div>
          <p className="text-sm font-bold text-[#0A1633]">
            {info ? info.fileName : 'Upload a PDF to Inspect Title, Author, Version, Page Sizes & Preview'}
          </p>
          <p className="text-xs text-[#0A1633]/65">
            Reads real PDF header version, metadata dictionary, per-page dimensions, and renders Page 1 locally.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{info ? 'Change PDF' : 'Upload PDF'}</span>
          </button>
          {info && (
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

      {loading && (
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-6 text-center text-xs font-semibold text-[#0A1633]/70">
          Reading PDF metadata and rendering Page 1...
        </div>
      )}

      {info && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
              <p className="text-xs text-white/75 font-semibold">Total Pages</p>
              <p data-testid="piv-pages" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {info.pageCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">PDF Version</p>
              <p data-testid="piv-version" className="mt-1 text-xl font-extrabold text-[#7C3AED]">
                {info.pdfVersion}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">File Size</p>
              <p data-testid="piv-size" className="mt-1 text-lg font-extrabold text-[#0A1633] tabular-nums">
                {formatBytes(info.fileSize)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
              <p className="text-xs text-[#0A1633]/65 font-semibold">Author</p>
              <p data-testid="piv-author" className="mt-1 text-sm font-extrabold text-[#0A1633] truncate">
                {info.author}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
              <p className="text-xs font-bold text-[#0A1633]/75 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>First Page Preview</span>
              </p>
              {info.firstPagePreview ? (
                <img
                  src={info.firstPagePreview}
                  data-testid="piv-preview"
                  alt="First page of PDF"
                  className="mx-auto max-h-[340px] object-contain rounded-lg border border-[#0A1633]/15 bg-white"
                />
              ) : (
                <div className="py-10 text-center text-xs text-[#0A1633]/55">Preview unavailable</div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs">
                <div className="flex justify-between gap-3">
                  <span className="text-[#0A1633]/65 font-semibold">Title</span>
                  <span data-testid="piv-title" className="font-bold text-[#0A1633] text-right">
                    {info.title}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#0A1633]/65 font-semibold">Author</span>
                  <span className="font-bold text-[#0A1633] text-right">{info.author}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#0A1633]/65 font-semibold">Creator / Producer</span>
                  <span className="font-mono text-[#0A1633] text-right">
                    {info.creator} / {info.producer}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#0A1633]/65 font-semibold">Creation Date</span>
                  <span data-testid="piv-created" className="font-mono font-bold text-[#7C3AED] text-right">
                    {info.creationDate}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-[#0A1633]/12 overflow-hidden">
                <div className="bg-[#0A1633] text-white px-4 py-2 text-xs font-bold">
                  Per-Page Dimensions (W × H)
                </div>
                <div className="max-h-[200px] overflow-y-auto">
                  <table data-testid="piv-pagesizes" className="w-full text-xs">
                    <thead className="bg-[#FAF8F3] text-[#0A1633]/75 border-b border-[#0A1633]/10">
                      <tr>
                        <th className="text-left px-4 py-2 font-bold">Page</th>
                        <th className="text-right px-4 py-2 font-bold">Points (pt)</th>
                        <th className="text-right px-4 py-2 font-bold">Inches (in)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0A1633]/10">
                      {info.pageSizes.map((row) => (
                        <tr key={row.pageNumber} className="bg-white">
                          <td className="px-4 py-2 font-bold text-[#0A1633]">Page {row.pageNumber}</td>
                          <td className="px-4 py-2 text-right font-mono font-bold text-[#7C3AED]">
                            {row.widthPt} × {row.heightPt} pt
                          </td>
                          <td className="px-4 py-2 text-right font-mono text-[#0A1633]/75">
                            {row.widthIn}&Prime; × {row.heightIn}&Prime;
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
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
