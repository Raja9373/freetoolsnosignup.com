import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, Flame, Image as ImageIcon } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadChartPng,
  downloadCsvFile,
  drawMultiLineChart,
  formatINR,
} from './calc29Export';

interface InflationRow {
  year: number;
  futureCost: number;
  pastValue: number;
  cumulativeInflationPct: number;
}

export const InflationCalculatorTool: React.FC = () => {
  const [currentCost, setCurrentCost] = useState<number>(100000);
  const [inflationRate, setInflationRate] = useState<number>(6);
  const [years, setYears] = useState<number>(10);
  const [copied, setCopied] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const result = useMemo(() => {
    const C = Math.max(0, Number.isFinite(currentCost) ? currentCost : 0);
    const i = Math.max(0, Number.isFinite(inflationRate) ? inflationRate : 0) / 100;
    const n = Math.min(60, Math.max(1, Math.round(Number.isFinite(years) ? years : 1)));

    const futureCost = C * Math.pow(1 + i, n);
    const pastValue = C / Math.pow(1 + i, n);
    const totalInflationPct = (Math.pow(1 + i, n) - 1) * 100;
    const purchasingPowerLoss = Math.max(0, C - pastValue);

    const rows: InflationRow[] = [];
    for (let y = 1; y <= n; y++) {
      const factor = Math.pow(1 + i, y);
      rows.push({
        year: y,
        futureCost: C * factor,
        pastValue: C / factor,
        cumulativeInflationPct: (factor - 1) * 100,
      });
    }

    return {
      C,
      ratePct: i * 100,
      n,
      futureCost,
      pastValue,
      totalInflationPct,
      purchasingPowerLoss,
      rows,
    };
  }, [currentCost, inflationRate, years]);

  useEffect(() => {
    setCopied(false);
    drawMultiLineChart(
      canvasRef.current,
      ['Now', ...result.rows.map((r) => `Y${r.year}`)],
      [
        {
          label: 'Future Cost (C × (1+i)^n)',
          values: [result.C, ...result.rows.map((r) => r.futureCost)],
          color: '#DC2626',
          fill: 'rgba(220, 38, 38, 0.1)',
        },
        {
          label: 'Reverse Past / Purchasing Power (C / (1+i)^n)',
          values: [result.C, ...result.rows.map((r) => r.pastValue)],
          color: '#0A1633',
          fill: 'rgba(10, 22, 51, 0.08)',
        },
      ],
    );
  }, [result]);

  const handleCopy = async () => {
    const summary = [
      'Inflation & Purchasing Power Report',
      `Current Cost: ${formatINR(Math.round(result.C))}`,
      `Inflation Rate: ${result.ratePct}% p.a. | Horizon: ${result.n} years`,
      `Future Cost after ${result.n} yrs: ${formatINR(Math.round(result.futureCost))}`,
      `Reverse Past Value (${result.n} yrs ago / future purchasing power): ${formatINR(Math.round(result.pastValue))}`,
      `Cumulative Inflation: +${result.totalInflationPct.toFixed(2)}%`,
    ].join('\n');
    const ok = await copyTextToClipboard(summary);
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Year', 'Future Equivalent Cost', 'Past Value / Purchasing Power', 'Cumulative Inflation %'],
      ...result.rows.map((r) => [
        r.year,
        Math.round(r.futureCost),
        Math.round(r.pastValue),
        r.cumulativeInflationPct.toFixed(2),
      ]),
    ];
    downloadCsvFile('inflation-projection.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Inflation & Purchasing Power Calculator</h2>
              <p className="text-xs text-slate-500">Future Cost = C × (1+i)^n • Reverse Past Value = C / (1+i)^n</p>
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
            <label htmlFor="inf-cost" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Current Cost / Amount (₹)
            </label>
            <input
              id="inf-cost"
              type="number"
              min={100}
              step={5000}
              value={currentCost}
              onChange={(e) => setCurrentCost(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="inf-rate" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Annual Inflation Rate (%)
            </label>
            <input
              id="inf-rate"
              type="number"
              min={0}
              max={30}
              step={0.25}
              value={inflationRate}
              onChange={(e) => setInflationRate(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="inf-years" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Time Period (Years)
            </label>
            <input
              id="inf-years"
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
            <p className="text-xs font-medium text-slate-300">Future Cost (in {result.n} yrs)</p>
            <p data-testid="inf-future" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {formatINR(Math.round(result.futureCost))}
            </p>
            <p className="mt-1 text-xs text-slate-300">+{result.totalInflationPct.toFixed(1)}% cumulative rise</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs font-medium text-slate-600">Past Value / Purchasing Power</p>
            <p data-testid="inf-past" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {formatINR(Math.round(result.pastValue))}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Equivalent cost {result.n} yrs ago (or real value of {formatINR(result.C)} in {result.n} yrs)
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs font-medium text-slate-600">Purchasing Power Erosion</p>
            <p className="mt-1 text-2xl font-extrabold text-red-600">
              -{formatINR(Math.round(result.purchasingPowerLoss))}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {result.C > 0 ? `${((result.purchasingPowerLoss / result.C) * 100).toFixed(1)}% real value lost` : '0%'}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0A1633]">Future Cost vs Purchasing Power Curve</h3>
          <button
            type="button"
            onClick={() => downloadChartPng(canvasRef.current, 'inflation-chart.png')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Save Chart PNG
          </button>
        </div>
        <canvas ref={canvasRef} className="w-full rounded-xl border border-slate-100" />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Year-by-Year Inflation Impact Table</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2.5 font-semibold">Year</th>
                <th className="px-3 py-2.5 font-semibold">Future Equivalent Cost</th>
                <th className="px-3 py-2.5 font-semibold">Reverse Past / Real Value</th>
                <th className="px-3 py-2.5 font-semibold">Cumulative Inflation</th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-2 font-semibold text-[#0A1633]">Year {row.year}</td>
                  <td className="px-3 py-2 font-semibold text-red-600">{formatINR(Math.round(row.futureCost))}</td>
                  <td className="px-3 py-2 text-slate-700">{formatINR(Math.round(row.pastValue))}</td>
                  <td className="px-3 py-2 text-slate-700">+{row.cumulativeInflationPct.toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
