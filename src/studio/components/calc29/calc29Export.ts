import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export function formatINR(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return '₹0';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  return `${sign}₹${abs.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatINRAscii(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return 'Rs. 0';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  return `${sign}Rs. ${abs.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatNum(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return '0';
  return value.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatCompactINR(value: number): string {
  if (!Number.isFinite(value)) return '₹0';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)}Cr`;
  if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(2)}L`;
  if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(1)}K`;
  return `${sign}₹${Math.round(abs)}`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.className = 'fixed -top-full left-0 opacity-0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeCsvCell(cell: string | number): string {
  const str = String(cell);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCsvFile(
  filename: string,
  rows: Array<Array<string | number>>,
): void {
  const csv = rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadChartPng(
  canvas: HTMLCanvasElement | null,
  filename: string,
): void {
  if (!canvas) return;
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 'image/png');
}

function toWinAnsiSafe(input: string): string {
  return input
    .replace(/₹/g, 'Rs. ')
    .replace(/—|–/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ');
}

export async function downloadSummaryPdf(
  filename: string,
  title: string,
  lines: string[],
): Promise<void> {
  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const marginX = 44;
  const marginTop = 52;
  const marginBottom = 46;
  const lineHeight = 16;

  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - marginTop;

  page.drawText(toWinAnsiSafe(title), {
    x: marginX,
    y,
    size: 16,
    font: fontBold,
    color: rgb(0.04, 0.09, 0.2),
  });
  y -= 24;

  page.drawLine({
    start: { x: marginX, y: y + 6 },
    end: { x: pageWidth - marginX, y: y + 6 },
    thickness: 1,
    color: rgb(0.82, 0.85, 0.9),
  });
  y -= 10;

  for (const rawLine of lines) {
    const safe = toWinAnsiSafe(rawLine);
    if (y < marginBottom) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      y = pageHeight - marginTop;
    }
    const isHeader = safe.startsWith('===') || safe.startsWith('Month |');
    page.drawText(safe, {
      x: marginX,
      y,
      size: isHeader ? 10 : 9.5,
      font: isHeader ? fontBold : fontRegular,
      color: rgb(0.1, 0.14, 0.22),
    });
    y -= lineHeight;
  }

  const bytes = await pdfDoc.save();
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

export function drawDonutChart(
  canvas: HTMLCanvasElement | null,
  segments: DonutSegment[],
  centerTitle: string,
  centerValue: string,
): void {
  if (!canvas) return;
  const width = 560;
  const height = 280;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  const valid = segments.filter((s) => Number.isFinite(s.value) && s.value > 0);
  const total = valid.reduce((acc, s) => acc + s.value, 0);

  const cx = 148;
  const cy = 140;
  const outerR = 98;
  const innerR = 58;

  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();
  } else {
    let startAngle = -Math.PI / 2;
    for (const seg of valid) {
      const slice = (seg.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outerR, startAngle, startAngle + slice);
      ctx.closePath();
      ctx.fillStyle = seg.color;
      ctx.fill();
      startAngle += slice;
    }
  }

  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748B';
  ctx.font = '600 11px system-ui, -apple-system, sans-serif';
  ctx.fillText(centerTitle, cx, cy - 6);
  ctx.fillStyle = '#0A1633';
  ctx.font = '700 15px system-ui, -apple-system, sans-serif';
  ctx.fillText(centerValue, cx, cy + 14);

  // Legend on right
  ctx.textAlign = 'left';
  let ly = 72;
  for (const seg of segments) {
    const pct = total > 0 ? ((seg.value / total) * 100).toFixed(1) : '0.0';
    ctx.fillStyle = seg.color;
    ctx.fillRect(286, ly - 10, 14, 14);
    ctx.fillStyle = '#0A1633';
    ctx.font = '600 13px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${seg.label} (${pct}%)`, 308, ly + 1);
    ctx.fillStyle = '#475569';
    ctx.font = '500 12px system-ui, -apple-system, sans-serif';
    ctx.fillText(formatINR(Math.round(seg.value)), 308, ly + 19);
    ly += 48;
  }
}

export interface LineSeries {
  label: string;
  values: number[];
  color: string;
  fill?: string;
}

export function drawMultiLineChart(
  canvas: HTMLCanvasElement | null,
  labels: string[],
  series: LineSeries[],
  yFormatter: (v: number) => string = formatCompactINR,
): void {
  if (!canvas) return;
  const width = 680;
  const height = 300;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  const padL = 78;
  const padR = 24;
  const padT = 38;
  const padB = 42;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  let maxVal = 0;
  for (const s of series) {
    for (const v of s.values) {
      if (Number.isFinite(v) && v > maxVal) maxVal = v;
    }
  }
  if (maxVal <= 0) maxVal = 100;

  // Legend top
  let lx = padL;
  ctx.font = '600 12px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  for (const s of series) {
    ctx.fillStyle = s.color;
    ctx.fillRect(lx, 12, 12, 12);
    ctx.fillStyle = '#0A1633';
    ctx.fillText(s.label, lx + 18, 22);
    lx += ctx.measureText(s.label).width + 40;
  }

  // Horizontal grid lines
  const gridSteps = 4;
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  ctx.fillStyle = '#64748B';
  ctx.font = '500 11px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= gridSteps; i++) {
    const frac = i / gridSteps;
    const y = padT + chartH - frac * chartH;
    const val = frac * maxVal;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + chartW, y);
    ctx.stroke();
    ctx.fillText(yFormatter(val), padL - 8, y + 4);
  }

  const count = labels.length;
  if (count === 0) return;

  const getX = (idx: number) =>
    count === 1 ? padL + chartW / 2 : padL + (idx / (count - 1)) * chartW;
  const getY = (val: number) =>
    padT + chartH - (Math.max(0, val) / maxVal) * chartH;

  // Draw fills first, then lines
  for (const s of series) {
    if (s.fill && s.values.length > 1) {
      ctx.beginPath();
      ctx.moveTo(getX(0), padT + chartH);
      for (let i = 0; i < s.values.length; i++) {
        ctx.lineTo(getX(i), getY(s.values[i]));
      }
      ctx.lineTo(getX(s.values.length - 1), padT + chartH);
      ctx.closePath();
      ctx.fillStyle = s.fill;
      ctx.fill();
    }

    ctx.beginPath();
    for (let i = 0; i < s.values.length; i++) {
      const x = getX(i);
      const y = getY(s.values[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    if (s.values.length <= 25) {
      ctx.fillStyle = s.color;
      for (let i = 0; i < s.values.length; i++) {
        ctx.beginPath();
        ctx.arc(getX(i), getY(s.values[i]), 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // X-axis labels
  ctx.fillStyle = '#475569';
  ctx.font = '500 11px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  const maxLabels = 8;
  const step = Math.max(1, Math.ceil(count / maxLabels));
  for (let i = 0; i < count; i += step) {
    ctx.fillText(labels[i], getX(i), padT + chartH + 22);
  }
  if ((count - 1) % step !== 0 && count > 1) {
    ctx.fillText(labels[count - 1], getX(count - 1), padT + chartH + 22);
  }
}
