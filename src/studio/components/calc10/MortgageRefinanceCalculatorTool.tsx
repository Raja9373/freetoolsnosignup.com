import React, { useState } from 'react';
import { Home, Calculator, Copy, Check, Download } from 'lucide-react';

export const MortgageRefinanceCalculatorTool: React.FC = () => {
  const [currentBalance, setCurrentBalance] = useState<number>(350000);
  const [currentRate, setCurrentRate] = useState<number>(7.25);
  const [currentTermYears, setCurrentTermYears] = useState<number>(25);
  const [newRate, setNewRate] = useState<number>(5.75);
  const [newTermYears, setNewTermYears] = useState<number>(30);
  const [refinanceCost, setRefinanceCost] = useState<number>(4500);
  const [copied, setCopied] = useState(false);

  // Current monthly payment
  const rCurr = currentRate / 100 / 12;
  const nCurr = currentTermYears * 12;
  const currPayment = (currentBalance * rCurr * Math.pow(1 + rCurr, nCurr)) / (Math.pow(1 + rCurr, nCurr) - 1);

  // New monthly payment
  const rNew = newRate / 100 / 12;
  const nNew = newTermYears * 12;
  const newPayment = (currentBalance * rNew * Math.pow(1 + rNew, nNew)) / (Math.pow(1 + rNew, nNew) - 1);

  const monthlySavings = currPayment - newPayment;
  const breakEvenMonths = monthlySavings > 0 ? Math.round(refinanceCost / monthlySavings) : 0;

  const handleCopy = () => {
    navigator.clipboard.writeText(`Mortgage Refinance Estimate:\nCurrent: $${currPayment.toFixed(2)}/mo\nNew: $${newPayment.toFixed(2)}/mo\nMonthly Savings: $${monthlySavings.toFixed(2)}\nBreak-Even: ${breakEvenMonths} months`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([
      `MORTGAGE REFINANCE ANALYSIS\n===============================\nRemaining Balance: $${currentBalance}\nCurrent Rate/Term: ${currentRate}% (${currentTermYears} yrs) -> $${currPayment.toFixed(2)}/mo\nNew Rate/Term: ${newRate}% (${newTermYears} yrs) -> $${newPayment.toFixed(2)}/mo\nRefinance Closing Costs: $${refinanceCost}\n\nMonthly Savings: $${monthlySavings.toFixed(2)}\nBreak-Even Point: ${breakEvenMonths} months (${(breakEvenMonths/12).toFixed(1)} years)\n`
    ], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'refinance-analysis.txt';
    a.click();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-[#0A1633]">Mortgage Refinance Calculator</h2>
        <p className="text-xs text-[#0A1633]/70 mt-1">
          Compare current mortgage payments against a new lower rate and calculate your break-even timeline.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#0A1633] mb-1">Remaining Loan Balance ($)</label>
            <input
              type="number"
              value={currentBalance}
              onChange={(e) => setCurrentBalance(Number(e.target.value))}
              className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0A1633] mb-1">Current Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={currentRate}
                onChange={(e) => setCurrentRate(Number(e.target.value))}
                className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0A1633] mb-1">Current Term (Yrs)</label>
              <input
                type="number"
                value={currentTermYears}
                onChange={(e) => setCurrentTermYears(Number(e.target.value))}
                className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0A1633] mb-1">New Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={newRate}
                onChange={(e) => setNewRate(Number(e.target.value))}
                className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0A1633] mb-1">New Term (Yrs)</label>
              <input
                type="number"
                value={newTermYears}
                onChange={(e) => setNewTermYears(Number(e.target.value))}
                className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#0A1633] mb-1">Refinance Closing Costs ($)</label>
            <input
              type="number"
              value={refinanceCost}
              onChange={(e) => setRefinanceCost(Number(e.target.value))}
              className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227]"
            />
          </div>
        </div>

        <div className="bg-[#FAF8F3] p-6 rounded-2xl border border-[#0A1633]/15 flex flex-col justify-between space-y-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0A1633]/60">Estimated Monthly Savings</span>
            <p className="text-3xl sm:text-4xl font-extrabold text-emerald-700 mt-1">
              ${monthlySavings > 0 ? monthlySavings.toFixed(2) : '0.00'}/mo
            </p>
          </div>

          <div className="space-y-2 border-t border-[#0A1633]/10 pt-4 text-xs">
            <div className="flex justify-between">
              <span className="text-[#0A1633]/70">Current Monthly Payment:</span>
              <span className="font-bold text-[#0A1633]">${currPayment.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0A1633]/70">New Monthly Payment:</span>
              <span className="font-bold text-[#0A1633]">${newPayment.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-[#0A1633]/10 pt-2 font-extrabold">
              <span className="text-[#0A1633]">Break-Even Point:</span>
              <span className="text-[#C9A227]">{breakEvenMonths} Months ({(breakEvenMonths/12).toFixed(1)} yrs)</span>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl bg-[#0A1633] text-white font-bold text-xs cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl bg-[#C9A227] text-[#0A1633] font-bold text-xs cursor-pointer"
            >
              <Download className="w-4 h-4" /> Download Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
