import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, TrendingUp } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  fmtCurrency,
} from './finance44Export';

export const StockProfitTool: React.FC = () => {
  const [buyPriceStr, setBuyPriceStr] = useState<string>('250');
  const [qtyStr, setQtyStr] = useState<string>('100');
  const [sellPriceStr, setSellPriceStr] = useState<string>('310');
  const [brokerageStr, setBrokerageStr] = useState<string>('0.25');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const buyPrice = parseFloat(buyPriceStr);
    const qty = parseFloat(qtyStr);
    const sellPrice = parseFloat(sellPriceStr);
    const brokeragePct = parseFloat(brokerageStr);

    if (!Number.isFinite(buyPrice) || buyPrice <= 0) return { error: 'Enter a buy price greater than 0.' };
    if (!Number.isFinite(qty) || qty <= 0) return { error: 'Enter share quantity greater than 0.' };
    if (!Number.isFinite(sellPrice) || sellPrice < 0) return { error: 'Enter a valid sell price (0 or higher).' };
    if (!Number.isFinite(brokeragePct) || brokeragePct < 0 || brokeragePct >= 50) {
      return { error: 'Enter brokerage % between 0 and 49.9.' };
    }

    const b = brokeragePct / 100;
    const buyValue = buyPrice * qty;
    const sellValue = sellPrice * qty;
    const buyBrokerage = buyValue * b;
    const sellBrokerage = sellValue * b;
    const totalBrokerage = buyBrokerage + sellBrokerage;
    const grossProfit = sellValue - buyValue;
    const netProfit = grossProfit - totalBrokerage;
    const totalCostBasis = buyValue + buyBrokerage;
    const roiPct = totalCostBasis > 0 ? (netProfit / totalCostBasis) * 100 : 0;
    const breakevenPrice = (buyPrice * (1 + b)) / (1 - b);

    return {
      error: null,
      buyPrice,
      qty,
      sellPrice,
      brokeragePct,
      buyValue,
      sellValue,
      buyBrokerage,
      sellBrokerage,
      totalBrokerage,
      grossProfit,
      netProfit,
      roiPct,
      breakevenPrice,
    };
  }, [buyPriceStr, qtyStr, sellPriceStr, brokerageStr]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Stock Trade Profit & ROI Report',
      '===============================',
      `Buy: ${calc.qty} shares @ ${fmtCurrency(calc.buyPrice)} = ${fmtCurrency(calc.buyValue)}`,
      `Sell: ${calc.qty} shares @ ${fmtCurrency(calc.sellPrice)} = ${fmtCurrency(calc.sellValue)}`,
      `Brokerage (${calc.brokeragePct}% each side): ${fmtCurrency(calc.totalBrokerage)} (Buy: ${fmtCurrency(calc.buyBrokerage)} + Sell: ${fmtCurrency(calc.sellBrokerage)})`,
      '',
      `Gross Profit / Loss: ${fmtCurrency(calc.grossProfit)}`,
      `Net Profit / Loss: ${fmtCurrency(calc.netProfit)}`,
      `Net ROI: ${calc.roiPct.toFixed(2)}%`,
      `Breakeven Sell Price: ${fmtCurrency(calc.breakevenPrice)}`,
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('stock-profit-report.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            Stock Profit, Brokerage &amp; Breakeven Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Calculate gross profit, net profit after buy/sell brokerage fees, exact ROI %, and breakeven sell price per share.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="stk-buy" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Buy Price (per share)
            </label>
            <input
              id="stk-buy"
              type="number"
              step="any"
              value={buyPriceStr}
              onChange={(e) => {
                setBuyPriceStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="stk-qty" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Quantity (shares)
            </label>
            <input
              id="stk-qty"
              type="number"
              step="any"
              value={qtyStr}
              onChange={(e) => {
                setQtyStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="stk-sell" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Sell Price (per share)
            </label>
            <input
              id="stk-sell"
              type="number"
              step="any"
              value={sellPriceStr}
              onChange={(e) => {
                setSellPriceStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="stk-brok" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Brokerage (% per side)
            </label>
            <input
              id="stk-brok"
              type="number"
              step="0.01"
              value={brokerageStr}
              onChange={(e) => {
                setBrokerageStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-600">Gross Profit</p>
                <p className="text-2xl font-extrabold text-slate-900" data-testid="stk-gross">
                  {fmtCurrency(calc.grossProfit)}
                </p>
              </div>
              <div
                className={`rounded-2xl border p-4 ${
                  calc.netProfit >= 0
                    ? 'border-emerald-200 bg-emerald-50/80 text-emerald-950'
                    : 'border-rose-200 bg-rose-50/80 text-rose-950'
                }`}
              >
                <p className="text-xs font-bold uppercase opacity-75">Net Profit / Loss</p>
                <p className="text-2xl font-extrabold" data-testid="stk-net">
                  {fmtCurrency(calc.netProfit)}
                </p>
                <p className="text-xs opacity-80">Fees: {fmtCurrency(calc.totalBrokerage)}</p>
              </div>
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-bold uppercase text-indigo-700">Net ROI %</p>
                <p className="text-2xl font-extrabold text-indigo-950" data-testid="stk-roi">
                  {calc.roiPct >= 0 ? '+' : ''}
                  {calc.roiPct.toFixed(2)}%
                </p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
                <p className="text-xs font-bold uppercase text-amber-800">Breakeven Price</p>
                <p className="text-2xl font-extrabold text-amber-950" data-testid="stk-breakeven">
                  {fmtCurrency(calc.breakevenPrice)}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-700">
              <p>Buy Value: <strong className="font-mono text-slate-900">{fmtCurrency(calc.buyValue)}</strong></p>
              <p>Sell Value: <strong className="font-mono text-slate-900">{fmtCurrency(calc.sellValue)}</strong></p>
              <p>Total Brokerage: <strong className="font-mono text-rose-700">{fmtCurrency(calc.totalBrokerage)}</strong></p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Report' : 'Copy Report'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Download className="w-4 h-4" />
                Download .txt
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
