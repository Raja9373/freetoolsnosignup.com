import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, Image as ImageIcon, PiggyBank } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadChartPng,
  downloadCsvFile,
  drawMultiLineChart,
  formatINR,
} from './calc29Export';

interface RdRow {
  month: number;
  deposited: number;
  interest: number;
  balance: number;
}

function calcRdMaturityQuarterly(monthlyDeposit: number, annualRate: number, months: number): number {
  if (monthlyDeposit <= 0 || months <= 0) return 0;
  if (annualRate <= 0) return monthlyDeposit * months;
  const i = annualRate / 400; // quarterly rate
  const q = months / 3; // total quarters
  // Exact standard Indian bank RD quarterly compounding sum:
  // sum_{k=1..n} R * (1 + i)^((n - k + 1) / 3)
  // = R * ((1+i)^q - 1) / (1 - (1+i)^(-1/3))
  const numerator = Math.pow(1 + i, q) - 1;
  const denominator = 1 - Math.pow(1 + i, -1 / 3);
  return monthlyDeposit * (numerator / denominator);
}

export const RdCalculatorTool: React.FC = () => {
  const [monthlyDeposit, setMonthlyDeposit] = useState<number>(5000);
  const [annualRate, setAnnualRate] = useState<number>(7.0);
  const [months, setMonths] = useState<number>(60);
  const [copied, setCopied] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const result = useMemo(() => {
    const R = Math.max(0, Number.isFinite(monthlyDeposit) ? monthlyDeposit : 0);
    const rate = Math.max(0, Number.isFinite(annualRate) ? annualRate : 0);
    const n = Math.min(360, Math.max(1, Math.round(Number.isFinite(months) ? months : 1)));

    const maturity = calcRdMaturityQuarterly(R, rate, n);
    const totalDeposit = R * n;
    const interestEarned = Math.max(0, maturity - totalDeposit);

    const schedule: RdRow[] = [];
    const step = n > 24 ? 3 : 1;
    for (let m = step; m <= n; m += step) {
      const bal = calcRdMaturityQuarterly(R, rate, m);
      const dep = R * m;
      schedule.push({
        month: m,
        deposited: dep,
        interest: Math.max(0, bal - dep),
        balance: bal,
      });
    }
    if (schedule.length === 0 || schedule[schedule.length - 1].month !== n) {
      schedule.push({
        month: n,
        deposited: totalDeposit,
        interest: interestEarned,
        balance: maturity,
      });
    }

    return { R, rate, n, maturity, totalDeposit, interestEarned, schedule };
  }, [monthlyDeposit, annualRate, months]);

  useEffect(() => {
    setCopied(false);
    drawMultiLineChart(
      canvasRef.current,
      result.schedule.map((s) => `M${s.month}`),
      [
        {
          label: 'Maturity Balance',
          values: result.schedule.map((s) => s.balance),
          color: '#16A34A',
          fill: 'rgba(22, 163, 74, 0.12)',
        },
        {
          label: 'Total Deposited',
          values: result.schedule.map((s) => s.deposited),
          color: '#0A1633',
          fill: 'rgba(10, 22, 51, 0.08)',
        },
      ],
    );
  }, [result]);

  const handleCopy = async () => {
    const summary = [
      'Recurring Deposit (RD) Calculator Report (Quarterly Compounding)',
      `Monthly Deposit: ${formatINR(result.R)}`,
      `Interest Rate: ${result.rate}% p.a.`,
      `Tenure: ${result.n} months`,
      `Total Deposited: ${formatINR(Math.round(result.totalDeposit))}`,
      `Interest Earned: ${formatINR(Math.round(result.interestEarned))}`,
      `Maturity Amount: ${formatINR(Math.round(result.maturity))}`,
    ].join('\n');
    const ok = await copyTextToClipboard(summary);
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Month', 'Total Deposited', 'Interest Accrued', 'Maturity Value'],
      ...result.schedule.map((r) => [
        r.month,
        Math.round(r.deposited),
        Math.round(r.interest),
        Math.round(r.balance),
      ]),
    ];
    downloadCsvFile('rd-calculator-growth.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <PiggyBank className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Recurring Deposit (RD) Calculator</h2>
              <p className="text-xs text-slate-500">Quarterly compounding formula: M = R × [(1+i)^q - 1] / [1 - (1+i)^(-1/3)]</p>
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

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="rd-deposit" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Monthly Deposit (₹)
            </label>
            <input
              id="rd-deposit"
              type="number"
              min={100}
              step={500}
              value={monthlyDeposit}
              onChange={(e) => setMonthlyDeposit(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="rd-rate" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Annual Interest Rate (%)
            </label>
            <input
              id="rd-rate"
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
            <label htmlFor="rd-months" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Tenure (Months)
            </label>
            <input
              id="rd-months"
              type="number"
              min={3}
              max={360}
              step={3}
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#0A1633]/15 bg-[#0A1633] p-4 text-white">
            <p className="text-xs font-medium text-slate-300">Maturity Amount</p>
            <p data-testid="rd-maturity" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {formatINR(Math.round(result.maturity))}
            </p>
            <p className="mt-1 text-xs text-slate-300">After {result.n} months ({(result.n / 12).toFixed(1)} yrs)</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs font-medium text-slate-600">Total Deposited</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {formatINR(Math.round(result.totalDeposit))}
            </p>
            <p className="mt-1 text-xs text-slate-500">{formatINR(result.R)} × {result.n} installments</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs font-medium text-slate-600">Interest Earned</p>
            <p data-testid="rd-interest" className="mt-1 text-2xl font-extrabold text-[#16A34A]">
              {formatINR(Math.round(result.interestEarned))}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {result.totalDeposit > 0
                ? `+${((result.interestEarned / result.totalDeposit) * 100).toFixed(1)}% absolute gain`
                : '0%'}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0A1633]">RD Growth Curve</h3>
          <button
            type="button"
            onClick={() => downloadChartPng(canvasRef.current, 'rd-growth-chart.png')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Save Chart PNG
          </button>
        </div>
        <canvas ref={canvasRef} className="w-full rounded-xl border border-slate-100" />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">RD Growth Milestones</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2.5 font-semibold">Month</th>
                <th className="px-3 py-2.5 font-semibold">Total Deposited</th>
                <th className="px-3 py-2.5 font-semibold">Interest Accrued</th>
                <th className="px-3 py-2.5 font-semibold">Balance</th>
              </tr>
            </thead>
            <tbody>
              {result.schedule.map((row) => (
                <tr key={row.month} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-2 font-semibold text-[#0A1633]">Month {row.month}</td>
                  <td className="px-3 py-2 text-slate-700">{formatINR(Math.round(row.deposited))}</td>
                  <td className="px-3 py-2 text-[#16A34A]">{formatINR(Math.round(row.interest))}</td>
                  <td className="px-3 py-2 font-bold text-[#0A1633]">{formatINR(Math.round(row.balance))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
