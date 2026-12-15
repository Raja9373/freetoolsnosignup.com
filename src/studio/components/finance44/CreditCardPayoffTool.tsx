import React, { useMemo, useState } from 'react';
import { Check, Copy, CreditCard, Download } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadCsvFile,
  fmtCurrency,
} from './finance44Export';

interface PayoffRow {
  month: number;
  payment: number;
  interest: number;
  principal: number;
  balance: number;
}

function simulatePayoff(balance: number, aprPct: number, monthlyPayment: number) {
  const monthlyRate = aprPct / 100 / 12;
  const firstMonthInterest = balance * monthlyRate;
  if (monthlyPayment <= firstMonthInterest) {
    return {
      error: `Monthly payment must exceed first-month interest (${fmtCurrency(firstMonthInterest)}) to reduce the balance.`,
      rows: [] as PayoffRow[],
      totalInterest: 0,
      totalPaid: 0,
      months: 0,
    };
  }

  let remaining = balance;
  let totalInterest = 0;
  let totalPaid = 0;
  const rows: PayoffRow[] = [];
  const MAX_MONTHS = 600;

  for (let month = 1; month <= MAX_MONTHS && remaining > 0.005; month++) {
    const interest = remaining * monthlyRate;
    let payment = monthlyPayment;
    let principal = payment - interest;
    if (principal >= remaining) {
      principal = remaining;
      payment = principal + interest;
      remaining = 0;
    } else {
      remaining -= principal;
    }
    totalInterest += interest;
    totalPaid += payment;
    rows.push({ month, payment, interest, principal, balance: remaining });
  }

  if (remaining > 0.01) {
    return {
      error: 'Payoff exceeds 50 years (600 months). Increase your monthly payment.',
      rows: [] as PayoffRow[],
      totalInterest: 0,
      totalPaid: 0,
      months: 0,
    };
  }

  return {
    error: null,
    rows,
    totalInterest,
    totalPaid,
    months: rows.length,
  };
}

function formatPayoffDate(monthsAhead: number): string {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + monthsAhead);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export const CreditCardPayoffTool: React.FC = () => {
  const [balanceStr, setBalanceStr] = useState<string>('50000');
  const [aprStr, setAprStr] = useState<string>('24');
  const [paymentStr, setPaymentStr] = useState<string>('3000');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const balance = parseFloat(balanceStr);
    const apr = parseFloat(aprStr);
    const payment = parseFloat(paymentStr);

    if (!Number.isFinite(balance) || balance <= 0) {
      return { error: 'Enter a credit card balance greater than 0.' };
    }
    if (!Number.isFinite(apr) || apr < 0 || apr > 120) {
      return { error: 'Enter a valid annual APR % between 0 and 120.' };
    }
    if (!Number.isFinite(payment) || payment <= 0) {
      return { error: 'Enter a monthly payment greater than 0.' };
    }

    const base = simulatePayoff(balance, apr, payment);
    if (base.error) return { error: base.error };

    const extra = simulatePayoff(balance, apr, payment + 500);
    const monthsSaved = extra.error ? 0 : Math.max(0, base.months - extra.months);
    const interestSaved = extra.error ? 0 : Math.max(0, base.totalInterest - extra.totalInterest);

    return {
      error: null,
      balance,
      apr,
      payment,
      base,
      extra,
      payoffDate: formatPayoffDate(base.months),
      extraPayoffDate: extra.error ? '—' : formatPayoffDate(extra.months),
      monthsSaved,
      interestSaved,
    };
  }, [balanceStr, aprStr, paymentStr]);

  const summaryText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Credit Card Payoff Plan',
      '=======================',
      `Balance: ${fmtCurrency(calc.balance)} | APR: ${calc.apr}% | Monthly Payment: ${fmtCurrency(calc.payment)}`,
      `Months to Payoff: ${calc.base.months} months (${(calc.base.months / 12).toFixed(1)} yrs)`,
      `Estimated Payoff Date: ${calc.payoffDate}`,
      `Total Interest Paid: ${fmtCurrency(calc.base.totalInterest)}`,
      `Total Amount Paid: ${fmtCurrency(calc.base.totalPaid)}`,
      '',
      'Extra Payment Effect (+500 / month):',
      `- New Payoff Time: ${calc.extra.months} months (${calc.extraPayoffDate})`,
      `- Time Saved: ${calc.monthsSaved} months`,
      `- Interest Saved: ${fmtCurrency(calc.interestSaved)}`,
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!summaryText) return;
    if (await copyTextToClipboard(summaryText)) setCopied(true);
  };

  const handleDownloadCsv = () => {
    if (calc.error) return;
    const rows: Array<Array<string | number>> = [
      ['Month', 'Payment', 'Principal Paid', 'Interest Paid', 'Remaining Balance'],
      ...calc.base.rows.map((r) => [
        r.month,
        r.payment.toFixed(2),
        r.principal.toFixed(2),
        r.interest.toFixed(2),
        r.balance.toFixed(2),
      ]),
    ];
    downloadCsvFile('credit-card-payoff-schedule.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-indigo-600" />
            Credit Card Payoff &amp; Extra Payment Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Calculate exact months to zero balance, total interest, payoff date, +500/month extra payment savings, and full monthly amortization table.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="cc-bal" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Card Balance
            </label>
            <input
              id="cc-bal"
              type="number"
              step="any"
              value={balanceStr}
              onChange={(e) => {
                setBalanceStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="cc-apr" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Annual APR (%)
            </label>
            <input
              id="cc-apr"
              type="number"
              step="0.1"
              value={aprStr}
              onChange={(e) => {
                setAprStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="cc-pay" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Monthly Payment
            </label>
            <input
              id="cc-pay"
              type="number"
              step="any"
              value={paymentStr}
              onChange={(e) => {
                setPaymentStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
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
                <p className="text-xs font-bold uppercase text-indigo-700">Months to Payoff</p>
                <p className="text-3xl font-extrabold text-indigo-950" data-testid="cc-months">
                  {calc.base.months} mo
                </p>
                <p className="text-xs text-indigo-800">Payoff Date: {calc.payoffDate}</p>
              </div>
              <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
                <p className="text-xs font-bold uppercase text-rose-700">Total Interest</p>
                <p className="text-3xl font-extrabold text-rose-950" data-testid="cc-interest">
                  {fmtCurrency(calc.base.totalInterest)}
                </p>
                <p className="text-xs text-rose-800">Total Paid: {fmtCurrency(calc.base.totalPaid)}</p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-bold uppercase text-emerald-700">Pay +500 / Month Effect</p>
                <p className="text-xl font-extrabold text-emerald-950">
                  Save {calc.monthsSaved} mo &amp; {fmtCurrency(calc.interestSaved)}
                </p>
                <p className="text-xs text-emerald-800">
                  Done in {calc.extra.months} mo ({calc.extraPayoffDate})
                </p>
              </div>
            </div>

            <div className="overflow-x-auto max-h-80 overflow-y-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase sticky top-0">
                  <tr>
                    <th className="px-3 py-2.5 font-bold">Month</th>
                    <th className="px-3 py-2.5 font-bold">Payment</th>
                    <th className="px-3 py-2.5 font-bold">Principal</th>
                    <th className="px-3 py-2.5 font-bold">Interest</th>
                    <th className="px-3 py-2.5 font-bold">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white font-mono">
                  {calc.base.rows.map((r) => (
                    <tr key={r.month} className="text-slate-700">
                      <td className="px-3 py-2 font-bold text-slate-900">{r.month}</td>
                      <td className="px-3 py-2">{fmtCurrency(r.payment)}</td>
                      <td className="px-3 py-2 text-emerald-700">{fmtCurrency(r.principal)}</td>
                      <td className="px-3 py-2 text-rose-700">{fmtCurrency(r.interest)}</td>
                      <td className="px-3 py-2 font-bold text-slate-900">{fmtCurrency(r.balance)}</td>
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
                {copied ? 'Copied Summary' : 'Copy Summary'}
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
        )}
      </div>
    </div>
  );
};
