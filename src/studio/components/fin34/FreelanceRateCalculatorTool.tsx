import React, { useEffect, useMemo, useState } from 'react';
import { Briefcase, Check, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, fmtMoney } from './fin34Export';

export const FreelanceRateCalculatorTool: React.FC = () => {
  const [desiredSalary, setDesiredSalary] = useState<number>(80000);
  const [billableHoursYear, setBillableHoursYear] = useState<number>(1200);
  const [annualExpenses, setAnnualExpenses] = useState<number>(6000);
  const [taxPct, setTaxPct] = useState<number>(25);
  const [projectHours, setProjectHours] = useState<number>(40);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const salary = Math.max(0, Number.isFinite(desiredSalary) ? desiredSalary : 0);
    const hours = Math.max(1, Number.isFinite(billableHoursYear) ? billableHoursYear : 1);
    const expenses = Math.max(0, Number.isFinite(annualExpenses) ? annualExpenses : 0);
    const tax = Math.max(0, Math.min(80, Number.isFinite(taxPct) ? taxPct : 0));
    const projHrs = Math.max(0, Number.isFinite(projectHours) ? projectHours : 0);

    const netNeeded = salary + expenses;
    const grossNeeded = netNeeded / (1 - tax / 100);
    const taxReserve = grossNeeded - netNeeded;

    const hourlyRate = grossNeeded / hours;
    const dailyRate = hourlyRate * 8;
    const projectRate = hourlyRate * projHrs;

    return {
      salary,
      hours,
      expenses,
      tax,
      projHrs,
      netNeeded,
      grossNeeded,
      taxReserve,
      hourlyRate,
      dailyRate,
      projectRate,
    };
  }, [desiredSalary, billableHoursYear, annualExpenses, taxPct, projectHours]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const buildReport = () =>
    [
      'FREELANCE HOURLY & PROJECT RATE REPORT',
      `Desired Net Annual Take-Home: ${fmtMoney(calc.salary)}`,
      `Annual Business Expenses: ${fmtMoney(calc.expenses)}`,
      `Estimated Tax Reserve (${calc.tax}%): ${fmtMoney(calc.taxReserve)}`,
      `Required Gross Annual Billing: ${fmtMoney(calc.grossNeeded)}`,
      `Billable Hours / Year: ${calc.hours}`,
      '',
      `Minimum Hourly Rate: ${fmtMoney(calc.hourlyRate)}/hr`,
      `Day Rate (8 hrs): ${fmtMoney(calc.dailyRate)}/day`,
      `Sample Project Quote (${calc.projHrs} hrs): ${fmtMoney(calc.projectRate)}`,
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile('freelance-rate-breakdown.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Freelance Hourly, Daily &amp; Project Rate Calculator</h2>
              <p className="text-xs text-slate-500">Factors desired take-home pay, overhead expenses, tax reserve &amp; billable hours/year</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Breakdown'}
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <div>
            <label htmlFor="fr-salary" className="mb-1.5 block text-xs font-semibold text-slate-700">Desired Annual Salary ($)</label>
            <input
              id="fr-salary"
              type="number"
              min={0}
              value={desiredSalary}
              onChange={(e) => setDesiredSalary(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="fr-hours" className="mb-1.5 block text-xs font-semibold text-slate-700">Billable Hours / Year</label>
            <input
              id="fr-hours"
              type="number"
              min={1}
              value={billableHoursYear}
              onChange={(e) => setBillableHoursYear(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="fr-expenses" className="mb-1.5 block text-xs font-semibold text-slate-700">Annual Expenses ($)</label>
            <input
              id="fr-expenses"
              type="number"
              min={0}
              value={annualExpenses}
              onChange={(e) => setAnnualExpenses(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="fr-tax" className="mb-1.5 block text-xs font-semibold text-slate-700">Estimated Tax %</label>
            <input
              id="fr-tax"
              type="number"
              min={0}
              max={80}
              value={taxPct}
              onChange={(e) => setTaxPct(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="fr-proj-hrs" className="mb-1.5 block text-xs font-semibold text-slate-700">Project Scope (Hours)</label>
            <input
              id="fr-proj-hrs"
              type="number"
              min={0}
              value={projectHours}
              onChange={(e) => setProjectHours(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-[#0A1633]"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Hourly Rate</p>
            <p data-testid="fr-hourly" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {fmtMoney(calc.hourlyRate)}/hr
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Daily Rate (8 hrs)</p>
            <p data-testid="fr-daily" className="mt-1 text-2xl font-extrabold text-[#16A34A]">
              {fmtMoney(calc.dailyRate)}/day
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Project Rate ({calc.projHrs} hrs)</p>
            <p data-testid="fr-project" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {fmtMoney(calc.projectRate)}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Annual Revenue &amp; Tax Breakdown</h3>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between rounded-lg bg-[#FAF8F3] px-4 py-2.5">
            <span className="text-slate-600">Desired Annual Take-Home Salary</span>
            <span className="font-bold text-[#0A1633]">{fmtMoney(calc.salary)}</span>
          </div>
          <div className="flex justify-between rounded-lg bg-[#FAF8F3] px-4 py-2.5">
            <span className="text-slate-600">Annual Business Expenses &amp; Software</span>
            <span className="font-bold text-[#0A1633]">{fmtMoney(calc.expenses)}</span>
          </div>
          <div className="flex justify-between rounded-lg bg-[#FAF8F3] px-4 py-2.5">
            <span className="text-slate-600">Tax Reserve ({calc.tax}% of Gross Revenue)</span>
            <span className="font-bold text-amber-700">{fmtMoney(calc.taxReserve)}</span>
          </div>
          <div className="flex justify-between rounded-lg bg-[#0A1633] px-4 py-3 text-sm font-extrabold text-white">
            <span>Required Gross Annual Revenue ({calc.hours} hrs/yr)</span>
            <span className="text-[#E5C158]">{fmtMoney(calc.grossNeeded)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
