import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, Home, Image as ImageIcon } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadChartPng,
  downloadCsvFile,
  drawMultiLineChart,
  formatINR,
} from './calc29Export';

interface PrepayRow {
  month: number;
  opening: number;
  emi: number;
  prepayment: number;
  principalPaid: number;
  interestPaid: number;
  closing: number;
}

export const HomeLoanPrepaymentTool: React.FC = () => {
  const [loanAmount, setLoanAmount] = useState<number>(5000000);
  const [annualRate, setAnnualRate] = useState<number>(8.5);
  const [tenureYears, setTenureYears] = useState<number>(20);
  const [monthlyPrepayment, setMonthlyPrepayment] = useState<number>(10000);
  const [showAllRows, setShowAllRows] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const result = useMemo(() => {
    const P = Math.max(0, Number.isFinite(loanAmount) ? loanAmount : 0);
    const rate = Math.max(0, Number.isFinite(annualRate) ? annualRate : 0);
    const years = Math.min(40, Math.max(1, Math.round(Number.isFinite(tenureYears) ? tenureYears : 1)));
    const extra = Math.max(0, Number.isFinite(monthlyPrepayment) ? monthlyPrepayment : 0);
    const origMonths = years * 12;
    const r = rate / 12 / 100;

    let emi = 0;
    if (P > 0 && origMonths > 0) {
      if (r === 0) {
        emi = P / origMonths;
      } else {
        const f = Math.pow(1 + r, origMonths);
        emi = (P * r * f) / (f - 1);
      }
    }

    // Original balance curve (yearly snapshots + total interest)
    let origBal = P;
    let origTotalInterest = 0;
    const origYearlyBal: number[] = [P];
    for (let m = 1; m <= origMonths; m++) {
      const interest = origBal * r;
      const principal = Math.min(origBal, Math.max(0, emi - interest));
      origTotalInterest += interest;
      origBal = Math.max(0, origBal - principal);
      if (m % 12 === 0) origYearlyBal.push(origBal);
    }

    // Prepayment simulation
    let bal = P;
    let newTotalInterest = 0;
    const rows: PrepayRow[] = [];
    const prepayYearlyBalMap = new Map<number, number>();
    prepayYearlyBalMap.set(0, P);

    for (let m = 1; m <= origMonths && bal > 0.01; m++) {
      const opening = bal;
      const interestPaid = opening * r;
      let regularPrincipal = Math.max(0, emi - interestPaid);
      let appliedEmi = emi;
      let appliedExtra = extra;

      if (regularPrincipal >= opening) {
        regularPrincipal = opening;
        appliedEmi = regularPrincipal + interestPaid;
        appliedExtra = 0;
      } else if (regularPrincipal + appliedExtra >= opening) {
        appliedExtra = opening - regularPrincipal;
      }

      const principalPaid = regularPrincipal + appliedExtra;
      const closing = Math.max(0, opening - principalPaid);
      newTotalInterest += interestPaid;

      rows.push({
        month: m,
        opening,
        emi: appliedEmi,
        prepayment: appliedExtra,
        principalPaid,
        interestPaid,
        closing,
      });

      bal = closing;
      if (m % 12 === 0) {
        prepayYearlyBalMap.set(m / 12, bal);
      }
    }

    const newMonths = rows.length;
    const monthsSaved = Math.max(0, origMonths - newMonths);
    const interestSaved = Math.max(0, origTotalInterest - newTotalInterest);

    const chartLabels: string[] = [];
    const prepayYearlyBal: number[] = [];
    for (let y = 0; y <= years; y++) {
      chartLabels.push(`Y${y}`);
      if (y === 0) {
        prepayYearlyBal.push(P);
      } else if (prepayYearlyBalMap.has(y)) {
        prepayYearlyBal.push(prepayYearlyBalMap.get(y) ?? 0);
      } else {
        prepayYearlyBal.push(0);
      }
    }

    return {
      P,
      rate,
      years,
      extra,
      emi,
      origMonths,
      newMonths,
      monthsSaved,
      origTotalInterest,
      newTotalInterest,
      interestSaved,
      rows,
      chartLabels,
      origYearlyBal,
      prepayYearlyBal,
    };
  }, [loanAmount, annualRate, tenureYears, monthlyPrepayment]);

  useEffect(() => {
    setCopied(false);
    drawMultiLineChart(canvasRef.current, result.chartLabels, [
      {
        label: 'Original Balance',
        values: result.origYearlyBal,
        color: '#94A3B8',
        fill: 'rgba(148, 163, 184, 0.1)',
      },
      {
        label: 'With Monthly Prepayment',
        values: result.prepayYearlyBal,
        color: '#16A34A',
        fill: 'rgba(22, 163, 74, 0.14)',
      },
    ]);
  }, [result]);

  const displayedRows = useMemo(() => {
    if (showAllRows || result.rows.length <= 24) {
      return result.rows.map((row) => ({ type: 'row' as const, row }));
    }
    return [
      ...result.rows.slice(0, 12).map((row) => ({ type: 'row' as const, row })),
      { type: 'gap' as const, skipped: result.rows.length - 24 },
      ...result.rows.slice(-12).map((row) => ({ type: 'row' as const, row })),
    ];
  }, [result.rows, showAllRows]);

  const handleCopy = async () => {
    const summary = [
      'Home Loan Prepayment Savings Report',
      `Loan Amount: ${formatINR(result.P)} @ ${result.rate}% p.a.`,
      `Regular Monthly EMI: ${formatINR(Math.round(result.emi))} | Monthly Prepayment: ${formatINR(result.extra)}`,
      `Original Tenure: ${result.origMonths} months -> New Tenure: ${result.newMonths} months`,
      `Tenure Reduced: ${result.monthsSaved} months (${(result.monthsSaved / 12).toFixed(1)} years)`,
      `Original Interest: ${formatINR(Math.round(result.origTotalInterest))}`,
      `New Interest: ${formatINR(Math.round(result.newTotalInterest))}`,
      `Total Interest Saved: ${formatINR(Math.round(result.interestSaved))}`,
    ].join('\n');
    const ok = await copyTextToClipboard(summary);
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Month', 'Opening Balance', 'EMI', 'Monthly Prepayment', 'Total Principal Paid', 'Interest Paid', 'Closing Balance'],
      ...result.rows.map((r) => [
        r.month,
        Math.round(r.opening),
        Math.round(r.emi),
        Math.round(r.prepayment),
        Math.round(r.principalPaid),
        Math.round(r.interestPaid),
        Math.round(r.closing),
      ]),
    ];
    downloadCsvFile('home-loan-prepayment-schedule.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Home className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Home Loan EMI + Monthly Prepayment Calculator</h2>
              <p className="text-xs text-slate-500">See how extra monthly principal prepayments slash interest and tenure</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Result'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#E5C158]" />
              Download CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="hl-loan" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Home Loan Amount (₹)
            </label>
            <input
              id="hl-loan"
              type="number"
              min={100000}
              step={100000}
              value={loanAmount}
              onChange={(e) => setLoanAmount(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="hl-rate" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Interest Rate (% p.a.)
            </label>
            <input
              id="hl-rate"
              type="number"
              min={0}
              max={25}
              step={0.1}
              value={annualRate}
              onChange={(e) => setAnnualRate(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="hl-years" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Original Tenure (Years)
            </label>
            <input
              id="hl-years"
              type="number"
              min={1}
              max={40}
              step={1}
              value={tenureYears}
              onChange={(e) => setTenureYears(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="hl-prepay" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Monthly Prepayment (₹)
            </label>
            <input
              id="hl-prepay"
              type="number"
              min={0}
              step={2500}
              value={monthlyPrepayment}
              onChange={(e) => setMonthlyPrepayment(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#0A1633]/15 bg-[#0A1633] p-4 text-white">
            <p className="text-xs font-medium text-slate-300">Monthly EMI</p>
            <p data-testid="hl-emi" className="mt-1 text-xl font-extrabold text-[#E5C158]">
              {formatINR(Math.round(result.emi))}
            </p>
            <p className="mt-1 text-xs text-slate-300">+ {formatINR(result.extra)} extra/mo</p>
          </div>
          <div className="rounded-xl border border-[#16A34A]/25 bg-[#16A34A]/10 p-4">
            <p className="text-xs font-medium text-slate-700">Total Interest Saved</p>
            <p data-testid="hl-saved-interest" className="mt-1 text-xl font-extrabold text-[#16A34A]">
              {formatINR(Math.round(result.interestSaved))}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              New interest: {formatINR(Math.round(result.newTotalInterest))}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs font-medium text-slate-600">Tenure Saved</p>
            <p data-testid="hl-saved-months" className="mt-1 text-xl font-extrabold text-[#0A1633]">
              {result.monthsSaved} months
            </p>
            <p className="mt-1 text-xs text-slate-500">
              ({Math.floor(result.monthsSaved / 12)} yrs {result.monthsSaved % 12} mos shorter)
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs font-medium text-slate-600">Original vs New Tenure</p>
            <p className="mt-1 text-xl font-extrabold text-[#0A1633]">
              {result.origMonths}m → {result.newMonths}m
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Loan closes in {(result.newMonths / 12).toFixed(1)} years
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0A1633]">Outstanding Balance: Original vs Prepayment</h3>
          <button
            type="button"
            onClick={() => downloadChartPng(canvasRef.current, 'home-loan-prepayment-chart.png')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Save Chart PNG
          </button>
        </div>
        <canvas ref={canvasRef} className="w-full rounded-xl border border-slate-100" />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#0A1633]">
              Amortization Schedule with Prepayment ({result.rows.length} months)
            </h3>
            <p className="text-xs text-slate-500">Download CSV for the complete month-by-month repayment table.</p>
          </div>
          {result.rows.length > 24 && (
            <button
              type="button"
              onClick={() => setShowAllRows((v) => !v)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {showAllRows ? 'Show First 12 + Last 12' : `Show All ${result.rows.length} Months`}
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2.5 font-semibold">Month</th>
                <th className="px-3 py-2.5 font-semibold">Opening</th>
                <th className="px-3 py-2.5 font-semibold">EMI</th>
                <th className="px-3 py-2.5 font-semibold">Prepayment</th>
                <th className="px-3 py-2.5 font-semibold">Interest</th>
                <th className="px-3 py-2.5 font-semibold">Closing</th>
              </tr>
            </thead>
            <tbody>
              {displayedRows.map((item, idx) =>
                item.type === 'gap' ? (
                  <tr key={`gap-${idx}`} className="border-b border-slate-100 bg-[#FAF8F3]">
                    <td colSpan={6} className="px-3 py-2.5 text-center font-semibold text-slate-500">
                      ... {item.skipped} intermediate months hidden ...
                    </td>
                  </tr>
                ) : (
                  <tr key={item.row.month} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2 font-semibold text-[#0A1633]">{item.row.month}</td>
                    <td className="px-3 py-2 text-slate-700">{formatINR(Math.round(item.row.opening))}</td>
                    <td className="px-3 py-2 font-semibold text-[#0A1633]">{formatINR(Math.round(item.row.emi))}</td>
                    <td className="px-3 py-2 font-semibold text-[#16A34A]">{formatINR(Math.round(item.row.prepayment))}</td>
                    <td className="px-3 py-2 text-slate-700">{formatINR(Math.round(item.row.interestPaid))}</td>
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
