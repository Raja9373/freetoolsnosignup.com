import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, ShieldCheck } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadCsvFile,
  fmtCurrency,
} from './finance44Export';

interface EpfYearRow {
  year: number;
  openingBalance: number;
  employeeYear: number;
  employerYear: number;
  interestYear: number;
  closingBalance: number;
}

export const EpfCalculatorTool: React.FC = () => {
  const [basicStr, setBasicStr] = useState<string>('40000');
  const [empPctStr, setEmpPctStr] = useState<string>('12');
  const [emprPctStr, setEmprPctStr] = useState<string>('12');
  const [rateStr, setRateStr] = useState<string>('8.25');
  const [yearsStr, setYearsStr] = useState<string>('15');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const basic = parseFloat(basicStr);
    const empPct = parseFloat(empPctStr);
    const emprPct = parseFloat(emprPctStr);
    const annualRate = parseFloat(rateStr);
    const years = Math.round(parseFloat(yearsStr));

    if (!Number.isFinite(basic) || basic <= 0) return { error: 'Enter monthly basic salary greater than 0.' };
    if (!Number.isFinite(empPct) || empPct < 0 || empPct > 100) return { error: 'Employee % must be between 0 and 100.' };
    if (!Number.isFinite(emprPct) || emprPct < 0 || emprPct > 100) return { error: 'Employer % must be between 0 and 100.' };
    if (!Number.isFinite(annualRate) || annualRate < 0 || annualRate > 25) return { error: 'Interest rate % must be between 0 and 25.' };
    if (!Number.isFinite(years) || years < 1 || years > 45) return { error: 'Enter investment tenure between 1 and 45 years.' };

    const monthlyEmp = basic * (empPct / 100);
    const monthlyEmpr = basic * (emprPct / 100);
    const monthlyRate = annualRate / 100 / 12;

    let balance = 0;
    let totalEmployee = 0;
    let totalEmployer = 0;
    let totalInterest = 0;
    const rows: EpfYearRow[] = [];

    for (let y = 1; y <= years; y++) {
      const openingBalance = balance;
      let yearInterest = 0;
      let running = openingBalance;

      // EPF accrues monthly interest on monthly running balance and credits annually
      for (let m = 1; m <= 12; m++) {
        running += monthlyEmp + monthlyEmpr;
        yearInterest += running * monthlyRate;
      }

      const employeeYear = monthlyEmp * 12;
      const employerYear = monthlyEmpr * 12;
      balance = running + yearInterest;
      totalEmployee += employeeYear;
      totalEmployer += employerYear;
      totalInterest += yearInterest;

      rows.push({
        year: y,
        openingBalance,
        employeeYear,
        employerYear,
        interestYear: yearInterest,
        closingBalance: balance,
      });
    }

    return {
      error: null,
      basic,
      empPct,
      emprPct,
      annualRate,
      years,
      monthlyEmp,
      monthlyEmpr,
      maturity: balance,
      totalEmployee,
      totalEmployer,
      totalInterest,
      rows,
    };
  }, [basicStr, empPctStr, emprPctStr, rateStr, yearsStr]);

  const summaryText = useMemo(() => {
    if (calc.error) return '';
    return [
      'EPF Maturity & Corpus Report',
      '============================',
      `Monthly Basic Salary: ${fmtCurrency(calc.basic)}`,
      `Employee Contribution (${calc.empPct}%): ${fmtCurrency(calc.monthlyEmp)} / month`,
      `Employer Contribution (${calc.emprPct}%): ${fmtCurrency(calc.monthlyEmpr)} / month`,
      `Annual EPF Interest Rate: ${calc.annualRate}% | Tenure: ${calc.years} years`,
      '',
      `Total Employee Contribution: ${fmtCurrency(calc.totalEmployee)}`,
      `Total Employer Contribution: ${fmtCurrency(calc.totalEmployer)}`,
      `Total Interest Earned: ${fmtCurrency(calc.totalInterest)}`,
      `Projected EPF Maturity Corpus: ${fmtCurrency(calc.maturity)}`,
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!summaryText) return;
    if (await copyTextToClipboard(summaryText)) setCopied(true);
  };

  const handleDownloadCsv = () => {
    if (calc.error) return;
    const rows: Array<Array<string | number>> = [
      ['Year', 'Opening Balance', 'Employee Contrib', 'Employer Contrib', 'Annual Interest', 'Closing Balance'],
      ...calc.rows.map((r) => [
        r.year,
        r.openingBalance.toFixed(2),
        r.employeeYear.toFixed(2),
        r.employerYear.toFixed(2),
        r.interestYear.toFixed(2),
        r.closingBalance.toFixed(2),
      ]),
    ];
    downloadCsvFile('epf-maturity-schedule.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            EPF Calculator (Monthly Accrual &amp; Annual Interest Credit)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Project Employee Provident Fund corpus with editable Employee (12%), Employer (12%), and Interest Rate (8.25% default) plus year-wise table.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
          <div>
            <label htmlFor="epf-basic" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Basic Salary / mo
            </label>
            <input
              id="epf-basic"
              type="number"
              step="any"
              value={basicStr}
              onChange={(e) => {
                setBasicStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="epf-emp" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Employee (%)
            </label>
            <input
              id="epf-emp"
              type="number"
              step="0.5"
              value={empPctStr}
              onChange={(e) => {
                setEmpPctStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="epf-empr" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Employer (%)
            </label>
            <input
              id="epf-empr"
              type="number"
              step="0.5"
              value={emprPctStr}
              onChange={(e) => {
                setEmprPctStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="epf-rate" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Interest (% p.a.)
            </label>
            <input
              id="epf-rate"
              type="number"
              step="0.05"
              value={rateStr}
              onChange={(e) => {
                setRateStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="epf-yrs" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Years
            </label>
            <input
              id="epf-yrs"
              type="number"
              min="1"
              max="45"
              value={yearsStr}
              onChange={(e) => {
                setYearsStr(e.target.value);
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
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-bold uppercase text-emerald-700">EPF Maturity</p>
                <p className="text-2xl font-extrabold text-emerald-950" data-testid="epf-maturity">
                  {fmtCurrency(calc.maturity)}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-600">Employee Total</p>
                <p className="text-2xl font-extrabold text-slate-900" data-testid="epf-emp-total">
                  {fmtCurrency(calc.totalEmployee)}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-600">Employer Total</p>
                <p className="text-2xl font-extrabold text-slate-900" data-testid="epf-empr-total">
                  {fmtCurrency(calc.totalEmployer)}
                </p>
              </div>
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-bold uppercase text-indigo-700">Total Interest</p>
                <p className="text-2xl font-extrabold text-indigo-950" data-testid="epf-interest">
                  {fmtCurrency(calc.totalInterest)}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto max-h-80 overflow-y-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase sticky top-0">
                  <tr>
                    <th className="px-3 py-2.5 font-bold">Year</th>
                    <th className="px-3 py-2.5 font-bold">Opening</th>
                    <th className="px-3 py-2.5 font-bold">Employee</th>
                    <th className="px-3 py-2.5 font-bold">Employer</th>
                    <th className="px-3 py-2.5 font-bold">Interest</th>
                    <th className="px-3 py-2.5 font-bold">Closing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white font-mono">
                  {calc.rows.map((r) => (
                    <tr key={r.year} className="text-slate-700">
                      <td className="px-3 py-2 font-bold text-slate-900">{r.year}</td>
                      <td className="px-3 py-2">{fmtCurrency(r.openingBalance)}</td>
                      <td className="px-3 py-2">{fmtCurrency(r.employeeYear)}</td>
                      <td className="px-3 py-2">{fmtCurrency(r.employerYear)}</td>
                      <td className="px-3 py-2 text-indigo-700">{fmtCurrency(r.interestYear)}</td>
                      <td className="px-3 py-2 font-bold text-emerald-800">{fmtCurrency(r.closingBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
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
