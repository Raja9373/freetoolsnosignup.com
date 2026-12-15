import React, { useMemo, useState } from 'react';
import { Check, Coins, Copy, Download, Info } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  fmtCurrency,
} from './finance44Export';

export const CryptoProfitTool: React.FC = () => {
  const [buyPriceStr, setBuyPriceStr] = useState<string>('40000');
  const [qtyStr, setQtyStr] = useState<string>('0.5');
  const [sellPriceStr, setSellPriceStr] = useState<string>('52000');
  const [feePctStr, setFeePctStr] = useState<string>('0.1');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const buyPrice = parseFloat(buyPriceStr);
    const qty = parseFloat(qtyStr);
    const sellPrice = parseFloat(sellPriceStr);
    const feePct = parseFloat(feePctStr);

    if (!Number.isFinite(buyPrice) || buyPrice <= 0) return { error: 'Enter a manual buy price greater than 0.' };
    if (!Number.isFinite(qty) || qty <= 0) return { error: 'Enter coin/token quantity greater than 0.' };
    if (!Number.isFinite(sellPrice) || sellPrice < 0) return { error: 'Enter a valid manual sell price (0 or higher).' };
    if (!Number.isFinite(feePct) || feePct < 0 || feePct >= 50) return { error: 'Enter trading fee % between 0 and 49.9.' };

    const f = feePct / 100;
    const buySubtotal = buyPrice * qty;
    const sellSubtotal = sellPrice * qty;
    const buyFee = buySubtotal * f;
    const sellFee = sellSubtotal * f;
    const totalFees = buyFee + sellFee;
    const totalInvested = buySubtotal + buyFee;
    const netExit = sellSubtotal - sellFee;
    const profitLoss = netExit - totalInvested;
    const roiPct = totalInvested > 0 ? (profitLoss / totalInvested) * 100 : 0;
    const breakeven = (buyPrice * (1 + f)) / (1 - f);

    return {
      error: null,
      buyPrice,
      qty,
      sellPrice,
      feePct,
      buySubtotal,
      sellSubtotal,
      totalFees,
      totalInvested,
      netExit,
      profitLoss,
      roiPct,
      breakeven,
    };
  }, [buyPriceStr, qtyStr, sellPriceStr, feePctStr]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Crypto Profit & Loss Calculation (Manual Price Input)',
      '=====================================================',
      `Buy: ${calc.qty} units @ ${fmtCurrency(calc.buyPrice)} = ${fmtCurrency(calc.buySubtotal)}`,
      `Sell: ${calc.qty} units @ ${fmtCurrency(calc.sellPrice)} = ${fmtCurrency(calc.sellSubtotal)}`,
      `Exchange Fee (${calc.feePct}% each side): ${fmtCurrency(calc.totalFees)}`,
      '',
      `Total Cost (with buy fee): ${fmtCurrency(calc.totalInvested)}`,
      `Net Proceeds (after sell fee): ${fmtCurrency(calc.netExit)}`,
      `Net Profit / Loss: ${fmtCurrency(calc.profitLoss)}`,
      `Net ROI: ${calc.roiPct.toFixed(2)}%`,
      `Breakeven Sell Price: ${fmtCurrency(calc.breakeven)}`,
      '',
      'Note: Manual price input only — no live market price feed.',
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('crypto-profit-loss.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Coins className="w-5 h-5 text-amber-600" />
            Crypto Profit / Loss &amp; ROI Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compute net crypto trade profit/loss, exchange fees on entry and exit, ROI %, and breakeven price.
          </p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900 flex items-center gap-2">
          <Info className="w-4 h-4 shrink-0 text-amber-700" />
          <span>Manual price input only — no live market price feed is fetched. Enter your exact buy and sell prices below.</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="cry-buy" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Buy Price (Manual)
            </label>
            <input
              id="cry-buy"
              type="number"
              step="any"
              value={buyPriceStr}
              onChange={(e) => {
                setBuyPriceStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-amber-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="cry-qty" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Quantity (Coins)
            </label>
            <input
              id="cry-qty"
              type="number"
              step="any"
              value={qtyStr}
              onChange={(e) => {
                setQtyStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-amber-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="cry-sell" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Sell Price (Manual)
            </label>
            <input
              id="cry-sell"
              type="number"
              step="any"
              value={sellPriceStr}
              onChange={(e) => {
                setSellPriceStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-amber-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="cry-fee" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Exchange Fee (% / side)
            </label>
            <input
              id="cry-fee"
              type="number"
              step="0.01"
              value={feePctStr}
              onChange={(e) => {
                setFeePctStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div
                className={`rounded-2xl border p-4 ${
                  calc.profitLoss >= 0
                    ? 'border-emerald-200 bg-emerald-50/80 text-emerald-950'
                    : 'border-rose-200 bg-rose-50/80 text-rose-950'
                }`}
              >
                <p className="text-xs font-bold uppercase opacity-75">Net Profit / Loss</p>
                <p className="text-3xl font-extrabold" data-testid="cry-pl">
                  {calc.profitLoss >= 0 ? '+' : ''}
                  {fmtCurrency(calc.profitLoss)}
                </p>
                <p className="text-xs opacity-80">Total Fees: {fmtCurrency(calc.totalFees)}</p>
              </div>
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-bold uppercase text-indigo-700">ROI %</p>
                <p className="text-3xl font-extrabold text-indigo-950" data-testid="cry-roi">
                  {calc.roiPct >= 0 ? '+' : ''}
                  {calc.roiPct.toFixed(2)}%
                </p>
                <p className="text-xs text-indigo-800">Invested: {fmtCurrency(calc.totalInvested)}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-600">Breakeven Price</p>
                <p className="text-3xl font-extrabold text-slate-900">{fmtCurrency(calc.breakeven)}</p>
                <p className="text-xs text-slate-500">Net Exit: {fmtCurrency(calc.netExit)}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Result' : 'Copy Result'}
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
