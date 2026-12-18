import React, { useState } from 'react';
import { CreditCard, Calculator, Copy, Check, Download } from 'lucide-react';

export const CreditCardPayoffCalculatorTool: React.FC = () => {
  const [balance, setBalance] = useState<number>(6500);
  const [apr, setApr] = useState<number>(19.99);
  const [monthlyPayment, setMonthlyPayment] = useState<number>(250);
  const [copied, setCopied] = useState(false);

  const monthlyRate = apr / 100 / 12;
  let monthsToPayoff = 0;
  let totalInterestPaid = 0;

  if (monthlyPayment > balance * monthlyRate && monthlyPayment > 0) {
    const numerator = Math.log(monthlyPayment / (monthlyPayment - balance * monthlyRate));
    const denominator = Math.log(1 + monthlyRate);
    monthsToPayoff = Math.ceil(numerator / denominator);
    totalInterestPaid = monthlyPayment * monthsToPayoff - balance;
  } else {
    monthsToPayoff = -1; // Never pays off
  }

  const yearsToPayoff = monthsToPayoff > 0 ? (monthsToPayoff / 12).toFixed(1) : 'Infinite';

  const handleCopy = () => {
    navigator.clipboard.writeText(`Credit Card Payoff Estimate:\nTime to Payoff: ${monthsToPayoff > 0 ? `${monthsToPayoff} months (${yearsToPayoff} years)` : 'Never'}\nTotal Interest: $${totalInterestPaid.toFixed(2)}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([
      `CREDIT CARD PAYOFF CALCULATION\n===============================\nCurrent Balance: $${balance}\nAPR: ${apr}%\nMonthly Payment: $${monthlyPayment}\n\nTime to Payoff: ${monthsToPayoff > 0 ? `${monthsToPayoff} months` : 'Never'}\nTotal Interest: $${Math.max(0, totalInterestPaid).toFixed(2)}\nTotal Paid: $${(balance + Math.max(0, totalInterestPaid)).toFixed(2)}\n`
    ], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'credit-card-payoff.txt';
    a.click();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-[#0A1633]">Credit Card Payoff Calculator</h2>
        <p className="text-xs text-[#0A1633]/70 mt-1">
          Calculate how long it will take to eliminate credit card debt and total interest charges.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#0A1633] mb-1">Current Balance ($)</label>
            <input
              type="number"
              value={balance}
              onChange={(e) => setBalance(Number(e.target.value))}
              className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#0A1633] mb-1">Interest Rate (APR %)</label>
            <input
              type="number"
              step="0.1"
              value={apr}
              onChange={(e) => setApr(Number(e.target.value))}
              className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#0A1633] mb-1">Monthly Payment ($)</label>
            <input
              type="number"
              value={monthlyPayment}
              onChange={(e) => setMonthlyPayment(Number(e.target.value))}
              className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227]"
            />
          </div>
        </div>

        <div className="bg-[#FAF8F3] p-6 rounded-2xl border border-[#0A1633]/15 flex flex-col justify-between space-y-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0A1633]/60">Time to Pay Off Debt</span>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#0A1633] mt-1">
              {monthsToPayoff > 0 ? `${monthsToPayoff} Months (${yearsToPayoff} yrs)` : 'Payment Too Low'}
            </p>
          </div>

          <div className="space-y-2 border-t border-[#0A1633]/10 pt-4 text-xs">
            <div className="flex justify-between">
              <span className="text-[#0A1633]/70">Initial Balance:</span>
              <span className="font-bold text-[#0A1633]">${balance.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0A1633]/70">Total Interest Paid:</span>
              <span className="font-bold text-red-600">${Math.max(0, totalInterestPaid).toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-[#0A1633]/10 pt-2 font-extrabold">
              <span className="text-[#0A1633]">Total Payments:</span>
              <span className="text-[#C9A227]">${(balance + Math.max(0, totalInterestPaid)).toFixed(2)}</span>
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
