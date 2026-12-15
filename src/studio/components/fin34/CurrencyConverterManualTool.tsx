import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRightLeft, Check, Copy, FileSpreadsheet, Info, RefreshCw } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile } from './fin34Export';

const CURRENCIES = ['USD', 'EUR', 'INR', 'GBP', 'JPY'] as const;
type CurrencyCode = (typeof CURRENCIES)[number];

const QUICK_AMOUNTS = [1, 5, 10, 50, 100, 500, 1000];

export const CurrencyConverterManualTool: React.FC = () => {
  const [amount, setAmount] = useState<number>(100);
  const [fromCurr, setFromCurr] = useState<CurrencyCode>('USD');
  const [toCurr, setToCurr] = useState<CurrencyCode>('INR');
  const [manualRate, setManualRate] = useState<number>(84.5);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const a = Math.max(0, Number.isFinite(amount) ? amount : 0);
    const r = Math.max(0, Number.isFinite(manualRate) ? manualRate : 0);
    const converted = a * r;
    const inverseRate = r > 0 ? 1 / r : 0;
    return { a, r, converted, inverseRate };
  }, [amount, manualRate]);

  useEffect(() => {
    setCopied(false);
  }, [amount, fromCurr, toCurr, manualRate]);

  const handleReverse = () => {
    setFromCurr(toCurr);
    setToCurr(fromCurr);
    if (manualRate > 0) {
      setManualRate(Number((1 / manualRate).toFixed(6)));
    }
  };

  const handleCopy = async () => {
    const text = [
      'MANUAL CURRENCY CONVERSION SUMMARY (NO LIVE API)',
      `Input Amount: ${calc.a.toFixed(2)} ${fromCurr}`,
      `Manual Rate Entered: 1 ${fromCurr} = ${calc.r} ${toCurr}`,
      `Converted Amount: ${calc.converted.toFixed(2)} ${toCurr}`,
      `Inverse Rate: 1 ${toCurr} = ${calc.inverseRate.toFixed(6)} ${fromCurr}`,
    ].join('\n');
    const ok = await copyTextToClipboard(text);
    setCopied(ok);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['From Currency', 'To Currency', 'Manual Rate Used', 'Notice'],
      [fromCurr, toCurr, calc.r, 'Manual Rate Entered by User (No Live API)'],
      [],
      [`Amount (${fromCurr})`, `Converted (${toCurr})`],
      [calc.a, Number(calc.converted.toFixed(4))],
      ...QUICK_AMOUNTS.map((q) => [q, Number((q * calc.r).toFixed(4))]),
    ];
    downloadCsvFile(`manual-currency-${fromCurr.toLowerCase()}-${toCurr.toLowerCase()}.csv`, rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <RefreshCw className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Manual Exchange Rate Currency Converter</h2>
              <p className="text-xs text-slate-500">Enter your exact bank, invoice, or custom rate — offline calculation with no live API</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleReverse}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-amber-50 px-3 py-2 text-xs font-bold text-[#0A1633] hover:bg-amber-100"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
              Reverse
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Result'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#E5C158]" />
              Download CSV
            </button>
          </div>
        </div>

        <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
          <Info className="h-4 w-4 shrink-0 text-amber-700" />
          Manual Rate Mode (No Live Market Feed): Conversions use the exact rate you type below.
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="ccm-amount" className="mb-1.5 block text-xs font-semibold text-slate-700">Amount</label>
            <input
              id="ccm-amount"
              type="number"
              min={0}
              step="any"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="ccm-from" className="mb-1.5 block text-xs font-semibold text-slate-700">From Currency</label>
            <select
              id="ccm-from"
              value={fromCurr}
              onChange={(e) => setFromCurr(e.target.value as CurrencyCode)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-[#0A1633]"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ccm-to" className="mb-1.5 block text-xs font-semibold text-slate-700">To Currency</label>
            <select
              id="ccm-to"
              value={toCurr}
              onChange={(e) => setToCurr(e.target.value as CurrencyCode)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-[#0A1633]"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ccm-rate" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Manual Rate (1 {fromCurr} = ? {toCurr})
            </label>
            <input
              id="ccm-rate"
              type="number"
              min={0}
              step="any"
              value={manualRate}
              onChange={(e) => setManualRate(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Converted Amount</p>
            <p data-testid="ccm-converted" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {calc.converted.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {toCurr}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Manual Rate Used</p>
            <p data-testid="ccm-rate-used" className="mt-1 text-lg font-extrabold text-[#0A1633]">
              1 {fromCurr} = {calc.r} {toCurr}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Inverse Rate</p>
            <p className="mt-1 text-lg font-extrabold text-[#0A1633]">
              1 {toCurr} = {calc.inverseRate.toFixed(6)} {fromCurr}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Reference Table at Manual Rate ({calc.r})</h3>
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <th className="px-3 py-2 font-semibold">{fromCurr}</th>
              <th className="px-3 py-2 text-right font-semibold">{toCurr}</th>
            </tr>
          </thead>
          <tbody>
            {QUICK_AMOUNTS.map((q) => (
              <tr key={q} className="border-b border-slate-100">
                <td className="px-3 py-2 font-bold text-[#0A1633]">{q} {fromCurr}</td>
                <td className="px-3 py-2 text-right font-semibold text-[#16A34A]">
                  {(q * calc.r).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {toCurr}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
