import React, { useEffect, useMemo, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Globe,
  Plus,
  ShieldCheck,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import type { LangCode } from '../i18n';
import {
  TIER1_COUNTRY_PRESETS,
  TIER1_PRESET_ORDER,
  formatPresetCurrency,
  getDefaultTier1PresetForLang,
  type Tier1CountryPreset,
  type Tier1PresetId,
} from '../tier1FinanceSeo';

interface PresetBarProps {
  active: Tier1PresetId;
  onSelect: (id: Tier1PresetId) => void;
  subtitle?: string;
}

const CountryPresetBar: React.FC<PresetBarProps> = ({ active, onSelect, subtitle }) => (
  <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-3.5 sm:p-4 space-y-2.5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]/75">
        <Globe className="w-4 h-4 text-[#C9A227] shrink-0" />
        <span>Country / Currency Preset</span>
      </div>
      {subtitle && (
        <span className="text-xs font-medium text-[#0A1633]/60">{subtitle}</span>
      )}
    </div>
    <div
      role="tablist"
      aria-label="Country and currency presets"
      className="grid grid-cols-2 sm:grid-cols-5 gap-1.5"
    >
      {TIER1_PRESET_ORDER.map((id) => {
        const p = TIER1_COUNTRY_PRESETS[id];
        const isActive = active === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(id)}
            className={`px-3 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer text-center border ${
              isActive
                ? 'bg-[#0A1633] text-white border-[#C9A227] shadow-xs'
                : 'bg-white text-[#0A1633]/80 border-[#0A1633]/12 hover:border-[#C9A227] hover:text-[#0A1633]'
            }`}
          >
            <span className="block truncate">{p.nativeName}</span>
          </button>
        );
      })}
    </div>
  </div>
);

async function exportCanvasToPdf(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  const pngDataUrl = canvas.toDataURL('image/png');
  const pngBytes = await fetch(pngDataUrl).then((r) => r.arrayBuffer());
  const pdfDoc = await PDFDocument.create();
  const pngImage = await pdfDoc.embedPng(pngBytes);
  // Standard A4 in PDF points (595.28 x 841.89)
  const page = pdfDoc.addPage([595.28, 841.89]);
  page.drawImage(pngImage, {
    x: 0,
    y: 0,
    width: 595.28,
    height: 841.89,
  });
  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(/\s+/);
  let line = '';
  let currY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currY);
      line = words[i];
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currY);
    currY += lineHeight;
  }
  return currY;
}

const PrivacyFootNote: React.FC = () => (
  <div className="flex items-center gap-2 text-xs text-[#0A1633]/65 pt-1">
    <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
    <span>100% browser-side calculation — zero financial data uploaded. No signup required.</span>
  </div>
);

// ============================================================================
// 1. MULTI-CURRENCY LOAN & MORTGAGE EMI CALCULATOR
// ============================================================================
export const Tier1LoanEmiTool: React.FC<{ lang: LangCode }> = ({ lang }) => {
  const [presetId, setPresetId] = useState<Tier1PresetId>(() => getDefaultTier1PresetForLang(lang));
  const preset = TIER1_COUNTRY_PRESETS[presetId];

  const [principal, setPrincipal] = useState<number>(preset.loanDefaults.principal);
  const [annualRate, setAnnualRate] = useState<number>(preset.loanDefaults.rate);
  const [months, setMonths] = useState<number>(preset.loanDefaults.months);
  const [copied, setCopied] = useState(false);

  const applyPreset = (id: Tier1PresetId) => {
    const next = TIER1_COUNTRY_PRESETS[id];
    setPresetId(id);
    setPrincipal(next.loanDefaults.principal);
    setAnnualRate(next.loanDefaults.rate);
    setMonths(next.loanDefaults.months);
  };

  useEffect(() => {
    applyPreset(getDefaultTier1PresetForLang(lang));
  }, [lang]);

  const calc = useMemo(() => {
    const P = Math.max(0, Number(principal) || 0);
    const rate = Math.max(0, Number(annualRate) || 0);
    const n = Math.max(1, Math.round(Number(months) || 1));
    const r = rate / 12 / 100;
    const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalPay = emi * n;
    const totalInterest = Math.max(0, totalPay - P);
    const interestShare = totalPay > 0 ? (totalInterest / totalPay) * 100 : 0;

    // Yearly amortization preview (up to 10 key milestones or all years <= 10)
    let balance = P;
    const yearly: Array<{ year: number; principalPaid: number; interestPaid: number; endBalance: number }> = [];
    const totalYears = Math.ceil(n / 12);
    for (let yr = 1; yr <= totalYears; yr++) {
      let yrPrincipal = 0;
      let yrInterest = 0;
      const mCount = Math.min(12, n - (yr - 1) * 12);
      for (let m = 0; m < mCount; m++) {
        const interestM = balance * r;
        const principalM = Math.min(balance, emi - interestM);
        yrInterest += interestM;
        yrPrincipal += principalM;
        balance = Math.max(0, balance - principalM);
      }
      yearly.push({
        year: yr,
        principalPaid: yrPrincipal,
        interestPaid: yrInterest,
        endBalance: balance,
      });
    }
    return { P, rate, n, emi, totalPay, totalInterest, interestShare, yearly };
  }, [principal, annualRate, months]);

  const summaryText = [
    `${preset.loanDefaults.label}`,
    `Loan Principal: ${formatPresetCurrency(calc.P, preset)}`,
    `Annual Interest Rate: ${calc.rate}%`,
    `Tenure: ${calc.n} months (${(calc.n / 12).toFixed(1)} years)`,
    `Monthly Payment (EMI): ${formatPresetCurrency(calc.emi, preset)}`,
    `Total Interest Payable: ${formatPresetCurrency(calc.totalInterest, preset)} (${calc.interestShare.toFixed(1)}%)`,
    `Total Amount Payable: ${formatPresetCurrency(calc.totalPay, preset)}`,
  ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <CountryPresetBar
        active={presetId}
        onSelect={applyPreset}
        subtitle={preset.loanDefaults.label}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">
            Loan Principal ({preset.currencySymbol} {preset.currencyCode})
          </span>
          <input
            type="number"
            min={0}
            step={preset.currencyCode === 'JPY' ? 100000 : 1000}
            value={principal}
            onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1.5 w-full h-11 px-3.5 rounded-xl border border-[#0A1633]/20 bg-white text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
          />
        </label>

        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">Annual Interest Rate (%)</span>
          <input
            type="number"
            min={0}
            max={40}
            step={0.05}
            value={annualRate}
            onChange={(e) => setAnnualRate(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1.5 w-full h-11 px-3.5 rounded-xl border border-[#0A1633]/20 bg-white text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
          />
        </label>

        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">
            Loan Term (Months — {(calc.n / 12).toFixed(1)} yrs)
          </span>
          <input
            type="number"
            min={1}
            max={600}
            step={12}
            value={months}
            onChange={(e) => setMonths(Math.max(1, Number(e.target.value) || 1))}
            className="mt-1.5 w-full h-11 px-3.5 rounded-xl border border-[#0A1633]/20 bg-white text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
          />
        </label>
      </div>

      {/* Results Panel */}
      <div className="rounded-2xl bg-[#FAF8F3] border border-[#C9A227]/40 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#9A7812]">
              Estimated Monthly Payment ({preset.currencyCode})
            </div>
            <div className="mt-1 font-display font-extrabold text-2xl sm:text-3xl text-[#0A1633] tabular-nums">
              {formatPresetCurrency(calc.emi, preset)}
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-xs font-bold cursor-pointer transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#E5C158]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied Summary' : 'Copy Breakdown'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-[#0A1633] text-white">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#E5C158]">
              Monthly EMI
            </div>
            <div className="mt-1 text-base sm:text-lg font-extrabold tabular-nums">
              {formatPresetCurrency(calc.emi, preset)}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-white border border-[#0A1633]/10">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0A1633]/60">
              Principal
            </div>
            <div className="mt-1 text-base sm:text-lg font-extrabold text-[#0A1633] tabular-nums">
              {formatPresetCurrency(calc.P, preset)}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-white border border-[#0A1633]/10">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0A1633]/60">
              Total Interest ({calc.interestShare.toFixed(1)}%)
            </div>
            <div className="mt-1 text-base sm:text-lg font-extrabold text-[#9A7812] tabular-nums">
              {formatPresetCurrency(calc.totalInterest, preset)}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-white border border-[#0A1633]/10">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0A1633]/60">
              Total Repayment
            </div>
            <div className="mt-1 text-base sm:text-lg font-extrabold text-[#0A1633] tabular-nums">
              {formatPresetCurrency(calc.totalPay, preset)}
            </div>
          </div>
        </div>

        {/* Principal vs Interest Visual Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-[#0A1633]/75">
            <span>Principal ({(100 - calc.interestShare).toFixed(1)}%)</span>
            <span>Interest ({calc.interestShare.toFixed(1)}%)</span>
          </div>
          <div className="h-3 rounded-full overflow-hidden bg-[#0A1633]/10 flex">
            <div
              className="bg-[#0A1633] h-full"
              style={{ width: `${Math.max(0, Math.min(100, 100 - calc.interestShare))}%` }}
            />
            <div
              className="bg-[#C9A227] h-full"
              style={{ width: `${Math.max(0, Math.min(100, calc.interestShare))}%` }}
            />
          </div>
        </div>

        {/* Yearly Amortization Schedule */}
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/10 bg-white">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0A1633]/5 text-[#0A1633]/75 uppercase tracking-wider">
              <tr>
                <th className="px-3.5 py-2.5 font-bold">Year</th>
                <th className="px-3.5 py-2.5 font-bold">Principal Paid</th>
                <th className="px-3.5 py-2.5 font-bold">Interest Paid</th>
                <th className="px-3.5 py-2.5 font-bold">Ending Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A1633]/8 tabular-nums">
              {calc.yearly.slice(0, 10).map((row) => (
                <tr key={row.year} className="hover:bg-[#FAF8F3]/60">
                  <td className="px-3.5 py-2 font-bold text-[#0A1633]">Year {row.year}</td>
                  <td className="px-3.5 py-2 text-[#0A1633]">{formatPresetCurrency(row.principalPaid, preset)}</td>
                  <td className="px-3.5 py-2 text-[#9A7812]">{formatPresetCurrency(row.interestPaid, preset)}</td>
                  <td className="px-3.5 py-2 font-semibold text-[#0A1633]">{formatPresetCurrency(row.endBalance, preset)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {calc.yearly.length > 10 && (
            <div className="px-3.5 py-2 text-[11px] text-[#0A1633]/60 border-t border-[#0A1633]/8">
              Showing first 10 years of {calc.yearly.length}-year full amortization schedule. Final balance reaches {formatPresetCurrency(0, preset)} in Year {calc.yearly.length}.
            </div>
          )}
        </div>
      </div>

      <PrivacyFootNote />
    </div>
  );
};

// ============================================================================
// 2. MULTI-CURRENCY INVESTMENT / COMPOUND INTEREST (SIP) CALCULATOR
// ============================================================================
export const Tier1InvestmentSipTool: React.FC<{ lang: LangCode }> = ({ lang }) => {
  const [presetId, setPresetId] = useState<Tier1PresetId>(() => getDefaultTier1PresetForLang(lang));
  const preset = TIER1_COUNTRY_PRESETS[presetId];

  const [monthly, setMonthly] = useState<number>(preset.sipDefaults.monthly);
  const [initial, setInitial] = useState<number>(preset.sipDefaults.initial);
  const [annualRate, setAnnualRate] = useState<number>(preset.sipDefaults.rate);
  const [years, setYears] = useState<number>(preset.sipDefaults.years);
  const [inflationRate, setInflationRate] = useState<number>(2.5);
  const [copied, setCopied] = useState(false);

  const applyPreset = (id: Tier1PresetId) => {
    const next = TIER1_COUNTRY_PRESETS[id];
    setPresetId(id);
    setMonthly(next.sipDefaults.monthly);
    setInitial(next.sipDefaults.initial);
    setAnnualRate(next.sipDefaults.rate);
    setYears(next.sipDefaults.years);
  };

  useEffect(() => {
    applyPreset(getDefaultTier1PresetForLang(lang));
  }, [lang]);

  const calc = useMemo(() => {
    const P = Math.max(0, Number(monthly) || 0);
    const L = Math.max(0, Number(initial) || 0);
    const rate = Math.max(0, Number(annualRate) || 0);
    const yrs = Math.max(1, Math.min(50, Math.round(Number(years) || 1)));
    const inf = Math.max(0, Number(inflationRate) || 0) / 100;
    const r = rate / 12 / 100;
    const n = yrs * 12;

    const totalInvested = L + P * n;
    const fvMonthly = r === 0 ? P * n : P * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
    const fvLump = L * Math.pow(1 + r, n);
    const maturity = fvMonthly + fvLump;
    const totalGain = Math.max(0, maturity - totalInvested);
    const realValue = maturity / Math.pow(1 + inf, yrs);
    const gainShare = maturity > 0 ? (totalGain / maturity) * 100 : 0;

    return { P, L, rate, yrs, totalInvested, maturity, totalGain, realValue, gainShare };
  }, [monthly, initial, annualRate, years, inflationRate]);

  const handleCopy = async () => {
    const txt = [
      `${preset.sipDefaults.accountLabel} (${preset.currencyCode})`,
      `Initial Investment: ${formatPresetCurrency(calc.L, preset)}`,
      `Monthly Contribution: ${formatPresetCurrency(calc.P, preset)}`,
      `Expected Annual Return: ${calc.rate}% | Duration: ${calc.yrs} years`,
      `Total Invested: ${formatPresetCurrency(calc.totalInvested, preset)}`,
      `Compound Gains: ${formatPresetCurrency(calc.totalGain, preset)}`,
      `Nominal Maturity Value: ${formatPresetCurrency(calc.maturity, preset)}`,
      `Inflation-Adjusted Real Value (${inflationRate}%): ${formatPresetCurrency(calc.realValue, preset)}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <CountryPresetBar
        active={presetId}
        onSelect={applyPreset}
        subtitle={preset.sipDefaults.accountLabel}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">
            Monthly Deposit ({preset.currencySymbol})
          </span>
          <input
            type="number"
            min={0}
            step={preset.currencyCode === 'JPY' ? 5000 : 50}
            value={monthly}
            onChange={(e) => setMonthly(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1.5 w-full h-11 px-3 rounded-xl border border-[#0A1633]/20 text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
          />
        </label>

        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">
            Initial Lump Sum ({preset.currencySymbol})
          </span>
          <input
            type="number"
            min={0}
            step={preset.currencyCode === 'JPY' ? 50000 : 500}
            value={initial}
            onChange={(e) => setInitial(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1.5 w-full h-11 px-3 rounded-xl border border-[#0A1633]/20 text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
          />
        </label>

        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">Annual Return (%)</span>
          <input
            type="number"
            min={0}
            max={35}
            step={0.25}
            value={annualRate}
            onChange={(e) => setAnnualRate(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1.5 w-full h-11 px-3 rounded-xl border border-[#0A1633]/20 text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
          />
        </label>

        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">Duration (Years)</span>
          <input
            type="number"
            min={1}
            max={50}
            step={1}
            value={years}
            onChange={(e) => setYears(Math.max(1, Number(e.target.value) || 1))}
            className="mt-1.5 w-full h-11 px-3 rounded-xl border border-[#0A1633]/20 text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
          />
        </label>

        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">Inflation (%)</span>
          <input
            type="number"
            min={0}
            max={15}
            step={0.25}
            value={inflationRate}
            onChange={(e) => setInflationRate(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1.5 w-full h-11 px-3 rounded-xl border border-[#0A1633]/20 text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
          />
        </label>
      </div>

      <div className="rounded-2xl bg-[#FAF8F3] border border-[#C9A227]/40 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#9A7812]">
              Projected Maturity Value ({calc.yrs} Years · {preset.currencyCode})
            </div>
            <div className="mt-1 font-display font-extrabold text-2xl sm:text-3xl text-[#0A1633] tabular-nums">
              {formatPresetCurrency(calc.maturity, preset)}
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-xs font-bold cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#E5C158]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Projection'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-white border border-[#0A1633]/10">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0A1633]/60">
              Total Invested
            </div>
            <div className="mt-1 text-base sm:text-lg font-extrabold text-[#0A1633] tabular-nums">
              {formatPresetCurrency(calc.totalInvested, preset)}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-white border border-[#0A1633]/10">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0A1633]/60">
              Compound Gains ({calc.gainShare.toFixed(1)}%)
            </div>
            <div className="mt-1 text-base sm:text-lg font-extrabold text-emerald-700 tabular-nums">
              +{formatPresetCurrency(calc.totalGain, preset)}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#0A1633] text-white">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#E5C158]">
              Future Value
            </div>
            <div className="mt-1 text-base sm:text-lg font-extrabold tabular-nums">
              {formatPresetCurrency(calc.maturity, preset)}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-white border border-[#0A1633]/10">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0A1633]/60">
              Inflation-Adjusted Value
            </div>
            <div className="mt-1 text-base sm:text-lg font-extrabold text-[#7C3AED] tabular-nums">
              {formatPresetCurrency(calc.realValue, preset)}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-[#0A1633]/75">
            <span>Principal Invested ({(100 - calc.gainShare).toFixed(1)}%)</span>
            <span>Compound Wealth Gain ({calc.gainShare.toFixed(1)}%)</span>
          </div>
          <div className="h-3 rounded-full overflow-hidden bg-[#0A1633]/10 flex">
            <div
              className="bg-[#0A1633] h-full"
              style={{ width: `${Math.max(0, Math.min(100, 100 - calc.gainShare))}%` }}
            />
            <div
              className="bg-emerald-600 h-full"
              style={{ width: `${Math.max(0, Math.min(100, calc.gainShare))}%` }}
            />
          </div>
        </div>
      </div>

      <PrivacyFootNote />
    </div>
  );
};

// ============================================================================
// 3. MULTI-CURRENCY TAKE-HOME PAY / INCOME TAX & VAT/SALES TAX CALCULATOR
// ============================================================================
function computeTier1IncomeTax(
  presetId: Tier1PresetId,
  annualGross: number,
  retirementPct: number,
  extraParam: number,
) {
  const gross = Math.max(0, annualGross);
  const retirement = gross * (Math.max(0, Math.min(50, retirementPct)) / 100);
  let incomeTax = 0;
  let socialContrib = 0;
  let secondaryTax = 0;
  let taxNote = '';

  if (presetId === 'us') {
    const taxableFed = Math.max(0, gross - retirement - 14600); // US Single standard deduction
    const brackets: Array<[number, number]> = [
      [11600, 0.1],
      [47150, 0.12],
      [100525, 0.22],
      [191950, 0.24],
      [243725, 0.32],
      [609350, 0.35],
      [Infinity, 0.37],
    ];
    let prev = 0;
    for (const [cap, rate] of brackets) {
      if (taxableFed > prev) {
        incomeTax += (Math.min(taxableFed, cap) - prev) * rate;
        prev = cap;
      }
    }
    secondaryTax = Math.max(0, gross - retirement) * (Math.max(0, extraParam) / 100);
    const ss = Math.min(gross, 168600) * 0.062;
    const medicare = gross * 0.0145 + Math.max(0, gross - 200000) * 0.009;
    socialContrib = ss + medicare;
    taxNote = `US Federal + ${extraParam}% State + FICA (6.2% SS + 1.45% Medicare) + ${retirementPct}% 401(k)`;
  } else if (presetId === 'uk') {
    // UK HMRC PAYE (1257L) with £100k allowance taper + Class 1 NI
    const adjusted = Math.max(0, gross - retirement);
    const taper = adjusted > 100000 ? Math.min(12570, (adjusted - 100000) / 2) : 0;
    const allowance = Math.max(0, 12570 - taper);
    const taxable = Math.max(0, adjusted - allowance);
    const basicBand = Math.min(taxable, 37700);
    const higherBand = Math.min(Math.max(0, taxable - 37700), 125140 - 50270);
    const addBand = Math.max(0, taxable - (125140 - allowance));
    incomeTax = basicBand * 0.2 + higherBand * 0.4 + addBand * 0.45;
    const niMain = Math.max(0, Math.min(gross, 50270) - 12570) * 0.08;
    const niUpper = Math.max(0, gross - 50270) * 0.02;
    socialContrib = niMain + niUpper;
    secondaryTax = gross * (Math.max(0, extraParam) / 100);
    taxNote = `UK HMRC PAYE (1257L) + Class 1 NI (8%/2%) + ${retirementPct}% Pension`;
  } else if (presetId === 'de') {
    // Germany Brutto-Netto approximation by Steuerklasse I-VI
    const taxClass = Math.max(1, Math.min(6, Math.round(extraParam || 1)));
    const classFactor: Record<number, { allowance: number; mult: number }> = {
      1: { allowance: 11784, mult: 1.0 },
      2: { allowance: 16044, mult: 0.94 },
      3: { allowance: 23568, mult: 0.68 },
      4: { allowance: 11784, mult: 1.0 },
      5: { allowance: 0, mult: 1.32 },
      6: { allowance: 0, mult: 1.42 },
    };
    const cf = classFactor[taxClass] || classFactor[1];
    const rv = Math.min(gross, 90600) * 0.093;
    const av = Math.min(gross, 90600) * 0.013;
    const kv = Math.min(gross, 62100) * 0.0815;
    const pv = Math.min(gross, 62100) * 0.018;
    socialContrib = rv + av + kv + pv;
    const taxable = Math.max(0, gross - retirement - socialContrib * 0.7 - cf.allowance);
    let baseTax = 0;
    if (taxable <= 55000) {
      baseTax = taxable * (0.14 + (taxable / 55000) * 0.14);
    } else {
      baseTax = 55000 * 0.28 + (taxable - 55000) * 0.42;
    }
    incomeTax = Math.min(gross * 0.45, baseTax * cf.mult);
    secondaryTax = incomeTax > 18130 ? incomeTax * 0.055 : 0; // Soli threshold
    taxNote = `Deutschland Steuerklasse ${['I', 'II', 'III', 'IV', 'V', 'VI'][taxClass - 1]} + Sozialversicherung (RV/KV/PV/AV)`;
  } else if (presetId === 'fr') {
    // France Brut -> Net (Cadre ~25% vs Non-Cadre ~22% + Prélèvement à la source IR)
    const isCadre = Math.round(extraParam) !== 0;
    const socialRate = isCadre ? 0.25 : 0.22;
    socialContrib = gross * socialRate;
    const netImposable = Math.max(0, (gross - socialContrib - retirement) * 0.9); // 10% abattement
    const brackets: Array<[number, number]> = [
      [11294, 0],
      [28797, 0.11],
      [82341, 0.3],
      [177106, 0.41],
      [Infinity, 0.45],
    ];
    let prev = 0;
    for (const [cap, rate] of brackets) {
      if (netImposable > prev) {
        incomeTax += (Math.min(netImposable, cap) - prev) * rate;
        prev = cap;
      }
    }
    taxNote = `France ${isCadre ? 'Cadre (~25%)' : 'Non-Cadre (~22%)'} + Prélèvement à la Source (IR)`;
  } else {
    // Japan (Shakai Hoken ~15% + Shotokuzei progressive + Juminzei 10%)
    socialContrib = Math.min(gross, 18000000) * 0.148;
    const empDeduction =
      gross <= 1800000
        ? Math.max(550000, gross * 0.4 - 100000)
        : gross <= 3600000
        ? gross * 0.3 + 80000
        : gross <= 6600000
        ? gross * 0.2 + 440000
        : gross <= 8500000
        ? gross * 0.1 + 1100000
        : 1950000;
    const taxable = Math.max(0, gross - empDeduction - socialContrib - retirement - 480000);
    const brackets: Array<[number, number]> = [
      [1950000, 0.05],
      [3300000, 0.1],
      [6950000, 0.2],
      [9000000, 0.23],
      [18000000, 0.33],
      [40000000, 0.4],
      [Infinity, 0.45],
    ];
    let prev = 0;
    for (const [cap, rate] of brackets) {
      if (taxable > prev) {
        incomeTax += (Math.min(taxable, cap) - prev) * rate;
        prev = cap;
      }
    }
    secondaryTax = taxable * (Math.max(0, extraParam) / 100);
    taxNote = `日本 社会保険料 (~14.8%) + 所得税 (累進) + 住民税 (${extraParam}%)`;
  }

  const totalDeductions = incomeTax + secondaryTax + socialContrib + retirement;
  const annualNet = Math.max(0, gross - totalDeductions);
  const monthlyNet = annualNet / 12;
  const effectiveRate = gross > 0 ? (totalDeductions / gross) * 100 : 0;

  return {
    gross,
    incomeTax,
    secondaryTax,
    socialContrib,
    retirement,
    totalDeductions,
    annualNet,
    monthlyNet,
    effectiveRate,
    taxNote,
  };
}

export const Tier1IncomeTaxTool: React.FC<{ lang: LangCode; mode?: 'salary' | 'vat' }> = ({
  lang,
  mode = 'salary',
}) => {
  const [presetId, setPresetId] = useState<Tier1PresetId>(() => getDefaultTier1PresetForLang(lang));
  const preset = TIER1_COUNTRY_PRESETS[presetId];

  // Salary mode states
  const [annualGross, setAnnualGross] = useState<number>(preset.salaryDefaults.annualGross);
  const [retirementPct, setRetirementPct] = useState<number>(preset.salaryDefaults.retirementPct);
  const [extraParam, setExtraParam] = useState<number>(preset.salaryDefaults.stateOrExtraPct);

  // VAT / Sales Tax mode states
  const [baseAmount, setBaseAmount] = useState<number>(preset.currencyCode === 'JPY' ? 100000 : 1000);
  const [vatRate, setVatRate] = useState<number>(preset.defaultTaxRate);
  const [vatMode, setVatMode] = useState<'exclusive' | 'inclusive'>('exclusive');
  const [copied, setCopied] = useState(false);

  const applyPreset = (id: Tier1PresetId) => {
    const next = TIER1_COUNTRY_PRESETS[id];
    setPresetId(id);
    setAnnualGross(next.salaryDefaults.annualGross);
    setRetirementPct(next.salaryDefaults.retirementPct);
    setExtraParam(next.salaryDefaults.stateOrExtraPct);
    setBaseAmount(next.currencyCode === 'JPY' ? 100000 : 1000);
    setVatRate(next.defaultTaxRate);
  };

  useEffect(() => {
    applyPreset(getDefaultTier1PresetForLang(lang));
  }, [lang]);

  if (mode === 'vat') {
    const amt = Math.max(0, Number(baseAmount) || 0);
    const rate = Math.max(0, Number(vatRate) || 0);
    const net = vatMode === 'inclusive' ? amt / (1 + rate / 100) : amt;
    const tax = vatMode === 'inclusive' ? amt - net : (amt * rate) / 100;
    const gross = vatMode === 'inclusive' ? amt : amt + tax;

    return (
      <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
        <CountryPresetBar
          active={presetId}
          onSelect={applyPreset}
          subtitle={`${preset.countryName} · Default ${preset.taxLabel} (${preset.defaultTaxRate}%)`}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">
              Amount ({preset.currencySymbol} {preset.currencyCode})
            </span>
            <input
              type="number"
              min={0}
              step="any"
              value={baseAmount}
              onChange={(e) => setBaseAmount(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-11 px-3.5 rounded-xl border border-[#0A1633]/20 text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
            />
          </label>
          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">{preset.taxLabel} Rate (%)</span>
            <input
              type="number"
              min={0}
              max={100}
              step={0.1}
              value={vatRate}
              onChange={(e) => setVatRate(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-11 px-3.5 rounded-xl border border-[#0A1633]/20 text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
            />
          </label>
          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">Calculation Mode</span>
            <select
              value={vatMode}
              onChange={(e) => setVatMode(e.target.value as 'exclusive' | 'inclusive')}
              className="mt-1.5 w-full h-11 px-3 rounded-xl border border-[#0A1633]/20 bg-white text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
            >
              <option value="exclusive">Add {preset.taxLabel} (Net → Gross)</option>
              <option value="inclusive">Extract {preset.taxLabel} (Gross → Net)</option>
            </select>
          </label>
        </div>

        <div className="rounded-2xl bg-[#FAF8F3] border border-[#C9A227]/40 p-5 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-xl bg-white border border-[#0A1633]/10">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0A1633]/60">
                Net Price (Excl. {preset.taxLabel})
              </div>
              <div className="mt-1 text-xl font-extrabold text-[#0A1633] tabular-nums">
                {formatPresetCurrency(net, preset)}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[#0A1633]/10">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9A7812]">
                {preset.taxLabel} ({rate}%)
              </div>
              <div className="mt-1 text-xl font-extrabold text-[#9A7812] tabular-nums">
                {formatPresetCurrency(tax, preset)}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#0A1633] text-white">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#E5C158]">
                Total (Incl. {preset.taxLabel})
              </div>
              <div className="mt-1 text-xl font-extrabold tabular-nums">
                {formatPresetCurrency(gross, preset)}
              </div>
            </div>
          </div>
        </div>
        <PrivacyFootNote />
      </div>
    );
  }

  const calc = useMemo(
    () => computeTier1IncomeTax(presetId, annualGross, retirementPct, extraParam),
    [presetId, annualGross, retirementPct, extraParam],
  );

  const handleCopy = async () => {
    const txt = [
      `${preset.salaryDefaults.taxSystemLabel}`,
      `Annual Gross: ${formatPresetCurrency(calc.gross, preset)}`,
      `Income Tax: -${formatPresetCurrency(calc.incomeTax + calc.secondaryTax, preset)}`,
      `Social / NI / FICA: -${formatPresetCurrency(calc.socialContrib, preset)}`,
      `Pension / Retirement: -${formatPresetCurrency(calc.retirement, preset)}`,
      `Annual Net Take-Home: ${formatPresetCurrency(calc.annualNet, preset)}`,
      `Monthly Net Take-Home: ${formatPresetCurrency(calc.monthlyNet, preset)}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <CountryPresetBar
        active={presetId}
        onSelect={applyPreset}
        subtitle={preset.salaryDefaults.taxSystemLabel}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">
            Annual Gross Salary ({preset.currencySymbol} {preset.currencyCode})
          </span>
          <input
            type="number"
            min={0}
            step={preset.currencyCode === 'JPY' ? 100000 : 1000}
            value={annualGross}
            onChange={(e) => setAnnualGross(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1.5 w-full h-11 px-3.5 rounded-xl border border-[#0A1633]/20 text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
          />
        </label>

        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">
            {preset.salaryDefaults.retirementLabel}
          </span>
          <input
            type="number"
            min={0}
            max={40}
            step={0.5}
            value={retirementPct}
            onChange={(e) => setRetirementPct(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1.5 w-full h-11 px-3.5 rounded-xl border border-[#0A1633]/20 text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
          />
        </label>

        {presetId === 'de' ? (
          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">Steuerklasse (I–VI)</span>
            <select
              value={extraParam}
              onChange={(e) => setExtraParam(Number(e.target.value))}
              className="mt-1.5 w-full h-11 px-3 rounded-xl border border-[#0A1633]/20 bg-white text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
            >
              <option value={1}>Steuerklasse I (Ledig)</option>
              <option value={2}>Steuerklasse II (Alleinerziehend)</option>
              <option value={3}>Steuerklasse III (Verheiratet, höheres Einkommen)</option>
              <option value={4}>Steuerklasse IV (Verheiratet, gleich)</option>
              <option value={5}>Steuerklasse V (Verheiratet, Kombination III/V)</option>
              <option value={6}>Steuerklasse VI (Zweitjob)</option>
            </select>
          </label>
        ) : presetId === 'fr' ? (
          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">Statut Salarié (France)</span>
            <select
              value={extraParam}
              onChange={(e) => setExtraParam(Number(e.target.value))}
              className="mt-1.5 w-full h-11 px-3 rounded-xl border border-[#0A1633]/20 bg-white text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
            >
              <option value={1}>Cadre (~25% cotisations)</option>
              <option value={0}>Non-Cadre (~22% cotisations)</option>
            </select>
          </label>
        ) : (
          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">
              {preset.salaryDefaults.extraLabel}
            </span>
            <input
              type="number"
              min={0}
              max={25}
              step={0.5}
              value={extraParam}
              onChange={(e) => setExtraParam(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-11 px-3.5 rounded-xl border border-[#0A1633]/20 text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
            />
          </label>
        )}
      </div>

      <div className="rounded-2xl bg-[#FAF8F3] border border-[#C9A227]/40 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#9A7812]">
              Estimated Monthly Take-Home Pay ({preset.currencyCode})
            </div>
            <div className="mt-1 font-display font-extrabold text-2xl sm:text-3xl text-[#0A1633] tabular-nums">
              {formatPresetCurrency(calc.monthlyNet, preset)}
            </div>
            <div className="mt-1 text-xs text-[#0A1633]/65">{calc.taxNote}</div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-xs font-bold cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#E5C158]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Summary'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-[#0A1633] text-white">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#E5C158]">
              Annual Take-Home
            </div>
            <div className="mt-1 text-base sm:text-lg font-extrabold tabular-nums">
              {formatPresetCurrency(calc.annualNet, preset)}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-white border border-[#0A1633]/10">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0A1633]/60">
              Income + Regional Tax
            </div>
            <div className="mt-1 text-base sm:text-lg font-extrabold text-red-700 tabular-nums">
              -{formatPresetCurrency(calc.incomeTax + calc.secondaryTax, preset)}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-white border border-[#0A1633]/10">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0A1633]/60">
              Social / NI / FICA
            </div>
            <div className="mt-1 text-base sm:text-lg font-extrabold text-[#9A7812] tabular-nums">
              -{formatPresetCurrency(calc.socialContrib, preset)}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-white border border-[#0A1633]/10">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0A1633]/60">
              Total Deduction Rate
            </div>
            <div className="mt-1 text-base sm:text-lg font-extrabold text-[#0A1633] tabular-nums">
              {calc.effectiveRate.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      <PrivacyFootNote />
    </div>
  );
};

// ============================================================================
// 4. MULTI-CURRENCY INVOICE GENERATOR (WITH REAL LOCAL A4 PDF EXPORT)
// ============================================================================
interface InvoiceRow {
  id: string;
  description: string;
  qty: number;
  unitPrice: number;
}

export const Tier1InvoiceGeneratorTool: React.FC<{ lang: LangCode }> = ({ lang }) => {
  const [presetId, setPresetId] = useState<Tier1PresetId>(() => getDefaultTier1PresetForLang(lang));
  const preset = TIER1_COUNTRY_PRESETS[presetId];

  const today = new Date().toISOString().slice(0, 10);
  const due14 = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);

  const [invoiceNo, setInvoiceNo] = useState(`INV-${new Date().getFullYear()}-1001`);
  const [issueDate, setIssueDate] = useState(today);
  const [dueDate, setDueDate] = useState(due14);
  const [sellerName, setSellerName] = useState(preset.invoiceDefaults.sellerName);
  const [sellerAddress, setSellerAddress] = useState(preset.invoiceDefaults.sellerAddress);
  const [sellerTaxId, setSellerTaxId] = useState(preset.invoiceDefaults.sellerTaxId);
  const [clientName, setClientName] = useState(preset.invoiceDefaults.clientName);
  const [clientAddress, setClientAddress] = useState(preset.invoiceDefaults.clientAddress);
  const [clientTaxId, setClientTaxId] = useState(preset.invoiceDefaults.clientTaxId);
  const [taxRate, setTaxRate] = useState<number>(preset.defaultTaxRate);
  const [paymentNote, setPaymentNote] = useState(preset.invoiceDefaults.paymentNote);
  const [rows, setRows] = useState<InvoiceRow[]>(() =>
    preset.invoiceDefaults.items.map((it, idx) => ({ ...it, id: `row-${idx}` })),
  );
  const [downloading, setDownloading] = useState(false);

  const applyPreset = (id: Tier1PresetId) => {
    const next = TIER1_COUNTRY_PRESETS[id];
    setPresetId(id);
    setSellerName(next.invoiceDefaults.sellerName);
    setSellerAddress(next.invoiceDefaults.sellerAddress);
    setSellerTaxId(next.invoiceDefaults.sellerTaxId);
    setClientName(next.invoiceDefaults.clientName);
    setClientAddress(next.invoiceDefaults.clientAddress);
    setClientTaxId(next.invoiceDefaults.clientTaxId);
    setTaxRate(next.defaultTaxRate);
    setPaymentNote(next.invoiceDefaults.paymentNote);
    setRows(next.invoiceDefaults.items.map((it, idx) => ({ ...it, id: `${id}-${idx}` })));
  };

  useEffect(() => {
    applyPreset(getDefaultTier1PresetForLang(lang));
  }, [lang]);

  const totals = useMemo(() => {
    const subtotal = rows.reduce((acc, r) => acc + (Number(r.qty) || 0) * (Number(r.unitPrice) || 0), 0);
    const taxAmount = subtotal * ((Number(taxRate) || 0) / 100);
    const grandTotal = subtotal + taxAmount;
    return { subtotal, taxAmount, grandTotal };
  }, [rows, taxRate]);

  const updateRow = (id: string, field: keyof InvoiceRow, value: string | number) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1240;
      canvas.height = 1754;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const labels = preset.invoiceDefaults.labels;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Royal Navy Header Band
      ctx.fillStyle = '#0A1633';
      ctx.fillRect(0, 0, canvas.width, 210);
      ctx.fillStyle = '#C9A227';
      ctx.fillRect(0, 210, canvas.width, 8);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 46px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(preset.invoiceTitle, 72, 102);

      ctx.fillStyle = '#E5C158';
      ctx.font = 'bold 22px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(`${sellerName}`, 72, 152);

      // Invoice Meta right side
      ctx.textAlign = 'right';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 22px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(`${labels.invoiceNo}: ${invoiceNo}`, 1168, 86);
      ctx.font = '20px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillText(`${labels.issueDate}: ${issueDate}`, 1168, 126);
      ctx.fillText(`${labels.dueDate}: ${dueDate}`, 1168, 160);
      ctx.textAlign = 'left';

      // From / Bill To columns
      let y = 278;
      ctx.fillStyle = '#9A7812';
      ctx.font = 'bold 18px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(labels.from.toUpperCase(), 72, y);
      ctx.fillText(labels.billTo.toUpperCase(), 650, y);

      y += 32;
      ctx.fillStyle = '#0A1633';
      ctx.font = 'bold 24px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(sellerName, 72, y);
      ctx.fillText(clientName, 650, y);

      y += 32;
      ctx.fillStyle = '#334155';
      ctx.font = '19px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      const yLeft = drawWrappedText(ctx, sellerAddress, 72, y, 520, 28);
      const yRight = drawWrappedText(ctx, clientAddress, 650, y, 520, 28);

      const yTax = Math.max(yLeft, yRight) + 8;
      ctx.fillStyle = '#0A1633';
      ctx.font = 'bold 18px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      if (sellerTaxId) ctx.fillText(`${preset.taxIdLabel}: ${sellerTaxId}`, 72, yTax);
      if (clientTaxId) ctx.fillText(`${preset.taxIdLabel}: ${clientTaxId}`, 650, yTax);

      // Table Header
      let tableY = yTax + 60;
      ctx.fillStyle = '#0A1633';
      ctx.fillRect(72, tableY, 1096, 52);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 19px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(labels.description, 92, tableY + 33);
      ctx.textAlign = 'right';
      ctx.fillText(labels.qty, 760, tableY + 33);
      ctx.fillText(labels.unitPrice, 955, tableY + 33);
      ctx.fillText(labels.amount, 1148, tableY + 33);
      ctx.textAlign = 'left';

      tableY += 52;
      rows.forEach((row, idx) => {
        const rowH = 56;
        if (idx % 2 === 1) {
          ctx.fillStyle = '#FAF8F3';
          ctx.fillRect(72, tableY, 1096, rowH);
        }
        ctx.fillStyle = '#0A1633';
        ctx.font = '19px system-ui, -apple-system, "Noto Sans JP", sans-serif';
        ctx.fillText(row.description.slice(0, 56), 92, tableY + 36);
        ctx.textAlign = 'right';
        ctx.fillText(String(row.qty), 760, tableY + 36);
        ctx.fillText(formatPresetCurrency(row.unitPrice, preset), 955, tableY + 36);
        ctx.font = 'bold 19px system-ui, -apple-system, "Noto Sans JP", sans-serif';
        ctx.fillText(formatPresetCurrency(row.qty * row.unitPrice, preset), 1148, tableY + 36);
        ctx.textAlign = 'left';
        ctx.strokeStyle = 'rgba(10,22,51,0.1)';
        ctx.beginPath();
        ctx.moveTo(72, tableY + rowH);
        ctx.lineTo(1168, tableY + rowH);
        ctx.stroke();
        tableY += rowH;
      });

      // Totals Box
      const totY = tableY + 46;
      ctx.fillStyle = '#FAF8F3';
      ctx.fillRect(700, totY, 468, 178);
      ctx.strokeStyle = '#C9A227';
      ctx.lineWidth = 2;
      ctx.strokeRect(700, totY, 468, 178);

      ctx.fillStyle = '#334155';
      ctx.font = '20px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(labels.subtotal, 728, totY + 42);
      ctx.textAlign = 'right';
      ctx.fillText(formatPresetCurrency(totals.subtotal, preset), 1140, totY + 42);

      ctx.textAlign = 'left';
      ctx.fillText(`${labels.tax} (${taxRate}%)`, 728, totY + 84);
      ctx.textAlign = 'right';
      ctx.fillText(formatPresetCurrency(totals.taxAmount, preset), 1140, totY + 84);

      ctx.fillStyle = '#0A1633';
      ctx.fillRect(700, totY + 110, 468, 68);
      ctx.fillStyle = '#E5C158';
      ctx.textAlign = 'left';
      ctx.font = 'bold 21px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(labels.totalDue, 728, totY + 152);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'right';
      ctx.font = 'bold 26px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(formatPresetCurrency(totals.grandTotal, preset), 1140, totY + 152);
      ctx.textAlign = 'left';

      // Payment Notes
      const notesY = Math.max(totY + 230, 1340);
      ctx.fillStyle = '#9A7812';
      ctx.font = 'bold 18px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(labels.notes.toUpperCase(), 72, notesY);
      ctx.fillStyle = '#334155';
      ctx.font = '19px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      drawWrappedText(ctx, paymentNote, 72, notesY + 34, 1096, 30);

      // Footer line
      ctx.fillStyle = 'rgba(10,22,51,0.45)';
      ctx.font = '16px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(`${preset.countryName} · ${preset.currencyCode} · Generated locally in browser`, 72, 1690);

      await exportCanvasToPdf(canvas, `${preset.invoiceFilenamePrefix}-${invoiceNo.toLowerCase()}.pdf`);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <CountryPresetBar
        active={presetId}
        onSelect={applyPreset}
        subtitle={`${preset.invoiceTitle} · ${preset.taxLabel} (${preset.defaultTaxRate}%) · ${preset.taxIdLabel}`}
      />

      {/* Top Meta Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">{preset.invoiceDefaults.labels.invoiceNo}</span>
          <input
            type="text"
            value={invoiceNo}
            onChange={(e) => setInvoiceNo(e.target.value)}
            className="mt-1.5 w-full h-10 px-3 rounded-xl border border-[#0A1633]/20 text-sm text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
          />
        </label>
        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">{preset.invoiceDefaults.labels.issueDate}</span>
          <input
            type="date"
            value={issueDate}
            onChange={(e) => setIssueDate(e.target.value)}
            className="mt-1.5 w-full h-10 px-3 rounded-xl border border-[#0A1633]/20 text-sm text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
          />
        </label>
        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">{preset.invoiceDefaults.labels.dueDate}</span>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="mt-1.5 w-full h-10 px-3 rounded-xl border border-[#0A1633]/20 text-sm text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
          />
        </label>
        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">{preset.taxLabel} Rate (%)</span>
          <input
            type="number"
            min={0}
            max={50}
            step={0.1}
            value={taxRate}
            onChange={(e) => setTaxRate(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1.5 w-full h-10 px-3 rounded-xl border border-[#0A1633]/20 text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
          />
        </label>
      </div>

      {/* Seller & Buyer Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-3 p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
          <div className="text-xs font-bold uppercase tracking-wider text-[#9A7812]">
            {preset.invoiceDefaults.labels.from}
          </div>
          <input
            type="text"
            value={sellerName}
            onChange={(e) => setSellerName(e.target.value)}
            placeholder="Your business name"
            className="w-full h-10 px-3 rounded-lg border border-[#0A1633]/18 bg-white text-sm font-semibold text-[#0A1633]"
          />
          <input
            type="text"
            value={sellerAddress}
            onChange={(e) => setSellerAddress(e.target.value)}
            placeholder="Business address"
            className="w-full h-10 px-3 rounded-lg border border-[#0A1633]/18 bg-white text-sm text-[#0A1633]"
          />
          <label className="block text-xs">
            <span className="font-semibold text-[#0A1633]/75">{preset.taxIdLabel}</span>
            <input
              type="text"
              value={sellerTaxId}
              onChange={(e) => setSellerTaxId(e.target.value)}
              placeholder={preset.taxIdPlaceholder}
              className="mt-1 w-full h-9 px-3 rounded-lg border border-[#0A1633]/18 bg-white text-xs font-mono text-[#0A1633]"
            />
          </label>
        </div>

        <div className="space-y-3 p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10">
          <div className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
            {preset.invoiceDefaults.labels.billTo}
          </div>
          <input
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Client business name"
            className="w-full h-10 px-3 rounded-lg border border-[#0A1633]/18 bg-white text-sm font-semibold text-[#0A1633]"
          />
          <input
            type="text"
            value={clientAddress}
            onChange={(e) => setClientAddress(e.target.value)}
            placeholder="Client address"
            className="w-full h-10 px-3 rounded-lg border border-[#0A1633]/18 bg-white text-sm text-[#0A1633]"
          />
          <label className="block text-xs">
            <span className="font-semibold text-[#0A1633]/75">Client {preset.taxIdLabel} (Optional)</span>
            <input
              type="text"
              value={clientTaxId}
              onChange={(e) => setClientTaxId(e.target.value)}
              placeholder={preset.taxIdPlaceholder}
              className="mt-1 w-full h-9 px-3 rounded-lg border border-[#0A1633]/18 bg-white text-xs font-mono text-[#0A1633]"
            />
          </label>
        </div>
      </div>

      {/* Line Items */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-[#0A1633]">Line Items ({preset.currencyCode})</span>
          <button
            type="button"
            onClick={() =>
              setRows((prev) => [
                ...prev,
                { id: `item-${Date.now()}`, description: 'Consulting Service', qty: 1, unitPrice: preset.currencyCode === 'JPY' ? 30000 : 250 },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A1633]/8 hover:bg-[#0A1633] text-[#0A1633] hover:text-white text-xs font-bold cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Line Item</span>
          </button>
        </div>

        <div className="space-y-2">
          {rows.map((row) => (
            <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
              <input
                type="text"
                value={row.description}
                onChange={(e) => updateRow(row.id, 'description', e.target.value)}
                placeholder={preset.invoiceDefaults.labels.description}
                className="col-span-12 sm:col-span-6 h-10 px-3 rounded-lg border border-[#0A1633]/18 text-sm text-[#0A1633]"
              />
              <input
                type="number"
                min={0}
                step="any"
                value={row.qty}
                onChange={(e) => updateRow(row.id, 'qty', Number(e.target.value) || 0)}
                aria-label="Quantity"
                className="col-span-4 sm:col-span-2 h-10 px-2.5 rounded-lg border border-[#0A1633]/18 text-sm text-[#0A1633]"
              />
              <input
                type="number"
                min={0}
                step="any"
                value={row.unitPrice}
                onChange={(e) => updateRow(row.id, 'unitPrice', Number(e.target.value) || 0)}
                aria-label="Unit Price"
                className="col-span-6 sm:col-span-3 h-10 px-2.5 rounded-lg border border-[#0A1633]/18 text-sm font-semibold text-[#0A1633]"
              />
              <button
                type="button"
                onClick={() => setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== row.id) : prev))}
                aria-label="Remove item"
                className="col-span-2 sm:col-span-1 h-10 rounded-lg border border-[#0A1633]/15 hover:border-red-300 hover:text-red-600 flex items-center justify-center text-[#0A1633]/50 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Notes */}
      <label className="block text-sm">
        <span className="font-semibold text-[#0A1633]">{preset.invoiceDefaults.labels.notes}</span>
        <textarea
          rows={2}
          value={paymentNote}
          onChange={(e) => setPaymentNote(e.target.value)}
          className="mt-1.5 w-full p-3 rounded-xl border border-[#0A1633]/18 text-sm text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
        />
      </label>

      {/* Summary + Download PDF CTA */}
      <div className="rounded-2xl bg-[#FAF8F3] border border-[#C9A227]/45 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="grid grid-cols-3 gap-4 sm:gap-6">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0A1633]/60">
              {preset.invoiceDefaults.labels.subtotal}
            </div>
            <div className="mt-1 text-base font-bold text-[#0A1633] tabular-nums">
              {formatPresetCurrency(totals.subtotal, preset)}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9A7812]">
              {preset.taxLabel} ({taxRate}%)
            </div>
            <div className="mt-1 text-base font-bold text-[#9A7812] tabular-nums">
              {formatPresetCurrency(totals.taxAmount, preset)}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0A1633]/60">
              {preset.invoiceDefaults.labels.totalDue}
            </div>
            <div className="mt-1 text-lg sm:text-xl font-extrabold text-[#0A1633] tabular-nums">
              {formatPresetCurrency(totals.grandTotal, preset)}
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={downloading}
          onClick={handleDownloadPdf}
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#C9A227] hover:bg-[#B28D1C] text-[#0A1633] font-display font-extrabold text-sm shadow-sm cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>{downloading ? 'Generating PDF...' : `Download ${preset.invoiceTitle} PDF`}</span>
        </button>
      </div>

      <PrivacyFootNote />
    </div>
  );
};

// ============================================================================
// 5. MULTI-CURRENCY SALARY SLIP / PAYSTUB / PAYSLIP GENERATOR (WITH A4 PDF)
// ============================================================================
export const Tier1SalarySlipTool: React.FC<{ lang: LangCode }> = ({ lang }) => {
  const [presetId, setPresetId] = useState<Tier1PresetId>(() => getDefaultTier1PresetForLang(lang));
  const preset = TIER1_COUNTRY_PRESETS[presetId];
  const pd = preset.payslipDefaults;

  const [companyName, setCompanyName] = useState(pd.companyName);
  const [companyAddress, setCompanyAddress] = useState(pd.companyAddress);
  const [employeeName, setEmployeeName] = useState(pd.employeeName);
  const [employeeId, setEmployeeId] = useState(pd.employeeId);
  const [taxRefValue, setTaxRefValue] = useState(pd.taxRefValue);
  const [role, setRole] = useState(pd.role);
  const [payPeriod, setPayPeriod] = useState(
    `${new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })}`,
  );
  const [basicPay, setBasicPay] = useState<number>(pd.basicPay);
  const [allowances, setAllowances] = useState<number>(pd.allowances);
  const [incomeTax, setIncomeTax] = useState<number>(pd.incomeTax);
  const [socialContribution, setSocialContribution] = useState<number>(pd.socialContribution);
  const [retirement, setRetirement] = useState<number>(pd.retirement);
  const [downloading, setDownloading] = useState(false);

  const applyPreset = (id: Tier1PresetId) => {
    const next = TIER1_COUNTRY_PRESETS[id].payslipDefaults;
    setPresetId(id);
    setCompanyName(next.companyName);
    setCompanyAddress(next.companyAddress);
    setEmployeeName(next.employeeName);
    setEmployeeId(next.employeeId);
    setTaxRefValue(next.taxRefValue);
    setRole(next.role);
    setBasicPay(next.basicPay);
    setAllowances(next.allowances);
    setIncomeTax(next.incomeTax);
    setSocialContribution(next.socialContribution);
    setRetirement(next.retirement);
  };

  useEffect(() => {
    applyPreset(getDefaultTier1PresetForLang(lang));
  }, [lang]);

  const grossPay = (Number(basicPay) || 0) + (Number(allowances) || 0);
  const totalDeductions =
    (Number(incomeTax) || 0) + (Number(socialContribution) || 0) + (Number(retirement) || 0);
  const netPay = Math.max(0, grossPay - totalDeductions);

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1240;
      canvas.height = 1754;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const labels = pd.labels;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Header
      ctx.fillStyle = '#0A1633';
      ctx.fillRect(0, 0, canvas.width, 200);
      ctx.fillStyle = '#C9A227';
      ctx.fillRect(0, 200, canvas.width, 8);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 38px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(preset.payslipTitle, 72, 92);
      ctx.fillStyle = '#E5C158';
      ctx.font = 'bold 21px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(companyName, 72, 138);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.font = '18px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(companyAddress, 72, 172);

      // Employee Info Box
      ctx.fillStyle = '#FAF8F3';
      ctx.fillRect(72, 248, 1096, 176);
      ctx.strokeStyle = 'rgba(10,22,51,0.14)';
      ctx.lineWidth = 2;
      ctx.strokeRect(72, 248, 1096, 176);

      ctx.fillStyle = '#9A7812';
      ctx.font = 'bold 17px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(labels.employee.toUpperCase(), 100, 286);
      ctx.fillText(`${labels.payPeriod.toUpperCase()}: ${payPeriod}`, 680, 286);

      ctx.fillStyle = '#0A1633';
      ctx.font = 'bold 26px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(`${employeeName} — ${role}`, 100, 330);

      ctx.fillStyle = '#334155';
      ctx.font = '19px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(`${pd.employeeIdLabel}: ${employeeId}`, 100, 368);
      ctx.fillText(`${pd.taxRefLabel}: ${taxRefValue}`, 100, 400);

      // Two Column Earnings vs Deductions Table
      const colY = 472;
      // Left: Earnings
      ctx.fillStyle = '#0A1633';
      ctx.fillRect(72, colY, 528, 52);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(labels.earnings, 94, colY + 34);

      // Right: Deductions
      ctx.fillStyle = '#7C3AED';
      ctx.fillRect(640, colY, 528, 52);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(labels.deductions, 662, colY + 34);

      const drawPair = (xLeft: number, width: number, yPos: number, k: string, v: string, bold = false) => {
        ctx.fillStyle = bold ? '#0A1633' : '#334155';
        ctx.font = `${bold ? 'bold ' : ''}20px system-ui, -apple-system, "Noto Sans JP", sans-serif`;
        ctx.fillText(k.slice(0, 34), xLeft + 20, yPos);
        ctx.textAlign = 'right';
        ctx.fillText(v, xLeft + width - 20, yPos);
        ctx.textAlign = 'left';
        ctx.strokeStyle = 'rgba(10,22,51,0.1)';
        ctx.beginPath();
        ctx.moveTo(xLeft, yPos + 20);
        ctx.lineTo(xLeft + width, yPos + 20);
        ctx.stroke();
      };

      drawPair(72, 528, colY + 94, labels.basicPay, formatPresetCurrency(basicPay, preset));
      drawPair(72, 528, colY + 154, pd.allowancesLabel, formatPresetCurrency(allowances, preset));
      drawPair(72, 528, colY + 274, labels.grossPay, formatPresetCurrency(grossPay, preset), true);

      drawPair(640, 528, colY + 94, pd.incomeTaxLabel, `-${formatPresetCurrency(incomeTax, preset)}`);
      drawPair(640, 528, colY + 154, pd.socialLabel, `-${formatPresetCurrency(socialContribution, preset)}`);
      drawPair(640, 528, colY + 214, pd.retirementLabel, `-${formatPresetCurrency(retirement, preset)}`);
      drawPair(640, 528, colY + 274, labels.totalDeductions, `-${formatPresetCurrency(totalDeductions, preset)}`, true);

      // Net Pay Highlight Banner
      const netY = colY + 340;
      ctx.fillStyle = '#0A1633';
      ctx.fillRect(72, netY, 1096, 112);
      ctx.fillStyle = '#C9A227';
      ctx.fillRect(72, netY, 10, 112);

      ctx.fillStyle = '#E5C158';
      ctx.font = 'bold 22px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(labels.netPay.toUpperCase(), 112, netY + 66);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 42px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      ctx.fillText(formatPresetCurrency(netPay, preset), 1136, netY + 72);
      ctx.textAlign = 'left';

      // Footer note
      ctx.fillStyle = '#64748B';
      ctx.font = '18px system-ui, -apple-system, "Noto Sans JP", sans-serif';
      drawWrappedText(ctx, labels.footerNote, 72, netY + 180, 1096, 28);

      await exportCanvasToPdf(canvas, `${preset.payslipFilenamePrefix}-${payPeriod.toLowerCase().replace(/\s+/g, '-')}.pdf`);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <CountryPresetBar
        active={presetId}
        onSelect={applyPreset}
        subtitle={`${preset.payslipTitle} · ${preset.currencyCode}`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">{pd.labels.employer}</span>
          <input
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="mt-1.5 w-full h-10 px-3 rounded-xl border border-[#0A1633]/20 text-sm text-[#0A1633]"
          />
        </label>
        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">Employee Name</span>
          <input
            type="text"
            value={employeeName}
            onChange={(e) => setEmployeeName(e.target.value)}
            className="mt-1.5 w-full h-10 px-3 rounded-xl border border-[#0A1633]/20 text-sm text-[#0A1633]"
          />
        </label>
        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">{pd.labels.payPeriod}</span>
          <input
            type="text"
            value={payPeriod}
            onChange={(e) => setPayPeriod(e.target.value)}
            className="mt-1.5 w-full h-10 px-3 rounded-xl border border-[#0A1633]/20 text-sm text-[#0A1633]"
          />
        </label>
        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">{pd.employeeIdLabel}</span>
          <input
            type="text"
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            className="mt-1.5 w-full h-10 px-3 rounded-xl border border-[#0A1633]/20 text-sm font-mono text-[#0A1633]"
          />
        </label>
        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">{pd.taxRefLabel}</span>
          <input
            type="text"
            value={taxRefValue}
            onChange={(e) => setTaxRefValue(e.target.value)}
            className="mt-1.5 w-full h-10 px-3 rounded-xl border border-[#0A1633]/20 text-sm text-[#0A1633]"
          />
        </label>
        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">Job Title / Role</span>
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="mt-1.5 w-full h-10 px-3 rounded-xl border border-[#0A1633]/20 text-sm text-[#0A1633]"
          />
        </label>
      </div>

      {/* Earnings & Deductions Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            {pd.labels.earnings} ({preset.currencySymbol})
          </div>
          <label className="block text-xs">
            <span className="font-semibold text-[#0A1633]">{pd.labels.basicPay}</span>
            <input
              type="number"
              min={0}
              value={basicPay}
              onChange={(e) => setBasicPay(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/18 bg-white text-sm font-semibold text-[#0A1633]"
            />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[#0A1633]">{pd.allowancesLabel}</span>
            <input
              type="number"
              min={0}
              value={allowances}
              onChange={(e) => setAllowances(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/18 bg-white text-sm font-semibold text-[#0A1633]"
            />
          </label>
        </div>

        <div className="p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
            {pd.labels.deductions} ({preset.currencySymbol})
          </div>
          <label className="block text-xs">
            <span className="font-semibold text-[#0A1633]">{pd.incomeTaxLabel}</span>
            <input
              type="number"
              min={0}
              value={incomeTax}
              onChange={(e) => setIncomeTax(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/18 bg-white text-sm font-semibold text-[#0A1633]"
            />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[#0A1633]">{pd.socialLabel}</span>
            <input
              type="number"
              min={0}
              value={socialContribution}
              onChange={(e) => setSocialContribution(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/18 bg-white text-sm font-semibold text-[#0A1633]"
            />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[#0A1633]">{pd.retirementLabel}</span>
            <input
              type="number"
              min={0}
              value={retirement}
              onChange={(e) => setRetirement(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/18 bg-white text-sm font-semibold text-[#0A1633]"
            />
          </label>
        </div>
      </div>

      {/* Live Totals + PDF Download */}
      <div className="rounded-2xl bg-[#FAF8F3] border border-[#C9A227]/45 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="grid grid-cols-3 gap-4 sm:gap-6">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0A1633]/60">
              {pd.labels.grossPay}
            </div>
            <div className="mt-1 text-base font-bold text-[#0A1633] tabular-nums">
              {formatPresetCurrency(grossPay, preset)}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-red-700">
              {pd.labels.totalDeductions}
            </div>
            <div className="mt-1 text-base font-bold text-red-700 tabular-nums">
              -{formatPresetCurrency(totalDeductions, preset)}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9A7812]">
              {pd.labels.netPay}
            </div>
            <div className="mt-1 text-lg sm:text-xl font-extrabold text-[#0A1633] tabular-nums">
              {formatPresetCurrency(netPay, preset)}
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={downloading}
          onClick={handleDownloadPdf}
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#C9A227] hover:bg-[#B28D1C] text-[#0A1633] font-display font-extrabold text-sm shadow-sm cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>{downloading ? 'Generating PDF...' : 'Download Payslip PDF'}</span>
        </button>
      </div>

      <PrivacyFootNote />
    </div>
  );
};

// ============================================================================
// 6. GLOBAL TAX ID / VAT / EIN / USt-IdNr. / SIRET / T-NUMBER VALIDATOR
// ============================================================================
type TaxIdType =
  | 'US-EIN'
  | 'UK-VAT'
  | 'UK-UTR'
  | 'UK-NI'
  | 'DE-USTID'
  | 'FR-TVA'
  | 'FR-SIRET'
  | 'JP-TNUMBER'
  | 'IN-GSTIN';

const TAX_ID_OPTIONS: Array<{ value: TaxIdType; label: string; sample: string; preset: Tier1PresetId }> = [
  { value: 'US-EIN', label: 'United States — EIN (XX-XXXXXXX)', sample: '84-2910456', preset: 'us' },
  { value: 'UK-VAT', label: 'United Kingdom — VAT (GB + 9/12 digits, Mod-97)', sample: 'GB999999973', preset: 'uk' },
  { value: 'UK-UTR', label: 'United Kingdom — UTR (10 digits)', sample: '1234567890', preset: 'uk' },
  { value: 'UK-NI', label: 'United Kingdom — National Insurance (NI)', sample: 'QQ123456C', preset: 'uk' },
  { value: 'DE-USTID', label: 'Germany — USt-IdNr. (DE + 9 digits)', sample: 'DE298765432', preset: 'de' },
  { value: 'FR-TVA', label: 'France — N° TVA Intracommunautaire (Mod-97)', sample: 'FR40303265045', preset: 'fr' },
  { value: 'FR-SIRET', label: 'France — SIRET (14 digits, Luhn verified)', sample: '73282932000074', preset: 'fr' },
  { value: 'JP-TNUMBER', label: 'Japan — Invoice T-Number (T + 13 digits, Mod-9)', sample: 'T1234567890123', preset: 'ja' },
  { value: 'IN-GSTIN', label: 'India — GSTIN (15 characters)', sample: '27AAPFU0939F1ZV', preset: 'us' },
];

function validateTaxId(type: TaxIdType, raw: string): { valid: boolean; detail: string; checksumStatus: string } {
  const cleaned = raw.replace(/\s+/g, '').toUpperCase();

  if (type === 'US-EIN') {
    const ok = /^\d{2}-\d{7}$/.test(cleaned);
    const prefix = Number(cleaned.slice(0, 2));
    const invalidPrefixes = new Set([0, 7, 8, 9, 17, 18, 19, 28, 29, 49, 69, 70, 78, 79, 89, 96, 97]);
    const prefixOk = ok && !invalidPrefixes.has(prefix);
    return {
      valid: prefixOk,
      checksumStatus: prefixOk ? 'IRS Campus Prefix Valid' : 'Invalid Format / Prefix',
      detail: prefixOk
        ? `Matches US Federal EIN format (XX-XXXXXXX) with active IRS campus prefix ${cleaned.slice(0, 2)}.`
        : 'Expected 9 digits formatted XX-XXXXXXX (e.g., 84-2910456) with a valid IRS campus prefix.',
    };
  }

  if (type === 'UK-VAT') {
    if (/^GB(GD[0-4]\d{2}|HA[5-9]\d{2})$/.test(cleaned)) {
      return { valid: true, checksumStatus: 'Gov/Health Prefix Valid', detail: 'Valid UK Government Department (GD) or Health Authority (HA) VAT format.' };
    }
    const m = cleaned.match(/^GB(\d{9})(\d{3})?$/);
    if (!m) {
      return { valid: false, checksumStatus: 'Syntax Mismatch', detail: 'Expected GB followed by 9 digits (e.g., GB999999973) or 12 digits for branch traders.' };
    }
    const digits = m[1].split('').map(Number);
    const weights = [8, 7, 6, 5, 4, 3, 2];
    const weighted = weights.reduce((sum, w, i) => sum + w * digits[i], 0);
    const check = digits[7] * 10 + digits[8];
    const modStd = (weighted + check) % 97 === 0;
    const modAlt = (weighted + check + 55) % 97 === 0;
    const pass = modStd || modAlt;
    return {
      valid: pass,
      checksumStatus: pass ? 'HMRC Mod-97 PASS' : 'HMRC Mod-97 FAIL',
      detail: pass
        ? 'Valid UK GB VAT structure and passes HMRC weighted Modulo-97 check-digit verification.'
        : 'Prefix and length match GB + 9 digits, but the last two check digits fail HMRC Modulo-97 validation.',
    };
  }

  if (type === 'UK-UTR') {
    const ok = /^\d{10}$/.test(cleaned);
    return {
      valid: ok,
      checksumStatus: ok ? '10-Digit Format Valid' : 'Invalid Length',
      detail: ok ? 'Matches 10-digit HMRC Unique Taxpayer Reference (UTR) format.' : 'Expected exactly 10 digits with no letters.',
    };
  }

  if (type === 'UK-NI') {
    const ok = /^(?!BG|GB|NK|KN|TN|NT|ZZ)[A-CEGHJ-PR-TW-Z][A-CEGHJ-NPR-TW-Z]\d{6}[A-D]$/.test(cleaned);
    return {
      valid: ok,
      checksumStatus: ok ? 'HMRC NI Pattern PASS' : 'Invalid NI Pattern',
      detail: ok
        ? 'Matches official UK National Insurance number structure (2 valid letters + 6 digits + A–D).'
        : 'Expected 2 valid prefix letters (excluding D,F,I,Q,U,V and reserved pairs), 6 digits, and suffix A–D.',
    };
  }

  if (type === 'DE-USTID') {
    const ok = /^DE[1-9]\d{8}$/.test(cleaned);
    return {
      valid: ok,
      checksumStatus: ok ? '§ 27a UStG Syntax PASS' : 'Invalid DE Syntax',
      detail: ok
        ? 'Matches German USt-IdNr. format (DE + 9 digits, first digit 1–9).'
        : 'Expected DE followed by 9 digits with no leading zero (e.g., DE298765432).',
    };
  }

  if (type === 'FR-TVA') {
    const m = cleaned.match(/^FR([0-9A-HJ-NP-Z]{2})(\d{9})$/);
    if (!m) {
      return { valid: false, checksumStatus: 'Syntax Mismatch', detail: 'Expected FR + 2-character key + 9-digit SIREN (e.g., FR40303265045).' };
    }
    const key = m[1];
    const siren = Number(m[2]);
    if (/^\d{2}$/.test(key)) {
      const expectedKey = (12 + 3 * (siren % 97)) % 97;
      const pass = Number(key) === expectedKey;
      return {
        valid: pass,
        checksumStatus: pass ? 'French TVA Mod-97 Key PASS' : `Expected Key ${String(expectedKey).padStart(2, '0')}`,
        detail: pass
          ? `Valid French N° TVA Intracommunautaire: numeric key ${key} matches SIREN ${m[2]}.`
          : `Format matches FR + 11 chars, but check key ${key} does not match expected key ${String(expectedKey).padStart(2, '0')} for SIREN ${m[2]}.`,
      };
    }
    return { valid: true, checksumStatus: 'Alphanumeric Key Valid', detail: `Matches French TVA format with alphanumeric key ${key} and SIREN ${m[2]}.` };
  }

  if (type === 'FR-SIRET') {
    if (!/^\d{14}$/.test(cleaned)) {
      return { valid: false, checksumStatus: 'Invalid Length', detail: 'Expected exactly 14 digits (9-digit SIREN + 5-digit NIC).' };
    }
    let sum = 0;
    for (let i = 0; i < 14; i++) {
      let d = Number(cleaned[i]);
      if (i % 2 === 0) {
        d *= 2;
        if (d > 9) d -= 9;
      }
      sum += d;
    }
    const pass = sum % 10 === 0;
    return {
      valid: pass,
      checksumStatus: pass ? 'Luhn Checksum PASS' : 'Luhn Checksum FAIL',
      detail: pass
        ? `Valid 14-digit French SIRET (SIREN: ${cleaned.slice(0, 9)}, NIC: ${cleaned.slice(9)}) passing Luhn check.`
        : 'Length is 14 digits, but the number fails the standard INSEE Luhn verification check.',
    };
  }

  if (type === 'JP-TNUMBER') {
    const m = cleaned.match(/^T(\d)(\d{12})$/);
    if (!m) {
      return { valid: false, checksumStatus: 'Invalid Format', detail: 'Expected capital T followed by 13 digits (e.g., T1234567890123).' };
    }
    const checkDigit = Number(m[1]);
    const body = m[2];
    let weighted = 0;
    for (let i = 0; i < 12; i++) {
      const digit = Number(body[11 - i]);
      const weight = i % 2 === 0 ? 1 : 2;
      weighted += digit * weight;
    }
    const expected = 9 - (weighted % 9);
    const pass = checkDigit === expected;
    return {
      valid: true,
      checksumStatus: pass ? 'NTA Mod-9 Corporate Check PASS' : `Syntax Valid (Sole Proprietor or Check Digit ${expected})`,
      detail: pass
        ? `Valid Japan Qualified Invoice T-Number (${cleaned}): passes NTA 13-digit Corporate Number Mod-9 check digit.`
        : `Matches T + 13-digit Invoice Registration syntax. Note: Corporate numbers expect leading check digit ${expected} for these 12 trailing digits (sole proprietors use separate NTA-assigned T-numbers).`,
    };
  }

  const ok = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(cleaned);
  return {
    valid: ok,
    checksumStatus: ok ? 'GSTIN Syntax PASS' : 'Invalid GSTIN',
    detail: ok ? 'Matches 15-character India GSTIN syntax.' : 'Expected 15-character GSTIN format (e.g., 27AAPFU0939F1ZV).',
  };
}

export const Tier1TaxIdCheckerTool: React.FC<{ lang: LangCode }> = ({ lang }) => {
  const [presetId, setPresetId] = useState<Tier1PresetId>(() => getDefaultTier1PresetForLang(lang));
  const preset = TIER1_COUNTRY_PRESETS[presetId];

  const [idType, setIdType] = useState<TaxIdType>(preset.taxIdDefaults.idType as TaxIdType);
  const [code, setCode] = useState<string>(preset.taxIdDefaults.sampleCode);

  const applyPreset = (id: Tier1PresetId) => {
    const next = TIER1_COUNTRY_PRESETS[id];
    setPresetId(id);
    setIdType(next.taxIdDefaults.idType as TaxIdType);
    setCode(next.taxIdDefaults.sampleCode);
  };

  useEffect(() => {
    applyPreset(getDefaultTier1PresetForLang(lang));
  }, [lang]);

  const check = useMemo(() => validateTaxId(idType, code), [idType, code]);

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <CountryPresetBar
        active={presetId}
        onSelect={applyPreset}
        subtitle={preset.taxIdDefaults.formatSummary}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">Tax ID / VAT Standard</span>
          <select
            value={idType}
            onChange={(e) => {
              const nextType = e.target.value as TaxIdType;
              setIdType(nextType);
              const opt = TAX_ID_OPTIONS.find((o) => o.value === nextType);
              if (opt) setCode(opt.sample);
            }}
            className="mt-1.5 w-full h-11 px-3 rounded-xl border border-[#0A1633]/20 bg-white text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
          >
            {TAX_ID_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          <span className="font-semibold text-[#0A1633]">Tax ID Number to Validate</span>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter VAT, EIN, USt-IdNr., SIRET, or T-Number"
            className="mt-1.5 w-full h-11 px-3.5 rounded-xl border border-[#0A1633]/20 text-sm font-mono font-bold uppercase text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
          />
        </label>
      </div>

      <div
        className={`rounded-2xl border p-5 sm:p-6 space-y-3 ${
          check.valid
            ? 'bg-emerald-50/70 border-emerald-200'
            : 'bg-red-50/70 border-red-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {check.valid ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-700 shrink-0" />
            )}
            <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#0A1633]">
              {check.valid ? `Valid ${idType} Format` : `Invalid ${idType} Format`}
            </h2>
          </div>
          <span
            className={`text-xs font-bold uppercase tracking-wider ${
              check.valid ? 'text-emerald-800' : 'text-red-800'
            }`}
          >
            {check.checksumStatus}
          </span>
        </div>
        <p className="text-sm text-[#0A1633]/80 leading-relaxed">{check.detail}</p>
        <div className="text-xs text-[#0A1633]/60">
          Normalized Input: <code className="font-mono font-bold text-[#0A1633]">{code.replace(/\s+/g, '').toUpperCase() || '—'}</code> · Length: {code.replace(/\s+/g, '').length}
        </div>
      </div>

      <PrivacyFootNote />
    </div>
  );
};
