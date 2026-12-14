import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  calculateEmiDetail,
  downloadCsvReport,
  downloadPdfCalcReport,
  drawPieCanvasChart,
  formatInr,
} from '../../engines/calcBatch19Engine';

export const EmiCalculatorProTool: React.FC = () => {
  const [principal, setPrincipal] = useState(1000000);
  const [annualRate, setAnnualRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(10);
  const [showAllMonths, setShowAllMonths] = useState(false);
  const [copied, setCopied] = useState(false);
  const pieCanvasRef = useRef<HTMLCanvasElement>(null);

  const calc = useMemo(
    () => calculateEmiDetail(principal, annualRate, tenureYears),
    [principal, annualRate, tenureYears],
  );

  useEffect(() => {
    setCopied(false);
    if (!pieCanvasRef.current) return;
    drawPieCanvasChart(
      pieCanvasRef.current,
      [
        { label: 'Principal', value: principal, color: '#0A1633' },
        { label: 'Interest', value: calc.totalInterest, color: '#7C3AED' },
      ],
      'Monthly EMI',
      formatInr(calc.monthlyEmi),
    );
  }, [principal, calc.totalInterest, calc.monthlyEmi]);

  const handleCopy = async () => {
    const text = [
      `Loan Amount: ${formatInr(principal)}`,
      `Interest Rate: ${annualRate}% p.a.`,
      `Tenure: ${tenureYears} years (${calc.months} months)`,
      `Monthly EMI: ${formatInr(calc.monthlyEmi, 2)}`,
      `Total Interest: ${formatInr(calc.totalInterest)}`,
      `Total Payment: ${formatInr(calc.totalPayment)}`,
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
      `emi-amortization-${principal}-${annualRate}pct-${tenureYears}yr.csv`,
      ['Month', 'EMI (INR)', 'Principal Paid (INR)', 'Interest Paid (INR)', 'Closing Balance (INR)'],
      calc.schedule.map((row) => [
        row.month,
        row.emi.toFixed(2),
        row.principalPaid.toFixed(2),
        row.interestPaid.toFixed(2),
        row.closingBalance.toFixed(2),
      ]),
    );
  };

  const handleDownloadPdf = async () => {
    await downloadPdfCalcReport({
      filename: `emi-schedule-${tenureYears}yr.pdf`,
      title: 'EMI Calculator & Amortization Report',
      subtitle: `Loan ${formatInr(principal)} @ ${annualRate}% p.a. for ${tenureYears} years`,
      summaryRows: [
        ['Loan Principal (P)', formatInr(principal)],
        ['Annual Interest Rate', `${annualRate}% (Monthly r = ${(calc.monthlyRate * 100).toFixed(4)}%)`],
        ['Tenure (n)', `${tenureYears} years (${calc.months} months)`],
        ['Monthly EMI', formatInr(calc.monthlyEmi, 2)],
        ['Total Interest Payable', formatInr(calc.totalInterest)],
        ['Total Payment (P + I)', formatInr(calc.totalPayment)],
      ],
      formulaLines: [
        'Formula: EMI = [P x r x (1 + r)^n] / [(1 + r)^n - 1]',
        `Step 1: Monthly rate r = ${annualRate} / (12 x 100) = ${calc.monthlyRate.toFixed(6)}`,
        `Step 2: Months n = ${tenureYears} x 12 = ${calc.months}`,
        `Step 3: EMI = ${formatInr(calc.monthlyEmi, 2)} | Total Payment = ${formatInr(calc.totalPayment)}`,
      ],
      tableHeaders: ['Month', 'EMI', 'Principal', 'Interest', 'Balance'],
      tableRows: calc.schedule.slice(0, 60).map((r) => [
        r.month,
        r.emi.toFixed(0),
        r.principalPaid.toFixed(0),
        r.interestPaid.toFixed(0),
        r.closingBalance.toFixed(0),
      ]),
    });
  };

  const visibleSchedule = showAllMonths ? calc.schedule : calc.schedule.slice(0, 12);

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-5">
          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Loan Amount (₹)</span>
              <span className="tabular-nums text-[#7C3AED]">{formatInr(principal)}</span>
            </div>
            <input
              type="number"
              min={10000}
              max={100000000}
              step={10000}
              aria-label="Loan Amount"
              value={principal}
              onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={50000}
              max={20000000}
              step={50000}
              value={Math.min(20000000, principal)}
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
              max={40}
              step={0.1}
              aria-label="Annual Interest Rate"
              value={annualRate}
              onChange={(e) => setAnnualRate(Math.max(0, Math.min(40, Number(e.target.value) || 0)))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={1}
              max={24}
              step={0.1}
              value={Math.min(24, annualRate)}
              onChange={(e) => setAnnualRate(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>

          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Loan Tenure (Years)</span>
              <span className="tabular-nums text-[#7C3AED]">{tenureYears} yrs ({calc.months} mos)</span>
            </div>
            <input
              type="number"
              min={1}
              max={40}
              step={1}
              aria-label="Loan Tenure Years"
              value={tenureYears}
              onChange={(e) => setTenureYears(Math.max(1, Math.min(40, Number(e.target.value) || 1)))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={1}
              max={30}
              step={1}
              value={Math.min(30, tenureYears)}
              onChange={(e) => setTenureYears(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-4">
              <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Monthly EMI</p>
              <p data-testid="emi-monthly" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {formatInr(calc.monthlyEmi)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Total Interest</p>
              <p data-testid="emi-interest" className="mt-1 text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {formatInr(calc.totalInterest)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Total Payment</p>
              <p data-testid="emi-total" className="mt-1 text-lg font-extrabold text-[#0A1633] tabular-nums">
                {formatInr(calc.totalPayment)}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center">
            <p className="text-xs font-bold text-[#0A1633] self-start mb-1">Principal vs Interest Breakdown</p>
            <canvas ref={pieCanvasRef} aria-label="EMI Principal vs Interest Pie Chart" />
          </div>
        </div>
      </div>

      {/* Formula & Breakdown */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Formula &amp; Step-by-Step Breakdown</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          EMI = [P × r × (1 + r)^n] / [(1 + r)^n − 1]
        </p>
        <ul className="list-disc pl-5 space-y-1 text-[#0A1633]/80">
          <li>Monthly Interest Rate: r = {annualRate}% ÷ (12 × 100) = {calc.monthlyRate.toFixed(6)}</li>
          <li>Total Installments: n = {tenureYears} × 12 = {calc.months} months</li>
          <li>Monthly EMI = {formatInr(calc.monthlyEmi, 2)} • Total Interest = {formatInr(calc.totalPayment)} − {formatInr(principal)} = {formatInr(calc.totalInterest)}</li>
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
          <span>Download Amortization CSV</span>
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

      {/* Amortization Schedule */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-[#0A1633]">
            Monthly Amortization Schedule ({calc.schedule.length} Months)
          </p>
          {calc.schedule.length > 12 && (
            <button
              type="button"
              onClick={() => setShowAllMonths((v) => !v)}
              className="text-xs font-bold text-[#7C3AED] hover:underline cursor-pointer"
            >
              {showAllMonths ? 'Show First 12 Months' : `Show All ${calc.schedule.length} Months`}
            </button>
          )}
        </div>
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12 max-h-80 overflow-y-auto">
          <table className="w-full text-xs text-right border-collapse">
            <thead className="sticky top-0 bg-[#0A1633] text-[#E5C158]">
              <tr>
                <th className="px-3 py-2 text-left">Month</th>
                <th className="px-3 py-2">EMI</th>
                <th className="px-3 py-2">Principal</th>
                <th className="px-3 py-2">Interest</th>
                <th className="px-3 py-2">Balance</th>
              </tr>
            </thead>
            <tbody>
              {visibleSchedule.map((row) => (
                <tr key={row.month} className="odd:bg-white even:bg-[#FAF8F3] border-t border-[#0A1633]/10 tabular-nums">
                  <td className="px-3 py-1.5 text-left font-semibold text-[#0A1633]">{row.month}</td>
                  <td className="px-3 py-1.5">{formatInr(row.emi)}</td>
                  <td className="px-3 py-1.5 text-[#16A34A] font-medium">{formatInr(row.principalPaid)}</td>
                  <td className="px-3 py-1.5 text-[#7C3AED]">{formatInr(row.interestPaid)}</td>
                  <td className="px-3 py-1.5 font-semibold">{formatInr(row.closingBalance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
