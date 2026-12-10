import type { ToolSpec, UniversalToolResult } from './engineTypes';

const n = (v: string | undefined, fallback = 0): number => {
  const parsed = parseFloat(String(v ?? '').replace(/,/g, ''));
  return Number.isFinite(parsed) ? parsed : fallback;
};

const fmt = (val: number, decimals = 2): string =>
  Number.isFinite(val)
    ? val.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    : '0';

const todayIso = (): string => new Date().toISOString().slice(0, 10);

function calcEmi(principal: number, annualRate: number, months: number) {
  const P = Math.max(0, principal);
  const m = Math.max(1, Math.round(months));
  const r = Math.max(0, annualRate) / 12 / 100;
  const emi = r === 0 ? P / m : (P * r * Math.pow(1 + r, m)) / (Math.pow(1 + r, m) - 1);
  const totalPay = emi * m;
  const totalInterest = totalPay - P;
  return { emi, totalPay, totalInterest, months: m };
}

function makeEmiSpec(defaultAmount: string, defaultRate: string, defaultMonths: string, title: string): ToolSpec {
  return {
    actionLabel: `Calculate ${title}`,
    fields: [
      { key: 'principal', label: 'Loan Amount', type: 'number', defaultValue: defaultAmount, min: 1, step: '1000', placeholder: 'e.g. 500000' },
      { key: 'rate', label: 'Annual Interest Rate (%)', type: 'number', defaultValue: defaultRate, min: 0, max: 60, step: '0.1', placeholder: 'e.g. 8.5' },
      { key: 'months', label: 'Loan Tenure (Months)', type: 'number', defaultValue: defaultMonths, min: 1, max: 600, step: '1', placeholder: 'e.g. 60' },
      {
        key: 'currency',
        label: 'Currency',
        type: 'select',
        defaultValue: '$',
        options: [
          { value: '$', label: 'USD ($)' },
          { value: '₹', label: 'INR (₹)' },
          { value: '€', label: 'EUR (€)' },
          { value: '£', label: 'GBP (£)' },
          { value: 'AED ', label: 'AED' },
        ],
      },
    ],
    run: (v) => {
      const c = v.currency || '$';
      const P = n(v.principal, 500000);
      const rate = n(v.rate, 8.5);
      const months = n(v.months, 60);
      const res = calcEmi(P, rate, months);
      const interestPct = res.totalPay > 0 ? (res.totalInterest / res.totalPay) * 100 : 0;
      return {
        headline: `Monthly EMI: ${c}${fmt(res.emi)}`,
        badge: `${res.months} months @ ${rate}% p.a.`,
        badgeTone: 'blue',
        metrics: [
          { label: 'Monthly EMI', value: `${c}${fmt(res.emi)}`, highlight: true },
          { label: 'Principal Amount', value: `${c}${fmt(P)}` },
          { label: 'Total Interest', value: `${c}${fmt(res.totalInterest)}` },
          { label: 'Total Payment', value: `${c}${fmt(res.totalPay)}`, highlight: true },
        ],
        outputText: `${title} Summary\nLoan Amount: ${c}${fmt(P)}\nInterest Rate: ${rate}% per year\nTenure: ${res.months} months (${(res.months / 12).toFixed(1)} years)\nMonthly EMI: ${c}${fmt(res.emi)}\nTotal Interest Payable: ${c}${fmt(res.totalInterest)} (${interestPct.toFixed(1)}% of total)\nTotal Amount Payable: ${c}${fmt(res.totalPay)}`,
      };
    },
  };
}

function safeEvalMath(expr: string): number {
  const cleaned = expr
    .replace(/\s+/g, '')
    .replace(/π|pi/gi, String(Math.PI))
    .replace(/\be\b/g, String(Math.E))
    .replace(/\^/g, '**')
    .replace(/sqrt\(/gi, 'Math.sqrt(')
    .replace(/sin\(/gi, 'Math.sin((Math.PI/180)*')
    .replace(/cos\(/gi, 'Math.cos((Math.PI/180)*')
    .replace(/tan\(/gi, 'Math.tan((Math.PI/180)*')
    .replace(/log\(/gi, 'Math.log10(')
    .replace(/ln\(/gi, 'Math.log(')
    .replace(/abs\(/gi, 'Math.abs(');
  if (!/^[0-9+\-*/().,MathsqrtincoablgPIe\s]+$/.test(cleaned)) {
    throw new Error('Use numbers and math operators (+, -, *, /, ^, sqrt, sin, cos, tan, log, ln, pi).');
  }
  const fn = new Function(`"use strict"; return (${cleaned});`);
  const val = Number(fn());
  if (!Number.isFinite(val)) throw new Error('Expression evaluated to an invalid or infinite number.');
  return val;
}

const FOOD_CALORIES: Record<string, { cal: number; protein: number; carbs: number; fat: number; serving: string }> = {
  apple: { cal: 95, protein: 0.5, carbs: 25, fat: 0.3, serving: '1 medium (182g)' },
  banana: { cal: 105, protein: 1.3, carbs: 27, fat: 0.4, serving: '1 medium (118g)' },
  rice: { cal: 206, protein: 4.3, carbs: 45, fat: 0.4, serving: '1 cup cooked (158g)' },
  roti: { cal: 104, protein: 3.1, carbs: 20, fat: 1.2, serving: '1 medium chapati (35g)' },
  egg: { cal: 78, protein: 6.3, carbs: 0.6, fat: 5.3, serving: '1 large boiled egg' },
  chicken: { cal: 165, protein: 31, carbs: 0, fat: 3.6, serving: '100g cooked breast' },
  paneer: { cal: 265, protein: 18.3, carbs: 1.2, fat: 20.8, serving: '100g fresh paneer' },
  milk: { cal: 122, protein: 8.1, carbs: 11.7, fat: 4.8, serving: '1 cup (240ml)' },
  oats: { cal: 154, protein: 5.3, carbs: 27, fat: 2.6, serving: '1 cup cooked' },
  bread: { cal: 79, protein: 3.6, carbs: 13.8, fat: 1.1, serving: '1 slice whole wheat' },
  pizza: { cal: 285, protein: 12, carbs: 36, fat: 10, serving: '1 regular slice' },
  burger: { cal: 354, protein: 17, carbs: 29, fat: 17, serving: '1 standard burger' },
  dosa: { cal: 168, protein: 3.9, carbs: 29, fat: 3.7, serving: '1 plain dosa' },
  idli: { cal: 58, protein: 2, carbs: 12, fat: 0.4, serving: '1 piece idli' },
  dal: { cal: 198, protein: 12, carbs: 30, fat: 3.5, serving: '1 bowl cooked lentils' },
  coffee: { cal: 65, protein: 2, carbs: 8, fat: 2.5, serving: '1 cup with milk' },
  salad: { cal: 85, protein: 3, carbs: 12, fat: 3, serving: '1 bowl fresh garden salad' },
  avocado: { cal: 240, protein: 3, carbs: 12, fat: 22, serving: '1 medium avocado' },
  salmon: { cal: 208, protein: 20, carbs: 0, fat: 13, serving: '100g cooked fillet' },
  almonds: { cal: 164, protein: 6, carbs: 6, fat: 14, serving: '28g (about 23 almonds)' },
};

const BLOOD_COMPAT: Record<string, { donateTo: string[]; receiveFrom: string[] }> = {
  'O-': { donateTo: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], receiveFrom: ['O-'] },
  'O+': { donateTo: ['O+', 'A+', 'B+', 'AB+'], receiveFrom: ['O-', 'O+'] },
  'A-': { donateTo: ['A-', 'A+', 'AB-', 'AB+'], receiveFrom: ['O-', 'A-'] },
  'A+': { donateTo: ['A+', 'AB+'], receiveFrom: ['O-', 'O+', 'A-', 'A+'] },
  'B-': { donateTo: ['B-', 'B+', 'AB-', 'AB+'], receiveFrom: ['O-', 'B-'] },
  'B+': { donateTo: ['B+', 'AB+'], receiveFrom: ['O-', 'O+', 'B-', 'B+'] },
  'AB-': { donateTo: ['AB-', 'AB+'], receiveFrom: ['O-', 'A-', 'B-', 'AB-'] },
  'AB+': { donateTo: ['AB+'], receiveFrom: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'] },
};

export const CALCULATOR_SPECS: Record<string, ToolSpec> = {
  'age-calculator': {
    actionLabel: 'Calculate Exact Age',
    fields: [
      { key: 'dob', label: 'Date of Birth', type: 'date', defaultValue: '1995-06-15' },
      { key: 'asOf', label: 'Calculate Age On Date', type: 'date', defaultValue: todayIso() },
    ],
    run: (v) => {
      const dob = new Date(`${v.dob || '1995-06-15'}T00:00:00`);
      const target = new Date(`${v.asOf || todayIso()}T00:00:00`);
      if (isNaN(dob.getTime()) || isNaN(target.getTime())) throw new Error('Please choose valid dates.');
      if (dob > target) throw new Error('Date of birth must be before the target date.');

      let years = target.getFullYear() - dob.getFullYear();
      let months = target.getMonth() - dob.getMonth();
      let days = target.getDate() - dob.getDate();

      if (days < 0) {
        const prevMonthDays = new Date(target.getFullYear(), target.getMonth(), 0).getDate();
        days += prevMonthDays;
        months -= 1;
      }
      if (months < 0) {
        months += 12;
        years -= 1;
      }

      const totalDays = Math.floor((target.getTime() - dob.getTime()) / 86400000);
      const totalWeeks = Math.floor(totalDays / 7);
      const totalMonths = years * 12 + months;
      const totalHours = totalDays * 24;

      const nextBday = new Date(target.getFullYear(), dob.getMonth(), dob.getDate());
      if (nextBday <= target) nextBday.setFullYear(target.getFullYear() + 1);
      const daysToNextBday = Math.ceil((nextBday.getTime() - target.getTime()) / 86400000);
      const birthDayName = dob.toLocaleDateString('en-US', { weekday: 'long' });

      return {
        headline: `${years} Years, ${months} Months, ${days} Days`,
        badge: `Born on a ${birthDayName}`,
        badgeTone: 'green',
        metrics: [
          { label: 'Exact Age', value: `${years}y ${months}m ${days}d`, highlight: true },
          { label: 'Total Months', value: fmt(totalMonths, 0) },
          { label: 'Total Weeks', value: fmt(totalWeeks, 0) },
          { label: 'Total Days', value: fmt(totalDays, 0) },
          { label: 'Total Hours', value: fmt(totalHours, 0) },
          { label: 'Next Birthday In', value: `${daysToNextBday} days`, highlight: true },
        ],
        outputText: `Exact Age: ${years} years, ${months} months, ${days} days\nBorn on: ${dob.toDateString()} (${birthDayName})\nTotal Months: ${fmt(totalMonths, 0)}\nTotal Weeks: ${fmt(totalWeeks, 0)}\nTotal Days: ${fmt(totalDays, 0)}\nNext Birthday: ${nextBday.toDateString()} (${daysToNextBday} days left)`,
      };
    },
  },

  'emi-loan-calculator': makeEmiSpec('500000', '8.5', '60', 'Loan EMI'),
  'home-loan-emi-calculator': makeEmiSpec('3500000', '8.4', '240', 'Home Loan EMI'),
  'car-loan-emi-calculator-global': makeEmiSpec('800000', '9.2', '60', 'Car Loan EMI'),
  'bike-loan-emi-calculator': makeEmiSpec('120000', '11.5', '36', 'Bike Loan EMI'),

  'bmi-calculator': {
    actionLabel: 'Calculate BMI',
    fields: [
      { key: 'weight', label: 'Weight (kg)', type: 'number', defaultValue: '70', min: 10, max: 350, step: '0.1', placeholder: 'e.g. 70' },
      { key: 'height', label: 'Height (cm)', type: 'number', defaultValue: '172', min: 50, max: 260, step: '0.1', placeholder: 'e.g. 172' },
    ],
    run: (v) => {
      const weight = n(v.weight, 70);
      const heightCm = n(v.height, 172);
      if (weight <= 0 || heightCm <= 0) throw new Error('Enter valid positive weight and height.');
      const heightM = heightCm / 100;
      const bmi = weight / (heightM * heightM);
      const minHealthy = 18.5 * heightM * heightM;
      const maxHealthy = 24.9 * heightM * heightM;

      let category = 'Normal Weight';
      let badgeTone: UniversalToolResult['badgeTone'] = 'green';
      if (bmi < 18.5) {
        category = 'Underweight';
        badgeTone = 'blue';
      } else if (bmi < 25) {
        category = 'Normal Weight';
        badgeTone = 'green';
      } else if (bmi < 30) {
        category = 'Overweight';
        badgeTone = 'amber';
      } else {
        category = 'Obese';
        badgeTone = 'red';
      }

      return {
        headline: `BMI: ${bmi.toFixed(1)} — ${category}`,
        badge: category,
        badgeTone,
        metrics: [
          { label: 'Body Mass Index', value: bmi.toFixed(1), highlight: true },
          { label: 'Category', value: category, highlight: true },
          { label: 'Healthy Weight Range', value: `${minHealthy.toFixed(1)} kg – ${maxHealthy.toFixed(1)} kg` },
          { label: 'Height in Meters', value: `${heightM.toFixed(2)} m` },
        ],
        outputText: `BMI Result: ${bmi.toFixed(1)} (${category})\nWeight: ${weight} kg | Height: ${heightCm} cm (${heightM.toFixed(2)} m)\nHealthy Weight Range for your height: ${minHealthy.toFixed(1)} kg to ${maxHealthy.toFixed(1)} kg\nStandard Ranges: Underweight < 18.5 | Normal 18.5–24.9 | Overweight 25–29.9 | Obese ≥ 30`,
      };
    },
  },

  'percentage-calculator': {
    actionLabel: 'Calculate Percentage',
    fields: [
      {
        key: 'mode',
        label: 'Calculation Mode',
        type: 'select',
        defaultValue: 'percentOf',
        options: [
          { value: 'percentOf', label: 'What is X% of Y?' },
          { value: 'isWhatPercent', label: 'X is what % of Y?' },
          { value: 'change', label: '% Increase / Decrease from X to Y' },
        ],
      },
      { key: 'x', label: 'Value X', type: 'number', defaultValue: '25', step: 'any' },
      { key: 'y', label: 'Value Y', type: 'number', defaultValue: '200', step: 'any' },
    ],
    run: (v) => {
      const x = n(v.x, 25);
      const y = n(v.y, 200);
      if (v.mode === 'isWhatPercent') {
        if (y === 0) throw new Error('Value Y cannot be 0.');
        const pct = (x / y) * 100;
        return {
          headline: `${x} is ${fmt(pct)}% of ${y}`,
          badge: `${fmt(pct)}%`,
          badgeTone: 'blue',
          metrics: [
            { label: 'Percentage', value: `${fmt(pct)}%`, highlight: true },
            { label: 'Ratio', value: `${x} / ${y}` },
          ],
          outputText: `${x} is ${fmt(pct)}% of ${y}.`,
        };
      }
      if (v.mode === 'change') {
        if (x === 0) throw new Error('Initial value X cannot be 0.');
        const diff = y - x;
        const pct = (diff / x) * 100;
        const dir = diff >= 0 ? 'Increase' : 'Decrease';
        return {
          headline: `${Math.abs(pct).toFixed(2)}% ${dir}`,
          badge: `${diff >= 0 ? '+' : ''}${fmt(pct)}%`,
          badgeTone: diff >= 0 ? 'green' : 'red',
          metrics: [
            { label: 'Percentage Change', value: `${diff >= 0 ? '+' : ''}${fmt(pct)}%`, highlight: true },
            { label: 'Absolute Difference', value: `${diff >= 0 ? '+' : ''}${fmt(diff)}` },
          ],
          outputText: `Change from ${x} to ${y}: ${diff >= 0 ? '+' : ''}${fmt(diff)} (${diff >= 0 ? '+' : ''}${fmt(pct)}% ${dir}).`,
        };
      }
      const res = (x / 100) * y;
      return {
        headline: `${x}% of ${y} = ${fmt(res)}`,
        badge: fmt(res),
        badgeTone: 'green',
        metrics: [
          { label: 'Result', value: fmt(res), highlight: true },
          { label: 'After Adding X%', value: fmt(y + res) },
          { label: 'After Subtracting X%', value: fmt(y - res) },
        ],
        outputText: `${x}% of ${y} = ${fmt(res)}\n${y} + ${x}% = ${fmt(y + res)}\n${y} - ${x}% = ${fmt(y - res)}`,
      };
    },
  },

  'date-calculator': {
    actionLabel: 'Calculate Date Result',
    fields: [
      {
        key: 'mode',
        label: 'Mode',
        type: 'select',
        defaultValue: 'diff',
        options: [
          { value: 'diff', label: 'Difference Between Two Dates' },
          { value: 'add', label: 'Add Days to Start Date' },
          { value: 'sub', label: 'Subtract Days from Start Date' },
        ],
      },
      { key: 'start', label: 'Start Date', type: 'date', defaultValue: todayIso() },
      { key: 'end', label: 'End Date (for Difference)', type: 'date', defaultValue: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10) },
      { key: 'days', label: 'Days to Add / Subtract', type: 'number', defaultValue: '30', min: 0 },
    ],
    run: (v) => {
      const start = new Date(`${v.start || todayIso()}T00:00:00`);
      if (isNaN(start.getTime())) throw new Error('Select a valid start date.');
      if (v.mode === 'add' || v.mode === 'sub') {
        const delta = Math.round(n(v.days, 30)) * (v.mode === 'sub' ? -1 : 1);
        const resDate = new Date(start.getTime() + delta * 86400000);
        const weekday = resDate.toLocaleDateString('en-US', { weekday: 'long' });
        return {
          headline: `${resDate.toDateString()}`,
          badge: weekday,
          badgeTone: 'blue',
          metrics: [
            { label: 'Result Date', value: resDate.toISOString().slice(0, 10), highlight: true },
            { label: 'Day of Week', value: weekday, highlight: true },
            { label: 'Days Shifted', value: `${delta >= 0 ? '+' : ''}${delta} days` },
          ],
          outputText: `Start Date: ${start.toDateString()}\nShift: ${delta >= 0 ? '+' : ''}${delta} days\nResulting Date: ${resDate.toDateString()} (${weekday})`,
        };
      }
      const end = new Date(`${v.end || todayIso()}T00:00:00`);
      if (isNaN(end.getTime())) throw new Error('Select a valid end date.');
      const totalDays = Math.abs(Math.round((end.getTime() - start.getTime()) / 86400000));
      const weeks = Math.floor(totalDays / 7);
      const remDays = totalDays % 7;
      return {
        headline: `${fmt(totalDays, 0)} Days Difference`,
        badge: `${weeks} weeks, ${remDays} days`,
        badgeTone: 'green',
        metrics: [
          { label: 'Total Days', value: fmt(totalDays, 0), highlight: true },
          { label: 'Weeks + Days', value: `${weeks}w ${remDays}d` },
          { label: 'Approx. Months', value: (totalDays / 30.4375).toFixed(1) },
          { label: 'Total Hours', value: fmt(totalDays * 24, 0) },
        ],
        outputText: `From: ${start.toDateString()}\nTo: ${end.toDateString()}\nDifference: ${totalDays} days (${weeks} weeks and ${remDays} days)`,
      };
    },
  },

  'gst-tax-calculator': {
    actionLabel: 'Calculate GST / Tax',
    fields: [
      { key: 'amount', label: 'Base Amount', type: 'number', defaultValue: '1000', min: 0, step: 'any' },
      { key: 'rate', label: 'GST / Tax Rate (%)', type: 'number', defaultValue: '18', min: 0, max: 100, step: '0.1' },
      {
        key: 'mode',
        label: 'Tax Mode',
        type: 'select',
        defaultValue: 'exclusive',
        options: [
          { value: 'exclusive', label: 'Add Tax (Tax Exclusive)' },
          { value: 'inclusive', label: 'Extract Tax (Tax Inclusive)' },
        ],
      },
    ],
    run: (v) => {
      const amount = n(v.amount, 1000);
      const rate = n(v.rate, 18);
      let net = amount;
      let tax = 0;
      let total = amount;
      if (v.mode === 'inclusive') {
        net = amount / (1 + rate / 100);
        tax = amount - net;
        total = amount;
      } else {
        tax = (amount * rate) / 100;
        total = amount + tax;
      }
      return {
        headline: `Final Total: ${fmt(total)}`,
        badge: `Tax (${rate}%): ${fmt(tax)}`,
        badgeTone: 'green',
        metrics: [
          { label: 'Net Price', value: fmt(net) },
          { label: `Total Tax (${rate}%)`, value: fmt(tax), highlight: true },
          { label: `Half Split (${(rate / 2).toFixed(1)}% each)`, value: `${fmt(tax / 2)} + ${fmt(tax / 2)}` },
          { label: 'Final Amount', value: fmt(total), highlight: true },
        ],
        outputText: `Net Price: ${fmt(net)}\nTax Rate: ${rate}%\nTax Amount: ${fmt(tax)} (CGST/SGST or Half-Split: ${fmt(tax / 2)} each)\nFinal Total: ${fmt(total)}`,
      };
    },
  },

  'gst-discount-calculator': {
    actionLabel: 'Calculate Final Price',
    fields: [
      { key: 'mrp', label: 'Original Price', type: 'number', defaultValue: '2500', min: 0 },
      { key: 'discount', label: 'Discount (%)', type: 'number', defaultValue: '20', min: 0, max: 100 },
      { key: 'gst', label: 'GST / Sales Tax (%)', type: 'number', defaultValue: '18', min: 0, max: 100 },
    ],
    run: (v) => {
      const mrp = n(v.mrp, 2500);
      const disc = n(v.discount, 20);
      const gst = n(v.gst, 18);
      const saved = (mrp * disc) / 100;
      const afterDisc = mrp - saved;
      const tax = (afterDisc * gst) / 100;
      const finalPrice = afterDisc + tax;
      return {
        headline: `Payable Price: ${fmt(finalPrice)}`,
        badge: `Saved ${fmt(saved)}`,
        badgeTone: 'green',
        metrics: [
          { label: 'Discount Saved', value: fmt(saved) },
          { label: 'Price After Discount', value: fmt(afterDisc) },
          { label: `Tax (${gst}%)`, value: fmt(tax) },
          { label: 'Final Payable', value: fmt(finalPrice), highlight: true },
        ],
        outputText: `Original Price: ${fmt(mrp)}\nDiscount (${disc}%): -${fmt(saved)}\nDiscounted Price: ${fmt(afterDisc)}\nTax (${gst}%): +${fmt(tax)}\nFinal Payable: ${fmt(finalPrice)}`,
      };
    },
  },

  'sip-calculator': {
    actionLabel: 'Calculate SIP Returns',
    fields: [
      { key: 'monthly', label: 'Monthly Investment', type: 'number', defaultValue: '5000', min: 1 },
      { key: 'rate', label: 'Expected Annual Return (%)', type: 'number', defaultValue: '12', min: 0, max: 50, step: '0.1' },
      { key: 'years', label: 'Investment Duration (Years)', type: 'number', defaultValue: '10', min: 1, max: 50 },
    ],
    run: (v) => {
      const P = n(v.monthly, 5000);
      const r = n(v.rate, 12) / 12 / 100;
      const months = Math.round(n(v.years, 10) * 12);
      const invested = P * months;
      const fv = r === 0 ? invested : P * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
      const gain = fv - invested;
      return {
        headline: `Maturity Value: ${fmt(fv)}`,
        badge: `Est. Gain: +${fmt(gain)}`,
        badgeTone: 'green',
        metrics: [
          { label: 'Total Invested', value: fmt(invested) },
          { label: 'Estimated Returns', value: fmt(gain), highlight: true },
          { label: 'Maturity Value', value: fmt(fv), highlight: true },
        ],
        outputText: `Monthly SIP: ${fmt(P)}\nAnnual Return: ${n(v.rate, 12)}%\nDuration: ${n(v.years, 10)} years (${months} months)\nTotal Invested: ${fmt(invested)}\nEstimated Wealth Gain: ${fmt(gain)}\nMaturity Value: ${fmt(fv)}`,
      };
    },
  },

  'fd-calculator': {
    actionLabel: 'Calculate Fixed Deposit',
    fields: [
      { key: 'principal', label: 'Deposit Amount', type: 'number', defaultValue: '100000', min: 1 },
      { key: 'rate', label: 'Annual Interest Rate (%)', type: 'number', defaultValue: '7.2', min: 0, max: 30, step: '0.1' },
      { key: 'years', label: 'Tenure (Years)', type: 'number', defaultValue: '5', min: 0.25, max: 40, step: '0.25' },
      {
        key: 'comp',
        label: 'Compounding',
        type: 'select',
        defaultValue: '4',
        options: [
          { value: '4', label: 'Quarterly' },
          { value: '12', label: 'Monthly' },
          { value: '2', label: 'Half-Yearly' },
          { value: '1', label: 'Yearly' },
        ],
      },
    ],
    run: (v) => {
      const P = n(v.principal, 100000);
      const r = n(v.rate, 7.2) / 100;
      const t = n(v.years, 5);
      const k = n(v.comp, 4);
      const maturity = P * Math.pow(1 + r / k, k * t);
      const interest = maturity - P;
      return {
        headline: `Maturity Amount: ${fmt(maturity)}`,
        badge: `Interest Earned: ${fmt(interest)}`,
        badgeTone: 'green',
        metrics: [
          { label: 'Deposit Principal', value: fmt(P) },
          { label: 'Interest Earned', value: fmt(interest), highlight: true },
          { label: 'Maturity Value', value: fmt(maturity), highlight: true },
        ],
        outputText: `Principal: ${fmt(P)}\nRate: ${n(v.rate, 7.2)}% p.a.\nYears: ${t}\nInterest Earned: ${fmt(interest)}\nMaturity Value: ${fmt(maturity)}`,
      };
    },
  },

  'ppf-calculator': {
    actionLabel: 'Calculate PPF Maturity',
    fields: [
      { key: 'yearly', label: 'Yearly Deposit Amount', type: 'number', defaultValue: '150000', min: 500 },
      { key: 'rate', label: 'Interest Rate (% p.a.)', type: 'number', defaultValue: '7.1', min: 1, max: 15, step: '0.1' },
      { key: 'years', label: 'Tenure (Years, min 15)', type: 'number', defaultValue: '15', min: 1, max: 40 },
    ],
    run: (v) => {
      const A = n(v.yearly, 150000);
      const r = n(v.rate, 7.1) / 100;
      const years = Math.round(n(v.years, 15));
      let balance = 0;
      for (let i = 0; i < years; i++) balance = (balance + A) * (1 + r);
      const invested = A * years;
      const interest = balance - invested;
      return {
        headline: `PPF Maturity: ${fmt(balance)}`,
        badge: `Tax-Free Interest: ${fmt(interest)}`,
        badgeTone: 'green',
        metrics: [
          { label: 'Total Invested', value: fmt(invested) },
          { label: 'Total Interest', value: fmt(interest), highlight: true },
          { label: 'Maturity Value', value: fmt(balance), highlight: true },
        ],
        outputText: `Yearly Investment: ${fmt(A)}\nDuration: ${years} years @ ${n(v.rate, 7.1)}%\nTotal Invested: ${fmt(invested)}\nTotal Interest: ${fmt(interest)}\nMaturity Balance: ${fmt(balance)}`,
      };
    },
  },

  'salary-calculator': {
    actionLabel: 'Calculate Take-Home Salary',
    fields: [
      { key: 'annual', label: 'Annual Gross Salary / CTC', type: 'number', defaultValue: '60000', min: 0 },
      { key: 'taxPct', label: 'Estimated Tax Rate (%)', type: 'number', defaultValue: '15', min: 0, max: 60, step: '0.5' },
      { key: 'monthlyDed', label: 'Other Monthly Deductions (PF/Insurance)', type: 'number', defaultValue: '150', min: 0 },
    ],
    run: (v) => {
      const annual = n(v.annual, 60000);
      const taxPct = n(v.taxPct, 15);
      const monthlyDed = n(v.monthlyDed, 150);
      const annualTax = (annual * taxPct) / 100;
      const annualDed = monthlyDed * 12;
      const annualNet = Math.max(0, annual - annualTax - annualDed);
      const monthlyNet = annualNet / 12;
      const hourlyNet = annualNet / (52 * 40);
      return {
        headline: `Monthly In-Hand: ${fmt(monthlyNet)}`,
        badge: `Annual Net: ${fmt(annualNet)}`,
        badgeTone: 'green',
        metrics: [
          { label: 'Monthly Gross', value: fmt(annual / 12) },
          { label: 'Monthly Tax + Deductions', value: fmt(annualTax / 12 + monthlyDed) },
          { label: 'Monthly Take-Home', value: fmt(monthlyNet), highlight: true },
          { label: 'Approx. Hourly Net', value: fmt(hourlyNet) },
        ],
        outputText: `Annual Gross: ${fmt(annual)}\nAnnual Tax (${taxPct}%): ${fmt(annualTax)}\nOther Annual Deductions: ${fmt(annualDed)}\nAnnual Take-Home: ${fmt(annualNet)}\nMonthly Take-Home: ${fmt(monthlyNet)}`,
      };
    },
  },

  'scientific-calculator': {
    actionLabel: 'Evaluate Expression',
    fields: [
      {
        key: 'expr',
        label: 'Math Expression (supports + - * / ^ sqrt() sin() cos() tan() log() ln() pi)',
        type: 'text',
        defaultValue: 'sqrt(144) + sin(30) * 10 + 2^3',
        placeholder: 'e.g. (25 * 4) + sqrt(81)',
      },
    ],
    run: (v) => {
      const expr = (v.expr || '').trim();
      if (!expr) throw new Error('Enter a math expression.');
      const res = safeEvalMath(expr);
      return {
        headline: `= ${Number(res.toPrecision(12))}`,
        badge: 'Degrees mode for trig',
        badgeTone: 'blue',
        metrics: [
          { label: 'Result', value: String(Number(res.toPrecision(12))), highlight: true },
          { label: 'Rounded (2 dec)', value: fmt(res) },
          { label: 'Scientific', value: res.toExponential(4) },
        ],
        outputText: `${expr} = ${Number(res.toPrecision(12))}`,
      };
    },
  },

  'percentage-to-marks-calculator': {
    actionLabel: 'Calculate Marks',
    fields: [
      { key: 'pct', label: 'Percentage (%)', type: 'number', defaultValue: '84.5', min: 0, max: 100, step: '0.1' },
      { key: 'total', label: 'Total Maximum Marks', type: 'number', defaultValue: '500', min: 1 },
    ],
    run: (v) => {
      const pct = n(v.pct, 84.5);
      const total = n(v.total, 500);
      const obtained = (pct / 100) * total;
      return {
        headline: `${fmt(obtained)} / ${fmt(total, 0)} Marks`,
        badge: `${pct}%`,
        badgeTone: 'green',
        metrics: [
          { label: 'Marks Obtained', value: fmt(obtained), highlight: true },
          { label: 'Out Of', value: fmt(total, 0) },
          { label: 'Marks Remaining', value: fmt(Math.max(0, total - obtained)) },
        ],
        outputText: `${pct}% of ${total} maximum marks = ${fmt(obtained)} marks.`,
      };
    },
  },

  'cgpa-to-percentage-calculator': {
    actionLabel: 'Convert CGPA to Percentage',
    fields: [
      { key: 'cgpa', label: 'Your CGPA', type: 'number', defaultValue: '8.6', min: 0, max: 10, step: '0.01' },
      {
        key: 'scale',
        label: 'Grading Scale',
        type: 'select',
        defaultValue: '9.5',
        options: [
          { value: '9.5', label: '10-Point Scale (CBSE / × 9.5)' },
          { value: '10', label: '10-Point Direct (× 10)' },
          { value: '4', label: '4.0 GPA Scale (GPA / 4 × 100)' },
        ],
      },
    ],
    run: (v) => {
      const cgpa = n(v.cgpa, 8.6);
      const pct = v.scale === '4' ? (cgpa / 4) * 100 : cgpa * n(v.scale, 9.5);
      const clamped = Math.min(100, Math.max(0, pct));
      return {
        headline: `${clamped.toFixed(2)}%`,
        badge: `CGPA ${cgpa}`,
        badgeTone: 'green',
        metrics: [
          { label: 'Equivalent Percentage', value: `${clamped.toFixed(2)}%`, highlight: true },
          { label: 'Grade', value: clamped >= 90 ? 'A+ (Outstanding)' : clamped >= 80 ? 'A (Excellent)' : clamped >= 70 ? 'B+ (Very Good)' : clamped >= 60 ? 'B (Good)' : 'C (Pass)' },
        ],
        outputText: `CGPA ${cgpa} converts to ${clamped.toFixed(2)}%.`,
      };
    },
  },

  'calorie-calculator': {
    actionLabel: 'Calculate Daily Calories',
    fields: [
      {
        key: 'gender',
        label: 'Gender',
        type: 'select',
        defaultValue: 'male',
        options: [
          { value: 'male', label: 'Male' },
          { value: 'female', label: 'Female' },
        ],
      },
      { key: 'age', label: 'Age (Years)', type: 'number', defaultValue: '28', min: 10, max: 100 },
      { key: 'weight', label: 'Weight (kg)', type: 'number', defaultValue: '72', min: 20, max: 250 },
      { key: 'height', label: 'Height (cm)', type: 'number', defaultValue: '175', min: 100, max: 240 },
      {
        key: 'activity',
        label: 'Activity Level',
        type: 'select',
        defaultValue: '1.55',
        options: [
          { value: '1.2', label: 'Sedentary (Desk job)' },
          { value: '1.375', label: 'Light Exercise (1–3 days/wk)' },
          { value: '1.55', label: 'Moderate Exercise (3–5 days/wk)' },
          { value: '1.725', label: 'Active (6–7 days/wk)' },
        ],
      },
    ],
    run: (v) => {
      const w = n(v.weight, 72);
      const h = n(v.height, 175);
      const age = n(v.age, 28);
      const act = n(v.activity, 1.55);
      const bmr = 10 * w + 6.25 * h - 5 * age + (v.gender === 'female' ? -161 : 5);
      const tdee = bmr * act;
      return {
        headline: `Maintain Weight: ${Math.round(tdee)} kcal/day`,
        badge: `BMR: ${Math.round(bmr)} kcal`,
        badgeTone: 'green',
        metrics: [
          { label: 'Maintenance (TDEE)', value: `${Math.round(tdee)} kcal`, highlight: true },
          { label: 'Fat Loss (-500 kcal)', value: `${Math.round(tdee - 500)} kcal` },
          { label: 'Muscle Gain (+350 kcal)', value: `${Math.round(tdee + 350)} kcal` },
          { label: 'Basal Metabolic Rate', value: `${Math.round(bmr)} kcal` },
        ],
        outputText: `BMR: ${Math.round(bmr)} kcal/day\nMaintenance Calories: ${Math.round(tdee)} kcal/day\nWeight Loss Target: ${Math.round(tdee - 500)} kcal/day\nWeight Gain Target: ${Math.round(tdee + 350)} kcal/day`,
      };
    },
  },

  'water-intake-calculator': {
    actionLabel: 'Calculate Daily Water Intake',
    fields: [
      { key: 'weight', label: 'Body Weight (kg)', type: 'number', defaultValue: '70', min: 10, max: 250 },
      { key: 'exerciseMin', label: 'Daily Exercise (Minutes)', type: 'number', defaultValue: '30', min: 0, max: 300 },
      {
        key: 'climate',
        label: 'Weather / Climate',
        type: 'select',
        defaultValue: 'moderate',
        options: [
          { value: 'moderate', label: 'Moderate / Cool' },
          { value: 'hot', label: 'Hot / Humid (+0.5L)' },
        ],
      },
    ],
    run: (v) => {
      const liters = n(v.weight, 70) * 0.033 + (n(v.exerciseMin, 30) / 30) * 0.35 + (v.climate === 'hot' ? 0.5 : 0);
      const glasses = Math.round(liters / 0.25);
      return {
        headline: `${liters.toFixed(2)} Liters / Day`,
        badge: `~${glasses} glasses (250ml)`,
        badgeTone: 'blue',
        metrics: [
          { label: 'Daily Water Target', value: `${liters.toFixed(2)} L`, highlight: true },
          { label: 'Glasses (250 ml)', value: `${glasses} glasses`, highlight: true },
          { label: 'Fluid Ounces (fl oz)', value: `${Math.round(liters * 33.814)} oz` },
        ],
        outputText: `Recommended Daily Hydration: ${liters.toFixed(2)} Liters (~${glasses} standard 250ml glasses / ${Math.round(liters * 33.814)} fl oz).`,
      };
    },
  },

  'sleep-calculator': {
    actionLabel: 'Calculate Sleep Cycles',
    fields: [
      { key: 'wakeHour', label: 'Target Wake-Up Hour (0–23)', type: 'number', defaultValue: '7', min: 0, max: 23 },
      { key: 'wakeMin', label: 'Target Wake-Up Minute (0–59)', type: 'number', defaultValue: '0', min: 0, max: 59 },
    ],
    run: (v) => {
      const totalWakeMin = n(v.wakeHour, 7) * 60 + n(v.wakeMin, 0);
      const formatTime = (mins: number) => {
        const m = ((mins % 1440) + 1440) % 1440;
        const h24 = Math.floor(m / 60);
        const mm = m % 60;
        const suffix = h24 >= 12 ? 'PM' : 'AM';
        const h12 = h24 % 12 || 12;
        return `${h12}:${String(mm).padStart(2, '0')} ${suffix}`;
      };
      const cycles = [6, 5, 4].map((c) => ({
        cycles: c,
        hours: (c * 1.5).toFixed(1),
        bedtime: formatTime(totalWakeMin - c * 90 - 15),
      }));
      return {
        headline: `Best Bedtime: ${cycles[1].bedtime} (5 cycles / 7.5 hrs)`,
        badge: 'Includes 15m fall-asleep buffer',
        badgeTone: 'purple',
        metrics: cycles.map((c) => ({
          label: `${c.cycles} Cycles (${c.hours} hrs)`,
          value: c.bedtime,
          highlight: c.cycles === 5,
        })),
        outputText: `To wake up refreshed at ${formatTime(totalWakeMin)} (15 min fall-asleep time included):\n` +
          cycles.map((c) => `• ${c.bedtime} — ${c.cycles} sleep cycles (${c.hours} hours)`).join('\n'),
      };
    },
  },

  'pregnancy-due-date-calculator': {
    actionLabel: 'Estimate Due Date',
    fields: [
      { key: 'lmp', label: 'First Day of Last Menstrual Period', type: 'date', defaultValue: new Date(Date.now() - 60 * 86400000).toISOString().slice(0, 10) },
      { key: 'cycle', label: 'Average Cycle Length (Days)', type: 'number', defaultValue: '28', min: 21, max: 40 },
    ],
    run: (v) => {
      const lmp = new Date(`${v.lmp || todayIso()}T00:00:00`);
      const shift = Math.round(n(v.cycle, 28) - 28);
      const due = new Date(lmp.getTime() + (280 + shift) * 86400000);
      const daysPreg = Math.max(0, Math.floor((Date.now() - lmp.getTime()) / 86400000));
      const weeks = Math.floor(daysPreg / 7);
      const rem = daysPreg % 7;
      const trimester = weeks < 13 ? '1st Trimester' : weeks < 27 ? '2nd Trimester' : '3rd Trimester';
      return {
        headline: `Estimated Due Date: ${due.toDateString()}`,
        badge: trimester,
        badgeTone: 'purple',
        metrics: [
          { label: 'Estimated Due Date', value: due.toISOString().slice(0, 10), highlight: true },
          { label: 'Current Progress', value: `${weeks} weeks, ${rem} days`, highlight: true },
          { label: 'Trimester', value: trimester },
        ],
        outputText: `Estimated Due Date: ${due.toDateString()}\nCurrent Gestational Age: ${weeks} weeks and ${rem} days (${trimester})\nNote: For informational planning only; consult your healthcare provider.`,
      };
    },
  },

  'blood-group-compatibility': {
    actionLabel: 'Check Blood Compatibility',
    fields: [
      {
        key: 'group',
        label: 'Select Blood Group',
        type: 'select',
        defaultValue: 'O+',
        options: Object.keys(BLOOD_COMPAT).map((g) => ({ value: g, label: g })),
      },
    ],
    run: (v) => {
      const g = v.group || 'O+';
      const info = BLOOD_COMPAT[g] || BLOOD_COMPAT['O+'];
      return {
        headline: `Blood Group ${g} Compatibility`,
        badge: g === 'O-' ? 'Universal Donor' : g === 'AB+' ? 'Universal Recipient' : `${info.donateTo.length} recipient types`,
        badgeTone: 'blue',
        metrics: [
          { label: 'Can Donate Red Cells To', value: info.donateTo.join(', '), highlight: true },
          { label: 'Can Receive Red Cells From', value: info.receiveFrom.join(', '), highlight: true },
        ],
        outputText: `Blood Group: ${g}\nCan Donate To: ${info.donateTo.join(', ')}\nCan Receive From: ${info.receiveFrom.join(', ')}`,
      };
    },
  },

  'food-calorie-finder': {
    actionLabel: 'Find Food Calories',
    fields: [
      {
        key: 'food',
        label: 'Select Food Item',
        type: 'select',
        defaultValue: 'rice',
        options: Object.keys(FOOD_CALORIES).map((k) => ({
          value: k,
          label: `${k.charAt(0).toUpperCase() + k.slice(1)} (${FOOD_CALORIES[k].serving})`,
        })),
      },
      { key: 'servings', label: 'Number of Servings', type: 'number', defaultValue: '1', min: 0.25, max: 20, step: '0.25' },
    ],
    run: (v) => {
      const key = v.food || 'rice';
      const item = FOOD_CALORIES[key] || FOOD_CALORIES.rice;
      const qty = Math.max(0.1, n(v.servings, 1));
      return {
        headline: `${Math.round(item.cal * qty)} kcal (${qty} × ${key})`,
        badge: item.serving,
        badgeTone: 'green',
        metrics: [
          { label: 'Calories', value: `${Math.round(item.cal * qty)} kcal`, highlight: true },
          { label: 'Protein', value: `${(item.protein * qty).toFixed(1)} g` },
          { label: 'Carbs', value: `${(item.carbs * qty).toFixed(1)} g` },
          { label: 'Fat', value: `${(item.fat * qty).toFixed(1)} g` },
        ],
        outputText: `Food: ${key} (${qty} × ${item.serving})\nCalories: ${Math.round(item.cal * qty)} kcal\nProtein: ${(item.protein * qty).toFixed(1)}g | Carbs: ${(item.carbs * qty).toFixed(1)}g | Fat: ${(item.fat * qty).toFixed(1)}g`,
      };
    },
  },

  'distance-calculator': {
    actionLabel: 'Calculate Distance & Travel Time',
    fields: [
      { key: 'speed', label: 'Average Speed (km/h)', type: 'number', defaultValue: '60', min: 1 },
      { key: 'hours', label: 'Travel Time (Hours)', type: 'number', defaultValue: '3.5', min: 0.1, step: '0.1' },
    ],
    run: (v) => {
      const km = n(v.speed, 60) * n(v.hours, 3.5);
      const miles = km * 0.621371;
      return {
        headline: `${fmt(km)} km (${fmt(miles)} miles)`,
        badge: `${n(v.speed, 60)} km/h × ${n(v.hours, 3.5)} hrs`,
        badgeTone: 'blue',
        metrics: [
          { label: 'Distance (km)', value: `${fmt(km)} km`, highlight: true },
          { label: 'Distance (miles)', value: `${fmt(miles)} mi`, highlight: true },
          { label: 'Meters', value: fmt(km * 1000, 0) },
        ],
        outputText: `Distance Covered: ${fmt(km)} km (${fmt(miles)} miles)`,
      };
    },
  },

  'fuel-cost-calculator': {
    actionLabel: 'Calculate Fuel Cost',
    fields: [
      { key: 'distance', label: 'Trip Distance (km)', type: 'number', defaultValue: '300', min: 1 },
      { key: 'mileage', label: 'Vehicle Mileage (km/liter)', type: 'number', defaultValue: '16', min: 1, step: '0.5' },
      { key: 'price', label: 'Fuel Price per Liter', type: 'number', defaultValue: '1.5', min: 0.1, step: '0.05' },
    ],
    run: (v) => {
      const dist = n(v.distance, 300);
      const mileage = Math.max(0.1, n(v.mileage, 16));
      const price = n(v.price, 1.5);
      const liters = dist / mileage;
      const cost = liters * price;
      return {
        headline: `Total Fuel Cost: ${fmt(cost)}`,
        badge: `${liters.toFixed(2)} Liters Needed`,
        badgeTone: 'amber',
        metrics: [
          { label: 'Fuel Needed', value: `${liters.toFixed(2)} L`, highlight: true },
          { label: 'Total Trip Cost', value: fmt(cost), highlight: true },
          { label: 'Cost per km', value: fmt(cost / dist) },
        ],
        outputText: `Distance: ${dist} km\nMileage: ${mileage} km/L\nFuel Needed: ${liters.toFixed(2)} Liters\nTotal Cost: ${fmt(cost)} (${fmt(cost / dist)} per km)`,
      };
    },
  },

  'fuel-cost-trip-global': {
    actionLabel: 'Calculate Trip Fuel & Split',
    fields: [
      { key: 'distance', label: 'Total Distance (km)', type: 'number', defaultValue: '450', min: 1 },
      { key: 'mileage', label: 'Fuel Efficiency (km/L)', type: 'number', defaultValue: '15', min: 1, step: '0.5' },
      { key: 'price', label: 'Fuel Price per Liter', type: 'number', defaultValue: '1.8', min: 0.1, step: '0.05' },
      { key: 'passengers', label: 'Passengers Splitting Cost', type: 'number', defaultValue: '4', min: 1, max: 50 },
    ],
    run: (v) => {
      const dist = n(v.distance, 450);
      const liters = dist / Math.max(0.1, n(v.mileage, 15));
      const cost = liters * n(v.price, 1.8);
      const pax = Math.max(1, Math.round(n(v.passengers, 4)));
      return {
        headline: `Trip Cost: ${fmt(cost)} (${fmt(cost / pax)} / person)`,
        badge: `${liters.toFixed(2)} L total`,
        badgeTone: 'green',
        metrics: [
          { label: 'Total Fuel Cost', value: fmt(cost), highlight: true },
          { label: 'Per Passenger', value: fmt(cost / pax), highlight: true },
          { label: 'Fuel Required', value: `${liters.toFixed(2)} L` },
        ],
        outputText: `Trip Distance: ${dist} km\nFuel Required: ${liters.toFixed(2)} L\nTotal Cost: ${fmt(cost)}\nSplit (${pax} passengers): ${fmt(cost / pax)} each`,
      };
    },
  },

  'mileage-calculator': {
    actionLabel: 'Calculate Mileage',
    fields: [
      { key: 'distance', label: 'Distance Driven (km)', type: 'number', defaultValue: '420', min: 1 },
      { key: 'fuel', label: 'Fuel Consumed (Liters)', type: 'number', defaultValue: '24', min: 0.1, step: '0.1' },
    ],
    run: (v) => {
      const kmPerL = n(v.distance, 420) / Math.max(0.01, n(v.fuel, 24));
      const mpg = kmPerL * 2.35215;
      const lPer100 = 100 / kmPerL;
      return {
        headline: `${kmPerL.toFixed(2)} km/L (${mpg.toFixed(1)} MPG)`,
        badge: `${lPer100.toFixed(2)} L / 100 km`,
        badgeTone: 'green',
        metrics: [
          { label: 'km / Liter', value: `${kmPerL.toFixed(2)} km/L`, highlight: true },
          { label: 'US MPG', value: `${mpg.toFixed(1)} MPG`, highlight: true },
          { label: 'L / 100 km', value: lPer100.toFixed(2) },
        ],
        outputText: `Fuel Efficiency: ${kmPerL.toFixed(2)} km/L | ${mpg.toFixed(1)} MPG | ${lPer100.toFixed(2)} L/100km`,
      };
    },
  },

  'train-bus-fare-estimator': {
    actionLabel: 'Estimate Travel Fare',
    fields: [
      { key: 'distance', label: 'Journey Distance (km)', type: 'number', defaultValue: '250', min: 1 },
      { key: 'ratePerKm', label: 'Estimated Fare Rate per km', type: 'number', defaultValue: '0.12', min: 0.01, step: '0.01' },
      { key: 'passengers', label: 'Number of Passengers', type: 'number', defaultValue: '2', min: 1 },
    ],
    run: (v) => {
      const oneWay = n(v.distance, 250) * n(v.ratePerKm, 0.12) * Math.max(1, n(v.passengers, 2));
      return {
        headline: `Estimated One-Way Fare: ${fmt(oneWay)}`,
        badge: `Round Trip: ${fmt(oneWay * 2)}`,
        badgeTone: 'blue',
        metrics: [
          { label: 'One-Way Total', value: fmt(oneWay), highlight: true },
          { label: 'Round-Trip Total', value: fmt(oneWay * 2), highlight: true },
          { label: 'Per Person (One-Way)', value: fmt(oneWay / Math.max(1, n(v.passengers, 2))) },
        ],
        outputText: `Distance: ${n(v.distance, 250)} km\nEstimated One-Way Fare: ${fmt(oneWay)}\nEstimated Round-Trip: ${fmt(oneWay * 2)}`,
      };
    },
  },

  'car-resale-value-estimator': {
    actionLabel: 'Estimate Resale Value',
    fields: [
      { key: 'price', label: 'Original Purchase Price', type: 'number', defaultValue: '25000', min: 100 },
      { key: 'years', label: 'Vehicle Age (Years)', type: 'number', defaultValue: '4', min: 0, max: 30 },
      {
        key: 'condition',
        label: 'Condition',
        type: 'select',
        defaultValue: '1',
        options: [
          { value: '1.08', label: 'Excellent (Low km, full service)' },
          { value: '1', label: 'Good (Normal wear)' },
          { value: '0.88', label: 'Fair (Minor repairs needed)' },
        ],
      },
    ],
    run: (v) => {
      const price = n(v.price, 25000);
      const years = Math.max(0, n(v.years, 4));
      const cond = n(v.condition, 1);
      const base = years === 0 ? price : price * 0.85 * Math.pow(0.88, Math.max(0, years - 1));
      const est = Math.min(price, Math.max(price * 0.1, base * cond));
      return {
        headline: `Estimated Resale Value: ${fmt(est)}`,
        badge: `Retained ${((est / price) * 100).toFixed(0)}% of original price`,
        badgeTone: 'blue',
        metrics: [
          { label: 'Estimated Market Value', value: fmt(est), highlight: true },
          { label: 'Depreciation Loss', value: fmt(price - est) },
          { label: 'Private Sale Range', value: `${fmt(est * 0.94)} – ${fmt(est * 1.06)}` },
        ],
        outputText: `Original Price: ${fmt(price)}\nAge: ${years} years\nEstimated Value: ${fmt(est)}\nTypical Private Sale Range: ${fmt(est * 0.94)} to ${fmt(est * 1.06)}`,
      };
    },
  },

  'rent-vs-buy-calculator': {
    actionLabel: 'Compare Rent vs Buy',
    fields: [
      { key: 'homePrice', label: 'Home Purchase Price', type: 'number', defaultValue: '350000', min: 1000 },
      { key: 'monthlyRent', label: 'Monthly Rent', type: 'number', defaultValue: '1600', min: 100 },
      { key: 'years', label: 'Planned Stay (Years)', type: 'number', defaultValue: '7', min: 1, max: 30 },
    ],
    run: (v) => {
      const home = n(v.homePrice, 350000);
      const rent = n(v.monthlyRent, 1600);
      const years = Math.max(1, n(v.years, 7));
      const totalRent = rent * 12 * years * 1.09;
      const buyCost = home * 0.06 + home * 0.015 * years + home * 0.045 * years;
      const ratio = home / (rent * 12);
      const verdict = ratio < 18 && years >= 5 ? 'Buying looks favorable long-term' : 'Renting may save cash in this horizon';
      return {
        headline: verdict,
        badge: `Price-to-Rent Ratio: ${ratio.toFixed(1)}`,
        badgeTone: ratio < 18 ? 'green' : 'amber',
        metrics: [
          { label: 'Price-to-Rent Ratio', value: `${ratio.toFixed(1)}x`, highlight: true },
          { label: `Est. ${years}-Yr Rent Total`, value: fmt(totalRent) },
          { label: `Est. ${years}-Yr Buying Overhead`, value: fmt(buyCost) },
        ],
        outputText: `Verdict: ${verdict}\nPrice-to-Rent Ratio: ${ratio.toFixed(1)} (Below 18 generally favors buying; above 20 favors renting)\nEstimated ${years}-Year Rent Outlay: ${fmt(totalRent)}`,
      };
    },
  },

  'paint-calculator': {
    actionLabel: 'Calculate Paint Required',
    fields: [
      { key: 'width', label: 'Total Wall Width / Perimeter (ft)', type: 'number', defaultValue: '48', min: 1 },
      { key: 'height', label: 'Wall Height (ft)', type: 'number', defaultValue: '10', min: 1 },
      { key: 'coats', label: 'Number of Coats', type: 'number', defaultValue: '2', min: 1, max: 5 },
    ],
    run: (v) => {
      const area = n(v.width, 48) * n(v.height, 10);
      const totalArea = area * n(v.coats, 2);
      const liters = totalArea / 105;
      const gallons = totalArea / 350;
      return {
        headline: `${liters.toFixed(1)} Liters (${gallons.toFixed(1)} Gallons)`,
        badge: `${fmt(area, 0)} sq ft × ${n(v.coats, 2)} coats`,
        badgeTone: 'blue',
        metrics: [
          { label: 'Paint Needed (Liters)', value: `${Math.ceil(liters)} L (${liters.toFixed(1)} exact)`, highlight: true },
          { label: 'Paint Needed (Gallons)', value: `${Math.ceil(gallons)} gal (${gallons.toFixed(1)} exact)` },
          { label: 'Total Paintable Area', value: `${fmt(totalArea, 0)} sq ft` },
        ],
        outputText: `Wall Area: ${fmt(area, 0)} sq ft\nCoats: ${n(v.coats, 2)}\nPaint Needed: ${liters.toFixed(1)} Liters (~${gallons.toFixed(1)} US Gallons)`,
      };
    },
  },

  'floor-tile-calculator': {
    actionLabel: 'Calculate Floor Tiles',
    fields: [
      { key: 'roomLen', label: 'Room Length (ft)', type: 'number', defaultValue: '15', min: 1 },
      { key: 'roomWid', label: 'Room Width (ft)', type: 'number', defaultValue: '12', min: 1 },
      { key: 'tileSize', label: 'Tile Size (inches, square)', type: 'number', defaultValue: '24', min: 2 },
      { key: 'wastage', label: 'Extra Wastage Buffer (%)', type: 'number', defaultValue: '10', min: 0, max: 30 },
    ],
    run: (v) => {
      const roomSqFt = n(v.roomLen, 15) * n(v.roomWid, 12);
      const tileFt = n(v.tileSize, 24) / 12;
      const tileArea = Math.max(0.01, tileFt * tileFt);
      const exactTiles = Math.ceil(roomSqFt / tileArea);
      const withWastage = Math.ceil(exactTiles * (1 + n(v.wastage, 10) / 100));
      return {
        headline: `${withWastage} Tiles Needed (with ${n(v.wastage, 10)}% buffer)`,
        badge: `${fmt(roomSqFt, 0)} sq ft room`,
        badgeTone: 'green',
        metrics: [
          { label: 'Recommended Order', value: `${withWastage} tiles`, highlight: true },
          { label: 'Exact Minimum', value: `${exactTiles} tiles` },
          { label: 'Room Area', value: `${fmt(roomSqFt, 1)} sq ft` },
        ],
        outputText: `Room Area: ${fmt(roomSqFt, 1)} sq ft\nTile Size: ${n(v.tileSize, 24)}" × ${n(v.tileSize, 24)}"\nExact Tiles: ${exactTiles}\nWith ${n(v.wastage, 10)}% Cut/Wastage Buffer: ${withWastage} tiles`,
      };
    },
  },

  'price-per-unit-calculator-global': {
    actionLabel: 'Compare Unit Prices',
    fields: [
      { key: 'priceA', label: 'Option A — Price', type: 'number', defaultValue: '4.99', min: 0, step: '0.01' },
      { key: 'qtyA', label: 'Option A — Quantity (g / ml / pcs)', type: 'number', defaultValue: '500', min: 0.01 },
      { key: 'priceB', label: 'Option B — Price', type: 'number', defaultValue: '8.49', min: 0, step: '0.01' },
      { key: 'qtyB', label: 'Option B — Quantity (g / ml / pcs)', type: 'number', defaultValue: '1000', min: 0.01 },
    ],
    run: (v) => {
      const uA = n(v.priceA, 4.99) / Math.max(0.0001, n(v.qtyA, 500));
      const uB = n(v.priceB, 8.49) / Math.max(0.0001, n(v.qtyB, 1000));
      const winner = uA < uB ? 'Option A is Cheaper' : uB < uA ? 'Option B is Cheaper' : 'Both have the Same Unit Price';
      const savePct = Math.abs(uA - uB) / Math.max(uA, uB) * 100;
      return {
        headline: `${winner} (Save ${savePct.toFixed(1)}%)`,
        badge: winner,
        badgeTone: 'green',
        metrics: [
          { label: 'Option A (per 100 units)', value: fmt(uA * 100), highlight: uA <= uB },
          { label: 'Option B (per 100 units)', value: fmt(uB * 100), highlight: uB < uA },
          { label: 'Savings', value: `${savePct.toFixed(1)}%` },
        ],
        outputText: `${winner}\nOption A: ${fmt(uA * 100)} per 100 units\nOption B: ${fmt(uB * 100)} per 100 units\nYou save ${savePct.toFixed(1)}% by picking the better deal.`,
      };
    },
  },

  'discount-calculator-pro': {
    actionLabel: 'Calculate Sale Price',
    fields: [
      { key: 'price', label: 'Original Price', type: 'number', defaultValue: '120', min: 0, step: '0.01' },
      { key: 'disc1', label: 'Discount (%)', type: 'number', defaultValue: '25', min: 0, max: 100 },
      { key: 'disc2', label: 'Extra Coupon Discount (%)', type: 'number', defaultValue: '10', min: 0, max: 100 },
    ],
    run: (v) => {
      const p = n(v.price, 120);
      const after1 = p * (1 - n(v.disc1, 25) / 100);
      const finalP = after1 * (1 - n(v.disc2, 10) / 100);
      const saved = p - finalP;
      return {
        headline: `Final Price: ${fmt(finalP)}`,
        badge: `Total Saved: ${fmt(saved)} (${((saved / Math.max(1, p)) * 100).toFixed(1)}%)`,
        badgeTone: 'green',
        metrics: [
          { label: 'Final Sale Price', value: fmt(finalP), highlight: true },
          { label: 'You Save', value: fmt(saved), highlight: true },
          { label: 'Effective Discount', value: `${((saved / Math.max(1, p)) * 100).toFixed(1)}%` },
        ],
        outputText: `Original: ${fmt(p)}\nFinal Price: ${fmt(finalP)}\nTotal Savings: ${fmt(saved)}`,
      };
    },
  },

  'tip-calculator-global': {
    actionLabel: 'Calculate Tip & Split',
    fields: [
      { key: 'bill', label: 'Total Bill Amount', type: 'number', defaultValue: '85', min: 0, step: '0.01' },
      { key: 'tipPct', label: 'Tip Percentage (%)', type: 'number', defaultValue: '15', min: 0, max: 100 },
      { key: 'people', label: 'Split Between (People)', type: 'number', defaultValue: '2', min: 1, max: 100 },
    ],
    run: (v) => {
      const bill = n(v.bill, 85);
      const tip = (bill * n(v.tipPct, 15)) / 100;
      const total = bill + tip;
      const people = Math.max(1, Math.round(n(v.people, 2)));
      return {
        headline: `Total: ${fmt(total)} (${fmt(total / people)} / person)`,
        badge: `Tip: ${fmt(tip)}`,
        badgeTone: 'green',
        metrics: [
          { label: 'Tip Amount', value: fmt(tip) },
          { label: 'Grand Total', value: fmt(total), highlight: true },
          { label: 'Per Person', value: fmt(total / people), highlight: true },
        ],
        outputText: `Bill: ${fmt(bill)}\nTip (${n(v.tipPct, 15)}%): ${fmt(tip)}\nTotal: ${fmt(total)}\nPer Person (${people}): ${fmt(total / people)}`,
      };
    },
  },

  'split-bill-calculator': {
    actionLabel: 'Split the Bill',
    fields: [
      { key: 'total', label: 'Total Bill Amount', type: 'number', defaultValue: '240', min: 0, step: '0.01' },
      { key: 'people', label: 'Number of Friends', type: 'number', defaultValue: '4', min: 1, max: 100 },
      { key: 'taxTip', label: 'Tax + Tip (%)', type: 'number', defaultValue: '10', min: 0, max: 100 },
    ],
    run: (v) => {
      const base = n(v.total, 240);
      const grand = base * (1 + n(v.taxTip, 10) / 100);
      const people = Math.max(1, Math.round(n(v.people, 4)));
      return {
        headline: `Each Person Pays: ${fmt(grand / people)}`,
        badge: `Grand Total: ${fmt(grand)}`,
        badgeTone: 'blue',
        metrics: [
          { label: 'Per Person Share', value: fmt(grand / people), highlight: true },
          { label: 'Grand Total', value: fmt(grand) },
          { label: 'Extra Tax/Tip', value: fmt(grand - base) },
        ],
        outputText: `Base Bill: ${fmt(base)}\nGrand Total (+${n(v.taxTip, 10)}%): ${fmt(grand)}\nSplit across ${people} people: ${fmt(grand / people)} each`,
      };
    },
  },

  'profit-margin-calculator': {
    actionLabel: 'Calculate Margin & Markup',
    fields: [
      { key: 'cost', label: 'Cost Price', type: 'number', defaultValue: '60', min: 0, step: '0.01' },
      { key: 'revenue', label: 'Selling Price', type: 'number', defaultValue: '100', min: 0.01, step: '0.01' },
    ],
    run: (v) => {
      const cost = n(v.cost, 60);
      const rev = n(v.revenue, 100);
      const profit = rev - cost;
      const margin = (profit / Math.max(0.0001, rev)) * 100;
      const markup = cost > 0 ? (profit / cost) * 100 : 0;
      return {
        headline: `Profit Margin: ${margin.toFixed(2)}%`,
        badge: `Profit: ${fmt(profit)}`,
        badgeTone: profit >= 0 ? 'green' : 'red',
        metrics: [
          { label: 'Net Profit', value: fmt(profit), highlight: true },
          { label: 'Gross Margin %', value: `${margin.toFixed(2)}%`, highlight: true },
          { label: 'Markup %', value: `${markup.toFixed(2)}%` },
        ],
        outputText: `Cost: ${fmt(cost)} | Selling Price: ${fmt(rev)}\nProfit: ${fmt(profit)}\nProfit Margin: ${margin.toFixed(2)}%\nMarkup: ${markup.toFixed(2)}%`,
      };
    },
  },

  'loan-comparison': {
    actionLabel: 'Compare Two Loans',
    fields: [
      { key: 'amount', label: 'Loan Amount', type: 'number', defaultValue: '500000', min: 1 },
      { key: 'rateA', label: 'Loan A — Interest Rate (%)', type: 'number', defaultValue: '8.5', step: '0.1' },
      { key: 'monthsA', label: 'Loan A — Tenure (Months)', type: 'number', defaultValue: '60', min: 1 },
      { key: 'rateB', label: 'Loan B — Interest Rate (%)', type: 'number', defaultValue: '9.2', step: '0.1' },
      { key: 'monthsB', label: 'Loan B — Tenure (Months)', type: 'number', defaultValue: '48', min: 1 },
    ],
    run: (v) => {
      const P = n(v.amount, 500000);
      const a = calcEmi(P, n(v.rateA, 8.5), n(v.monthsA, 60));
      const b = calcEmi(P, n(v.rateB, 9.2), n(v.monthsB, 48));
      const winner = a.totalPay <= b.totalPay ? 'Loan A Saves More Overall' : 'Loan B Saves More Overall';
      const savings = Math.abs(a.totalPay - b.totalPay);
      return {
        headline: `${winner} (${fmt(savings)} saved)`,
        badge: `Savings: ${fmt(savings)}`,
        badgeTone: 'green',
        metrics: [
          { label: 'Loan A EMI', value: fmt(a.emi), highlight: a.totalPay <= b.totalPay },
          { label: 'Loan A Total Interest', value: fmt(a.totalInterest) },
          { label: 'Loan B EMI', value: fmt(b.emi), highlight: b.totalPay < a.totalPay },
          { label: 'Loan B Total Interest', value: fmt(b.totalInterest) },
        ],
        outputText: `${winner} — Total Savings: ${fmt(savings)}\nLoan A: EMI ${fmt(a.emi)} | Total Pay ${fmt(a.totalPay)} | Interest ${fmt(a.totalInterest)}\nLoan B: EMI ${fmt(b.emi)} | Total Pay ${fmt(b.totalPay)} | Interest ${fmt(b.totalInterest)}`,
      };
    },
  },

  'wind-chill-calculator': {
    actionLabel: 'Calculate Wind Chill',
    fields: [
      { key: 'tempC', label: 'Air Temperature (°C)', type: 'number', defaultValue: '2', min: -60, max: 20, step: '0.5' },
      { key: 'windKmh', label: 'Wind Speed (km/h)', type: 'number', defaultValue: '25', min: 5, max: 200 },
    ],
    run: (v) => {
      const T = n(v.tempC, 2);
      const V = Math.max(4.8, n(v.windKmh, 25));
      const wc = 13.12 + 0.6215 * T - 11.37 * Math.pow(V, 0.16) + 0.3965 * T * Math.pow(V, 0.16);
      const wcF = (wc * 9) / 5 + 32;
      return {
        headline: `Feels Like: ${wc.toFixed(1)}°C (${wcF.toFixed(1)}°F)`,
        badge: wc < -15 ? 'Frostbite Risk' : wc < 0 ? 'Freezing' : 'Chilly',
        badgeTone: wc < -15 ? 'red' : 'blue',
        metrics: [
          { label: 'Wind Chill (°C)', value: `${wc.toFixed(1)}°C`, highlight: true },
          { label: 'Wind Chill (°F)', value: `${wcF.toFixed(1)}°F` },
          { label: 'Actual Temp', value: `${T}°C` },
        ],
        outputText: `Air Temp: ${T}°C | Wind: ${V} km/h\nFeels Like (Wind Chill): ${wc.toFixed(1)}°C (${wcF.toFixed(1)}°F)`,
      };
    },
  },

  'heat-index-calculator': {
    actionLabel: 'Calculate Heat Index',
    fields: [
      { key: 'tempC', label: 'Air Temperature (°C)', type: 'number', defaultValue: '34', min: 20, max: 55, step: '0.5' },
      { key: 'humidity', label: 'Relative Humidity (%)', type: 'number', defaultValue: '65', min: 10, max: 100 },
    ],
    run: (v) => {
      const T = (n(v.tempC, 34) * 9) / 5 + 32;
      const R = n(v.humidity, 65);
      const hiF =
        -42.379 + 2.04901523 * T + 10.14333127 * R - 0.22475541 * T * R -
        0.00683783 * T * T - 0.05481717 * R * R + 0.00122874 * T * T * R +
        0.00085282 * T * R * R - 0.00000199 * T * T * R * R;
      const hiC = ((hiF - 32) * 5) / 9;
      const risk = hiC >= 41 ? 'Danger — Heat Exhaustion Likely' : hiC >= 32 ? 'Extreme Caution' : 'Moderate Heat';
      return {
        headline: `Feels Like: ${hiC.toFixed(1)}°C (${hiF.toFixed(1)}°F)`,
        badge: risk,
        badgeTone: hiC >= 41 ? 'red' : hiC >= 32 ? 'amber' : 'green',
        metrics: [
          { label: 'Heat Index (°C)', value: `${hiC.toFixed(1)}°C`, highlight: true },
          { label: 'Heat Index (°F)', value: `${hiF.toFixed(1)}°F` },
          { label: 'Safety Level', value: risk },
        ],
        outputText: `Air Temp: ${n(v.tempC, 34)}°C | Humidity: ${R}%\nHeat Index (Feels Like): ${hiC.toFixed(1)}°C (${hiF.toFixed(1)}°F)\nAdvisory: ${risk}`,
      };
    },
  },

  'sunrise-sunset-calculator': {
    actionLabel: 'Estimate Sunrise & Sunset',
    fields: [
      { key: 'lat', label: 'Latitude (°N positive, °S negative)', type: 'number', defaultValue: '28.61', min: -66, max: 66, step: '0.01' },
      { key: 'date', label: 'Date', type: 'date', defaultValue: todayIso() },
    ],
    run: (v) => {
      const lat = n(v.lat, 28.61);
      const d = new Date(`${v.date || todayIso()}T12:00:00`);
      const start = new Date(d.getFullYear(), 0, 0);
      const dayOfYear = Math.floor((d.getTime() - start.getTime()) / 86400000);
      const decl = 23.44 * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 81));
      const latRad = (lat * Math.PI) / 180;
      const declRad = (decl * Math.PI) / 180;
      const cosH = Math.max(-1, Math.min(1, -Math.tan(latRad) * Math.tan(declRad)));
      const daylightHours = (2 * Math.acos(cosH) * 180) / Math.PI / 15;
      const sunriseH = 12 - daylightHours / 2;
      const sunsetH = 12 + daylightHours / 2;
      const fmtH = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
      return {
        headline: `Sunrise ~${fmtH(sunriseH)} | Sunset ~${fmtH(sunsetH)} (Local Solar)`,
        badge: `${daylightHours.toFixed(1)} hrs daylight`,
        badgeTone: 'amber',
        metrics: [
          { label: 'Approx. Sunrise', value: `${fmtH(sunriseH)} AM`, highlight: true },
          { label: 'Approx. Sunset', value: `${fmtH(sunsetH)}`, highlight: true },
          { label: 'Daylight Duration', value: `${Math.floor(daylightHours)}h ${Math.round((daylightHours % 1) * 60)}m` },
        ],
        outputText: `Date: ${d.toDateString()} | Latitude: ${lat}°\nApprox. Solar Sunrise: ${fmtH(sunriseH)}\nApprox. Solar Sunset: ${fmtH(sunsetH)}\nDaylight: ${daylightHours.toFixed(2)} hours`,
      };
    },
  },

  'cricket-run-rate-calculator': {
    actionLabel: 'Calculate Run Rate & RRR',
    fields: [
      { key: 'runs', label: 'Current Runs Scored', type: 'number', defaultValue: '112', min: 0 },
      { key: 'overs', label: 'Overs Bowled (e.g. 14.3)', type: 'number', defaultValue: '14.3', min: 0.1, step: '0.1' },
      { key: 'target', label: 'Target Runs (optional, 0 for 1st innings)', type: 'number', defaultValue: '185', min: 0 },
      { key: 'totalOvers', label: 'Match Overs (20 for T20, 50 for ODI)', type: 'number', defaultValue: '20', min: 1 },
    ],
    run: (v) => {
      const runs = n(v.runs, 112);
      const rawOvers = n(v.overs, 14.3);
      const wholeOvers = Math.floor(rawOvers);
      const balls = Math.min(5, Math.round((rawOvers - wholeOvers) * 10));
      const decOvers = wholeOvers + balls / 6;
      const crr = runs / Math.max(0.166, decOvers);
      const totalOvers = n(v.totalOvers, 20);
      const projected = Math.round(crr * totalOvers);
      const target = n(v.target, 185);
      const remOvers = Math.max(0.166, totalOvers - decOvers);
      const rrr = target > 0 ? Math.max(0, target - runs) / remOvers : 0;
      return {
        headline: `Current Run Rate: ${crr.toFixed(2)}${target > 0 ? ` | Required: ${rrr.toFixed(2)}` : ''}`,
        badge: `Projected: ${projected}`,
        badgeTone: 'green',
        metrics: [
          { label: 'Current Run Rate', value: crr.toFixed(2), highlight: true },
          { label: 'Required Run Rate', value: target > 0 ? rrr.toFixed(2) : '1st Innings', highlight: target > 0 },
          { label: 'Projected Score', value: String(projected) },
          { label: 'Runs Needed', value: target > 0 ? `${Math.max(0, target - runs)} off ${Math.round(remOvers * 6)} balls` : 'N/A' },
        ],
        outputText: `Score: ${runs} in ${rawOvers} overs\nCRR: ${crr.toFixed(2)} | Projected (${totalOvers} ov): ${projected}\n${target > 0 ? `Target: ${target} | Need ${Math.max(0, target - runs)} runs in ${Math.round(remOvers * 6)} balls (RRR: ${rrr.toFixed(2)})` : ''}`,
      };
    },
  },

  'follower-growth-calculator': {
    actionLabel: 'Project Follower Growth',
    fields: [
      { key: 'current', label: 'Current Followers', type: 'number', defaultValue: '5000', min: 0 },
      { key: 'daily', label: 'Avg. New Followers / Day', type: 'number', defaultValue: '45', min: 0 },
      { key: 'days', label: 'Forecast Days', type: 'number', defaultValue: '90', min: 1, max: 1825 },
    ],
    run: (v) => {
      const cur = n(v.current, 5000);
      const daily = n(v.daily, 45);
      const days = n(v.days, 90);
      const total = cur + daily * days;
      return {
        headline: `Projected Followers: ${fmt(total, 0)}`,
        badge: `+${fmt(daily * days, 0)} in ${days} days`,
        badgeTone: 'purple',
        metrics: [
          { label: `After ${days} Days`, value: fmt(total, 0), highlight: true },
          { label: '30-Day Growth', value: `+${fmt(daily * 30, 0)}` },
          { label: '1-Year Projection', value: fmt(cur + daily * 365, 0) },
        ],
        outputText: `Current: ${fmt(cur, 0)} | Daily Growth: +${daily}/day\nAfter ${days} days: ${fmt(total, 0)}\nAfter 1 year: ${fmt(cur + daily * 365, 0)}`,
      };
    },
  },

  'expiry-date-calculator': {
    actionLabel: 'Calculate Expiry Date',
    fields: [
      { key: 'mfg', label: 'Manufacturing / Opened Date', type: 'date', defaultValue: todayIso() },
      { key: 'shelf', label: 'Shelf Life Duration', type: 'number', defaultValue: '180', min: 1 },
      {
        key: 'unit',
        label: 'Unit',
        type: 'select',
        defaultValue: 'days',
        options: [
          { value: 'days', label: 'Days' },
          { value: 'months', label: 'Months' },
          { value: 'years', label: 'Years' },
        ],
      },
    ],
    run: (v) => {
      const d = new Date(`${v.mfg || todayIso()}T00:00:00`);
      const qty = Math.round(n(v.shelf, 180));
      const exp = new Date(d);
      if (v.unit === 'months') exp.setMonth(exp.getMonth() + qty);
      else if (v.unit === 'years') exp.setFullYear(exp.getFullYear() + qty);
      else exp.setDate(exp.getDate() + qty);
      const daysLeft = Math.ceil((exp.getTime() - Date.now()) / 86400000);
      return {
        headline: `Expires: ${exp.toDateString()}`,
        badge: daysLeft >= 0 ? `${daysLeft} days remaining` : `Expired ${Math.abs(daysLeft)} days ago`,
        badgeTone: daysLeft > 14 ? 'green' : daysLeft >= 0 ? 'amber' : 'red',
        metrics: [
          { label: 'Expiry Date', value: exp.toISOString().slice(0, 10), highlight: true },
          { label: 'Status', value: daysLeft >= 0 ? `Safe (${daysLeft}d left)` : 'Expired', highlight: true },
        ],
        outputText: `Manufactured/Opened: ${d.toDateString()}\nShelf Life: ${qty} ${v.unit || 'days'}\nExpiry Date: ${exp.toDateString()}`,
      };
    },
  },

  'baby-age-calculator': {
    actionLabel: 'Calculate Baby Age',
    fields: [{ key: 'dob', label: 'Baby Birth Date', type: 'date', defaultValue: new Date(Date.now() - 160 * 86400000).toISOString().slice(0, 10) }],
    run: (v) => {
      const dob = new Date(`${v.dob || todayIso()}T00:00:00`);
      const days = Math.max(0, Math.floor((Date.now() - dob.getTime()) / 86400000));
      const weeks = Math.floor(days / 7);
      const months = Math.floor(days / 30.4375);
      return {
        headline: `${months} Months (${weeks} Weeks / ${days} Days)`,
        badge: months < 12 ? 'Infant Stage' : 'Toddler Stage',
        badgeTone: 'purple',
        metrics: [
          { label: 'Age in Months', value: `${months} months`, highlight: true },
          { label: 'Age in Weeks', value: `${weeks} weeks`, highlight: true },
          { label: 'Total Days', value: `${days} days` },
        ],
        outputText: `Baby Birth Date: ${dob.toDateString()}\nExact Age: ${months} months | ${weeks} weeks | ${days} days`,
      };
    },
  },

  'pet-age-calculator': {
    actionLabel: 'Calculate Pet Human Age',
    fields: [
      {
        key: 'pet',
        label: 'Pet Type',
        type: 'select',
        defaultValue: 'dog',
        options: [
          { value: 'dog', label: 'Dog' },
          { value: 'cat', label: 'Cat' },
        ],
      },
      { key: 'years', label: 'Pet Age (Years)', type: 'number', defaultValue: '4', min: 0.25, max: 30, step: '0.25' },
    ],
    run: (v) => {
      const y = n(v.years, 4);
      const human = y <= 1 ? y * 15 : y <= 2 ? 15 + (y - 1) * 9 : 24 + (y - 2) * (v.pet === 'cat' ? 4 : 5);
      return {
        headline: `~${Math.round(human)} Human Years`,
        badge: v.pet === 'cat' ? 'Cat Age Formula' : 'Dog Age Formula',
        badgeTone: 'amber',
        metrics: [
          { label: 'Human Equivalent Age', value: `${Math.round(human)} yrs`, highlight: true },
          { label: 'Life Stage', value: human < 20 ? 'Young / Puppy-Kitten' : human < 55 ? 'Adult' : 'Senior' },
        ],
        outputText: `A ${y}-year-old ${v.pet || 'dog'} is approximately ${Math.round(human)} years old in human years.`,
      };
    },
  },

  'pet-food-calculator': {
    actionLabel: 'Calculate Daily Pet Food',
    fields: [
      { key: 'weight', label: 'Pet Weight (kg)', type: 'number', defaultValue: '12', min: 1, max: 90, step: '0.5' },
      {
        key: 'activity',
        label: 'Activity Level',
        type: 'select',
        defaultValue: '1.6',
        options: [
          { value: '1.4', label: 'Indoor / Low Activity' },
          { value: '1.6', label: 'Normal Active Adult' },
          { value: '2.0', label: 'High Energy / Puppy' },
        ],
      },
    ],
    run: (v) => {
      const w = n(v.weight, 12);
      const rer = 70 * Math.pow(w, 0.75);
      const kcal = rer * n(v.activity, 1.6);
      const grams = kcal / 3.6;
      return {
        headline: `${Math.round(kcal)} kcal / day (~${Math.round(grams)}g dry kibble)`,
        badge: '2 meals/day recommended',
        badgeTone: 'green',
        metrics: [
          { label: 'Daily Calories', value: `${Math.round(kcal)} kcal`, highlight: true },
          { label: 'Approx. Dry Kibble', value: `${Math.round(grams)} g/day`, highlight: true },
          { label: 'Per Meal (2/day)', value: `${Math.round(grams / 2)} g` },
        ],
        outputText: `Pet Weight: ${w} kg\nDaily Energy Requirement: ${Math.round(kcal)} kcal\nApprox. Dry Food: ${Math.round(grams)}g per day (${Math.round(grams / 2)}g × 2 meals)`,
      };
    },
  },

  'internet-speed-estimator': {
    actionLabel: 'Estimate Download Time',
    fields: [
      { key: 'size', label: 'File Size', type: 'number', defaultValue: '2.5', min: 0.01, step: '0.1' },
      {
        key: 'sizeUnit',
        label: 'File Size Unit',
        type: 'select',
        defaultValue: 'GB',
        options: [
          { value: 'MB', label: 'MB (Megabytes)' },
          { value: 'GB', label: 'GB (Gigabytes)' },
        ],
      },
      { key: 'speedMbps', label: 'Internet Speed (Mbps)', type: 'number', defaultValue: '50', min: 0.5, step: '1' },
    ],
    run: (v) => {
      const mb = n(v.size, 2.5) * (v.sizeUnit === 'GB' ? 1024 : 1);
      const mbPerSec = n(v.speedMbps, 50) / 8;
      const seconds = mb / Math.max(0.01, mbPerSec);
      const mins = Math.floor(seconds / 60);
      const remSec = Math.round(seconds % 60);
      return {
        headline: mins > 0 ? `${mins} min ${remSec} sec` : `${remSec} seconds`,
        badge: `${mbPerSec.toFixed(2)} MB/sec transfer`,
        badgeTone: 'blue',
        metrics: [
          { label: 'Estimated Time', value: mins > 0 ? `${mins}m ${remSec}s` : `${remSec}s`, highlight: true },
          { label: 'Real Transfer Rate', value: `${mbPerSec.toFixed(2)} MB/s` },
          { label: 'Total Size', value: `${fmt(mb, 1)} MB` },
        ],
        outputText: `File Size: ${n(v.size, 2.5)} ${v.sizeUnit || 'GB'} (${fmt(mb, 1)} MB)\nConnection: ${n(v.speedMbps, 50)} Mbps (${mbPerSec.toFixed(2)} MB/s)\nEstimated Download Time: ${mins} min ${remSec} sec`,
      };
    },
  },

  'video-duration-calculator': {
    actionLabel: 'Calculate Video File Size',
    fields: [
      { key: 'minutes', label: 'Video Duration (Minutes)', type: 'number', defaultValue: '10', min: 0.1, step: '0.5' },
      { key: 'bitrate', label: 'Video Bitrate (Mbps)', type: 'number', defaultValue: '8', min: 0.5, step: '0.5' },
    ],
    run: (v) => {
      const sec = n(v.minutes, 10) * 60;
      const mb = (n(v.bitrate, 8) * sec) / 8;
      return {
        headline: `Estimated Size: ${mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${mb.toFixed(1)} MB`}`,
        badge: `${n(v.bitrate, 8)} Mbps`,
        badgeTone: 'purple',
        metrics: [
          { label: 'File Size (MB)', value: `${mb.toFixed(1)} MB`, highlight: true },
          { label: 'File Size (GB)', value: `${(mb / 1024).toFixed(2)} GB` },
          { label: 'Duration (sec)', value: `${Math.round(sec)} s` },
        ],
        outputText: `Duration: ${n(v.minutes, 10)} min (${Math.round(sec)}s) at ${n(v.bitrate, 8)} Mbps\nEstimated Size: ${mb.toFixed(1)} MB (${(mb / 1024).toFixed(2)} GB)`,
      };
    },
  },

  'maths-formula-finder': {
    actionLabel: 'Compute Geometry / Algebra Formula',
    fields: [
      {
        key: 'formula',
        label: 'Select Formula',
        type: 'select',
        defaultValue: 'circle',
        options: [
          { value: 'circle', label: 'Circle Area & Circumference (A = radius)' },
          { value: 'triangle', label: 'Triangle Area (A = base, B = height)' },
          { value: 'pythagoras', label: 'Pythagoras Hypotenuse (A = side1, B = side2)' },
          { value: 'cylinder', label: 'Cylinder Volume (A = radius, B = height)' },
          { value: 'quadratic', label: 'Quadratic Roots ax²+bx+c=0 (A=a, B=b, C=c)' },
        ],
      },
      { key: 'a', label: 'Value A', type: 'number', defaultValue: '5', step: 'any' },
      { key: 'b', label: 'Value B', type: 'number', defaultValue: '12', step: 'any' },
      { key: 'c', label: 'Value C (for Quadratic)', type: 'number', defaultValue: '4', step: 'any' },
    ],
    run: (v) => {
      const a = n(v.a, 5);
      const b = n(v.b, 12);
      const c = n(v.c, 4);
      if (v.formula === 'triangle') {
        const area = 0.5 * a * b;
        return {
          headline: `Triangle Area = ${fmt(area)}`,
          badge: '½ × base × height',
          badgeTone: 'blue',
          metrics: [{ label: 'Area', value: fmt(area), highlight: true }],
          outputText: `Formula: Area = 0.5 × base × height = 0.5 × ${a} × ${b} = ${fmt(area)}`,
        };
      }
      if (v.formula === 'pythagoras') {
        const h = Math.hypot(a, b);
        return {
          headline: `Hypotenuse = ${fmt(h)}`,
          badge: '√(a² + b²)',
          badgeTone: 'blue',
          metrics: [{ label: 'Hypotenuse (c)', value: fmt(h), highlight: true }],
          outputText: `Formula: c = √(${a}² + ${b}²) = ${fmt(h)}`,
        };
      }
      if (v.formula === 'cylinder') {
        const vol = Math.PI * a * a * b;
        return {
          headline: `Cylinder Volume = ${fmt(vol)}`,
          badge: 'πr²h',
          badgeTone: 'blue',
          metrics: [{ label: 'Volume', value: fmt(vol), highlight: true }],
          outputText: `Formula: V = π × ${a}² × ${b} = ${fmt(vol)}`,
        };
      }
      if (v.formula === 'quadratic') {
        const disc = b * b - 4 * a * c;
        if (a === 0) throw new Error('Coefficient a cannot be 0.');
        if (disc < 0) {
          return {
            headline: `Complex Roots (Discriminant = ${fmt(disc)})`,
            badge: 'No real roots',
            badgeTone: 'amber',
            outputText: `Discriminant Δ = ${b}² - 4(${a})(${c}) = ${fmt(disc)} < 0 (Complex roots).`,
          };
        }
        const r1 = (-b + Math.sqrt(disc)) / (2 * a);
        const r2 = (-b - Math.sqrt(disc)) / (2 * a);
        return {
          headline: `Roots: x₁ = ${fmt(r1)}, x₂ = ${fmt(r2)}`,
          badge: `Δ = ${fmt(disc)}`,
          badgeTone: 'green',
          metrics: [
            { label: 'Root x₁', value: fmt(r1), highlight: true },
            { label: 'Root x₂', value: fmt(r2), highlight: true },
          ],
          outputText: `Equation: ${a}x² + ${b}x + ${c} = 0\nDiscriminant: ${fmt(disc)}\nRoots: x₁ = ${fmt(r1)}, x₂ = ${fmt(r2)}`,
        };
      }
      const area = Math.PI * a * a;
      const circ = 2 * Math.PI * a;
      return {
        headline: `Area = ${fmt(area)} | Circumference = ${fmt(circ)}`,
        badge: 'πr² & 2πr',
        badgeTone: 'green',
        metrics: [
          { label: 'Circle Area', value: fmt(area), highlight: true },
          { label: 'Circumference', value: fmt(circ), highlight: true },
        ],
        outputText: `Radius = ${a}\nArea (πr²) = ${fmt(area)}\nCircumference (2πr) = ${fmt(circ)}`,
      };
    },
  },
};
