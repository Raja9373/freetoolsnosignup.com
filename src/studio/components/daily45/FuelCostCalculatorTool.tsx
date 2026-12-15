import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Fuel } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, fmtNum } from './daily45Export';

export const FuelCostCalculatorTool: React.FC = () => {
  const [distanceStr, setDistanceStr] = useState<string>('300');
  const [mileageStr, setMileageStr] = useState<string>('15');
  const [priceStr, setPriceStr] = useState<string>('105');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const distance = parseFloat(distanceStr);
    const mileage = parseFloat(mileageStr);
    const price = parseFloat(priceStr);

    if (!Number.isFinite(distance) || distance <= 0) return { error: 'Enter trip distance greater than 0 km.' };
    if (!Number.isFinite(mileage) || mileage <= 0) return { error: 'Enter vehicle mileage greater than 0 km/l.' };
    if (!Number.isFinite(price) || price < 0) return { error: 'Enter fuel price per litre (0 or higher).' };

    const fuelLitres = distance / mileage;
    const totalCost = fuelLitres * price;
    const costPerKm = totalCost / distance;
    const roundTripFuel = fuelLitres * 2;
    const roundTripCost = totalCost * 2;

    return {
      error: null,
      distance,
      mileage,
      price,
      fuelLitres,
      totalCost,
      costPerKm,
      roundTripFuel,
      roundTripCost,
    };
  }, [distanceStr, mileageStr, priceStr]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Fuel Cost Calculation Report',
      '============================',
      `One-Way Distance: ${fmtNum(calc.distance, 1)} km`,
      `Vehicle Mileage: ${fmtNum(calc.mileage, 2)} km/l`,
      `Fuel Price: ${fmtNum(calc.price, 2)} / litre`,
      '',
      `Total Fuel Required (One-Way): ${fmtNum(calc.fuelLitres, 2)} L`,
      `Total Fuel Cost (One-Way): ${fmtNum(calc.totalCost, 2)}`,
      `Cost per km: ${fmtNum(calc.costPerKm, 2)} / km`,
      `Round-Trip Fuel (${fmtNum(calc.distance * 2, 1)} km): ${fmtNum(calc.roundTripFuel, 2)} L`,
      `Round-Trip Cost: ${fmtNum(calc.roundTripCost, 2)}`,
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('fuel-cost-estimate.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Fuel className="w-5 h-5 text-amber-600" />
            Trip Fuel Cost &amp; Mileage Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compute exact fuel volume in litres, one-way total cost, per-kilometre cost, and round-trip budget from distance, mileage, and fuel price.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="fuel-dist" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Distance (km)
            </label>
            <input
              id="fuel-dist"
              type="number"
              step="any"
              value={distanceStr}
              onChange={(e) => {
                setDistanceStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-amber-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="fuel-mil" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Mileage (km/l)
            </label>
            <input
              id="fuel-mil"
              type="number"
              step="0.1"
              value={mileageStr}
              onChange={(e) => {
                setMileageStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-amber-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="fuel-price" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Fuel Price (per litre)
            </label>
            <input
              id="fuel-price"
              type="number"
              step="0.1"
              value={priceStr}
              onChange={(e) => {
                setPriceStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
                <p className="text-xs font-bold uppercase text-amber-800">Total Fuel</p>
                <p className="text-2xl font-extrabold text-amber-950" data-testid="fuel-litres">
                  {fmtNum(calc.fuelLitres, 2)} L
                </p>
                <p className="text-xs text-amber-800">One-way consumption</p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-bold uppercase text-emerald-700">Total Cost</p>
                <p className="text-2xl font-extrabold text-emerald-950" data-testid="fuel-cost">
                  {fmtNum(calc.totalCost, 2)}
                </p>
                <p className="text-xs text-emerald-800">One-way trip</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-600">Cost per km</p>
                <p className="text-2xl font-extrabold text-slate-900" data-testid="fuel-per-km">
                  {fmtNum(calc.costPerKm, 2)}
                </p>
                <p className="text-xs text-slate-500">Running rate / km</p>
              </div>
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-bold uppercase text-indigo-700">Round-Trip Cost</p>
                <p className="text-2xl font-extrabold text-indigo-950" data-testid="fuel-roundtrip">
                  {fmtNum(calc.roundTripCost, 2)}
                </p>
                <p className="text-xs text-indigo-800">{fmtNum(calc.roundTripFuel, 2)} L total</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Estimate' : 'Copy Estimate'}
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
