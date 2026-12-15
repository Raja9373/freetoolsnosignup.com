import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, FileSpreadsheet, Plus, Printer, Receipt, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile, fmtMoney } from './fin34Export';

interface LineItem {
  id: number;
  description: string;
  qty: number;
  price: number;
}

export const InvoiceGeneratorTool: React.FC = () => {
  const [currency, setCurrency] = useState<string>('$');
  const [invoiceNo, setInvoiceNo] = useState<string>('INV-2026-001');
  const [invoiceDate, setInvoiceDate] = useState<string>('2026-12-14');
  const [seller, setSeller] = useState<string>('Apex Digital Studio\n120 Market Street, Suite 400');
  const [buyer, setBuyer] = useState<string>('Northwind Traders LLC\n450 Oak Avenue, Austin, TX');
  const [taxPct, setTaxPct] = useState<number>(10);
  const [discountPct, setDiscountPct] = useState<number>(5);
  const [items, setItems] = useState<LineItem[]>([
    { id: 1, description: 'Website UX Design & Audit', qty: 1, price: 1200 },
    { id: 2, description: 'SEO Technical Implementation', qty: 2, price: 400 },
  ]);
  const [copied, setCopied] = useState<boolean>(false);

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (sum, item) => sum + Math.max(0, item.qty) * Math.max(0, item.price),
      0,
    );
    const safeDiscPct = Math.max(0, Math.min(100, Number.isFinite(discountPct) ? discountPct : 0));
    const safeTaxPct = Math.max(0, Math.min(100, Number.isFinite(taxPct) ? taxPct : 0));
    const discountAmt = subtotal * (safeDiscPct / 100);
    const taxable = Math.max(0, subtotal - discountAmt);
    const taxAmt = taxable * (safeTaxPct / 100);
    const grandTotal = taxable + taxAmt;
    return { subtotal, discountAmt, taxable, taxAmt, grandTotal };
  }, [items, taxPct, discountPct]);

  useEffect(() => {
    setCopied(false);
  }, [currency, invoiceNo, invoiceDate, seller, buyer, taxPct, discountPct, items]);

  const addItem = () => {
    const nextId = items.reduce((m, it) => Math.max(m, it.id), 0) + 1;
    setItems((prev) => [...prev, { id: nextId, description: 'Consulting Service', qty: 1, price: 250 }]);
  };

  const removeItem = (id: number) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((it) => it.id !== id) : prev));
  };

  const updateItem = (id: number, field: keyof Omit<LineItem, 'id'>, val: string | number) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, [field]: val } : it)),
    );
  };

  const handleCopy = async () => {
    const lines = [
      `INVOICE ${invoiceNo} (${invoiceDate})`,
      `From: ${seller.replace(/\n+/g, ', ')}`,
      `Bill To: ${buyer.replace(/\n+/g, ', ')}`,
      '',
      ...items.map(
        (it, idx) =>
          `${idx + 1}. ${it.description} | Qty: ${it.qty} × ${fmtMoney(it.price, currency)} = ${fmtMoney(it.qty * it.price, currency)}`,
      ),
      '',
      `Subtotal: ${fmtMoney(totals.subtotal, currency)}`,
      `Discount (${discountPct}%): -${fmtMoney(totals.discountAmt, currency)}`,
      `Tax (${taxPct}%): ${fmtMoney(totals.taxAmt, currency)}`,
      `Grand Total: ${fmtMoney(totals.grandTotal, currency)}`,
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Invoice No', invoiceNo, 'Date', invoiceDate],
      ['Seller', seller.replace(/\n+/g, ' '), 'Buyer', buyer.replace(/\n+/g, ' ')],
      [],
      ['Item Description', 'Quantity', 'Unit Price', 'Line Total'],
      ...items.map((it) => [it.description, it.qty, it.price.toFixed(2), (it.qty * it.price).toFixed(2)]),
      [],
      ['Subtotal', '', '', totals.subtotal.toFixed(2)],
      [`Discount (${discountPct}%)`, '', '', (-totals.discountAmt).toFixed(2)],
      [`Tax (${taxPct}%)`, '', '', totals.taxAmt.toFixed(2)],
      ['Grand Total', '', '', totals.grandTotal.toFixed(2)],
    ];
    downloadCsvFile(`${invoiceNo.toLowerCase()}.csv`, rows);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm print:hidden">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Business Invoice Generator</h2>
              <p className="text-xs text-slate-500">Live line-item subtotal, discount, tax calculation • Print/PDF &amp; CSV export</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Summary'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#16A34A]" />
              Download CSV
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Printer className="h-4 w-4 text-[#E5C158]" />
              Print / Save PDF
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="inv-no" className="mb-1 block text-xs font-semibold text-slate-700">Invoice Number</label>
            <input
              id="inv-no"
              type="text"
              value={invoiceNo}
              onChange={(e) => setInvoiceNo(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="inv-date" className="mb-1 block text-xs font-semibold text-slate-700">Invoice Date</label>
            <input
              id="inv-date"
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="inv-curr" className="mb-1 block text-xs font-semibold text-slate-700">Currency</label>
            <select
              id="inv-curr"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-[#0A1633]"
            >
              <option value="$">$ USD</option>
              <option value="₹">₹ INR</option>
              <option value="€">€ EUR</option>
              <option value="£">£ GBP</option>
            </select>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="inv-seller" className="mb-1 block text-xs font-semibold text-slate-700">Seller / From</label>
            <textarea
              id="inv-seller"
              rows={3}
              value={seller}
              onChange={(e) => setSeller(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3 text-xs text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="inv-buyer" className="mb-1 block text-xs font-semibold text-slate-700">Buyer / Bill To</label>
            <textarea
              id="inv-buyer"
              rows={3}
              value={buyer}
              onChange={(e) => setBuyer(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3 text-xs text-[#0A1633]"
            />
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-600">Invoice Line Items</span>
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1 rounded-lg bg-[#16A34A] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#15803D]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Item
            </button>
          </div>

          <div className="space-y-2">
            {items.map((item, idx) => (
              <div key={item.id} className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-200 bg-[#FAF8F3] p-2.5">
                <input
                  type="text"
                  aria-label={`Item ${idx + 1} description`}
                  value={item.description}
                  onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                  className="col-span-12 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#0A1633] sm:col-span-6"
                />
                <input
                  type="number"
                  min={0}
                  step="any"
                  aria-label={`Item ${idx + 1} quantity`}
                  value={item.qty}
                  onChange={(e) => updateItem(item.id, 'qty', Number(e.target.value))}
                  className="col-span-4 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0A1633] sm:col-span-2"
                />
                <input
                  type="number"
                  min={0}
                  step="any"
                  aria-label={`Item ${idx + 1} price`}
                  value={item.price}
                  onChange={(e) => updateItem(item.id, 'price', Number(e.target.value))}
                  className="col-span-5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0A1633] sm:col-span-2"
                />
                <div className="col-span-2 text-right font-mono text-xs font-bold text-[#0A1633] sm:col-span-1">
                  {fmtMoney(Math.max(0, item.qty) * Math.max(0, item.price), currency)}
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label={`Remove item ${idx + 1}`}
                  className="col-span-1 flex justify-center text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="inv-disc" className="mb-1 block text-xs font-semibold text-slate-700">Discount (%)</label>
            <input
              id="inv-disc"
              type="number"
              min={0}
              max={100}
              step="0.5"
              value={discountPct}
              onChange={(e) => setDiscountPct(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="inv-tax" className="mb-1 block text-xs font-semibold text-slate-700">Tax / GST / VAT (%)</label>
            <input
              id="inv-tax"
              type="number"
              min={0}
              max={100}
              step="0.5"
              value={taxPct}
              onChange={(e) => setTaxPct(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-[#0A1633]"
            />
          </div>
        </div>
      </div>

      {/* Printable Invoice Preview */}
      <div id="notion-printable-sheet" className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">TAX INVOICE</p>
            <h3 className="mt-1 text-2xl font-extrabold text-[#0A1633]">{invoiceNo}</h3>
            <p className="mt-0.5 text-xs text-slate-500">Issue Date: {invoiceDate}</p>
          </div>
          <div className="text-right text-xs text-slate-700">
            <p className="font-bold uppercase tracking-wide text-slate-400">From</p>
            <p className="mt-1 whitespace-pre-line font-semibold text-[#0A1633]">{seller}</p>
          </div>
        </div>

        <div className="my-5">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Bill To</p>
          <p className="mt-1 whitespace-pre-line text-sm font-semibold text-[#0A1633]">{buyer}</p>
        </div>

        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-y border-slate-200 bg-slate-50 text-slate-600">
              <th className="px-3 py-2.5 font-semibold">Description</th>
              <th className="px-3 py-2.5 text-right font-semibold">Qty</th>
              <th className="px-3 py-2.5 text-right font-semibold">Unit Price</th>
              <th className="px-3 py-2.5 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.id} className="border-b border-slate-100">
                <td className="px-3 py-2.5 font-medium text-[#0A1633]">{it.description}</td>
                <td className="px-3 py-2.5 text-right text-slate-700">{it.qty}</td>
                <td className="px-3 py-2.5 text-right text-slate-700">{fmtMoney(it.price, currency)}</td>
                <td className="px-3 py-2.5 text-right font-bold text-[#0A1633]">
                  {fmtMoney(Math.max(0, it.qty) * Math.max(0, it.price), currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 flex justify-end">
          <div className="w-full max-w-xs space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span data-testid="inv-subtotal" className="font-semibold text-[#0A1633]">
                {fmtMoney(totals.subtotal, currency)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Discount ({discountPct}%)</span>
              <span className="font-semibold text-red-600">-{fmtMoney(totals.discountAmt, currency)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax ({taxPct}%)</span>
              <span className="font-semibold text-[#0A1633]">{fmtMoney(totals.taxAmt, currency)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-[#0A1633]">
              <span>Grand Total</span>
              <span data-testid="inv-total">{fmtMoney(totals.grandTotal, currency)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
