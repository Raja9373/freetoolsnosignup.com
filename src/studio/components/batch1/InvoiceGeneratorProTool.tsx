import React, { useMemo, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { BookmarkCheck, Download, Plus, Printer, Trash2, Upload } from 'lucide-react';

interface InvoiceItem {
  id: string;
  name: string;
  qty: number;
  price: number;
  gstPct: number;
}

const TEMPLATE_STORAGE_KEY = 'ftns_gst_invoice_template_v1';

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigitsToWords(n: number): string {
  if (n < 20) return ONES[n];
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? ' ' + ONES[n % 10] : ''}`.trim();
}

function threeDigitsToWords(n: number): string {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  return `${h ? ONES[h] + ' Hundred' : ''}${h && rem ? ' ' : ''}${rem ? twoDigitsToWords(rem) : ''}`.trim();
}

export function numberToWordsCurrency(amount: number, currencySymbol: string): string {
  const rounded = Math.round(Math.max(0, amount));
  const unitName =
    currencySymbol === '₹'
      ? 'Rupees'
      : currencySymbol === '$'
        ? 'Dollars'
        : currencySymbol === '€'
          ? 'Euros'
          : 'Pounds';

  if (rounded === 0) return `Zero ${unitName} Only`;

  if (currencySymbol === '₹') {
    const crore = Math.floor(rounded / 10000000);
    const lakh = Math.floor((rounded % 10000000) / 100000);
    const thousand = Math.floor((rounded % 100000) / 1000);
    const rest = rounded % 1000;
    const parts: string[] = [];
    if (crore) parts.push(`${twoDigitsToWords(crore)} Crore`);
    if (lakh) parts.push(`${twoDigitsToWords(lakh)} Lakh`);
    if (thousand) parts.push(`${twoDigitsToWords(thousand)} Thousand`);
    if (rest) parts.push(threeDigitsToWords(rest));
    return `${parts.join(' ').trim()} Rupees Only`;
  }

  const million = Math.floor(rounded / 1000000);
  const thousand = Math.floor((rounded % 1000000) / 1000);
  const rest = rounded % 1000;
  const parts: string[] = [];
  if (million) parts.push(`${threeDigitsToWords(million)} Million`);
  if (thousand) parts.push(`${threeDigitsToWords(thousand)} Thousand`);
  if (rest) parts.push(threeDigitsToWords(rest));
  return `${parts.join(' ').trim()} ${unitName} Only`;
}

function sanitizeAscii(str: string): string {
  return str.replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ').trim();
}

export const InvoiceGeneratorProTool: React.FC = () => {
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [businessName, setBusinessName] = useState('Apex Digital Solutions Pvt Ltd');
  const [gstin, setGstin] = useState('07AABCU9603R1ZM');
  const [businessAddress, setBusinessAddress] = useState('Connaught Place, New Delhi 110001');
  const [logoDataUrl, setLogoDataUrl] = useState('');

  const [clientName, setClientName] = useState('Horizon Retail Co.');
  const [clientAddress, setClientAddress] = useState('MG Road, Bengaluru 560001');
  const [invoiceNo, setInvoiceNo] = useState('INV-2026-0104');
  const [invoiceDate, setInvoiceDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentTerms, setPaymentTerms] = useState('Due within 14 days via UPI / NEFT');
  const [currency, setCurrency] = useState<'₹' | '$' | '€' | '£'>('₹');
  const [taxMode, setTaxMode] = useState<'cgst_sgst' | 'igst'>('cgst_sgst');
  const [discountPct, setDiscountPct] = useState(0);

  const [items, setItems] = useState<InvoiceItem[]>([
    { id: 'i1', name: 'Website UI Redesign Package', qty: 1, price: 8000, gstPct: 18 },
    { id: 'i2', name: 'SEO Audit & Schema Setup', qty: 2, price: 1000, gstPct: 18 },
  ]);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const totals = useMemo(() => {
    let subtotal = 0;
    let totalTax = 0;

    items.forEach((it) => {
      const base = Math.max(0, it.qty) * Math.max(0, it.price);
      const afterItemDiscount = base * (1 - Math.max(0, Math.min(90, discountPct)) / 100);
      subtotal += base;
      totalTax += (afterItemDiscount * Math.max(0, it.gstPct)) / 100;
    });

    const discountAmt = (subtotal * Math.max(0, Math.min(90, discountPct))) / 100;
    const taxableTotal = subtotal - discountAmt;
    const grandTotal = taxableTotal + totalTax;
    const cgst = taxMode === 'cgst_sgst' ? totalTax / 2 : 0;
    const sgst = taxMode === 'cgst_sgst' ? totalTax / 2 : 0;
    const igst = taxMode === 'igst' ? totalTax : 0;

    return {
      subtotal,
      discountAmt,
      taxableTotal,
      totalTax,
      cgst,
      sgst,
      igst,
      grandTotal,
      words: numberToWordsCurrency(grandTotal, currency),
    };
  }, [items, discountPct, taxMode, currency]);

  const handleSaveTemplate = () => {
    try {
      localStorage.setItem(
        TEMPLATE_STORAGE_KEY,
        JSON.stringify({ businessName, gstin, businessAddress, paymentTerms, currency, taxMode }),
      );
      setSavedNotice('Business header & GST defaults saved in your browser!');
      setTimeout(() => setSavedNotice(null), 2600);
    } catch {
      setSavedNotice('Could not write to localStorage.');
    }
  };

  const handleLoadTemplate = () => {
    try {
      const raw = localStorage.getItem(TEMPLATE_STORAGE_KEY);
      if (!raw) {
        setSavedNotice('No saved template found yet.');
        return;
      }
      const parsed = JSON.parse(raw);
      if (parsed.businessName) setBusinessName(parsed.businessName);
      if (parsed.gstin) setGstin(parsed.gstin);
      if (parsed.businessAddress) setBusinessAddress(parsed.businessAddress);
      if (parsed.paymentTerms) setPaymentTerms(parsed.paymentTerms);
      if (parsed.currency) setCurrency(parsed.currency);
      if (parsed.taxMode) setTaxMode(parsed.taxMode);
      setSavedNotice('Loaded saved business template!');
      setTimeout(() => setSavedNotice(null), 2400);
    } catch {
      setSavedNotice('Could not read saved template.');
    }
  };

  const handleDownloadPdf = async () => {
    setIsExporting(true);
    try {
      const doc = await PDFDocument.create();
      const page = doc.addPage([595.28, 841.89]);
      const { width, height } = page.getSize();
      const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
      const fontReg = await doc.embedFont(StandardFonts.Helvetica);

      const curCode =
        currency === '₹' ? 'INR ' : currency === '$' ? 'USD ' : currency === '€' ? 'EUR ' : 'GBP ';

      // Navy Header
      page.drawRectangle({ x: 0, y: height - 108, width, height: 108, color: rgb(10 / 255, 22 / 255, 51 / 255) });
      page.drawText('TAX INVOICE', { x: 40, y: height - 42, size: 18, font: fontBold, color: rgb(229 / 255, 193 / 255, 88 / 255) });
      page.drawText(sanitizeAscii(businessName), { x: 40, y: height - 64, size: 13, font: fontBold, color: rgb(1, 1, 1) });
      page.drawText(sanitizeAscii(`GSTIN: ${gstin} | ${businessAddress}`), {
        x: 40,
        y: height - 84,
        size: 9.5,
        font: fontReg,
        color: rgb(0.85, 0.88, 0.94),
      });

      if (logoDataUrl) {
        try {
          const bytes = await fetch(logoDataUrl).then((r) => r.arrayBuffer());
          const logoImg = logoDataUrl.includes('image/jpeg') ? await doc.embedJpg(bytes) : await doc.embedPng(bytes);
          page.drawImage(logoImg, { x: width - 104, y: height - 92, width: 64, height: 64 });
        } catch {
          // Skip invalid logo
        }
      }

      // Bill To & Invoice Meta
      let y = height - 138;
      page.drawText('BILL TO:', { x: 40, y, size: 9, font: fontBold, color: rgb(0.4, 0.45, 0.55) });
      page.drawText(`Invoice No: ${sanitizeAscii(invoiceNo)}`, { x: width - 210, y, size: 10, font: fontBold, color: rgb(0.06, 0.09, 0.16) });
      y -= 15;
      page.drawText(sanitizeAscii(clientName), { x: 40, y, size: 11.5, font: fontBold, color: rgb(0.06, 0.09, 0.16) });
      page.drawText(`Date: ${invoiceDate}`, { x: width - 210, y, size: 10, font: fontReg, color: rgb(0.2, 0.25, 0.35) });
      y -= 14;
      page.drawText(sanitizeAscii(clientAddress), { x: 40, y, size: 9.5, font: fontReg, color: rgb(0.25, 0.3, 0.4) });

      // Table Header
      y -= 32;
      page.drawRectangle({ x: 40, y: y - 6, width: width - 80, height: 24, color: rgb(0.95, 0.96, 0.98) });
      page.drawText('Item', { x: 48, y: y + 2, size: 9.5, font: fontBold, color: rgb(0.06, 0.09, 0.16) });
      page.drawText('Qty', { x: 300, y: y + 2, size: 9.5, font: fontBold, color: rgb(0.06, 0.09, 0.16) });
      page.drawText('Price', { x: 350, y: y + 2, size: 9.5, font: fontBold, color: rgb(0.06, 0.09, 0.16) });
      page.drawText('GST', { x: 425, y: y + 2, size: 9.5, font: fontBold, color: rgb(0.06, 0.09, 0.16) });
      page.drawText('Total', { x: 480, y: y + 2, size: 9.5, font: fontBold, color: rgb(0.06, 0.09, 0.16) });

      y -= 24;
      for (const it of items) {
        if (y < 160) break;
        const lineBase = it.qty * it.price;
        const lineTax = (lineBase * (1 - discountPct / 100) * it.gstPct) / 100;
        const lineTotal = lineBase * (1 - discountPct / 100) + lineTax;
        page.drawText(sanitizeAscii(it.name).slice(0, 42), { x: 48, y, size: 9.5, font: fontReg, color: rgb(0.1, 0.14, 0.2) });
        page.drawText(String(it.qty), { x: 300, y, size: 9.5, font: fontReg });
        page.drawText(`${curCode}${it.price.toFixed(2)}`, { x: 350, y, size: 9.5, font: fontReg });
        page.drawText(`${it.gstPct}%`, { x: 425, y, size: 9.5, font: fontReg });
        page.drawText(`${curCode}${lineTotal.toFixed(2)}`, { x: 480, y, size: 9.5, font: fontBold });
        y -= 20;
      }

      // Totals Box
      y -= 14;
      page.drawLine({ start: { x: 40, y: y + 12 }, end: { x: width - 40, y: y + 12 }, thickness: 1, color: rgb(0.85, 0.87, 0.9) });
      page.drawText(`Subtotal: ${curCode}${totals.subtotal.toFixed(2)}`, { x: 330, y, size: 10, font: fontReg });
      y -= 16;
      if (totals.discountAmt > 0) {
        page.drawText(`Discount (${discountPct}%): -${curCode}${totals.discountAmt.toFixed(2)}`, { x: 330, y, size: 10, font: fontReg });
        y -= 16;
      }
      if (taxMode === 'cgst_sgst') {
        page.drawText(`CGST: ${curCode}${totals.cgst.toFixed(2)}`, { x: 330, y, size: 10, font: fontReg });
        y -= 15;
        page.drawText(`SGST: ${curCode}${totals.sgst.toFixed(2)}`, { x: 330, y, size: 10, font: fontReg });
      } else {
        page.drawText(`IGST: ${curCode}${totals.igst.toFixed(2)}`, { x: 330, y, size: 10, font: fontReg });
      }
      y -= 20;
      page.drawText(`GRAND TOTAL: ${curCode}${totals.grandTotal.toFixed(2)}`, {
        x: 330,
        y,
        size: 11.5,
        font: fontBold,
        color: rgb(10 / 255, 22 / 255, 51 / 255),
      });

      y -= 24;
      const wordsLine = `Amount in Words: ${sanitizeAscii(totals.words)}`;
      const wordChunks: string[] = [];
      let remWords = wordsLine;
      while (remWords.length > 82) {
        const idx = remWords.lastIndexOf(' ', 82);
        const cut = idx > 30 ? idx : 82;
        wordChunks.push(remWords.slice(0, cut).trim());
        remWords = remWords.slice(cut).trim();
      }
      if (remWords) wordChunks.push(remWords);
      for (const chunk of wordChunks) {
        page.drawText(chunk, {
          x: 40,
          y,
          size: 9.5,
          font: fontBold,
          color: rgb(0.15, 0.2, 0.3),
        });
        y -= 14;
      }
      y -= 4;
      page.drawText(`Payment Terms: ${sanitizeAscii(paymentTerms)}`, {
        x: 40,
        y,
        size: 9,
        font: fontReg,
        color: rgb(0.35, 0.4, 0.48),
      });

      const saved = await doc.save();
      const blob = new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(invoiceNo || 'invoice').toLowerCase()}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <input
        ref={logoInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => setLogoDataUrl(String(reader.result || ''));
          reader.readAsDataURL(f);
        }}
        className="hidden"
      />

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSaveTemplate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#0A1633]/20 text-xs font-semibold text-[#0A1633] cursor-pointer"
          >
            <BookmarkCheck className="w-3.5 h-3.5 text-[#C9A227]" />
            <span>Save as Template</span>
          </button>
          <button
            type="button"
            onClick={handleLoadTemplate}
            className="px-3.5 py-2 rounded-lg bg-white border border-[#0A1633]/20 text-xs font-semibold text-[#0A1633] cursor-pointer"
          >
            Load Saved Template
          </button>
          {savedNotice && <span className="text-xs font-semibold text-emerald-700">{savedNotice}</span>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isExporting}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? 'Generating PDF...' : 'Download PDF'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0A1633]/20 text-xs font-semibold text-[#0A1633] cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Form Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0A1633]">Your Business</span>
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" /> {logoDataUrl ? 'Change Logo' : 'Upload Logo'}
            </button>
          </div>
          <input
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Business Name"
            className="w-full h-9 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          />
          <input
            type="text"
            value={gstin}
            onChange={(e) => setGstin(e.target.value)}
            placeholder="GSTIN / Tax ID"
            className="w-full h-9 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-mono"
          />
          <input
            type="text"
            value={businessAddress}
            onChange={(e) => setBusinessAddress(e.target.value)}
            placeholder="Business Address"
            className="w-full h-9 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          />
        </div>

        <div className="p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 space-y-3">
          <span className="block text-xs font-bold uppercase tracking-wider text-[#0A1633]">
            Client & Invoice Meta
          </span>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Client Name"
              className="h-9 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
            />
            <input
              type="text"
              value={invoiceNo}
              onChange={(e) => setInvoiceNo(e.target.value)}
              placeholder="Invoice No"
              className="h-9 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-mono"
            />
          </div>
          <input
            type="text"
            value={clientAddress}
            onChange={(e) => setClientAddress(e.target.value)}
            placeholder="Client Address"
            className="w-full h-9 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              className="h-9 px-2 rounded-lg border border-[#0A1633]/20 bg-white text-xs"
            />
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as '₹' | '$' | '€' | '£')}
              className="h-9 px-2 rounded-lg border border-[#0A1633]/20 bg-white text-xs"
            >
              <option value="₹">INR (₹)</option>
              <option value="$">USD ($)</option>
              <option value="€">EUR (€)</option>
              <option value="£">GBP (£)</option>
            </select>
            <select
              value={taxMode}
              onChange={(e) => setTaxMode(e.target.value as 'cgst_sgst' | 'igst')}
              className="h-9 px-2 rounded-lg border border-[#0A1633]/20 bg-white text-xs"
            >
              <option value="cgst_sgst">CGST + SGST</option>
              <option value="igst">IGST Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Line Items Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0A1633]">
            Invoice Items & GST %
          </span>
          <button
            type="button"
            onClick={() =>
              setItems((prev) => [
                ...prev,
                { id: `item-${Date.now()}`, name: 'New Item / Service', qty: 1, price: 500, gstPct: 18 },
              ])
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0A1633] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Row
          </button>
        </div>

        <div className="space-y-2">
          {items.map((it) => (
            <div key={it.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-[#FAF8F3] p-2.5 rounded-xl border border-[#0A1633]/10">
              <input
                type="text"
                value={it.name}
                onChange={(e) =>
                  setItems((prev) => prev.map((x) => (x.id === it.id ? { ...x, name: e.target.value } : x)))
                }
                placeholder="Item description"
                className="sm:col-span-5 h-9 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-xs sm:text-sm"
              />
              <input
                type="number"
                min={1}
                value={it.qty}
                onChange={(e) =>
                  setItems((prev) => prev.map((x) => (x.id === it.id ? { ...x, qty: Number(e.target.value) || 0 } : x)))
                }
                placeholder="Qty"
                className="sm:col-span-2 h-9 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-xs sm:text-sm tabular-nums"
              />
              <input
                type="number"
                min={0}
                value={it.price}
                onChange={(e) =>
                  setItems((prev) => prev.map((x) => (x.id === it.id ? { ...x, price: Number(e.target.value) || 0 } : x)))
                }
                placeholder="Price"
                className="sm:col-span-2 h-9 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-xs sm:text-sm tabular-nums"
              />
              <select
                value={it.gstPct}
                onChange={(e) =>
                  setItems((prev) => prev.map((x) => (x.id === it.id ? { ...x, gstPct: Number(e.target.value) } : x)))
                }
                className="sm:col-span-2 h-9 px-2 rounded-lg border border-[#0A1633]/20 bg-white text-xs"
              >
                {[0, 5, 12, 18, 28].map((rate) => (
                  <option key={rate} value={rate}>GST {rate}%</option>
                ))}
              </select>
              <button
                type="button"
                disabled={items.length <= 1}
                onClick={() => setItems((prev) => prev.filter((x) => x.id !== it.id))}
                className="sm:col-span-1 h-9 flex items-center justify-center text-red-600 disabled:opacity-30 cursor-pointer"
                aria-label="Remove item row"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block text-xs">
            <span className="font-semibold text-[#0A1633]">Discount (%)</span>
            <input
              type="number"
              min={0}
              max={90}
              value={discountPct}
              onChange={(e) => setDiscountPct(Number(e.target.value) || 0)}
              className="mt-1 w-full h-9 px-3 rounded-lg border border-[#0A1633]/20 text-sm tabular-nums"
            />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[#0A1633]">Payment Terms / Notes</span>
            <input
              type="text"
              value={paymentTerms}
              onChange={(e) => setPaymentTerms(e.target.value)}
              className="mt-1 w-full h-9 px-3 rounded-lg border border-[#0A1633]/20 text-sm"
            />
          </label>
        </div>
      </div>

      {/* Live Shop-Style GST Invoice Preview */}
      <div
        id="notion-printable-sheet"
        className="rounded-xl border border-[#0A1633]/20 bg-white overflow-hidden shadow-sm"
      >
        <div className="bg-[#0A1633] text-white p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#E5C158]">
              Tax Invoice
            </div>
            <h3 className="font-display font-extrabold text-lg sm:text-xl mt-0.5">{businessName}</h3>
            <p className="text-xs text-white/75">GSTIN: {gstin} · {businessAddress}</p>
          </div>
          {logoDataUrl && (
            <img src={logoDataUrl} alt="Business Logo" className="w-14 h-14 rounded-lg object-contain bg-white p-1" />
          )}
        </div>

        <div className="p-5 space-y-4 text-xs sm:text-sm text-[#0A1633]">
          <div className="flex flex-wrap justify-between gap-4 pb-3 border-b border-[#0A1633]/10">
            <div>
              <span className="text-[11px] font-bold uppercase text-[#0A1633]/55">Billed To</span>
              <div className="font-bold">{clientName}</div>
              <div className="text-xs text-[#0A1633]/75">{clientAddress}</div>
            </div>
            <div className="text-right">
              <div className="font-bold">Invoice #: {invoiceNo}</div>
              <div className="text-xs text-[#0A1633]/75">Date: {invoiceDate}</div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#FAF8F3] border-y border-[#0A1633]/15">
                  <th className="py-2 px-2 font-bold">Item</th>
                  <th className="py-2 px-2 font-bold text-right">Qty</th>
                  <th className="py-2 px-2 font-bold text-right">Price</th>
                  <th className="py-2 px-2 font-bold text-right">GST</th>
                  <th className="py-2 px-2 font-bold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0A1633]/10">
                {items.map((it) => {
                  const base = it.qty * it.price;
                  const net = base * (1 - discountPct / 100);
                  const totalRow = net + (net * it.gstPct) / 100;
                  return (
                    <tr key={it.id}>
                      <td className="py-2 px-2 font-medium">{it.name}</td>
                      <td className="py-2 px-2 text-right tabular-nums">{it.qty}</td>
                      <td className="py-2 px-2 text-right tabular-nums">{currency}{it.price.toFixed(2)}</td>
                      <td className="py-2 px-2 text-right tabular-nums">{it.gstPct}%</td>
                      <td className="py-2 px-2 text-right font-semibold tabular-nums">{currency}{totalRow.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-3 border-t border-[#0A1633]/15">
            <div className="space-y-1 text-xs">
              <div className="font-bold text-[#0A1633]">Amount in Words:</div>
              <div className="italic font-semibold text-[#1D4ED8]">{totals.words}</div>
              <div className="text-[#0A1633]/65 pt-1">Terms: {paymentTerms}</div>
            </div>

            <div className="w-full sm:w-64 space-y-1.5 text-xs sm:text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums">{currency}{totals.subtotal.toFixed(2)}</span>
              </div>
              {totals.discountAmt > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount ({discountPct}%)</span>
                  <span className="tabular-nums">-{currency}{totals.discountAmt.toFixed(2)}</span>
                </div>
              )}
              {taxMode === 'cgst_sgst' ? (
                <>
                  <div className="flex justify-between">
                    <span>CGST</span>
                    <span className="tabular-nums">{currency}{totals.cgst.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>SGST</span>
                    <span className="tabular-nums">{currency}{totals.sgst.toFixed(2)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between">
                  <span>IGST</span>
                  <span className="tabular-nums">{currency}{totals.igst.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-[#0A1633]/20 font-display font-extrabold text-base text-[#0A1633]">
                <span>Grand Total</span>
                <span className="tabular-nums">{currency}{totals.grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
