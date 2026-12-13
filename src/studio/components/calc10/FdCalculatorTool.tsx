import React, { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { calculateFd, FdCompounding } from '../../engines/calculatorBatch10Engine';

const fmtINR = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

const COMPOUNDING_OPTIONS: Array<{ value: FdCompounding; label: string }> = [
  { value: 'quarterly', label: 'Quarterly (Standard Bank FD)' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'half-yearly', label: 'Half-Yearly' },
  { value: 'yearly', label: 'Annually' },
  { value: 'simple', label: 'Simple Interest (Payout)' },
];

export const FdCalculatorTool: React.FC = () => {
  const [principalStr, setPrincipalStr] = useState<string>('100000');
  const [rateStr, setRateStr] = useState<string>('7');
  const [yearsStr, setYearsStr] = useState<string>('5');
  const [compounding, setCompounding] = useState<FdCompounding>('quarterly');
  const [seniorCitizen, setSeniorCitizen] = useState<boolean>(false);
  const [copied, setCopied] = useState(false);

  const principal = Math.max(0, Number(principalStr) || 0);
  const baseRate = Math.max(0, Math.min(25, Number(rateStr) || 0));
  const effectiveRateInput = baseRate + (seniorCitizen ? 0.5 : 0);
  const years = Math.max(0.25, Math.min(30, Number(yearsStr) || 1));

  const res = useMemo(
    () => calculateFd(principal, effectiveRateInput, years, compounding),
    [principal, effectiveRateInput, years, compounding],
  );

  const principalShare =
    res.maturityAmount > 0 ? Math.round((res.principal / res.maturityAmount) * 100) : 100;
  const interestShare = Math.max(0, 100 - principalShare);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const principalDash = (principalShare / 100) * circumference;

  const handleCopy = async () => {
    const text = [
      `FD Principal: ${fmtINR(res.principal)}`,
      `Interest Rate: ${effectiveRateInput.toFixed(2)}% p.a. (${compounding})`,
      `Tenure: ${years} Years | Effective Annual Yield: ${res.effectiveYieldPct}%`,
      `Total Interest Earned: ${fmtINR(res.totalInterest)}`,
      `Maturity Amount: ${fmtINR(res.maturityAmount)}`,
    ].join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownloadCsv = () => {
    const header = 'Year,Opening Balance (INR),Interest Earned (INR),Closing Balance (INR)\n';
    const rows = res.yearlyBreakdown
      .map((r) => `${r.year},${r.openingBalance},${r.interestEarned},${r.closingBalance}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fd-maturity-schedule-${years}yrs.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Controls */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="fd-principal" className="text-xs font-bold text-[#0A1633]">
                Deposit Principal (₹)
              </label>
              <input
                id="fd-principal"
                data-testid="fd-principal-input"
                type="number"
                min={1000}
                step={5000}
                value={principalStr}
                onChange={(e) => setPrincipalStr(e.target.value)}
                className="w-36 px-3 py-1.5 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] text-right font-mono tabular-nums text-sm font-bold text-[#0A1633]"
              />
            </div>
            <input
              type="range"
              min={5000}
              max={5000000}
              step={5000}
              value={Math.min(principal, 5000000)}
              onChange={(e) => setPrincipalStr(e.target.value)}
              className="w-full accent-[#7C3AED] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="fd-rate" className="text-xs font-bold text-[#0A1633]">
                Interest Rate (% p.a.)
              </label>
              <input
                id="fd-rate"
                data-testid="fd-rate-input"
                type="number"
                min={1}
                max={20}
                step={0.1}
                value={rateStr}
                onChange={(e) => setRateStr(e.target.value)}
                className="w-28 px-3 py-1.5 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] text-right font-mono tabular-nums text-sm font-bold text-[#0A1633]"
              />
            </div>
            <input
              type="range"
              min={2}
              max={15}
              step={0.1}
              value={Math.min(baseRate, 15)}
              onChange={(e) => setRateStr(e.target.value)}
              className="w-full accent-[#7C3AED] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="fd-years" className="text-xs font-bold text-[#0A1633]">
                Tenure (Years)
              </label>
              <input
                id="fd-years"
                data-testid="fd-years-input"
                type="number"
                min={0.5}
                max={30}
                step={0.5}
                value={yearsStr}
                onChange={(e) => setYearsStr(e.target.value)}
                className="w-28 px-3 py-1.5 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] text-right font-mono tabular-nums text-sm font-bold text-[#0A1633]"
              />
            </div>
            <input
              type="range"
              min={1}
              max={25}
              step={1}
              value={Math.min(Math.round(years), 25)}
              onChange={(e) => setYearsStr(e.target.value)}
              className="w-full accent-[#7C3AED] cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#0A1633]/10">
            <div>
              <label htmlFor="fd-compounding" className="block text-xs font-bold text-[#0A1633] mb-1">
                Compounding Frequency
              </label>
              <select
                id="fd-compounding"
                value={compounding}
                onChange={(e) => setCompounding(e.target.value as FdCompounding)}
                className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] text-xs sm:text-sm font-semibold text-[#0A1633]"
              >
                {COMPOUNDING_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <label className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border border-[#0A1633]/15 bg-[#FAF8F3] cursor-pointer">
                <input
                  type="checkbox"
                  checked={seniorCitizen}
                  onChange={(e) => setSeniorCitizen(e.target.checked)}
                  className="accent-[#7C3AED] w-4 h-4"
                />
                <span className="text-xs font-bold text-[#0A1633]">
                  Senior Citizen (+0.50% bonus)
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Result Panel */}
        <div className="lg:col-span-6 rounded-2xl bg-[#0A1633] text-white p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-36 h-36 shrink-0">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" role="img" aria-label="Principal vs interest donut chart">
                <circle cx="70" cy="70" r={radius} fill="none" stroke="#7C3AED" strokeWidth="16" />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#E5C158"
                  strokeWidth="16"
                  strokeDasharray={`${principalDash} ${circumference}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] text-white/70">Eff. Yield</span>
                <span className="font-mono tabular-nums text-base font-extrabold text-[#E5C158]">
                  {res.effectiveYieldPct}%
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-3">
              <div>
                <div className="text-xs text-white/70">Maturity Amount</div>
                <div
                  data-testid="fd-maturity-value"
                  className="font-mono tabular-nums text-2xl sm:text-3xl font-extrabold text-[#E5C158]"
                >
                  {fmtINR(res.maturityAmount)}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/15">
                <div>
                  <div className="text-[11px] text-white/70">Principal Deposit</div>
                  <div className="font-mono tabular-nums text-sm sm:text-base font-bold text-white">
                    {fmtINR(res.principal)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-white/70">Total Interest</div>
                  <div data-testid="fd-interest-value" className="font-mono tabular-nums text-sm sm:text-base font-bold text-emerald-300">
                    +{fmtINR(res.totalInterest)}
                  </div>
                </div>
              </div>
              <div className="text-xs text-white/75">
                Applied Rate: <strong className="font-mono tabular-nums text-white">{effectiveRateInput.toFixed(2)}% p.a.</strong> ({principalShare}% principal · {interestShare}% interest)
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/15">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white font-semibold cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#E5C158]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Summary'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C9A227] hover:bg-[#B8911E] text-xs text-[#0A1633] font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Year-by-Year Maturity Table */}
      <div className="space-y-2 pt-2 border-t border-[#0A1633]/10">
        <h3 className="text-sm font-bold text-[#0A1633]">Year-by-Year FD Compounding Schedule</h3>
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#FAF8F3] border-b border-[#0A1633]/12 text-[#0A1633]/75">
                <th className="py-2.5 px-3 font-bold">Year</th>
                <th className="py-2.5 px-3 font-bold text-right">Opening Balance</th>
                <th className="py-2.5 px-3 font-bold text-right">Interest Earned</th>
                <th className="py-2.5 px-3 font-bold text-right">Closing Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A1633]/8 font-mono tabular-nums">
              {res.yearlyBreakdown.map((row) => (
                <tr key={row.year} className="hover:bg-[#FAF8F3]/70">
                  <td className="py-2 px-3 font-semibold text-[#0A1633]">Year {row.year}</td>
                  <td className="py-2 px-3 text-right text-[#0A1633]/80">{fmtINR(row.openingBalance)}</td>
                  <td className="py-2 px-3 text-right text-emerald-700 font-semibold">
                    +{fmtINR(row.interestEarned)}
                  </td>
                  <td className="py-2 px-3 text-right font-bold text-[#0A1633]">
                    {fmtINR(row.closingBalance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
