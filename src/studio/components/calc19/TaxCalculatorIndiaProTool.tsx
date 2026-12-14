import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  calculateIndiaTaxComparison,
  downloadCsvReport,
  downloadPdfCalcReport,
  drawBarComparisonCanvas,
  formatInr,
} from '../../engines/calcBatch19Engine';

export const TaxCalculatorIndiaProTool: React.FC = () => {
  const [grossSalary, setGrossSalary] = useState(1500000);
  const [sec80C, setSec80C] = useState(150000);
  const [sec80D, setSec80D] = useState(25000);
  const [hraAndOther, setHraAndOther] = useState(120000);
  const [copied, setCopied] = useState(false);
  const barCanvasRef = useRef<HTMLCanvasElement>(null);

  const result = useMemo(
    () =>
      calculateIndiaTaxComparison({
        grossSalary,
        sec80C,
        sec80D,
        hraAndOther,
      }),
    [grossSalary, sec80C, sec80D, hraAndOther],
  );

  useEffect(() => {
    setCopied(false);
    if (!barCanvasRef.current) return;
    drawBarComparisonCanvas(
      barCanvasRef.current,
      [
        {
          label: 'New Regime Tax',
          value: result.newRegime.totalTax,
          valueLabel: formatInr(result.newRegime.totalTax),
          color: '#7C3AED',
        },
        {
          label: 'Old Regime Tax',
          value: result.oldRegime.totalTax,
          valueLabel: formatInr(result.oldRegime.totalTax),
          color: '#0A1633',
        },
      ],
      'India Income Tax (FY 2025-26): New vs Old Regime',
    );
  }, [result.newRegime.totalTax, result.oldRegime.totalTax]);

  const handleCopy = async () => {
    const text = [
      `Gross Annual Salary: ${formatInr(grossSalary)}`,
      `Deductions (Old Regime): 80C ${formatInr(sec80C)} + 80D ${formatInr(sec80D)} + HRA/Other ${formatInr(hraAndOther)}`,
      `New Regime Tax (incl. 4% Cess): ${formatInr(result.newRegime.totalTax)} (Effective ${result.newRegime.effectiveRatePct.toFixed(2)}%)`,
      `Old Regime Tax (incl. 4% Cess): ${formatInr(result.oldRegime.totalTax)} (Effective ${result.oldRegime.effectiveRatePct.toFixed(2)}%)`,
      `Recommended: ${result.recommended} (Saves ${formatInr(result.savings)})`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadCsv = () => {
    downloadCsvReport(
      `india-tax-comparison-${grossSalary}.csv`,
      ['Regime', 'Slab', 'Rate (%)', 'Taxable Income in Slab (INR)', 'Tax (INR)'],
      [
        ...result.newRegime.slabs.map((s) => ['New Regime (FY 2025-26)', s.slab, s.ratePct, s.taxableInSlab.toFixed(2), s.taxAmount.toFixed(2)]),
        ['New Regime Summary', 'Total Tax incl. 4% Cess (after 87A Rebate)', result.newRegime.effectiveRatePct.toFixed(2), result.newRegime.taxableIncome.toFixed(2), result.newRegime.totalTax.toFixed(2)],
        ...result.oldRegime.slabs.map((s) => ['Old Regime', s.slab, s.ratePct, s.taxableInSlab.toFixed(2), s.taxAmount.toFixed(2)]),
        ['Old Regime Summary', 'Total Tax incl. 4% Cess (after 87A Rebate)', result.oldRegime.effectiveRatePct.toFixed(2), result.oldRegime.taxableIncome.toFixed(2), result.oldRegime.totalTax.toFixed(2)],
      ],
    );
  };

  const handleDownloadPdf = async () => {
    await downloadPdfCalcReport({
      filename: `india-income-tax-fy2526.pdf`,
      title: 'India Income Tax Comparison Report (FY 2025-26)',
      subtitle: `Gross Salary ${formatInr(grossSalary)} | Recommended: ${result.recommended} (Saves ${formatInr(result.savings)})`,
      summaryRows: [
        ['Gross Annual Salary', formatInr(grossSalary)],
        ['New Regime Taxable Income', `${formatInr(result.newRegime.taxableIncome)} (Std Ded: ${formatInr(result.newRegime.standardDeduction)})`],
        ['New Regime Total Tax', `${formatInr(result.newRegime.totalTax)} (Rebate 87A: ${formatInr(result.newRegime.rebate87A)}, Cess: ${formatInr(result.newRegime.cess4Pct)})`],
        ['Old Regime Taxable Income', `${formatInr(result.oldRegime.taxableIncome)} (Std Ded: ${formatInr(result.oldRegime.standardDeduction)} + Other: ${formatInr(result.oldRegime.otherDeductions)})`],
        ['Old Regime Total Tax', `${formatInr(result.oldRegime.totalTax)} (Rebate 87A: ${formatInr(result.oldRegime.rebate87A)}, Cess: ${formatInr(result.oldRegime.cess4Pct)})`],
        ['Best Regime Recommendation', `${result.recommended} — Saves ${formatInr(result.savings)}`],
      ],
      formulaLines: [
        'New Regime (FY 2025-26): Std Deduction INR 75,000 | Slabs: 0-4L (0%), 4-8L (5%), 8-12L (10%), 12-16L (15%), 16-20L (20%), 20-24L (25%), >24L (30%)',
        'New Regime Sec 87A Rebate: Up to INR 60,000 when Taxable Income <= INR 12,00,000 + 4% Health & Education Cess',
        'Old Regime: Std Deduction INR 50,000 + 80C/80D/HRA | Slabs: 0-2.5L (0%), 2.5-5L (5%), 5-10L (20%), >10L (30%) | Sec 87A Rebate <= INR 5L + 4% Cess',
      ],
      tableHeaders: ['Regime', 'Slab', 'Rate', 'Taxable', 'Tax'],
      tableRows: [
        ...result.newRegime.slabs.map((s) => ['New', s.slab, `${s.ratePct}%`, formatInr(s.taxableInSlab), formatInr(s.taxAmount)]),
        ...result.oldRegime.slabs.map((s) => ['Old', s.slab, `${s.ratePct}%`, formatInr(s.taxableInSlab), formatInr(s.taxAmount)]),
      ],
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Inputs */}
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Gross Annual Salary (₹)</span>
              <span className="tabular-nums text-[#7C3AED]">{formatInr(grossSalary)}</span>
            </div>
            <input
              type="number"
              min={0}
              max={100000000}
              step={25000}
              aria-label="Gross Annual Salary"
              value={grossSalary}
              onChange={(e) => setGrossSalary(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={300000}
              max={5000000}
              step={50000}
              value={Math.min(5000000, grossSalary)}
              onChange={(e) => setGrossSalary(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Sec 80C (Max ₹1.5L)</span>
              <input
                type="number"
                min={0}
                max={150000}
                step={5000}
                aria-label="Section 80C Deduction"
                value={sec80C}
                onChange={(e) => setSec80C(Math.max(0, Math.min(150000, Number(e.target.value) || 0)))}
                className="mt-1 w-full h-10 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Sec 80D (Max ₹1L)</span>
              <input
                type="number"
                min={0}
                max={100000}
                step={5000}
                aria-label="Section 80D Deduction"
                value={sec80D}
                onChange={(e) => setSec80D(Math.max(0, Math.min(100000, Number(e.target.value) || 0)))}
                className="mt-1 w-full h-10 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">HRA / Home Loan</span>
              <input
                type="number"
                min={0}
                max={2000000}
                step={10000}
                aria-label="HRA and Other Deductions"
                value={hraAndOther}
                onChange={(e) => setHraAndOther(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full h-10 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
          </div>
          <p className="text-[11px] text-[#0A1633]/65">
            Standard Deduction applied automatically: ₹75,000 in New Regime (FY 2025-26) and ₹50,000 in Old Regime.
          </p>
        </div>

        {/* Recommendation + Comparison */}
        <div className="space-y-4">
          <div className="rounded-xl bg-[#0A1633] text-white p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Recommended Tax Regime</p>
              <p data-testid="tax-recommended" className="text-xl font-extrabold text-[#E5C158] mt-0.5">
                {result.recommended}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Annual Tax Saved</p>
              <p data-testid="tax-savings" className="text-xl font-extrabold text-white tabular-nums">
                {formatInr(result.savings)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border-2 border-[#7C3AED]/30 bg-[#FAF8F3] p-4 space-y-1">
              <p className="text-xs font-extrabold text-[#7C3AED] uppercase">New Regime (FY 2025-26)</p>
              <p data-testid="tax-new-total" className="text-2xl font-extrabold text-[#0A1633] tabular-nums">
                {formatInr(result.newRegime.totalTax)}
              </p>
              <p className="text-xs text-[#0A1633]/75 tabular-nums">
                Taxable: {formatInr(result.newRegime.taxableIncome)} • Eff. Rate: {result.newRegime.effectiveRatePct.toFixed(2)}%
              </p>
              <p className="text-xs text-[#16A34A] font-semibold tabular-nums">
                In-Hand: {formatInr(result.newRegime.inHandAnnual)}/yr
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] p-4 space-y-1">
              <p className="text-xs font-extrabold text-[#0A1633] uppercase">Old Regime (With Deductions)</p>
              <p data-testid="tax-old-total" className="text-2xl font-extrabold text-[#0A1633] tabular-nums">
                {formatInr(result.oldRegime.totalTax)}
              </p>
              <p className="text-xs text-[#0A1633]/75 tabular-nums">
                Taxable: {formatInr(result.oldRegime.taxableIncome)} • Eff. Rate: {result.oldRegime.effectiveRatePct.toFixed(2)}%
              </p>
              <p className="text-xs text-[#16A34A] font-semibold tabular-nums">
                In-Hand: {formatInr(result.oldRegime.inHandAnnual)}/yr
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Chart + Dual Slab Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center">
          <canvas ref={barCanvasRef} aria-label="New vs Old Tax Regime Bar Chart" />
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
          <div className="bg-[#7C3AED] text-white px-3 py-2 text-xs font-bold">
            New Regime Slabs (Taxable: {formatInr(result.newRegime.taxableIncome)})
          </div>
          <table className="w-full text-xs text-right border-collapse tabular-nums">
            <thead className="bg-[#FAF8F3] text-[#0A1633]">
              <tr>
                <th className="px-2.5 py-1.5 text-left">Slab</th>
                <th className="px-2.5 py-1.5">Rate</th>
                <th className="px-2.5 py-1.5">Tax</th>
              </tr>
            </thead>
            <tbody>
              {result.newRegime.slabs.map((s) => (
                <tr key={s.slab} className="border-t border-[#0A1633]/10">
                  <td className="px-2.5 py-1 text-left font-medium">{s.slab}</td>
                  <td className="px-2.5 py-1">{s.ratePct}%</td>
                  <td className="px-2.5 py-1 font-semibold">{formatInr(s.taxAmount)}</td>
                </tr>
              ))}
              <tr className="border-t border-[#0A1633]/15 bg-[#FAF8F3]">
                <td className="px-2.5 py-1 text-left font-semibold">Rebate 87A / Cess 4%</td>
                <td className="px-2.5 py-1 text-[#16A34A]">-{formatInr(result.newRegime.rebate87A)}</td>
                <td className="px-2.5 py-1">+{formatInr(result.newRegime.cess4Pct)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
          <div className="bg-[#0A1633] text-[#E5C158] px-3 py-2 text-xs font-bold">
            Old Regime Slabs (Taxable: {formatInr(result.oldRegime.taxableIncome)})
          </div>
          <table className="w-full text-xs text-right border-collapse tabular-nums">
            <thead className="bg-[#FAF8F3] text-[#0A1633]">
              <tr>
                <th className="px-2.5 py-1.5 text-left">Slab</th>
                <th className="px-2.5 py-1.5">Rate</th>
                <th className="px-2.5 py-1.5">Tax</th>
              </tr>
            </thead>
            <tbody>
              {result.oldRegime.slabs.map((s) => (
                <tr key={s.slab} className="border-t border-[#0A1633]/10">
                  <td className="px-2.5 py-1 text-left font-medium">{s.slab}</td>
                  <td className="px-2.5 py-1">{s.ratePct}%</td>
                  <td className="px-2.5 py-1 font-semibold">{formatInr(s.taxAmount)}</td>
                </tr>
              ))}
              <tr className="border-t border-[#0A1633]/15 bg-[#FAF8F3]">
                <td className="px-2.5 py-1 text-left font-semibold">Rebate 87A / Cess 4%</td>
                <td className="px-2.5 py-1 text-[#16A34A]">-{formatInr(result.oldRegime.rebate87A)}</td>
                <td className="px-2.5 py-1">+{formatInr(result.oldRegime.cess4Pct)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Formula */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Formula &amp; Tax Calculation Breakdown</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          Total Tax = [Σ (Income in Slab × Slab Rate) − Section 87A Rebate] × 1.04 (4% Cess)
        </p>
        <ul className="list-disc pl-5 space-y-1 text-[#0A1633]/80">
          <li>New Regime Taxable = {formatInr(grossSalary)} − {formatInr(result.newRegime.standardDeduction)} = {formatInr(result.newRegime.taxableIncome)} → Base {formatInr(result.newRegime.baseTax)} − Rebate {formatInr(result.newRegime.rebate87A)} + 4% Cess {formatInr(result.newRegime.cess4Pct)} = {formatInr(result.newRegime.totalTax)}</li>
          <li>Old Regime Taxable = {formatInr(grossSalary)} − {formatInr(result.oldRegime.standardDeduction)} − {formatInr(result.oldRegime.otherDeductions)} = {formatInr(result.oldRegime.taxableIncome)} → Total Tax {formatInr(result.oldRegime.totalTax)}</li>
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
          <span>Download Tax CSV</span>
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
    </div>
  );
};
