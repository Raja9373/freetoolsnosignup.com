import React, { useMemo, useState } from 'react';
import { Check, Copy, DollarSign, Download } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile } from './high49Export';

interface CountryPreset {
  name: string;
  typicalCpm: number;
}

const COUNTRIES: CountryPreset[] = [
  { name: 'United States', typicalCpm: 6.5 },
  { name: 'United Kingdom', typicalCpm: 5.2 },
  { name: 'Australia', typicalCpm: 6.0 },
  { name: 'Canada', typicalCpm: 5.4 },
  { name: 'Germany', typicalCpm: 4.8 },
  { name: 'India', typicalCpm: 1.2 },
  { name: 'Global Average', typicalCpm: 3.0 },
];

const VIEW_TIERS = [10000, 25000, 50000, 100000, 250000, 500000, 1000000];

function fmtUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(amount);
}

export const YoutubeMoneyCalculatorTool: React.FC = () => {
  const [country, setCountry] = useState<string>('United States');
  const [dailyViews, setDailyViews] = useState<number>(10000);
  const [cpm, setCpm] = useState<number>(6.5);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const safeViews = Math.max(0, Number.isFinite(dailyViews) ? dailyViews : 0);
    const safeCpm = Math.max(0, Number.isFinite(cpm) ? cpm : 0);

    // Base formula: (Views / 1000) * CPM; estimated range accounts for 55% creator RPM share vs high seasonal RPM
    const baseDaily = (safeViews / 1000) * safeCpm;
    const dailyLow = baseDaily * 0.55;
    const dailyHigh = baseDaily * 1.0;
    const monthlyLow = dailyLow * 30;
    const monthlyHigh = dailyHigh * 30;
    const yearlyLow = dailyLow * 365;
    const yearlyHigh = dailyHigh * 365;

    const tableRows = VIEW_TIERS.map((views) => {
      const gross = (views / 1000) * safeCpm;
      return {
        views,
        low: gross * 0.55,
        high: gross,
      };
    });

    return {
      safeViews,
      safeCpm,
      baseDaily,
      dailyLow,
      dailyHigh,
      monthlyLow,
      monthlyHigh,
      yearlyLow,
      yearlyHigh,
      tableRows,
    };
  }, [dailyViews, cpm]);

  const handleCountryChange = (nextCountry: string) => {
    setCountry(nextCountry);
    const found = COUNTRIES.find((c) => c.name === nextCountry);
    if (found) setCpm(found.typicalCpm);
    setCopied(false);
  };

  const handleCopy = async () => {
    const summary = [
      `YouTube Money Estimate (${country})`,
      `Daily Views: ${calc.safeViews.toLocaleString('en-US')}`,
      `CPM: $${calc.safeCpm.toFixed(2)}`,
      `Daily Estimate (55%–100% of CPM × Views / 1000): ${fmtUsd(calc.dailyLow)} – ${fmtUsd(calc.dailyHigh)}`,
      `Monthly Estimate (30 days): ${fmtUsd(calc.monthlyLow)} – ${fmtUsd(calc.monthlyHigh)}`,
      `Yearly Estimate (365 days): ${fmtUsd(calc.yearlyLow)} – ${fmtUsd(calc.yearlyHigh)}`,
    ].join('\n');
    if (await copyTextToClipboard(summary)) setCopied(true);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Country', country, 'CPM (USD)', calc.safeCpm.toFixed(2)],
      ['Daily Views', calc.safeViews, 'Monthly Low (USD)', calc.monthlyLow.toFixed(2)],
      ['Daily Estimate Low (USD)', calc.dailyLow.toFixed(2), 'Monthly High (USD)', calc.monthlyHigh.toFixed(2)],
      ['', '', '', ''],
      ['Views Milestone', 'Creator Low (55% share USD)', 'Gross CPM Estimate (USD)'],
      ...calc.tableRows.map((r) => [r.views, r.low.toFixed(2), r.high.toFixed(2)]),
    ];
    downloadCsvFile('youtube-money-estimate.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-indigo-600" />
            YouTube Money & Ad Revenue Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Estimate YouTube AdSense earnings using real CPM math: (Views &divide; 1,000) &times; CPM, with YouTube’s 55% creator share range and a 10k–1M view breakdown.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="ymc-views" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Daily Views
            </label>
            <input
              id="ymc-views"
              type="number"
              min={0}
              step={1000}
              value={dailyViews}
              onChange={(e) => {
                setDailyViews(Number(e.target.value));
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="ymc-cpm" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              CPM (USD per 1,000 views)
            </label>
            <input
              id="ymc-cpm"
              type="number"
              min={0}
              step={0.1}
              value={cpm}
              onChange={(e) => {
                setCpm(Number(e.target.value));
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="ymc-country" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Audience Country Preset
            </label>
            <select
              id="ymc-country"
              value={country}
              onChange={(e) => handleCountryChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {COUNTRIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} (est. ${c.typicalCpm.toFixed(2)} CPM)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
            <p className="text-[11px] font-semibold uppercase text-indigo-700">Estimated Daily Range</p>
            <p className="mt-1 text-xl font-black font-mono text-indigo-950" data-testid="ymc-daily">
              {fmtUsd(calc.dailyLow)} – {fmtUsd(calc.dailyHigh)}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-[11px] font-semibold uppercase text-emerald-700">Monthly Estimate (30 Days)</p>
            <p className="mt-1 text-xl font-black font-mono text-emerald-950" data-testid="ymc-monthly">
              {fmtUsd(calc.monthlyLow)} – {fmtUsd(calc.monthlyHigh)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Yearly Estimate (365 Days)</p>
            <p className="mt-1 text-lg font-black font-mono text-slate-900">
              {fmtUsd(calc.yearlyLow)} – {fmtUsd(calc.yearlyHigh)}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs" data-testid="ymc-table">
            <thead className="bg-slate-100 text-slate-700 uppercase">
              <tr>
                <th className="px-3 py-2 font-bold">Views Tier</th>
                <th className="px-3 py-2 font-bold text-right">Creator Est. (55% Share)</th>
                <th className="px-3 py-2 font-bold text-right">Gross CPM (Views &times; CPM / 1,000)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white font-mono">
              {calc.tableRows.map((row) => (
                <tr key={row.views} className="hover:bg-slate-50">
                  <td className="px-3 py-2 font-bold text-slate-900">{row.views.toLocaleString('en-US')} views</td>
                  <td className="px-3 py-2 text-right font-bold text-emerald-700">{fmtUsd(row.low)}</td>
                  <td className="px-3 py-2 text-right text-slate-700">{fmtUsd(row.high)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Estimate' : 'Copy Summary'}
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download CSV
          </button>
        </div>
      </div>
    </div>
  );
};
