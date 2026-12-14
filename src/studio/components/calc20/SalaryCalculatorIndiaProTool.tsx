import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  calculateSalaryIndia,
  downloadCsvReport,
  downloadPdfCalcReport,
  drawPieCanvasChart,
  formatInr,
} from '../../engines/calcBatch20Engine';

export const SalaryCalculatorIndiaProTool: React.FC = () => {
  const [ctcAnnual, setCtcAnnual] = useState(1200000);
  const [basicPct, setBasicPct] = useState(40);
  const [hraPctOfBasic, setHraPctOfBasic] = useState(50);
  const [pfMode, setPfMode] = useState<'12pct' | 'capped1800'>('12pct');
  const [profTaxMonthly, setProfTaxMonthly] = useState(200);
  const [annualBonus, setAnnualBonus] = useState(0);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const calc = useMemo(
    () =>
      calculateSalaryIndia({
        ctcAnnual,
        basicPct,
        hraPctOfBasic,
        pfMode,
        professionalTaxMonthly: profTaxMonthly,
        annualBonus,
      }),
    [ctcAnnual, basicPct, hraPctOfBasic, pfMode, profTaxMonthly, annualBonus],
  );

  useEffect(() => {
    setCopied(false);
    if (!canvasRef.current) return;
    drawPieCanvasChart(
      canvasRef.current,
      [
        { label: 'In-Hand', value: calc.netInHandAnnual, color: '#0A1633' },
        { label: 'PF (Emp+Er)', value: calc.employeePfAnnual + calc.employerPfAnnual, color: '#7C3AED' },
        { label: 'Tax + PT', value: calc.incomeTaxAnnual + calc.professionalTaxAnnual, color: '#C9A227' },
      ],
      'Monthly Net',
      formatInr(calc.netInHandMonthly),
    );
  }, [calc]);

  const rows: Array<[string, number, number]> = [
    ['Basic Salary', calc.basicAnnual / 12, calc.basicAnnual],
    ['House Rent Allowance (HRA)', calc.hraAnnual / 12, calc.hraAnnual],
    ['Special Allowance', calc.specialAllowanceAnnual / 12, calc.specialAllowanceAnnual],
    ['Performance Bonus', calc.bonusAnnual / 12, calc.bonusAnnual],
    ['Gross Earnings (Excl. Employer PF)', calc.grossEarningsAnnual / 12, calc.grossEarningsAnnual],
    ['Employer EPF Contribution (Part of CTC)', calc.employerPfAnnual / 12, calc.employerPfAnnual],
    ['Employee EPF Deduction', -calc.employeePfAnnual / 12, -calc.employeePfAnnual],
    ['Professional Tax Deduction', -calc.professionalTaxAnnual / 12, -calc.professionalTaxAnnual],
    ['Income Tax Estimate (New Regime FY 25-26)', -calc.incomeTaxAnnual / 12, -calc.incomeTaxAnnual],
    ['Net In-Hand Salary', calc.netInHandMonthly, calc.netInHandAnnual],
  ];

  const handleCopy = async () => {
    const txt = [
      `Annual CTC: ${formatInr(ctcAnnual)}`,
      `Basic: ${formatInr(calc.basicAnnual)}/yr | HRA: ${formatInr(calc.hraAnnual)}/yr`,
      `Employee PF: ${formatInr(calc.employeePfAnnual)}/yr | Employer PF: ${formatInr(calc.employerPfAnnual)}/yr`,
      `Est. Income Tax (New Regime): ${formatInr(calc.incomeTaxAnnual)}/yr`,
      `Net Monthly In-Hand: ${formatInr(calc.netInHandMonthly)}`,
      `Net Annual In-Hand: ${formatInr(calc.netInHandAnnual)}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleCsv = () => {
    downloadCsvReport(
      `salary-ctc-breakdown-${ctcAnnual}.csv`,
      ['Salary Component', 'Monthly (INR)', 'Annual (INR)'],
      rows.map(([label, m, y]) => [label, m.toFixed(2), y.toFixed(2)]),
    );
  };

  const handlePdf = async () => {
    await downloadPdfCalcReport({
      filename: `salary-inhand-report-${ctcAnnual}.pdf`,
      title: 'CTC to In-Hand Salary Breakdown Report',
      subtitle: `Annual CTC ${formatInr(ctcAnnual)} | Basic ${basicPct}% | HRA ${hraPctOfBasic}% of Basic`,
      summaryRows: [
        ['Annual CTC', formatInr(ctcAnnual)],
        ['Monthly Net In-Hand Salary', formatInr(calc.netInHandMonthly)],
        ['Annual Net In-Hand Salary', formatInr(calc.netInHandAnnual)],
        ['Total PF Saved (Employee + Employer)', formatInr(calc.employeePfAnnual + calc.employerPfAnnual)],
        ['Estimated Income Tax (FY 2025-26)', formatInr(calc.incomeTaxAnnual)],
      ],
      formulaLines: [
        'Formula: Net In-Hand = Gross Earnings (CTC - Employer PF) - Employee PF - Professional Tax - Income Tax',
        `Tax Basis: New Tax Regime FY 2025-26 (INR 75,000 Std Deduction + Sec 87A Rebate <= INR 12L taxable + 4% Cess)`,
      ],
      tableHeaders: ['Component', 'Monthly', 'Annual'],
      tableRows: rows.map(([label, m, y]) => [label, formatInr(m), formatInr(y)]),
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Annual CTC (₹)</span>
              <span className="tabular-nums text-[#7C3AED]">{formatInr(ctcAnnual)}</span>
            </div>
            <input
              type="number"
              min={100000}
              max={100000000}
              step={25000}
              aria-label="Annual CTC"
              value={ctcAnnual}
              onChange={(e) => setCtcAnnual(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={300000}
              max={5000000}
              step={50000}
              value={Math.min(5000000, ctcAnnual)}
              onChange={(e) => setCtcAnnual(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Basic % of CTC</span>
              <input
                type="number"
                min={15}
                max={65}
                aria-label="Basic Salary Percentage"
                value={basicPct}
                onChange={(e) => setBasicPct(Math.max(15, Math.min(65, Number(e.target.value) || 40)))}
                className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">HRA % of Basic</span>
              <input
                type="number"
                min={0}
                max={100}
                aria-label="HRA Percentage"
                value={hraPctOfBasic}
                onChange={(e) => setHraPctOfBasic(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">EPF Rule</span>
              <select
                aria-label="EPF Rule"
                value={pfMode}
                onChange={(e) => setPfMode(e.target.value as '12pct' | 'capped1800')}
                className="mt-1 w-full h-10 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-xs"
              >
                <option value="12pct">12% of Basic</option>
                <option value="capped1800">₹1,800/mo Cap</option>
              </select>
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Prof. Tax (₹/mo)</span>
              <input
                type="number"
                min={0}
                max={2500}
                aria-label="Professional Tax Monthly"
                value={profTaxMonthly}
                onChange={(e) => setProfTaxMonthly(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full h-10 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Annual Bonus (₹)</span>
              <input
                type="number"
                min={0}
                step={10000}
                aria-label="Annual Bonus"
                value={annualBonus}
                onChange={(e) => setAnnualBonus(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full h-10 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-4">
              <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Monthly In-Hand</p>
              <p data-testid="salary-monthly-inhand" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
                {formatInr(calc.netInHandMonthly)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Annual In-Hand</p>
              <p data-testid="salary-annual-inhand" className="mt-1 text-lg font-extrabold text-[#16A34A] tabular-nums">
                {formatInr(calc.netInHandAnnual)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Est. Annual Tax</p>
              <p data-testid="salary-tax" className="mt-1 text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {formatInr(calc.incomeTaxAnnual)}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center">
            <p className="text-xs font-bold text-[#0A1633] self-start mb-1">CTC Allocation Split</p>
            <canvas ref={canvasRef} aria-label="CTC Salary Allocation Pie Chart" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Formula &amp; CTC Breakdown</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          Net In-Hand = (CTC − Employer PF) − Employee PF − Professional Tax − Income Tax (New Regime FY 25-26)
        </p>
        <p className="text-[#0A1633]/80">
          Gross Earnings = {formatInr(calc.grossEarningsAnnual)}/yr • Total Deductions = {formatInr(calc.totalDeductionsAnnual)}/yr • Monthly Take-Home = <strong>{formatInr(calc.netInHandMonthly)}</strong>
        </p>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 bg-white hover:bg-gray-50 text-[#0A1633] text-xs font-bold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Result Copied' : 'Copy Result'}</span>
        </button>
        <button
          type="button"
          onClick={handleCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Download Salary CSV</span>
        </button>
        <button
          type="button"
          onClick={() => void handlePdf()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
        >
          <FileText className="w-4 h-4" />
          <span>Download PDF Report</span>
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
        <table className="w-full text-xs text-right border-collapse tabular-nums">
          <thead className="bg-[#0A1633] text-[#E5C158]">
            <tr>
              <th className="px-3 py-2 text-left">Salary Component</th>
              <th className="px-3 py-2">Monthly</th>
              <th className="px-3 py-2">Annual</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, m, y], idx) => (
              <tr
                key={label}
                className={`border-t border-[#0A1633]/10 ${
                  idx === rows.length - 1
                    ? 'bg-[#0A1633]/5 font-extrabold text-[#0A1633]'
                    : 'odd:bg-white even:bg-[#FAF8F3]'
                }`}
              >
                <td className="px-3 py-1.5 text-left font-semibold text-[#0A1633]">{label}</td>
                <td className={`px-3 py-1.5 ${m < 0 ? 'text-red-600' : ''}`}>{formatInr(m)}</td>
                <td className={`px-3 py-1.5 ${y < 0 ? 'text-red-600' : ''}`}>{formatInr(y)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
