let activeDownloadUrl: string | null = null;

export function downloadTextFile(
  filename: string,
  content: string,
  mimeType = 'text/plain;charset=utf-8',
): void {
  if (activeDownloadUrl) {
    URL.revokeObjectURL(activeDownloadUrl);
    activeDownloadUrl = null;
  }
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  activeDownloadUrl = url;
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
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
  downloadTextFile(filename, csv, 'text/csv;charset=utf-8');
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

export function gcdNumber(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

export function lcmBigInt(a: bigint, b: bigint): bigint {
  if (a === 0n || b === 0n) return 0n;
  const g = gcdBigInt(a, b);
  const absA = a < 0n ? -a : a;
  const absB = b < 0n ? -b : b;
  return (absA / g) * absB;
}

export function primeFactorsList(n: number): number[] {
  let num = Math.abs(Math.trunc(n));
  if (num < 2) return [];
  const factors: number[] = [];
  while (num % 2 === 0) {
    factors.push(2);
    num = Math.floor(num / 2);
  }
  let d = 3;
  while (d * d <= num) {
    while (num % d === 0) {
      factors.push(d);
      num = Math.floor(num / d);
    }
    d += 2;
  }
  if (num > 1) factors.push(num);
  return factors;
}

export function formatPrimeFactorization(n: number): string {
  if (n < 2) return String(n);
  const factors = primeFactorsList(n);
  const counts = new Map<number, number>();
  for (const f of factors) {
    counts.set(f, (counts.get(f) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([p, exp]) => (exp === 1 ? `${p}` : `${p}^${exp}`))
    .join(' × ');
}

export function cleanNum(n: number, maxDecimals = 6): string {
  if (!Number.isFinite(n)) return 'Undefined';
  if (Object.is(n, -0)) return '0';
  return Number(n.toFixed(maxDecimals)).toString();
}
