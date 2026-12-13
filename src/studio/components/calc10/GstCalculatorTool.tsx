import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { calculateGst, GstMode } from '../../engines/calculatorBatch10Engine';

const GST_SLABS = [0, 5, 12, 18, 28];

const fmtMoney = (n: number) =>
  `₹${n.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const GstCalculatorTool: React.FC = () => {
  const [mode, setMode] = useState<GstMode>('exclusive');
  const [amountStr, setAmountStr] = useState<string>('1000');
  const [rateStr, setRateStr] = useState<string>('18');
  const [supplyType, setSupplyType] = useState<'intrastate' | 'interstate'>('intrastate');
  const [copied, setCopied] = useState(false);

  const amount = Math.max(0, Number(amountStr) || 0);
  const rate = Math.max(0, Math.min(100, Number(rateStr) || 0));

  const res = useMemo(() => calculateGst(amount, rate, mode), [amount, rate, mode]);

  const basePct = res.totalAmount > 0 ? (res.baseAmount / res.totalAmount) * 100 : 100;
  const gstPctShare = Math.max(0, 100 - basePct);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const baseDash = (basePct / 100) * circumference;

  const handleCopy = async () => {
    const lines = [
      `Mode: ${mode === 'exclusive' ? 'GST Exclusive (Add GST)' : 'GST Inclusive (Remove GST)'}`,
      `Net / Base Amount: ${fmtMoney(res.baseAmount)}`,
      `GST (${rate}%): ${fmtMoney(res.gstAmount)}`,
      supplyType === 'intrastate'
        ? `CGST (${res.cgstRate}%): ${fmtMoney(res.cgstAmount)} | SGST (${res.sgstRate}%): ${fmtMoney(res.sgstAmount)}`
        : `IGST (${res.igstRate}%): ${fmtMoney(res.igstAmount)}`,
      `Total Invoice Value: ${fmtMoney(res.totalAmount)}`,
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Mode Toggle + Supply Type */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#0A1633]/10">
        <div className="inline-flex p-1 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12">
          <button
            type="button"
            data-testid="gst-mode-exclusive"
            onClick={() => setMode('exclusive')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap ${
              mode === 'exclusive'
                ? 'bg-[#0A1633] text-white'
                : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Add GST (Exclusive)
          </button>
          <button
            type="button"
            data-testid="gst-mode-inclusive"
            onClick={() => setMode('inclusive')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap ${
              mode === 'inclusive'
                ? 'bg-[#0A1633] text-white'
                : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Remove GST (Inclusive)
          </button>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12">
          <button
            type="button"
            onClick={() => setSupplyType('intrastate')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
              supplyType === 'intrastate'
                ? 'bg-[#7C3AED] text-white'
                : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Intra-State (CGST + SGST)
          </button>
          <button
            type="button"
            onClick={() => setSupplyType('interstate')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
              supplyType === 'interstate'
                ? 'bg-[#7C3AED] text-white'
                : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Inter-State (IGST)
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Inputs */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <label htmlFor="gst-amount" className="block text-xs font-bold text-[#0A1633] mb-1.5">
              {mode === 'exclusive'
                ? 'Original Price (Excluding GST) (₹)'
                : 'Total Price (Including GST) (₹)'}
            </label>
            <input
              id="gst-amount"
              data-testid="gst-amount-input"
              type="number"
              min={0}
              step={10}
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-lg font-bold text-[#0A1633]"
            />
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label htmlFor="gst-rate" className="text-xs font-bold text-[#0A1633]">
                GST Tax Rate (%)
              </label>
              <input
                id="gst-rate"
                data-testid="gst-rate-input"
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={rateStr}
                onChange={(e) => setRateStr(e.target.value)}
                className="w-24 px-3 py-1.5 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] text-right font-mono tabular-nums text-sm font-bold text-[#0A1633]"
              />
            </div>

            <div className="grid grid-cols-5 gap-2">
              {GST_SLABS.map((slab) => (
                <button
                  key={slab}
                  type="button"
                  onClick={() => setRateStr(String(slab))}
                  className={`py-2 rounded-lg text-xs sm:text-sm font-bold border cursor-pointer ${
                    Math.abs(rate - slab) < 0.01
                      ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                      : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/12 hover:bg-[#C9A227]/15'
                  }`}
                >
                  {slab}%
                </button>
              ))}
            </div>
          </div>

          {/* CGST / SGST Split Box */}
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
            <div className="text-xs font-bold text-[#0A1633]">
              {supplyType === 'intrastate'
                ? 'Intra-State GST Split (50% Central + 50% State)'
                : 'Inter-State Integrated GST (100% IGST)'}
            </div>
            {supplyType === 'intrastate' ? (
              <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
                <div>
                  <div className="text-[11px] text-[#0A1633]/65">CGST ({res.cgstRate}%)</div>
                  <div data-testid="gst-cgst-value" className="text-base font-extrabold text-[#0A1633]">
                    {fmtMoney(res.cgstAmount)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#0A1633]/65">SGST ({res.sgstRate}%)</div>
                  <div data-testid="gst-sgst-value" className="text-base font-extrabold text-[#7C3AED]">
                    {fmtMoney(res.sgstAmount)}
                  </div>
                </div>
              </div>
            ) : (
              <div className="font-mono tabular-nums">
                <div className="text-[11px] text-[#0A1633]/65">IGST ({res.igstRate}%)</div>
                <div className="text-base font-extrabold text-[#7C3AED]">
                  {fmtMoney(res.igstAmount)}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Result Hero + Donut */}
        <div className="lg:col-span-6 rounded-2xl bg-[#0A1633] text-white p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-32 h-32 shrink-0">
              <svg viewBox="0 0 132 132" className="w-full h-full -rotate-90" role="img" aria-label="Base price vs GST chart">
                <circle cx="66" cy="66" r={radius} fill="none" stroke="#7C3AED" strokeWidth="15" />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="#E5C158"
                  strokeWidth="15"
                  strokeDasharray={`${baseDash} ${circumference}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] text-white/70">Tax Share</span>
                <span className="font-mono tabular-nums text-sm font-extrabold text-[#E5C158]">
                  {gstPctShare.toFixed(1)}%
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-3">
              <div>
                <div className="text-xs text-white/70">Total Price (Incl. GST)</div>
                <div
                  data-testid="gst-total-value"
                  className="font-mono tabular-nums text-2xl sm:text-3xl font-extrabold text-[#E5C158]"
                >
                  {fmtMoney(res.totalAmount)}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/15">
                <div>
                  <div className="text-[11px] text-white/70">Net / Base Price</div>
                  <div data-testid="gst-base-value" className="font-mono tabular-nums text-sm sm:text-base font-bold text-white">
                    {fmtMoney(res.baseAmount)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-white/70">Total GST ({rate}%)</div>
                  <div data-testid="gst-tax-value" className="font-mono tabular-nums text-sm sm:text-base font-bold text-emerald-300">
                    {fmtMoney(res.gstAmount)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/15">
            <span className="text-xs text-white/75">
              {mode === 'exclusive'
                ? `Formula: Base × ${rate}% = GST`
                : `Formula: Total ÷ ${(1 + rate / 100).toFixed(2)} = Base`}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white font-semibold cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#E5C158]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Breakdown'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* All GST Slabs Comparison Table */}
      <div className="space-y-2 pt-2 border-t border-[#0A1633]/10">
        <h3 className="text-sm font-bold text-[#0A1633]">
          GST Slab Comparison Table ({mode === 'exclusive' ? 'Add GST to' : 'Extract GST from'} {fmtMoney(amount)})
        </h3>
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#FAF8F3] border-b border-[#0A1633]/12 text-[#0A1633]/75">
                <th className="py-2.5 px-3 font-bold">GST Slab</th>
                <th className="py-2.5 px-3 font-bold text-right">Base Amount</th>
                <th className="py-2.5 px-3 font-bold text-right">CGST</th>
                <th className="py-2.5 px-3 font-bold text-right">SGST</th>
                <th className="py-2.5 px-3 font-bold text-right">Total GST</th>
                <th className="py-2.5 px-3 font-bold text-right">Gross Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A1633]/8 font-mono tabular-nums">
              {[5, 12, 18, 28].map((slab) => {
                const r = calculateGst(amount, slab, mode);
                return (
                  <tr
                    key={slab}
                    className={
                      Math.abs(rate - slab) < 0.01 ? 'bg-[#C9A227]/12 font-bold' : 'hover:bg-[#FAF8F3]/70'
                    }
                  >
                    <td className="py-2 px-3 font-bold text-[#7C3AED]">{slab}%</td>
                    <td className="py-2 px-3 text-right text-[#0A1633]">{fmtMoney(r.baseAmount)}</td>
                    <td className="py-2 px-3 text-right text-[#0A1633]/80">{fmtMoney(r.cgstAmount)}</td>
                    <td className="py-2 px-3 text-right text-[#0A1633]/80">{fmtMoney(r.sgstAmount)}</td>
                    <td className="py-2 px-3 text-right text-emerald-700 font-semibold">
                      {fmtMoney(r.gstAmount)}
                    </td>
                    <td className="py-2 px-3 text-right font-bold text-[#0A1633]">
                      {fmtMoney(r.totalAmount)}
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
