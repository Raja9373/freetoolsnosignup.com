import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Home } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadCsvFile,
  fmtCurrency,
} from './finance44Export';

interface YearlyRow {
  year: number;
  annualRent: number;
  cumRent: number;
  cumBuyOutflow: number;
  remainingLoan: number;
  netBuyCost: number;
}

export const RentVsBuyTool: React.FC = () => {
  const [monthlyRentStr, setMonthlyRentStr] = useState<string>('25000');
  const [rentIncStr, setRentIncStr] = useState<string>('5');
  const [homePriceStr, setHomePriceStr] = useState<string>('5000000');
  const [downStr, setDownStr] = useState<string>('1000000');
  const [loanRateStr, setLoanRateStr] = useState<string>('8.5');
  const [yearsStr, setYearsStr] = useState<string>('15');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const monthlyRent = parseFloat(monthlyRentStr);
    const rentInc = parseFloat(rentIncStr);
    const homePrice = parseFloat(homePriceStr);
    const down = parseFloat(downStr);
    const loanRate = parseFloat(loanRateStr);
    const loanYears = Math.round(parseFloat(yearsStr));

    if (!Number.isFinite(monthlyRent) || monthlyRent <= 0) return { error: 'Enter monthly rent greater than 0.' };
    if (!Number.isFinite(rentInc) || rentInc < 0 || rentInc > 30) return { error: 'Enter annual rent increase between 0% and 30%.' };
    if (!Number.isFinite(homePrice) || homePrice <= 0) return { error: 'Enter home price greater than 0.' };
    if (!Number.isFinite(down) || down < 0 || down > homePrice) return { error: 'Down payment must be between 0 and Home Price.' };
    if (!Number.isFinite(loanRate) || loanRate < 0 || loanRate > 30) return { error: 'Enter loan interest rate between 0% and 30%.' };
    if (!Number.isFinite(loanYears) || loanYears < 1 || loanYears > 40) return { error: 'Enter loan tenure between 1 and 40 years.' };

    const principal = homePrice - down;
    const r = loanRate / 100 / 12;
    const totalMonths = loanYears * 12;
    const emi =
      principal === 0
        ? 0
        : r === 0
          ? principal / totalMonths
          : (principal * r * Math.pow(1 + r, totalMonths)) / (Math.pow(1 + r, totalMonths) - 1);

    const horizon = Math.max(15, loanYears);
    const rows: YearlyRow[] = [];
    let cumRent = 0;
    let cumBuyOutflow = down;
    let remainingLoan = principal;
    let breakevenYear: number | null = null;

    for (let y = 1; y <= horizon; y++) {
      const annualRent = monthlyRent * 12 * Math.pow(1 + rentInc / 100, y - 1);
      cumRent += annualRent;

      if (y <= loanYears && principal > 0) {
        for (let m = 0; m < 12; m++) {
          const interest = remainingLoan * r;
          const principalPaid = Math.min(remainingLoan, emi - interest);
          remainingLoan = Math.max(0, remainingLoan - principalPaid);
          cumBuyOutflow += emi;
        }
      }

      // Net buy cost = total cash spent minus home equity retained (homePrice - remainingLoan)
      const equity = Math.max(0, homePrice - remainingLoan);
      const netBuyCost = cumBuyOutflow - equity;

      if (breakevenYear === null && cumRent >= netBuyCost) {
        breakevenYear = y;
      }

      rows.push({
        year: y,
        annualRent,
        cumRent,
        cumBuyOutflow,
        remainingLoan,
        netBuyCost,
      });
    }

    const milestones = [5, 10, 15].map((yr) => rows[yr - 1]).filter(Boolean);

    return {
      error: null,
      monthlyRent,
      rentInc,
      homePrice,
      down,
      loanRate,
      loanYears,
      principal,
      emi,
      rows,
      milestones,
      breakevenYear,
    };
  }, [monthlyRentStr, rentIncStr, homePriceStr, downStr, loanRateStr, yearsStr]);

  const summaryText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Rent vs Buy Comparison Report',
      '=============================',
      `Monthly Rent: ${fmtCurrency(calc.monthlyRent)} (+${calc.rentInc}%/yr)`,
      `Home Price: ${fmtCurrency(calc.homePrice)} | Down: ${fmtCurrency(calc.down)} | Loan: ${fmtCurrency(calc.principal)}`,
      `Loan Rate: ${calc.loanRate}% for ${calc.loanYears} yrs -> Monthly EMI: ${fmtCurrency(calc.emi)}`,
      `Net Cost Breakeven Year: ${calc.breakevenYear ? `Year ${calc.breakevenYear}` : 'Beyond horizon'}`,
      '',
      '5 / 10 / 15 Year Summary:',
      ...calc.milestones.map(
        (m) =>
          `- Year ${m.year}: Cumulative Rent = ${fmtCurrency(m.cumRent)} | Buy Cash Outflow = ${fmtCurrency(m.cumBuyOutflow)} | Net Buy Cost (after equity) = ${fmtCurrency(m.netBuyCost)}`,
      ),
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!summaryText) return;
    if (await copyTextToClipboard(summaryText)) setCopied(true);
  };

  const handleDownloadCsv = () => {
    if (calc.error) return;
    const csvRows: Array<Array<string | number>> = [
      ['Year', 'Annual Rent', 'Cumulative Rent', 'Buy Cash Outflow', 'Remaining Loan', 'Net Buy Cost (After Equity)'],
      ...calc.rows.map((r) => [
        r.year,
        r.annualRent.toFixed(2),
        r.cumRent.toFixed(2),
        r.cumBuyOutflow.toFixed(2),
        r.remainingLoan.toFixed(2),
        r.netBuyCost.toFixed(2),
      ]),
    ];
    downloadCsvFile('rent-vs-buy-comparison.csv', csvRows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Home className="w-5 h-5 text-indigo-600" />
            Rent vs Buy Cost Comparison (5 / 10 / 15 Year)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare compounding rental outflows against home loan EMI, remaining principal, home equity, and net breakeven year.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          <div>
            <label htmlFor="rvb-rent" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Monthly Rent
            </label>
            <input
              id="rvb-rent"
              type="number"
              step="any"
              value={monthlyRentStr}
              onChange={(e) => {
                setMonthlyRentStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="rvb-inc" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Rent Increase (% / yr)
            </label>
            <input
              id="rvb-inc"
              type="number"
              step="0.5"
              value={rentIncStr}
              onChange={(e) => {
                setRentIncStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="rvb-price" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Home Price
            </label>
            <input
              id="rvb-price"
              type="number"
              step="any"
              value={homePriceStr}
              onChange={(e) => {
                setHomePriceStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="rvb-down" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Down Payment
            </label>
            <input
              id="rvb-down"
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
            <label htmlFor="rvb-rate" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Loan Rate (% p.a.)
            </label>
            <input
              id="rvb-rate"
              type="number"
              step="0.1"
              value={loanRateStr}
              onChange={(e) => {
                setLoanRateStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="rvb-yrs" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Loan Tenure (Years)
            </label>
            <input
              id="rvb-yrs"
              type="number"
              min="1"
              max="40"
              value={yearsStr}
              onChange={(e) => {
                setYearsStr(e.target.value);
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-bold uppercase text-indigo-700">Estimated Monthly EMI</p>
                <p className="text-3xl font-extrabold text-indigo-950" data-testid="rvb-emi">
                  {fmtCurrency(calc.emi)}
                </p>
                <p className="text-xs text-indigo-800">
                  Loan Principal: {fmtCurrency(calc.principal)} @ {calc.loanRate}%
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-bold uppercase text-emerald-700">Breakeven Year (Net Cost)</p>
                <p className="text-3xl font-extrabold text-emerald-950" data-testid="rvb-breakeven">
                  {calc.breakevenYear ? `Year ${calc.breakevenYear}` : 'Beyond Horizon'}
                </p>
                <p className="text-xs text-emerald-800">
                  First year cumulative rent equals or exceeds net buy cost (cash spent minus home equity)
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-2.5 font-bold">Milestone</th>
                    <th className="px-4 py-2.5 font-bold">Cumulative Rent</th>
                    <th className="px-4 py-2.5 font-bold">Buy Cash Outflow</th>
                    <th className="px-4 py-2.5 font-bold">Net Buy Cost (After Equity)</th>
                    <th className="px-4 py-2.5 font-bold">Lower Net Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white font-mono">
                  {calc.milestones.map((m) => {
                    const buyWins = m.netBuyCost < m.cumRent;
                    return (
                      <tr key={m.year} className="text-slate-700">
                        <td className="px-4 py-2.5 font-sans font-bold text-slate-900">{m.year} Years</td>
                        <td className="px-4 py-2.5">{fmtCurrency(m.cumRent)}</td>
                        <td className="px-4 py-2.5">{fmtCurrency(m.cumBuyOutflow)}</td>
                        <td className="px-4 py-2.5 font-bold text-slate-900">{fmtCurrency(m.netBuyCost)}</td>
                        <td className="px-4 py-2.5 font-sans font-bold">
                          <span className={buyWins ? 'text-emerald-700' : 'text-indigo-700'}>
                            {buyWins ? 'Buying' : 'Renting'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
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
                {copied ? 'Copied Report' : 'Copy Report'}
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
