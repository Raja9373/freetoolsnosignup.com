import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  calculateFdQuarterly,
  downloadCsvReport,
  downloadPdfCalcReport,
  drawStackedGrowthCanvas,
  formatInr,
} from '../../engines/calcBatch19Engine';

export const FdCalculatorProTool: React.FC = () => {
  const [principal, setPrincipal] = useState(500000);
  const [annualRate, setAnnualRate] = useState(7.25);
  const [years, setYears] = useState(5);
  const [copied, setCopied] = useState(false);
  const chartCanvasRef = useRef<HTMLCanvasElement>(null);

  const calc = useMemo(
    () => calculateFdQuarterly(principal, annualRate, years),
    [principal, annualRate, years],
  );

  useEffect(() => {
    setCopied(false);
    if (!chartCanvasRef.current) return;
    drawStackedGrowthCanvas(
      chartCanvasRef.current,
      calc.yearlyRows.map((r) => ({
        label: `Y${r.year}`,
        base: principal,
        gain: Math.max(0, r.closingBalance - principal),
      })),
      'Principal Deposit',
      'Compounded Interest',
    );
  }, [calc.yearlyRows, principal]);

  const handleCopy = async () => {
    const text = [
      `FD Principal: ${formatInr(principal)}`,
      `Interest Rate: ${annualRate}% p.a. (Quarterly Compounding)`,
      `Tenure: ${years} years`,
      `Maturity Amount: ${formatInr(calc.maturityValue, 2)}`,
      `Total Interest Earned: ${formatInr(calc.totalInterest, 2)}`,
      `Effective Annual Yield: ${calc.effectiveAnnualYieldPct.toFixed(2)}%`,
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
      `fd-quarterly-${principal}-${annualRate}pct-${years}yr.csv`,
      ['Year', 'Opening Balance (INR)', 'Interest Earned in Year (INR)', 'Closing Balance (INR)'],
      calc.yearlyRows.map((row) => [
        row.year,
        row.openingBalance.toFixed(2),
        row.interestEarnedYear.toFixed(2),
        row.closingBalance.toFixed(2),
      ]),
    );
  };

  const handleDownloadPdf = async () => {
    await downloadPdfCalcReport({
      filename: `fd-maturity-report-${years}yr.pdf`,
      title: 'Fixed Deposit (FD) Maturity Report',
      subtitle: `${formatInr(principal)} @ ${annualRate}% p.a. (Quarterly Compounding) for ${years} years`,
      summaryRows: [
        ['Principal Deposit (P)', formatInr(principal)],
        ['Annual Interest Rate (r)', `${annualRate}% p.a.`],
        ['Compounding Frequency (n)', '4 times/year (Quarterly)'],
        ['Tenure (t)', `${years} years (${years * 4} quarters)`],
        ['Total Interest Earned', formatInr(calc.totalInterest, 2)],
        ['Maturity Value (A)', formatInr(calc.maturityValue, 2)],
        ['Effective Annual Yield', `${calc.effectiveAnnualYieldPct.toFixed(2)}% p.a.`],
      ],
      formulaLines: [
        'Formula (Quarterly Compounding): A = P x (1 + r / 4)^(4 x t)',
        `Step 1: r = ${annualRate} / 100 = ${(annualRate / 100).toFixed(4)} | Quarterly rate r/4 = ${(annualRate / 400).toFixed(6)}`,
        `Step 2: Compounding periods 4 x t = ${years * 4} quarters`,
        `Step 3: A = ${formatInr(calc.maturityValue, 2)} | Total Interest = A - P = ${formatInr(calc.totalInterest, 2)}`,
      ],
      tableHeaders: ['Year', 'Opening Bal', 'Year Interest', 'Closing Bal'],
      tableRows: calc.yearlyRows.map((r) => [
        `Year ${r.year}`,
        formatInr(r.openingBalance),
        formatInr(r.interestEarnedYear),
        formatInr(r.closingBalance),
      ]),
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-5">
          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Deposit Principal (₹)</span>
              <span className="tabular-nums text-[#7C3AED]">{formatInr(principal)}</span>
            </div>
            <input
              type="number"
              min={1000}
              max={100000000}
              step={5000}
              aria-label="FD Principal"
              value={principal}
              onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={10000}
              max={10000000}
              step={10000}
              value={Math.min(10000000, principal)}
              onChange={(e) => setPrincipal(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>

          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Annual Interest Rate (% p.a.)</span>
              <span className="tabular-nums text-[#7C3AED]">{annualRate}%</span>
            </div>
            <input
              type="number"
              min={0}
              max={20}
              step={0.05}
              aria-label="FD Interest Rate"
              value={annualRate}
              onChange={(e) => setAnnualRate(Math.max(0, Math.min(20, Number(e.target.value) || 0)))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={2}
              max={15}
              step={0.05}
              value={Math.min(15, annualRate)}
              onChange={(e) => setAnnualRate(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>

          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Tenure (Years)</span>
              <span className="tabular-nums text-[#7C3AED]">{years} yrs ({years * 4} quarters)</span>
            </div>
            <input
              type="number"
              min={1}
              max={30}
              step={1}
              aria-label="FD Tenure Years"
              value={years}
              onChange={(e) => setYears(Math.max(1, Math.min(30, Number(e.target.value) || 1)))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={1}
              max={20}
              step={1}
              value={Math.min(20, years)}
              onChange={(e) => setYears(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-4">
              <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Maturity Value</p>
              <p data-testid="fd-maturity" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {formatInr(calc.maturityValue)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Total Interest</p>
              <p data-testid="fd-interest" className="mt-1 text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {formatInr(calc.totalInterest)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Effective Yield</p>
              <p data-testid="fd-yield" className="mt-1 text-lg font-extrabold text-[#0A1633] tabular-nums">
                {calc.effectiveAnnualYieldPct.toFixed(2)}%
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center overflow-x-auto">
            <p className="text-xs font-bold text-[#0A1633] self-start mb-1">Quarterly Compounded FD Growth</p>
            <canvas ref={chartCanvasRef} aria-label="FD Growth Stacked Chart" />
          </div>
        </div>
      </div>

      {/* Formula */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Quarterly Compounding Formula &amp; Breakdown</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          A = P × (1 + r / 4)^(4 × t)
        </p>
        <ul className="list-disc pl-5 space-y-1 text-[#0A1633]/80">
          <li>Nominal Annual Rate r = {annualRate}% → Quarterly rate r/4 = {(annualRate / 4).toFixed(4)}%</li>
          <li>Compounding Quarters = 4 × {years} = {years * 4} quarters → Effective Annual Yield = {calc.effectiveAnnualYieldPct.toFixed(2)}%</li>
          <li>Maturity Value = {formatInr(calc.maturityValue, 2)} • Interest Earned = {formatInr(calc.totalInterest, 2)}</li>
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
          <span>Download Yearly CSV</span>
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

      {/* Yearly Table */}
      <div className="space-y-2">
        <p className="text-sm font-bold text-[#0A1633]">Year-by-Year FD Interest Schedule</p>
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12 max-h-72 overflow-y-auto">
          <table className="w-full text-xs text-right border-collapse">
            <thead className="sticky top-0 bg-[#0A1633] text-[#E5C158]">
              <tr>
                <th className="px-3 py-2 text-left">Year</th>
                <th className="px-3 py-2">Opening Balance</th>
                <th className="px-3 py-2">Year Interest</th>
                <th className="px-3 py-2">Closing Balance</th>
              </tr>
            </thead>
            <tbody>
              {calc.yearlyRows.map((row) => (
                <tr key={row.year} className="odd:bg-white even:bg-[#FAF8F3] border-t border-[#0A1633]/10 tabular-nums">
                  <td className="px-3 py-1.5 text-left font-semibold text-[#0A1633]">Year {row.year}</td>
                  <td className="px-3 py-1.5">{formatInr(row.openingBalance)}</td>
                  <td className="px-3 py-1.5 text-[#7C3AED] font-medium">{formatInr(row.interestEarnedYear)}</td>
                  <td className="px-3 py-1.5 font-bold text-[#0A1633]">{formatInr(row.closingBalance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
