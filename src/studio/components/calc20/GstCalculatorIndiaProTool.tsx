import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  calculateGstIndia,
  downloadCsvReport,
  downloadPdfCalcReport,
  drawBarComparisonCanvas,
  formatInr,
} from '../../engines/calcBatch20Engine';

const GST_SLABS = [5, 12, 18, 28];

export const GstCalculatorIndiaProTool: React.FC = () => {
  const [amount, setAmount] = useState(10000);
  const [gstRate, setGstRate] = useState(18);
  const [mode, setMode] = useState<'exclusive' | 'inclusive'>('exclusive');
  const [supplyType, setSupplyType] = useState<'intrastate' | 'interstate'>('intrastate');
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const calc = useMemo(
    () => calculateGstIndia(amount, gstRate, mode, supplyType),
    [amount, gstRate, mode, supplyType],
  );

  const slabComparisons = useMemo(
    () => GST_SLABS.map((slab) => calculateGstIndia(amount, slab, mode, supplyType)),
    [amount, mode, supplyType],
  );

  useEffect(() => {
    setCopied(false);
    if (!canvasRef.current) return;
    drawBarComparisonCanvas(
      canvasRef.current,
      [
        { label: 'Net Base', value: calc.baseAmount, valueLabel: formatInr(calc.baseAmount), color: '#0A1633' },
        { label: `GST (${gstRate}%)`, value: calc.gstAmount, valueLabel: formatInr(calc.gstAmount), color: '#7C3AED' },
        { label: 'Grand Total', value: calc.totalAmount, valueLabel: formatInr(calc.totalAmount), color: '#16A34A' },
      ],
      `India GST Breakdown (${mode === 'exclusive' ? 'Add GST' : 'Remove GST'})`,
    );
  }, [calc.baseAmount, calc.gstAmount, calc.totalAmount, gstRate, mode]);

  const handleCopy = async () => {
    const splitLine =
      supplyType === 'intrastate'
        ? `CGST (${gstRate / 2}%): ${formatInr(calc.cgst, 2)} | SGST (${gstRate / 2}%): ${formatInr(calc.sgst, 2)}`
        : `IGST (${gstRate}%): ${formatInr(calc.igst, 2)}`;
    const txt = [
      `Mode: GST ${mode === 'exclusive' ? 'Exclusive (Add GST)' : 'Inclusive (Remove GST)'}`,
      `Base Price: ${formatInr(calc.baseAmount, 2)}`,
      `Total GST (${gstRate}%): ${formatInr(calc.gstAmount, 2)}`,
      splitLine,
      `Grand Total: ${formatInr(calc.totalAmount, 2)}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleCsv = () => {
    downloadCsvReport(
      `gst-india-${mode}-${gstRate}pct.csv`,
      ['GST Slab (%)', 'Base Amount (INR)', 'Total GST (INR)', 'CGST (INR)', 'SGST (INR)', 'IGST (INR)', 'Grand Total (INR)'],
      slabComparisons.map((r) => [
        `${r.ratePct}%`,
        r.baseAmount.toFixed(2),
        r.gstAmount.toFixed(2),
        r.cgst.toFixed(2),
        r.sgst.toFixed(2),
        r.igst.toFixed(2),
        r.totalAmount.toFixed(2),
      ]),
    );
  };

  const handlePdf = async () => {
    await downloadPdfCalcReport({
      filename: `gst-india-report-${gstRate}pct.pdf`,
      title: 'India GST Calculation Report (CGST / SGST / IGST)',
      subtitle: `${mode === 'exclusive' ? 'Exclusive' : 'Inclusive'} GST @ ${gstRate}% (${supplyType === 'intrastate' ? 'Intra-State' : 'Inter-State'})`,
      summaryRows: [
        ['Input Amount', formatInr(amount, 2)],
        ['GST Mode', mode === 'exclusive' ? 'GST Exclusive (Add GST)' : 'GST Inclusive (Extract GST)'],
        ['Base / Net Amount', formatInr(calc.baseAmount, 2)],
        ['Total GST Tax', `${formatInr(calc.gstAmount, 2)} (${gstRate}%)`],
        ['CGST / SGST Split', supplyType === 'intrastate' ? `${formatInr(calc.cgst, 2)} + ${formatInr(calc.sgst, 2)}` : 'N/A (Inter-State)'],
        ['IGST', supplyType === 'interstate' ? formatInr(calc.igst, 2) : 'N/A (Intra-State)'],
        ['Grand Total Payable', formatInr(calc.totalAmount, 2)],
      ],
      formulaLines:
        mode === 'exclusive'
          ? [
              'Exclusive Formula: GST = Base x (Rate / 100)  |  Total = Base + GST',
              `Step: GST = ${formatInr(calc.baseAmount, 2)} x ${gstRate}% = ${formatInr(calc.gstAmount, 2)} | Total = ${formatInr(calc.totalAmount, 2)}`,
            ]
          : [
              'Inclusive Formula: Base = Total x 100 / (100 + Rate)  |  GST = Total - Base',
              `Step: Base = ${formatInr(amount, 2)} x 100 / ${100 + gstRate} = ${formatInr(calc.baseAmount, 2)} | GST = ${formatInr(calc.gstAmount, 2)}`,
            ],
      tableHeaders: ['Slab', 'Base', 'GST', 'CGST', 'SGST', 'Total'],
      tableRows: slabComparisons.map((r) => [
        `${r.ratePct}%`,
        formatInr(r.baseAmount, 2),
        formatInr(r.gstAmount, 2),
        formatInr(r.cgst, 2),
        formatInr(r.sgst, 2),
        formatInr(r.totalAmount, 2),
      ]),
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode('exclusive')}
              className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                mode === 'exclusive'
                  ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                  : 'bg-white text-[#0A1633] border-[#0A1633]/15'
              }`}
            >
              Exclusive (Add GST)
            </button>
            <button
              type="button"
              onClick={() => setMode('inclusive')}
              className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                mode === 'inclusive'
                  ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                  : 'bg-white text-[#0A1633] border-[#0A1633]/15'
              }`}
            >
              Inclusive (Remove GST)
            </button>
          </div>

          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>{mode === 'exclusive' ? 'Net Amount Before GST (₹)' : 'Gross Amount Including GST (₹)'}</span>
              <span className="tabular-nums text-[#7C3AED]">{formatInr(amount)}</span>
            </div>
            <input
              type="number"
              min={0}
              step={100}
              aria-label="GST Input Amount"
              value={amount}
              onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
          </label>

          <div className="space-y-2">
            <span className="text-sm font-semibold text-[#0A1633] block">GST Tax Slab (%)</span>
            <div className="grid grid-cols-4 gap-2">
              {GST_SLABS.map((slab) => (
                <button
                  key={slab}
                  type="button"
                  onClick={() => setGstRate(slab)}
                  className={`py-2 rounded-lg text-xs font-extrabold border cursor-pointer ${
                    gstRate === slab
                      ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/20'
                  }`}
                >
                  {slab}%
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSupplyType('intrastate')}
              className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                supplyType === 'intrastate'
                  ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                  : 'bg-white text-[#0A1633] border-[#0A1633]/15'
              }`}
            >
              Intra-State (CGST + SGST)
            </button>
            <button
              type="button"
              onClick={() => setSupplyType('interstate')}
              className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                supplyType === 'interstate'
                  ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                  : 'bg-white text-[#0A1633] border-[#0A1633]/15'
              }`}
            >
              Inter-State (IGST)
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Base Price</p>
              <p data-testid="gst-base" className="mt-1 text-lg font-extrabold text-[#0A1633] tabular-nums">
                {formatInr(calc.baseAmount, 2)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Total GST ({gstRate}%)</p>
              <p data-testid="gst-tax" className="mt-1 text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {formatInr(calc.gstAmount, 2)}
              </p>
            </div>
            <div className="rounded-xl bg-[#0A1633] text-white p-4">
              <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Grand Total</p>
              <p data-testid="gst-total" className="mt-1 text-lg font-extrabold text-[#E5C158] tabular-nums">
                {formatInr(calc.totalAmount, 2)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            {supplyType === 'intrastate' ? (
              <>
                <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 flex justify-between font-bold">
                  <span>CGST ({gstRate / 2}%)</span>
                  <span data-testid="gst-cgst" className="text-[#7C3AED] tabular-nums">{formatInr(calc.cgst, 2)}</span>
                </div>
                <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 flex justify-between font-bold">
                  <span>SGST ({gstRate / 2}%)</span>
                  <span data-testid="gst-sgst" className="text-[#7C3AED] tabular-nums">{formatInr(calc.sgst, 2)}</span>
                </div>
              </>
            ) : (
              <div className="col-span-2 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 flex justify-between font-bold">
                <span>IGST ({gstRate}%) — Inter-State Supply</span>
                <span data-testid="gst-igst" className="text-[#7C3AED] tabular-nums">{formatInr(calc.igst, 2)}</span>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center">
            <canvas ref={canvasRef} aria-label="India GST Breakdown Bar Chart" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">GST Formula &amp; Split Breakdown</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          {mode === 'exclusive'
            ? 'Exclusive GST: Tax = Base × (Rate ÷ 100) | Total = Base + Tax | CGST = SGST = Tax ÷ 2'
            : 'Inclusive GST: Base = Gross × 100 ÷ (100 + Rate) | Tax = Gross − Base | CGST = SGST = Tax ÷ 2'}
        </p>
        <p className="text-[#0A1633]/80">
          Base {formatInr(calc.baseAmount, 2)} + GST {formatInr(calc.gstAmount, 2)} = <strong>{formatInr(calc.totalAmount, 2)}</strong>
        </p>
      </div>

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
          onClick={handleCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Download GST Slabs CSV</span>
        </button>
        <button
          type="button"
          onClick={() => void handlePdf()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
        >
          <FileText className="w-4 h-4" />
          <span>Download PDF Report</span>
        </button>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-bold text-[#0A1633]">All India GST Slabs Comparison ({formatInr(amount)})</p>
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
          <table className="w-full text-xs text-right border-collapse tabular-nums">
            <thead className="bg-[#0A1633] text-[#E5C158]">
              <tr>
                <th className="px-3 py-2 text-left">GST Slab</th>
                <th className="px-3 py-2">Base Amount</th>
                <th className="px-3 py-2">Total GST</th>
                <th className="px-3 py-2">{supplyType === 'intrastate' ? 'CGST + SGST' : 'IGST'}</th>
                <th className="px-3 py-2">Grand Total</th>
              </tr>
            </thead>
            <tbody>
              {slabComparisons.map((row) => (
                <tr key={row.ratePct} className="odd:bg-white even:bg-[#FAF8F3] border-t border-[#0A1633]/10">
                  <td className="px-3 py-1.5 text-left font-bold text-[#0A1633]">{row.ratePct}% GST</td>
                  <td className="px-3 py-1.5">{formatInr(row.baseAmount, 2)}</td>
                  <td className="px-3 py-1.5 text-[#7C3AED] font-semibold">{formatInr(row.gstAmount, 2)}</td>
                  <td className="px-3 py-1.5">
                    {supplyType === 'intrastate'
                      ? `${formatInr(row.cgst, 2)} + ${formatInr(row.sgst, 2)}`
                      : formatInr(row.igst, 2)}
                  </td>
                  <td className="px-3 py-1.5 font-bold text-[#0A1633]">{formatInr(row.totalAmount, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
