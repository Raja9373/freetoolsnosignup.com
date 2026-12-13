import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { calculateDiscount } from '../../engines/calculatorBatch10Engine';

const CURRENCIES = [
  { code: 'INR', symbol: '₹', locale: 'en-IN' },
  { code: 'USD', symbol: '$', locale: 'en-US' },
  { code: 'EUR', symbol: '€', locale: 'de-DE' },
  { code: 'GBP', symbol: '£', locale: 'en-GB' },
];

const QUICK_DISCOUNTS = [10, 15, 20, 25, 30, 40, 50, 60, 75];

export const DiscountCalculatorTool: React.FC = () => {
  const [currencyCode, setCurrencyCode] = useState('INR');
  const [priceStr, setPriceStr] = useState('2500');
  const [discountStr, setDiscountStr] = useState('20');
  const [extraDiscountStr, setExtraDiscountStr] = useState('0');
  const [taxStr, setTaxStr] = useState('0');
  const [copied, setCopied] = useState(false);

  const curr = CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];
  const fmtMoney = (n: number) =>
    `${curr.symbol}${n.toLocaleString(curr.locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const res = useMemo(
    () =>
      calculateDiscount(
        Number(priceStr) || 0,
        Number(discountStr) || 0,
        Number(extraDiscountStr) || 0,
        Number(taxStr) || 0,
      ),
    [priceStr, discountStr, extraDiscountStr, taxStr],
  );

  const payPct =
    res.originalPrice > 0
      ? Math.max(0, Math.min(100, (res.subtotalAfterDiscounts / res.originalPrice) * 100))
      : 100;
  const savedPct = Math.max(0, 100 - payPct);

  const handleCopy = async () => {
    const text = [
      `Original Price: ${fmtMoney(res.originalPrice)}`,
      `Discount: ${discountStr}%${Number(extraDiscountStr) > 0 ? ` + Extra ${extraDiscountStr}%` : ''}`,
      `Total You Save: ${fmtMoney(res.totalSaved)} (${res.effectiveDiscountPct.toFixed(2)}% off)`,
      Number(taxStr) > 0 ? `Tax (${taxStr}%): ${fmtMoney(res.taxAmount)}` : null,
      `Final Price: ${fmtMoney(res.finalPrice)}`,
    ]
      .filter(Boolean)
      .join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Currency + Quick % Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#0A1633]/10">
        <div className="inline-flex p-1 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12">
          {CURRENCIES.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => setCurrencyCode(c.code)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                currencyCode === c.code
                  ? 'bg-[#0A1633] text-white'
                  : 'text-[#0A1633]/70 hover:text-[#0A1633]'
              }`}
            >
              {c.code} ({c.symbol})
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[10, 20, 25, 30, 50].map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => setDiscountStr(String(pct))}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                Number(discountStr) === pct
                  ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                  : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/12'
              }`}
            >
              {pct}% Off
            </button>
          ))}
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 space-y-4">
          <div>
            <label htmlFor="disc-price" className="block text-xs font-bold text-[#0A1633] mb-1.5">
              Original Price ({curr.symbol})
            </label>
            <input
              id="disc-price"
              data-testid="discount-price-input"
              type="number"
              min={0}
              step={10}
              value={priceStr}
              onChange={(e) => setPriceStr(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-base font-bold text-[#0A1633]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="disc-pct" className="text-xs font-bold text-[#0A1633]">
                Discount Percentage (%)
              </label>
              <input
                id="disc-pct"
                data-testid="discount-pct-input"
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={discountStr}
                onChange={(e) => setDiscountStr(e.target.value)}
                className="w-24 px-3 py-1.5 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] text-right font-mono tabular-nums text-sm font-bold text-[#0A1633]"
              />
            </div>
            <input
              type="range"
              min={0}
              max={95}
              step={1}
              value={Math.min(95, Number(discountStr) || 0)}
              onChange={(e) => setDiscountStr(e.target.value)}
              className="w-full accent-[#7C3AED] cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#0A1633]/10">
            <div>
              <label htmlFor="disc-extra" className="block text-xs font-bold text-[#0A1633]/80 mb-1">
                Extra Stacked Discount (% optional)
              </label>
              <input
                id="disc-extra"
                type="number"
                min={0}
                max={100}
                value={extraDiscountStr}
                onChange={(e) => setExtraDiscountStr(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-sm font-semibold text-[#0A1633]"
              />
            </div>
            <div>
              <label htmlFor="disc-tax" className="block text-xs font-bold text-[#0A1633]/80 mb-1">
                Sales Tax / GST (% optional)
              </label>
              <input
                id="disc-tax"
                type="number"
                min={0}
                max={50}
                value={taxStr}
                onChange={(e) => setTaxStr(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-sm font-semibold text-[#0A1633]"
              />
            </div>
          </div>
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-6 rounded-2xl bg-[#0A1633] text-white p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-white/70">Final Price to Pay</div>
                <div
                  data-testid="discount-final-price"
                  className="font-mono tabular-nums text-3xl sm:text-4xl font-extrabold text-[#E5C158]"
                >
                  {fmtMoney(res.finalPrice)}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white font-semibold cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#E5C158]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/15">
              <div>
                <div className="text-[11px] text-white/70">Total You Save</div>
                <div
                  data-testid="discount-saved-amount"
                  className="font-mono tabular-nums text-lg font-extrabold text-emerald-300"
                >
                  {fmtMoney(res.totalSaved)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-white/70">Effective Discount</div>
                <div className="font-mono tabular-nums text-lg font-extrabold text-white">
                  {res.effectiveDiscountPct.toFixed(2)}%
                </div>
              </div>
            </div>

            {res.taxAmount > 0 && (
              <div className="text-xs text-white/80">
                Subtotal after discount: <strong className="font-mono tabular-nums">{fmtMoney(res.subtotalAfterDiscounts)}</strong> · Tax ({taxStr}%):{' '}
                <strong className="font-mono tabular-nums">{fmtMoney(res.taxAmount)}</strong>
              </div>
            )}
          </div>

          {/* Visual Price vs Savings Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-white/75">
              <span>You Pay ({payPct.toFixed(0)}%)</span>
              <span>You Save ({savedPct.toFixed(0)}%)</span>
            </div>
            <div className="w-full h-3 rounded-full bg-white/15 overflow-hidden flex">
              <div className="h-full bg-[#E5C158]" style={{ width: `${payPct}%` }} />
              <div className="h-full bg-[#7C3AED]" style={{ width: `${savedPct}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Discount Comparison Table */}
      <div className="space-y-2 pt-2 border-t border-[#0A1633]/10">
        <h3 className="text-sm font-bold text-[#0A1633]">
          Discount Comparison Chart for {fmtMoney(res.originalPrice)}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#FAF8F3] border-b border-[#0A1633]/12 text-[#0A1633]/75">
                <th className="py-2.5 px-3 font-bold">Discount %</th>
                <th className="py-2.5 px-3 font-bold text-right">Amount Saved</th>
                <th className="py-2.5 px-3 font-bold text-right">Sale Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A1633]/8 font-mono tabular-nums">
              {QUICK_DISCOUNTS.map((pct) => {
                const row = calculateDiscount(res.originalPrice, pct, 0, Number(taxStr) || 0);
                return (
                  <tr
                    key={pct}
                    className={
                      Math.abs(Number(discountStr) - pct) < 0.01
                        ? 'bg-[#C9A227]/12 font-bold'
                        : 'hover:bg-[#FAF8F3]/70'
                    }
                  >
                    <td className="py-2 px-3 font-bold text-[#7C3AED]">{pct}% Off</td>
                    <td className="py-2 px-3 text-right text-emerald-700">
                      −{fmtMoney(row.totalSaved)}
                    </td>
                    <td className="py-2 px-3 text-right font-bold text-[#0A1633]">
                      {fmtMoney(row.finalPrice)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
