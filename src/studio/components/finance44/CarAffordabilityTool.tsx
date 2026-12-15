import React, { useMemo, useState } from 'react';
import { Car, Check, Copy, Download } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  fmtCurrency,
} from './finance44Export';

export const CarAffordabilityTool: React.FC = () => {
  const [incomeStr, setIncomeStr] = useState<string>('100000');
  const [expensesStr, setExpensesStr] = useState<string>('45000');
  const [downStr, setDownStr] = useState<string>('200000');
  const [rateStr, setRateStr] = useState<string>('9.5');
  const [tenureYearsStr, setTenureYearsStr] = useState<string>('5');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const income = parseFloat(incomeStr);
    const expenses = parseFloat(expensesStr);
    const down = parseFloat(downStr);
    const rate = parseFloat(rateStr);
    const years = parseFloat(tenureYearsStr);

    if (!Number.isFinite(income) || income <= 0) return { error: 'Enter monthly income greater than 0.' };
    if (!Number.isFinite(expenses) || expenses < 0) return { error: 'Monthly expenses cannot be negative.' };
    if (!Number.isFinite(down) || down < 0) return { error: 'Down payment cannot be negative.' };
    if (!Number.isFinite(rate) || rate < 0 || rate > 40) return { error: 'Enter an annual loan rate between 0% and 40%.' };
    if (!Number.isFinite(years) || years < 1 || years > 10) return { error: 'Enter loan tenure between 1 and 10 years.' };

    const emi20Rule = income * 0.2;
    const disposable = Math.max(0, income - expenses);
    const effectiveMaxEmi = Math.min(emi20Rule, disposable);
    const months = Math.round(years * 12);
    const r = rate / 100 / 12;

    let maxLoan = 0;
    if (effectiveMaxEmi > 0) {
      if (r === 0) {
        maxLoan = effectiveMaxEmi * months;
      } else {
        maxLoan = (effectiveMaxEmi * (1 - Math.pow(1 + r, -months))) / r;
      }
    }

    const maxCarPrice = down + maxLoan;
    const totalLoanPayments = effectiveMaxEmi * months;
    const totalInterest = Math.max(0, totalLoanPayments - maxLoan);
    const totalCost = down + totalLoanPayments;

    return {
      error: null,
      income,
      expenses,
      down,
      rate,
      years,
      months,
      emi20Rule,
      disposable,
      effectiveMaxEmi,
      cappedByDisposable: disposable < emi20Rule,
      maxLoan,
      maxCarPrice,
      totalInterest,
      totalCost,
    };
  }, [incomeStr, expensesStr, downStr, rateStr, tenureYearsStr]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Car Affordability Report (20% Income Rule)',
      '==========================================',
      `Monthly Income: ${fmtCurrency(calc.income)} | Monthly Expenses: ${fmtCurrency(calc.expenses)}`,
      `Down Payment: ${fmtCurrency(calc.down)} | Loan Rate: ${calc.rate}% | Tenure: ${calc.years} yrs (${calc.months} mo)`,
      '',
      `20% Income Rule Max EMI: ${fmtCurrency(calc.emi20Rule)}`,
      `Disposable Income Available: ${fmtCurrency(calc.disposable)}`,
      `Effective Max Safe EMI: ${fmtCurrency(calc.effectiveMaxEmi)}`,
      `Max Affordable Loan Principal: ${fmtCurrency(calc.maxLoan)}`,
      `Max Car Price Affordable: ${fmtCurrency(calc.maxCarPrice)}`,
      `Estimated Loan Interest: ${fmtCurrency(calc.totalInterest)}`,
      `Total Out-of-Pocket Cost (Down + EMIs): ${fmtCurrency(calc.totalCost)}`,
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('car-affordability.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Car className="w-5 h-5 text-indigo-600" />
            Car Affordability Calculator (20% Income Rule)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compute your maximum safe car budget using the 20% monthly income EMI guideline, disposable cash flow, down payment, interest rate, and tenure.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div>
            <label htmlFor="car-inc" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Monthly Income
            </label>
            <input
              id="car-inc"
              type="number"
              step="any"
              value={incomeStr}
              onChange={(e) => {
                setIncomeStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="car-exp" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Monthly Expenses
            </label>
            <input
              id="car-exp"
              type="number"
              step="any"
              value={expensesStr}
              onChange={(e) => {
                setExpensesStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="car-down" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Down Payment
            </label>
            <input
              id="car-down"
              type="number"
              step="any"
              value={downStr}
              onChange={(e) => {
                setDownStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="car-rate" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Loan Rate (% p.a.)
            </label>
            <input
              id="car-rate"
              type="number"
              step="0.1"
              value={rateStr}
              onChange={(e) => {
                setRateStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="car-yrs" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Tenure (Years)
            </label>
            <input
              id="car-yrs"
              type="number"
              min="1"
              max="10"
              value={tenureYearsStr}
              onChange={(e) => {
                setTenureYearsStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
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
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-bold uppercase text-indigo-700">Max Car Price Affordable</p>
                <p className="text-3xl font-extrabold text-indigo-950" data-testid="car-max-price">
                  {fmtCurrency(calc.maxCarPrice)}
                </p>
                <p className="text-xs text-indigo-800">
                  Down {fmtCurrency(calc.down)} + Loan {fmtCurrency(calc.maxLoan)}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-bold uppercase text-emerald-700">Max EMI (20% Income Rule)</p>
                <p className="text-3xl font-extrabold text-emerald-950" data-testid="car-max-emi">
                  {fmtCurrency(calc.effectiveMaxEmi)}
                </p>
                <p className="text-xs text-emerald-800">
                  {calc.cappedByDisposable
                    ? `Capped by disposable cash flow (${fmtCurrency(calc.disposable)})`
                    : `20% of ${fmtCurrency(calc.income)} income`}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-600">Total Cost Over {calc.years} Yrs</p>
                <p className="text-3xl font-extrabold text-slate-900" data-testid="car-total-cost">
                  {fmtCurrency(calc.totalCost)}
                </p>
                <p className="text-xs text-slate-500">Includes {fmtCurrency(calc.totalInterest)} loan interest</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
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
