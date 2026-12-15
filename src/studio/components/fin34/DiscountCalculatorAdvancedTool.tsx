import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Tag } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, fmtMoney } from './fin34Export';

export const DiscountCalculatorAdvancedTool: React.FC = () => {
  const [originalPrice, setOriginalPrice] = useState<number>(1000);
  const [discountPct, setDiscountPct] = useState<number>(20);
  const [extraDiscountPct, setExtraDiscountPct] = useState<number>(10);
  const [applyGst, setApplyGst] = useState<boolean>(true);
  const [gstPct, setGstPct] = useState<number>(18);
  const [copied, setCopied] = useState<boolean>(false);

  const breakdown = useMemo(() => {
    const p = Math.max(0, Number.isFinite(originalPrice) ? originalPrice : 0);
    const d1 = Math.max(0, Math.min(100, Number.isFinite(discountPct) ? discountPct : 0));
    const d2 = Math.max(0, Math.min(100, Number.isFinite(extraDiscountPct) ? extraDiscountPct : 0));
    const g = Math.max(0, Math.min(100, Number.isFinite(gstPct) ? gstPct : 0));

    const firstSavings = p * (d1 / 100);
    const afterFirst = p - firstSavings;
    const secondSavings = afterFirst * (d2 / 100);
    const afterSecond = afterFirst - secondSavings;
    const totalSaved = firstSavings + secondSavings;
    const effectiveDiscountPct = p > 0 ? (totalSaved / p) * 100 : 0;
    const gstAmount = applyGst ? afterSecond * (g / 100) : 0;
    const finalPrice = afterSecond + gstAmount;

    return {
      p,
      d1,
      d2,
      g,
      firstSavings,
      afterFirst,
      secondSavings,
      afterSecond,
      totalSaved,
      effectiveDiscountPct,
      gstAmount,
      finalPrice,
    };
  }, [originalPrice, discountPct, extraDiscountPct, applyGst, gstPct]);

  useEffect(() => {
    setCopied(false);
  }, [breakdown]);

  const buildReport = () =>
    [
      'STACKED DISCOUNT & TAX BREAKDOWN',
      `Original Price: ${fmtMoney(breakdown.p)}`,
      `1. First Discount (${breakdown.d1}%): -${fmtMoney(breakdown.firstSavings)} -> ${fmtMoney(breakdown.afterFirst)}`,
      `2. Extra Stacked Discount (${breakdown.d2}%): -${fmtMoney(breakdown.secondSavings)} -> ${fmtMoney(breakdown.afterSecond)}`,
      `Total Discount Saved: ${fmtMoney(breakdown.totalSaved)} (${breakdown.effectiveDiscountPct.toFixed(2)}% combined)`,
      applyGst ? `3. Plus GST (${breakdown.g}%): +${fmtMoney(breakdown.gstAmount)}` : '3. GST: Not Applied',
      `Final Payable Price: ${fmtMoney(breakdown.finalPrice)}`,
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile('discount-breakdown.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Tag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Advanced Stacked Discount &amp; GST Calculator</h2>
              <p className="text-xs text-slate-500">Applies primary + extra stacked percentage discounts with optional GST breakdown</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Breakdown'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .txt
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="disc-orig" className="mb-1.5 block text-xs font-semibold text-slate-700">Original Price</label>
            <input
              id="disc-orig"
              type="number"
              min={0}
              step="any"
              value={originalPrice}
              onChange={(e) => setOriginalPrice(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="disc-1" className="mb-1.5 block text-xs font-semibold text-slate-700">Discount %</label>
            <input
              id="disc-1"
              type="number"
              min={0}
              max={100}
              step="0.5"
              value={discountPct}
              onChange={(e) => setDiscountPct(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="disc-2" className="mb-1.5 block text-xs font-semibold text-slate-700">Extra Stacked Discount %</label>
            <input
              id="disc-2"
              type="number"
              min={0}
              max={100}
              step="0.5"
              value={extraDiscountPct}
              onChange={(e) => setExtraDiscountPct(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="disc-gst" className="mb-1.5 block text-xs font-semibold text-slate-700">GST / Tax %</label>
            <input
              id="disc-gst"
              type="number"
              min={0}
              max={100}
              step="0.5"
              disabled={!applyGst}
              value={gstPct}
              onChange={(e) => setGstPct(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633] disabled:bg-slate-100"
            />
          </div>
        </div>

        <div className="mt-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0A1633]">
            <input
              id="disc-gst-toggle"
              type="checkbox"
              checked={applyGst}
              onChange={(e) => setApplyGst(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0A1633]"
            />
            Add GST / Tax after stacked discounts
          </label>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Final Payable Price</p>
            <p data-testid="disc-final" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {fmtMoney(breakdown.finalPrice)}
            </p>
          </div>
          <div className="rounded-xl border border-[#16A34A]/25 bg-[#16A34A]/10 p-4">
            <p className="text-xs font-semibold text-[#15803D]">Total Discount Saved</p>
            <p data-testid="disc-saved" className="mt-1 text-2xl font-extrabold text-[#15803D]">
              {fmtMoney(breakdown.totalSaved)}
            </p>
            <p className="mt-0.5 text-[11px] text-[#15803D]">{breakdown.effectiveDiscountPct.toFixed(2)}% effective rate</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Discounted Subtotal (Ex-GST)</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0A1633]">{fmtMoney(breakdown.afterSecond)}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Step-by-Step Calculation</h3>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between rounded-lg bg-[#FAF8F3] px-4 py-2.5">
            <span className="text-slate-600">Original Listed Price</span>
            <span className="font-bold text-[#0A1633]">{fmtMoney(breakdown.p)}</span>
          </div>
          <div className="flex justify-between rounded-lg bg-[#FAF8F3] px-4 py-2.5">
            <span className="text-slate-600">Step 1: Primary Discount ({breakdown.d1}%)</span>
            <span className="font-bold text-red-600">-{fmtMoney(breakdown.firstSavings)} → {fmtMoney(breakdown.afterFirst)}</span>
          </div>
          <div className="flex justify-between rounded-lg bg-[#FAF8F3] px-4 py-2.5">
            <span className="text-slate-600">Step 2: Extra Stacked Discount ({breakdown.d2}% of discounted price)</span>
            <span className="font-bold text-red-600">-{fmtMoney(breakdown.secondSavings)} → {fmtMoney(breakdown.afterSecond)}</span>
          </div>
          {applyGst && (
            <div className="flex justify-between rounded-lg bg-[#FAF8F3] px-4 py-2.5">
              <span className="text-slate-600">Step 3: GST ({breakdown.g}% on {fmtMoney(breakdown.afterSecond)})</span>
              <span className="font-bold text-[#0A1633]">+{fmtMoney(breakdown.gstAmount)}</span>
            </div>
          )}
          <div className="flex justify-between rounded-lg bg-[#0A1633] px-4 py-3 text-sm font-extrabold text-white">
            <span>Final Amount</span>
            <span className="text-[#E5C158]">{fmtMoney(breakdown.finalPrice)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
