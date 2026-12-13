import React, { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { calculateLumpsum, calculateSip } from '../../engines/calculatorBatch10Engine';

const fmtINR = (n: number) =>
  `₹${Math.round(n).toLocaleString('en-IN')}`;

const SIP_PRESETS = [
  { label: '₹500 · 10% · 10 Yrs', amount: 500, rate: 10, years: 10 },
  { label: '₹5,000 · 12% · 10 Yrs', amount: 5000, rate: 12, years: 10 },
  { label: '₹10,000 · 12% · 15 Yrs', amount: 10000, rate: 12, years: 15 },
  { label: '₹25,000 · 14% · 20 Yrs', amount: 25000, rate: 14, years: 20 },
];

export const SipCalculatorTool: React.FC = () => {
  const [mode, setMode] = useState<'sip' | 'lumpsum'>('sip');
  const [amountStr, setAmountStr] = useState<string>('5000');
  const [rateStr, setRateStr] = useState<string>('12');
  const [yearsStr, setYearsStr] = useState<string>('10');
  const [stepUpStr, setStepUpStr] = useState<string>('0');
  const [inflationStr, setInflationStr] = useState<string>('0');
  const [copied, setCopied] = useState(false);

  const amount = Math.max(0, Number(amountStr) || 0);
  const rate = Math.max(0, Math.min(50, Number(rateStr) || 0));
  const years = Math.max(1, Math.min(40, Number(yearsStr) || 1));
  const stepUp = Math.max(0, Math.min(30, Number(stepUpStr) || 0));
  const inflation = Math.max(0, Math.min(15, Number(inflationStr) || 0));

  const res = useMemo(() => {
    return mode === 'sip'
      ? calculateSip(amount, rate, years, stepUp, inflation)
      : calculateLumpsum(amount, rate, years, inflation);
  }, [mode, amount, rate, years, stepUp, inflation]);

  const investedPct =
    res.maturityValue > 0 ? Math.round((res.totalInvested / res.maturityValue) * 100) : 100;
  const returnsPct = Math.max(0, 100 - investedPct);

  // Donut SVG geometry
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const investedDash = (investedPct / 100) * circumference;

  const maxYearVal = Math.max(1, ...res.yearlyBreakdown.map((r) => r.totalValue));

  const handleCopy = async () => {
    const text = [
      `${mode === 'sip' ? 'Monthly SIP' : 'Lumpsum Investment'}: ${fmtINR(amount)}`,
      `Expected Return: ${rate}% p.a. | Tenure: ${years} Years`,
      `Total Invested: ${fmtINR(res.totalInvested)}`,
      `Estimated Wealth Gain: ${fmtINR(res.estimatedReturns)}`,
      `Total Maturity Value: ${fmtINR(res.maturityValue)}`,
    ].join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownloadCsv = () => {
    const header = 'Year,Total Invested (INR),Estimated Gains (INR),Maturity Value (INR)\n';
    const rows = res.yearlyBreakdown
      .map((r) => `${r.year},${r.invested},${r.gains},${r.totalValue}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sip-growth-schedule-${years}yrs.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Mode Switch + Quick Presets */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#0A1633]/10">
        <div className="inline-flex p-1 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12">
          <button
            type="button"
            onClick={() => {
              setMode('sip');
              if (amount > 100000) setAmountStr('5000');
            }}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold cursor-pointer transition-colors whitespace-nowrap ${
              mode === 'sip' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Monthly SIP
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('lumpsum');
              if (amount < 10000) setAmountStr('100000');
            }}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold cursor-pointer transition-colors whitespace-nowrap ${
              mode === 'lumpsum' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Lumpsum
          </button>
        </div>

        {mode === 'sip' && (
          <div className="flex flex-wrap gap-1.5">
            {SIP_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setAmountStr(String(p.amount));
                  setRateStr(String(p.rate));
                  setYearsStr(String(p.years));
                  setStepUpStr('0');
                }}
                className="px-3 py-1.5 rounded-lg bg-[#FAF8F3] hover:bg-[#C9A227]/15 border border-[#0A1633]/12 text-xs font-semibold text-[#0A1633] cursor-pointer whitespace-nowrap"
              >
                {p.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Split: Inputs + Result Summary & Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Inputs */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="sip-amount" className="text-xs font-bold text-[#0A1633]">
                {mode === 'sip' ? 'Monthly Investment (₹)' : 'Total Lumpsum Investment (₹)'}
              </label>
              <input
                id="sip-amount"
                data-testid="sip-amount-input"
                type="number"
                min={100}
                step={100}
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                className="w-36 px-3 py-1.5 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] text-right font-mono tabular-nums text-sm font-bold text-[#0A1633]"
              />
            </div>
            <input
              type="range"
              min={mode === 'sip' ? 500 : 10000}
              max={mode === 'sip' ? 100000 : 5000000}
              step={mode === 'sip' ? 500 : 10000}
              value={Math.min(amount, mode === 'sip' ? 100000 : 5000000)}
              onChange={(e) => setAmountStr(e.target.value)}
              className="w-full accent-[#7C3AED] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="sip-rate" className="text-xs font-bold text-[#0A1633]">
                Expected Return Rate (% p.a.)
              </label>
              <input
                id="sip-rate"
                data-testid="sip-rate-input"
                type="number"
                min={1}
                max={40}
                step={0.5}
                value={rateStr}
                onChange={(e) => setRateStr(e.target.value)}
                className="w-28 px-3 py-1.5 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] text-right font-mono tabular-nums text-sm font-bold text-[#0A1633]"
              />
            </div>
            <input
              type="range"
              min={1}
              max={30}
              step={0.5}
              value={Math.min(rate, 30)}
              onChange={(e) => setRateStr(e.target.value)}
              className="w-full accent-[#7C3AED] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="sip-years" className="text-xs font-bold text-[#0A1633]">
                Time Period (Years)
              </label>
              <input
                id="sip-years"
                data-testid="sip-years-input"
                type="number"
                min={1}
                max={40}
                step={1}
                value={yearsStr}
                onChange={(e) => setYearsStr(e.target.value)}
                className="w-28 px-3 py-1.5 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] text-right font-mono tabular-nums text-sm font-bold text-[#0A1633]"
              />
            </div>
            <input
              type="range"
              min={1}
              max={40}
              step={1}
              value={years}
              onChange={(e) => setYearsStr(e.target.value)}
              className="w-full accent-[#7C3AED] cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#0A1633]/10">
            {mode === 'sip' && (
              <div>
                <label htmlFor="sip-stepup" className="block text-xs font-bold text-[#0A1633]/80 mb-1">
                  Annual Step-Up (% optional)
                </label>
                <input
                  id="sip-stepup"
                  type="number"
                  min={0}
                  max={30}
                  value={stepUpStr}
                  onChange={(e) => setStepUpStr(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-sm font-semibold text-[#0A1633]"
                />
              </div>
            )}
            <div>
              <label htmlFor="sip-inflation" className="block text-xs font-bold text-[#0A1633]/80 mb-1">
                Inflation Rate (% optional)
              </label>
              <input
                id="sip-inflation"
                type="number"
                min={0}
                max={15}
                step={0.5}
                value={inflationStr}
                onChange={(e) => setInflationStr(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-sm font-semibold text-[#0A1633]"
              />
            </div>
          </div>
        </div>

        {/* Summary & Donut Chart */}
        <div className="lg:col-span-6 rounded-2xl bg-[#0A1633] text-white p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* SVG Donut */}
            <div className="relative w-36 h-36 shrink-0">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" role="img" aria-label="Invested vs returns breakdown">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#7C3AED"
                  strokeWidth="16"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#E5C158"
                  strokeWidth="16"
                  strokeDasharray={`${investedDash} ${circumference}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] text-white/70">Gain Share</span>
                <span className="font-mono tabular-nums text-lg font-extrabold text-[#E5C158]">
                  {returnsPct}%
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-3">
              <div>
                <div className="text-xs text-white/70">Estimated Maturity Value</div>
                <div
                  data-testid="sip-maturity-value"
                  className="font-mono tabular-nums text-2xl sm:text-3xl font-extrabold text-[#E5C158]"
                >
                  {fmtINR(res.maturityValue)}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/15">
                <div>
                  <div className="text-[11px] text-white/70">Invested Amount</div>
                  <div data-testid="sip-invested-value" className="font-mono tabular-nums text-sm sm:text-base font-bold text-white">
                    {fmtINR(res.totalInvested)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-white/70">Est. Wealth Gain</div>
                  <div data-testid="sip-returns-value" className="font-mono tabular-nums text-sm sm:text-base font-bold text-emerald-300">
                    {fmtINR(res.estimatedReturns)}
                  </div>
                </div>
              </div>
              {inflation > 0 && (
                <div className="text-xs text-white/80 pt-1">
                  Inflation-adjusted value ({inflation}%):{' '}
                  <strong className="font-mono tabular-nums text-[#E5C158]">
                    {fmtINR(res.inflationAdjustedValue)}
                  </strong>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/15 text-xs">
            <div className="flex items-center gap-4 text-white/80">
              <span>Gold: Invested ({investedPct}%)</span>
              <span>·</span>
              <span>Purple: Returns ({returnsPct}%)</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold cursor-pointer whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#E5C158]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C9A227] hover:bg-[#B8911E] text-[#0A1633] font-bold cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>CSV</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Year-by-Year Growth Chart */}
      <div className="pt-4 border-t border-[#0A1633]/10 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0A1633]">Year-by-Year Wealth Growth Chart</h3>
          <span className="text-xs text-[#0A1633]/65 font-mono tabular-nums">
            {years} Years · {rate}% p.a.
          </span>
        </div>
        <div className="w-full overflow-x-auto">
          <div className="min-w-[480px] h-48 flex items-end gap-1.5 pt-4 pb-1 px-2 bg-[#FAF8F3] rounded-xl border border-[#0A1633]/10">
            {res.yearlyBreakdown.map((row) => {
              const totalH = Math.max(4, Math.round((row.totalValue / maxYearVal) * 100));
              const invH = Math.max(2, Math.round((row.invested / Math.max(1, row.totalValue)) * 100));
              return (
                <div
                  key={row.year}
                  className="flex-1 flex flex-col items-center justify-end h-full group"
                  title={`Year ${row.year}: Invested ${fmtINR(row.invested)} | Maturity ${fmtINR(row.totalValue)}`}
                >
                  <div
                    className="w-full max-w-[32px] rounded-t-md overflow-hidden flex flex-col justify-end bg-[#7C3AED]"
                    style={{ height: `${totalH}%` }}
                  >
                    <div
                      className="w-full bg-[#C9A227]"
                      style={{ height: `${invH}%` }}
                    />
                  </div>
                  <span className="mt-1 text-[10px] font-mono tabular-nums text-[#0A1633]/65">
                    Y{row.year}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Year-by-Year Schedule Table */}
      <div className="space-y-2">
        <h3 className="text-sm font-bold text-[#0A1633]">Yearly SIP Growth Table</h3>
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#FAF8F3] border-b border-[#0A1633]/12 text-[#0A1633]/75">
                <th className="py-2.5 px-3 font-bold">Year</th>
                <th className="py-2.5 px-3 font-bold text-right">Total Invested</th>
                <th className="py-2.5 px-3 font-bold text-right">Est. Wealth Gain</th>
                <th className="py-2.5 px-3 font-bold text-right">Total Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A1633]/8 font-mono tabular-nums">
              {res.yearlyBreakdown.map((row) => (
                <tr key={row.year} className="hover:bg-[#FAF8F3]/70">
                  <td className="py-2 px-3 font-semibold text-[#0A1633]">Year {row.year}</td>
                  <td className="py-2 px-3 text-right text-[#0A1633]/85">{fmtINR(row.invested)}</td>
                  <td className="py-2 px-3 text-right text-emerald-700 font-semibold">
                    +{fmtINR(row.gains)}
                  </td>
                  <td className="py-2 px-3 text-right font-bold text-[#0A1633]">
                    {fmtINR(row.totalValue)}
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
