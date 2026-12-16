import React, { useEffect, useMemo, useState } from 'react';
import { Briefcase, Check, Copy, Download, Globe, ShieldCheck } from 'lucide-react';
import type { LangCode } from '../../i18n';
import {
  TIER1_COUNTRY_PRESETS,
  TIER1_PRESET_ORDER,
  formatPresetCurrency,
  getDefaultTier1PresetForLang,
  type Tier1PresetId,
} from '../../tier1FinanceSeo';
import { copyTextToClipboard, downloadTextFile } from './fin34Export';

const FREELANCE_DEFAULTS: Record<
  Tier1PresetId,
  { salary: number; hours: number; expenses: number; tax: number; projHrs: number; quotePrice: number; directCost: number }
> = {
  us: { salary: 80000, hours: 1200, expenses: 6000, tax: 25, projHrs: 40, quotePrice: 3500, directCost: 2100 },
  uk: { salary: 65000, hours: 1400, expenses: 4500, tax: 24, projHrs: 40, quotePrice: 3200, directCost: 1920 },
  de: { salary: 62000, hours: 1280, expenses: 5000, tax: 32, projHrs: 40, quotePrice: 4500, directCost: 2610 },
  fr: { salary: 58000, hours: 1280, expenses: 4500, tax: 32, projHrs: 40, quotePrice: 4200, directCost: 2520 },
  ja: { salary: 6000000, hours: 1200, expenses: 600000, tax: 25, projHrs: 40, quotePrice: 400000, directCost: 240000 },
};

export const FreelanceRateCalculatorTool: React.FC<{ lang?: LangCode }> = ({ lang = 'en' }) => {
  const [presetId, setPresetId] = useState<Tier1PresetId>(() => getDefaultTier1PresetForLang(lang));
  const preset = TIER1_COUNTRY_PRESETS[presetId];
  const init = FREELANCE_DEFAULTS[presetId];

  const [desiredSalary, setDesiredSalary] = useState<number>(init.salary);
  const [billableHoursYear, setBillableHoursYear] = useState<number>(init.hours);
  const [annualExpenses, setAnnualExpenses] = useState<number>(init.expenses);
  const [taxPct, setTaxPct] = useState<number>(init.tax);
  const [projectHours, setProjectHours] = useState<number>(init.projHrs);
  const [quotePrice, setQuotePrice] = useState<number>(init.quotePrice);
  const [directCost, setDirectCost] = useState<number>(init.directCost);
  const [copied, setCopied] = useState<boolean>(false);

  const applyPreset = (id: Tier1PresetId) => {
    const d = FREELANCE_DEFAULTS[id];
    setPresetId(id);
    setDesiredSalary(d.salary);
    setBillableHoursYear(d.hours);
    setAnnualExpenses(d.expenses);
    setTaxPct(d.tax);
    setProjectHours(d.projHrs);
    setQuotePrice(d.quotePrice);
    setDirectCost(d.directCost);
  };

  useEffect(() => {
    applyPreset(getDefaultTier1PresetForLang(lang));
  }, [lang]);

  const calc = useMemo(() => {
    const salary = Math.max(0, Number.isFinite(desiredSalary) ? desiredSalary : 0);
    const hours = Math.max(1, Number.isFinite(billableHoursYear) ? billableHoursYear : 1);
    const expenses = Math.max(0, Number.isFinite(annualExpenses) ? annualExpenses : 0);
    const tax = Math.max(0, Math.min(80, Number.isFinite(taxPct) ? taxPct : 0));
    const projHrs = Math.max(0, Number.isFinite(projectHours) ? projectHours : 0);

    const netNeeded = salary + expenses;
    const grossNeeded = netNeeded / (1 - tax / 100);
    const taxReserve = grossNeeded - netNeeded;

    const hourlyRate = grossNeeded / hours;
    const dailyRate = hourlyRate * 8;
    const projectRate = hourlyRate * projHrs;

    const price = Math.max(0, Number.isFinite(quotePrice) ? quotePrice : 0);
    const cost = Math.max(0, Number.isFinite(directCost) ? directCost : 0);
    const netProfit = price - cost;
    const profitMarginPct = price > 0 ? (netProfit / price) * 100 : 0;
    const markupPct = cost > 0 ? (netProfit / cost) * 100 : 0;

    return {
      salary,
      hours,
      expenses,
      tax,
      projHrs,
      netNeeded,
      grossNeeded,
      taxReserve,
      hourlyRate,
      dailyRate,
      projectRate,
      price,
      cost,
      netProfit,
      profitMarginPct,
      markupPct,
    };
  }, [desiredSalary, billableHoursYear, annualExpenses, taxPct, projectHours, quotePrice, directCost]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const fmt = (val: number) => formatPresetCurrency(val, preset);

  const buildReport = () =>
    [
      `FREELANCE HOURLY RATE & PROFIT MARGIN REPORT (${preset.countryName} · ${preset.currencyCode})`,
      `Desired Net Annual Take-Home: ${fmt(calc.salary)}`,
      `Annual Business Expenses: ${fmt(calc.expenses)}`,
      `Estimated Tax Reserve (${calc.tax}%): ${fmt(calc.taxReserve)}`,
      `Required Gross Annual Billing: ${fmt(calc.grossNeeded)}`,
      `Billable Hours / Year: ${calc.hours}`,
      '',
      `Minimum Hourly Rate: ${fmt(calc.hourlyRate)}/hr`,
      `Day Rate (8 hrs): ${fmt(calc.dailyRate)}/day`,
      `Project Quote (${calc.projHrs} hrs): ${fmt(calc.projectRate)}`,
      '',
      'AGENCY / PROJECT MARGIN BREAKDOWN',
      `Client Quote Price: ${fmt(calc.price)}`,
      `Direct Delivery / Contractor Cost: ${fmt(calc.cost)}`,
      `Net Project Profit: ${fmt(calc.netProfit)}`,
      `Gross Profit Margin: ${calc.profitMarginPct.toFixed(1)}%`,
      `Markup on Cost: ${calc.markupPct.toFixed(1)}%`,
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile(`freelance-rate-margin-${preset.id}.txt`, buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#0A1633]/12 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158] shrink-0">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">
                Freelance Hourly Rate, Day Rate &amp; Profit Margin Calculator
              </h2>
              <p className="text-xs text-[#0A1633]/65">
                Multi-currency consulting rate &amp; agency profit margin vs. markup calculator ({preset.currencyCode})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0A1633]/15 bg-[#FAF8F3] px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-white cursor-pointer"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Breakdown'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550] cursor-pointer"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .txt
            </button>
          </div>
        </div>

        {/* Country / Currency Preset Bar */}
        <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A1633]/75">
              <Globe className="w-4 h-4 text-[#C9A227] shrink-0" />
              <span>Country / Currency Preset</span>
            </div>
            <span className="text-xs font-medium text-[#0A1633]/60">
              {preset.countryName} · {preset.currencyCode}
            </span>
          </div>
          <div role="tablist" aria-label="Currency presets" className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
            {TIER1_PRESET_ORDER.map((id) => {
              const p = TIER1_COUNTRY_PRESETS[id];
              const isActive = presetId === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => applyPreset(id)}
                  className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer text-center border ${
                    isActive
                      ? 'bg-[#0A1633] text-white border-[#C9A227]'
                      : 'bg-white text-[#0A1633]/80 border-[#0A1633]/12 hover:border-[#C9A227]'
                  }`}
                >
                  {p.nativeName}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <div>
            <label htmlFor="fr-salary" className="mb-1.5 block text-xs font-semibold text-[#0A1633]">
              Desired Annual Net ({preset.currencySymbol})
            </label>
            <input
              id="fr-salary"
              type="number"
              min={0}
              value={desiredSalary}
              onChange={(e) => setDesiredSalary(Number(e.target.value))}
              className="w-full rounded-xl border border-[#0A1633]/20 px-3 py-2.5 text-sm font-bold text-[#0A1633] tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="fr-hours" className="mb-1.5 block text-xs font-semibold text-[#0A1633]">
              Billable Hours / Year
            </label>
            <input
              id="fr-hours"
              type="number"
              min={1}
              value={billableHoursYear}
              onChange={(e) => setBillableHoursYear(Number(e.target.value))}
              className="w-full rounded-xl border border-[#0A1633]/20 px-3 py-2.5 text-sm font-bold text-[#0A1633] tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="fr-expenses" className="mb-1.5 block text-xs font-semibold text-[#0A1633]">
              Annual Overhead ({preset.currencySymbol})
            </label>
            <input
              id="fr-expenses"
              type="number"
              min={0}
              value={annualExpenses}
              onChange={(e) => setAnnualExpenses(Number(e.target.value))}
              className="w-full rounded-xl border border-[#0A1633]/20 px-3 py-2.5 text-sm font-bold text-[#0A1633] tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="fr-tax" className="mb-1.5 block text-xs font-semibold text-[#0A1633]">
              Estimated Tax %
            </label>
            <input
              id="fr-tax"
              type="number"
              min={0}
              max={80}
              value={taxPct}
              onChange={(e) => setTaxPct(Number(e.target.value))}
              className="w-full rounded-xl border border-[#0A1633]/20 px-3 py-2.5 text-sm font-bold text-[#0A1633] tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="fr-proj-hrs" className="mb-1.5 block text-xs font-semibold text-[#0A1633]">
              Project Scope (Hours)
            </label>
            <input
              id="fr-proj-hrs"
              type="number"
              min={0}
              value={projectHours}
              onChange={(e) => setProjectHours(Number(e.target.value))}
              className="w-full rounded-xl border border-[#0A1633]/20 px-3 py-2.5 text-sm font-bold text-[#0A1633] tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-white/75">Minimum Hourly Rate ({preset.currencyCode})</p>
            <p data-testid="fr-hourly" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
              {fmt(calc.hourlyRate)}/hr
            </p>
          </div>
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
            <p className="text-xs text-[#0A1633]/70">Day Rate (8 hrs)</p>
            <p data-testid="fr-daily" className="mt-1 text-2xl font-extrabold text-emerald-700 tabular-nums">
              {fmt(calc.dailyRate)}/day
            </p>
          </div>
          <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
            <p className="text-xs text-[#0A1633]/70">Project Quote ({calc.projHrs} hrs)</p>
            <p data-testid="fr-project" className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
              {fmt(calc.projectRate)}
            </p>
          </div>
        </div>

        {/* Agency / Consulting Profit Margin vs. Markup Section */}
        <div className="pt-5 border-t border-[#0A1633]/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#0A1633]">
              Project Profit Margin % &amp; Markup % Calculator
            </h3>
            <span className="text-xs text-[#0A1633]/60">
              Margin = Profit ÷ Price · Markup = Profit ÷ Cost
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="fr-quote-price" className="mb-1.5 block text-xs font-semibold text-[#0A1633]">
                Client Project Revenue / Quote ({preset.currencySymbol})
              </label>
              <input
                id="fr-quote-price"
                type="number"
                min={0}
                value={quotePrice}
                onChange={(e) => setQuotePrice(Number(e.target.value))}
                className="w-full rounded-xl border border-[#0A1633]/20 px-3 py-2.5 text-sm font-bold text-[#0A1633] tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="fr-direct-cost" className="mb-1.5 block text-xs font-semibold text-[#0A1633]">
                Direct Delivery / Contractor Cost ({preset.currencySymbol})
              </label>
              <input
                id="fr-direct-cost"
                type="number"
                min={0}
                value={directCost}
                onChange={(e) => setDirectCost(Number(e.target.value))}
                className="w-full rounded-xl border border-[#0A1633]/20 px-3 py-2.5 text-sm font-bold text-[#0A1633] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#0A1633]/10 bg-[#FAF8F3] p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">
                Net Project Profit
              </div>
              <div
                className={`mt-1 text-xl font-extrabold tabular-nums ${
                  calc.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {fmt(calc.netProfit)}
              </div>
            </div>
            <div className="rounded-xl bg-[#0A1633] p-4 text-white">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#E5C158]">
                Gross Profit Margin %
              </div>
              <div className="mt-1 text-xl font-extrabold tabular-nums">
                {calc.profitMarginPct.toFixed(1)}%
              </div>
            </div>
            <div className="rounded-xl border border-[#0A1633]/10 bg-[#FAF8F3] p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#9A7812]">
                Markup on Cost %
              </div>
              <div className="mt-1 text-xl font-extrabold text-[#0A1633] tabular-nums">
                {calc.markupPct.toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#0A1633]/12 bg-white p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-[#0A1633]">
          Annual Revenue, Overhead &amp; Tax Reserve Breakdown ({preset.currencyCode})
        </h3>
        <div className="space-y-2 text-xs tabular-nums">
          <div className="flex justify-between rounded-lg bg-[#FAF8F3] px-4 py-2.5">
            <span className="text-[#0A1633]/75">Desired Annual Take-Home Salary</span>
            <span className="font-bold text-[#0A1633]">{fmt(calc.salary)}</span>
          </div>
          <div className="flex justify-between rounded-lg bg-[#FAF8F3] px-4 py-2.5">
            <span className="text-[#0A1633]/75">Annual Business Expenses &amp; Software</span>
            <span className="font-bold text-[#0A1633]">{fmt(calc.expenses)}</span>
          </div>
          <div className="flex justify-between rounded-lg bg-[#FAF8F3] px-4 py-2.5">
            <span className="text-[#0A1633]/75">Tax Reserve ({calc.tax}% of Gross Revenue)</span>
            <span className="font-bold text-[#9A7812]">{fmt(calc.taxReserve)}</span>
          </div>
          <div className="flex justify-between rounded-lg bg-[#0A1633] px-4 py-3 text-sm font-extrabold text-white">
            <span>Required Gross Annual Revenue ({calc.hours} hrs/yr)</span>
            <span className="text-[#E5C158]">{fmt(calc.grossNeeded)}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#0A1633]/65 pt-1">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>100% browser-side calculation — zero financial data uploaded. No signup required.</span>
        </div>
      </div>
    </div>
  );
};
