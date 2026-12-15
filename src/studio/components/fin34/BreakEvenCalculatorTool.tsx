import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, Check, Copy, FileSpreadsheet } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile, fmtMoney } from './fin34Export';

export const BreakEvenCalculatorTool: React.FC = () => {
  const [fixedCost, setFixedCost] = useState<number>(50000);
  const [pricePerUnit, setPricePerUnit] = useState<number>(100);
  const [variableCost, setVariableCost] = useState<number>(60);
  const [copied, setCopied] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const analysis = useMemo(() => {
    const fc = Math.max(0, Number.isFinite(fixedCost) ? fixedCost : 0);
    const p = Math.max(0, Number.isFinite(pricePerUnit) ? pricePerUnit : 0);
    const vc = Math.max(0, Number.isFinite(variableCost) ? variableCost : 0);
    const contribution = p - vc;
    const validBreakEven = contribution > 0;
    const breakEvenUnitsExact = validBreakEven ? fc / contribution : 0;
    const breakEvenUnits = validBreakEven ? Math.ceil(breakEvenUnitsExact) : 0;
    const breakEvenRevenue = validBreakEven ? breakEvenUnitsExact * p : 0;

    const baseScale = validBreakEven ? Math.max(10, Math.round(breakEvenUnitsExact)) : 500;
    const multipliers = [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];
    const rows = multipliers.map((m) => {
      const units = Math.round(baseScale * m);
      const revenue = units * p;
      const totalCost = fc + units * vc;
      const profit = revenue - totalCost;
      return { units, revenue, totalCost, profit };
    });

    return {
      fc,
      p,
      vc,
      contribution,
      validBreakEven,
      breakEvenUnitsExact,
      breakEvenUnits,
      breakEvenRevenue,
      rows,
    };
  }, [fixedCost, pricePerUnit, variableCost]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#FAF8F3';
    ctx.fillRect(0, 0, w, h);

    const pad = { left: 64, right: 24, top: 24, bottom: 40 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    const maxUnits = analysis.rows[analysis.rows.length - 1]?.units || 100;
    const maxMoney = Math.max(
      100,
      maxUnits * analysis.p,
      analysis.fc + maxUnits * analysis.vc,
    );

    const xOf = (units: number) => pad.left + (units / maxUnits) * plotW;
    const yOf = (val: number) => pad.top + plotH - (val / maxMoney) * plotH;

    // Gridlines
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i += 1) {
      const y = pad.top + (plotH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
    }

    // Total Cost line
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(analysis.fc));
    ctx.lineTo(xOf(maxUnits), yOf(analysis.fc + maxUnits * analysis.vc));
    ctx.stroke();

    // Revenue line
    ctx.strokeStyle = '#16A34A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(0));
    ctx.lineTo(xOf(maxUnits), yOf(maxUnits * analysis.p));
    ctx.stroke();

    // Break-even marker
    if (analysis.validBreakEven && analysis.breakEvenUnitsExact <= maxUnits) {
      const bx = xOf(analysis.breakEvenUnitsExact);
      const by = yOf(analysis.breakEvenRevenue);
      ctx.fillStyle = '#0A1633';
      ctx.beginPath();
      ctx.arc(bx, by, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E5C158';
      ctx.beginPath();
      ctx.arc(bx, by, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Labels
    ctx.fillStyle = '#0A1633';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Revenue (Green) vs Total Cost (Red)', pad.left, 16);
    ctx.fillText('0 units', pad.left, h - 14);
    ctx.fillText(`${maxUnits} units`, w - pad.right - 70, h - 14);
  }, [analysis]);

  useEffect(() => {
    setCopied(false);
  }, [analysis]);

  const handleCopy = async () => {
    const text = [
      'BREAK-EVEN ANALYSIS REPORT',
      `Fixed Cost: ${fmtMoney(analysis.fc)}`,
      `Selling Price / Unit: ${fmtMoney(analysis.p)} | Variable Cost / Unit: ${fmtMoney(analysis.vc)}`,
      `Contribution Margin / Unit: ${fmtMoney(analysis.contribution)}`,
      analysis.validBreakEven
        ? `Break-Even Units: ${analysis.breakEvenUnits.toLocaleString()} (${analysis.breakEvenUnitsExact.toFixed(2)} exact)`
        : 'Break-Even Units: N/A (Price must exceed Variable Cost)',
      `Break-Even Revenue: ${fmtMoney(analysis.breakEvenRevenue)}`,
    ].join('\n');
    const ok = await copyTextToClipboard(text);
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Units Sold', 'Total Revenue', 'Total Cost', 'Net Profit / Loss'],
      ...analysis.rows.map((r) => [r.units, r.revenue.toFixed(2), r.totalCost.toFixed(2), r.profit.toFixed(2)]),
    ];
    downloadCsvFile('break-even-analysis.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Break-Even Units &amp; Revenue Calculator</h2>
              <p className="text-xs text-slate-500">Formula: Fixed Cost / (Price − Variable Cost) • Live Canvas chart &amp; profit-by-units table</p>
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
            <label htmlFor="be-fixed" className="mb-1.5 block text-xs font-semibold text-slate-700">Fixed Cost ($)</label>
            <input
              id="be-fixed"
              type="number"
              min={0}
              value={fixedCost}
              onChange={(e) => setFixedCost(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="be-price" className="mb-1.5 block text-xs font-semibold text-slate-700">Selling Price per Unit ($)</label>
            <input
              id="be-price"
              type="number"
              min={0}
              step="any"
              value={pricePerUnit}
              onChange={(e) => setPricePerUnit(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="be-var" className="mb-1.5 block text-xs font-semibold text-slate-700">Variable Cost per Unit ($)</label>
            <input
              id="be-var"
              type="number"
              min={0}
              step="any"
              value={variableCost}
              onChange={(e) => setVariableCost(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Break-Even Units</p>
            <p data-testid="be-units" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {analysis.validBreakEven ? analysis.breakEvenUnits.toLocaleString() : 'N/A'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Break-Even Revenue</p>
            <p data-testid="be-revenue" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {analysis.validBreakEven ? fmtMoney(analysis.breakEvenRevenue) : 'N/A'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Contribution Margin / Unit</p>
            <p className="mt-1 text-2xl font-extrabold text-[#16A34A]">{fmtMoney(analysis.contribution)}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Break-Even Chart (Canvas)</h3>
        <canvas ref={canvasRef} width={680} height={240} className="w-full rounded-xl border border-slate-200" />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Profit &amp; Loss by Sales Volume</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2 font-semibold">Units Sold</th>
                <th className="px-3 py-2 text-right font-semibold">Revenue</th>
                <th className="px-3 py-2 text-right font-semibold">Total Cost</th>
                <th className="px-3 py-2 text-right font-semibold">Net Profit / Loss</th>
              </tr>
            </thead>
            <tbody>
              {analysis.rows.map((r) => (
                <tr key={r.units} className="border-b border-slate-100">
                  <td className="px-3 py-2 font-bold text-[#0A1633]">{r.units.toLocaleString()}</td>
                  <td className="px-3 py-2 text-right">{fmtMoney(r.revenue)}</td>
                  <td className="px-3 py-2 text-right">{fmtMoney(r.totalCost)}</td>
                  <td className={`px-3 py-2 text-right font-bold ${r.profit >= 0 ? 'text-[#16A34A]' : 'text-red-600'}`}>
                    {fmtMoney(r.profit)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
