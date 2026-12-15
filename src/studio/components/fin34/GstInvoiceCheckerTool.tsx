import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, Check, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, fmtMoney } from './fin34Export';

const GST_SLABS = [0, 5, 12, 18, 28];

export const GstInvoiceCheckerTool: React.FC = () => {
  const [amount, setAmount] = useState<number>(1000);
  const [rate, setRate] = useState<number>(18);
  const [inclusive, setInclusive] = useState<boolean>(false);
  const [isIgst, setIsIgst] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const amt = Math.max(0, Number.isFinite(amount) ? amount : 0);
    const r = Math.max(0, rate);

    const baseAmount = inclusive ? amt / (1 + r / 100) : amt;
    const totalGst = inclusive ? amt - baseAmount : amt * (r / 100);
    const totalAmount = inclusive ? amt : baseAmount + totalGst;

    const cgst = isIgst ? 0 : totalGst / 2;
    const sgst = isIgst ? 0 : totalGst / 2;
    const igst = isIgst ? totalGst : 0;

    return { amt, r, baseAmount, totalGst, totalAmount, cgst, sgst, igst };
  }, [amount, rate, inclusive, isIgst]);

  useEffect(() => {
    setCopied(false);
  }, [calc, inclusive, isIgst]);

  const buildReport = () =>
    [
      'GST INVOICE & TAX CHECKER REPORT',
      `Mode: ${inclusive ? 'GST Inclusive' : 'GST Exclusive'} | Rate: ${calc.r}% | Supply: ${isIgst ? 'Inter-State (IGST)' : 'Intra-State (CGST + SGST)'}`,
      `Base Taxable Value: ${fmtMoney(calc.baseAmount, '₹')}`,
      isIgst
        ? `IGST (${calc.r}%): ${fmtMoney(calc.igst, '₹')}`
        : `CGST (${(calc.r / 2).toFixed(1)}%): ${fmtMoney(calc.cgst, '₹')}\nSGST (${(calc.r / 2).toFixed(1)}%): ${fmtMoney(calc.sgst, '₹')}`,
      `Total GST Tax: ${fmtMoney(calc.totalGst, '₹')}`,
      `Final Invoice Total: ${fmtMoney(calc.totalAmount, '₹')}`,
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile('gst-invoice-breakdown.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">GST Invoice Tax Breakdown Checker</h2>
              <p className="text-xs text-slate-500">Inclusive &amp; Exclusive GST calculation with CGST + SGST (50/50) or IGST split</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Breakdown'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .txt
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="gst-amount" className="mb-1.5 block text-xs font-semibold text-slate-700">
              {inclusive ? 'Gross Amount (GST Included)' : 'Net Base Amount (Ex-GST)'}
            </label>
            <input
              id="gst-amount"
              type="number"
              min={0}
              step="any"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">GST Slab Rate</span>
            <div className="flex flex-wrap gap-1.5">
              {GST_SLABS.map((slab) => (
                <button
                  key={slab}
                  type="button"
                  onClick={() => setRate(slab)}
                  className={`rounded-lg px-3 py-2.5 text-xs font-bold ${
                    rate === slab
                      ? 'bg-[#0A1633] text-[#E5C158]'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {slab}%
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700">Calculation Options</span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setInclusive(false)}
                className={`rounded-lg px-3 py-2 text-xs font-bold ${
                  !inclusive ? 'bg-[#16A34A] text-white' : 'border border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                Exclusive
              </button>
              <button
                type="button"
                onClick={() => setInclusive(true)}
                className={`rounded-lg px-3 py-2 text-xs font-bold ${
                  inclusive ? 'bg-[#16A34A] text-white' : 'border border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                Inclusive
              </button>
              <button
                type="button"
                onClick={() => setIsIgst((v) => !v)}
                className="rounded-lg border border-slate-200 bg-[#FAF8F3] px-3 py-2 text-xs font-bold text-[#0A1633]"
              >
                {isIgst ? 'IGST (Inter-State)' : 'CGST + SGST'}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Invoice Total</p>
            <p data-testid="gst-total" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {calc.totalAmount.toFixed(2)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Base Value</p>
            <p data-testid="gst-base" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {calc.baseAmount.toFixed(2)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Total GST ({calc.r}%)</p>
            <p data-testid="gst-tax" className="mt-1 text-2xl font-extrabold text-[#16A34A]">
              {calc.totalGst.toFixed(2)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">{isIgst ? 'IGST' : 'CGST / SGST Each'}</p>
            <p data-testid="gst-split" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {isIgst ? calc.igst.toFixed(2) : calc.cgst.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">GST Tax Breakdown Table</h3>
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <th className="px-3 py-2.5 font-semibold">Tax Component</th>
              <th className="px-3 py-2.5 text-right font-semibold">Rate %</th>
              <th className="px-3 py-2.5 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-100">
              <td className="px-3 py-2.5 font-medium text-[#0A1633]">Taxable Base Value</td>
              <td className="px-3 py-2.5 text-right text-slate-500">—</td>
              <td className="px-3 py-2.5 text-right font-bold">{fmtMoney(calc.baseAmount, '₹')}</td>
            </tr>
            {isIgst ? (
              <tr className="border-b border-slate-100">
                <td className="px-3 py-2.5 font-medium text-[#0A1633]">IGST (Integrated GST)</td>
                <td className="px-3 py-2.5 text-right text-slate-600">{calc.r.toFixed(2)}%</td>
                <td className="px-3 py-2.5 text-right font-semibold">{fmtMoney(calc.igst, '₹')}</td>
              </tr>
            ) : (
              <>
                <tr className="border-b border-slate-100">
                  <td className="px-3 py-2.5 font-medium text-[#0A1633]">CGST (Central GST)</td>
                  <td className="px-3 py-2.5 text-right text-slate-600">{(calc.r / 2).toFixed(2)}%</td>
                  <td className="px-3 py-2.5 text-right font-semibold">{fmtMoney(calc.cgst, '₹')}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="px-3 py-2.5 font-medium text-[#0A1633]">SGST (State GST)</td>
                  <td className="px-3 py-2.5 text-right text-slate-600">{(calc.r / 2).toFixed(2)}%</td>
                  <td className="px-3 py-2.5 text-right font-semibold">{fmtMoney(calc.sgst, '₹')}</td>
                </tr>
              </>
            )}
            <tr className="bg-[#FAF8F3] font-extrabold text-[#0A1633]">
              <td className="px-3 py-2.5">Grand Invoice Total</td>
              <td className="px-3 py-2.5 text-right">{calc.r.toFixed(2)}%</td>
              <td className="px-3 py-2.5 text-right">{fmtMoney(calc.totalAmount, '₹')}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
