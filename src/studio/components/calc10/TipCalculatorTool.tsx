import React, { useMemo, useState } from 'react';
import { Check, Copy, Minus, Plus } from 'lucide-react';
import { calculateTip } from '../../engines/calculatorBatch10Engine';

const CURRENCIES = [
  { code: 'USD', symbol: '$', locale: 'en-US' },
  { code: 'INR', symbol: '₹', locale: 'en-IN' },
  { code: 'EUR', symbol: '€', locale: 'de-DE' },
  { code: 'GBP', symbol: '£', locale: 'en-GB' },
];

const TIP_PRESETS = [10, 12, 15, 18, 20, 25];

export const TipCalculatorTool: React.FC = () => {
  const [currencyCode, setCurrencyCode] = useState('USD');
  const [billStr, setBillStr] = useState('120');
  const [tipPctStr, setTipPctStr] = useState('15');
  const [people, setPeople] = useState(4);
  const [taxPctStr, setTaxPctStr] = useState('0');
  const [roundUp, setRoundUp] = useState(false);
  const [copied, setCopied] = useState(false);

  const curr = CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];
  const fmtMoney = (n: number) =>
    `${curr.symbol}${n.toLocaleString(curr.locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const res = useMemo(
    () =>
      calculateTip(
        Number(billStr) || 0,
        Number(tipPctStr) || 0,
        people,
        Number(taxPctStr) || 0,
      ),
    [billStr, tipPctStr, people, taxPctStr],
  );

  const shownPerPerson = roundUp ? res.roundedTotalPerPerson : res.totalPerPerson;
  const billSharePct =
    res.totalBill > 0 ? Math.round((res.billAmount / res.totalBill) * 100) : 100;
  const tipSharePct = Math.max(0, 100 - billSharePct);

  const handleCopy = async () => {
    const text = [
      `Bill Amount: ${fmtMoney(res.billAmount)}`,
      `Tip (${tipPctStr}%): ${fmtMoney(res.tipAmount)}`,
      `Total Bill: ${fmtMoney(res.totalBill)}`,
      `Split Between ${people} ${people === 1 ? 'Person' : 'People'}: ${fmtMoney(shownPerPerson)} / person (Tip: ${fmtMoney(res.tipPerPerson)} / person)`,
    ].join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Currency Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#0A1633]/10">
        <div className="inline-flex p-1 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12">
          {CURRENCIES.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => setCurrencyCode(c.code)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                currencyCode === c.code ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/70'
              }`}
            >
              {c.code} ({c.symbol})
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A1633] cursor-pointer">
          <input
            type="checkbox"
            checked={roundUp}
            onChange={(e) => setRoundUp(e.target.checked)}
            className="accent-[#7C3AED] w-4 h-4"
          />
          <span>Round up per person</span>
        </label>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 space-y-5">
          <div>
            <label htmlFor="tip-bill" className="block text-xs font-bold text-[#0A1633] mb-1.5">
              Bill Amount ({curr.symbol})
            </label>
            <input
              id="tip-bill"
              data-testid="tip-bill-input"
              type="number"
              min={0}
              step={1}
              value={billStr}
              onChange={(e) => setBillStr(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-lg font-bold text-[#0A1633]"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="tip-pct" className="text-xs font-bold text-[#0A1633]">
                Tip Percentage (%)
              </label>
              <input
                id="tip-pct"
                data-testid="tip-pct-input"
                type="number"
                min={0}
                max={100}
                value={tipPctStr}
                onChange={(e) => setTipPctStr(e.target.value)}
                className="w-24 px-3 py-1.5 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] text-right font-mono tabular-nums text-sm font-bold text-[#0A1633]"
              />
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {TIP_PRESETS.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setTipPctStr(String(pct))}
                  className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                    Number(tipPctStr) === pct
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/12 hover:bg-[#C9A227]/15'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#0A1633] mb-1.5">
                Number of People
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Decrease people"
                  onClick={() => setPeople((p) => Math.max(1, p - 1))}
                  className="p-2.5 rounded-lg border border-[#0A1633]/15 bg-[#FAF8F3] hover:bg-[#0A1633]/5 cursor-pointer"
                >
                  <Minus className="w-4 h-4 text-[#0A1633]" />
                </button>
                <input
                  data-testid="tip-people-input"
                  type="number"
                  min={1}
                  max={100}
                  value={people}
                  onChange={(e) => setPeople(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
                  className="flex-1 px-3 py-2 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] text-center font-mono tabular-nums text-base font-bold text-[#0A1633]"
                />
                <button
                  type="button"
                  aria-label="Increase people"
                  onClick={() => setPeople((p) => Math.min(100, p + 1))}
                  className="p-2.5 rounded-lg border border-[#0A1633]/15 bg-[#FAF8F3] hover:bg-[#0A1633]/5 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#0A1633]" />
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="tip-tax" className="block text-xs font-bold text-[#0A1633] mb-1.5">
                Optional Tax (%)
              </label>
              <input
                id="tip-tax"
                type="number"
                min={0}
                max={30}
                step={0.5}
                value={taxPctStr}
                onChange={(e) => setTaxPctStr(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-sm font-bold text-[#0A1633]"
              />
            </div>
          </div>
        </div>

        {/* Result Card */}
        <div className="lg:col-span-6 rounded-2xl bg-[#0A1633] text-white p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-white/70">Total Per Person</div>
                <div
                  data-testid="tip-per-person"
                  className="font-mono tabular-nums text-3xl sm:text-4xl font-extrabold text-[#E5C158]"
                >
                  {fmtMoney(shownPerPerson)}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white font-semibold cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#E5C158]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Split'}</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/15">
              <div>
                <div className="text-[11px] text-white/70">Tip / Person</div>
                <div data-testid="tip-amount-per-person" className="font-mono tabular-nums text-sm sm:text-base font-bold text-emerald-300">
                  {fmtMoney(res.tipPerPerson)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-white/70">Total Tip</div>
                <div data-testid="tip-total-amount" className="font-mono tabular-nums text-sm sm:text-base font-bold text-white">
                  {fmtMoney(res.tipAmount)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-white/70">Grand Total</div>
                <div data-testid="tip-grand-total" className="font-mono tabular-nums text-sm sm:text-base font-bold text-[#E5C158]">
                  {fmtMoney(res.totalBill)}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-white/75">
              <span>Bill ({billSharePct}%)</span>
              <span>Tip & Tax ({tipSharePct}%)</span>
            </div>
            <div className="w-full h-3 rounded-full bg-white/15 overflow-hidden flex">
              <div className="h-full bg-[#E5C158]" style={{ width: `${billSharePct}%` }} />
              <div className="h-full bg-[#7C3AED]" style={{ width: `${tipSharePct}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Tip Comparison Table */}
      <div className="space-y-2 pt-2 border-t border-[#0A1633]/10">
        <h3 className="text-sm font-bold text-[#0A1633]">
          Tip Rate Comparison ({people} {people === 1 ? 'Person' : 'People'})
        </h3>
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#FAF8F3] border-b border-[#0A1633]/12 text-[#0A1633]/75">
                <th className="py-2.5 px-3 font-bold">Tip %</th>
                <th className="py-2.5 px-3 font-bold text-right">Total Tip</th>
                <th className="py-2.5 px-3 font-bold text-right">Grand Total</th>
                <th className="py-2.5 px-3 font-bold text-right">Per Person</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A1633]/8 font-mono tabular-nums">
              {TIP_PRESETS.map((pct) => {
                const row = calculateTip(res.billAmount, pct, people, Number(taxPctStr) || 0);
                return (
                  <tr
                    key={pct}
                    className={
                      Number(tipPctStr) === pct ? 'bg-[#C9A227]/12 font-bold' : 'hover:bg-[#FAF8F3]/70'
                    }
                  >
                    <td className="py-2 px-3 font-bold text-[#7C3AED]">{pct}%</td>
                    <td className="py-2 px-3 text-right text-emerald-700">{fmtMoney(row.tipAmount)}</td>
                    <td className="py-2 px-3 text-right text-[#0A1633]">{fmtMoney(row.totalBill)}</td>
                    <td className="py-2 px-3 text-right font-bold text-[#0A1633]">
                      {fmtMoney(row.totalPerPerson)}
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
