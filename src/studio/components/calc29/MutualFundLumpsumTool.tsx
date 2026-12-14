import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, Image as ImageIcon, TrendingUp } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadChartPng,
  downloadCsvFile,
  drawMultiLineChart,
  formatINR,
} from './calc29Export';

interface LumpsumYearRow {
  year: number;
  invested: number;
  yearlyGain: number;
  totalValue: number;
  cumulativeGain: number;
}

export const MutualFundLumpsumTool: React.FC = () => {
  const [investment, setInvestment] = useState<number>(100000);
  const [annualReturn, setAnnualReturn] = useState<number>(12);
  const [years, setYears] = useState<number>(10);
  const [copied, setCopied] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const result = useMemo(() => {
    const P = Math.max(0, Number.isFinite(investment) ? investment : 0);
    const r = Math.max(0, Number.isFinite(annualReturn) ? annualReturn : 0) / 100;
    const n = Math.min(60, Math.max(1, Math.round(Number.isFinite(years) ? years : 1)));

    const futureValue = P * Math.pow(1 + r, n);
    const wealthGained = Math.max(0, futureValue - P);
    const absReturnPct = P > 0 ? (wealthGained / P) * 100 : 0;
    const multiplier = P > 0 ? futureValue / P : 0;

    const rows: LumpsumYearRow[] = [];
    let prevVal = P;
    for (let y = 1; y <= n; y++) {
      const val = P * Math.pow(1 + r, y);
      rows.push({
        year: y,
        invested: P,
        yearlyGain: val - prevVal,
        totalValue: val,
        cumulativeGain: val - P,
      });
      prevVal = val;
    }

    return {
      P,
      ratePct: r * 100,
      n,
      futureValue,
      wealthGained,
      absReturnPct,
      multiplier,
      rows,
    };
  }, [investment, annualReturn, years]);

  useEffect(() => {
    setCopied(false);
    drawMultiLineChart(
      canvasRef.current,
      ['Start', ...result.rows.map((r) => `Y${r.year}`)],
      [
        {
          label: 'Projected Value',
          values: [result.P, ...result.rows.map((r) => r.totalValue)],
          color: '#16A34A',
          fill: 'rgba(22, 163, 74, 0.14)',
        },
        {
          label: 'Invested Principal',
          values: [result.P, ...result.rows.map((r) => r.invested)],
          color: '#0A1633',
          fill: 'rgba(10, 22, 51, 0.06)',
        },
      ],
    );
  }, [result]);

  const handleCopy = async () => {
    const summary = [
      'Mutual Fund Lumpsum Calculator Report',
      `Initial Investment: ${formatINR(Math.round(result.P))}`,
      `Expected Return: ${result.ratePct}% p.a. | Horizon: ${result.n} years`,
      `Future Value: ${formatINR(Math.round(result.futureValue))} (${Math.round(result.futureValue)})`,
      `Wealth Gained: ${formatINR(Math.round(result.wealthGained))}`,
      `Absolute Return: ${result.absReturnPct.toFixed(2)}% (${result.multiplier.toFixed(2)}x)`,
    ].join('\n');
    const ok = await copyTextToClipboard(summary);
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Year', 'Invested Amount', 'Yearly Gain', 'Cumulative Gain', 'Total Value'],
      ...result.rows.map((r) => [
        r.year,
        Math.round(r.invested),
        Math.round(r.yearlyGain),
        Math.round(r.cumulativeGain),
        Math.round(r.totalValue),
      ]),
    ];
    downloadCsvFile('mutual-fund-lumpsum-projection.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Mutual Fund Lumpsum Calculator</h2>
              <p className="text-xs text-slate-500">Compound Growth Formula: Future Value = P × (1 + r)^n</p>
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
            <label htmlFor="mf-investment" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Lumpsum Investment (₹)
            </label>
            <input
              id="mf-investment"
              type="number"
              min={500}
              step={5000}
              value={investment}
              onChange={(e) => setInvestment(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="mf-return" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Expected Annual Return (%)
            </label>
            <input
              id="mf-return"
              type="number"
              min={0}
              max={40}
              step={0.5}
              value={annualReturn}
              onChange={(e) => setAnnualReturn(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="mf-years" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Investment Horizon (Years)
            </label>
            <input
              id="mf-years"
              type="number"
              min={1}
              max={60}
              step={1}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#0A1633]/15 bg-[#0A1633] p-4 text-white">
            <p className="text-xs font-medium text-slate-300">Future Value</p>
            <p data-testid="mf-fv" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {formatINR(Math.round(result.futureValue))}
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Exact rounded: {Math.round(result.futureValue).toLocaleString('en-US')} ({result.multiplier.toFixed(2)}x)
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs font-medium text-slate-600">Invested Amount</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {formatINR(Math.round(result.P))}
            </p>
            <p className="mt-1 text-xs text-slate-500">One-time capital deployed</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs font-medium text-slate-600">Wealth Gained</p>
            <p data-testid="mf-gain" className="mt-1 text-2xl font-extrabold text-[#16A34A]">
              {formatINR(Math.round(result.wealthGained))}
            </p>
            <p className="mt-1 text-xs text-slate-500">+{result.absReturnPct.toFixed(1)}% absolute return</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0A1633]">Compound Growth Trajectory</h3>
          <button
            type="button"
            onClick={() => downloadChartPng(canvasRef.current, 'lumpsum-growth-chart.png')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Save Chart PNG
          </button>
        </div>
        <canvas ref={canvasRef} className="w-full rounded-xl border border-slate-100" />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Year-wise Compounding Table</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2.5 font-semibold">Year</th>
                <th className="px-3 py-2.5 font-semibold">Principal</th>
                <th className="px-3 py-2.5 font-semibold">Yearly Gain</th>
                <th className="px-3 py-2.5 font-semibold">Cumulative Gain</th>
                <th className="px-3 py-2.5 font-semibold">Total Value</th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-2 font-semibold text-[#0A1633]">Year {row.year}</td>
                  <td className="px-3 py-2 text-slate-700">{formatINR(Math.round(row.invested))}</td>
                  <td className="px-3 py-2 text-slate-700">{formatINR(Math.round(row.yearlyGain))}</td>
                  <td className="px-3 py-2 text-[#16A34A]">{formatINR(Math.round(row.cumulativeGain))}</td>
                  <td className="px-3 py-2 font-bold text-[#0A1633]">{formatINR(Math.round(row.totalValue))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
