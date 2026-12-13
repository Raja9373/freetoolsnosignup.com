import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  calculateIndiaIncomeTax,
  IndiaAgeGroup,
  IndiaAssessmentYear,
} from '../../engines/calculatorBatch10Engine';

const fmtINR = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

const SALARY_PRESETS = [
  { label: '₹8 Lakh', val: 800000 },
  { label: '₹12 Lakh', val: 1200000 },
  { label: '₹15 Lakh', val: 1500000 },
  { label: '₹20 Lakh', val: 2000000 },
  { label: '₹30 Lakh', val: 3000000 },
];

export const IncomeTaxIndiaTool: React.FC = () => {
  const [fy, setFy] = useState<IndiaAssessmentYear>('FY2025-26');
  const [ageGroup, setAgeGroup] = useState<IndiaAgeGroup>('below60');
  const [activeRegimeTab, setActiveRegimeTab] = useState<'new' | 'old'>('new');
  const [isSalaried, setIsSalaried] = useState(true);
  const [incomeStr, setIncomeStr] = useState('1500000');
  const [ded80CStr, setDed80CStr] = useState('150000');
  const [ded80DStr, setDed80DStr] = useState('25000');
  const [hraOtherStr, setHraOtherStr] = useState('100000');
  const [copied, setCopied] = useState(false);

  const cmp = useMemo(
    () =>
      calculateIndiaIncomeTax({
        annualIncome: Number(incomeStr) || 0,
        fy,
        ageGroup,
        isSalaried,
        deduction80C: Number(ded80CStr) || 0,
        deduction80D: Number(ded80DStr) || 0,
        hraAndOther: Number(hraOtherStr) || 0,
      }),
    [incomeStr, fy, ageGroup, isSalaried, ded80CStr, ded80DStr, hraOtherStr],
  );

  const selected = activeRegimeTab === 'new' ? cmp.newRegime : cmp.oldRegime;
  const maxTaxBar = Math.max(1, cmp.newRegime.totalTax, cmp.oldRegime.totalTax);

  const handleCopy = async () => {
    const text = [
      `India Income Tax Summary (${fy})`,
      `Gross Annual Income: ${fmtINR(cmp.newRegime.grossIncome)}`,
      `New Regime Tax: ${fmtINR(cmp.newRegime.totalTax)} (Monthly In-Hand: ${fmtINR(cmp.newRegime.netMonthlyInHand)})`,
      `Old Regime Tax: ${fmtINR(cmp.oldRegime.totalTax)} (Monthly In-Hand: ${fmtINR(cmp.oldRegime.netMonthlyInHand)})`,
      cmp.recommended === 'equal'
        ? 'Both regimes result in identical tax.'
        : `Recommended: ${cmp.recommended === 'new' ? 'New Tax Regime' : 'Old Tax Regime'} (Saves ${fmtINR(cmp.savingsAmount)})`,
    ].join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Top Selectors: FY + Presets */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#0A1633]/10">
        <div className="inline-flex p-1 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12">
          <button
            type="button"
            onClick={() => setFy('FY2025-26')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
              fy === 'FY2025-26' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/70'
            }`}
          >
            FY 2025-26 (Budget 2025)
          </button>
          <button
            type="button"
            onClick={() => setFy('FY2024-25')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
              fy === 'FY2024-25' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/70'
            }`}
          >
            FY 2024-25 (AY 2025-26)
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SALARY_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setIncomeStr(String(p.val))}
              className="px-2.5 py-1.5 rounded-lg bg-[#FAF8F3] hover:bg-[#C9A227]/15 border border-[#0A1633]/12 text-xs font-semibold text-[#0A1633] cursor-pointer whitespace-nowrap"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Inputs */}
        <div className="lg:col-span-6 space-y-4">
          <div>
            <label htmlFor="tax-income" className="block text-xs font-bold text-[#0A1633] mb-1.5">
              Annual Gross Salary / Income (₹)
            </label>
            <input
              id="tax-income"
              data-testid="tax-income-input"
              type="number"
              min={0}
              step={25000}
              value={incomeStr}
              onChange={(e) => setIncomeStr(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-lg font-bold text-[#0A1633]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="tax-age" className="block text-xs font-bold text-[#0A1633] mb-1">
                Age Category (Old Regime)
              </label>
              <select
                id="tax-age"
                value={ageGroup}
                onChange={(e) => setAgeGroup(e.target.value as IndiaAgeGroup)}
                className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] text-xs sm:text-sm font-semibold text-[#0A1633]"
              >
                <option value="below60">Below 60 Years</option>
                <option value="60to80">Senior Citizen (60–80)</option>
                <option value="above80">Super Senior (80+)</option>
              </select>
            </div>
            <div className="flex items-end">
              <label className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-[#0A1633]/15 bg-[#FAF8F3] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isSalaried}
                  onChange={(e) => setIsSalaried(e.target.checked)}
                  className="accent-[#7C3AED] w-4 h-4"
                />
                <span className="text-xs font-bold text-[#0A1633]">
                  Salaried (Std. Ded. ₹75K New / ₹50K Old)
                </span>
              </label>
            </div>
          </div>

          <div className="pt-2 border-t border-[#0A1633]/10 space-y-3">
            <div className="text-xs font-bold text-[#0A1633]/75">
              Old Regime Deductions (Ignored in New Regime)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="tax-80c" className="block text-[11px] font-bold text-[#0A1633]/75 mb-1">
                  Sec 80C (max ₹1.5L)
                </label>
                <input
                  id="tax-80c"
                  type="number"
                  min={0}
                  max={150000}
                  step={5000}
                  value={ded80CStr}
                  onChange={(e) => setDed80CStr(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-xs sm:text-sm font-bold text-[#0A1633]"
                />
              </div>
              <div>
                <label htmlFor="tax-80d" className="block text-[11px] font-bold text-[#0A1633]/75 mb-1">
                  Sec 80D (Health)
                </label>
                <input
                  id="tax-80d"
                  type="number"
                  min={0}
                  max={100000}
                  step={5000}
                  value={ded80DStr}
                  onChange={(e) => setDed80DStr(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-xs sm:text-sm font-bold text-[#0A1633]"
                />
              </div>
              <div>
                <label htmlFor="tax-hra" className="block text-[11px] font-bold text-[#0A1633]/75 mb-1">
                  HRA / Sec 24(b)
                </label>
                <input
                  id="tax-hra"
                  type="number"
                  min={0}
                  step={10000}
                  value={hraOtherStr}
                  onChange={(e) => setHraOtherStr(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-xs sm:text-sm font-bold text-[#0A1633]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Side-by-Side Regime Comparison Card */}
        <div className="lg:col-span-6 rounded-2xl bg-[#0A1633] text-white p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-[#E5C158] font-bold">
                  {cmp.recommended === 'equal'
                    ? 'Equal Tax Under Both Regimes'
                    : `${cmp.recommended === 'new' ? 'New Regime' : 'Old Regime'} Saves ${fmtINR(cmp.savingsAmount)} / year`}
                </div>
                <div className="text-xs text-white/70 mt-0.5">
                  Includes Standard Deduction, Section 87A Rebate & 4% Cess
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white font-semibold cursor-pointer whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#E5C158]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div
                className={`rounded-xl p-4 border ${
                  cmp.recommended === 'new'
                    ? 'bg-white/10 border-[#E5C158]'
                    : 'bg-white/5 border-white/15'
                }`}
              >
                <div className="text-xs font-bold text-white/80">New Tax Regime</div>
                <div
                  data-testid="tax-new-total"
                  className="mt-1 font-mono tabular-nums text-xl sm:text-2xl font-extrabold text-[#E5C158]"
                >
                  {fmtINR(cmp.newRegime.totalTax)}
                </div>
                <div className="mt-1 text-[11px] text-white/70 font-mono tabular-nums">
                  Eff. Rate: {cmp.newRegime.effectiveTaxRatePct}%
                </div>
                <div className="mt-1 text-[11px] text-emerald-300 font-mono tabular-nums">
                  In-Hand: {fmtINR(cmp.newRegime.netMonthlyInHand)}/mo
                </div>
              </div>

              <div
                className={`rounded-xl p-4 border ${
                  cmp.recommended === 'old'
                    ? 'bg-white/10 border-[#E5C158]'
                    : 'bg-white/5 border-white/15'
                }`}
              >
                <div className="text-xs font-bold text-white/80">Old Tax Regime</div>
                <div
                  data-testid="tax-old-total"
                  className="mt-1 font-mono tabular-nums text-xl sm:text-2xl font-extrabold text-white"
                >
                  {fmtINR(cmp.oldRegime.totalTax)}
                </div>
                <div className="mt-1 text-[11px] text-white/70 font-mono tabular-nums">
                  Eff. Rate: {cmp.oldRegime.effectiveTaxRatePct}%
                </div>
                <div className="mt-1 text-[11px] text-emerald-300 font-mono tabular-nums">
                  In-Hand: {fmtINR(cmp.oldRegime.netMonthlyInHand)}/mo
                </div>
              </div>
            </div>
          </div>

          {/* Visual Tax Bar Comparison */}
          <div className="space-y-2.5 pt-2 border-t border-white/15">
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-white/80">New Regime Tax</span>
                <span className="font-mono tabular-nums font-bold text-[#E5C158]">
                  {fmtINR(cmp.newRegime.totalTax)}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-[#E5C158]"
                  style={{ width: `${Math.round((cmp.newRegime.totalTax / maxTaxBar) * 100)}%` }}
                />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-white/80">Old Regime Tax</span>
                <span className="font-mono tabular-nums font-bold text-white">
                  {fmtINR(cmp.oldRegime.totalTax)}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-[#7C3AED]"
                  style={{ width: `${Math.round((cmp.oldRegime.totalTax / maxTaxBar) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Slab-by-Slab Breakdown Table */}
      <div className="space-y-3 pt-2 border-t border-[#0A1633]/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#0A1633]">
            Detailed Slab-by-Slab Tax Calculation ({activeRegimeTab === 'new' ? 'New Regime' : 'Old Regime'})
          </h3>
          <div className="inline-flex p-0.5 rounded-lg bg-[#FAF8F3] border border-[#0A1633]/12">
            <button
              type="button"
              onClick={() => setActiveRegimeTab('new')}
              className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                activeRegimeTab === 'new' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/70'
              }`}
            >
              New Regime Slabs
            </button>
            <button
              type="button"
              onClick={() => setActiveRegimeTab('old')}
              className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                activeRegimeTab === 'old' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/70'
              }`}
            >
              Old Regime Slabs
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#FAF8F3] border-b border-[#0A1633]/12 text-[#0A1633]/75">
                <th className="py-2.5 px-3 font-bold">Income Tax Slab</th>
                <th className="py-2.5 px-3 font-bold text-right">Tax Rate</th>
                <th className="py-2.5 px-3 font-bold text-right">Taxable Income in Slab</th>
                <th className="py-2.5 px-3 font-bold text-right">Tax Payable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A1633]/8 font-mono tabular-nums">
              {selected.slabs.map((row) => (
                <tr key={row.rangeLabel} className="hover:bg-[#FAF8F3]/70">
                  <td className="py-2 px-3 font-sans font-semibold text-[#0A1633]">{row.rangeLabel}</td>
                  <td className="py-2 px-3 text-right text-[#7C3AED] font-bold">{row.ratePct}%</td>
                  <td className="py-2 px-3 text-right text-[#0A1633]/85">{fmtINR(row.taxableInSlab)}</td>
                  <td className="py-2 px-3 text-right font-bold text-[#0A1633]">{fmtINR(row.taxAmount)}</td>
                </tr>
              ))}
              <tr className="bg-[#FAF8F3]">
                <td colSpan={3} className="py-2 px-3 font-sans font-semibold text-[#0A1633]">
                  Taxable Income (after ₹{selected.standardDeduction.toLocaleString('en-IN')} Std. Ded.
                  {selected.otherDeductions > 0
                    ? ` + ₹${selected.otherDeductions.toLocaleString('en-IN')} Deductions`
                    : ''}
                  )
                </td>
                <td className="py-2 px-3 text-right font-bold text-[#0A1633]">
                  {fmtINR(selected.taxableIncome)}
                </td>
              </tr>
              {selected.rebate87A > 0 && (
                <tr className="bg-emerald-50/70">
                  <td colSpan={3} className="py-2 px-3 font-sans font-semibold text-emerald-800">
                    Section 87A Rebate / Marginal Relief
                  </td>
                  <td className="py-2 px-3 text-right font-bold text-emerald-700">
                    −{fmtINR(selected.rebate87A)}
                  </td>
                </tr>
              )}
              <tr>
                <td colSpan={3} className="py-2 px-3 font-sans text-[#0A1633]/80">
                  Health & Education Cess (4%){selected.surcharge > 0 ? ` + Surcharge (${fmtINR(selected.surcharge)})` : ''}
                </td>
                <td className="py-2 px-3 text-right font-semibold text-[#0A1633]">
                  {fmtINR(selected.cess4Pct + selected.surcharge)}
                </td>
              </tr>
              <tr className="bg-[#0A1633] text-white">
                <td colSpan={3} className="py-2.5 px-3 font-sans font-bold">
                  Total Annual Tax Liability
                </td>
                <td className="py-2.5 px-3 text-right font-extrabold text-[#E5C158]">
                  {fmtINR(selected.totalTax)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
