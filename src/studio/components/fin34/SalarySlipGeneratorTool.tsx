import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, FileText, Printer } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, fmtMoney } from './fin34Export';

export const SalarySlipGeneratorTool: React.FC = () => {
  const [currency, setCurrency] = useState<string>('₹');
  const [company, setCompany] = useState<string>('TechCraft Systems Pvt. Ltd.');
  const [employee, setEmployee] = useState<string>('Ananya Verma (EMP-2041 · Senior Engineer)');
  const [month, setMonth] = useState<string>('December 2026');
  const [basic, setBasic] = useState<number>(50000);
  const [hra, setHra] = useState<number>(20000);
  const [allowances, setAllowances] = useState<number>(15000);
  const [pf, setPf] = useState<number>(3600);
  const [tax, setTax] = useState<number>(4500);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const b = Math.max(0, Number.isFinite(basic) ? basic : 0);
    const h = Math.max(0, Number.isFinite(hra) ? hra : 0);
    const a = Math.max(0, Number.isFinite(allowances) ? allowances : 0);
    const p = Math.max(0, Number.isFinite(pf) ? pf : 0);
    const t = Math.max(0, Number.isFinite(tax) ? tax : 0);

    const gross = b + h + a;
    const totalDeductions = p + t;
    const netSalary = gross - totalDeductions;
    return { b, h, a, p, t, gross, totalDeductions, netSalary };
  }, [basic, hra, allowances, pf, tax]);

  useEffect(() => {
    setCopied(false);
  }, [currency, company, employee, month, calc]);

  const buildSlipText = () =>
    [
      `SALARY PAYSLIP — ${month.toUpperCase()}`,
      `Employer: ${company}`,
      `Employee: ${employee}`,
      '',
      '--- EARNINGS ---',
      `Basic Salary: ${fmtMoney(calc.b, currency)}`,
      `HRA: ${fmtMoney(calc.h, currency)}`,
      `Allowances: ${fmtMoney(calc.a, currency)}`,
      `Gross Salary: ${fmtMoney(calc.gross, currency)}`,
      '',
      '--- DEDUCTIONS ---',
      `Provident Fund (PF): ${fmtMoney(calc.p, currency)}`,
      `Income Tax (TDS): ${fmtMoney(calc.t, currency)}`,
      `Total Deductions: ${fmtMoney(calc.totalDeductions, currency)}`,
      '',
      `NET PAYABLE SALARY: ${fmtMoney(calc.netSalary, currency)}`,
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildSlipText());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile(`salary-slip-${month.toLowerCase().replace(/\s+/g, '-')}.txt`, buildSlipText());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm print:hidden">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Employee Salary Slip Generator</h2>
              <p className="text-xs text-slate-500">Live Gross &amp; Net Pay calculation • Print/PDF &amp; TXT payslip export</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Payslip'}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              <Download className="h-4 w-4" />
              Download .txt
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Printer className="h-4 w-4 text-[#E5C158]" />
              Download PDF (Print)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="slip-company" className="mb-1 block text-xs font-semibold text-slate-700">Company Name</label>
            <input
              id="slip-company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="slip-emp" className="mb-1 block text-xs font-semibold text-slate-700">Employee Name / ID</label>
            <input
              id="slip-emp"
              type="text"
              value={employee}
              onChange={(e) => setEmployee(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="slip-month" className="mb-1 block text-xs font-semibold text-slate-700">Pay Month</label>
            <input
              id="slip-month"
              type="text"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="slip-curr" className="mb-1 block text-xs font-semibold text-slate-700">Currency</label>
            <select
              id="slip-curr"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-[#0A1633]"
            >
              <option value="₹">₹ INR</option>
              <option value="$">$ USD</option>
              <option value="€">€ EUR</option>
              <option value="£">£ GBP</option>
            </select>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
          <div>
            <label htmlFor="slip-basic" className="mb-1 block text-xs font-semibold text-slate-700">Basic Pay</label>
            <input
              id="slip-basic"
              type="number"
              min={0}
              value={basic}
              onChange={(e) => setBasic(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="slip-hra" className="mb-1 block text-xs font-semibold text-slate-700">HRA</label>
            <input
              id="slip-hra"
              type="number"
              min={0}
              value={hra}
              onChange={(e) => setHra(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="slip-allow" className="mb-1 block text-xs font-semibold text-slate-700">Allowances</label>
            <input
              id="slip-allow"
              type="number"
              min={0}
              value={allowances}
              onChange={(e) => setAllowances(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="slip-pf" className="mb-1 block text-xs font-semibold text-slate-700">PF Deduction</label>
            <input
              id="slip-pf"
              type="number"
              min={0}
              value={pf}
              onChange={(e) => setPf(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-red-600"
            />
          </div>
          <div>
            <label htmlFor="slip-tax" className="mb-1 block text-xs font-semibold text-slate-700">Tax / TDS</label>
            <input
              id="slip-tax"
              type="number"
              min={0}
              value={tax}
              onChange={(e) => setTax(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-red-600"
            />
          </div>
        </div>
      </div>

      {/* Printable Salary Slip */}
      <div id="notion-printable-sheet" className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="border-b border-slate-200 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xl font-extrabold text-[#0A1633]">{company}</h3>
              <p className="text-xs text-slate-500">Payslip for {month}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-slate-500">Employee</p>
              <p className="text-sm font-bold text-[#0A1633]">{employee}</p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2 text-left font-semibold">Earnings</th>
                <th className="px-3 py-2 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="px-3 py-2">Basic Salary</td>
                <td className="px-3 py-2 text-right font-semibold">{fmtMoney(calc.b, currency)}</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="px-3 py-2">House Rent Allowance (HRA)</td>
                <td className="px-3 py-2 text-right font-semibold">{fmtMoney(calc.h, currency)}</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="px-3 py-2">Special Allowances</td>
                <td className="px-3 py-2 text-right font-semibold">{fmtMoney(calc.a, currency)}</td>
              </tr>
              <tr className="bg-[#FAF8F3] font-bold text-[#0A1633]">
                <td className="px-3 py-2.5">Gross Earnings</td>
                <td data-testid="slip-gross" className="px-3 py-2.5 text-right">{fmtMoney(calc.gross, currency)}</td>
              </tr>
            </tbody>
          </table>

          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2 text-left font-semibold">Deductions</th>
                <th className="px-3 py-2 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="px-3 py-2">Provident Fund (PF)</td>
                <td className="px-3 py-2 text-right font-semibold text-red-600">{fmtMoney(calc.p, currency)}</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="px-3 py-2">Income Tax / TDS</td>
                <td className="px-3 py-2 text-right font-semibold text-red-600">{fmtMoney(calc.t, currency)}</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="px-3 py-2 text-slate-400">Other Deductions</td>
                <td className="px-3 py-2 text-right text-slate-400">{fmtMoney(0, currency)}</td>
              </tr>
              <tr className="bg-red-50 font-bold text-red-700">
                <td className="px-3 py-2.5">Total Deductions</td>
                <td data-testid="slip-deductions" className="px-3 py-2.5 text-right">
                  {fmtMoney(calc.totalDeductions, currency)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between rounded-xl bg-[#0A1633] px-6 py-4 text-white">
          <span className="text-sm font-semibold text-slate-300">Net Take-Home Salary</span>
          <span data-testid="slip-net" className="text-2xl font-extrabold text-[#E5C158]">
            {fmtMoney(calc.netSalary, currency)}
          </span>
        </div>
      </div>
    </div>
  );
};
