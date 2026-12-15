import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Paintbrush } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, fmtNum } from './daily45Export';

const COVERAGE_SQFT_PER_LITRE = 120;

export const PaintCalculatorTool: React.FC = () => {
  const [lengthStr, setLengthStr] = useState<string>('15');
  const [widthStr, setWidthStr] = useState<string>('12');
  const [heightStr, setHeightStr] = useState<string>('10');
  const [coatsStr, setCoatsStr] = useState<string>('2');
  const [deductStr, setDeductStr] = useState<string>('36');
  const [priceStr, setPriceStr] = useState<string>('450');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const length = parseFloat(lengthStr);
    const width = parseFloat(widthStr);
    const height = parseFloat(heightStr);
    const coats = Math.round(parseFloat(coatsStr));
    const deduct = parseFloat(deductStr);
    const price = parseFloat(priceStr);

    if (!Number.isFinite(length) || length <= 0 || !Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
      return { error: 'Enter positive room dimensions (length, width, height in feet).' };
    }
    if (!Number.isFinite(coats) || coats < 1 || coats > 10) return { error: 'Enter number of coats between 1 and 10.' };
    if (!Number.isFinite(deduct) || deduct < 0) return { error: 'Door/window deduction cannot be negative.' };
    if (!Number.isFinite(price) || price < 0) return { error: 'Paint price per litre cannot be negative.' };

    const grossWallArea = 2 * (length + width) * height;
    const netWallArea = Math.max(0, grossWallArea - deduct);
    const totalCoatArea = netWallArea * coats;
    const paintLitres = totalCoatArea / COVERAGE_SQFT_PER_LITRE;
    const primerLitres = netWallArea / COVERAGE_SQFT_PER_LITRE;
    const paintBuyLitres = Math.ceil(paintLitres);
    const primerBuyLitres = Math.ceil(primerLitres);
    const estimatedPaintCost = paintLitres * price;
    const buyRoundedCost = paintBuyLitres * price;

    return {
      error: null,
      length,
      width,
      height,
      coats,
      deduct,
      price,
      grossWallArea,
      netWallArea,
      totalCoatArea,
      paintLitres,
      primerLitres,
      paintBuyLitres,
      primerBuyLitres,
      estimatedPaintCost,
      buyRoundedCost,
    };
  }, [lengthStr, widthStr, heightStr, coatsStr, deductStr, priceStr]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Room Paint & Primer Estimate',
      '============================',
      `Room Dimensions: ${calc.length} ft × ${calc.width} ft × ${calc.height} ft (height)`,
      `Gross Wall Area: ${fmtNum(calc.grossWallArea, 1)} sq ft`,
      `Doors/Windows Deduction: ${fmtNum(calc.deduct, 1)} sq ft`,
      `Net Paintable Wall Area: ${fmtNum(calc.netWallArea, 1)} sq ft`,
      `Coats: ${calc.coats} (Total Area: ${fmtNum(calc.totalCoatArea, 1)} sq ft)`,
      `Coverage Rate: 1 litre = ${COVERAGE_SQFT_PER_LITRE} sq ft / coat`,
      '',
      `Paint Needed: ${fmtNum(calc.paintLitres, 2)} L (Buy ${calc.paintBuyLitres} L)`,
      `Primer Needed (1 coat): ${fmtNum(calc.primerLitres, 2)} L (Buy ${calc.primerBuyLitres} L)`,
      `Estimated Paint Cost (@ ${fmtNum(calc.price, 2)}/L): ${fmtNum(calc.estimatedPaintCost, 2)} (Rounded purchase: ${fmtNum(calc.buyRoundedCost, 2)})`,
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('room-paint-estimate.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Paintbrush className="w-5 h-5 text-indigo-600" />
            Room Wall Paint &amp; Primer Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Calculate net wall area, paint litres needed (1 litre = 120 sq ft per coat), primer litres, and total paint cost.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          <div>
            <label htmlFor="pnt-l" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Length (ft)
            </label>
            <input
              id="pnt-l"
              type="number"
              step="0.5"
              value={lengthStr}
              onChange={(e) => {
                setLengthStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="pnt-w" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Width (ft)
            </label>
            <input
              id="pnt-w"
              type="number"
              step="0.5"
              value={widthStr}
              onChange={(e) => {
                setWidthStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="pnt-h" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Wall Height (ft)
            </label>
            <input
              id="pnt-h"
              type="number"
              step="0.5"
              value={heightStr}
              onChange={(e) => {
                setHeightStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="pnt-coats" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Paint Coats
            </label>
            <input
              id="pnt-coats"
              type="number"
              min="1"
              max="10"
              value={coatsStr}
              onChange={(e) => {
                setCoatsStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="pnt-ded" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Doors/Windows (sq ft)
            </label>
            <input
              id="pnt-ded"
              type="number"
              min="0"
              step="1"
              value={deductStr}
              onChange={(e) => {
                setDeductStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="pnt-price" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Paint Price / Litre
            </label>
            <input
              id="pnt-price"
              type="number"
              step="any"
              value={priceStr}
              onChange={(e) => {
                setPriceStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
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
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-600">Net Wall Area</p>
                <p className="text-2xl font-extrabold text-slate-900" data-testid="paint-area">
                  {fmtNum(calc.netWallArea, 1)} sq ft
                </p>
                <p className="text-xs text-slate-500">Gross: {fmtNum(calc.grossWallArea, 1)} sq ft</p>
              </div>
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-bold uppercase text-indigo-700">Paint Needed</p>
                <p className="text-2xl font-extrabold text-indigo-950" data-testid="paint-litres">
                  {fmtNum(calc.paintLitres, 2)} L
                </p>
                <p className="text-xs text-indigo-800">Buy {calc.paintBuyLitres} L ({calc.coats} coats @ 120 sq ft/L)</p>
              </div>
              <div className="rounded-2xl border border-sky-200 bg-sky-50/80 p-4">
                <p className="text-xs font-bold uppercase text-sky-700">Primer Needed</p>
                <p className="text-2xl font-extrabold text-sky-950" data-testid="primer-litres">
                  {fmtNum(calc.primerLitres, 2)} L
                </p>
                <p className="text-xs text-sky-800">Buy {calc.primerBuyLitres} L (1 coat)</p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-bold uppercase text-emerald-700">Paint Cost Est.</p>
                <p className="text-2xl font-extrabold text-emerald-950" data-testid="paint-cost">
                  {fmtNum(calc.estimatedPaintCost, 2)}
                </p>
                <p className="text-xs text-emerald-800">Rounded ({calc.paintBuyLitres} L): {fmtNum(calc.buyRoundedCost, 2)}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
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
