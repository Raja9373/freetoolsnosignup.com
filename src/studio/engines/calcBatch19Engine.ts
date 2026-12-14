import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

/* ============================================================================
   SHARED FORMATTING, CSV & PDF REPORT EXPORT (100% BROWSER-SIDE)
   ============================================================================ */
export function formatInr(val: number, decimals = 0): string {
  if (!Number.isFinite(val)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  }).format(val);
}

export function formatNum(val: number, decimals = 2): string {
  if (!Number.isFinite(val)) return '0';
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals === 0 ? 0 : Math.min(decimals, 2),
  }).format(val);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function downloadCsvReport(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>,
): void {
  const escapeCell = (cell: string | number): string => {
    const str = String(cell ?? '');
    if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
    return str;
  };
  const csv = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');
  const blob = new Blob([csv + '\n'], { type: 'text/csv;charset=utf-8' });
  triggerDownload(blob, filename.endsWith('.csv') ? filename : `${filename}.csv`);
}

function sanitizePdfText(input: string): string {
  return input
    .replace(/₹/g, 'INR ')
    .replace(/€/g, 'EUR ')
    .replace(/£/g, 'GBP ')
    .replace(/¥/g, 'JPY ')
    .replace(/×/g, 'x')
    .replace(/÷/g, '/')
    .replace(/–|—/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ');
}

export async function downloadPdfCalcReport(params: {
  filename: string;
  title: string;
  subtitle?: string;
  summaryRows: Array<[string, string]>;
  formulaLines: string[];
  tableHeaders?: string[];
  tableRows?: Array<Array<string | number>>;
}): Promise<void> {
  const pdfDoc = await PDFDocument.create();
  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const marginX = 42;
  const maxW = pageWidth - marginX * 2;

  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - 48;

  const ensureSpace = (needed: number) => {
    if (y - needed < 46) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      y = pageHeight - 48;
    }
  };

  // Header Banner
  page.drawRectangle({ x: marginX, y: y - 34, width: maxW, height: 46, color: rgb(0.04, 0.09, 0.2) });
  page.drawText(sanitizePdfText(params.title), {
    x: marginX + 14,
    y: y - 10,
    size: 14,
    font: bold,
    color: rgb(0.95, 0.85, 0.45),
  });
  if (params.subtitle) {
    page.drawText(sanitizePdfText(params.subtitle), {
      x: marginX + 14,
      y: y - 26,
      size: 9,
      font: regular,
      color: rgb(0.86, 0.9, 0.96),
    });
  }
  y -= 54;

  // Summary Key-Value Rows
  page.drawText('Calculated Summary', { x: marginX, y, size: 11, font: bold, color: rgb(0.04, 0.09, 0.2) });
  y -= 18;
  for (const [label, value] of params.summaryRows) {
    ensureSpace(18);
    page.drawRectangle({
      x: marginX,
      y: y - 4,
      width: maxW,
      height: 18,
      color: rgb(0.98, 0.97, 0.95),
      borderColor: rgb(0.86, 0.88, 0.92),
      borderWidth: 0.4,
    });
    page.drawText(sanitizePdfText(label), { x: marginX + 8, y: y + 1, size: 9.5, font: bold, color: rgb(0.12, 0.16, 0.28) });
    page.drawText(sanitizePdfText(value), { x: marginX + 220, y: y + 1, size: 9.5, font: regular, color: rgb(0.08, 0.11, 0.18) });
    y -= 20;
  }

  // Formula & Breakdown
  if (params.formulaLines.length > 0) {
    y -= 8;
    ensureSpace(24);
    page.drawText('Formula & Breakdown', { x: marginX, y, size: 11, font: bold, color: rgb(0.04, 0.09, 0.2) });
    y -= 16;
    for (const line of params.formulaLines) {
      ensureSpace(15);
      page.drawText(sanitizePdfText(line).slice(0, 96), {
        x: marginX + 6,
        y,
        size: 9,
        font: regular,
        color: rgb(0.2, 0.24, 0.34),
      });
      y -= 14;
    }
  }

  // Optional Table
  if (params.tableHeaders && params.tableRows && params.tableRows.length > 0) {
    y -= 10;
    ensureSpace(34);
    const cols = params.tableHeaders.length;
    const colW = maxW / cols;

    const drawHeader = () => {
      page.drawRectangle({ x: marginX, y: y - 4, width: maxW, height: 18, color: rgb(0.04, 0.09, 0.2) });
      params.tableHeaders!.forEach((h, idx) => {
        page.drawText(sanitizePdfText(h).slice(0, 18), {
          x: marginX + idx * colW + 4,
          y: y + 1,
          size: 8.5,
          font: bold,
          color: rgb(0.95, 0.85, 0.45),
        });
      });
      y -= 20;
    };

    drawHeader();
    const limitRows = params.tableRows.slice(0, 120);
    limitRows.forEach((row, rIdx) => {
      if (y < 46) {
        page = pdfDoc.addPage([pageWidth, pageHeight]);
        y = pageHeight - 48;
        drawHeader();
      }
      if (rIdx % 2 === 1) {
        page.drawRectangle({ x: marginX, y: y - 4, width: maxW, height: 16, color: rgb(0.97, 0.96, 0.94) });
      }
      row.forEach((cell, cIdx) => {
        page.drawText(sanitizePdfText(String(cell)).slice(0, 20), {
          x: marginX + cIdx * colW + 4,
          y,
          size: 8,
          font: regular,
          color: rgb(0.12, 0.15, 0.22),
        });
      });
      y -= 16;
    });
  }

  const outBytes = await pdfDoc.save();
  const copy = new Uint8Array(outBytes.byteLength);
  copy.set(outBytes);
  const blob = new Blob([copy], { type: 'application/pdf' });
  triggerDownload(blob, params.filename.endsWith('.pdf') ? params.filename : `${params.filename}.pdf`);
}

/* ============================================================================
   REUSABLE HIGH-DPI HTML5 CANVAS CHARTS
   ============================================================================ */
function setupHiDpiCanvas(canvas: HTMLCanvasElement, cssW: number, cssH: number): CanvasRenderingContext2D | null {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, cssH);
  return ctx;
}

export function drawPieCanvasChart(
  canvas: HTMLCanvasElement,
  slices: Array<{ label: string; value: number; color: string }>,
  centerLabel?: string,
  centerValue?: string,
): void {
  const w = 300;
  const h = 230;
  const ctx = setupHiDpiCanvas(canvas, w, h);
  if (!ctx) return;

  const total = slices.reduce((sum, s) => sum + Math.max(0, s.value), 0) || 1;
  const cx = w / 2;
  const cy = 96;
  const outerR = 76;
  const innerR = 44;

  let startAngle = -Math.PI / 2;
  for (const slice of slices) {
    const portion = Math.max(0, slice.value) / total;
    const sweep = portion * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outerR, startAngle, startAngle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    startAngle += sweep;
  }

  // Donut hole
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  if (centerLabel) {
    ctx.fillStyle = '#64748B';
    ctx.font = '600 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(centerLabel, cx, cy - 4);
  }
  if (centerValue) {
    ctx.fillStyle = '#0A1633';
    ctx.font = '800 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(centerValue, cx, cy + 13);
  }

  // Legend row
  const itemW = w / Math.max(1, slices.length);
  slices.forEach((s, i) => {
    const pct = Math.round((Math.max(0, s.value) / total) * 100);
    const lx = i * itemW + 14;
    const ly = 198;
    ctx.fillStyle = s.color;
    ctx.fillRect(lx, ly - 9, 10, 10);
    ctx.fillStyle = '#0A1633';
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${s.label} (${pct}%)`, lx + 15, ly);
  });
}

export function drawBmiGaugeCanvas(canvas: HTMLCanvasElement, bmi: number): void {
  const w = 320;
  const h = 195;
  const ctx = setupHiDpiCanvas(canvas, w, h);
  if (!ctx) return;

  const cx = w / 2;
  const cy = 152;
  const radius = 112;
  const lineWidth = 22;

  const segments = [
    { start: 12, end: 18.5, color: '#3B82F6', label: 'Under' },
    { start: 18.5, end: 25, color: '#16A34A', label: 'Normal' },
    { start: 25, end: 30, color: '#E5C158', label: 'Over' },
    { start: 30, end: 42, color: '#DC2626', label: 'Obese' },
  ];

  const minBmi = 12;
  const maxBmi = 42;
  const toAngle = (val: number) => Math.PI + ((Math.max(minBmi, Math.min(maxBmi, val)) - minBmi) / (maxBmi - minBmi)) * Math.PI;

  for (const seg of segments) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, toAngle(seg.start), toAngle(seg.end));
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = seg.color;
    ctx.stroke();
  }

  // Needle
  const needleAngle = toAngle(bmi);
  const nx = cx + Math.cos(needleAngle) * (radius - 16);
  const ny = cy + Math.sin(needleAngle) * (radius - 16);
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(nx, ny);
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#0A1633';
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#0A1633';
  ctx.fill();

  ctx.fillStyle = '#0A1633';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(Number.isFinite(bmi) ? bmi.toFixed(1) : '0.0', cx, cy - 28);
  ctx.fillStyle = '#64748B';
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.fillText('BMI (kg/m²)', cx, cy - 12);

  // Tick labels
  ctx.fillStyle = '#475569';
  ctx.font = '600 10px system-ui, sans-serif';
  ctx.fillText('18.5', 68, 76);
  ctx.fillText('25.0', 148, 30);
  ctx.fillText('30.0', 228, 56);
}

export function drawBarComparisonCanvas(
  canvas: HTMLCanvasElement,
  bars: Array<{ label: string; value: number; valueLabel: string; color: string }>,
  title?: string,
): void {
  const w = 360;
  const h = 210;
  const ctx = setupHiDpiCanvas(canvas, w, h);
  if (!ctx) return;

  if (title) {
    ctx.fillStyle = '#0A1633';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, 12, 18);
  }

  const maxVal = Math.max(...bars.map((b) => Math.abs(b.value)), 1);
  const topPad = title ? 36 : 20;
  const bottomPad = 36;
  const chartH = h - topPad - bottomPad;
  const slotW = (w - 24) / Math.max(1, bars.length);

  // Baseline
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(12, topPad + chartH);
  ctx.lineTo(w - 12, topPad + chartH);
  ctx.stroke();

  bars.forEach((b, idx) => {
    const barW = Math.min(54, slotW * 0.56);
    const barH = Math.max(4, (Math.abs(b.value) / maxVal) * (chartH - 18));
    const x = 12 + idx * slotW + (slotW - barW) / 2;
    const y = topPad + chartH - barH;

    ctx.fillStyle = b.color;
    ctx.fillRect(x, y, barW, barH);

    ctx.fillStyle = '#0A1633';
    ctx.font = '700 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.valueLabel, x + barW / 2, y - 5);

    ctx.fillStyle = '#475569';
    ctx.font = '600 10px system-ui, sans-serif';
    ctx.fillText(b.label, x + barW / 2, topPad + chartH + 16);
  });
}

export function drawStackedGrowthCanvas(
  canvas: HTMLCanvasElement,
  points: Array<{ label: string; base: number; gain: number }>,
  baseLabel: string,
  gainLabel: string,
): void {
  const w = 420;
  const h = 220;
  const ctx = setupHiDpiCanvas(canvas, w, h);
  if (!ctx) return;

  const sampled =
    points.length <= 12
      ? points
      : points.filter((_, idx) => idx === 0 || idx === points.length - 1 || idx % Math.ceil(points.length / 10) === 0);

  const maxTotal = Math.max(...sampled.map((p) => p.base + p.gain), 1);
  const topPad = 28;
  const bottomPad = 34;
  const chartH = h - topPad - bottomPad;
  const slotW = (w - 28) / Math.max(1, sampled.length);

  // Legend
  ctx.fillStyle = '#0A1633';
  ctx.fillRect(14, 8, 10, 10);
  ctx.font = '700 10px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(baseLabel, 28, 17);

  ctx.fillStyle = '#7C3AED';
  ctx.fillRect(140, 8, 10, 10);
  ctx.fillStyle = '#0A1633';
  ctx.fillText(gainLabel, 154, 17);

  ctx.strokeStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.moveTo(14, topPad + chartH);
  ctx.lineTo(w - 14, topPad + chartH);
  ctx.stroke();

  sampled.forEach((pt, idx) => {
    const barW = Math.max(10, Math.min(28, slotW * 0.62));
    const x = 14 + idx * slotW + (slotW - barW) / 2;
    const baseH = (pt.base / maxTotal) * (chartH - 8);
    const gainH = (pt.gain / maxTotal) * (chartH - 8);

    ctx.fillStyle = '#0A1633';
    ctx.fillRect(x, topPad + chartH - baseH, barW, baseH);
    ctx.fillStyle = '#7C3AED';
    ctx.fillRect(x, topPad + chartH - baseH - gainH, barW, gainH);

    ctx.fillStyle = '#475569';
    ctx.font = '600 9.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(pt.label, x + barW / 2, topPad + chartH + 15);
  });
}

/* ============================================================================
   1. EMI CALCULATOR ENGINE
   ============================================================================ */
export interface EmiScheduleRow {
  month: number;
  emi: number;
  principalPaid: number;
  interestPaid: number;
  closingBalance: number;
}

export interface EmiCalcOutput {
  monthlyEmi: number;
  totalInterest: number;
  totalPayment: number;
  months: number;
  monthlyRate: number;
  schedule: EmiScheduleRow[];
}

export function calculateEmiDetail(principal: number, annualRate: number, years: number): EmiCalcOutput {
  const P = Math.max(0, principal);
  const months = Math.max(1, Math.round(years * 12));
  const r = Math.max(0, annualRate) / 12 / 100;

  let monthlyEmi = 0;
  if (r === 0) {
    monthlyEmi = P / months;
  } else {
    const factor = Math.pow(1 + r, months);
    monthlyEmi = (P * r * factor) / (factor - 1);
  }

  let balance = P;
  const schedule: EmiScheduleRow[] = [];
  for (let m = 1; m <= months; m += 1) {
    const interestPaid = balance * r;
    let principalPaid = monthlyEmi - interestPaid;
    if (m === months || principalPaid > balance) {
      principalPaid = balance;
    }
    const payment = principalPaid + interestPaid;
    balance = Math.max(0, balance - principalPaid);
    schedule.push({
      month: m,
      emi: payment,
      principalPaid,
      interestPaid,
      closingBalance: balance,
    });
  }

  const totalPayment = monthlyEmi * months;
  const totalInterest = Math.max(0, totalPayment - P);

  return {
    monthlyEmi,
    totalInterest,
    totalPayment,
    months,
    monthlyRate: r,
    schedule,
  };
}

/* ============================================================================
   2. AGE CALCULATOR ENGINE
   ============================================================================ */
export interface AgeCalcOutput {
  valid: boolean;
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  totalHours: number;
  totalMinutes: number;
  daysToNextBirthday: number;
  nextBirthdayWeekday: string;
  yearProgressPct: number;
}

export function calculateExactAge(dobIso: string, targetIso: string): AgeCalcOutput {
  const dob = new Date(`${dobIso}T00:00:00`);
  const target = new Date(`${targetIso}T00:00:00`);
  if (Number.isNaN(dob.getTime()) || Number.isNaN(target.getTime()) || dob > target) {
    return {
      valid: false,
      years: 0,
      months: 0,
      days: 0,
      totalDays: 0,
      totalWeeks: 0,
      totalHours: 0,
      totalMinutes: 0,
      daysToNextBirthday: 0,
      nextBirthdayWeekday: '-',
      yearProgressPct: 0,
    };
  }

  let years = target.getFullYear() - dob.getFullYear();
  let months = target.getMonth() - dob.getMonth();
  let days = target.getDate() - dob.getDate();

  if (days < 0) {
    const prevMonthLastDay = new Date(target.getFullYear(), target.getMonth(), 0).getDate();
    days += prevMonthLastDay;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const diffMs = target.getTime() - dob.getTime();
  const totalDays = Math.floor(diffMs / 86400000);
  const totalWeeks = Math.floor(totalDays / 7);
  const totalHours = totalDays * 24;
  const totalMinutes = totalHours * 60;

  let nextBday = new Date(target.getFullYear(), dob.getMonth(), dob.getDate());
  if (nextBday <= target) {
    nextBday = new Date(target.getFullYear() + 1, dob.getMonth(), dob.getDate());
  }
  const daysToNextBirthday = Math.ceil((nextBday.getTime() - target.getTime()) / 86400000);
  const nextBirthdayWeekday = nextBday.toLocaleDateString('en-US', { weekday: 'long' });
  const yearProgressPct = Math.max(0, Math.min(100, Math.round(((365 - daysToNextBirthday) / 365) * 100)));

  return {
    valid: true,
    years,
    months,
    days,
    totalDays,
    totalWeeks,
    totalHours,
    totalMinutes,
    daysToNextBirthday,
    nextBirthdayWeekday,
    yearProgressPct,
  };
}

/* ============================================================================
   3. BMI CALCULATOR ENGINE
   ============================================================================ */
export interface BmiCalcOutput {
  bmi: number;
  category: 'Underweight' | 'Normal Weight' | 'Overweight' | 'Obese';
  categoryColor: string;
  heightMeters: number;
  weightKg: number;
  healthyMinKg: number;
  healthyMaxKg: number;
}

export function calculateBmiDetail(heightCm: number, weightKg: number): BmiCalcOutput {
  const hm = Math.max(0.5, heightCm / 100);
  const kg = Math.max(1, weightKg);
  const bmi = kg / (hm * hm);
  const healthyMinKg = 18.5 * hm * hm;
  const healthyMaxKg = 24.9 * hm * hm;

  let category: BmiCalcOutput['category'] = 'Normal Weight';
  let categoryColor = '#16A34A';
  if (bmi < 18.5) {
    category = 'Underweight';
    categoryColor = '#2563EB';
  } else if (bmi < 25) {
    category = 'Normal Weight';
    categoryColor = '#16A34A';
  } else if (bmi < 30) {
    category = 'Overweight';
    categoryColor = '#C9A227';
  } else {
    category = 'Obese';
    categoryColor = '#DC2626';
  }

  return {
    bmi,
    category,
    categoryColor,
    heightMeters: hm,
    weightKg: kg,
    healthyMinKg,
    healthyMaxKg,
  };
}

/* ============================================================================
   6. SIP CALCULATOR ENGINE
   ============================================================================ */
export interface SipYearRow {
  year: number;
  invested: number;
  estReturns: number;
  maturityValue: number;
}

export interface SipCalcOutput {
  invested: number;
  estReturns: number;
  maturityValue: number;
  yearlyRows: SipYearRow[];
}

export function calculateSipDetail(monthlyAmount: number, annualRate: number, years: number): SipCalcOutput {
  const P = Math.max(0, monthlyAmount);
  const yrs = Math.max(1, Math.round(years));
  const i = Math.max(0, annualRate) / 12 / 100;

  const yearlyRows: SipYearRow[] = [];
  for (let y = 1; y <= yrs; y += 1) {
    const n = y * 12;
    const invested = P * n;
    const maturityValue =
      i === 0 ? invested : P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    const estReturns = Math.max(0, maturityValue - invested);
    yearlyRows.push({ year: y, invested, estReturns, maturityValue });
  }

  const last = yearlyRows[yearlyRows.length - 1];
  return {
    invested: last.invested,
    estReturns: last.estReturns,
    maturityValue: last.maturityValue,
    yearlyRows,
  };
}

/* ============================================================================
   7. FD CALCULATOR ENGINE (QUARTERLY COMPOUNDING)
   ============================================================================ */
export interface FdYearRow {
  year: number;
  openingBalance: number;
  interestEarnedYear: number;
  closingBalance: number;
}

export interface FdCalcOutput {
  principal: number;
  totalInterest: number;
  maturityValue: number;
  effectiveAnnualYieldPct: number;
  yearlyRows: FdYearRow[];
}

export function calculateFdQuarterly(principal: number, annualRate: number, years: number): FdCalcOutput {
  const P = Math.max(0, principal);
  const r = Math.max(0, annualRate) / 100;
  const n = 4; // quarterly compounding
  const yrs = Math.max(1, Math.round(years));

  const yearlyRows: FdYearRow[] = [];
  let prevBalance = P;
  for (let y = 1; y <= yrs; y += 1) {
    const closingBalance = P * Math.pow(1 + r / n, n * y);
    yearlyRows.push({
      year: y,
      openingBalance: prevBalance,
      interestEarnedYear: closingBalance - prevBalance,
      closingBalance,
    });
    prevBalance = closingBalance;
  }

  const maturityValue = P * Math.pow(1 + r / n, n * yrs);
  const totalInterest = Math.max(0, maturityValue - P);
  const effectiveAnnualYieldPct = (Math.pow(1 + r / n, n) - 1) * 100;

  return {
    principal: P,
    totalInterest,
    maturityValue,
    effectiveAnnualYieldPct,
    yearlyRows,
  };
}

/* ============================================================================
   8. INDIA INCOME TAX CALCULATOR ENGINE (OLD VS NEW REGIME FY 2025-26)
   ============================================================================ */
export interface TaxSlabRow {
  slab: string;
  ratePct: number;
  taxableInSlab: number;
  taxAmount: number;
}

export interface RegimeTaxResult {
  grossSalary: number;
  standardDeduction: number;
  otherDeductions: number;
  taxableIncome: number;
  slabs: TaxSlabRow[];
  baseTax: number;
  rebate87A: number;
  cess4Pct: number;
  totalTax: number;
  effectiveRatePct: number;
  inHandAnnual: number;
}

function computeSlabs(
  taxableIncome: number,
  brackets: Array<{ min: number; max: number; rate: number; label: string }>,
): { slabs: TaxSlabRow[]; baseTax: number } {
  let baseTax = 0;
  const slabs: TaxSlabRow[] = [];
  for (const b of brackets) {
    const inSlab = Math.max(0, Math.min(taxableIncome, b.max) - b.min);
    const taxAmount = inSlab * (b.rate / 100);
    baseTax += taxAmount;
    slabs.push({
      slab: b.label,
      ratePct: b.rate,
      taxableInSlab: inSlab,
      taxAmount,
    });
  }
  return { slabs, baseTax };
}

export function calculateIndiaTaxComparison(params: {
  grossSalary: number;
  sec80C: number;
  sec80D: number;
  hraAndOther: number;
}): { oldRegime: RegimeTaxResult; newRegime: RegimeTaxResult; recommended: 'New Regime' | 'Old Regime' | 'Equal'; savings: number } {
  const gross = Math.max(0, params.grossSalary);
  const capped80C = Math.min(150000, Math.max(0, params.sec80C));
  const capped80D = Math.min(100000, Math.max(0, params.sec80D));
  const hra = Math.max(0, params.hraAndOther);

  // OLD REGIME (Standard Deduction ₹50,000 + 80C/80D/HRA)
  const oldStd = Math.min(50000, gross);
  const oldOther = capped80C + capped80D + hra;
  const oldTaxable = Math.max(0, gross - oldStd - oldOther);
  const oldBracketRes = computeSlabs(oldTaxable, [
    { min: 0, max: 250000, rate: 0, label: 'Up to ₹2.5L' },
    { min: 250000, max: 500000, rate: 5, label: '₹2.5L – ₹5L' },
    { min: 500000, max: 1000000, rate: 20, label: '₹5L – ₹10L' },
    { min: 1000000, max: Infinity, rate: 30, label: 'Above ₹10L' },
  ]);
  const oldRebate = oldTaxable <= 500000 ? Math.min(12500, oldBracketRes.baseTax) : 0;
  const oldAfterRebate = Math.max(0, oldBracketRes.baseTax - oldRebate);
  const oldCess = oldAfterRebate * 0.04;
  const oldTotal = oldAfterRebate + oldCess;

  // NEW REGIME FY 2025-26 (Budget 2025 slabs + ₹75,000 Standard Deduction + 87A rebate up to ₹12L taxable)
  const newStd = Math.min(75000, gross);
  const newTaxable = Math.max(0, gross - newStd);
  const newBracketRes = computeSlabs(newTaxable, [
    { min: 0, max: 400000, rate: 0, label: 'Up to ₹4L' },
    { min: 400000, max: 800000, rate: 5, label: '₹4L – ₹8L' },
    { min: 800000, max: 1200000, rate: 10, label: '₹8L – ₹12L' },
    { min: 1200000, max: 1600000, rate: 15, label: '₹12L – ₹16L' },
    { min: 1600000, max: 2000000, rate: 20, label: '₹16L – ₹20L' },
    { min: 2000000, max: 2400000, rate: 25, label: '₹20L – ₹24L' },
    { min: 2400000, max: Infinity, rate: 30, label: 'Above ₹24L' },
  ]);
  const newRebate = newTaxable <= 1200000 ? Math.min(60000, newBracketRes.baseTax) : 0;
  const newAfterRebate = Math.max(0, newBracketRes.baseTax - newRebate);
  const newCess = newAfterRebate * 0.04;
  const newTotal = newAfterRebate + newCess;

  const oldRegime: RegimeTaxResult = {
    grossSalary: gross,
    standardDeduction: oldStd,
    otherDeductions: oldOther,
    taxableIncome: oldTaxable,
    slabs: oldBracketRes.slabs,
    baseTax: oldBracketRes.baseTax,
    rebate87A: oldRebate,
    cess4Pct: oldCess,
    totalTax: oldTotal,
    effectiveRatePct: gross > 0 ? (oldTotal / gross) * 100 : 0,
    inHandAnnual: Math.max(0, gross - oldTotal),
  };

  const newRegime: RegimeTaxResult = {
    grossSalary: gross,
    standardDeduction: newStd,
    otherDeductions: 0,
    taxableIncome: newTaxable,
    slabs: newBracketRes.slabs,
    baseTax: newBracketRes.baseTax,
    rebate87A: newRebate,
    cess4Pct: newCess,
    totalTax: newTotal,
    effectiveRatePct: gross > 0 ? (newTotal / gross) * 100 : 0,
    inHandAnnual: Math.max(0, gross - newTotal),
  };

  const diff = Math.abs(oldTotal - newTotal);
  const recommended =
    diff < 1 ? 'Equal' : newTotal < oldTotal ? 'New Regime' : 'Old Regime';

  return { oldRegime, newRegime, recommended, savings: diff };
}
