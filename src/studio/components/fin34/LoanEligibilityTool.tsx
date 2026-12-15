import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Info, Landmark } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, fmtMoney } from './fin34Export';

export const LoanEligibilityTool: React.FC = () => {
  const [monthlyIncome, setMonthlyIncome] = useState<number>(8000);
  const [existingEmi, setExistingEmi] = useState<number>(500);
  const [tenureYears, setTenureYears] = useState<number>(20);
  const [annualRate, setAnnualRate] = useState<number>(8.5);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const inc = Math.max(0, Number.isFinite(monthlyIncome) ? monthlyIncome : 0);
    const existing = Math.max(0, Number.isFinite(existingEmi) ? existingEmi : 0);
    const years = Math.max(1, Math.min(40, Number.isFinite(tenureYears) ? tenureYears : 1));
    const ratePct = Math.max(0, Number.isFinite(annualRate) ? annualRate : 0);

    const maxAllowedObligation = inc * 0.5;
    const maxEmi = Math.max(0, maxAllowedObligation - existing);
    const months = Math.round(years * 12);
    const r = ratePct / 12 / 100;

    let maxLoan = 0;
    if (maxEmi > 0) {
      if (r === 0) {
        maxLoan = maxEmi * months;
      } else {
        const factor = Math.pow(1 + r, months);
        maxLoan = maxEmi * ((factor - 1) / (r * factor));
      }
    }

    const totalRepayment = maxEmi * months;
    const totalInterest = Math.max(0, totalRepayment - maxLoan);

    return { inc, existing, years, months, ratePct, maxEmi, maxLoan, totalRepayment, totalInterest };
  }, [monthlyIncome, existingEmi, tenureYears, annualRate]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const buildReport = () =>
    [
      'LOAN ELIGIBILITY ESTIMATE REPORT (ESTIMATE ONLY)',
      `Monthly Income: ${fmtMoney(calc.inc)}`,
      `Existing Monthly EMIs: ${fmtMoney(calc.existing)}`,
      `Tenure: ${calc.years} years (${calc.months} months) | Annual Interest Rate: ${calc.ratePct}%`,
      `Max Eligible Monthly EMI (50% income - existing EMI): ${fmtMoney(calc.maxEmi)}`,
      `Estimated Eligible Loan Amount: ${fmtMoney(calc.maxLoan)}`,
      `Estimated Total Interest: ${fmtMoney(calc.totalInterest)}`,
      `Estimated Total Repayment: ${fmtMoney(calc.totalRepayment)}`,
      'Disclaimer: Estimate only based on standard 50% fixed-obligation-to-income ratio; lender approval varies.',
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile('loan-eligibility-estimate.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Loan Eligibility Estimator (50% FOIR Rule)</h2>
              <p className="text-xs text-slate-500">Calculates Max EMI (50% income − existing EMIs) and eligible principal via EMI formula</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Estimate'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .txt
            </button>
          </div>
        </div>

        <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
          <Info className="h-4 w-4 shrink-0 text-amber-700" />
          Estimate Only: Actual loan eligibility depends on credit score, lender FOIR policy, and property/income verification.
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="le-income" className="mb-1.5 block text-xs font-semibold text-slate-700">Monthly Income ($)</label>
            <input
              id="le-income"
              type="number"
              min={0}
              value={monthlyIncome}
              onChange={(e) => setMonthlyIncome(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="le-existing" className="mb-1.5 block text-xs font-semibold text-slate-700">Existing Monthly EMIs ($)</label>
            <input
              id="le-existing"
              type="number"
              min={0}
              value={existingEmi}
              onChange={(e) => setExistingEmi(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="le-tenure" className="mb-1.5 block text-xs font-semibold text-slate-700">Tenure (Years)</label>
            <input
              id="le-tenure"
              type="number"
              min={1}
              max={40}
              value={tenureYears}
              onChange={(e) => setTenureYears(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="le-rate" className="mb-1.5 block text-xs font-semibold text-slate-700">Interest Rate (% p.a.)</label>
            <input
              id="le-rate"
              type="number"
              min={0}
              max={50}
              step="0.1"
              value={annualRate}
              onChange={(e) => setAnnualRate(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Estimated Eligible Loan</p>
            <p data-testid="le-max-loan" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {fmtMoney(calc.maxLoan)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">Estimate only</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Max Eligible Monthly EMI</p>
            <p data-testid="le-max-emi" className="mt-1 text-2xl font-extrabold text-[#16A34A]">
              {fmtMoney(calc.maxEmi)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">50% income − existing EMIs</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Total Interest Over {calc.years} Yrs</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0A1633]">{fmtMoney(calc.totalInterest)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
