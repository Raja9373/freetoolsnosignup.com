import React, { useState } from 'react';
import { DollarSign, Calculator, Copy, Check, Download } from 'lucide-react';

export const AutoLoanCalculatorTool: React.FC = () => {
  const [carPrice, setCarPrice] = useState<number>(32000);
  const [downPayment, setDownPayment] = useState<number>(5000);
  const [tradeIn, setTradeIn] = useState<number>(2000);
  const [interestRate, setInterestRate] = useState<number>(6.5);
  const [loanTermMonths, setLoanTermMonths] = useState<number>(60);
  const [salesTaxRate, setSalesTaxRate] = useState<number>(7.0);
  const [copied, setCopied] = useState(false);

  const taxableAmount = Math.max(0, carPrice - tradeIn);
  const salesTax = (taxableAmount * salesTaxRate) / 100;
  const loanAmount = Math.max(0, carPrice - downPayment - tradeIn + salesTax);
  const monthlyRate = interestRate / 100 / 12;
  const monthlyPayment =
    monthlyRate === 0
      ? loanAmount / loanTermMonths
      : (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, loanTermMonths)) /
        (Math.pow(1 + monthlyRate, loanTermMonths) - 1);

  const totalPaid = monthlyPayment * loanTermMonths + downPayment + tradeIn;
  const totalInterest = Math.max(0, monthlyPayment * loanTermMonths - loanAmount);

  const handleCopy = () => {
    navigator.clipboard.writeText(`Auto Loan Estimate:\nMonthly Payment: $${monthlyPayment.toFixed(2)}\nLoan Amount: $${loanAmount.toFixed(2)}\nTotal Interest: $${totalInterest.toFixed(2)}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([
      `AUTO LOAN CALCULATION SUMMARY\n===============================\nVehicle Price: $${carPrice}\nDown Payment: $${downPayment}\nTrade-In Value: $${tradeIn}\nSales Tax: $${salesTax.toFixed(2)}\nLoan Amount: $${loanAmount.toFixed(2)}\nInterest Rate: ${interestRate}%\nLoan Term: ${loanTermMonths} months\n\nMonthly Payment: $${monthlyPayment.toFixed(2)}\nTotal Interest: $${totalInterest.toFixed(2)}\nTotal Cost: $${totalPaid.toFixed(2)}\n`
    ], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'auto-loan-estimate.txt';
    a.click();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-[#0A1633]">Auto Loan Calculator</h2>
        <p className="text-xs text-[#0A1633]/70 mt-1">
          Calculate monthly car payments, total loan interest, sales tax, and total vehicle cost instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#0A1633] mb-1">Vehicle Price ($)</label>
            <input
              type="number"
              value={carPrice}
              onChange={(e) => setCarPrice(Number(e.target.value))}
              className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0A1633] mb-1">Down Payment ($)</label>
              <input
                type="number"
                value={downPayment}
                onChange={(e) => setDownPayment(Number(e.target.value))}
                className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0A1633] mb-1">Trade-In Value ($)</label>
              <input
                type="number"
                value={tradeIn}
                onChange={(e) => setTradeIn(Number(e.target.value))}
                className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0A1633] mb-1">Interest Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0A1633] mb-1">Loan Term (Months)</label>
              <select
                value={loanTermMonths}
                onChange={(e) => setLoanTermMonths(Number(e.target.value))}
                className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227] bg-white"
              >
                {[24, 36, 48, 60, 72, 84].map((m) => (
                  <option key={m} value={m}>{m} Months ({m / 12} yrs)</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="bg-[#FAF8F3] p-6 rounded-2xl border border-[#0A1633]/15 flex flex-col justify-between space-y-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0A1633]/60">Estimated Monthly Payment</span>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#0A1633] mt-1">${isNaN(monthlyPayment) ? '0.00' : monthlyPayment.toFixed(2)}</p>
          </div>

          <div className="space-y-2 border-t border-[#0A1633]/10 pt-4 text-xs">
            <div className="flex justify-between">
              <span className="text-[#0A1633]/70">Total Loan Amount:</span>
              <span className="font-bold text-[#0A1633]">${loanAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0A1633]/70">Estimated Sales Tax ({salesTaxRate}%):</span>
              <span className="font-bold text-[#0A1633]">${salesTax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0A1633]/70">Total Interest Payable:</span>
              <span className="font-bold text-[#0A1633]">${isNaN(totalInterest) ? '0.00' : totalInterest.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-[#0A1633]/10 pt-2 font-extrabold">
              <span className="text-[#0A1633]">Total Car Cost:</span>
              <span className="text-[#C9A227]">${isNaN(totalPaid) ? '0.00' : totalPaid.toFixed(2)}</span>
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
