import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  downloadCsvReport,
  downloadPdfCalcReport,
  drawPieCanvasChart,
  formatInr,
  simulateHomeLoanPrepayment,
} from '../../engines/calcBatch20Engine';

const PREPAY_PRESETS = [0, 50000, 100000, 200000];

export const HomeLoanCalculatorProTool: React.FC = () => {
  const [loanAmount, setLoanAmount] = useState(5000000);
  const [annualRate, setAnnualRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);
  const [annualPrepay, setAnnualPrepay] = useState(100000);
  const [showAllMonths, setShowAllMonths] = useState(false);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const calc = useMemo(
    () => simulateHomeLoanPrepayment(loanAmount, annualRate, tenureYears, annualPrepay),
    [loanAmount, annualRate, tenureYears, annualPrepay],
  );

  const prepayMatrix = useMemo(() => {
    const tiers = Array.from(new Set([...PREPAY_PRESETS, annualPrepay])).sort((a, b) => a - b);
    return tiers.map((extra) => ({
      extra,
      res: simulateHomeLoanPrepayment(loanAmount, annualRate, tenureYears, extra),
    }));
  }, [loanAmount, annualRate, tenureYears, annualPrepay]);

  useEffect(() => {
    setCopied(false);
    if (!canvasRef.current) return;
    drawPieCanvasChart(
      canvasRef.current,
      [
        { label: 'Principal', value: loanAmount, color: '#0A1633' },
        { label: 'Interest Paid', value: calc.newTotalInterest, color: '#7C3AED' },
      ],
      'Monthly EMI',
      formatInr(calc.baseEmi),
    );
  }, [loanAmount, calc.newTotalInterest, calc.baseEmi]);

  const handleCopy = async () => {
    const txt = [
      `Home Loan: ${formatInr(loanAmount)} @ ${annualRate}% for ${tenureYears} yrs`,
      `Monthly EMI: ${formatInr(calc.baseEmi, 2)}`,
      `Base Total Interest (No Prepay): ${formatInr(calc.baseTotalInterest)}`,
      `Annual Prepayment: ${formatInr(annualPrepay)}/yr`,
      `Interest Saved: ${formatInr(calc.interestSaved)} | Tenure Reduced: ${calc.monthsSaved} months`,
      `New Total Interest: ${formatInr(calc.newTotalInterest)}`,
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
      `home-loan-amortization-${loanAmount}-${annualRate}pct.csv`,
      ['Month', 'EMI (INR)', 'Prepayment (INR)', 'Principal Paid (INR)', 'Interest Paid (INR)', 'Closing Balance (INR)'],
      calc.schedule.map((row) => [
        row.month,
        row.emi.toFixed(2),
        row.prepayment.toFixed(2),
        row.principalPaid.toFixed(2),
        row.interestPaid.toFixed(2),
        row.closingBalance.toFixed(2),
      ]),
    );
  };

  const handlePdf = async () => {
    await downloadPdfCalcReport({
      filename: `home-loan-prepayment-report.pdf`,
      title: 'Home Loan EMI & Prepayment Impact Report',
      subtitle: `${formatInr(loanAmount)} @ ${annualRate}% for ${tenureYears} yrs (Prepay ${formatInr(annualPrepay)}/yr)`,
      summaryRows: [
        ['Loan Amount', formatInr(loanAmount)],
        ['Monthly EMI', formatInr(calc.baseEmi, 2)],
        ['Standard Total Interest', formatInr(calc.baseTotalInterest)],
        ['Total Interest With Prepayment', formatInr(calc.newTotalInterest)],
        ['Total Interest Saved', formatInr(calc.interestSaved)],
        ['Tenure Shortened By', `${calc.monthsSaved} months (${(calc.monthsSaved / 12).toFixed(1)} years)`],
      ],
      formulaLines: [
        'EMI = [P x r x (1 + r)^n] / [(1 + r)^n - 1], with annual principal prepayment applied every 12th month.',
      ],
      tableHeaders: ['Annual Prepay', 'New Tenure', 'Months Saved', 'Total Interest', 'Interest Saved'],
      tableRows: prepayMatrix.map((m) => [
        formatInr(m.extra),
        `${m.res.newMonths} mos`,
        `${m.res.monthsSaved} mos`,
        formatInr(m.res.newTotalInterest),
        formatInr(m.res.interestSaved),
      ]),
    });
  };

  const visibleSchedule = showAllMonths ? calc.schedule : calc.schedule.slice(0, 12);

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Home Loan Amount (₹)</span>
              <span className="tabular-nums text-[#7C3AED]">{formatInr(loanAmount)}</span>
            </div>
            <input
              type="number"
              min={100000}
              max={100000000}
              step={50000}
              aria-label="Home Loan Amount"
              value={loanAmount}
              onChange={(e) => setLoanAmount(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={500000}
              max={30000000}
              step={100000}
              value={Math.min(30000000, loanAmount)}
              onChange={(e) => setLoanAmount(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Interest Rate (% p.a.)</span>
              <input
                type="number"
                min={0}
                max={25}
                step={0.05}
                aria-label="Home Loan Rate"
                value={annualRate}
                onChange={(e) => setAnnualRate(Math.max(0, Math.min(25, Number(e.target.value) || 0)))}
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Tenure (Years)</span>
              <input
                type="number"
                min={1}
                max={35}
                step={1}
                aria-label="Home Loan Tenure"
                value={tenureYears}
                onChange={(e) => setTenureYears(Math.max(1, Math.min(35, Number(e.target.value) || 1)))}
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
          </div>

          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Optional Annual Prepayment (₹/yr)</span>
              <span className="tabular-nums text-[#16A34A]">{formatInr(annualPrepay)}/yr</span>
            </div>
            <input
              type="number"
              min={0}
              max={10000000}
              step={10000}
              aria-label="Annual Prepayment"
              value={annualPrepay}
              onChange={(e) => setAnnualPrepay(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
          </label>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-4">
              <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Monthly EMI</p>
              <p data-testid="homeloan-emi" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {formatInr(calc.baseEmi)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Interest Saved</p>
              <p data-testid="homeloan-saved" className="mt-1 text-lg font-extrabold text-[#16A34A] tabular-nums">
                {formatInr(calc.interestSaved)}
              </p>
              <p className="text-[11px] text-[#0A1633]/65">{calc.monthsSaved} mos faster</p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Net Interest</p>
              <p data-testid="homeloan-interest" className="mt-1 text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {formatInr(calc.newTotalInterest)}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center">
            <canvas ref={canvasRef} aria-label="Home Loan Principal vs Interest Pie Chart" />
          </div>
        </div>
      </div>

      {/* Prepayment Impact Table */}
      <div className="space-y-2">
        <p className="text-sm font-bold text-[#0A1633]">Prepayment Impact Comparison Table</p>
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
          <table className="w-full text-xs text-right border-collapse tabular-nums">
            <thead className="bg-[#0A1633] text-[#E5C158]">
              <tr>
                <th className="px-3 py-2 text-left">Annual Prepayment</th>
                <th className="px-3 py-2">New Tenure</th>
                <th className="px-3 py-2">Months Saved</th>
                <th className="px-3 py-2">Total Interest</th>
                <th className="px-3 py-2">Interest Saved</th>
              </tr>
            </thead>
            <tbody>
              {prepayMatrix.map((row) => (
                <tr
                  key={row.extra}
                  className={`border-t border-[#0A1633]/10 ${
                    row.extra === annualPrepay ? 'bg-[#7C3AED]/10 font-bold' : 'odd:bg-white even:bg-[#FAF8F3]'
                  }`}
                >
                  <td className="px-3 py-1.5 text-left text-[#0A1633] font-semibold">
                    {row.extra === 0 ? 'No Prepayment' : `${formatInr(row.extra)} / yr`}
                  </td>
                  <td className="px-3 py-1.5">{row.res.newMonths} mos</td>
                  <td className="px-3 py-1.5 text-[#7C3AED]">{row.res.monthsSaved} mos</td>
                  <td className="px-3 py-1.5">{formatInr(row.res.newTotalInterest)}</td>
                  <td className="px-3 py-1.5 text-[#16A34A] font-semibold">{formatInr(row.res.interestSaved)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Formula */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Formula &amp; Prepayment Mechanics</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          EMI = [P × r × (1 + r)^n] / [(1 + r)^n − 1] • Annual lump-sum prepayments directly reduce closing principal every 12th month.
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
          <span>Download Amortization CSV</span>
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

      {/* Amortization Schedule */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-[#0A1633]">Amortization Schedule ({calc.schedule.length} Months)</p>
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
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12 max-h-72 overflow-y-auto">
          <table className="w-full text-xs text-right border-collapse tabular-nums">
            <thead className="sticky top-0 bg-[#0A1633] text-[#E5C158]">
              <tr>
                <th className="px-3 py-2 text-left">Month</th>
                <th className="px-3 py-2">EMI</th>
                <th className="px-3 py-2">Prepay</th>
                <th className="px-3 py-2">Interest</th>
                <th className="px-3 py-2">Balance</th>
              </tr>
            </thead>
            <tbody>
              {visibleSchedule.map((row) => (
                <tr key={row.month} className="odd:bg-white even:bg-[#FAF8F3] border-t border-[#0A1633]/10">
                  <td className="px-3 py-1.5 text-left font-semibold text-[#0A1633]">{row.month}</td>
                  <td className="px-3 py-1.5">{formatInr(row.emi)}</td>
                  <td className="px-3 py-1.5 text-[#16A34A]">{row.prepayment > 0 ? formatInr(row.prepayment) : '—'}</td>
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
