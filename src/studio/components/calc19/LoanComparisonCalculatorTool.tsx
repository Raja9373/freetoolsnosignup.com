import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  calculateEmiDetail,
  downloadCsvReport,
  downloadPdfCalcReport,
  drawBarComparisonCanvas,
  formatInr,
} from '../../engines/calcBatch19Engine';

export const LoanComparisonCalculatorTool: React.FC = () => {
  const [principalA, setPrincipalA] = useState(1500000);
  const [rateA, setRateA] = useState(8.5);
  const [yearsA, setYearsA] = useState(15);

  const [principalB, setPrincipalB] = useState(1500000);
  const [rateB, setRateB] = useState(9.25);
  const [yearsB, setYearsB] = useState(15);

  const [copied, setCopied] = useState(false);
  const barCanvasRef = useRef<HTMLCanvasElement>(null);

  const loanA = useMemo(
    () => calculateEmiDetail(principalA, rateA, yearsA),
    [principalA, rateA, yearsA],
  );
  const loanB = useMemo(
    () => calculateEmiDetail(principalB, rateB, yearsB),
    [principalB, rateB, yearsB],
  );

  const totalDiff = Math.abs(loanA.totalPayment - loanB.totalPayment);
  const interestDiff = Math.abs(loanA.totalInterest - loanB.totalInterest);
  const emiDiff = Math.abs(loanA.monthlyEmi - loanB.monthlyEmi);
  const winner =
    totalDiff < 1
      ? 'Equal Cost'
      : loanA.totalPayment < loanB.totalPayment
        ? 'Loan A is Cheaper'
        : 'Loan B is Cheaper';

  useEffect(() => {
    setCopied(false);
    if (!barCanvasRef.current) return;
    drawBarComparisonCanvas(
      barCanvasRef.current,
      [
        { label: 'Loan A Total', value: loanA.totalPayment, valueLabel: formatInr(loanA.totalPayment), color: '#0A1633' },
        { label: 'Loan B Total', value: loanB.totalPayment, valueLabel: formatInr(loanB.totalPayment), color: '#7C3AED' },
        { label: 'Loan A Int.', value: loanA.totalInterest, valueLabel: formatInr(loanA.totalInterest), color: '#1E3A8A' },
        { label: 'Loan B Int.', value: loanB.totalInterest, valueLabel: formatInr(loanB.totalInterest), color: '#C9A227' },
      ],
      'Loan A vs Loan B: Total Payment & Interest Comparison',
    );
  }, [loanA.totalPayment, loanB.totalPayment, loanA.totalInterest, loanB.totalInterest]);

  const handleCopy = async () => {
    const text = [
      `Loan A: ${formatInr(principalA)} @ ${rateA}% for ${yearsA} yrs -> EMI ${formatInr(loanA.monthlyEmi, 2)}, Interest ${formatInr(loanA.totalInterest)}, Total ${formatInr(loanA.totalPayment)}`,
      `Loan B: ${formatInr(principalB)} @ ${rateB}% for ${yearsB} yrs -> EMI ${formatInr(loanB.monthlyEmi, 2)}, Interest ${formatInr(loanB.totalInterest)}, Total ${formatInr(loanB.totalPayment)}`,
      `Result: ${winner} (Saves ${formatInr(totalDiff)} total | EMI diff ${formatInr(emiDiff, 2)}/mo)`,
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
      'loan-comparison-report.csv',
      ['Metric', 'Loan A', 'Loan B', 'Difference (|A - B|)'],
      [
        ['Principal (INR)', principalA.toFixed(2), principalB.toFixed(2), Math.abs(principalA - principalB).toFixed(2)],
        ['Annual Interest Rate (%)', rateA.toFixed(2), rateB.toFixed(2), Math.abs(rateA - rateB).toFixed(2)],
        ['Tenure (Years)', yearsA, yearsB, Math.abs(yearsA - yearsB)],
        ['Tenure (Months)', loanA.months, loanB.months, Math.abs(loanA.months - loanB.months)],
        ['Monthly EMI (INR)', loanA.monthlyEmi.toFixed(2), loanB.monthlyEmi.toFixed(2), emiDiff.toFixed(2)],
        ['Total Interest (INR)', loanA.totalInterest.toFixed(2), loanB.totalInterest.toFixed(2), interestDiff.toFixed(2)],
        ['Total Payment (INR)', loanA.totalPayment.toFixed(2), loanB.totalPayment.toFixed(2), totalDiff.toFixed(2)],
        ['Recommended Option', winner, '', `Saves ${formatInr(totalDiff)}`],
      ],
    );
  };

  const handleDownloadPdf = async () => {
    await downloadPdfCalcReport({
      filename: 'loan-comparison-report.pdf',
      title: 'Side-by-Side Loan Comparison Report',
      subtitle: `${winner} — Total Savings ${formatInr(totalDiff)}`,
      summaryRows: [
        ['Loan A Terms', `${formatInr(principalA)} @ ${rateA}% for ${yearsA} yrs`],
        ['Loan A EMI / Total', `${formatInr(loanA.monthlyEmi, 2)} / ${formatInr(loanA.totalPayment)}`],
        ['Loan B Terms', `${formatInr(principalB)} @ ${rateB}% for ${yearsB} yrs`],
        ['Loan B EMI / Total', `${formatInr(loanB.monthlyEmi, 2)} / ${formatInr(loanB.totalPayment)}`],
        ['Recommendation', winner],
        ['Total Cost Difference', `${formatInr(totalDiff)} (Interest diff: ${formatInr(interestDiff)})`],
      ],
      formulaLines: [
        'Formula: EMI = [P x r x (1 + r)^n] / [(1 + r)^n - 1], where r = annualRate / 1200, n = years x 12',
        `Loan A: r = ${loanA.monthlyRate.toFixed(6)}, n = ${loanA.months}, EMI = ${formatInr(loanA.monthlyEmi, 2)}`,
        `Loan B: r = ${loanB.monthlyRate.toFixed(6)}, n = ${loanB.months}, EMI = ${formatInr(loanB.monthlyEmi, 2)}`,
        `Savings: |${formatInr(loanA.totalPayment)} - ${formatInr(loanB.totalPayment)}| = ${formatInr(totalDiff)}`,
      ],
      tableHeaders: ['Metric', 'Loan A', 'Loan B', 'Difference'],
      tableRows: [
        ['Principal', formatInr(principalA), formatInr(principalB), formatInr(Math.abs(principalA - principalB))],
        ['Rate p.a.', `${rateA}%`, `${rateB}%`, `${Math.abs(rateA - rateB).toFixed(2)}%`],
        ['Tenure', `${yearsA} yrs`, `${yearsB} yrs`, `${Math.abs(yearsA - yearsB)} yrs`],
        ['Monthly EMI', formatInr(loanA.monthlyEmi, 2), formatInr(loanB.monthlyEmi, 2), formatInr(emiDiff, 2)],
        ['Total Interest', formatInr(loanA.totalInterest), formatInr(loanB.totalInterest), formatInr(interestDiff)],
        ['Total Payment', formatInr(loanA.totalPayment), formatInr(loanB.totalPayment), formatInr(totalDiff)],
      ],
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Dual Loan Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Loan A */}
        <div className="rounded-xl border-2 border-[#0A1633]/20 bg-[#FAF8F3] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#0A1633] uppercase tracking-wider">Loan Offer A</h3>
            <span className="text-xs font-bold text-[#0A1633] bg-[#E5C158]/40 px-2.5 py-0.5 rounded-md">
              Option A
            </span>
          </div>
          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Loan A Principal (₹)</span>
              <span className="tabular-nums text-[#7C3AED]">{formatInr(principalA)}</span>
            </div>
            <input
              type="number"
              min={10000}
              max={100000000}
              step={10000}
              aria-label="Loan A Principal"
              value={principalA}
              onChange={(e) => setPrincipalA(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={50000}
              max={10000000}
              step={50000}
              value={Math.min(10000000, principalA)}
              onChange={(e) => setPrincipalA(Number(e.target.value))}
              className="mt-2 w-full accent-[#0A1633]"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Rate A (% p.a.)</span>
              <input
                type="number"
                min={0}
                max={40}
                step={0.05}
                aria-label="Loan A Interest Rate"
                value={rateA}
                onChange={(e) => setRateA(Math.max(0, Math.min(40, Number(e.target.value) || 0)))}
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Tenure A (Years)</span>
              <input
                type="number"
                min={1}
                max={40}
                step={1}
                aria-label="Loan A Tenure Years"
                value={yearsA}
                onChange={(e) => setYearsA(Math.max(1, Math.min(40, Number(e.target.value) || 1)))}
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
          </div>
        </div>

        {/* Loan B */}
        <div className="rounded-xl border-2 border-[#7C3AED]/30 bg-[#FAF8F3] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#7C3AED] uppercase tracking-wider">Loan Offer B</h3>
            <span className="text-xs font-bold text-white bg-[#7C3AED] px-2.5 py-0.5 rounded-md">
              Option B
            </span>
          </div>
          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Loan B Principal (₹)</span>
              <span className="tabular-nums text-[#7C3AED]">{formatInr(principalB)}</span>
            </div>
            <input
              type="number"
              min={10000}
              max={100000000}
              step={10000}
              aria-label="Loan B Principal"
              value={principalB}
              onChange={(e) => setPrincipalB(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={50000}
              max={10000000}
              step={50000}
              value={Math.min(10000000, principalB)}
              onChange={(e) => setPrincipalB(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Rate B (% p.a.)</span>
              <input
                type="number"
                min={0}
                max={40}
                step={0.05}
                aria-label="Loan B Interest Rate"
                value={rateB}
                onChange={(e) => setRateB(Math.max(0, Math.min(40, Number(e.target.value) || 0)))}
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Tenure B (Years)</span>
              <input
                type="number"
                min={1}
                max={40}
                step={1}
                aria-label="Loan B Tenure Years"
                value={yearsB}
                onChange={(e) => setYearsB(Math.max(1, Math.min(40, Number(e.target.value) || 1)))}
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Winner Banner */}
      <div className="rounded-xl bg-[#0A1633] text-white p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Side-by-Side Recommendation</p>
          <p data-testid="loan-winner" className="text-xl font-extrabold text-[#E5C158] mt-0.5">
            {winner}
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Total Savings</p>
          <p data-testid="loan-savings" className="text-xl font-extrabold text-white tabular-nums">
            {formatInr(totalDiff)}
          </p>
          <p className="text-xs text-white/75 tabular-nums">
            EMI difference: {formatInr(emiDiff, 2)}/month
          </p>
        </div>
      </div>

      {/* Comparison Cards + Canvas Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
          <table className="w-full text-xs border-collapse">
            <thead className="bg-[#0A1633] text-[#E5C158]">
              <tr>
                <th className="px-3 py-2.5 text-left">Metric</th>
                <th className="px-3 py-2.5 text-right">Loan A</th>
                <th className="px-3 py-2.5 text-right">Loan B</th>
                <th className="px-3 py-2.5 text-right">Diff</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              <tr className="bg-white border-t border-[#0A1633]/10">
                <td className="px-3 py-2 font-semibold text-[#0A1633]">Monthly EMI</td>
                <td data-testid="loan-a-emi" className="px-3 py-2 text-right font-bold text-[#0A1633]">
                  {formatInr(loanA.monthlyEmi, 2)}
                </td>
                <td data-testid="loan-b-emi" className="px-3 py-2 text-right font-bold text-[#7C3AED]">
                  {formatInr(loanB.monthlyEmi, 2)}
                </td>
                <td className="px-3 py-2 text-right font-semibold">{formatInr(emiDiff, 2)}</td>
              </tr>
              <tr className="bg-[#FAF8F3] border-t border-[#0A1633]/10">
                <td className="px-3 py-2 font-semibold text-[#0A1633]">Total Interest</td>
                <td className="px-3 py-2 text-right">{formatInr(loanA.totalInterest)}</td>
                <td className="px-3 py-2 text-right">{formatInr(loanB.totalInterest)}</td>
                <td className="px-3 py-2 text-right font-semibold text-[#16A34A]">{formatInr(interestDiff)}</td>
              </tr>
              <tr className="bg-white border-t border-[#0A1633]/10">
                <td className="px-3 py-2 font-semibold text-[#0A1633]">Total Payment</td>
                <td className="px-3 py-2 text-right font-bold">{formatInr(loanA.totalPayment)}</td>
                <td className="px-3 py-2 text-right font-bold">{formatInr(loanB.totalPayment)}</td>
                <td className="px-3 py-2 text-right font-extrabold text-[#7C3AED]">{formatInr(totalDiff)}</td>
              </tr>
              <tr className="bg-[#FAF8F3] border-t border-[#0A1633]/10">
                <td className="px-3 py-2 font-semibold text-[#0A1633]">Interest / Principal</td>
                <td className="px-3 py-2 text-right">
                  {principalA > 0 ? `${((loanA.totalInterest / principalA) * 100).toFixed(1)}%` : '0%'}
                </td>
                <td className="px-3 py-2 text-right">
                  {principalB > 0 ? `${((loanB.totalInterest / principalB) * 100).toFixed(1)}%` : '0%'}
                </td>
                <td className="px-3 py-2 text-right">—</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center">
          <canvas ref={barCanvasRef} aria-label="Loan Comparison Bar Chart" />
        </div>
      </div>

      {/* Formula & Breakdown */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Formula &amp; Side-by-Side Breakdown</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          EMI = [P × r × (1 + r)^n] / [(1 + r)^n − 1] • Total Savings = |Total_A − Total_B|
        </p>
        <ul className="list-disc pl-5 space-y-1 text-[#0A1633]/80">
          <li>Loan A: r = {loanA.monthlyRate.toFixed(6)}, n = {loanA.months} mos → EMI {formatInr(loanA.monthlyEmi, 2)}, Total {formatInr(loanA.totalPayment)}</li>
          <li>Loan B: r = {loanB.monthlyRate.toFixed(6)}, n = {loanB.months} mos → EMI {formatInr(loanB.monthlyEmi, 2)}, Total {formatInr(loanB.totalPayment)}</li>
          <li>Outcome: {winner} — saves {formatInr(totalDiff)} overall ({formatInr(interestDiff)} in interest).</li>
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
          <span>Download CSV</span>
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
