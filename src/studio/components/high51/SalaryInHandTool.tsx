import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Wallet } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high51Export';

function fmtInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export const SalaryInHandTool: React.FC = () => {
  const [annualCtc, setAnnualCtc] = useState<number>(1200000);
  const [employeePfPct, setEmployeePfPct] = useState<number>(6);
  const [employerPfPct, setEmployerPfPct] = useState<number>(6);
  const [effectiveTaxPct, setEffectiveTaxPct] = useState<number>(10);
  const [profTaxMonthly, setProfTaxMonthly] = useState<number>(200);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const ctc = Math.max(0, Number.isFinite(annualCtc) ? annualCtc : 0);
    const empPfRate = Math.max(0, Math.min(30, Number.isFinite(employeePfPct) ? employeePfPct : 0));
    const erPfRate = Math.max(0, Math.min(30, Number.isFinite(employerPfPct) ? employerPfPct : 0));
    const taxRate = Math.max(0, Math.min(50, Number.isFinite(effectiveTaxPct) ? effectiveTaxPct : 0));
    const ptMonthly = Math.max(0, Number.isFinite(profTaxMonthly) ? profTaxMonthly : 0);

    const annualEmployerPf = (ctc * erPfRate) / 100;
    const annualEmployeePf = (ctc * empPfRate) / 100;
    const grossSalaryAnnual = Math.max(0, ctc - annualEmployerPf);
    const annualTax = (grossSalaryAnnual * taxRate) / 100;
    const annualProfTax = ptMonthly * 12;

    const totalDeductionsAnnual = annualEmployerPf + annualEmployeePf + annualTax + annualProfTax;
    const netInHandAnnual = Math.max(0, ctc - totalDeductionsAnnual);
    const netInHandMonthly = netInHandAnnual / 12;

    return {
      ctc,
      grossSalaryAnnual,
      grossMonthly: grossSalaryAnnual / 12,
      annualEmployerPf,
      annualEmployeePf,
      annualTax,
      annualProfTax,
      totalDeductionsAnnual,
      netInHandAnnual,
      netInHandMonthly,
      takeHomePct: ctc > 0 ? (netInHandAnnual / ctc) * 100 : 0,
    };
  }, [annualCtc, employeePfPct, employerPfPct, effectiveTaxPct, profTaxMonthly]);

  const buildReport = () =>
    [
      'CTC to In-Hand Salary Breakdown',
      `Annual CTC: ${fmtInr(calc.ctc)}`,
      `Net Monthly In-Hand: ${fmtInr(calc.netInHandMonthly)}`,
      `Net Annual In-Hand: ${fmtInr(calc.netInHandAnnual)} (${calc.takeHomePct.toFixed(1)}% of CTC)`,
      '',
      'Annual Deductions Breakdown:',
      `- Employer PF (${employerPfPct}% of CTC): ${fmtInr(calc.annualEmployerPf)}`,
      `- Employee PF (${employeePfPct}% of CTC): ${fmtInr(calc.annualEmployeePf)}`,
      `- Income Tax (${effectiveTaxPct}% on Gross): ${fmtInr(calc.annualTax)}`,
      `- Professional Tax (₹${profTaxMonthly}/mo × 12): ${fmtInr(calc.annualProfTax)}`,
      `Total Deductions / Year: ${fmtInr(calc.totalDeductionsAnnual)}`,
    ].join('\n');

  const handleCopy = async () => {
    if (await copyTextToClipboard(buildReport())) setCopied(true);
  };

  const handleDownload = () => {
    downloadTextFile('in-hand-salary-breakdown.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Wallet className="w-5 h-5 text-indigo-600" />
            CTC to In-Hand Salary Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter your Annual CTC and editable PF %, effective tax slab %, and professional tax to compute exact monthly take-home pay.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2">
            <label htmlFor="sih-ctc" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Annual CTC (₹)
            </label>
            <input
              id="sih-ctc"
              type="number"
              min={0}
              step={25000}
              value={annualCtc}
              onChange={(e) => {
                setAnnualCtc(Number(e.target.value));
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="sih-epf" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Employee PF (%)
            </label>
            <input
              id="sih-epf"
              type="number"
              min={0}
              max={30}
              step={0.5}
              value={employeePfPct}
              onChange={(e) => {
                setEmployeePfPct(Number(e.target.value));
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="sih-erpf" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Employer PF (%)
            </label>
            <input
              id="sih-erpf"
              type="number"
              min={0}
              max={30}
              step={0.5}
              value={employerPfPct}
              onChange={(e) => {
                setEmployerPfPct(Number(e.target.value));
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="sih-tax" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Eff. Tax Slab (%)
            </label>
            <input
              id="sih-tax"
              type="number"
              min={0}
              max={50}
              step={0.5}
              value={effectiveTaxPct}
              onChange={(e) => {
                setEffectiveTaxPct(Number(e.target.value));
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="max-w-xs">
          <label htmlFor="sih-pt" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Professional Tax (Monthly ₹)
          </label>
          <input
            id="sih-pt"
            type="number"
            min={0}
            step={50}
            value={profTaxMonthly}
            onChange={(e) => {
              setProfTaxMonthly(Number(e.target.value));
              setCopied(false);
            }}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-[11px] font-semibold uppercase text-emerald-700">Monthly In-Hand Salary</p>
            <p className="mt-1 text-2xl font-black font-mono text-emerald-950" data-testid="sih-monthly">
              {fmtInr(calc.netInHandMonthly)}
            </p>
          </div>
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
            <p className="text-[11px] font-semibold uppercase text-indigo-700">Annual In-Hand</p>
            <p className="mt-1 text-2xl font-black font-mono text-indigo-950" data-testid="sih-annual">
              {fmtInr(calc.netInHandAnnual)}
            </p>
            <p className="text-[11px] text-indigo-700">{calc.takeHomePct.toFixed(1)}% of CTC</p>
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4">
            <p className="text-[11px] font-semibold uppercase text-rose-700">Total Annual Deductions</p>
            <p className="mt-1 text-2xl font-black font-mono text-rose-900">
              {fmtInr(calc.totalDeductionsAnnual)}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs" data-testid="sih-table">
            <thead className="bg-slate-100 text-slate-700 uppercase">
              <tr>
                <th className="px-3 py-2 font-bold">Component</th>
                <th className="px-3 py-2 font-bold text-right">Monthly</th>
                <th className="px-3 py-2 font-bold text-right">Annual</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white font-mono">
              <tr>
                <td className="px-3 py-2 font-sans font-semibold text-slate-900">Gross Salary (CTC - Employer PF)</td>
                <td className="px-3 py-2 text-right">{fmtInr(calc.grossMonthly)}</td>
                <td className="px-3 py-2 text-right">{fmtInr(calc.grossSalaryAnnual)}</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-sans text-slate-700">Employer PF ({employerPfPct}%)</td>
                <td className="px-3 py-2 text-right text-rose-700">-{fmtInr(calc.annualEmployerPf / 12)}</td>
                <td className="px-3 py-2 text-right text-rose-700">-{fmtInr(calc.annualEmployerPf)}</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-sans text-slate-700">Employee PF ({employeePfPct}%)</td>
                <td className="px-3 py-2 text-right text-rose-700">-{fmtInr(calc.annualEmployeePf / 12)}</td>
                <td className="px-3 py-2 text-right text-rose-700">-{fmtInr(calc.annualEmployeePf)}</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-sans text-slate-700">Estimated Income Tax ({effectiveTaxPct}%)</td>
                <td className="px-3 py-2 text-right text-rose-700">-{fmtInr(calc.annualTax / 12)}</td>
                <td className="px-3 py-2 text-right text-rose-700">-{fmtInr(calc.annualTax)}</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-sans text-slate-700">Professional Tax</td>
                <td className="px-3 py-2 text-right text-rose-700">-{fmtInr(profTaxMonthly)}</td>
                <td className="px-3 py-2 text-right text-rose-700">-{fmtInr(calc.annualProfTax)}</td>
              </tr>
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
            {copied ? 'Copied Breakdown' : 'Copy Breakdown'}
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
    </div>
  );
};
