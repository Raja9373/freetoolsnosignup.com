import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  calculateSipDetail,
  downloadCsvReport,
  downloadPdfCalcReport,
  drawStackedGrowthCanvas,
  formatInr,
} from '../../engines/calcBatch19Engine';

export const SipCalculatorProTool: React.FC = () => {
  const [monthlySip, setMonthlySip] = useState(10000);
  const [annualReturn, setAnnualReturn] = useState(12);
  const [years, setYears] = useState(10);
  const [copied, setCopied] = useState(false);
  const chartCanvasRef = useRef<HTMLCanvasElement>(null);

  const calc = useMemo(
    () => calculateSipDetail(monthlySip, annualReturn, years),
    [monthlySip, annualReturn, years],
  );

  const monthlyRate = annualReturn / 12 / 100;
  const totalMonths = Math.max(1, Math.round(years)) * 12;
  const wealthMultiple = calc.invested > 0 ? calc.maturityValue / calc.invested : 1;

  useEffect(() => {
    setCopied(false);
    if (!chartCanvasRef.current) return;
    drawStackedGrowthCanvas(
      chartCanvasRef.current,
      calc.yearlyRows.map((r) => ({
        label: `Y${r.year}`,
        base: r.invested,
        gain: r.estReturns,
      })),
      'Invested Amount',
      'Estimated Returns',
    );
  }, [calc.yearlyRows]);

  const handleCopy = async () => {
    const text = [
      `Monthly SIP: ${formatInr(monthlySip)}`,
      `Expected Return: ${annualReturn}% p.a.`,
      `Investment Period: ${years} years (${totalMonths} months)`,
      `Total Invested: ${formatInr(calc.invested)}`,
      `Estimated Returns: ${formatInr(calc.estReturns)}`,
      `Maturity Value: ${formatInr(calc.maturityValue)} (${wealthMultiple.toFixed(2)}x)`,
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
      `sip-projection-${monthlySip}-${annualReturn}pct-${years}yr.csv`,
      ['Year', 'Total Invested (INR)', 'Estimated Returns (INR)', 'Maturity Value (INR)'],
      calc.yearlyRows.map((row) => [
        row.year,
        row.invested.toFixed(2),
        row.estReturns.toFixed(2),
        row.maturityValue.toFixed(2),
      ]),
    );
  };

  const handleDownloadPdf = async () => {
    await downloadPdfCalcReport({
      filename: `sip-wealth-report-${years}yr.pdf`,
      title: 'SIP Mutual Fund Investment Report',
      subtitle: `${formatInr(monthlySip)}/month @ ${annualReturn}% p.a. for ${years} years`,
      summaryRows: [
        ['Monthly SIP (P)', formatInr(monthlySip)],
        ['Expected Annual Return', `${annualReturn}% (Monthly i = ${(monthlyRate * 100).toFixed(4)}%)`],
        ['Investment Tenure', `${years} years (${totalMonths} installments)`],
        ['Total Amount Invested', formatInr(calc.invested)],
        ['Estimated Wealth Gain', formatInr(calc.estReturns)],
        ['Maturity Value (FV)', `${formatInr(calc.maturityValue)} (${wealthMultiple.toFixed(2)}x invested)`],
      ],
      formulaLines: [
        'Formula: FV = P x [((1 + i)^n - 1) / i] x (1 + i)',
        `Step 1: Monthly rate i = ${annualReturn} / (12 x 100) = ${monthlyRate.toFixed(6)}`,
        `Step 2: Installments n = ${years} x 12 = ${totalMonths}`,
        `Step 3: Maturity FV = ${formatInr(calc.maturityValue)} | Gain = ${formatInr(calc.estReturns)}`,
      ],
      tableHeaders: ['Year', 'Invested', 'Est. Returns', 'Maturity Value'],
      tableRows: calc.yearlyRows.map((r) => [
        `Year ${r.year}`,
        formatInr(r.invested),
        formatInr(r.estReturns),
        formatInr(r.maturityValue),
      ]),
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Inputs */}
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-5">
          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Monthly SIP Investment (₹)</span>
              <span className="tabular-nums text-[#7C3AED]">{formatInr(monthlySip)}</span>
            </div>
            <input
              type="number"
              min={500}
              max={10000000}
              step={500}
              aria-label="Monthly SIP Amount"
              value={monthlySip}
              onChange={(e) => setMonthlySip(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={500}
              max={200000}
              step={500}
              value={Math.min(200000, monthlySip)}
              onChange={(e) => setMonthlySip(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>

          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Expected Annual Return (%)</span>
              <span className="tabular-nums text-[#7C3AED]">{annualReturn}%</span>
            </div>
            <input
              type="number"
              min={0}
              max={35}
              step={0.5}
              aria-label="Expected Return Rate"
              value={annualReturn}
              onChange={(e) => setAnnualReturn(Math.max(0, Math.min(35, Number(e.target.value) || 0)))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={1}
              max={30}
              step={0.5}
              value={Math.min(30, annualReturn)}
              onChange={(e) => setAnnualReturn(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>

          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Investment Period (Years)</span>
              <span className="tabular-nums text-[#7C3AED]">{years} yrs ({totalMonths} SIPs)</span>
            </div>
            <input
              type="number"
              min={1}
              max={40}
              step={1}
              aria-label="Investment Years"
              value={years}
              onChange={(e) => setYears(Math.max(1, Math.min(40, Number(e.target.value) || 1)))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={1}
              max={35}
              step={1}
              value={Math.min(35, years)}
              onChange={(e) => setYears(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>
        </div>

        {/* Summary + Chart */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Invested</p>
              <p data-testid="sip-invested" className="mt-1 text-lg font-extrabold text-[#0A1633] tabular-nums">
                {formatInr(calc.invested)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Est. Returns</p>
              <p data-testid="sip-returns" className="mt-1 text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {formatInr(calc.estReturns)}
              </p>
            </div>
            <div className="rounded-xl bg-[#0A1633] text-white p-4">
              <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Maturity Value</p>
              <p data-testid="sip-maturity" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {formatInr(calc.maturityValue)}
              </p>
              <p className="text-[11px] text-white/75 tabular-nums mt-0.5">{wealthMultiple.toFixed(2)}× growth</p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center overflow-x-auto">
            <p className="text-xs font-bold text-[#0A1633] self-start mb-1">Year-by-Year Wealth Growth</p>
            <canvas ref={chartCanvasRef} aria-label="SIP Growth Stacked Bar Chart" />
          </div>
        </div>
      </div>

      {/* Formula */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Formula &amp; Step-by-Step Breakdown</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          FV = P × [((1 + i)^n − 1) / i] × (1 + i)
        </p>
        <ul className="list-disc pl-5 space-y-1 text-[#0A1633]/80">
          <li>Monthly Rate: i = {annualReturn}% ÷ (12 × 100) = {monthlyRate.toFixed(6)}</li>
          <li>Total Monthly Installments: n = {years} × 12 = {totalMonths} months • Invested = {formatInr(calc.invested)}</li>
          <li>Future Value = {formatInr(calc.maturityValue)} • Wealth Gained = {formatInr(calc.estReturns)}</li>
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
        <p className="text-sm font-bold text-[#0A1633]">Year-by-Year SIP Projection ({calc.yearlyRows.length} Years)</p>
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12 max-h-72 overflow-y-auto">
          <table className="w-full text-xs text-right border-collapse">
            <thead className="sticky top-0 bg-[#0A1633] text-[#E5C158]">
              <tr>
                <th className="px-3 py-2 text-left">Year</th>
                <th className="px-3 py-2">Total Invested</th>
                <th className="px-3 py-2">Est. Returns</th>
                <th className="px-3 py-2">Maturity Value</th>
              </tr>
            </thead>
            <tbody>
              {calc.yearlyRows.map((row) => (
                <tr key={row.year} className="odd:bg-white even:bg-[#FAF8F3] border-t border-[#0A1633]/10 tabular-nums">
                  <td className="px-3 py-1.5 text-left font-semibold text-[#0A1633]">Year {row.year}</td>
                  <td className="px-3 py-1.5">{formatInr(row.invested)}</td>
                  <td className="px-3 py-1.5 text-[#7C3AED] font-medium">{formatInr(row.estReturns)}</td>
                  <td className="px-3 py-1.5 font-bold text-[#0A1633]">{formatInr(row.maturityValue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
