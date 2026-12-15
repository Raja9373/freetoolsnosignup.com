import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText, Plus, Printer, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile, fmtMoney } from './fin34Export';

interface QuoteItem {
  id: number;
  description: string;
  qty: number;
  price: number;
}

export const QuotationGeneratorTool: React.FC = () => {
  const [currency, setCurrency] = useState<string>('$');
  const [quoteNo, setQuoteNo] = useState<string>('QT-2026-104');
  const [quoteDate, setQuoteDate] = useState<string>('2026-12-14');
  const [validUntil, setValidUntil] = useState<string>('2027-01-14');
  const [seller, setSeller] = useState<string>('Crestline Solutions Inc.\n88 Harbor Drive, Seattle, WA');
  const [client, setClient] = useState<string>('Horizon Retail Group\n210 Pine Avenue, Denver, CO');
  const [taxPct, setTaxPct] = useState<number>(8);
  const [discountPct, setDiscountPct] = useState<number>(0);
  const [terms, setTerms] = useState<string>(
    '1. This quotation is valid until the date stated above.\n2. 50% advance upon approval; remaining 50% on final delivery.\n3. Applicable government taxes are included in the final breakdown.',
  );
  const [items, setItems] = useState<QuoteItem[]>([
    { id: 1, description: 'Brand Identity & Design System', qty: 1, price: 2400 },
    { id: 2, description: 'Responsive Web Implementation', qty: 1, price: 3200 },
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
    const total = taxable + taxAmt;
    return { subtotal, discountAmt, taxAmt, total };
  }, [items, taxPct, discountPct]);

  useEffect(() => {
    setCopied(false);
  }, [currency, quoteNo, quoteDate, validUntil, seller, client, taxPct, discountPct, terms, items]);

  const addItem = () => {
    const nextId = items.reduce((m, it) => Math.max(m, it.id), 0) + 1;
    setItems((prev) => [...prev, { id: nextId, description: 'Additional Deliverable', qty: 1, price: 500 }]);
  };

  const removeItem = (id: number) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((it) => it.id !== id) : prev));
  };

  const updateItem = (id: number, field: keyof Omit<QuoteItem, 'id'>, val: string | number) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, [field]: val } : it)),
    );
  };

  const handleCopy = async () => {
    const lines = [
      `QUOTATION ${quoteNo} (Date: ${quoteDate} | Valid Until: ${validUntil})`,
      `Prepared By: ${seller.replace(/\n+/g, ', ')}`,
      `Prepared For: ${client.replace(/\n+/g, ', ')}`,
      '',
      ...items.map(
        (it, idx) =>
          `${idx + 1}. ${it.description} | Qty: ${it.qty} × ${fmtMoney(it.price, currency)} = ${fmtMoney(it.qty * it.price, currency)}`,
      ),
      '',
      `Subtotal: ${fmtMoney(totals.subtotal, currency)}`,
      `Discount (${discountPct}%): -${fmtMoney(totals.discountAmt, currency)}`,
      `Tax (${taxPct}%): ${fmtMoney(totals.taxAmt, currency)}`,
      `Estimated Total: ${fmtMoney(totals.total, currency)}`,
      '',
      'Terms & Conditions:',
      terms,
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Quotation No', quoteNo, 'Date', quoteDate, 'Valid Until', validUntil],
      ['Prepared By', seller.replace(/\n+/g, ' '), 'Prepared For', client.replace(/\n+/g, ' ')],
      [],
      ['Item Description', 'Quantity', 'Unit Price', 'Line Total'],
      ...items.map((it) => [it.description, it.qty, it.price.toFixed(2), (it.qty * it.price).toFixed(2)]),
      [],
      ['Subtotal', '', '', totals.subtotal.toFixed(2)],
      [`Discount (${discountPct}%)`, '', '', (-totals.discountAmt).toFixed(2)],
      [`Tax (${taxPct}%)`, '', '', totals.taxAmt.toFixed(2)],
      ['Total Estimate', '', '', totals.total.toFixed(2)],
    ];
    downloadCsvFile(`${quoteNo.toLowerCase()}.csv`, rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm print:hidden">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Business Quotation &amp; Estimate Generator</h2>
              <p className="text-xs text-slate-500">Valid-until tracking, itemized quote, custom terms • Print/PDF &amp; CSV export</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Quote'}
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
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Printer className="h-4 w-4 text-[#E5C158]" />
              Print / Save PDF
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="qt-no" className="mb-1 block text-xs font-semibold text-slate-700">Quotation No</label>
            <input
              id="qt-no"
              type="text"
              value={quoteNo}
              onChange={(e) => setQuoteNo(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="qt-date" className="mb-1 block text-xs font-semibold text-slate-700">Quote Date</label>
            <input
              id="qt-date"
              type="date"
              value={quoteDate}
              onChange={(e) => setQuoteDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="qt-valid" className="mb-1 block text-xs font-semibold text-slate-700">Valid Until</label>
            <input
              id="qt-valid"
              type="date"
              value={validUntil}
              onChange={(e) => setValidUntil(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="qt-curr" className="mb-1 block text-xs font-semibold text-slate-700">Currency</label>
            <select
              id="qt-curr"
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
            <label htmlFor="qt-seller" className="mb-1 block text-xs font-semibold text-slate-700">Prepared By (Seller)</label>
            <textarea
              id="qt-seller"
              rows={3}
              value={seller}
              onChange={(e) => setSeller(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3 text-xs text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="qt-client" className="mb-1 block text-xs font-semibold text-slate-700">Prepared For (Client)</label>
            <textarea
              id="qt-client"
              rows={3}
              value={client}
              onChange={(e) => setClient(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3 text-xs text-[#0A1633]"
            />
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-600">Quoted Line Items</span>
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
                  aria-label={`Quote item ${idx + 1} description`}
                  value={item.description}
                  onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                  className="col-span-12 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#0A1633] sm:col-span-6"
                />
                <input
                  type="number"
                  min={0}
                  step="any"
                  aria-label={`Quote item ${idx + 1} quantity`}
                  value={item.qty}
                  onChange={(e) => updateItem(item.id, 'qty', Number(e.target.value))}
                  className="col-span-4 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0A1633] sm:col-span-2"
                />
                <input
                  type="number"
                  min={0}
                  step="any"
                  aria-label={`Quote item ${idx + 1} price`}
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
                  aria-label={`Remove quote item ${idx + 1}`}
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
            <label htmlFor="qt-disc" className="mb-1 block text-xs font-semibold text-slate-700">Discount (%)</label>
            <input
              id="qt-disc"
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
            <label htmlFor="qt-tax" className="mb-1 block text-xs font-semibold text-slate-700">Tax (%)</label>
            <input
              id="qt-tax"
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

        <div className="mt-4">
          <label htmlFor="qt-terms" className="mb-1 block text-xs font-semibold text-slate-700">
            Terms &amp; Validity Conditions
          </label>
          <textarea
            id="qt-terms"
            rows={3}
            value={terms}
            onChange={(e) => setTerms(e.target.value)}
            className="w-full rounded-xl border border-slate-300 p-3 text-xs leading-relaxed text-[#0A1633]"
          />
        </div>
      </div>

      {/* Printable Quotation Sheet */}
      <div id="notion-printable-sheet" className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#C9A227]">QUOTATION / ESTIMATE</p>
            <h3 className="mt-1 text-2xl font-extrabold text-[#0A1633]">{quoteNo}</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Date: {quoteDate} · Valid Until: <strong>{validUntil}</strong>
            </p>
          </div>
          <div className="text-right text-xs text-slate-700">
            <p className="font-bold uppercase tracking-wide text-slate-400">From</p>
            <p className="mt-1 whitespace-pre-line font-semibold text-[#0A1633]">{seller}</p>
          </div>
        </div>

        <div className="my-5">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Prepared For</p>
          <p className="mt-1 whitespace-pre-line text-sm font-semibold text-[#0A1633]">{client}</p>
        </div>

        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-y border-slate-200 bg-slate-50 text-slate-600">
              <th className="px-3 py-2.5 font-semibold">Item / Scope</th>
              <th className="px-3 py-2.5 text-right font-semibold">Qty</th>
              <th className="px-3 py-2.5 text-right font-semibold">Unit Rate</th>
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

        <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-md flex-1 rounded-xl border border-slate-200 bg-[#FAF8F3] p-4 text-xs">
            <p className="mb-1 font-bold text-[#0A1633]">Terms &amp; Conditions</p>
            <p className="whitespace-pre-line leading-relaxed text-slate-600">{terms}</p>
          </div>

          <div className="w-full max-w-xs space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold text-[#0A1633]">{fmtMoney(totals.subtotal, currency)}</span>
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
              <span>Quotation Total</span>
              <span data-testid="qt-total">{fmtMoney(totals.total, currency)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
