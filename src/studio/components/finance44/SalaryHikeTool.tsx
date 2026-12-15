import React, { useMemo, useState } from 'react';
import { Briefcase, Check, Copy, Download } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  fmtCurrency,
} from './finance44Export';

export const SalaryHikeTool: React.FC = () => {
  const [currentSalaryStr, setCurrentSalaryStr] = useState<string>('1200000');
  const [hikePctStr, setHikePctStr] = useState<string>('25');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const current = parseFloat(currentSalaryStr);
    const hikePct = parseFloat(hikePctStr);

    if (!Number.isFinite(current) || current <= 0) return { error: 'Enter current annual salary greater than 0.' };
    if (!Number.isFinite(hikePct) || hikePct < -90 || hikePct > 500) {
      return { error: 'Enter a hike percentage between -90% and 500%.' };
    }

    const yearlyIncrease = current * (hikePct / 100);
    const newSalary = current + yearlyIncrease;
    const monthlyIncrease = yearlyIncrease / 12;
    const currentMonthlyGross = current / 12;
    const newMonthlyGross = newSalary / 12;

    // 70% Rule In-Hand Estimate (clearly labeled approximation)
    const currentInHandMonthly = (current * 0.7) / 12;
    const newInHandMonthly = (newSalary * 0.7) / 12;
    const inHandMonthlyGain = newInHandMonthly - currentInHandMonthly;

    return {
      error: null,
      current,
      hikePct,
      yearlyIncrease,
      newSalary,
      monthlyIncrease,
      currentMonthlyGross,
      newMonthlyGross,
      currentInHandMonthly,
      newInHandMonthly,
      inHandMonthlyGain,
    };
  }, [currentSalaryStr, hikePctStr]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Salary Hike Calculation Report',
      '==============================',
      `Current Annual CTC: ${fmtCurrency(calc.current)} (${fmtCurrency(calc.currentMonthlyGross)}/mo gross)`,
      `Hike Percentage: ${calc.hikePct}%`,
      '',
      `New Annual CTC: ${fmtCurrency(calc.newSalary)} (${fmtCurrency(calc.newMonthlyGross)}/mo gross)`,
      `Yearly Increase: ${fmtCurrency(calc.yearlyIncrease)}`,
      `Monthly Gross Increase: ${fmtCurrency(calc.monthlyIncrease)}`,
      '',
      'Estimated Monthly In-Hand (70% Rule Approximation):',
      `- Current In-Hand Est.: ${fmtCurrency(calc.currentInHandMonthly)} / month`,
      `- New In-Hand Est.: ${fmtCurrency(calc.newInHandMonthly)} / month`,
      `- Monthly In-Hand Gain: ${fmtCurrency(calc.inHandMonthlyGain)} / month`,
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('salary-hike-estimate.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-600" />
            Salary Hike &amp; In-Hand Estimate Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compute your new annual CTC, monthly &amp; yearly gross raise, and estimated take-home pay using the 70% rule.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="hike-cur" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Current Annual Salary (CTC)
            </label>
            <input
              id="hike-cur"
              type="number"
              step="any"
              value={currentSalaryStr}
              onChange={(e) => {
                setCurrentSalaryStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="hike-pct" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Hike Percentage (%)
            </label>
            <input
              id="hike-pct"
              type="number"
              step="0.5"
              value={hikePctStr}
              onChange={(e) => {
                setHikePctStr(e.target.value);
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-bold uppercase text-indigo-700">New Annual Salary</p>
                <p className="text-2xl font-extrabold text-indigo-950" data-testid="hike-new">
                  {fmtCurrency(calc.newSalary)}
                </p>
                <p className="text-xs text-indigo-800">{fmtCurrency(calc.newMonthlyGross)} / mo gross</p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-bold uppercase text-emerald-700">Yearly Increase</p>
                <p className="text-2xl font-extrabold text-emerald-950" data-testid="hike-yearly">
                  +{fmtCurrency(calc.yearlyIncrease)}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-600">Monthly Increase</p>
                <p className="text-2xl font-extrabold text-slate-900" data-testid="hike-monthly">
                  +{fmtCurrency(calc.monthlyIncrease)}
                </p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
                <p className="text-xs font-bold uppercase text-amber-800">In-Hand Est. (70% Rule)</p>
                <p className="text-2xl font-extrabold text-amber-950" data-testid="hike-inhand">
                  {fmtCurrency(calc.newInHandMonthly)} / mo
                </p>
                <p className="text-xs text-amber-800">
                  +{fmtCurrency(calc.inHandMonthlyGain)} / mo vs before
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-500">
              * In-hand estimate uses a general 70% take-home approximation (actual take-home depends on tax slab, PF, gratuity, and variable bonus structure).
            </p>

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
