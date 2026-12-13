import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy, RefreshCw, AlertCircle } from 'lucide-react';
import {
  CURRENCIES,
  fetchLiveExchangeRates,
  type LiveRatesPayload,
} from '../../engines/converter10Engine';

const POPULAR_PAIRS: Array<[string, string]> = [
  ['USD', 'INR'],
  ['USD', 'EUR'],
  ['EUR', 'USD'],
  ['GBP', 'USD'],
  ['USD', 'JPY'],
  ['EUR', 'INR'],
  ['GBP', 'INR'],
  ['AED', 'INR'],
];

const QUICK_AMOUNTS = [1, 10, 50, 100, 500, 1000, 5000];

export const CurrencyConverterTool: React.FC = () => {
  const [amountStr, setAmountStr] = useState<string>('100');
  const [fromCode, setFromCode] = useState<string>('USD');
  const [toCode, setToCode] = useState<string>('INR');
  const [ratesData, setRatesData] = useState<LiveRatesPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const loadRates = useCallback(async (base: string) => {
    setLoading(true);
    setError(null);
    try {
      const payload = await fetchLiveExchangeRates(base);
      setRatesData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch live exchange rates.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRates(fromCode);
  }, [fromCode, loadRates]);

  const numericAmount = Math.max(0, Number(amountStr) || 0);
  const rate = ratesData?.rates?.[toCode] ?? null;
  const converted = rate !== null ? numericAmount * rate : null;
  const inverseRate = rate && rate > 0 ? 1 / rate : null;

  const fromMeta = CURRENCIES.find((c) => c.code === fromCode) || CURRENCIES[0];
  const toMeta = CURRENCIES.find((c) => c.code === toCode) || CURRENCIES[2];

  const handleSwap = () => {
    setFromCode(toCode);
    setToCode(fromCode);
  };

  const formatMoney = (val: number, code: string) =>
    new Intl.NumberFormat('en-US', {
      minimumFractionDigits: code === 'JPY' || code === 'KRW' || code === 'VND' ? 0 : 2,
      maximumFractionDigits: code === 'JPY' || code === 'KRW' || code === 'VND' ? 2 : 4,
    }).format(val);

  const handleCopy = async () => {
    if (converted === null) return;
    await navigator.clipboard.writeText(
      `${formatMoney(numericAmount, fromCode)} ${fromCode} = ${formatMoney(converted, toCode)} ${toCode}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const quickTable = useMemo(() => {
    if (rate === null) return [];
    return QUICK_AMOUNTS.map((amt) => ({ amt, out: amt * rate }));
  }, [rate]);

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-7 space-y-6">
      {/* Popular Pairs Quick Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {POPULAR_PAIRS.map(([a, b]) => {
            const active = fromCode === a && toCode === b;
            return (
              <button
                key={`${a}-${b}`}
                type="button"
                onClick={() => {
                  setFromCode(a);
                  setToCode(b);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                  active
                    ? 'bg-[#0A1633] text-white border-[#C9A227]'
                    : 'bg-[#FAF8F3] text-[#0A1633]/80 border-[#0A1633]/10 hover:border-[#0A1633]/30'
                }`}
              >
                {a} → {b}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => loadRates(fromCode)}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0A1633] bg-[#FAF8F3] border border-[#0A1633]/12 hover:border-[#7C3AED] cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Rate</span>
        </button>
      </div>

      {/* Main Converter Controls */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
        <div className="space-y-2">
          <label htmlFor="currency-amount" className="block text-xs font-semibold text-[#0A1633]/70">
            Amount ({fromCode})
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#0A1633]/55">
              {fromMeta.symbol}
            </span>
            <input
              id="currency-amount"
              type="number"
              min="0"
              step="any"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-[#0A1633] text-lg font-mono font-bold tabular-nums focus:outline-none focus:border-[#7C3AED] focus:bg-white"
            />
          </div>
          <select
            aria-label="From currency"
            value={fromCode}
            onChange={(e) => setFromCode(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#7C3AED]"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.name} ({c.symbol})
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center md:pb-1">
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap currencies"
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#0A1633] text-[#C9A227] hover:bg-[#13244D] transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeftRight className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#0A1633]/70">Converted Amount ({toCode})</span>
            <button
              type="button"
              onClick={handleCopy}
              disabled={converted === null}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] hover:text-[#6D28D9] cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <div
            data-testid="currency-result-value"
            className="w-full px-4 py-3 rounded-xl border border-[#C9A227]/40 bg-[#0A1633] text-white text-lg font-mono font-bold tabular-nums overflow-x-auto"
          >
            {loading ? (
              <span className="text-white/70 text-sm font-sans">Fetching live exchange rate...</span>
            ) : converted !== null ? (
              <>
                <span className="text-[#C9A227] mr-1">{toMeta.symbol}</span>
                {formatMoney(converted, toCode)}{' '}
                <span className="text-white/70 text-sm font-semibold">{toCode}</span>
              </>
            ) : (
              <span className="text-white/70 text-sm font-sans">Unavailable</span>
            )}
          </div>
          <select
            aria-label="To currency"
            value={toCode}
            onChange={(e) => setToCode(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#7C3AED]"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.name} ({c.symbol})
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Live Mid-Market Rate Metadata */}
      {rate !== null && ratesData && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#0A1633]/10 text-xs text-[#0A1633]/75">
          <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
            <span className="font-bold text-[#0A1633]">
              1 {fromCode} = {rate.toFixed(4)} {toCode}
            </span>
            <span aria-hidden="true" className="text-[#0A1633]/35">·</span>
            <span>
              1 {toCode} = {inverseRate ? inverseRate.toFixed(6) : '—'} {fromCode}
            </span>
          </div>
          <div className="text-[#0A1633]/55">
            Source: {ratesData.provider} · Updated: {ratesData.updatedUtc}
          </div>
        </div>
      )}

      {/* Quick Conversion Reference Table */}
      {quickTable.length > 0 && (
        <div className="space-y-2.5 pt-2">
          <h3 className="text-sm font-bold text-[#0A1633]">
            {fromCode} to {toCode} Conversion Table
          </h3>
          <div className="overflow-x-auto rounded-xl border border-[#0A1633]/10">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF8F3] text-xs font-semibold text-[#0A1633]/65 border-b border-[#0A1633]/10">
                <tr>
                  <th className="px-4 py-2.5">{fromCode} ({fromMeta.name})</th>
                  <th className="px-4 py-2.5 text-right">{toCode} ({toMeta.name})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0A1633]/8">
                {quickTable.map((row) => (
                  <tr key={row.amt} className="hover:bg-[#FAF8F3]/70">
                    <td className="px-4 py-2.5 font-mono tabular-nums text-[#0A1633]">
                      {fromMeta.symbol} {row.amt.toLocaleString('en-US')} {fromCode}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums font-semibold text-[#0A1633]">
                      {toMeta.symbol} {formatMoney(row.out, toCode)} {toCode}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
