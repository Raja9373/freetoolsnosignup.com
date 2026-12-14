import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  calculateEmiDetail,
  downloadCsvReport,
  downloadPdfCalcReport,
  drawPieCanvasChart,
  formatInr,
} from '../../engines/calcBatch20Engine';

export const CarLoanCalculatorProTool: React.FC = () => {
  const [onRoadPrice, setOnRoadPrice] = useState(1200000);
  const [downPayment, setDownPayment] = useState(200000);
  const [annualRate, setAnnualRate] = useState(9.0);
  const [tenureYears, setTenureYears] = useState(5);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const clampedDown = Math.min(onRoadPrice, Math.max(0, downPayment));
  const loanPrincipal = Math.max(0, onRoadPrice - clampedDown);
  const ltvPct = onRoadPrice > 0 ? (loanPrincipal / onRoadPrice) * 100 : 0;

  const calc = useMemo(
    () => calculateEmiDetail(loanPrincipal, annualRate, tenureYears),
    [loanPrincipal, annualRate, tenureYears],
  );

  const totalOwnershipCost = clampedDown + calc.totalPayment;

  useEffect(() => {
    setCopied(false);
    if (!canvasRef.current) return;
    drawPieCanvasChart(
      canvasRef.current,
      [
        { label: 'Down Pay', value: clampedDown, color: '#16A34A' },
        { label: 'Loan', value: loanPrincipal, color: '#0A1633' },
        { label: 'Interest', value: calc.totalInterest, color: '#7C3AED' },
      ],
      'Car EMI',
      formatInr(calc.monthlyEmi),
    );
  }, [clampedDown, loanPrincipal, calc.totalInterest, calc.monthlyEmi]);

  const handleCopy = async () => {
    const txt = [
      `Car On-Road Price: ${formatInr(onRoadPrice)}`,
      `Down Payment: ${formatInr(clampedDown)} | Loan Amount: ${formatInr(loanPrincipal)} (${ltvPct.toFixed(1)}% LTV)`,
      `Rate: ${annualRate}% p.a. | Tenure: ${tenureYears} years (${calc.months} mos)`,
      `Monthly Car EMI: ${formatInr(calc.monthlyEmi, 2)}`,
      `Total Interest: ${formatInr(calc.totalInterest)}`,
      `Total Ownership Cost: ${formatInr(totalOwnershipCost)}`,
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
      `car-loan-schedule-${loanPrincipal}-${tenureYears}yr.csv`,
      ['Month', 'EMI (INR)', 'Principal (INR)', 'Interest (INR)', 'Closing Balance (INR)'],
      calc.schedule.map((row) => [
        row.month,
        row.emi.toFixed(2),
        row.principalPaid.toFixed(2),
        row.interestPaid.toFixed(2),
        row.closingBalance.toFixed(2),
      ]),
    );
  };

  const handlePdf = async () => {
    await downloadPdfCalcReport({
      filename: `car-loan-emi-report.pdf`,
      title: 'Car Loan EMI & On-Road Financing Report',
      subtitle: `On-Road ${formatInr(onRoadPrice)} | Down ${formatInr(clampedDown)} | Loan ${formatInr(loanPrincipal)} @ ${annualRate}%`,
      summaryRows: [
        ['Vehicle On-Road Price', formatInr(onRoadPrice)],
        ['Down Payment', formatInr(clampedDown)],
        ['Financed Loan Amount', `${formatInr(loanPrincipal)} (${ltvPct.toFixed(1)}% LTV)`],
        ['Monthly Car EMI', formatInr(calc.monthlyEmi, 2)],
        ['Total Loan Interest', formatInr(calc.totalInterest)],
        ['Total Ownership Cost (Down + Loan + Int)', formatInr(totalOwnershipCost)],
      ],
      formulaLines: [
        'Loan Principal P = On-Road Price - Down Payment',
        'EMI = [P x r x (1 + r)^n] / [(1 + r)^n - 1]',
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

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Car On-Road Price (₹)</span>
              <span className="tabular-nums text-[#7C3AED]">{formatInr(onRoadPrice)}</span>
            </div>
            <input
              type="number"
              min={100000}
              max={50000000}
              step={25000}
              aria-label="Car On-Road Price"
              value={onRoadPrice}
              onChange={(e) => setOnRoadPrice(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={300000}
              max={10000000}
              step={50000}
              value={Math.min(10000000, onRoadPrice)}
              onChange={(e) => setOnRoadPrice(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>

          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Down Payment (₹)</span>
              <span className="tabular-nums text-[#16A34A]">{formatInr(clampedDown)}</span>
            </div>
            <input
              type="number"
              min={0}
              max={onRoadPrice}
              step={10000}
              aria-label="Car Down Payment"
              value={downPayment}
              onChange={(e) => setDownPayment(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <div className="flex gap-2 mt-2">
              {[10, 20, 30].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setDownPayment(Math.round((onRoadPrice * pct) / 100))}
                  className="px-2.5 py-1 rounded-md bg-white border border-[#0A1633]/15 text-[11px] font-bold text-[#0A1633] hover:bg-gray-50 cursor-pointer"
                >
                  {pct}% Down
                </button>
              ))}
            </div>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Interest Rate (% p.a.)</span>
              <input
                type="number"
                min={0}
                max={25}
                step={0.1}
                aria-label="Car Loan Rate"
                value={annualRate}
                onChange={(e) => setAnnualRate(Math.max(0, Math.min(25, Number(e.target.value) || 0)))}
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Loan Tenure (Years)</span>
              <input
                type="number"
                min={1}
                max={10}
                step={1}
                aria-label="Car Loan Tenure"
                value={tenureYears}
                onChange={(e) => setTenureYears(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-4">
              <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Monthly Car EMI</p>
              <p data-testid="carloan-emi" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {formatInr(calc.monthlyEmi)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Loan Principal</p>
              <p data-testid="carloan-principal" className="mt-1 text-lg font-extrabold text-[#0A1633] tabular-nums">
                {formatInr(loanPrincipal)}
              </p>
              <p className="text-[11px] text-[#0A1633]/60">{ltvPct.toFixed(1)}% LTV</p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Total Interest</p>
              <p data-testid="carloan-interest" className="mt-1 text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {formatInr(calc.totalInterest)}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center">
            <p className="text-xs font-bold text-[#0A1633] self-start mb-1">
              Total On-Road Ownership Cost: {formatInr(totalOwnershipCost)}
            </p>
            <canvas ref={canvasRef} aria-label="Car Loan Cost Breakdown Pie Chart" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Formula &amp; Financing Breakdown</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          P = On-Road Price − Down Payment • EMI = [P × r × (1 + r)^n] / [(1 + r)^n − 1]
        </p>
        <p className="text-[#0A1633]/80">
          Loan Principal = {formatInr(onRoadPrice)} − {formatInr(clampedDown)} = <strong>{formatInr(loanPrincipal)}</strong> • Monthly EMI = <strong>{formatInr(calc.monthlyEmi, 2)}</strong> over {calc.months} months.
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
          <span>Download Car Loan CSV</span>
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
    </div>
  );
};
