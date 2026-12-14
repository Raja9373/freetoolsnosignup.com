import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, Image as ImageIcon, Landmark } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadChartPng,
  downloadCsvFile,
  drawMultiLineChart,
  formatINR,
} from './calc29Export';

interface NpsYearRow {
  year: number;
  age: number;
  invested: number;
  corpus: number;
  gain: number;
}

export const NpsCalculatorTool: React.FC = () => {
  const [monthlyContribution, setMonthlyContribution] = useState<number>(10000);
  const [currentAge, setCurrentAge] = useState<number>(30);
  const [retirementAge, setRetirementAge] = useState<number>(60);
  const [expectedReturn, setExpectedReturn] = useState<number>(10);
  const [annuityPercent, setAnnuityPercent] = useState<number>(40);
  const [annuityRate, setAnnuityRate] = useState<number>(6);
  const [copied, setCopied] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const result = useMemo(() => {
    const monthly = Math.max(500, Number.isFinite(monthlyContribution) ? monthlyContribution : 500);
    const curAge = Math.min(70, Math.max(18, Math.round(Number.isFinite(currentAge) ? currentAge : 30)));
    const retAge = Math.min(75, Math.max(curAge + 1, Math.round(Number.isFinite(retirementAge) ? retirementAge : 60)));
    const years = retAge - curAge;
    const rate = Math.max(0, Number.isFinite(expectedReturn) ? expectedReturn : 0);
    const annPct = Math.min(100, Math.max(40, Number.isFinite(annuityPercent) ? annuityPercent : 40));
    const annRate = Math.max(0, Number.isFinite(annuityRate) ? annuityRate : 6);
    const r = rate / 12 / 100;

    const rows: NpsYearRow[] = [];
    let corpus = 0;
    let totalInvested = 0;

    for (let y = 1; y <= years; y++) {
      for (let m = 1; m <= 12; m++) {
        corpus = (corpus + monthly) * (1 + r);
        totalInvested += monthly;
      }
      rows.push({
        year: y,
        age: curAge + y,
        invested: totalInvested,
        corpus,
        gain: Math.max(0, corpus - totalInvested),
      });
    }

    const lumpSum = corpus * ((100 - annPct) / 100);
    const annuityCorpus = corpus * (annPct / 100);
    const monthlyPension = (annuityCorpus * (annRate / 100)) / 12;

    return {
      monthly,
      curAge,
      retAge,
      years,
      rate,
      annPct,
      annRate,
      totalInvested,
      corpus,
      totalGain: Math.max(0, corpus - totalInvested),
      lumpSum,
      annuityCorpus,
      monthlyPension,
      rows,
    };
  }, [monthlyContribution, currentAge, retirementAge, expectedReturn, annuityPercent, annuityRate]);

  useEffect(() => {
    setCopied(false);
    drawMultiLineChart(
      canvasRef.current,
      result.rows.map((r) => `Age ${r.age}`),
      [
        {
          label: 'Total NPS Corpus',
          values: result.rows.map((r) => r.corpus),
          color: '#7C3AED',
          fill: 'rgba(124, 58, 237, 0.12)',
        },
        {
          label: 'Total Contributed',
          values: result.rows.map((r) => r.invested),
          color: '#0A1633',
          fill: 'rgba(10, 22, 51, 0.08)',
        },
      ],
    );
  }, [result]);

  const handleCopy = async () => {
    const summary = [
      'NPS (National Pension System) Retirement Projection',
      `Monthly Contribution: ${formatINR(result.monthly)} | Age ${result.curAge} -> ${result.retAge} (${result.years} yrs)`,
      `Expected Return: ${result.rate}% p.a. | Annuity Share: ${result.annPct}% @ ${result.annRate}% p.a.`,
      `Total Contributed: ${formatINR(Math.round(result.totalInvested))}`,
      `Total Retirement Corpus: ${formatINR(Math.round(result.corpus))}`,
      `Lump Sum Withdrawal (${100 - result.annPct}%): ${formatINR(Math.round(result.lumpSum))}`,
      `Annuity Corpus (${result.annPct}%): ${formatINR(Math.round(result.annuityCorpus))}`,
      `Estimated Monthly Pension: ${formatINR(Math.round(result.monthlyPension))}`,
    ].join('\n');
    const ok = await copyTextToClipboard(summary);
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Year', 'Age', 'Total Invested', 'Estimated Corpus', 'Wealth Gained'],
      ...result.rows.map((r) => [
        r.year,
        r.age,
        Math.round(r.invested),
        Math.round(r.corpus),
        Math.round(r.gain),
      ]),
    ];
    downloadCsvFile('nps-retirement-projection.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">NPS Retirement & Pension Calculator</h2>
              <p className="text-xs text-slate-500">Minimum 40% annuity allocation at age 60 • Monthly pension estimate</p>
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="nps-monthly" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Monthly Contribution (₹)
            </label>
            <input
              id="nps-monthly"
              type="number"
              min={500}
              step={500}
              value={monthlyContribution}
              onChange={(e) => setMonthlyContribution(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="nps-age" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Current Age (Years)
            </label>
            <input
              id="nps-age"
              type="number"
              min={18}
              max={69}
              value={currentAge}
              onChange={(e) => setCurrentAge(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="nps-retire" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Retirement Age (Years)
            </label>
            <input
              id="nps-retire"
              type="number"
              min={currentAge + 1}
              max={75}
              value={retirementAge}
              onChange={(e) => setRetirementAge(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="nps-return" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Expected Annual Return (%)
            </label>
            <input
              id="nps-return"
              type="number"
              min={1}
              max={20}
              step={0.5}
              value={expectedReturn}
              onChange={(e) => setExpectedReturn(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="nps-annuity-pct" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Annuity Purchase % (Min 40%)
            </label>
            <input
              id="nps-annuity-pct"
              type="number"
              min={40}
              max={100}
              step={5}
              value={annuityPercent}
              onChange={(e) => setAnnuityPercent(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="nps-annuity-rate" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Expected Annuity Rate (% p.a.)
            </label>
            <input
              id="nps-annuity-rate"
              type="number"
              min={1}
              max={15}
              step={0.25}
              value={annuityRate}
              onChange={(e) => setAnnuityRate(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#0A1633]/15 bg-[#0A1633] p-4 text-white">
            <p className="text-xs font-medium text-slate-300">Total Corpus at Age {result.retAge}</p>
            <p data-testid="nps-corpus" className="mt-1 text-xl font-extrabold text-[#E5C158]">
              {formatINR(Math.round(result.corpus))}
            </p>
            <p className="mt-1 text-xs text-slate-300">Invested: {formatINR(Math.round(result.totalInvested))}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs font-medium text-slate-600">Lump Sum ({100 - result.annPct}%)</p>
            <p data-testid="nps-lumpsum" className="mt-1 text-xl font-extrabold text-[#0A1633]">
              {formatINR(Math.round(result.lumpSum))}
            </p>
            <p className="mt-1 text-xs text-slate-500">Tax-free up to 60% withdrawal</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs font-medium text-slate-600">Annuity Corpus ({result.annPct}%)</p>
            <p className="mt-1 text-xl font-extrabold text-[#7C3AED]">
              {formatINR(Math.round(result.annuityCorpus))}
            </p>
            <p className="mt-1 text-xs text-slate-500">Used to buy monthly annuity</p>
          </div>
          <div className="rounded-xl border border-[#16A34A]/25 bg-[#16A34A]/10 p-4">
            <p className="text-xs font-medium text-slate-700">Est. Monthly Pension</p>
            <p data-testid="nps-pension" className="mt-1 text-xl font-extrabold text-[#16A34A]">
              {formatINR(Math.round(result.monthlyPension))}
            </p>
            <p className="mt-1 text-xs text-slate-600">At {result.annRate}% annuity return</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0A1633]">NPS Corpus Accumulation Chart</h3>
          <button
            type="button"
            onClick={() => downloadChartPng(canvasRef.current, 'nps-growth-chart.png')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Save Chart PNG
          </button>
        </div>
        <canvas ref={canvasRef} className="w-full rounded-xl border border-slate-100" />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Year-wise NPS Accumulation</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2.5 font-semibold">Year</th>
                <th className="px-3 py-2.5 font-semibold">Age</th>
                <th className="px-3 py-2.5 font-semibold">Total Invested</th>
                <th className="px-3 py-2.5 font-semibold">Wealth Gained</th>
                <th className="px-3 py-2.5 font-semibold">Total Corpus</th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-2 font-semibold text-[#0A1633]">Year {row.year}</td>
                  <td className="px-3 py-2 text-slate-700">{row.age}</td>
                  <td className="px-3 py-2 text-slate-700">{formatINR(Math.round(row.invested))}</td>
                  <td className="px-3 py-2 text-[#16A34A]">{formatINR(Math.round(row.gain))}</td>
                  <td className="px-3 py-2 font-bold text-[#0A1633]">{formatINR(Math.round(row.corpus))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
