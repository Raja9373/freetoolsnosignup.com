import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, Download, Scale } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, formatINR } from './calc29Export';

interface TaxSlabLine {
  label: string;
  ratePct: number;
  taxableInSlab: number;
  tax: number;
}

interface RegimeResult {
  standardDeduction: number;
  totalDeductions: number;
  taxableIncome: number;
  slabs: TaxSlabLine[];
  baseTax: number;
  rebate87A: number;
  taxAfterRebate: number;
  cess: number;
  totalTax: number;
  effectiveRate: number;
  annualInHand: number;
}

function computeSlabs(
  taxableIncome: number,
  brackets: Array<{ min: number; max: number; rate: number; label: string }>,
): TaxSlabLine[] {
  return brackets.map((b) => {
    const amountInSlab = Math.max(0, Math.min(taxableIncome, b.max) - b.min);
    return {
      label: b.label,
      ratePct: b.rate * 100,
      taxableInSlab: amountInSlab,
      tax: amountInSlab * b.rate,
    };
  });
}

function calculateNewRegimeFY2425(grossSalary: number): RegimeResult {
  const standardDeduction = Math.min(grossSalary, 75000);
  const taxableIncome = Math.max(0, grossSalary - standardDeduction);

  const slabs = computeSlabs(taxableIncome, [
    { min: 0, max: 300000, rate: 0, label: '₹0 – ₹3,00,000' },
    { min: 300000, max: 700000, rate: 0.05, label: '₹3,00,001 – ₹7,00,000' },
    { min: 700000, max: 1000000, rate: 0.1, label: '₹7,00,001 – ₹10,00,000' },
    { min: 1000000, max: 1200000, rate: 0.15, label: '₹10,00,001 – ₹12,00,000' },
    { min: 1200000, max: 1500000, rate: 0.2, label: '₹12,00,001 – ₹15,00,000' },
    { min: 1500000, max: Infinity, rate: 0.3, label: 'Above ₹15,00,000' },
  ]);

  const baseTax = slabs.reduce((acc, s) => acc + s.tax, 0);
  let rebate87A = 0;
  let taxAfterRebate = baseTax;

  if (taxableIncome <= 700000) {
    rebate87A = Math.min(baseTax, 25000);
    taxAfterRebate = Math.max(0, baseTax - rebate87A);
  } else {
    // Marginal relief slightly above ₹7,00,000
    const excessOver7L = taxableIncome - 700000;
    if (baseTax > excessOver7L) {
      rebate87A = baseTax - excessOver7L;
      taxAfterRebate = excessOver7L;
    }
  }

  const cess = taxAfterRebate * 0.04;
  const totalTax = taxAfterRebate + cess;
  const effectiveRate = grossSalary > 0 ? (totalTax / grossSalary) * 100 : 0;

  return {
    standardDeduction,
    totalDeductions: standardDeduction,
    taxableIncome,
    slabs,
    baseTax,
    rebate87A,
    taxAfterRebate,
    cess,
    totalTax,
    effectiveRate,
    annualInHand: Math.max(0, grossSalary - totalTax),
  };
}

function calculateOldRegimeFY2425(grossSalary: number, deductions: number): RegimeResult {
  const standardDeduction = Math.min(grossSalary, 50000);
  const totalDeductions = Math.min(grossSalary, standardDeduction + Math.max(0, deductions));
  const taxableIncome = Math.max(0, grossSalary - totalDeductions);

  const slabs = computeSlabs(taxableIncome, [
    { min: 0, max: 250000, rate: 0, label: '₹0 – ₹2,50,000' },
    { min: 250000, max: 500000, rate: 0.05, label: '₹2,50,001 – ₹5,00,000' },
    { min: 500000, max: 1000000, rate: 0.2, label: '₹5,00,001 – ₹10,00,000' },
    { min: 1000000, max: Infinity, rate: 0.3, label: 'Above ₹10,00,000' },
  ]);

  const baseTax = slabs.reduce((acc, s) => acc + s.tax, 0);
  const rebate87A = taxableIncome <= 500000 ? Math.min(baseTax, 12500) : 0;
  const taxAfterRebate = Math.max(0, baseTax - rebate87A);
  const cess = taxAfterRebate * 0.04;
  const totalTax = taxAfterRebate + cess;
  const effectiveRate = grossSalary > 0 ? (totalTax / grossSalary) * 100 : 0;

  return {
    standardDeduction,
    totalDeductions,
    taxableIncome,
    slabs,
    baseTax,
    rebate87A,
    taxAfterRebate,
    cess,
    totalTax,
    effectiveRate,
    annualInHand: Math.max(0, grossSalary - totalTax),
  };
}

export const SalaryTaxNewVsOldTool: React.FC = () => {
  const [annualSalary, setAnnualSalary] = useState<number>(1200000);
  const [deduction80C, setDeduction80C] = useState<number>(150000);
  const [deduction80D, setDeduction80D] = useState<number>(25000);
  const [hraExemption, setHraExemption] = useState<number>(120000);
  const [otherDeductions, setOtherDeductions] = useState<number>(50000);
  const [copied, setCopied] = useState<boolean>(false);

  const comparison = useMemo(() => {
    const gross = Math.max(0, Number.isFinite(annualSalary) ? annualSalary : 0);
    const c80 = Math.min(150000, Math.max(0, Number.isFinite(deduction80C) ? deduction80C : 0));
    const d80 = Math.max(0, Number.isFinite(deduction80D) ? deduction80D : 0);
    const hra = Math.max(0, Number.isFinite(hraExemption) ? hraExemption : 0);
    const other = Math.max(0, Number.isFinite(otherDeductions) ? otherDeductions : 0);

    const newRegime = calculateNewRegimeFY2425(gross);
    const oldRegime = calculateOldRegimeFY2425(gross, c80 + d80 + hra + other);
    const diff = oldRegime.totalTax - newRegime.totalTax;

    let recommendation: 'New Regime' | 'Old Regime' | 'Tie' = 'Tie';
    let savings = 0;
    if (diff > 1) {
      recommendation = 'New Regime';
      savings = diff;
    } else if (diff < -1) {
      recommendation = 'Old Regime';
      savings = Math.abs(diff);
    }

    return {
      gross,
      c80,
      d80,
      hra,
      other,
      newRegime,
      oldRegime,
      recommendation,
      savings,
    };
  }, [annualSalary, deduction80C, deduction80D, hraExemption, otherDeductions]);

  useEffect(() => {
    setCopied(false);
  }, [comparison]);

  const buildReportText = () => {
    const lines = [
      'INDIA INCOME TAX COMPARISON — NEW VS OLD REGIME (FY 2024-25 / AY 2025-26)',
      'DISCLAIMER: Estimates only for salaried individuals (<60 yrs). Not CA or professional tax advice.',
      '------------------------------------------------------------------------',
      `Annual Gross Salary: ${formatINR(Math.round(comparison.gross))}`,
      `Old Regime Deductions Entered: 80C=${formatINR(comparison.c80)}, 80D=${formatINR(comparison.d80)}, HRA=${formatINR(comparison.hra)}, Other=${formatINR(comparison.other)}`,
      '',
      'NEW TAX REGIME (FY 2024-25):',
      `  Standard Deduction: ${formatINR(Math.round(comparison.newRegime.standardDeduction))}`,
      `  Taxable Income: ${formatINR(Math.round(comparison.newRegime.taxableIncome))}`,
      `  Base Tax: ${formatINR(Math.round(comparison.newRegime.baseTax))}`,
      `  Section 87A Rebate / Relief: -${formatINR(Math.round(comparison.newRegime.rebate87A))}`,
      `  Health & Education Cess (4%): ${formatINR(Math.round(comparison.newRegime.cess))}`,
      `  Total Tax Payable: ${formatINR(Math.round(comparison.newRegime.totalTax))} (Effective Rate: ${comparison.newRegime.effectiveRate.toFixed(2)}%)`,
      '',
      'OLD TAX REGIME (FY 2024-25):',
      `  Total Deductions (incl. ₹50,000 Std. Ded.): ${formatINR(Math.round(comparison.oldRegime.totalDeductions))}`,
      `  Taxable Income: ${formatINR(Math.round(comparison.oldRegime.taxableIncome))}`,
      `  Base Tax: ${formatINR(Math.round(comparison.oldRegime.baseTax))}`,
      `  Section 87A Rebate: -${formatINR(Math.round(comparison.oldRegime.rebate87A))}`,
      `  Health & Education Cess (4%): ${formatINR(Math.round(comparison.oldRegime.cess))}`,
      `  Total Tax Payable: ${formatINR(Math.round(comparison.oldRegime.totalTax))} (Effective Rate: ${comparison.oldRegime.effectiveRate.toFixed(2)}%)`,
      '',
      `RECOMMENDATION: ${
        comparison.recommendation === 'Tie'
          ? 'Both regimes yield the same estimated tax.'
          : `${comparison.recommendation} is lower by ${formatINR(Math.round(comparison.savings))}`
      }`,
    ];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReportText());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('india-tax-new-vs-old-fy2425.txt', buildReportText());
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p>
          <strong>Educational Estimate Only — Not CA or Tax Advice:</strong> Calculations follow India FY 2024-25 (AY 2025-26) individual salaried slabs (age below 60) with standard deduction, Section 87A rebate, and 4% Health &amp; Education Cess. Surcharge (income above ₹50L), capital gains, and special incomes are excluded. Consult a Chartered Accountant before filing.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Salary Tax: New vs Old Regime (India FY 2024-25)</h2>
              <p className="text-xs text-slate-500">Live slab-by-slab comparison with Section 87A rebate &amp; 4% cess</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Report'}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download TXT
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label htmlFor="tax-salary" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Annual Gross Salary (₹)
            </label>
            <input
              id="tax-salary"
              type="number"
              min={0}
              step={50000}
              value={annualSalary}
              onChange={(e) => setAnnualSalary(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="tax-80c" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Sec 80C (Max ₹1.5L)
            </label>
            <input
              id="tax-80c"
              type="number"
              min={0}
              max={150000}
              step={10000}
              value={deduction80C}
              onChange={(e) => setDeduction80C(Math.min(150000, Number(e.target.value)))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="tax-80d" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Sec 80D Medical (₹)
            </label>
            <input
              id="tax-80d"
              type="number"
              min={0}
              max={100000}
              step={5000}
              value={deduction80D}
              onChange={(e) => setDeduction80D(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="tax-hra" className="mb-1.5 block text-xs font-semibold text-slate-700">
              HRA Exemption (₹)
            </label>
            <input
              id="tax-hra"
              type="number"
              min={0}
              step={10000}
              value={hraExemption}
              onChange={(e) => setHraExemption(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="tax-other" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Home Loan / 80CCD (₹)
            </label>
            <input
              id="tax-other"
              type="number"
              min={0}
              step={10000}
              value={otherDeductions}
              onChange={(e) => setOtherDeductions(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
        </div>

        <div
          data-testid="tax-recommendation"
          className="mt-6 rounded-xl border border-[#16A34A]/30 bg-[#16A34A]/10 p-4"
        >
          <p className="text-xs font-bold uppercase tracking-wide text-[#15803D]">Estimated Recommendation</p>
          <p className="mt-1 text-lg font-extrabold text-[#0A1633]">
            {comparison.recommendation === 'Tie'
              ? 'Both New and Old Regimes result in the same estimated tax.'
              : `${comparison.recommendation} is lower — estimated savings of ${formatINR(Math.round(comparison.savings))}/year`}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[#0A1633]/20 bg-[#0A1633] p-5 text-white">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#E5C158]">New Tax Regime (FY 2024-25)</span>
              {comparison.recommendation === 'New Regime' && (
                <span className="rounded bg-[#16A34A] px-2 py-0.5 text-xs font-bold text-white">Lower Tax</span>
              )}
            </div>
            <p data-testid="tax-new-total" className="mt-2 text-2xl font-extrabold text-white">
              {formatINR(Math.round(comparison.newRegime.totalTax))}
            </p>
            <div className="mt-3 space-y-1 text-xs text-slate-300">
              <p>Standard Deduction: {formatINR(Math.round(comparison.newRegime.standardDeduction))}</p>
              <p>Taxable Income: {formatINR(Math.round(comparison.newRegime.taxableIncome))}</p>
              <p>Effective Tax Rate: {comparison.newRegime.effectiveRate.toFixed(2)}%</p>
              <p>Est. Monthly In-Hand: {formatINR(Math.round(comparison.newRegime.annualInHand / 12))}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#0A1633]">Old Tax Regime (FY 2024-25)</span>
              {comparison.recommendation === 'Old Regime' && (
                <span className="rounded bg-[#16A34A] px-2 py-0.5 text-xs font-bold text-white">Lower Tax</span>
              )}
            </div>
            <p data-testid="tax-old-total" className="mt-2 text-2xl font-extrabold text-[#0A1633]">
              {formatINR(Math.round(comparison.oldRegime.totalTax))}
            </p>
            <div className="mt-3 space-y-1 text-xs text-slate-600">
              <p>Total Deductions (incl. ₹50K Std.): {formatINR(Math.round(comparison.oldRegime.totalDeductions))}</p>
              <p>Taxable Income: {formatINR(Math.round(comparison.oldRegime.taxableIncome))}</p>
              <p>Effective Tax Rate: {comparison.oldRegime.effectiveRate.toFixed(2)}%</p>
              <p>Est. Monthly In-Hand: {formatINR(Math.round(comparison.oldRegime.annualInHand / 12))}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-[#0A1633]">New Regime Slab Breakdown (FY 2024-25)</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-2.5 py-2 font-semibold">Income Slab</th>
                  <th className="px-2.5 py-2 font-semibold">Rate</th>
                  <th className="px-2.5 py-2 font-semibold">Taxable</th>
                  <th className="px-2.5 py-2 font-semibold">Tax</th>
                </tr>
              </thead>
              <tbody>
                {comparison.newRegime.slabs.map((s) => (
                  <tr key={s.label} className="border-b border-slate-100">
                    <td className="px-2.5 py-2 font-medium text-[#0A1633]">{s.label}</td>
                    <td className="px-2.5 py-2 text-slate-600">{s.ratePct}%</td>
                    <td className="px-2.5 py-2 text-slate-700">{formatINR(Math.round(s.taxableInSlab))}</td>
                    <td className="px-2.5 py-2 font-semibold text-[#0A1633]">{formatINR(Math.round(s.tax))}</td>
                  </tr>
                ))}
                <tr className="border-b border-slate-100 bg-slate-50">
                  <td colSpan={3} className="px-2.5 py-2 font-semibold text-slate-600">Section 87A Rebate / Relief</td>
                  <td className="px-2.5 py-2 font-semibold text-[#16A34A]">
                    -{formatINR(Math.round(comparison.newRegime.rebate87A))}
                  </td>
                </tr>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <td colSpan={3} className="px-2.5 py-2 font-semibold text-slate-600">Health &amp; Education Cess (4%)</td>
                  <td className="px-2.5 py-2 font-semibold text-slate-700">
                    {formatINR(Math.round(comparison.newRegime.cess))}
                  </td>
                </tr>
                <tr className="bg-[#0A1633]/5 font-bold text-[#0A1633]">
                  <td colSpan={3} className="px-2.5 py-2.5">Total Estimated Tax (New)</td>
                  <td className="px-2.5 py-2.5">{formatINR(Math.round(comparison.newRegime.totalTax))}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Old Regime Slab Breakdown (FY 2024-25)</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-2.5 py-2 font-semibold">Income Slab</th>
                  <th className="px-2.5 py-2 font-semibold">Rate</th>
                  <th className="px-2.5 py-2 font-semibold">Taxable</th>
                  <th className="px-2.5 py-2 font-semibold">Tax</th>
                </tr>
              </thead>
              <tbody>
                {comparison.oldRegime.slabs.map((s) => (
                  <tr key={s.label} className="border-b border-slate-100">
                    <td className="px-2.5 py-2 font-medium text-[#0A1633]">{s.label}</td>
                    <td className="px-2.5 py-2 text-slate-600">{s.ratePct}%</td>
                    <td className="px-2.5 py-2 text-slate-700">{formatINR(Math.round(s.taxableInSlab))}</td>
                    <td className="px-2.5 py-2 font-semibold text-[#0A1633]">{formatINR(Math.round(s.tax))}</td>
                  </tr>
                ))}
                <tr className="border-b border-slate-100 bg-slate-50">
                  <td colSpan={3} className="px-2.5 py-2 font-semibold text-slate-600">Section 87A Rebate</td>
                  <td className="px-2.5 py-2 font-semibold text-[#16A34A]">
                    -{formatINR(Math.round(comparison.oldRegime.rebate87A))}
                  </td>
                </tr>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <td colSpan={3} className="px-2.5 py-2 font-semibold text-slate-600">Health &amp; Education Cess (4%)</td>
                  <td className="px-2.5 py-2 font-semibold text-slate-700">
                    {formatINR(Math.round(comparison.oldRegime.cess))}
                  </td>
                </tr>
                <tr className="bg-[#0A1633]/5 font-bold text-[#0A1633]">
                  <td colSpan={3} className="px-2.5 py-2.5">Total Estimated Tax (Old)</td>
                  <td className="px-2.5 py-2.5">{formatINR(Math.round(comparison.oldRegime.totalTax))}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
