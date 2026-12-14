import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  downloadCsvReport,
  downloadPdfCalcReport,
  drawBarComparisonCanvas,
  formatNum,
} from '../../engines/calcBatch19Engine';

const BULK_DISCOUNT_TIERS = [5, 10, 15, 20, 25, 30, 40, 50];

export const DiscountCalculatorSuiteTool: React.FC = () => {
  const [originalPrice, setOriginalPrice] = useState(2500);
  const [discountPct, setDiscountPct] = useState(20);
  const [extraDiscountPct, setExtraDiscountPct] = useState(0);
  const [taxPct, setTaxPct] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [copied, setCopied] = useState(false);
  const barCanvasRef = useRef<HTMLCanvasElement>(null);

  const calc = useMemo(() => {
    const orig = Math.max(0, originalPrice);
    const d1 = Math.max(0, Math.min(100, discountPct));
    const d2 = Math.max(0, Math.min(100, extraDiscountPct));
    const tax = Math.max(0, Math.min(100, taxPct));
    const qty = Math.max(1, Math.round(quantity));

    const afterPrimary = orig * (1 - d1 / 100);
    const afterExtra = afterPrimary * (1 - d2 / 100);
    const unitSavings = orig - afterExtra;
    const effectiveDiscountPct = orig > 0 ? (unitSavings / orig) * 100 : 0;
    const unitTax = afterExtra * (tax / 100);
    const finalUnitPrice = afterExtra + unitTax;

    const totalOriginal = orig * qty;
    const totalSavings = unitSavings * qty;
    const totalTax = unitTax * qty;
    const grandTotal = finalUnitPrice * qty;

    const bulkRows = BULK_DISCOUNT_TIERS.map((tier) => {
      const unitAfter = orig * (1 - tier / 100);
      const unitSave = orig - unitAfter;
      const totalWithTax = unitAfter * (1 + tax / 100) * qty;
      return {
        tier,
        unitAfter,
        unitSave,
        totalWithTax,
        totalSave: unitSave * qty,
      };
    });

    return {
      orig,
      d1,
      d2,
      tax,
      qty,
      afterPrimary,
      afterExtra,
      unitSavings,
      effectiveDiscountPct,
      unitTax,
      finalUnitPrice,
      totalOriginal,
      totalSavings,
      totalTax,
      grandTotal,
      bulkRows,
    };
  }, [originalPrice, discountPct, extraDiscountPct, taxPct, quantity]);

  useEffect(() => {
    setCopied(false);
    if (!barCanvasRef.current) return;
    drawBarComparisonCanvas(
      barCanvasRef.current,
      [
        { label: 'Original', value: calc.totalOriginal, valueLabel: formatNum(calc.totalOriginal, 2), color: '#0A1633' },
        { label: 'Final Price', value: calc.grandTotal, valueLabel: formatNum(calc.grandTotal, 2), color: '#7C3AED' },
        { label: 'You Save', value: calc.totalSavings, valueLabel: formatNum(calc.totalSavings, 2), color: '#16A34A' },
      ],
      `Discount Breakdown (Qty ${calc.qty})`,
    );
  }, [calc.totalOriginal, calc.grandTotal, calc.totalSavings, calc.qty]);

  const handleCopy = async () => {
    const text = [
      `Original Price: ${formatNum(calc.orig, 2)} × ${calc.qty} = ${formatNum(calc.totalOriginal, 2)}`,
      `Discount: ${calc.d1}%${calc.d2 > 0 ? ` + extra ${calc.d2}% (Effective ${calc.effectiveDiscountPct.toFixed(2)}%)` : ''}`,
      `Total Savings: ${formatNum(calc.totalSavings, 2)}`,
      calc.tax > 0 ? `Tax (${calc.tax}%): ${formatNum(calc.totalTax, 2)}` : '',
      `Final Price: ${formatNum(calc.grandTotal, 2)}`,
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadCsv = () => {
    downloadCsvReport(
      `discount-breakdown-${calc.orig}-${calc.d1}pct.csv`,
      ['Discount Tier (%)', 'Discounted Unit Price', 'Savings Per Unit', `Total Savings (Qty ${calc.qty})`, `Final Total w/ ${calc.tax}% Tax`],
      [
        [`Active (${calc.effectiveDiscountPct.toFixed(2)}%)`, calc.afterExtra.toFixed(2), calc.unitSavings.toFixed(2), calc.totalSavings.toFixed(2), calc.grandTotal.toFixed(2)],
        ...calc.bulkRows.map((r) => [
          `${r.tier}%`,
          r.unitAfter.toFixed(2),
          r.unitSave.toFixed(2),
          r.totalSave.toFixed(2),
          r.totalWithTax.toFixed(2),
        ]),
      ],
    );
  };

  const handleDownloadPdf = async () => {
    await downloadPdfCalcReport({
      filename: `discount-report-${calc.d1}pct.pdf`,
      title: 'Discount & Bulk Savings Report',
      subtitle: `Original ${formatNum(calc.orig, 2)} x ${calc.qty} | Effective Discount ${calc.effectiveDiscountPct.toFixed(2)}%`,
      summaryRows: [
        ['Original Unit Price', formatNum(calc.orig, 2)],
        ['Quantity', String(calc.qty)],
        ['Primary Discount', `${calc.d1}%`],
        ['Additional Stacked Discount', `${calc.d2}% (Effective Combined: ${calc.effectiveDiscountPct.toFixed(2)}%)`],
        ['Sales Tax / GST', `${calc.tax}% (${formatNum(calc.totalTax, 2)})`],
        ['Total Savings', formatNum(calc.totalSavings, 2)],
        ['Final Payable Total', formatNum(calc.grandTotal, 2)],
      ],
      formulaLines: [
        'Formula: Final Unit Price = Original x (1 - d1/100) x (1 - d2/100) x (1 + tax/100)',
        `Step 1: After ${calc.d1}% = ${formatNum(calc.orig, 2)} x ${(1 - calc.d1 / 100).toFixed(4)} = ${formatNum(calc.afterPrimary, 2)}`,
        `Step 2: After extra ${calc.d2}% = ${formatNum(calc.afterExtra, 2)} | Savings = ${formatNum(calc.totalSavings, 2)}`,
        `Step 3: Final Payable (Qty ${calc.qty}, Tax ${calc.tax}%) = ${formatNum(calc.grandTotal, 2)}`,
      ],
      tableHeaders: ['Tier', 'Unit Price', 'Unit Saved', 'Total Saved', 'Grand Total'],
      tableRows: calc.bulkRows.map((r) => [
        `${r.tier}% OFF`,
        formatNum(r.unitAfter, 2),
        formatNum(r.unitSave, 2),
        formatNum(r.totalSave, 2),
        formatNum(r.totalWithTax, 2),
      ]),
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Inputs */}
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Original Price</span>
              <span className="tabular-nums text-[#7C3AED]">{formatNum(originalPrice, 2)}</span>
            </div>
            <input
              type="number"
              min={0}
              step={10}
              aria-label="Original Price"
              value={originalPrice}
              onChange={(e) => setOriginalPrice(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
          </label>

          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Discount Percentage (%)</span>
              <span className="tabular-nums text-[#7C3AED]">{discountPct}%</span>
            </div>
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              aria-label="Discount Percentage"
              value={discountPct}
              onChange={(e) => setDiscountPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={0}
              max={95}
              step={1}
              value={Math.min(95, discountPct)}
              onChange={(e) => setDiscountPct(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>

          <div className="grid grid-cols-3 gap-3">
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Extra Off (%)</span>
              <input
                type="number"
                min={0}
                max={100}
                step={1}
                aria-label="Extra Discount Percentage"
                value={extraDiscountPct}
                onChange={(e) => setExtraDiscountPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                className="mt-1 w-full h-10 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Tax / GST (%)</span>
              <input
                type="number"
                min={0}
                max={50}
                step={0.5}
                aria-label="Tax Percentage"
                value={taxPct}
                onChange={(e) => setTaxPct(Math.max(0, Math.min(50, Number(e.target.value) || 0)))}
                className="mt-1 w-full h-10 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Quantity</span>
              <input
                type="number"
                min={1}
                max={10000}
                step={1}
                aria-label="Quantity"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.round(Number(e.target.value) || 1)))}
                className="mt-1 w-full h-10 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
          </div>
        </div>

        {/* Outputs + Chart */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-4">
              <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Final Price</p>
              <p data-testid="disc-final-price" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {formatNum(calc.grandTotal, 2)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Total Savings</p>
              <p data-testid="disc-savings" className="mt-1 text-lg font-extrabold text-[#16A34A] tabular-nums">
                {formatNum(calc.totalSavings, 2)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Effective Off</p>
              <p data-testid="disc-effective-pct" className="mt-1 text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {calc.effectiveDiscountPct.toFixed(2)}%
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center">
            <canvas ref={barCanvasRef} aria-label="Discount Savings Bar Chart" />
          </div>
        </div>
      </div>

      {/* Formula */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Formula &amp; Step-by-Step Breakdown</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          Final Price = Original × (1 − d1 / 100) × (1 − d2 / 100) × (1 + Tax / 100) × Qty
        </p>
        <ul className="list-disc pl-5 space-y-1 text-[#0A1633]/80">
          <li>Savings per unit = {formatNum(calc.orig, 2)} − {formatNum(calc.afterExtra, 2)} = {formatNum(calc.unitSavings, 2)} ({calc.effectiveDiscountPct.toFixed(2)}% effective discount)</li>
          <li>Grand Total for Qty {calc.qty} (incl. {calc.tax}% tax = {formatNum(calc.totalTax, 2)}) = {formatNum(calc.grandTotal, 2)}</li>
        </ul>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 bg-white hover:bg-gray-50 text-[#0A1633] text-xs font-bold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Result Copied' : 'Copy Result'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Download Bulk Table CSV</span>
        </button>
        <button
          type="button"
          onClick={() => void handleDownloadPdf()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
        >
          <FileText className="w-4 h-4" />
          <span>Download PDF Report</span>
        </button>
      </div>

      {/* Bulk Discount Reference Table */}
      <div className="space-y-2">
        <p className="text-sm font-bold text-[#0A1633]">
          Bulk Discount Tier Reference Table (Original {formatNum(calc.orig, 2)} × Qty {calc.qty})
        </p>
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
          <table className="w-full text-xs text-right border-collapse tabular-nums">
            <thead className="bg-[#0A1633] text-[#E5C158]">
              <tr>
                <th className="px-3 py-2 text-left">Discount Tier</th>
                <th className="px-3 py-2">Discounted Unit</th>
                <th className="px-3 py-2">Saved / Unit</th>
                <th className="px-3 py-2">Total Savings</th>
                <th className="px-3 py-2">Final Total</th>
              </tr>
            </thead>
            <tbody>
              {calc.bulkRows.map((row) => (
                <tr key={row.tier} className="odd:bg-white even:bg-[#FAF8F3] border-t border-[#0A1633]/10">
                  <td className="px-3 py-1.5 text-left font-bold text-[#0A1633]">{row.tier}% OFF</td>
                  <td className="px-3 py-1.5">{formatNum(row.unitAfter, 2)}</td>
                  <td className="px-3 py-1.5 text-[#16A34A]">{formatNum(row.unitSave, 2)}</td>
                  <td className="px-3 py-1.5 text-[#16A34A] font-semibold">{formatNum(row.totalSave, 2)}</td>
                  <td className="px-3 py-1.5 font-bold text-[#0A1633]">{formatNum(row.totalWithTax, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
