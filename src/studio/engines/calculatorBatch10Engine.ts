// Batch 10 — Verified Financial, Percentage, Tax & Health Calculation Engine
// Pure deterministic mathematical formulas matching Groww.in & Calculator.net benchmarks.

// ─── 1. SIP Calculator (Groww.in Exact Annuity-Due Formula) ───────────────────
export interface SipYearRow {
  year: number;
  invested: number;
  gains: number;
  totalValue: number;
}

export interface SipResult {
  totalInvested: number;
  estimatedReturns: number;
  maturityValue: number;
  inflationAdjustedValue: number;
  yearlyBreakdown: SipYearRow[];
}

/**
 * Standard Groww SIP formula (beginning-of-month installments):
 * M = P * (((1 + i)^n - 1) / i) * (1 + i)
 * Supports optional annual step-up % and optional inflation-adjusted real value.
 */
export function calculateSip(
  monthlyInvestment: number,
  annualRatePct: number,
  years: number,
  stepUpPct = 0,
  inflationPct = 0,
): SipResult {
  const P0 = Math.max(0, monthlyInvestment);
  const rAnnual = Math.max(0, annualRatePct);
  const yrs = Math.max(1, Math.min(50, Math.round(years)));
  const stepUp = Math.max(0, Math.min(50, stepUpPct)) / 100;
  const infl = Math.max(0, Math.min(20, inflationPct)) / 100;
  const i = rAnnual / 12 / 100;

  const yearlyBreakdown: SipYearRow[] = [];

  if (stepUp === 0) {
    // Exact closed-form Groww formula for every year
    for (let y = 1; y <= yrs; y++) {
      const n = y * 12;
      const invested = P0 * n;
      const totalValue =
        i === 0
          ? invested
          : P0 * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
      yearlyBreakdown.push({
        year: y,
        invested: Math.round(invested),
        gains: Math.round(totalValue - invested),
        totalValue: Math.round(totalValue),
      });
    }
  } else {
    // Month-by-month exact compounding with annual step-up
    let balance = 0;
    let totalInvestedAcc = 0;
    let currentMonthly = P0;
    for (let y = 1; y <= yrs; y++) {
      if (y > 1) {
        currentMonthly = currentMonthly * (1 + stepUp);
      }
      for (let m = 0; m < 12; m++) {
        balance = (balance + currentMonthly) * (1 + i);
        totalInvestedAcc += currentMonthly;
      }
      yearlyBreakdown.push({
        year: y,
        invested: Math.round(totalInvestedAcc),
        gains: Math.round(balance - totalInvestedAcc),
        totalValue: Math.round(balance),
      });
    }
  }

  const last = yearlyBreakdown[yearlyBreakdown.length - 1] ?? {
    invested: 0,
    gains: 0,
    totalValue: 0,
  };
  const inflationAdjustedValue =
    infl > 0
      ? Math.round(last.totalValue / Math.pow(1 + infl, yrs))
      : last.totalValue;

  return {
    totalInvested: last.invested,
    estimatedReturns: last.gains,
    maturityValue: last.totalValue,
    inflationAdjustedValue,
    yearlyBreakdown,
  };
}

export function calculateLumpsum(
  principal: number,
  annualRatePct: number,
  years: number,
  inflationPct = 0,
): SipResult {
  const P = Math.max(0, principal);
  const r = Math.max(0, annualRatePct) / 100;
  const yrs = Math.max(1, Math.min(50, Math.round(years)));
  const infl = Math.max(0, Math.min(20, inflationPct)) / 100;

  const yearlyBreakdown: SipYearRow[] = [];
  for (let y = 1; y <= yrs; y++) {
    const val = P * Math.pow(1 + r, y);
    yearlyBreakdown.push({
      year: y,
      invested: Math.round(P),
      gains: Math.round(val - P),
      totalValue: Math.round(val),
    });
  }
  const last = yearlyBreakdown[yearlyBreakdown.length - 1];
  return {
    totalInvested: last.invested,
    estimatedReturns: last.gains,
    maturityValue: last.totalValue,
    inflationAdjustedValue:
      infl > 0 ? Math.round(last.totalValue / Math.pow(1 + infl, yrs)) : last.totalValue,
    yearlyBreakdown,
  };
}

// ─── 2. FD Calculator (Quarterly/Monthly/Half-Yearly/Annual/Simple) ───────────
export type FdCompounding = 'quarterly' | 'monthly' | 'half-yearly' | 'yearly' | 'simple';

export interface FdYearRow {
  year: number;
  openingBalance: number;
  interestEarned: number;
  closingBalance: number;
}

export interface FdResult {
  principal: number;
  totalInterest: number;
  maturityAmount: number;
  effectiveYieldPct: number;
  yearlyBreakdown: FdYearRow[];
}

export function calculateFd(
  principal: number,
  annualRatePct: number,
  years: number,
  compounding: FdCompounding = 'quarterly',
): FdResult {
  const P = Math.max(0, principal);
  const r = Math.max(0, annualRatePct) / 100;
  const t = Math.max(0.25, Math.min(40, years));

  const freqMap: Record<Exclude<FdCompounding, 'simple'>, number> = {
    monthly: 12,
    quarterly: 4,
    'half-yearly': 2,
    yearly: 1,
  };

  const amountAt = (yr: number): number => {
    if (compounding === 'simple') {
      return P * (1 + r * yr);
    }
    const n = freqMap[compounding];
    return P * Math.pow(1 + r / n, n * yr);
  };

  const maturityExact = amountAt(t);
  const effectiveYieldPct =
    compounding === 'simple'
      ? r * 100
      : (Math.pow(1 + r / freqMap[compounding], freqMap[compounding]) - 1) * 100;

  const wholeYears = Math.ceil(t);
  const yearlyBreakdown: FdYearRow[] = [];
  let prev = P;
  for (let y = 1; y <= wholeYears; y++) {
    const point = Math.min(y, t);
    const closing = amountAt(point);
    yearlyBreakdown.push({
      year: y,
      openingBalance: Math.round(prev),
      interestEarned: Math.round(closing - prev),
      closingBalance: Math.round(closing),
    });
    prev = closing;
  }

  return {
    principal: Math.round(P),
    totalInterest: Math.round(maturityExact - P),
    maturityAmount: Math.round(maturityExact),
    effectiveYieldPct: Number(effectiveYieldPct.toFixed(2)),
    yearlyBreakdown,
  };
}

// ─── 4. Percentage Calculator ─────────────────────────────────────────────────
export function calcPercentOf(percent: number, base: number): number {
  return (percent / 100) * base;
}

export function calcWhatPercentOf(part: number, whole: number): number | null {
  if (whole === 0) return null;
  return (part / whole) * 100;
}

export function calcPercentChange(fromVal: number, toVal: number): number | null {
  if (fromVal === 0) return null;
  return ((toVal - fromVal) / Math.abs(fromVal)) * 100;
}

export function calcAddSubtractPercent(
  base: number,
  percent: number,
  op: 'add' | 'subtract',
): { delta: number; finalValue: number } {
  const delta = (base * percent) / 100;
  return {
    delta,
    finalValue: op === 'add' ? base + delta : base - delta,
  };
}

// ─── 5. Discount Calculator ───────────────────────────────────────────────────
export interface DiscountResult {
  originalPrice: number;
  firstDiscountAmount: number;
  afterFirstDiscount: number;
  secondDiscountAmount: number;
  subtotalAfterDiscounts: number;
  taxAmount: number;
  finalPrice: number;
  totalSaved: number;
  effectiveDiscountPct: number;
}

export function calculateDiscount(
  originalPrice: number,
  discountPct: number,
  extraDiscountPct = 0,
  taxPct = 0,
): DiscountResult {
  const price = Math.max(0, originalPrice);
  const d1 = Math.max(0, Math.min(100, discountPct));
  const d2 = Math.max(0, Math.min(100, extraDiscountPct));
  const tax = Math.max(0, Math.min(100, taxPct));

  const firstDiscountAmount = (price * d1) / 100;
  const afterFirstDiscount = price - firstDiscountAmount;
  const secondDiscountAmount = (afterFirstDiscount * d2) / 100;
  const subtotalAfterDiscounts = afterFirstDiscount - secondDiscountAmount;
  const totalSaved = price - subtotalAfterDiscounts;
  const taxAmount = (subtotalAfterDiscounts * tax) / 100;
  const finalPrice = subtotalAfterDiscounts + taxAmount;
  const effectiveDiscountPct = price > 0 ? (totalSaved / price) * 100 : 0;

  return {
    originalPrice: price,
    firstDiscountAmount,
    afterFirstDiscount,
    secondDiscountAmount,
    subtotalAfterDiscounts,
    taxAmount,
    finalPrice,
    totalSaved,
    effectiveDiscountPct,
  };
}

// ─── 6. GST Calculator (Exclusive & Inclusive + CGST/SGST/IGST Split) ─────────
export type GstMode = 'exclusive' | 'inclusive';

export interface GstResult {
  baseAmount: number;
  gstAmount: number;
  totalAmount: number;
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
}

export function calculateGst(
  amount: number,
  gstRatePct: number,
  mode: GstMode = 'exclusive',
): GstResult {
  const input = Math.max(0, amount);
  const rate = Math.max(0, Math.min(100, gstRatePct));

  let baseAmount: number;
  let gstAmount: number;
  let totalAmount: number;

  if (mode === 'exclusive') {
    baseAmount = input;
    gstAmount = (input * rate) / 100;
    totalAmount = baseAmount + gstAmount;
  } else {
    totalAmount = input;
    baseAmount = input / (1 + rate / 100);
    gstAmount = totalAmount - baseAmount;
  }

  return {
    baseAmount,
    gstAmount,
    totalAmount,
    cgstRate: rate / 2,
    sgstRate: rate / 2,
    igstRate: rate,
    cgstAmount: gstAmount / 2,
    sgstAmount: gstAmount / 2,
    igstAmount: gstAmount,
  };
}

// ─── 7. Income Tax Calculator (India — FY 2025-26 & FY 2024-25, New vs Old) ───
export type IndiaAssessmentYear = 'FY2025-26' | 'FY2024-25';
export type IndiaAgeGroup = 'below60' | '60to80' | 'above80';

export interface TaxSlabRow {
  rangeLabel: string;
  ratePct: number;
  taxableInSlab: number;
  taxAmount: number;
}

export interface RegimeTaxBreakdown {
  regime: 'new' | 'old';
  grossIncome: number;
  standardDeduction: number;
  otherDeductions: number;
  taxableIncome: number;
  slabTaxBeforeRebate: number;
  rebate87A: number;
  taxAfterRebate: number;
  surcharge: number;
  cess4Pct: number;
  totalTax: number;
  effectiveTaxRatePct: number;
  netAnnualInHand: number;
  netMonthlyInHand: number;
  slabs: TaxSlabRow[];
}

export interface IndiaTaxComparison {
  newRegime: RegimeTaxBreakdown;
  oldRegime: RegimeTaxBreakdown;
  recommended: 'new' | 'old' | 'equal';
  savingsAmount: number;
}

function computeProgressiveSlabs(
  taxableIncome: number,
  brackets: Array<{ min: number; max: number; rate: number; label: string }>,
): { total: number; rows: TaxSlabRow[] } {
  let total = 0;
  const rows: TaxSlabRow[] = brackets.map((b) => {
    const taxableInSlab = Math.max(0, Math.min(taxableIncome, b.max) - b.min);
    const taxAmount = (taxableInSlab * b.rate) / 100;
    total += taxAmount;
    return {
      rangeLabel: b.label,
      ratePct: b.rate,
      taxableInSlab: Math.round(taxableInSlab),
      taxAmount: Math.round(taxAmount),
    };
  });
  return { total, rows };
}

function computeSurcharge(
  taxableIncome: number,
  taxAfterRebate: number,
  regime: 'new' | 'old',
): number {
  if (taxAfterRebate <= 0 || taxableIncome <= 5_000_000) return 0;
  let rate = 0;
  if (taxableIncome > 50_000_000) {
    rate = regime === 'new' ? 0.25 : 0.37;
  } else if (taxableIncome > 20_000_000) {
    rate = 0.25;
  } else if (taxableIncome > 10_000_000) {
    rate = 0.15;
  } else if (taxableIncome > 5_000_000) {
    rate = 0.1;
  }
  return taxAfterRebate * rate;
}

export function calculateIndiaIncomeTax(params: {
  annualIncome: number;
  fy: IndiaAssessmentYear;
  ageGroup: IndiaAgeGroup;
  isSalaried: boolean;
  deduction80C: number;
  deduction80D: number;
  hraAndOther: number;
}): IndiaTaxComparison {
  const gross = Math.max(0, params.annualIncome);

  // ── NEW REGIME ──
  const stdDedNew = params.isSalaried ? Math.min(gross, 75_000) : 0;
  const taxableNew = Math.max(0, gross - stdDedNew);

  const newBrackets =
    params.fy === 'FY2025-26'
      ? [
          { min: 0, max: 400_000, rate: 0, label: '₹0 – ₹4,00,000' },
          { min: 400_000, max: 800_000, rate: 5, label: '₹4,00,001 – ₹8,00,000' },
          { min: 800_000, max: 1_200_000, rate: 10, label: '₹8,00,001 – ₹12,00,000' },
          { min: 1_200_000, max: 1_600_000, rate: 15, label: '₹12,00,001 – ₹16,00,000' },
          { min: 1_600_000, max: 2_000_000, rate: 20, label: '₹16,00,001 – ₹20,00,000' },
          { min: 2_000_000, max: 2_400_000, rate: 25, label: '₹20,00,001 – ₹24,00,000' },
          { min: 2_400_000, max: Infinity, rate: 30, label: 'Above ₹24,00,000' },
        ]
      : [
          { min: 0, max: 300_000, rate: 0, label: '₹0 – ₹3,00,000' },
          { min: 300_000, max: 700_000, rate: 5, label: '₹3,00,001 – ₹7,00,000' },
          { min: 700_000, max: 1_000_000, rate: 10, label: '₹7,00,001 – ₹10,00,000' },
          { min: 1_000_000, max: 1_200_000, rate: 15, label: '₹10,00,001 – ₹12,00,000' },
          { min: 1_200_000, max: 1_500_000, rate: 20, label: '₹12,00,001 – ₹15,00,000' },
          { min: 1_500_000, max: Infinity, rate: 30, label: 'Above ₹15,00,000' },
        ];

  const newSlabs = computeProgressiveSlabs(taxableNew, newBrackets);
  const rebateThresholdNew = params.fy === 'FY2025-26' ? 1_200_000 : 700_000;
  const maxRebateNew = params.fy === 'FY2025-26' ? 60_000 : 25_000;

  let rebate87ANew = 0;
  let taxAfterRebateNew = newSlabs.total;
  if (taxableNew <= rebateThresholdNew) {
    rebate87ANew = Math.min(newSlabs.total, maxRebateNew);
    taxAfterRebateNew = Math.max(0, newSlabs.total - rebate87ANew);
  } else {
    // Section 87A marginal relief: tax cannot exceed income above rebate threshold
    const excessOverLimit = taxableNew - rebateThresholdNew;
    if (taxAfterRebateNew > excessOverLimit) {
      rebate87ANew = taxAfterRebateNew - excessOverLimit;
      taxAfterRebateNew = excessOverLimit;
    }
  }

  const surchargeNew = computeSurcharge(taxableNew, taxAfterRebateNew, 'new');
  const cessNew = (taxAfterRebateNew + surchargeNew) * 0.04;
  const totalTaxNew = Math.round(taxAfterRebateNew + surchargeNew + cessNew);

  const newRegime: RegimeTaxBreakdown = {
    regime: 'new',
    grossIncome: Math.round(gross),
    standardDeduction: Math.round(stdDedNew),
    otherDeductions: 0,
    taxableIncome: Math.round(taxableNew),
    slabTaxBeforeRebate: Math.round(newSlabs.total),
    rebate87A: Math.round(rebate87ANew),
    taxAfterRebate: Math.round(taxAfterRebateNew),
    surcharge: Math.round(surchargeNew),
    cess4Pct: Math.round(cessNew),
    totalTax: totalTaxNew,
    effectiveTaxRatePct: gross > 0 ? Number(((totalTaxNew / gross) * 100).toFixed(2)) : 0,
    netAnnualInHand: Math.max(0, Math.round(gross - totalTaxNew)),
    netMonthlyInHand: Math.max(0, Math.round((gross - totalTaxNew) / 12)),
    slabs: newSlabs.rows,
  };

  // ── OLD REGIME ──
  const stdDedOld = params.isSalaried ? Math.min(gross, 50_000) : 0;
  const c80 = Math.max(0, Math.min(150_000, params.deduction80C));
  const d80 = Math.max(0, Math.min(100_000, params.deduction80D));
  const otherDed = Math.max(0, params.hraAndOther);
  const totalOtherOld = c80 + d80 + otherDed;
  const taxableOld = Math.max(0, gross - stdDedOld - totalOtherOld);

  const basicExemptOld =
    params.ageGroup === 'above80'
      ? 500_000
      : params.ageGroup === '60to80'
        ? 300_000
        : 250_000;

  const oldBrackets =
    basicExemptOld === 500_000
      ? [
          { min: 0, max: 500_000, rate: 0, label: '₹0 – ₹5,00,000' },
          { min: 500_000, max: 1_000_000, rate: 20, label: '₹5,00,001 – ₹10,00,000' },
          { min: 1_000_000, max: Infinity, rate: 30, label: 'Above ₹10,00,000' },
        ]
      : [
          {
            min: 0,
            max: basicExemptOld,
            rate: 0,
            label: `₹0 – ₹${basicExemptOld.toLocaleString('en-IN')}`,
          },
          {
            min: basicExemptOld,
            max: 500_000,
            rate: 5,
            label: `₹${(basicExemptOld + 1).toLocaleString('en-IN')} – ₹5,00,000`,
          },
          { min: 500_000, max: 1_000_000, rate: 20, label: '₹5,00,001 – ₹10,00,000' },
          { min: 1_000_000, max: Infinity, rate: 30, label: 'Above ₹10,00,000' },
        ];

  const oldSlabs = computeProgressiveSlabs(taxableOld, oldBrackets);
  const rebate87AOld = taxableOld <= 500_000 ? Math.min(oldSlabs.total, 12_500) : 0;
  const taxAfterRebateOld = Math.max(0, oldSlabs.total - rebate87AOld);
  const surchargeOld = computeSurcharge(taxableOld, taxAfterRebateOld, 'old');
  const cessOld = (taxAfterRebateOld + surchargeOld) * 0.04;
  const totalTaxOld = Math.round(taxAfterRebateOld + surchargeOld + cessOld);

  const oldRegime: RegimeTaxBreakdown = {
    regime: 'old',
    grossIncome: Math.round(gross),
    standardDeduction: Math.round(stdDedOld),
    otherDeductions: Math.round(totalOtherOld),
    taxableIncome: Math.round(taxableOld),
    slabTaxBeforeRebate: Math.round(oldSlabs.total),
    rebate87A: Math.round(rebate87AOld),
    taxAfterRebate: Math.round(taxAfterRebateOld),
    surcharge: Math.round(surchargeOld),
    cess4Pct: Math.round(cessOld),
    totalTax: totalTaxOld,
    effectiveTaxRatePct: gross > 0 ? Number(((totalTaxOld / gross) * 100).toFixed(2)) : 0,
    netAnnualInHand: Math.max(0, Math.round(gross - totalTaxOld)),
    netMonthlyInHand: Math.max(0, Math.round((gross - totalTaxOld) / 12)),
    slabs: oldSlabs.rows,
  };

  const diff = totalTaxOld - totalTaxNew;
  return {
    newRegime,
    oldRegime,
    recommended: diff > 0 ? 'new' : diff < 0 ? 'old' : 'equal',
    savingsAmount: Math.abs(diff),
  };
}

// ─── 8. Tip Calculator ────────────────────────────────────────────────────────
export interface TipResult {
  billAmount: number;
  tipAmount: number;
  taxAmount: number;
  totalBill: number;
  tipPerPerson: number;
  totalPerPerson: number;
  roundedTotalPerPerson: number;
}

export function calculateTip(
  billAmount: number,
  tipPct: number,
  peopleCount: number,
  taxPct = 0,
): TipResult {
  const bill = Math.max(0, billAmount);
  const tip = Math.max(0, tipPct);
  const tax = Math.max(0, taxPct);
  const people = Math.max(1, Math.min(100, Math.round(peopleCount)));

  const tipAmount = (bill * tip) / 100;
  const taxAmount = (bill * tax) / 100;
  const totalBill = bill + tipAmount + taxAmount;
  const tipPerPerson = tipAmount / people;
  const totalPerPerson = totalBill / people;

  return {
    billAmount: bill,
    tipAmount,
    taxAmount,
    totalBill,
    tipPerPerson,
    totalPerPerson,
    roundedTotalPerPerson: Math.ceil(totalPerPerson),
  };
}

// ─── 9. Calorie Calculator (Mifflin-St Jeor — Calculator.net Exact) ───────────
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';

export const ACTIVITY_MULTIPLIERS: Record<
  ActivityLevel,
  { factor: number; label: string; desc: string }
> = {
  sedentary: { factor: 1.2, label: 'Sedentary', desc: 'Little or no exercise, desk job' },
  light: { factor: 1.375, label: 'Lightly Active', desc: 'Light exercise 1–3 days/week' },
  moderate: { factor: 1.55, label: 'Moderately Active', desc: 'Moderate exercise 3–5 days/week' },
  active: { factor: 1.725, label: 'Very Active', desc: 'Hard exercise 6–7 days/week' },
  very_active: { factor: 1.9, label: 'Extra Active', desc: 'Physical job or twice-daily training' },
};

export interface CalorieGoalRow {
  label: string;
  rateLabel: string;
  calories: number;
  pctOfMaintain: number;
}

export interface MacroBreakdown {
  planName: string;
  proteinG: number;
  carbsG: number;
  fatG: number;
  splitLabel: string;
}

export interface CalorieResult {
  bmr: number;
  maintainCalories: number;
  goals: CalorieGoalRow[];
  macros: MacroBreakdown[];
}

export function calculateCaloriesMifflin(params: {
  gender: 'male' | 'female';
  age: number;
  weightKg: number;
  heightCm: number;
  activity: ActivityLevel;
}): CalorieResult {
  const age = Math.max(10, Math.min(100, params.age));
  const w = Math.max(20, Math.min(300, params.weightKg));
  const h = Math.max(100, Math.min(250, params.heightCm));

  const bmrExact =
    10 * w + 6.25 * h - 5 * age + (params.gender === 'male' ? 5 : -161);
  const bmr = Math.round(bmrExact);
  const mult = ACTIVITY_MULTIPLIERS[params.activity].factor;
  const maintain = Math.round(bmrExact * mult);

  const floorMin = params.gender === 'male' ? 1500 : 1200;
  const mkGoal = (label: string, rateLabel: string, delta: number): CalorieGoalRow => {
    const cals = Math.max(floorMin, maintain + delta);
    return {
      label,
      rateLabel,
      calories: cals,
      pctOfMaintain: maintain > 0 ? Math.round((cals / maintain) * 100) : 100,
    };
  };

  const goals: CalorieGoalRow[] = [
    mkGoal('Extreme Weight Loss', '1 kg / week', -1000),
    mkGoal('Weight Loss', '0.5 kg / week', -500),
    mkGoal('Mild Weight Loss', '0.25 kg / week', -250),
    { label: 'Maintain Weight', rateLabel: '0 kg / week', calories: maintain, pctOfMaintain: 100 },
    mkGoal('Mild Weight Gain', '+0.25 kg / week', 250),
    mkGoal('Weight / Muscle Gain', '+0.5 kg / week', 500),
  ];

  const mkMacro = (
    planName: string,
    pPct: number,
    cPct: number,
    fPct: number,
  ): MacroBreakdown => ({
    planName,
    proteinG: Math.round((maintain * (pPct / 100)) / 4),
    carbsG: Math.round((maintain * (cPct / 100)) / 4),
    fatG: Math.round((maintain * (fPct / 100)) / 9),
    splitLabel: `${pPct}% P / ${cPct}% C / ${fPct}% F`,
  });

  const macros: MacroBreakdown[] = [
    mkMacro('Balanced Diet', 25, 50, 25),
    mkMacro('High-Protein Fitness', 35, 40, 25),
    mkMacro('Low-Carb Focus', 30, 25, 45),
  ];

  return { bmr, maintainCalories: maintain, goals, macros };
}

// ─── 10. Pregnancy Due Date Calculator (Naegele's Rule) ───────────────────────
export type PregnancyCalcMethod = 'lmp' | 'conception' | 'ivf3' | 'ivf5';

export interface PregnancyMilestone {
  label: string;
  weekLabel: string;
  date: Date;
  trimester: 1 | 2 | 3;
  reached: boolean;
}

export interface PregnancyResult {
  estimatedDueDate: Date;
  estimatedConceptionDate: Date;
  lmpEquivalentDate: Date;
  gestationalWeeks: number;
  gestationalDaysRemainder: number;
  totalDaysPregnant: number;
  daysRemaining: number;
  progressPct: number;
  trimester: 1 | 2 | 3;
  trimesterLabel: string;
  babySizeComparison: string;
  milestones: PregnancyMilestone[];
}

const BABY_SIZE_BY_WEEK: Array<{ minWeek: number; label: string }> = [
  { minWeek: 38, label: 'Watermelon (~50 cm)' },
  { minWeek: 35, label: 'Honeydew Melon (~46 cm)' },
  { minWeek: 32, label: 'Squash (~42 cm)' },
  { minWeek: 28, label: 'Eggplant (~37 cm)' },
  { minWeek: 24, label: 'Ear of Corn (~30 cm)' },
  { minWeek: 20, label: 'Banana (~25 cm)' },
  { minWeek: 16, label: 'Avocado (~11.6 cm)' },
  { minWeek: 12, label: 'Lime (~5.4 cm)' },
  { minWeek: 8, label: 'Raspberry (~1.6 cm)' },
  { minWeek: 4, label: 'Poppy Seed (~2 mm)' },
  { minWeek: 0, label: 'Early Implantation' },
];

function addDays(base: Date, days: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  d.setDate(d.getDate() + days);
  return d;
}

export function calculatePregnancyDueDate(
  inputDateStr: string,
  method: PregnancyCalcMethod = 'lmp',
  cycleLengthDays = 28,
  referenceNow: Date = new Date(),
): PregnancyResult | null {
  const parts = inputDateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  const inputDate = new Date(parts[0], parts[1] - 1, parts[2]);
  if (Number.isNaN(inputDate.getTime())) return null;

  const cycle = Math.max(21, Math.min(35, Math.round(cycleLengthDays)));
  const cycleAdjustment = cycle - 28;

  let lmpEquivalentDate: Date;
  let estimatedDueDate: Date;
  let estimatedConceptionDate: Date;

  if (method === 'lmp') {
    lmpEquivalentDate = inputDate;
    estimatedConceptionDate = addDays(inputDate, 14 + cycleAdjustment);
    estimatedDueDate = addDays(inputDate, 280 + cycleAdjustment);
  } else if (method === 'conception') {
    estimatedConceptionDate = inputDate;
    lmpEquivalentDate = addDays(inputDate, -14);
    estimatedDueDate = addDays(inputDate, 266);
  } else if (method === 'ivf3') {
    estimatedConceptionDate = addDays(inputDate, -3);
    lmpEquivalentDate = addDays(inputDate, -17);
    estimatedDueDate = addDays(inputDate, 263);
  } else {
    // ivf5
    estimatedConceptionDate = addDays(inputDate, -5);
    lmpEquivalentDate = addDays(inputDate, -19);
    estimatedDueDate = addDays(inputDate, 261);
  }

  const today = new Date(
    referenceNow.getFullYear(),
    referenceNow.getMonth(),
    referenceNow.getDate(),
  );
  const msPerDay = 86_400_000;
  const rawDaysPregnant = Math.floor((today.getTime() - lmpEquivalentDate.getTime()) / msPerDay);
  const totalDaysPregnant = Math.max(0, Math.min(294, rawDaysPregnant));
  const gestationalWeeks = Math.floor(totalDaysPregnant / 7);
  const gestationalDaysRemainder = totalDaysPregnant % 7;
  const daysRemaining = Math.max(
    0,
    Math.ceil((estimatedDueDate.getTime() - today.getTime()) / msPerDay),
  );
  const progressPct = Math.max(0, Math.min(100, Math.round((totalDaysPregnant / 280) * 100)));

  let trimester: 1 | 2 | 3 = 1;
  let trimesterLabel = '1st Trimester (Weeks 1–13)';
  if (gestationalWeeks >= 28) {
    trimester = 3;
    trimesterLabel = '3rd Trimester (Weeks 28–40)';
  } else if (gestationalWeeks >= 14) {
    trimester = 2;
    trimesterLabel = '2nd Trimester (Weeks 14–27)';
  }

  const babySizeComparison =
    BABY_SIZE_BY_WEEK.find((b) => gestationalWeeks >= b.minWeek)?.label ?? 'Early Embryo';

  const milestoneDefs: Array<{ label: string; week: number; trimester: 1 | 2 | 3 }> = [
    { label: 'Estimated Conception', week: 2, trimester: 1 },
    { label: 'First Heartbeat Visible on Ultrasound', week: 6, trimester: 1 },
    { label: 'First Trimester Screening (NT Scan)', week: 12, trimester: 1 },
    { label: '2nd Trimester Begins', week: 14, trimester: 2 },
    { label: 'Mid-Pregnancy Anatomy Scan', week: 20, trimester: 2 },
    { label: '3rd Trimester Begins', week: 28, trimester: 3 },
    { label: 'Early Full-Term Window', week: 37, trimester: 3 },
    { label: 'Estimated Due Date (40 Weeks)', week: 40, trimester: 3 },
  ];

  const milestones: PregnancyMilestone[] = milestoneDefs.map((m) => {
    const date = addDays(lmpEquivalentDate, m.week * 7 + (method === 'lmp' ? cycleAdjustment : 0));
    return {
      label: m.label,
      weekLabel: `Week ${m.week}`,
      date,
      trimester: m.trimester,
      reached: today.getTime() >= date.getTime(),
    };
  });

  return {
    estimatedDueDate,
    estimatedConceptionDate,
    lmpEquivalentDate,
    gestationalWeeks,
    gestationalDaysRemainder,
    totalDaysPregnant,
    daysRemaining,
    progressPct,
    trimester,
    trimesterLabel,
    babySizeComparison,
    milestones,
  };
}
