import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, PiggyBank } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  fmtCurrency,
} from './finance44Export';

export const SavingsGoalTool: React.FC = () => {
  const [targetStr, setTargetStr] = useState<string>('500000');
  const [monthsStr, setMonthsStr] = useState<string>('36');
  const [currentStr, setCurrentStr] = useState<string>('100000');
  const [monthlyReturnStr, setMonthlyReturnStr] = useState<string>('0.6');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const target = parseFloat(targetStr);
    const months = Math.round(parseFloat(monthsStr));
    const current = parseFloat(currentStr);
    const monthlyPct = parseFloat(monthlyReturnStr);

    if (!Number.isFinite(target) || target <= 0) return { error: 'Enter a target goal amount greater than 0.' };
    if (!Number.isFinite(months) || months < 1 || months > 600) {
      return { error: 'Enter a timeline between 1 and 600 months.' };
    }
    if (!Number.isFinite(current) || current < 0) return { error: 'Current savings cannot be negative.' };
    if (!Number.isFinite(monthlyPct) || monthlyPct < 0 || monthlyPct > 20) {
      return { error: 'Enter a monthly return % between 0 and 20.' };
    }

    const r = monthlyPct / 100;
    const futureValueOfCurrent = current * Math.pow(1 + r, months);
    const remainingGap = Math.max(0, target - futureValueOfCurrent);

    let monthlyNeeded = 0;
    if (remainingGap > 0) {
      if (r === 0) {
        monthlyNeeded = remainingGap / months;
      } else {
        const annuityFactor = (Math.pow(1 + r, months) - 1) / r;
        monthlyNeeded = remainingGap / annuityFactor;
      }
    }

    const totalToSave = monthlyNeeded * months;
    const projectedFinal =
      futureValueOfCurrent +
      (r === 0 ? totalToSave : monthlyNeeded * ((Math.pow(1 + r, months) - 1) / r));
    const interestEarned = Math.max(0, projectedFinal - (current + totalToSave));
    const progressPct = Math.min(100, (current / target) * 100);

    return {
      error: null,
      target,
      months,
      current,
      monthlyPct,
      futureValueOfCurrent,
      monthlyNeeded,
      totalToSave,
      interestEarned,
      projectedFinal,
      progressPct,
    };
  }, [targetStr, monthsStr, currentStr, monthlyReturnStr]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Savings Goal Plan',
      '=================',
      `Target Goal: ${fmtCurrency(calc.target)}`,
      `Current Savings: ${fmtCurrency(calc.current)} (${calc.progressPct.toFixed(1)}% achieved)`,
      `Timeline: ${calc.months} months (${(calc.months / 12).toFixed(1)} years)`,
      `Monthly Return Rate: ${calc.monthlyPct}%`,
      '',
      `Monthly Contribution Needed: ${fmtCurrency(calc.monthlyNeeded)}`,
      `Total Future Contributions: ${fmtCurrency(calc.totalToSave)}`,
      `Total Interest Earned: ${fmtCurrency(calc.interestEarned)}`,
      `Projected Final Balance: ${fmtCurrency(calc.projectedFinal)}`,
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('savings-goal-plan.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <PiggyBank className="w-5 h-5 text-emerald-600" />
            Savings Goal &amp; Monthly Contribution Planner
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Calculate the exact monthly deposit needed to reach your savings target, factoring in current savings and monthly compound return.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="sg-target" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Target Amount
            </label>
            <input
              id="sg-target"
              type="number"
              step="any"
              value={targetStr}
              onChange={(e) => {
                setTargetStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="sg-months" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Months to Goal
            </label>
            <input
              id="sg-months"
              type="number"
              min="1"
              max="600"
              value={monthsStr}
              onChange={(e) => {
                setMonthsStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="sg-current" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Current Savings
            </label>
            <input
              id="sg-current"
              type="number"
              step="any"
              value={currentStr}
              onChange={(e) => {
                setCurrentStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="sg-rate" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Monthly Return (%)
            </label>
            <input
              id="sg-rate"
              type="number"
              step="0.05"
              value={monthlyReturnStr}
              onChange={(e) => {
                setMonthlyReturnStr(e.target.value);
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
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-bold uppercase text-emerald-700">Monthly Needed</p>
                <p className="text-3xl font-extrabold text-emerald-950" data-testid="sg-monthly">
                  {fmtCurrency(calc.monthlyNeeded)}
                </p>
                <p className="text-xs text-emerald-800">For {calc.months} months</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-600">Total To Save</p>
                <p className="text-3xl font-extrabold text-slate-900" data-testid="sg-total-save">
                  {fmtCurrency(calc.totalToSave)}
                </p>
                <p className="text-xs text-slate-500">New deposits over timeline</p>
              </div>
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-bold uppercase text-indigo-700">Interest Earned</p>
                <p className="text-3xl font-extrabold text-indigo-950" data-testid="sg-interest">
                  {fmtCurrency(calc.interestEarned)}
                </p>
                <p className="text-xs text-indigo-800">Final: {fmtCurrency(calc.projectedFinal)}</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Current Progress Toward Target</span>
                <span>{calc.progressPct.toFixed(1)}% ({fmtCurrency(calc.current)} / {fmtCurrency(calc.target)})</span>
              </div>
              <progress
                value={Math.round(calc.progressPct)}
                max={100}
                className="w-full h-3 rounded-lg accent-emerald-600"
              />
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Plan' : 'Copy Plan'}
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
