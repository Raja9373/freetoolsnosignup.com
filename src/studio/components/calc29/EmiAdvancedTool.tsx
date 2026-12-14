import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calculator, Check, Copy, Download, FileSpreadsheet, FileText, Image as ImageIcon } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadChartPng,
  downloadCsvFile,
  downloadSummaryPdf,
  drawDonutChart,
  formatCompactINR,
  formatINR,
  formatINRAscii,
} from './calc29Export';

interface AmortizationRow {
  month: number;
  opening: number;
  emi: number;
  principalPaid: number;
  interestPaid: number;
  closing: number;
}

export const EmiAdvancedTool: React.FC = () => {
  const [loanAmount, setLoanAmount] = useState<number>(1000000);
  const [annualRate, setAnnualRate] = useState<number>(8.5);
  const [tenureValue, setTenureValue] = useState<number>(5);
  const [tenureUnit, setTenureUnit] = useState<'years' | 'months'>('years');
  const [showAllMonths, setShowAllMonths] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [pdfBusy, setPdfBusy] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const result = useMemo(() => {
    const P = Math.max(0, Number.isFinite(loanAmount) ? loanAmount : 0);
    const rate = Math.max(0, Number.isFinite(annualRate) ? annualRate : 0);
    const rawTenure = Math.max(1, Math.round(Number.isFinite(tenureValue) ? tenureValue : 1));
    const n = tenureUnit === 'years' ? Math.min(600, rawTenure * 12) : Math.min(600, rawTenure);
    const r = rate / 12 / 100;

    let emi = 0;
    if (P > 0 && n > 0) {
      if (r === 0) {
        emi = P / n;
      } else {
        const factor = Math.pow(1 + r, n);
        emi = (P * r * factor) / (factor - 1);
      }
    }

    const rows: AmortizationRow[] = [];
    let balance = P;
    let totalInterest = 0;
    let totalPayment = 0;

    for (let m = 1; m <= n; m++) {
      const opening = balance;
      const interestPaid = opening * r;
      let principalPaid = emi - interestPaid;
      let paymentThisMonth = emi;

      if (m === n || principalPaid >= opening) {
        principalPaid = opening;
        paymentThisMonth = principalPaid + interestPaid;
      }

      const closing = Math.max(0, opening - principalPaid);
      totalInterest += interestPaid;
      totalPayment += paymentThisMonth;

      rows.push({
        month: m,
        opening,
        emi: paymentThisMonth,
        principalPaid,
        interestPaid,
        closing,
      });
      balance = closing;
    }

    return {
      principal: P,
      rate,
      months: n,
      emi,
      totalInterest,
      totalPayment,
      rows,
    };
  }, [loanAmount, annualRate, tenureValue, tenureUnit]);

  useEffect(() => {
    setCopied(false);
    drawDonutChart(
      canvasRef.current,
      [
        { label: 'Principal', value: result.principal, color: '#0A1633' },
        { label: 'Total Interest', value: result.totalInterest, color: '#16A34A' },
      ],
      'Total Payment',
      formatCompactINR(result.totalPayment),
    );
  }, [result]);

  const displayedRows = useMemo(() => {
    if (showAllMonths || result.rows.length <= 24) {
      return result.rows.map((row) => ({ type: 'row' as const, row }));
    }
    return [
      ...result.rows.slice(0, 12).map((row) => ({ type: 'row' as const, row })),
      { type: 'gap' as const, skipped: result.rows.length - 24 },
      ...result.rows.slice(-12).map((row) => ({ type: 'row' as const, row })),
    ];
  }, [result.rows, showAllMonths]);

  const handleCopy = async () => {
    const lines = [
      'EMI Advanced Calculator Report',
      `Loan Amount: ${formatINR(result.principal)}`,
      `Interest Rate: ${result.rate}% p.a.`,
      `Tenure: ${result.months} months`,
      `Monthly EMI: ${formatINR(Math.round(result.emi))}`,
      `Total Interest: ${formatINR(Math.round(result.totalInterest))}`,
      `Total Payment: ${formatINR(Math.round(result.totalPayment))}`,
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Month', 'Opening Balance', 'EMI', 'Principal Paid', 'Interest Paid', 'Closing Balance'],
      ...result.rows.map((r) => [
        r.month,
        Math.round(r.opening),
        Math.round(r.emi),
        Math.round(r.principalPaid),
        Math.round(r.interestPaid),
        Math.round(r.closing),
      ]),
    ];
    downloadCsvFile('emi-amortization-schedule.csv', rows);
  };

  const handleDownloadPdf = async () => {
    setPdfBusy(true);
    try {
      const lines: string[] = [
        `Loan Amount: ${formatINRAscii(result.principal)}`,
        `Interest Rate: ${result.rate}% p.a. | Tenure: ${result.months} months`,
        `Monthly EMI: ${formatINRAscii(Math.round(result.emi))}`,
        `Total Interest: ${formatINRAscii(Math.round(result.totalInterest))}`,
        `Total Payment: ${formatINRAscii(Math.round(result.totalPayment))}`,
        '',
        '=== Month-wise Amortization Schedule ===',
        'Month | Opening | EMI | Principal | Interest | Closing',
        ...result.rows.map(
          (r) =>
            `${String(r.month).padStart(3, ' ')} | ${formatINRAscii(Math.round(r.opening))} | ${formatINRAscii(Math.round(r.emi))} | ${formatINRAscii(Math.round(r.principalPaid))} | ${formatINRAscii(Math.round(r.interestPaid))} | ${formatINRAscii(Math.round(r.closing))}`,
        ),
      ];
      await downloadSummaryPdf(
        'emi-advanced-report.pdf',
        'EMI Advanced Calculator & Amortization Schedule',
        lines,
      );
    } finally {
      setPdfBusy(false);
    }
  };

  const handleUnitToggle = (unit: 'years' | 'months') => {
    if (unit === tenureUnit) return;
    if (unit === 'months') {
      setTenureValue(Math.max(1, Math.round(tenureValue * 12)));
    } else {
      setTenureValue(Math.max(1, Math.round(tenureValue / 12)));
    }
    setTenureUnit(unit);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Advanced EMI Calculator</h2>
              <p className="text-xs text-slate-500">Formula: P × r × (1+r)^n / ((1+r)^n - 1)</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Summary'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#E5C158]" />
              Download CSV
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={pdfBusy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#15803D] disabled:opacity-60"
            >
              <FileText className="h-4 w-4" />
              {pdfBusy ? 'Building PDF...' : 'Download PDF'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="emi-loan" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Loan Amount (₹)
            </label>
            <input
              id="emi-loan"
              type="number"
              min={1000}
              step={10000}
              value={loanAmount}
              onChange={(e) => setLoanAmount(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="emi-rate" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Annual Interest Rate (%)
            </label>
            <input
              id="emi-rate"
              type="number"
              min={0}
              max={50}
              step={0.1}
              value={annualRate}
              onChange={(e) => setAnnualRate(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="emi-tenure" className="text-xs font-semibold text-slate-700">
                Tenure ({tenureUnit === 'years' ? 'Years' : 'Months'})
              </label>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => handleUnitToggle('years')}
                  className={`rounded-md px-2 py-0.5 font-semibold ${
                    tenureUnit === 'years' ? 'bg-[#0A1633] text-white' : 'text-slate-600'
                  }`}
                >
                  Years
                </button>
                <button
                  type="button"
                  onClick={() => handleUnitToggle('months')}
                  className={`rounded-md px-2 py-0.5 font-semibold ${
                    tenureUnit === 'months' ? 'bg-[#0A1633] text-white' : 'text-slate-600'
                  }`}
                >
                  Months
                </button>
              </div>
            </div>
            <input
              id="emi-tenure"
              type="number"
              min={1}
              max={tenureUnit === 'years' ? 50 : 600}
              step={1}
              value={tenureValue}
              onChange={(e) => setTenureValue(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#0A1633]/15 bg-[#0A1633] p-4 text-white">
            <p className="text-xs font-medium text-slate-300">Monthly EMI</p>
            <p data-testid="emi-monthly" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {formatINR(Math.round(result.emi))}
            </p>
            <p className="mt-1 text-xs text-slate-300">{result.months} monthly installments</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs font-medium text-slate-600">Total Interest</p>
            <p data-testid="emi-interest" className="mt-1 text-2xl font-extrabold text-[#16A34A]">
              {formatINR(Math.round(result.totalInterest))}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {result.totalPayment > 0
                ? `${((result.totalInterest / result.totalPayment) * 100).toFixed(1)}% of total outflow`
                : '0%'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs font-medium text-slate-600">Total Payment (P + I)</p>
            <p data-testid="emi-total" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {formatINR(Math.round(result.totalPayment))}
            </p>
            <p className="mt-1 text-xs text-slate-500">Principal: {formatINR(result.principal)}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0A1633]">Principal vs Interest Breakdown</h3>
          <button
            type="button"
            onClick={() => downloadChartPng(canvasRef.current, 'emi-pie-chart.png')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Save Chart PNG
          </button>
        </div>
        <canvas
          ref={canvasRef}
          className="mx-auto w-full max-w-xl rounded-xl border border-slate-100"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#0A1633]">
              Month-wise Amortization Schedule ({result.rows.length} months)
            </h3>
            <p className="text-xs text-slate-500">
              Showing {showAllMonths || result.rows.length <= 24 ? 'all months' : 'first 12 and last 12 months'} — full schedule included in CSV & PDF export.
            </p>
          </div>
          {result.rows.length > 24 && (
            <button
              type="button"
              onClick={() => setShowAllMonths((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              <Download className="h-3.5 w-3.5" />
              {showAllMonths ? 'Show First 12 + Last 12' : `Show All ${result.rows.length} Months`}
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2.5 font-semibold">Month</th>
                <th className="px-3 py-2.5 font-semibold">Opening Balance</th>
                <th className="px-3 py-2.5 font-semibold">EMI</th>
                <th className="px-3 py-2.5 font-semibold">Principal</th>
                <th className="px-3 py-2.5 font-semibold">Interest</th>
                <th className="px-3 py-2.5 font-semibold">Closing Balance</th>
              </tr>
            </thead>
            <tbody>
              {displayedRows.map((item, idx) =>
                item.type === 'gap' ? (
                  <tr key={`gap-${idx}`} className="border-b border-slate-100 bg-[#FAF8F3]">
                    <td colSpan={6} className="px-3 py-2.5 text-center font-semibold text-slate-500">
                      ... {item.skipped} intermediate months hidden (download CSV or expand to view all) ...
                    </td>
                  </tr>
                ) : (
                  <tr key={item.row.month} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2 font-semibold text-[#0A1633]">{item.row.month}</td>
                    <td className="px-3 py-2 text-slate-700">{formatINR(Math.round(item.row.opening))}</td>
                    <td className="px-3 py-2 font-semibold text-[#0A1633]">{formatINR(Math.round(item.row.emi))}</td>
                    <td className="px-3 py-2 text-slate-700">{formatINR(Math.round(item.row.principalPaid))}</td>
                    <td className="px-3 py-2 text-[#16A34A]">{formatINR(Math.round(item.row.interestPaid))}</td>
                    <td className="px-3 py-2 font-medium text-slate-800">{formatINR(Math.round(item.row.closing))}</td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
