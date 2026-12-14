import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Car, Check, Copy, FileSpreadsheet, Image as ImageIcon } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadChartPng,
  downloadCsvFile,
  drawDonutChart,
  formatCompactINR,
  formatINR,
} from './calc29Export';

export const CarEmiDownPaymentTool: React.FC = () => {
  const [carPrice, setCarPrice] = useState<number>(1000000);
  const [downPaymentPct, setDownPaymentPct] = useState<number>(20);
  const [annualRate, setAnnualRate] = useState<number>(9.0);
  const [tenureYears, setTenureYears] = useState<number>(5);
  const [rtoPct, setRtoPct] = useState<number>(10);
  const [insurancePct, setInsurancePct] = useState<number>(4);
  const [accessories, setAccessories] = useState<number>(25000);
  const [copied, setCopied] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const result = useMemo(() => {
    const price = Math.max(0, Number.isFinite(carPrice) ? carPrice : 0);
    const dpPct = Math.min(90, Math.max(0, Number.isFinite(downPaymentPct) ? downPaymentPct : 0));
    const rate = Math.max(0, Number.isFinite(annualRate) ? annualRate : 0);
    const years = Math.min(10, Math.max(1, Math.round(Number.isFinite(tenureYears) ? tenureYears : 1)));
    const months = years * 12;

    const downPaymentAmount = price * (dpPct / 100);
    const loanAmount = Math.max(0, price - downPaymentAmount);
    const r = rate / 12 / 100;

    let emi = 0;
    if (loanAmount > 0 && months > 0) {
      if (r === 0) {
        emi = loanAmount / months;
      } else {
        const factor = Math.pow(1 + r, months);
        emi = (loanAmount * r * factor) / (factor - 1);
      }
    }

    const totalLoanPayment = emi * months;
    const totalInterest = Math.max(0, totalLoanPayment - loanAmount);

    const rtoCost = price * (Math.max(0, Number.isFinite(rtoPct) ? rtoPct : 0) / 100);
    const insuranceCost = price * (Math.max(0, Number.isFinite(insurancePct) ? insurancePct : 0) / 100);
    const accCost = Math.max(0, Number.isFinite(accessories) ? accessories : 0);
    const onRoadPrice = price + rtoCost + insuranceCost + accCost;
    const upfrontCashNeeded = downPaymentAmount + rtoCost + insuranceCost + accCost;
    const totalCostOfOwnership = onRoadPrice + totalInterest;

    return {
      price,
      dpPct,
      rate,
      years,
      months,
      downPaymentAmount,
      loanAmount,
      emi,
      totalLoanPayment,
      totalInterest,
      rtoCost,
      insuranceCost,
      accCost,
      onRoadPrice,
      upfrontCashNeeded,
      totalCostOfOwnership,
    };
  }, [carPrice, downPaymentPct, annualRate, tenureYears, rtoPct, insurancePct, accessories]);

  useEffect(() => {
    setCopied(false);
    drawDonutChart(
      canvasRef.current,
      [
        { label: 'Down Payment', value: result.downPaymentAmount, color: '#E5C158' },
        { label: 'Loan Principal', value: result.loanAmount, color: '#0A1633' },
        { label: 'Total Interest', value: result.totalInterest, color: '#16A34A' },
      ],
      'Car + Interest',
      formatCompactINR(result.price + result.totalInterest),
    );
  }, [result]);

  const handleCopy = async () => {
    const summary = [
      'Car EMI & On-Road Down Payment Report',
      `Ex-Showroom Car Price: ${formatINR(Math.round(result.price))}`,
      `Down Payment (${result.dpPct}%): ${formatINR(Math.round(result.downPaymentAmount))}`,
      `Loan Amount: ${formatINR(Math.round(result.loanAmount))} @ ${result.rate}% for ${result.years} yrs (${result.months} mos)`,
      `Monthly EMI: ${formatINR(Math.round(result.emi))}`,
      `Total Loan Interest: ${formatINR(Math.round(result.totalInterest))}`,
      `Estimated On-Road Price: ${formatINR(Math.round(result.onRoadPrice))}`,
      `Estimated Upfront Cash (DP + RTO + Insurance + Acc.): ${formatINR(Math.round(result.upfrontCashNeeded))}`,
    ].join('\n');
    const ok = await copyTextToClipboard(summary);
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Cost Component', 'Amount (INR)', 'Notes'],
      ['Ex-Showroom Car Price', Math.round(result.price), 'Base vehicle price'],
      ['RTO & Road Tax', Math.round(result.rtoCost), `${rtoPct}% of ex-showroom`],
      ['1-Year Comprehensive Insurance', Math.round(result.insuranceCost), `${insurancePct}% of ex-showroom`],
      ['Accessories & Handling', Math.round(result.accCost), 'Optional dealer extras'],
      ['Estimated On-Road Price', Math.round(result.onRoadPrice), 'Ex-showroom + RTO + Insurance + Accessories'],
      ['Down Payment', Math.round(result.downPaymentAmount), `${result.dpPct}% of car price`],
      ['Loan Amount Financed', Math.round(result.loanAmount), `${result.rate}% p.a. for ${result.months} months`],
      ['Monthly Car EMI', Math.round(result.emi), `${result.months} installments`],
      ['Total Interest Payable', Math.round(result.totalInterest), 'Interest over full tenure'],
      ['Total Outflow (On-Road + Interest)', Math.round(result.totalCostOfOwnership), 'Complete ownership outlay'],
    ];
    downloadCsvFile('car-emi-on-road-estimate.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Car className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Car EMI &amp; Down Payment Calculator</h2>
              <p className="text-xs text-slate-500">Calculate monthly EMI, loan amount, down payment &amp; on-road price breakdown</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Result'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#E5C158]" />
              Download CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="car-price" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Car Ex-Showroom Price (₹)
            </label>
            <input
              id="car-price"
              type="number"
              min={50000}
              step={25000}
              value={carPrice}
              onChange={(e) => setCarPrice(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="car-dp" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Down Payment (%)
            </label>
            <input
              id="car-dp"
              type="number"
              min={0}
              max={90}
              step={5}
              value={downPaymentPct}
              onChange={(e) => setDownPaymentPct(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="car-rate" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Loan Interest Rate (% p.a.)
            </label>
            <input
              id="car-rate"
              type="number"
              min={0}
              max={25}
              step={0.1}
              value={annualRate}
              onChange={(e) => setAnnualRate(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="car-tenure" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Loan Tenure (Years)
            </label>
            <input
              id="car-tenure"
              type="number"
              min={1}
              max={10}
              step={1}
              value={tenureYears}
              onChange={(e) => setTenureYears(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="car-rto" className="mb-1 block text-xs font-medium text-slate-600">
              RTO &amp; Road Tax (%)
            </label>
            <input
              id="car-rto"
              type="number"
              min={0}
              max={30}
              step={0.5}
              value={rtoPct}
              onChange={(e) => setRtoPct(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="car-ins" className="mb-1 block text-xs font-medium text-slate-600">
              Insurance (%)
            </label>
            <input
              id="car-ins"
              type="number"
              min={0}
              max={15}
              step={0.5}
              value={insurancePct}
              onChange={(e) => setInsurancePct(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="car-acc" className="mb-1 block text-xs font-medium text-slate-600">
              Accessories &amp; Fastag (₹)
            </label>
            <input
              id="car-acc"
              type="number"
              min={0}
              step={5000}
              value={accessories}
              onChange={(e) => setAccessories(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633]"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#0A1633]/15 bg-[#0A1633] p-4 text-white">
            <p className="text-xs font-medium text-slate-300">Monthly Car EMI</p>
            <p data-testid="car-emi" className="mt-1 text-xl font-extrabold text-[#E5C158]">
              {formatINR(Math.round(result.emi))}
            </p>
            <p className="mt-1 text-xs text-slate-300">for {result.months} months</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs font-medium text-slate-600">Loan Amount</p>
            <p data-testid="car-loan" className="mt-1 text-xl font-extrabold text-[#0A1633]">
              {formatINR(Math.round(result.loanAmount))}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Down Payment: {formatINR(Math.round(result.downPaymentAmount))}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs font-medium text-slate-600">Total Interest</p>
            <p className="mt-1 text-xl font-extrabold text-[#16A34A]">
              {formatINR(Math.round(result.totalInterest))}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Total Loan Paid: {formatINR(Math.round(result.totalLoanPayment))}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs font-medium text-slate-600">Est. On-Road Price</p>
            <p data-testid="car-onroad" className="mt-1 text-xl font-extrabold text-[#0A1633]">
              {formatINR(Math.round(result.onRoadPrice))}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Upfront cash: {formatINR(Math.round(result.upfrontCashNeeded))}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0A1633]">Down Payment vs Loan vs Interest</h3>
            <button
              type="button"
              onClick={() => downloadChartPng(canvasRef.current, 'car-emi-pie-chart.png')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Save Chart PNG
            </button>
          </div>
          <canvas ref={canvasRef} className="w-full rounded-xl border border-slate-100" />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-[#0A1633]">On-Road Price Estimate Table</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2.5 font-semibold">Component</th>
                  <th className="px-3 py-2.5 font-semibold">Basis</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="px-3 py-2 font-medium text-[#0A1633]">Ex-Showroom Price</td>
                  <td className="px-3 py-2 text-slate-500">Base price</td>
                  <td className="px-3 py-2 text-right font-semibold">{formatINR(Math.round(result.price))}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="px-3 py-2 font-medium text-[#0A1633]">RTO &amp; Road Tax</td>
                  <td className="px-3 py-2 text-slate-500">{rtoPct}% estimate</td>
                  <td className="px-3 py-2 text-right">{formatINR(Math.round(result.rtoCost))}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="px-3 py-2 font-medium text-[#0A1633]">Insurance</td>
                  <td className="px-3 py-2 text-slate-500">{insurancePct}% estimate</td>
                  <td className="px-3 py-2 text-right">{formatINR(Math.round(result.insuranceCost))}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="px-3 py-2 font-medium text-[#0A1633]">Accessories &amp; Fastag</td>
                  <td className="px-3 py-2 text-slate-500">Flat add-on</td>
                  <td className="px-3 py-2 text-right">{formatINR(Math.round(result.accCost))}</td>
                </tr>
                <tr className="border-b border-slate-200 bg-[#FAF8F3] font-bold text-[#0A1633]">
                  <td className="px-3 py-2.5">Estimated On-Road Price</td>
                  <td className="px-3 py-2.5 text-slate-500">Total vehicle cost</td>
                  <td className="px-3 py-2.5 text-right">{formatINR(Math.round(result.onRoadPrice))}</td>
                </tr>
                <tr className="bg-[#0A1633]/5 font-bold text-[#0A1633]">
                  <td className="px-3 py-2.5">Total Outflow (On-Road + Interest)</td>
                  <td className="px-3 py-2.5 text-slate-500">Full loan period</td>
                  <td className="px-3 py-2.5 text-right">{formatINR(Math.round(result.totalCostOfOwnership))}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
