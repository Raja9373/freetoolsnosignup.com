import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  calculateSimpleInterest,
  downloadCsvReport,
  downloadPdfCalcReport,
  drawPieCanvasChart,
  formatInr,
} from '../../engines/calcBatch20Engine';

export const SimpleInterestCalculatorTool: React.FC = () => {
  const [principal, setPrincipal] = useState(100000);
  const [ratePct, setRatePct] = useState(8);
  const [timeValue, setTimeValue] = useState(5);
  const [timeUnit, setTimeUnit] = useState<'years' | 'months'>('years');
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const calc = useMemo(
    () => calculateSimpleInterest(principal, ratePct, timeValue, timeUnit),
    [principal, ratePct, timeValue, timeUnit],
  );

  useEffect(() => {
    setCopied(false);
    if (!canvasRef.current) return;
    drawPieCanvasChart(
      canvasRef.current,
      [
        { label: 'Principal', value: principal, color: '#0A1633' },
        { label: 'Interest', value: calc.totalInterest, color: '#7C3AED' },
      ],
      'Total Value',
      formatInr(calc.totalAmount),
    );
  }, [principal, calc.totalInterest, calc.totalAmount]);

  const handleCopy = async () => {
    const txt = [
      `Principal: ${formatInr(principal)}`,
      `Annual Interest Rate: ${ratePct}%`,
      `Time Period: ${timeValue} ${timeUnit} (${calc.yearsExact.toFixed(2)} years)`,
      `Simple Interest: ${formatInr(calc.totalInterest, 2)}`,
      `Total Maturity Amount: ${formatInr(calc.totalAmount, 2)}`,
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
      `simple-interest-${principal}-${ratePct}pct.csv`,
      ['Year', 'Annual Interest Added (INR)', 'Cumulative Interest (INR)', 'Total Balance (INR)'],
      calc.yearlyRows.map((r) => [
        r.year,
        r.interestAdded.toFixed(2),
        r.cumulativeInterest.toFixed(2),
        r.totalBalance.toFixed(2),
      ]),
    );
  };

  const handlePdf = async () => {
    await downloadPdfCalcReport({
      filename: `simple-interest-report.pdf`,
      title: 'Simple Interest Calculation Report',
      subtitle: `${formatInr(principal)} @ ${ratePct}% p.a. for ${timeValue} ${timeUnit}`,
      summaryRows: [
        ['Principal (P)', formatInr(principal)],
        ['Rate of Interest (R)', `${ratePct}% per annum`],
        ['Time Period (T)', `${timeValue} ${timeUnit} (${calc.yearsExact.toFixed(3)} years)`],
        ['Simple Interest (SI)', formatInr(calc.totalInterest, 2)],
        ['Total Amount (P + SI)', formatInr(calc.totalAmount, 2)],
        ['Monthly Interest Accrued', formatInr(calc.interestPerMonth, 2)],
      ],
      formulaLines: [
        'Formula: SI = (P x R x T) / 100  |  Total Amount = P + SI',
        `Step 1: SI = (${principal} x ${ratePct} x ${calc.yearsExact.toFixed(4)}) / 100 = ${formatInr(calc.totalInterest, 2)}`,
        `Step 2: Total = ${formatInr(principal)} + ${formatInr(calc.totalInterest, 2)} = ${formatInr(calc.totalAmount, 2)}`,
      ],
      tableHeaders: ['Year', 'Year Interest', 'Cumulative SI', 'Total Balance'],
      tableRows: calc.yearlyRows.map((r) => [
        `Year ${r.year}`,
        formatInr(r.interestAdded),
        formatInr(r.cumulativeInterest),
        formatInr(r.totalBalance),
      ]),
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-5">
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
              aria-label="Simple Interest Principal"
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
              <span className="tabular-nums text-[#7C3AED]">{ratePct}%</span>
            </div>
            <input
              type="number"
              min={0}
              max={50}
              step={0.1}
              aria-label="Simple Interest Rate"
              value={ratePct}
              onChange={(e) => setRatePct(Math.max(0, Math.min(50, Number(e.target.value) || 0)))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={1}
              max={25}
              step={0.25}
              value={Math.min(25, ratePct)}
              onChange={(e) => setRatePct(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Time Period</span>
              <input
                type="number"
                min={1}
                max={600}
                step={1}
                aria-label="Simple Interest Time"
                value={timeValue}
                onChange={(e) => setTimeValue(Math.max(1, Number(e.target.value) || 1))}
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Unit</span>
              <select
                aria-label="Time Unit"
                value={timeUnit}
                onChange={(e) => setTimeUnit(e.target.value as 'years' | 'months')}
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
              >
                <option value="years">Years</option>
                <option value="months">Months</option>
              </select>
            </label>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-4">
              <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Total Amount</p>
              <p data-testid="si-total" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {formatInr(calc.totalAmount)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Simple Interest</p>
              <p data-testid="si-interest" className="mt-1 text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {formatInr(calc.totalInterest)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Monthly Interest</p>
              <p className="mt-1 text-lg font-extrabold text-[#0A1633] tabular-nums">
                {formatInr(calc.interestPerMonth, 2)}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center">
            <p className="text-xs font-bold text-[#0A1633] self-start mb-1">Principal vs Simple Interest Split</p>
            <canvas ref={canvasRef} aria-label="Simple Interest Pie Chart" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Formula &amp; Step-by-Step Breakdown</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          SI = (P × R × T) ÷ 100 • Total Amount = P + SI
        </p>
        <ul className="list-disc pl-5 space-y-1 text-[#0A1633]/80">
          <li>Step 1: Time in years T = {calc.yearsExact.toFixed(4)} years</li>
          <li>Step 2: SI = ({formatInr(principal)} × {ratePct} × {calc.yearsExact.toFixed(4)}) ÷ 100 = <strong>{formatInr(calc.totalInterest, 2)}</strong></li>
          <li>Step 3: Total Amount = {formatInr(principal)} + {formatInr(calc.totalInterest, 2)} = <strong>{formatInr(calc.totalAmount, 2)}</strong></li>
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
          <span>Download CSV</span>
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
