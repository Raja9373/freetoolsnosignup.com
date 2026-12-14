import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, Image as ImageIcon, ShieldCheck } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadChartPng,
  downloadCsvFile,
  drawMultiLineChart,
  formatINR,
} from './calc29Export';

interface PpfYearRow {
  year: number;
  opening: number;
  deposit: number;
  interest: number;
  closing: number;
  cumulativeDeposit: number;
}

const PPF_MAX_YEARLY = 150000;

export const PpfCalculatorTool: React.FC = () => {
  const [yearlyDeposit, setYearlyDeposit] = useState<number>(150000);
  const [annualRate, setAnnualRate] = useState<number>(7.1);
  const [years, setYears] = useState<number>(15);
  const [copied, setCopied] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const result = useMemo(() => {
    const deposit = Math.min(PPF_MAX_YEARLY, Math.max(500, Number.isFinite(yearlyDeposit) ? yearlyDeposit : 500));
    const rate = Math.max(0, Number.isFinite(annualRate) ? annualRate : 0);
    const n = Math.min(50, Math.max(15, Math.round(Number.isFinite(years) ? years : 15)));

    const rows: PpfYearRow[] = [];
    let balance = 0;
    let totalDeposit = 0;
    let totalInterest = 0;

    for (let y = 1; y <= n; y++) {
      const opening = balance;
      totalDeposit += deposit;
      const interest = (opening + deposit) * (rate / 100);
      totalInterest += interest;
      const closing = opening + deposit + interest;
      rows.push({
        year: y,
        opening,
        deposit,
        interest,
        closing,
        cumulativeDeposit: totalDeposit,
      });
      balance = closing;
    }

    return {
      deposit,
      rate,
      years: n,
      totalDeposit,
      totalInterest,
      maturity: balance,
      rows,
    };
  }, [yearlyDeposit, annualRate, years]);

  useEffect(() => {
    setCopied(false);
    drawMultiLineChart(
      canvasRef.current,
      result.rows.map((r) => `Y${r.year}`),
      [
        {
          label: 'PPF Closing Balance',
          values: result.rows.map((r) => r.closing),
          color: '#16A34A',
          fill: 'rgba(22, 163, 74, 0.12)',
        },
        {
          label: 'Cumulative Deposit',
          values: result.rows.map((r) => r.cumulativeDeposit),
          color: '#0A1633',
          fill: 'rgba(10, 22, 51, 0.08)',
        },
      ],
    );
  }, [result]);

  const handleCopy = async () => {
    const summary = [
      'PPF Calculator Report',
      `Yearly Deposit: ${formatINR(result.deposit)} (Max ₹1,50,000/yr)`,
      `Interest Rate: ${result.rate}% p.a.`,
      `Tenure: ${result.years} years`,
      `Total Deposit: ${formatINR(Math.round(result.totalDeposit))}`,
      `Total Interest Earned: ${formatINR(Math.round(result.totalInterest))}`,
      `Maturity Amount: ${formatINR(Math.round(result.maturity))}`,
    ].join('\n');
    const ok = await copyTextToClipboard(summary);
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Year', 'Opening Balance', 'Yearly Deposit', 'Interest Earned', 'Closing Balance'],
      ...result.rows.map((r) => [
        r.year,
        Math.round(r.opening),
        Math.round(r.deposit),
        Math.round(r.interest),
        Math.round(r.closing),
      ]),
    ];
    downloadCsvFile('ppf-calculator-schedule.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">PPF (Public Provident Fund) Calculator</h2>
              <p className="text-xs text-slate-500">Annual compounding • Statutory cap ₹1,50,000 per financial year</p>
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
            <label htmlFor="ppf-deposit" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Yearly Deposit (₹500 – ₹1,50,000)
            </label>
            <input
              id="ppf-deposit"
              type="number"
              min={500}
              max={150000}
              step={5000}
              value={yearlyDeposit}
              onChange={(e) => setYearlyDeposit(Math.min(150000, Number(e.target.value)))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="ppf-rate" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Interest Rate (% p.a.)
            </label>
            <input
              id="ppf-rate"
              type="number"
              min={1}
              max={15}
              step={0.1}
              value={annualRate}
              onChange={(e) => setAnnualRate(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="ppf-years" className="text-xs font-semibold text-slate-700">
                Tenure (Years)
              </label>
              <div className="flex gap-1">
                {[15, 20, 25, 30].map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => setYears(y)}
                    className={`rounded px-1.5 py-0.5 text-xs font-semibold ${
                      years === y ? 'bg-[#0A1633] text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {y}y
                  </button>
                ))}
              </div>
            </div>
            <input
              id="ppf-years"
              type="number"
              min={15}
              max={50}
              step={1}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#0A1633]/15 bg-[#0A1633] p-4 text-white">
            <p className="text-xs font-medium text-slate-300">Maturity Corpus</p>
            <p data-testid="ppf-maturity" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {formatINR(Math.round(result.maturity))}
            </p>
            <p className="mt-1 text-xs text-slate-300">EEE tax-exempt status (as per current PPF rules)</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs font-medium text-slate-600">Total Deposited</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {formatINR(Math.round(result.totalDeposit))}
            </p>
            <p className="mt-1 text-xs text-slate-500">{result.years} annual contributions</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs font-medium text-slate-600">Total Interest Earned</p>
            <p data-testid="ppf-interest" className="mt-1 text-2xl font-extrabold text-[#16A34A]">
              {formatINR(Math.round(result.totalInterest))}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {((result.totalInterest / result.maturity) * 100).toFixed(1)}% of final corpus
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0A1633]">PPF Corpus Growth Chart</h3>
          <button
            type="button"
            onClick={() => downloadChartPng(canvasRef.current, 'ppf-growth-chart.png')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Save Chart PNG
          </button>
        </div>
        <canvas ref={canvasRef} className="w-full rounded-xl border border-slate-100" />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Year-wise PPF Table</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2.5 font-semibold">Year</th>
                <th className="px-3 py-2.5 font-semibold">Opening Balance</th>
                <th className="px-3 py-2.5 font-semibold">Deposit</th>
                <th className="px-3 py-2.5 font-semibold">Interest ({result.rate}%)</th>
                <th className="px-3 py-2.5 font-semibold">Closing Balance</th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-2 font-semibold text-[#0A1633]">Year {row.year}</td>
                  <td className="px-3 py-2 text-slate-700">{formatINR(Math.round(row.opening))}</td>
                  <td className="px-3 py-2 text-slate-700">{formatINR(Math.round(row.deposit))}</td>
                  <td className="px-3 py-2 text-[#16A34A]">{formatINR(Math.round(row.interest))}</td>
                  <td className="px-3 py-2 font-bold text-[#0A1633]">{formatINR(Math.round(row.closing))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
