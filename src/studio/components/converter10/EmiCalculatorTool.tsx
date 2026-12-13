import React, { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { calculateEmiExact } from '../../engines/converter10Engine';

interface CurrencyOption {
  code: string;
  symbol: string;
  locale: string;
  label: string;
}

const EMI_CURRENCIES: CurrencyOption[] = [
  { code: 'INR', symbol: '₹', locale: 'en-IN', label: 'INR (₹)' },
  { code: 'USD', symbol: '$', locale: 'en-US', label: 'USD ($)' },
  { code: 'EUR', symbol: '€', locale: 'de-DE', label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', locale: 'en-GB', label: 'GBP (£)' },
  { code: 'JPY', symbol: '¥', locale: 'ja-JP', label: 'JPY (¥)' },
];

const LOAN_PRESETS = [
  { label: '₹10L @ 10% · 5 Yrs', currency: 'INR', principal: 1000000, rate: 10, years: 5 },
  { label: '₹50L Home @ 8.5% · 20 Yrs', currency: 'INR', principal: 5000000, rate: 8.5, years: 20 },
  { label: '$350K US @ 6.5% · 30 Yrs', currency: 'USD', principal: 350000, rate: 6.5, years: 30 },
  { label: '€250K EU @ 3.8% · 20 Yrs', currency: 'EUR', principal: 250000, rate: 3.8, years: 20 },
];

export const EmiCalculatorTool: React.FC = () => {
  // Default matches benchmark verification: 10 Lakh (1,000,000) @ 10% for 5 Years = 21,247
  const [currencyCode, setCurrencyCode] = useState<string>('INR');
  const [principalStr, setPrincipalStr] = useState<string>('1000000');
  const [rateStr, setRateStr] = useState<string>('10');
  const [tenureUnit, setTenureUnit] = useState<'years' | 'months'>('years');
  const [tenureStr, setTenureStr] = useState<string>('5');
  const [scheduleView, setScheduleView] = useState<'yearly' | 'monthly'>('yearly');
  const [copied, setCopied] = useState(false);

  const curr = EMI_CURRENCIES.find((c) => c.code === currencyCode) || EMI_CURRENCIES[0];

  const principal = Math.max(0, Number(principalStr) || 0);
  const annualRate = Math.max(0, Math.min(60, Number(rateStr) || 0));
  const rawTenure = Math.max(1, Number(tenureStr) || 1);
  const totalMonths = tenureUnit === 'years' ? Math.round(rawTenure * 12) : Math.round(rawTenure);

  const calc = useMemo(
    () => calculateEmiExact(principal, annualRate, totalMonths),
    [principal, annualRate, totalMonths],
  );

  const fmtMoney = (val: number, decimals = 0) =>
    `${curr.symbol}${val.toLocaleString(curr.locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;

  const switchTenureUnit = (next: 'years' | 'months') => {
    if (next === tenureUnit) return;
    if (next === 'months') {
      setTenureStr(String(Math.max(1, Math.round(rawTenure * 12))));
    } else {
      setTenureStr(String(Math.max(1, Number((rawTenure / 12).toFixed(1)))));
    }
    setTenureUnit(next);
  };

  const applyPreset = (p: (typeof LOAN_PRESETS)[number]) => {
    setCurrencyCode(p.currency);
    setPrincipalStr(String(p.principal));
    setRateStr(String(p.rate));
    setTenureUnit('years');
    setTenureStr(String(p.years));
  };

  const handleCopySummary = async () => {
    const text = [
      `Loan Amount: ${fmtMoney(calc.principal)}`,
      `Interest Rate: ${calc.annualRate}% p.a.`,
      `Tenure: ${calc.totalMonths} months (${(calc.totalMonths / 12).toFixed(1)} years)`,
      `Monthly EMI: ${fmtMoney(calc.emiRounded)} (Exact: ${fmtMoney(calc.emi, 2)})`,
      `Total Interest: ${fmtMoney(Math.round(calc.totalInterest))}`,
      `Total Payment: ${fmtMoney(Math.round(calc.totalPayment))}`,
    ].join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadCsv = () => {
    const header =
      scheduleView === 'yearly'
        ? 'Year,Opening Balance,Principal Paid,Interest Paid,Total Payment,Closing Balance\n'
        : 'Month,Year,Opening Balance,EMI,Principal Paid,Interest Paid,Closing Balance\n';

    const rows =
      scheduleView === 'yearly'
        ? calc.yearlySchedule
            .map(
              (r) =>
                `${r.year},${r.openingBalance.toFixed(2)},${r.principalPaid.toFixed(2)},${r.interestPaid.toFixed(2)},${r.totalPaid.toFixed(2)},${r.closingBalance.toFixed(2)}`,
            )
            .join('\n')
        : calc.monthlySchedule
            .map(
              (r) =>
                `${r.month},${r.year},${r.openingBalance.toFixed(2)},${r.emi.toFixed(2)},${r.principalPaid.toFixed(2)},${r.interestPaid.toFixed(2)},${r.closingBalance.toFixed(2)}`,
            )
            .join('\n');

    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `emi-amortization-${scheduleView}-${calc.totalMonths}m.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-7 space-y-6">
      {/* Currency Selector + Quick Loan Presets */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {LOAN_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPreset(p)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#FAF8F3] text-[#0A1633] border border-[#0A1633]/12 hover:border-[#C9A227] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 gap-1">
          {EMI_CURRENCIES.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => setCurrencyCode(c.code)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                currencyCode === c.code ? 'bg-[#0A1633] text-[#C9A227]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
              }`}
            >
              {c.code}
            </button>
          ))}
        </div>
      </div>

      {/* Inputs: Principal, Annual Interest Rate, Tenure */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="emi-principal" className="block text-xs font-semibold text-[#0A1633]/70">
            Loan Amount ({curr.symbol})
          </label>
          <input
            id="emi-principal"
            type="number"
            min="1000"
            step="1000"
            value={principalStr}
            onChange={(e) => setPrincipalStr(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-lg font-mono font-bold tabular-nums text-[#0A1633] focus:outline-none focus:border-[#7C3AED] focus:bg-white"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="emi-rate" className="block text-xs font-semibold text-[#0A1633]/70">
            Annual Interest Rate (% p.a.)
          </label>
          <input
            id="emi-rate"
            type="number"
            min="0"
            max="60"
            step="0.05"
            value={rateStr}
            onChange={(e) => setRateStr(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-lg font-mono font-bold tabular-nums text-[#0A1633] focus:outline-none focus:border-[#7C3AED] focus:bg-white"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="emi-tenure" className="block text-xs font-semibold text-[#0A1633]/70">
              Loan Tenure ({tenureUnit === 'years' ? 'Years' : 'Months'})
            </label>
            <div className="inline-flex rounded-lg bg-[#FAF8F3] border border-[#0A1633]/12 p-0.5">
              <button
                type="button"
                onClick={() => switchTenureUnit('years')}
                className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                  tenureUnit === 'years' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/65'
                }`}
              >
                Years
              </button>
              <button
                type="button"
                onClick={() => switchTenureUnit('months')}
                className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                  tenureUnit === 'months' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/65'
                }`}
              >
                Months
              </button>
            </div>
          </div>
          <input
            id="emi-tenure"
            type="number"
            min="1"
            max={tenureUnit === 'years' ? 50 : 600}
            step="1"
            value={tenureStr}
            onChange={(e) => setTenureStr(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-lg font-mono font-bold tabular-nums text-[#0A1633] focus:outline-none focus:border-[#7C3AED] focus:bg-white"
          />
        </div>
      </div>

      {/* Primary EMI KPI Strip */}
      <div className="rounded-xl bg-[#0A1633] text-white p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <div className="text-xs font-medium text-[#C9A227]">Monthly EMI</div>
            <div
              data-testid="emi-monthly-value"
              className="mt-1 text-3xl sm:text-4xl font-mono font-bold tabular-nums text-white"
            >
              {fmtMoney(calc.emiRounded)}
            </div>
            <div className="text-xs font-mono text-white/65 mt-0.5 tabular-nums">
              Exact: {fmtMoney(calc.emi, 2)} / mo
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-white/65">Total Interest Payable</div>
            <div
              data-testid="emi-total-interest"
              className="mt-1 text-2xl font-mono font-bold tabular-nums text-[#C9A227]"
            >
              {fmtMoney(Math.round(calc.totalInterest))}
            </div>
            <div className="text-xs font-mono text-white/65 mt-0.5 tabular-nums">
              {calc.interestPercent.toFixed(1)}% of total repayment
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-white/65">Total Payment (Principal + Interest)</div>
            <div
              data-testid="emi-total-payment"
              className="mt-1 text-2xl font-mono font-bold tabular-nums text-white"
            >
              {fmtMoney(Math.round(calc.totalPayment))}
            </div>
            <div className="text-xs font-mono text-white/65 mt-0.5 tabular-nums">
              Over {calc.totalMonths} monthly installments
            </div>
          </div>
        </div>

        {/* Principal vs Interest Share Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-white/80 font-mono tabular-nums">
            <span>Principal: {calc.principalPercent.toFixed(1)}%</span>
            <span>Interest: {calc.interestPercent.toFixed(1)}%</span>
          </div>
          <div className="h-2.5 rounded-full overflow-hidden flex bg-white/15">
            <div className="bg-[#7C3AED]" style={{ width: `${calc.principalPercent}%` }} />
            <div className="bg-[#C9A227]" style={{ width: `${calc.interestPercent}%` }} />
          </div>
        </div>
      </div>

      {/* Amortization Schedule Header & Controls */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-bold text-[#0A1633]">Amortization Schedule</h3>
            <div className="inline-flex p-0.5 rounded-lg bg-[#FAF8F3] border border-[#0A1633]/12">
              <button
                type="button"
                onClick={() => setScheduleView('yearly')}
                className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  scheduleView === 'yearly' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/70'
                }`}
              >
                Yearly ({calc.yearlySchedule.length})
              </button>
              <button
                type="button"
                onClick={() => setScheduleView('monthly')}
                className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  scheduleView === 'monthly' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/70'
                }`}
              >
                Monthly ({calc.monthlySchedule.length})
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0A1633] bg-[#FAF8F3] border border-[#0A1633]/12 hover:border-[#7C3AED] cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Summary'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#0A1633] hover:bg-[#13244D] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#C9A227]" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Amortization Data Table */}
        <div className="overflow-x-auto max-h-96 rounded-xl border border-[#0A1633]/10">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="sticky top-0 bg-[#FAF8F3] text-xs font-semibold text-[#0A1633]/70 border-b border-[#0A1633]/10">
              <tr>
                <th className="px-3.5 py-2.5">{scheduleView === 'yearly' ? 'Year' : 'Month'}</th>
                <th className="px-3.5 py-2.5 text-right">Opening Balance</th>
                <th className="px-3.5 py-2.5 text-right">Principal</th>
                <th className="px-3.5 py-2.5 text-right">Interest</th>
                <th className="px-3.5 py-2.5 text-right">Closing Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A1633]/8 font-mono tabular-nums">
              {scheduleView === 'yearly'
                ? calc.yearlySchedule.map((row) => (
                    <tr key={row.year} className="hover:bg-[#FAF8F3]/70">
                      <td className="px-3.5 py-2.5 font-sans font-semibold text-[#0A1633]">Year {row.year}</td>
                      <td className="px-3.5 py-2.5 text-right text-[#0A1633]/80">{fmtMoney(Math.round(row.openingBalance))}</td>
                      <td className="px-3.5 py-2.5 text-right text-[#7C3AED] font-semibold">{fmtMoney(Math.round(row.principalPaid))}</td>
                      <td className="px-3.5 py-2.5 text-right text-[#B45309]">{fmtMoney(Math.round(row.interestPaid))}</td>
                      <td className="px-3.5 py-2.5 text-right font-semibold text-[#0A1633]">{fmtMoney(Math.round(row.closingBalance))}</td>
                    </tr>
                  ))
                : calc.monthlySchedule.map((row) => (
                    <tr key={row.month} className="hover:bg-[#FAF8F3]/70">
                      <td className="px-3.5 py-2 font-sans font-semibold text-[#0A1633]">M{row.month}</td>
                      <td className="px-3.5 py-2 text-right text-[#0A1633]/80">{fmtMoney(Math.round(row.openingBalance))}</td>
                      <td className="px-3.5 py-2 text-right text-[#7C3AED] font-semibold">{fmtMoney(Math.round(row.principalPaid))}</td>
                      <td className="px-3.5 py-2 text-right text-[#B45309]">{fmtMoney(Math.round(row.interestPaid))}</td>
                      <td className="px-3.5 py-2 text-right font-semibold text-[#0A1633]">{fmtMoney(Math.round(row.closingBalance))}</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
