import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  calculateCompoundInterest,
  downloadCsvReport,
  downloadPdfCalcReport,
  drawStackedGrowthCanvas,
  formatInr,
} from '../../engines/calcBatch20Engine';

const FREQUENCY_OPTIONS = [
  { label: 'Yearly (1×/yr)', value: 1 },
  { label: 'Half-Yearly (2×/yr)', value: 2 },
  { label: 'Quarterly (4×/yr)', value: 4 },
  { label: 'Monthly (12×/yr)', value: 12 },
  { label: 'Daily (365×/yr)', value: 365 },
];

export const CompoundInterestCalculatorTool: React.FC = () => {
  const [principal, setPrincipal] = useState(100000);
  const [annualRate, setAnnualRate] = useState(10);
  const [frequency, setFrequency] = useState(4);
  const [years, setYears] = useState(10);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const calc = useMemo(
    () => calculateCompoundInterest(principal, annualRate, frequency, years),
    [principal, annualRate, frequency, years],
  );

  useEffect(() => {
    setCopied(false);
    if (!canvasRef.current) return;
    drawStackedGrowthCanvas(
      canvasRef.current,
      calc.yearlyRows.map((r) => ({
        label: `Y${r.year}`,
        base: principal,
        gain: r.cumulativeInterest,
      })),
      'Principal',
      'Compound Interest',
    );
  }, [calc.yearlyRows, principal]);

  const handleCopy = async () => {
    const txt = [
      `Principal: ${formatInr(principal)}`,
      `Rate: ${annualRate}% p.a. (${frequency}x/year compounding)`,
      `Tenure: ${years} years`,
      `Maturity Amount: ${formatInr(calc.maturityValue, 2)}`,
      `Compound Interest: ${formatInr(calc.totalInterest, 2)}`,
      `Effective Annual Yield: ${calc.effectiveAnnualRatePct.toFixed(2)}%`,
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
      `compound-interest-${principal}-${annualRate}pct-${years}yr.csv`,
      ['Year', 'Opening Balance (INR)', 'Interest in Year (INR)', 'Cumulative Interest (INR)', 'Closing Balance (INR)'],
      calc.yearlyRows.map((r) => [
        r.year,
        r.openingBalance.toFixed(2),
        r.interestEarnedYear.toFixed(2),
        r.cumulativeInterest.toFixed(2),
        r.closingBalance.toFixed(2),
      ]),
    );
  };

  const handlePdf = async () => {
    await downloadPdfCalcReport({
      filename: `compound-interest-report-${years}yr.pdf`,
      title: 'Compound Interest Calculation Report',
      subtitle: `${formatInr(principal)} @ ${annualRate}% p.a. compounded ${frequency}x/year for ${years} years`,
      summaryRows: [
        ['Principal Amount (P)', formatInr(principal)],
        ['Annual Interest Rate (r)', `${annualRate}% p.a.`],
        ['Compounding Frequency (n)', `${frequency} times per year`],
        ['Duration (t)', `${years} years`],
        ['Total Compound Interest', formatInr(calc.totalInterest, 2)],
        ['Maturity Value (A)', formatInr(calc.maturityValue, 2)],
        ['Effective Annual Rate (EAR)', `${calc.effectiveAnnualRatePct.toFixed(2)}%`],
      ],
      formulaLines: [
        'Formula: A = P x (1 + r / n)^(n x t)  |  CI = A - P',
        `Step 1: r/n = ${(annualRate / 100 / frequency).toFixed(6)}, total periods n x t = ${frequency * years}`,
        `Step 2: A = ${formatInr(calc.maturityValue, 2)} | CI = ${formatInr(calc.totalInterest, 2)}`,
      ],
      tableHeaders: ['Year', 'Opening', 'Year Interest', 'Closing Balance'],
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
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Principal Amount (₹)</span>
              <span className="tabular-nums text-[#7C3AED]">{formatInr(principal)}</span>
            </div>
            <input
              type="number"
              min={100}
              max={100000000}
              step={1000}
              aria-label="Compound Principal"
              value={principal}
              onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={5000}
              max={5000000}
              step={5000}
              value={Math.min(5000000, principal)}
              onChange={(e) => setPrincipal(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>

          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Annual Interest Rate (%)</span>
              <span className="tabular-nums text-[#7C3AED]">{annualRate}%</span>
            </div>
            <input
              type="number"
              min={0}
              max={50}
              step={0.1}
              aria-label="Compound Interest Rate"
              value={annualRate}
              onChange={(e) => setAnnualRate(Math.max(0, Math.min(50, Number(e.target.value) || 0)))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={1}
              max={30}
              step={0.25}
              value={Math.min(30, annualRate)}
              onChange={(e) => setAnnualRate(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Compounding Frequency</span>
              <select
                aria-label="Compounding Frequency"
                value={frequency}
                onChange={(e) => setFrequency(Number(e.target.value))}
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
              >
                {FREQUENCY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Time Period (Years)</span>
              <input
                type="number"
                min={1}
                max={50}
                step={1}
                aria-label="Compound Years"
                value={years}
                onChange={(e) => setYears(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-4">
              <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Maturity Amount</p>
              <p data-testid="ci-maturity" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {formatInr(calc.maturityValue)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Total Interest</p>
              <p data-testid="ci-interest" className="mt-1 text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {formatInr(calc.totalInterest)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Effective Yield</p>
              <p data-testid="ci-ear" className="mt-1 text-lg font-extrabold text-[#0A1633] tabular-nums">
                {calc.effectiveAnnualRatePct.toFixed(2)}%
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center overflow-x-auto">
            <p className="text-xs font-bold text-[#0A1633] self-start mb-1">Compound Growth Over Time</p>
            <canvas ref={canvasRef} aria-label="Compound Interest Growth Chart" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Formula &amp; Step-by-Step Breakdown</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          A = P × (1 + r / n)^(n × t) • Compound Interest (CI) = A − P
        </p>
        <ul className="list-disc pl-5 space-y-1 text-[#0A1633]/80">
          <li>Rate per period r/n = {annualRate}% ÷ ({frequency} × 100) = {(annualRate / 100 / frequency).toFixed(6)}</li>
          <li>Total compounding periods n × t = {frequency} × {years} = {frequency * years}</li>
          <li>A = {formatInr(principal)} × (1 + {(annualRate / 100 / frequency).toFixed(6)})^{frequency * years} = <strong>{formatInr(calc.maturityValue, 2)}</strong> (CI = {formatInr(calc.totalInterest, 2)})</li>
        </ul>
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
          <span>Download Yearly CSV</span>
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
        <p className="text-sm font-bold text-[#0A1633]">Year-by-Year Compounding Schedule</p>
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12 max-h-72 overflow-y-auto">
          <table className="w-full text-xs text-right border-collapse tabular-nums">
            <thead className="sticky top-0 bg-[#0A1633] text-[#E5C158]">
              <tr>
                <th className="px-3 py-2 text-left">Year</th>
                <th className="px-3 py-2">Opening Balance</th>
                <th className="px-3 py-2">Interest Earned</th>
                <th className="px-3 py-2">Closing Balance</th>
              </tr>
            </thead>
            <tbody>
              {calc.yearlyRows.map((row) => (
                <tr key={row.year} className="odd:bg-white even:bg-[#FAF8F3] border-t border-[#0A1633]/10">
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
