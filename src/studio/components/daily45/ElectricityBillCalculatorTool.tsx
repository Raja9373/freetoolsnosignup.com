import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Zap } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, fmtNum } from './daily45Export';

export const ElectricityBillCalculatorTool: React.FC = () => {
  const [unitsStr, setUnitsStr] = useState<string>('260');
  const [rate1Str, setRate1Str] = useState<string>('4');
  const [rate2Str, setRate2Str] = useState<string>('6.5');
  const [rate3Str, setRate3Str] = useState<string>('8.5');
  const [fixedStr, setFixedStr] = useState<string>('120');
  const [daysStr, setDaysStr] = useState<string>('30');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const units = parseFloat(unitsStr);
    const rate1 = parseFloat(rate1Str);
    const rate2 = parseFloat(rate2Str);
    const rate3 = parseFloat(rate3Str);
    const fixed = parseFloat(fixedStr);
    const days = Math.round(parseFloat(daysStr));

    if (!Number.isFinite(units) || units < 0) return { error: 'Enter consumed units (kWh) as 0 or greater.' };
    if (!Number.isFinite(rate1) || !Number.isFinite(rate2) || !Number.isFinite(rate3) || rate1 < 0 || rate2 < 0 || rate3 < 0) {
      return { error: 'Enter non-negative rates for all three slabs.' };
    }
    if (!Number.isFinite(fixed) || fixed < 0) return { error: 'Fixed charge cannot be negative.' };
    if (!Number.isFinite(days) || days < 1 || days > 365) return { error: 'Billing cycle days must be between 1 and 365.' };

    const slab1Units = Math.min(units, 100);
    const slab2Units = Math.min(Math.max(units - 100, 0), 100);
    const slab3Units = Math.max(units - 200, 0);

    const slabs = [
      { label: '0 – 100 units', units: slab1Units, rate: rate1, amount: slab1Units * rate1 },
      { label: '101 – 200 units', units: slab2Units, rate: rate2, amount: slab2Units * rate2 },
      { label: '201+ units', units: slab3Units, rate: rate3, amount: slab3Units * rate3 },
    ];

    const energyCharge = slabs.reduce((s, row) => s + row.amount, 0);
    const totalBill = energyCharge + fixed;
    const perDayCost = totalBill / days;
    const effectiveRate = units > 0 ? totalBill / units : 0;

    return {
      error: null,
      units,
      fixed,
      days,
      slabs,
      energyCharge,
      totalBill,
      perDayCost,
      effectiveRate,
    };
  }, [unitsStr, rate1Str, rate2Str, rate3Str, fixedStr, daysStr]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Electricity Bill Slab Breakdown',
      '===============================',
      `Total Consumption: ${fmtNum(calc.units, 1)} units (kWh) over ${calc.days} days`,
      '',
      'Slab-Wise Charges:',
      ...calc.slabs.map(
        (s) => `- ${s.label}: ${fmtNum(s.units, 1)} units × ${fmtNum(s.rate, 2)} = ${fmtNum(s.amount, 2)}`,
      ),
      `Energy Subtotal: ${fmtNum(calc.energyCharge, 2)}`,
      `Fixed Meter Charge: ${fmtNum(calc.fixed, 2)}`,
      '',
      `Total Electricity Bill: ${fmtNum(calc.totalBill, 2)}`,
      `Average Per Day Cost: ${fmtNum(calc.perDayCost, 2)} / day`,
      `Effective Rate per Unit: ${fmtNum(calc.effectiveRate, 2)} / kWh`,
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('electricity-bill-estimate.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            Electricity Bill Slab Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Calculate tiered electricity charges using editable 0–100, 101–200, and 200+ unit slabs plus fixed charge and per-day average.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          <div>
            <label htmlFor="elec-units" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Units Consumed (kWh)
            </label>
            <input
              id="elec-units"
              type="number"
              step="any"
              value={unitsStr}
              onChange={(e) => {
                setUnitsStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-amber-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="elec-fixed" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Fixed Charge
            </label>
            <input
              id="elec-fixed"
              type="number"
              step="any"
              value={fixedStr}
              onChange={(e) => {
                setFixedStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-amber-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="elec-days" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Billing Days
            </label>
            <input
              id="elec-days"
              type="number"
              min="1"
              max="365"
              value={daysStr}
              onChange={(e) => {
                setDaysStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <label htmlFor="slab-1" className="block text-xs font-bold text-slate-600 mb-1">
              Slab 1 Rate (0 – 100 units)
            </label>
            <input
              id="slab-1"
              type="number"
              step="0.1"
              value={rate1Str}
              onChange={(e) => {
                setRate1Str(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900"
            />
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <label htmlFor="slab-2" className="block text-xs font-bold text-slate-600 mb-1">
              Slab 2 Rate (101 – 200 units)
            </label>
            <input
              id="slab-2"
              type="number"
              step="0.1"
              value={rate2Str}
              onChange={(e) => {
                setRate2Str(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900"
            />
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <label htmlFor="slab-3" className="block text-xs font-bold text-slate-600 mb-1">
              Slab 3 Rate (200+ units)
            </label>
            <input
              id="slab-3"
              type="number"
              step="0.1"
              value={rate3Str}
              onChange={(e) => {
                setRate3Str(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900"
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
              <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
                <p className="text-xs font-bold uppercase text-amber-800">Total Bill</p>
                <p className="text-3xl font-extrabold text-amber-950" data-testid="elec-total">
                  {fmtNum(calc.totalBill, 2)}
                </p>
                <p className="text-xs text-amber-800">Energy {fmtNum(calc.energyCharge, 2)} + Fixed {fmtNum(calc.fixed, 2)}</p>
              </div>
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-bold uppercase text-indigo-700">Per Day Cost</p>
                <p className="text-3xl font-extrabold text-indigo-950" data-testid="elec-per-day">
                  {fmtNum(calc.perDayCost, 2)}
                </p>
                <p className="text-xs text-indigo-800">Across {calc.days} days</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-600">Effective Unit Rate</p>
                <p className="text-3xl font-extrabold text-slate-900">{fmtNum(calc.effectiveRate, 2)}</p>
                <p className="text-xs text-slate-500">Per kWh average</p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-2.5 font-bold">Tariff Slab</th>
                    <th className="px-4 py-2.5 font-bold">Units Billed</th>
                    <th className="px-4 py-2.5 font-bold">Rate / Unit</th>
                    <th className="px-4 py-2.5 font-bold">Charge</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white font-mono">
                  {calc.slabs.map((row) => (
                    <tr key={row.label} className="text-slate-700">
                      <td className="px-4 py-2 font-sans font-bold text-slate-900">{row.label}</td>
                      <td className="px-4 py-2">{fmtNum(row.units, 1)}</td>
                      <td className="px-4 py-2">{fmtNum(row.rate, 2)}</td>
                      <td className="px-4 py-2 font-bold text-slate-900">{fmtNum(row.amount, 2)}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 text-slate-800">
                    <td className="px-4 py-2 font-sans font-bold" colSpan={3}>Fixed Meter Charge</td>
                    <td className="px-4 py-2 font-bold">{fmtNum(calc.fixed, 2)}</td>
                  </tr>
                  <tr className="bg-amber-50 text-amber-950 font-bold">
                    <td className="px-4 py-2.5 font-sans" colSpan={3}>Grand Total Bill</td>
                    <td className="px-4 py-2.5">{fmtNum(calc.totalBill, 2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Breakdown' : 'Copy Breakdown'}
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
