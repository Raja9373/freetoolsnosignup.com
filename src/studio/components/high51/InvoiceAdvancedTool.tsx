import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Plus, Printer, Receipt, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile } from './high51Export';

interface LineItem {
  id: number;
  name: string;
  qty: number;
  price: number;
}

function fmtCurrency(amount: number, symbol: string): string {
  return `${symbol}${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export const InvoiceAdvancedTool: React.FC = () => {
  const [invoiceNo, setInvoiceNo] = useState<string>('INV-2026-001');
  const [seller, setSeller] = useState<string>('PixelCraft Studio, GSTIN: 27AABCU9603R1ZM, Mumbai');
  const [buyer, setBuyer] = useState<string>('Northstar Retail Pvt Ltd, Bengaluru');
  const [currency, setCurrency] = useState<string>('₹');
  const [gstRate, setGstRate] = useState<number>(18);
  const [items, setItems] = useState<LineItem[]>([
    { id: 1, name: 'UI/UX Design Package', qty: 1, price: 25000 },
    { id: 2, name: 'Frontend React Sprint', qty: 2, price: 15000 },
  ]);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const lineTotals = items.map((item) => {
      const q = Math.max(0, Number.isFinite(item.qty) ? item.qty : 0);
      const p = Math.max(0, Number.isFinite(item.price) ? item.price : 0);
      return { ...item, qty: q, price: p, total: q * p };
    });
    const subtotal = lineTotals.reduce((acc, row) => acc + row.total, 0);
    const rate = Math.max(0, Number.isFinite(gstRate) ? gstRate : 0);
    const gstAmount = (subtotal * rate) / 100;
    const grandTotal = subtotal + gstAmount;
    return { lineTotals, subtotal, rate, gstAmount, grandTotal };
  }, [items, gstRate]);

  const addItem = () => {
    const nextId = items.length > 0 ? Math.max(...items.map((i) => i.id)) + 1 : 1;
    setItems([...items, { id: nextId, name: 'Consulting Hours', qty: 1, price: 2500 }]);
    setCopied(false);
  };

  const updateItem = (id: number, field: keyof Omit<LineItem, 'id'>, value: string | number) => {
    setItems((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    setCopied(false);
  };

  const removeItem = (id: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((row) => row.id !== id));
    setCopied(false);
  };

  const handleCopy = async () => {
    const summary = [
      `Invoice: ${invoiceNo}`,
      `From: ${seller}`,
      `Bill To: ${buyer}`,
      '',
      ...calc.lineTotals.map(
        (r, i) => `${i + 1}. ${r.name} | Qty ${r.qty} × ${fmtCurrency(r.price, currency)} = ${fmtCurrency(r.total, currency)}`,
      ),
      '',
      `Subtotal: ${fmtCurrency(calc.subtotal, currency)}`,
      `GST (${calc.rate}%): ${fmtCurrency(calc.gstAmount, currency)}`,
      `Grand Total: ${fmtCurrency(calc.grandTotal, currency)}`,
    ].join('\n');
    if (await copyTextToClipboard(summary)) setCopied(true);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Invoice Number', invoiceNo, 'Currency', currency],
      ['Seller', seller, 'Buyer', buyer],
      ['', '', '', ''],
      ['Item Description', 'Qty', 'Unit Price', 'Line Total'],
      ...calc.lineTotals.map((r) => [r.name, r.qty, r.price.toFixed(2), r.total.toFixed(2)]),
      ['', '', '', ''],
      ['Subtotal', '', '', calc.subtotal.toFixed(2)],
      [`GST (${calc.rate}%)`, '', '', calc.gstAmount.toFixed(2)],
      ['Grand Total', '', '', calc.grandTotal.toFixed(2)],
    ];
    downloadCsvFile(`${invoiceNo.toLowerCase()}.csv`, rows);
  };

  const handlePrintPdf = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="print:hidden">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Receipt className="w-5 h-5 text-indigo-600" />
            GST Invoice Generator Pro (Live Preview, PDF Print &amp; CSV)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Create itemized invoices with dynamic rows, editable GST %, automatic tax calculation, print-to-PDF support, and CSV export.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 print:hidden">
          <div>
            <label htmlFor="inv-no" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Invoice #
            </label>
            <input
              id="inv-no"
              type="text"
              value={invoiceNo}
              onChange={(e) => setInvoiceNo(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="inv-cur" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Currency
            </label>
            <select
              id="inv-cur"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              <option value="₹">INR (₹)</option>
              <option value="$">USD ($)</option>
              <option value="€">EUR (€)</option>
              <option value="£">GBP (£)</option>
            </select>
          </div>
          <div>
            <label htmlFor="inv-gst" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              GST / Tax (%)
            </label>
            <input
              id="inv-gst"
              type="number"
              min={0}
              max={50}
              step={0.5}
              value={gstRate}
              onChange={(e) => setGstRate(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="flex items-end">
            <button
              type="button"
              onClick={addItem}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="w-4 h-4" />
              Add Line Item
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:hidden">
          <div>
            <label htmlFor="inv-seller" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Seller Name &amp; GSTIN / Address
            </label>
            <input
              id="inv-seller"
              type="text"
              value={seller}
              onChange={(e) => setSeller(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="inv-buyer" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Buyer / Client Details
            </label>
            <input
              id="inv-buyer"
              type="text"
              value={buyer}
              onChange={(e) => setBuyer(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Editable Items Table */}
        <div className="space-y-2 print:hidden">
          {calc.lineTotals.map((row) => (
            <div key={row.id} className="grid grid-cols-12 gap-2 items-center rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <input
                type="text"
                aria-label="Item description"
                value={row.name}
                onChange={(e) => updateItem(row.id, 'name', e.target.value)}
                className="col-span-12 sm:col-span-5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                placeholder="Item name"
              />
              <input
                type="number"
                aria-label="Item quantity"
                min={0}
                value={row.qty}
                onChange={(e) => updateItem(row.id, 'qty', Number(e.target.value))}
                className="col-span-4 sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono text-slate-900"
              />
              <input
                type="number"
                aria-label="Item price"
                min={0}
                value={row.price}
                onChange={(e) => updateItem(row.id, 'price', Number(e.target.value))}
                className="col-span-5 sm:col-span-3 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono text-slate-900"
              />
              <div className="col-span-3 sm:col-span-2 flex items-center justify-end gap-1.5">
                <span className="text-xs font-mono font-bold text-slate-700 truncate">
                  {fmtCurrency(row.total, currency)}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(row.id)}
                  disabled={items.length <= 1}
                  aria-label="Remove item"
                  className="rounded-lg p-1 text-rose-600 hover:bg-rose-50 disabled:opacity-30"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Printable Live Invoice Preview */}
        <div
          data-testid="inv-preview"
          className="rounded-xl border border-slate-300 bg-white p-5 sm:p-7 space-y-4 shadow-inner"
        >
          <div className="flex flex-wrap justify-between gap-4 border-b border-slate-200 pb-3">
            <div>
              <p className="text-xs font-bold uppercase text-indigo-600">Tax Invoice</p>
              <h3 className="text-lg font-black text-slate-900">{invoiceNo}</h3>
            </div>
            <div className="text-right text-xs text-slate-600 space-y-0.5">
              <p>
                <strong>From:</strong> {seller}
              </p>
              <p>
                <strong>Bill To:</strong> {buyer}
              </p>
            </div>
          </div>

          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500 uppercase">
              <tr>
                <th className="py-2">Description</th>
                <th className="py-2 text-right">Qty</th>
                <th className="py-2 text-right">Price</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {calc.lineTotals.map((row) => (
                <tr key={row.id}>
                  <td className="py-2 font-sans font-medium text-slate-900">{row.name}</td>
                  <td className="py-2 text-right text-slate-700">{row.qty}</td>
                  <td className="py-2 text-right text-slate-700">{fmtCurrency(row.price, currency)}</td>
                  <td className="py-2 text-right font-bold text-slate-900">{fmtCurrency(row.total, currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-slate-200 pt-3 flex flex-col items-end space-y-1 text-xs font-mono">
            <p className="text-slate-600">
              Subtotal: <strong className="text-slate-900" data-testid="inv-subtotal">{fmtCurrency(calc.subtotal, currency)}</strong>
            </p>
            <p className="text-slate-600">
              GST ({calc.rate}%): <strong className="text-slate-900" data-testid="inv-gst-amt">{fmtCurrency(calc.gstAmount, currency)}</strong>
            </p>
            <p className="text-base font-black text-indigo-700" data-testid="inv-grand">
              Grand Total: {fmtCurrency(calc.grandTotal, currency)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 print:hidden">
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Printer className="w-4 h-4" />
            Download PDF (Print)
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download CSV
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Summary' : 'Copy Summary'}
          </button>
        </div>
      </div>
    </div>
  );
};
