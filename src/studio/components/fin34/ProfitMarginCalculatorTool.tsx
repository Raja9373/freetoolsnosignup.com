import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, FileSpreadsheet, TrendingUp } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile, fmtMoney } from './fin34Export';

export const ProfitMarginCalculatorTool: React.FC = () => {
  const [cost, setCost] = useState<number>(100);
  const [sellingPrice, setSellingPrice] = useState<number>(150);
  const [fixedOverhead, setFixedOverhead] = useState<number>(5000);
  const [copied, setCopied] = useState<boolean>(false);

  const metrics = useMemo(() => {
    const c = Math.max(0, Number.isFinite(cost) ? cost : 0);
    const p = Math.max(0, Number.isFinite(sellingPrice) ? sellingPrice : 0);
    const f = Math.max(0, Number.isFinite(fixedOverhead) ? fixedOverhead : 0);

    const profit = p - c;
    const marginPct = p > 0 ? (profit / p) * 100 : 0;
    const markupPct = c > 0 ? (profit / c) * 100 : 0;
    const breakEvenUnits = profit > 0 ? Math.ceil(f / profit) : null;

    return { c, p, f, profit, marginPct, markupPct, breakEvenUnits };
  }, [cost, sellingPrice, fixedOverhead]);

  useEffect(() => {
    setCopied(false);
  }, [metrics]);

  const handleCopy = async () => {
    const text = [
      'PROFIT MARGIN & MARKUP REPORT',
      `Cost Price: ${fmtMoney(metrics.c)}`,
      `Selling Price: ${fmtMoney(metrics.p)}`,
      `Net Profit per Unit: ${fmtMoney(metrics.profit)}`,
      `Gross Margin %: ${metrics.marginPct.toFixed(2)}%`,
      `Markup %: ${metrics.markupPct.toFixed(2)}%`,
      `Fixed Overhead: ${fmtMoney(metrics.f)}`,
      `Break-Even Units: ${metrics.breakEvenUnits !== null ? metrics.breakEvenUnits.toLocaleString() : 'N/A (Profit <= 0)'}`,
    ].join('\n');
    const ok = await copyTextToClipboard(text);
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Metric', 'Value'],
      ['Cost Price', metrics.c.toFixed(2)],
      ['Selling Price', metrics.p.toFixed(2)],
      ['Profit per Unit', metrics.profit.toFixed(2)],
      ['Profit Margin %', `${metrics.marginPct.toFixed(2)}%`],
      ['Markup %', `${metrics.markupPct.toFixed(2)}%`],
      ['Fixed Overhead', metrics.f.toFixed(2)],
      ['Break-Even Units', metrics.breakEvenUnits !== null ? metrics.breakEvenUnits : 'N/A'],
    ];
    downloadCsvFile('profit-margin-report.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Profit Margin &amp; Markup Calculator</h2>
              <p className="text-xs text-slate-500">Real-time Gross Profit, Margin % (Profit/Price), Markup % (Profit/Cost) &amp; Break-Even units</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Report'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#E5C158]" />
              Download CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="pm-cost" className="mb-1.5 block text-xs font-semibold text-slate-700">Cost Price ($)</label>
            <input
              id="pm-cost"
              type="number"
              min={0}
              step="any"
              value={cost}
              onChange={(e) => setCost(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="pm-price" className="mb-1.5 block text-xs font-semibold text-slate-700">Selling Price ($)</label>
            <input
              id="pm-price"
              type="number"
              min={0}
              step="any"
              value={sellingPrice}
              onChange={(e) => setSellingPrice(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="pm-overhead" className="mb-1.5 block text-xs font-semibold text-slate-700">Fixed Overhead ($) (for Break-Even)</label>
            <input
              id="pm-overhead"
              type="number"
              min={0}
              step="any"
              value={fixedOverhead}
              onChange={(e) => setFixedOverhead(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Profit Margin %</p>
            <p data-testid="pm-margin" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {metrics.marginPct.toFixed(2)}%
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">(Price - Cost) / Price</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Net Profit</p>
            <p data-testid="pm-profit" className={`mt-1 text-2xl font-extrabold ${metrics.profit >= 0 ? 'text-[#16A34A]' : 'text-red-600'}`}>
              {fmtMoney(metrics.profit)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Markup %</p>
            <p data-testid="pm-markup" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {metrics.markupPct.toFixed(2)}%
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">(Price - Cost) / Cost</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Break-Even Units</p>
            <p data-testid="pm-breakeven" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {metrics.breakEvenUnits !== null ? metrics.breakEvenUnits.toLocaleString() : 'N/A'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
