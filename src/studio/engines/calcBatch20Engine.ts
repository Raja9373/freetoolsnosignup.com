import {
  calculateEmiDetail,
  calculateIndiaTaxComparison,
  downloadCsvReport,
  downloadPdfCalcReport,
  drawBarComparisonCanvas,
  drawPieCanvasChart,
  drawStackedGrowthCanvas,
  formatInr,
  formatNum,
} from './calcBatch19Engine';

export {
  calculateEmiDetail,
  calculateIndiaTaxComparison,
  downloadCsvReport,
  downloadPdfCalcReport,
  drawBarComparisonCanvas,
  drawPieCanvasChart,
  drawStackedGrowthCanvas,
  formatInr,
  formatNum,
};

/* ============================================================================
   1. COMPOUND INTEREST ENGINE
   ============================================================================ */
export interface CompoundYearRow {
  year: number;
  openingBalance: number;
  interestEarnedYear: number;
  closingBalance: number;
  cumulativeInterest: number;
}

export interface CompoundInterestResult {
  principal: number;
  maturityValue: number;
  totalInterest: number;
  effectiveAnnualRatePct: number;
  yearlyRows: CompoundYearRow[];
}

export function calculateCompoundInterest(
  principal: number,
  annualRatePct: number,
  compoundingPerYear: number,
  years: number,
): CompoundInterestResult {
  const P = Math.max(0, principal);
  const r = Math.max(0, annualRatePct) / 100;
  const n = Math.max(1, Math.round(compoundingPerYear));
  const yrs = Math.max(1, Math.round(years));

  const yearlyRows: CompoundYearRow[] = [];
  let prev = P;
  for (let y = 1; y <= yrs; y += 1) {
    const closing = P * Math.pow(1 + r / n, n * y);
    yearlyRows.push({
      year: y,
      openingBalance: prev,
      interestEarnedYear: closing - prev,
      closingBalance: closing,
      cumulativeInterest: closing - P,
    });
    prev = closing;
  }

  const maturityValue = P * Math.pow(1 + r / n, n * yrs);
  const totalInterest = Math.max(0, maturityValue - P);
  const effectiveAnnualRatePct = (Math.pow(1 + r / n, n) - 1) * 100;

  return {
    principal: P,
    maturityValue,
    totalInterest,
    effectiveAnnualRatePct,
    yearlyRows,
  };
}

/* ============================================================================
   2. SIMPLE INTEREST ENGINE
   ============================================================================ */
export interface SimpleInterestResult {
  principal: number;
  yearsExact: number;
  totalInterest: number;
  totalAmount: number;
  interestPerYear: number;
  interestPerMonth: number;
  yearlyRows: Array<{ year: number; interestAdded: number; cumulativeInterest: number; totalBalance: number }>;
}

export function calculateSimpleInterest(
  principal: number,
  annualRatePct: number,
  timeValue: number,
  timeUnit: 'years' | 'months',
): SimpleInterestResult {
  const P = Math.max(0, principal);
  const R = Math.max(0, annualRatePct);
  const T = Math.max(0, timeUnit === 'years' ? timeValue : timeValue / 12);
  const totalInterest = (P * R * T) / 100;
  const totalAmount = P + totalInterest;
  const interestPerYear = (P * R) / 100;
  const interestPerMonth = interestPerYear / 12;

  const wholeYears = Math.max(1, Math.ceil(T));
  const yearlyRows: SimpleInterestResult['yearlyRows'] = [];
  for (let y = 1; y <= Math.min(wholeYears, 50); y += 1) {
    const elapsed = Math.min(y, T);
    const prevElapsed = Math.min(y - 1, T);
    const cumInt = (P * R * elapsed) / 100;
    const prevCumInt = (P * R * prevElapsed) / 100;
    yearlyRows.push({
      year: y,
      interestAdded: cumInt - prevCumInt,
      cumulativeInterest: cumInt,
      totalBalance: P + cumInt,
    });
  }

  return {
    principal: P,
    yearsExact: T,
    totalInterest,
    totalAmount,
    interestPerYear,
    interestPerMonth,
    yearlyRows,
  };
}

/* ============================================================================
   3. GST INDIA ENGINE
   ============================================================================ */
export interface GstIndiaResult {
  mode: 'exclusive' | 'inclusive';
  supplyType: 'intrastate' | 'interstate';
  baseAmount: number;
  gstAmount: number;
  totalAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  ratePct: number;
}

export function calculateGstIndia(
  amount: number,
  ratePct: number,
  mode: 'exclusive' | 'inclusive',
  supplyType: 'intrastate' | 'interstate',
): GstIndiaResult {
  const amt = Math.max(0, amount);
  const r = Math.max(0, ratePct);
  let baseAmount = amt;
  let gstAmount = 0;
  let totalAmount = amt;

  if (mode === 'exclusive') {
    baseAmount = amt;
    gstAmount = (amt * r) / 100;
    totalAmount = amt + gstAmount;
  } else {
    baseAmount = (amt * 100) / (100 + r);
    gstAmount = amt - baseAmount;
    totalAmount = amt;
  }

  const cgst = supplyType === 'intrastate' ? gstAmount / 2 : 0;
  const sgst = supplyType === 'intrastate' ? gstAmount / 2 : 0;
  const igst = supplyType === 'interstate' ? gstAmount : 0;

  return { mode, supplyType, baseAmount, gstAmount, totalAmount, cgst, sgst, igst, ratePct: r };
}

/* ============================================================================
   4. SALARY CTC-TO-INHAND ENGINE (INDIA)
   ============================================================================ */
export interface SalaryBreakdownResult {
  ctcAnnual: number;
  basicAnnual: number;
  hraAnnual: number;
  specialAllowanceAnnual: number;
  bonusAnnual: number;
  employerPfAnnual: number;
  employeePfAnnual: number;
  professionalTaxAnnual: number;
  incomeTaxAnnual: number;
  grossEarningsAnnual: number;
  totalDeductionsAnnual: number;
  netInHandAnnual: number;
  netInHandMonthly: number;
}

export function calculateSalaryIndia(params: {
  ctcAnnual: number;
  basicPct: number;
  hraPctOfBasic: number;
  pfMode: '12pct' | 'capped1800';
  professionalTaxMonthly: number;
  annualBonus: number;
}): SalaryBreakdownResult {
  const ctc = Math.max(0, params.ctcAnnual);
  const bonusAnnual = Math.min(ctc * 0.5, Math.max(0, params.annualBonus));
  const basicAnnual = (ctc * Math.max(10, Math.min(70, params.basicPct))) / 100;
  const hraAnnual = (basicAnnual * Math.max(0, Math.min(100, params.hraPctOfBasic))) / 100;

  const monthlyBasic = basicAnnual / 12;
  const monthlyPf =
    params.pfMode === 'capped1800' ? Math.min(1800, monthlyBasic * 0.12) : monthlyBasic * 0.12;
  const employerPfAnnual = monthlyPf * 12;
  const employeePfAnnual = monthlyPf * 12;

  const specialAllowanceAnnual = Math.max(0, ctc - basicAnnual - hraAnnual - employerPfAnnual - bonusAnnual);
  const grossEarningsAnnual = basicAnnual + hraAnnual + specialAllowanceAnnual + bonusAnnual;
  const professionalTaxAnnual = Math.max(0, params.professionalTaxMonthly) * 12;

  const taxComp = calculateIndiaTaxComparison({
    grossSalary: grossEarningsAnnual,
    sec80C: Math.min(150000, employeePfAnnual),
    sec80D: 0,
    hraAndOther: 0,
  });
  const incomeTaxAnnual = taxComp.newRegime.totalTax;

  const totalDeductionsAnnual = employeePfAnnual + professionalTaxAnnual + incomeTaxAnnual;
  const netInHandAnnual = Math.max(0, grossEarningsAnnual - totalDeductionsAnnual);
  const netInHandMonthly = netInHandAnnual / 12;

  return {
    ctcAnnual: ctc,
    basicAnnual,
    hraAnnual,
    specialAllowanceAnnual,
    bonusAnnual,
    employerPfAnnual,
    employeePfAnnual,
    professionalTaxAnnual,
    incomeTaxAnnual,
    grossEarningsAnnual,
    totalDeductionsAnnual,
    netInHandAnnual,
    netInHandMonthly,
  };
}

/* ============================================================================
   5. RETIREMENT CORPUS & MONTHLY PENSION ENGINE
   ============================================================================ */
export interface RetirementYearRow {
  age: number;
  yearIndex: number;
  contributed: number;
  wealthGain: number;
  corpusBalance: number;
}

export interface RetirementCalcResult {
  yearsToRetire: number;
  totalContributed: number;
  wealthGain: number;
  corpusAtRetirement: number;
  monthlyPensionAnnuity: number;
  monthlyPensionSafe4Pct: number;
  yearlyRows: RetirementYearRow[];
}

export function calculateRetirementCorpus(params: {
  currentAge: number;
  retirementAge: number;
  currentSavings: number;
  monthlySaving: number;
  preReturnPct: number;
  postReturnPct: number;
  retirementDurationYears: number;
}): RetirementCalcResult {
  const curAge = Math.max(18, Math.min(75, Math.round(params.currentAge)));
  const retAge = Math.max(curAge + 1, Math.min(85, Math.round(params.retirementAge)));
  const yearsToRetire = retAge - curAge;
  const initSave = Math.max(0, params.currentSavings);
  const monthly = Math.max(0, params.monthlySaving);
  const rMonth = Math.max(0, params.preReturnPct) / 12 / 100;

  const yearlyRows: RetirementYearRow[] = [];
  for (let y = 1; y <= yearsToRetire; y += 1) {
    const n = y * 12;
    const contributed = initSave + monthly * n;
    const fvInit = initSave * Math.pow(1 + rMonth, n);
    const fvSip = rMonth === 0 ? monthly * n : monthly * ((Math.pow(1 + rMonth, n) - 1) / rMonth) * (1 + rMonth);
    const corpusBalance = fvInit + fvSip;
    yearlyRows.push({
      age: curAge + y,
      yearIndex: y,
      contributed,
      wealthGain: Math.max(0, corpusBalance - contributed),
      corpusBalance,
    });
  }

  const finalRow = yearlyRows[yearlyRows.length - 1];
  const corpusAtRetirement = finalRow.corpusBalance;
  const postMonths = Math.max(12, Math.round(params.retirementDurationYears) * 12);
  const postRateM = Math.max(0, params.postReturnPct) / 12 / 100;

  let monthlyPensionAnnuity = corpusAtRetirement / postMonths;
  if (postRateM > 0) {
    const factor = Math.pow(1 + postRateM, postMonths);
    monthlyPensionAnnuity = (corpusAtRetirement * postRateM * factor) / (factor - 1);
  }
  const monthlyPensionSafe4Pct = (corpusAtRetirement * 0.04) / 12;

  return {
    yearsToRetire,
    totalContributed: finalRow.contributed,
    wealthGain: finalRow.wealthGain,
    corpusAtRetirement,
    monthlyPensionAnnuity,
    monthlyPensionSafe4Pct,
    yearlyRows,
  };
}

/* ============================================================================
   6. HOME LOAN WITH PREPAYMENT IMPACT ENGINE
   ============================================================================ */
export interface HomeLoanPrepayResult {
  baseEmi: number;
  baseTotalInterest: number;
  baseTotalPayment: number;
  baseMonths: number;
  newMonths: number;
  monthsSaved: number;
  newTotalInterest: number;
  interestSaved: number;
  totalPrepaid: number;
  schedule: Array<{
    month: number;
    emi: number;
    prepayment: number;
    principalPaid: number;
    interestPaid: number;
    closingBalance: number;
  }>;
}

export function simulateHomeLoanPrepayment(
  principal: number,
  annualRatePct: number,
  years: number,
  annualPrepayment: number,
): HomeLoanPrepayResult {
  const base = calculateEmiDetail(principal, annualRatePct, years);
  const r = Math.max(0, annualRatePct) / 12 / 100;
  const extraPerYear = Math.max(0, annualPrepayment);

  let balance = Math.max(0, principal);
  let totalInterest = 0;
  let totalPrepaid = 0;
  const schedule: HomeLoanPrepayResult['schedule'] = [];

  for (let m = 1; m <= base.months && balance > 0.01; m += 1) {
    const interestPaid = balance * r;
    let principalPaid = base.monthlyEmi - interestPaid;
    if (principalPaid > balance) {
      principalPaid = balance;
    }
    const emiPaid = principalPaid + interestPaid;
    balance = Math.max(0, balance - principalPaid);

    let prepayment = 0;
    if (extraPerYear > 0 && m % 12 === 0 && balance > 0) {
      prepayment = Math.min(balance, extraPerYear);
      balance = Math.max(0, balance - prepayment);
      totalPrepaid += prepayment;
    }

    totalInterest += interestPaid;
    schedule.push({
      month: m,
      emi: emiPaid,
      prepayment,
      principalPaid: principalPaid + prepayment,
      interestPaid,
      closingBalance: balance,
    });
  }

  return {
    baseEmi: base.monthlyEmi,
    baseTotalInterest: base.totalInterest,
    baseTotalPayment: base.totalPayment,
    baseMonths: base.months,
    newMonths: schedule.length,
    monthsSaved: Math.max(0, base.months - schedule.length),
    newTotalInterest: totalInterest,
    interestSaved: Math.max(0, base.totalInterest - totalInterest),
    totalPrepaid,
    schedule,
  };
}

/* ============================================================================
   8. PREGNANCY DUE DATE ENGINE (NAEGELE'S RULE + CYCLE ADJUSTMENT)
   ============================================================================ */
export interface PregnancyTimelineResult {
  valid: boolean;
  lmpFormatted: string;
  conceptionFormatted: string;
  dueDateIso: string;
  dueDateFormatted: string;
  trimester1End: string;
  trimester2Start: string;
  trimester2End: string;
  trimester3Start: string;
  weeksCompleted: number;
  extraDays: number;
  daysElapsed: number;
  daysRemaining: number;
  progressPct: number;
  currentTrimester: string;
  milestones: Array<{ stage: string; weekRange: string; dateRange: string; notes: string }>;
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date.getTime());
  d.setDate(d.getDate() + days);
  return d;
}

function fmtDate(d: Date): string {
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function calculatePregnancyTimeline(
  lmpIso: string,
  cycleLengthDays: number,
  asOfIso: string,
): PregnancyTimelineResult {
  const lmp = new Date(`${lmpIso}T00:00:00`);
  const asOf = new Date(`${asOfIso}T00:00:00`);
  if (Number.isNaN(lmp.getTime()) || Number.isNaN(asOf.getTime())) {
    return {
      valid: false,
      lmpFormatted: '-',
      conceptionFormatted: '-',
      dueDateIso: '-',
      dueDateFormatted: '-',
      trimester1End: '-',
      trimester2Start: '-',
      trimester2End: '-',
      trimester3Start: '-',
      weeksCompleted: 0,
      extraDays: 0,
      daysElapsed: 0,
      daysRemaining: 0,
      progressPct: 0,
      currentTrimester: 'Invalid Date',
      milestones: [],
    };
  }

  const adj = Math.max(-7, Math.min(14, Math.round(cycleLengthDays) - 28));
  const totalGestationDays = 280 + adj;
  const dueDate = addDays(lmp, totalGestationDays);
  const conception = addDays(lmp, 14 + adj);
  const t1End = addDays(lmp, 90 + adj);
  const t2Start = addDays(lmp, 91 + adj);
  const t2End = addDays(lmp, 188 + adj);
  const t3Start = addDays(lmp, 189 + adj);

  const rawElapsed = Math.floor((asOf.getTime() - lmp.getTime()) / 86400000);
  const clampedElapsed = Math.max(0, Math.min(totalGestationDays, rawElapsed));
  const weeksCompleted = Math.floor(clampedElapsed / 7);
  const extraDays = clampedElapsed % 7;
  const daysRemaining = Math.max(0, totalGestationDays - rawElapsed);
  const progressPct = Math.max(0, Math.min(100, (clampedElapsed / totalGestationDays) * 100));

  let currentTrimester = '1st Trimester';
  if (rawElapsed < 0) currentTrimester = 'Before LMP Date';
  else if (rawElapsed > totalGestationDays) currentTrimester = 'Past Estimated Due Date';
  else if (weeksCompleted >= 27) currentTrimester = '3rd Trimester';
  else if (weeksCompleted >= 13) currentTrimester = '2nd Trimester';

  const milestones = [
    {
      stage: 'Estimated Conception',
      weekRange: 'Week 2',
      dateRange: fmtDate(conception),
      notes: `Ovulation + fertilization window (LMP + ${14 + adj} days)`,
    },
    {
      stage: '1st Trimester',
      weekRange: 'Weeks 1 – 12',
      dateRange: `${fmtDate(lmp)} – ${fmtDate(t1End)}`,
      notes: 'Early organ formation, first heartbeat scan (Weeks 6–8), NT scan (Weeks 11–13).',
    },
    {
      stage: '2nd Trimester',
      weekRange: 'Weeks 13 – 26',
      dateRange: `${fmtDate(t2Start)} – ${fmtDate(t2End)}`,
      notes: 'Anomaly ultrasound scan (Weeks 18–22), first fetal movements felt.',
    },
    {
      stage: '3rd Trimester',
      weekRange: 'Weeks 27 – 40',
      dateRange: `${fmtDate(t3Start)} – ${fmtDate(dueDate)}`,
      notes: 'Rapid fetal growth, lung maturation, and full-term preparation (37–40 weeks).',
    },
    {
      stage: 'Estimated Due Date (EDD)',
      weekRange: 'Week 40',
      dateRange: fmtDate(dueDate),
      notes: `LMP + ${totalGestationDays} days (cycle-adjusted Naegele's Rule).`,
    },
  ];

  return {
    valid: true,
    lmpFormatted: fmtDate(lmp),
    conceptionFormatted: fmtDate(conception),
    dueDateIso: toIsoDate(dueDate),
    dueDateFormatted: fmtDate(dueDate),
    trimester1End: fmtDate(t1End),
    trimester2Start: fmtDate(t2Start),
    trimester2End: fmtDate(t2End),
    trimester3Start: fmtDate(t3Start),
    weeksCompleted,
    extraDays,
    daysElapsed: Math.max(0, rawElapsed),
    daysRemaining,
    progressPct,
    currentTrimester,
    milestones,
  };
}

/* ============================================================================
   9. CALORIE & TDEE ENGINE (MIFFLIN-ST JEOR)
   ============================================================================ */
export interface CalorieTdeeResult {
  bmr: number;
  tdee: number;
  mildLoss: number;
  weightLoss: number;
  fastLoss: number;
  mildGain: number;
  weightGain: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
}

export function calculateCalorieTdee(params: {
  age: number;
  gender: 'male' | 'female';
  heightCm: number;
  weightKg: number;
  activityFactor: number;
}): CalorieTdeeResult {
  const age = Math.max(10, Math.min(110, params.age));
  const h = Math.max(100, Math.min(250, params.heightCm));
  const w = Math.max(25, Math.min(300, params.weightKg));
  const bmr =
    params.gender === 'male'
      ? 10 * w + 6.25 * h - 5 * age + 5
      : 10 * w + 6.25 * h - 5 * age - 161;
  const tdee = bmr * params.activityFactor;
  const floorKcal = params.gender === 'male' ? 1500 : 1200;

  const mildLoss = Math.max(floorKcal, tdee - 250);
  const weightLoss = Math.max(floorKcal, tdee - 500);
  const fastLoss = Math.max(floorKcal, tdee - 750);
  const mildGain = tdee + 250;
  const weightGain = tdee + 500;

  // Balanced 30% Protein (4 kcal/g), 40% Carbs (4 kcal/g), 30% Fat (9 kcal/g)
  const proteinGrams = Math.round((tdee * 0.3) / 4);
  const carbsGrams = Math.round((tdee * 0.4) / 4);
  const fatGrams = Math.round((tdee * 0.3) / 9);

  return {
    bmr,
    tdee,
    mildLoss,
    weightLoss,
    fastLoss,
    mildGain,
    weightGain,
    proteinGrams,
    carbsGrams,
    fatGrams,
  };
}

/* ============================================================================
   10. DATE DIFFERENCE & WORKING DAYS ENGINE
   ============================================================================ */
export interface DateDifferenceResult {
  valid: boolean;
  isReversed: boolean;
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  remainderDays: number;
  totalHours: number;
  totalMinutes: number;
  workingDays: number;
  weekendDays: number;
  countdownLabel: string;
}

export function calculateDateDifference(
  startIso: string,
  endIso: string,
  includeEndDate: boolean,
): DateDifferenceResult {
  const s = new Date(`${startIso}T00:00:00`);
  const e = new Date(`${endIso}T00:00:00`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) {
    return {
      valid: false,
      isReversed: false,
      years: 0,
      months: 0,
      days: 0,
      totalDays: 0,
      totalWeeks: 0,
      remainderDays: 0,
      totalHours: 0,
      totalMinutes: 0,
      workingDays: 0,
      weekendDays: 0,
      countdownLabel: 'Invalid date',
    };
  }

  const isReversed = s > e;
  const earlier = isReversed ? e : s;
  const later = isReversed ? s : e;
  const effectiveLater = includeEndDate ? addDays(later, 1) : later;

  let years = effectiveLater.getFullYear() - earlier.getFullYear();
  let months = effectiveLater.getMonth() - earlier.getMonth();
  let days = effectiveLater.getDate() - earlier.getDate();

  if (days < 0) {
    const prevMonthDays = new Date(effectiveLater.getFullYear(), effectiveLater.getMonth(), 0).getDate();
    days += prevMonthDays;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const totalDays = Math.round((effectiveLater.getTime() - earlier.getTime()) / 86400000);
  const totalWeeks = Math.floor(totalDays / 7);
  const remainderDays = totalDays % 7;
  const totalHours = totalDays * 24;
  const totalMinutes = totalHours * 60;

  // Deterministic O(1) weekday count + exact remainder loop
  const fullWeeks = Math.floor(totalDays / 7);
  let workingDays = fullWeeks * 5;
  let weekendDays = fullWeeks * 2;
  const startDow = earlier.getDay(); // 0=Sun..6=Sat
  for (let i = 0; i < remainderDays; i += 1) {
    const dow = (startDow + i) % 7;
    if (dow === 0 || dow === 6) weekendDays += 1;
    else workingDays += 1;
  }

  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysUntilEnd = Math.round((e.getTime() - todayMidnight.getTime()) / 86400000);
  const countdownLabel =
    daysUntilEnd > 0
      ? `${daysUntilEnd.toLocaleString()} days remaining until End Date`
      : daysUntilEnd < 0
        ? `End Date was ${Math.abs(daysUntilEnd).toLocaleString()} days ago`
        : 'End Date is Today';

  return {
    valid: true,
    isReversed,
    years,
    months,
    days,
    totalDays,
    totalWeeks,
    remainderDays,
    totalHours,
    totalMinutes,
    workingDays,
    weekendDays,
    countdownLabel,
  };
}
