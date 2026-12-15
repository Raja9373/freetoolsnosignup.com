import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Landmark, Plus, Trash2 } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadCsvFile,
  fmtCurrency,
} from './finance44Export';

interface BalanceItem {
  id: number;
  label: string;
  amount: string;
}

const INITIAL_ASSETS: BalanceItem[] = [
  { id: 1, label: 'Cash in Hand', amount: '25000' },
  { id: 2, label: 'Bank Savings', amount: '250000' },
  { id: 3, label: 'Property / Home', amount: '2500000' },
  { id: 4, label: 'Investments (Stocks / MF / FD)', amount: '600000' },
];

const INITIAL_LIABILITIES: BalanceItem[] = [
  { id: 101, label: 'Home / Car Loan', amount: '900000' },
  { id: 102, label: 'Credit Card Balance', amount: '40000' },
  { id: 103, label: 'Other Dues', amount: '35000' },
];

export const NetWorthCalculatorTool: React.FC = () => {
  const [assets, setAssets] = useState<BalanceItem[]>(INITIAL_ASSETS);
  const [liabilities, setLiabilities] = useState<BalanceItem[]>(INITIAL_LIABILITIES);
  const [nextId, setNextId] = useState<number>(200);
  const [copied, setCopied] = useState<boolean>(false);

  const addAsset = () => {
    setAssets((prev) => [...prev, { id: nextId, label: 'New Asset', amount: '0' }]);
    setNextId((n) => n + 1);
    setCopied(false);
  };

  const addLiability = () => {
    setLiabilities((prev) => [...prev, { id: nextId, label: 'New Liability', amount: '0' }]);
    setNextId((n) => n + 1);
    setCopied(false);
  };

  const updateRow = (
    setter: React.Dispatch<React.SetStateAction<BalanceItem[]>>,
    id: number,
    field: 'label' | 'amount',
    value: string,
  ) => {
    setter((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
    setCopied(false);
  };

  const removeRow = (
    setter: React.Dispatch<React.SetStateAction<BalanceItem[]>>,
    id: number,
  ) => {
    setter((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
    setCopied(false);
  };

  const calc = useMemo(() => {
    const parseVal = (s: string) => {
      const n = parseFloat(s);
      return Number.isFinite(n) && n >= 0 ? n : 0;
    };

    const totalAssets = assets.reduce((sum, a) => sum + parseVal(a.amount), 0);
    const totalLiabilities = liabilities.reduce((sum, l) => sum + parseVal(l.amount), 0);
    const netWorth = totalAssets - totalLiabilities;
    const totalVolume = totalAssets + totalLiabilities;
    const assetsBarPct = totalVolume > 0 ? Math.round((totalAssets / totalVolume) * 100) : 50;
    const liabBarPct = totalVolume > 0 ? 100 - assetsBarPct : 50;
    const debtRatioPct = totalAssets > 0 ? (totalLiabilities / totalAssets) * 100 : 0;

    return {
      totalAssets,
      totalLiabilities,
      netWorth,
      assetsBarPct,
      liabBarPct,
      debtRatioPct,
      parseVal,
    };
  }, [assets, liabilities]);

  const summaryText = useMemo(() => {
    return [
      'Net Worth Statement',
      '===================',
      `Total Assets: ${fmtCurrency(calc.totalAssets)}`,
      `Total Liabilities: ${fmtCurrency(calc.totalLiabilities)}`,
      `Net Worth: ${fmtCurrency(calc.netWorth)}`,
      `Debt-to-Asset Ratio: ${calc.debtRatioPct.toFixed(1)}%`,
      '',
      'Assets:',
      ...assets.map((a) => `- ${a.label}: ${fmtCurrency(calc.parseVal(a.amount))}`),
      '',
      'Liabilities:',
      ...liabilities.map((l) => `- ${l.label}: ${fmtCurrency(calc.parseVal(l.amount))}`),
    ].join('\n');
  }, [assets, liabilities, calc]);

  const handleCopy = async () => {
    if (await copyTextToClipboard(summaryText)) setCopied(true);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Type', 'Category / Item', 'Amount'],
      ...assets.map((a) => ['Asset', a.label, calc.parseVal(a.amount).toFixed(2)]),
      ...liabilities.map((l) => ['Liability', l.label, calc.parseVal(l.amount).toFixed(2)]),
      [],
      ['Summary', 'Total Assets', calc.totalAssets.toFixed(2)],
      ['Summary', 'Total Liabilities', calc.totalLiabilities.toFixed(2)],
      ['Summary', 'Net Worth', calc.netWorth.toFixed(2)],
    ];
    downloadCsvFile('net-worth-statement.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Landmark className="w-5 h-5 text-emerald-600" />
            Personal Net Worth Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Add or remove Assets (Cash, Bank, Property, Investments) and Liabilities (Loans, Cards, Other) to compute real-time net worth and export CSV.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Assets Table */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-emerald-900">Assets (What You Own)</h3>
              <button
                type="button"
                onClick={addAsset}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Plus className="w-3.5 h-3.5" /> Add Asset
              </button>
            </div>
            <div className="space-y-2">
              {assets.map((row) => (
                <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    aria-label="Asset Name"
                    value={row.label}
                    onChange={(e) => updateRow(setAssets, row.id, 'label', e.target.value)}
                    className="col-span-6 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:outline-none"
                  />
                  <input
                    type="number"
                    min="0"
                    step="any"
                    aria-label="Asset Amount"
                    value={row.amount}
                    onChange={(e) => updateRow(setAssets, row.id, 'amount', e.target.value)}
                    className="col-span-5 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-mono font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeRow(setAssets, row.id)}
                    aria-label="Remove Asset"
                    className="col-span-1 flex justify-center text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Liabilities Table */}
          <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-rose-900">Liabilities (What You Owe)</h3>
              <button
                type="button"
                onClick={addLiability}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
              >
                <Plus className="w-3.5 h-3.5" /> Add Liability
              </button>
            </div>
            <div className="space-y-2">
              {liabilities.map((row) => (
                <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    aria-label="Liability Name"
                    value={row.label}
                    onChange={(e) => updateRow(setLiabilities, row.id, 'label', e.target.value)}
                    className="col-span-6 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-rose-500 focus:outline-none"
                  />
                  <input
                    type="number"
                    min="0"
                    step="any"
                    aria-label="Liability Amount"
                    value={row.amount}
                    onChange={(e) => updateRow(setLiabilities, row.id, 'amount', e.target.value)}
                    className="col-span-5 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-mono font-bold text-slate-900 focus:border-rose-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeRow(setLiabilities, row.id)}
                    aria-label="Remove Liability"
                    className="col-span-1 flex justify-center text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
            <p className="text-xs font-bold uppercase text-emerald-700">Total Assets</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-950" data-testid="nw-assets">
              {fmtCurrency(calc.totalAssets)}
            </p>
          </div>
          <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-4">
            <p className="text-xs font-bold uppercase text-rose-700">Total Liabilities</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-rose-950" data-testid="nw-liabilities">
              {fmtCurrency(calc.totalLiabilities)}
            </p>
          </div>
          <div
            className={`rounded-2xl border p-4 ${
              calc.netWorth >= 0
                ? 'border-indigo-200 bg-indigo-50/80 text-indigo-950'
                : 'border-rose-300 bg-rose-100 text-rose-950'
            }`}
          >
            <p className="text-xs font-bold uppercase opacity-75">Net Worth</p>
            <p className="text-2xl sm:text-3xl font-extrabold" data-testid="nw-total">
              {fmtCurrency(calc.netWorth)}
            </p>
          </div>
        </div>

        {/* Visual Bar Chart Comparison */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
          <div className="flex justify-between text-xs font-bold text-slate-700">
            <span>Assets vs Liabilities Balance Chart</span>
            <span>Debt-to-Asset Ratio: {calc.debtRatioPct.toFixed(1)}%</span>
          </div>
          <div className="space-y-2 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span className="font-semibold text-emerald-800">Assets ({calc.assetsBarPct}%)</span>
                <span className="font-mono font-bold text-emerald-800">{fmtCurrency(calc.totalAssets)}</span>
              </div>
              <progress value={calc.assetsBarPct} max={100} className="w-full h-3 rounded-lg accent-emerald-600" />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="font-semibold text-rose-800">Liabilities ({calc.liabBarPct}%)</span>
                <span className="font-mono font-bold text-rose-800">{fmtCurrency(calc.totalLiabilities)}</span>
              </div>
              <progress value={calc.liabBarPct} max={100} className="w-full h-3 rounded-lg accent-rose-600" />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Statement' : 'Copy Statement'}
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
