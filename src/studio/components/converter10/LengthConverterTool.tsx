import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy } from 'lucide-react';
import {
  LENGTH_UNITS,
  convertUnitValue,
  formatSmartNumber,
} from '../../engines/converter10Engine';

const QUICK_PAIRS: Array<[string, string, string]> = [
  ['m', 'ft', 'Meters → Feet'],
  ['ft', 'm', 'Feet → Meters'],
  ['cm', 'in', 'CM → Inches'],
  ['in', 'cm', 'Inches → CM'],
  ['km', 'mi', 'KM → Miles'],
  ['mi', 'km', 'Miles → KM'],
];

export const LengthConverterTool: React.FC = () => {
  const [rawInput, setRawInput] = useState<string>('1');
  const [fromUnit, setFromUnit] = useState<string>('m');
  const [toUnit, setToUnit] = useState<string>('ft');
  const [copied, setCopied] = useState(false);

  const numericValue = rawInput.trim() === '' ? NaN : Number(rawInput);
  const converted = useMemo(
    () => convertUnitValue(numericValue, 'length', fromUnit, toUnit),
    [numericValue, fromUnit, toUnit],
  );

  const fromMeta = LENGTH_UNITS.find((u) => u.id === fromUnit) || LENGTH_UNITS[0];
  const toMeta = LENGTH_UNITS.find((u) => u.id === toUnit) || LENGTH_UNITS[7];

  const feetInchesBreakdown = useMemo(() => {
    if (!Number.isFinite(numericValue)) return null;
    const totalInches = convertUnitValue(numericValue, 'length', fromUnit, 'in');
    const sign = totalInches < 0 ? '-' : '';
    const absIn = Math.abs(totalInches);
    const wholeFeet = Math.floor(absIn / 12);
    const remInches = absIn - wholeFeet * 12;
    return `${sign}${wholeFeet} ft ${remInches.toFixed(2)} in`;
  }, [numericValue, fromUnit]);

  const allEquivalents = useMemo(() => {
    if (!Number.isFinite(numericValue)) return [];
    return LENGTH_UNITS.map((u) => ({
      unit: u,
      value: convertUnitValue(numericValue, 'length', fromUnit, u.id),
    }));
  }, [numericValue, fromUnit]);

  const perOne = convertUnitValue(1, 'length', fromUnit, toUnit);

  const handleCopy = async () => {
    if (!Number.isFinite(converted)) return;
    await navigator.clipboard.writeText(`${formatSmartNumber(converted, 6)} ${toMeta.symbol}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-7 space-y-6">
      {/* Quick Pair Shortcuts */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_PAIRS.map(([a, b, label]) => {
          const active = fromUnit === a && toUnit === b;
          return (
            <button
              key={label}
              type="button"
              onClick={() => {
                setFromUnit(a);
                setToUnit(b);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                active
                  ? 'bg-[#0A1633] text-white border-[#C9A227]'
                  : 'bg-[#FAF8F3] text-[#0A1633]/80 border-[#0A1633]/10 hover:border-[#0A1633]/30'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Converter Row */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
        <div className="space-y-2">
          <label htmlFor="length-input" className="block text-xs font-semibold text-[#0A1633]/70">
            Length Value
          </label>
          <input
            id="length-input"
            type="number"
            step="any"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-[#0A1633] text-lg font-mono font-bold tabular-nums focus:outline-none focus:border-[#7C3AED] focus:bg-white"
          />
          <select
            aria-label="From length unit"
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#7C3AED]"
          >
            {LENGTH_UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label} ({u.symbol})
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center md:pb-1">
          <button
            type="button"
            onClick={() => {
              setFromUnit(toUnit);
              setToUnit(fromUnit);
            }}
            aria-label="Swap length units"
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#0A1633] text-[#C9A227] hover:bg-[#13244D] transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeftRight className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#0A1633]/70">Converted Length</span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] hover:text-[#6D28D9] cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <div
            data-testid="length-result-value"
            className="w-full px-4 py-3 rounded-xl border border-[#C9A227]/40 bg-[#0A1633] text-white text-lg font-mono font-bold tabular-nums"
          >
            {formatSmartNumber(converted, 6)}{' '}
            <span className="text-[#C9A227] font-semibold">{toMeta.symbol}</span>
          </div>
          <select
            aria-label="To length unit"
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#7C3AED]"
          >
            {LENGTH_UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label} ({u.symbol})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Exact Formula + Feet/Inches Compound Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#0A1633]/10 text-xs">
        <span className="font-mono tabular-nums font-semibold text-[#0A1633]">
          1 {fromMeta.symbol} = {formatSmartNumber(perOne, 6)} {toMeta.symbol}
        </span>
        {feetInchesBreakdown && (
          <span className="font-mono tabular-nums text-[#0A1633]/75">
            Imperial Feet &amp; Inches: <strong className="text-[#0A1633]">{feetInchesBreakdown}</strong>
          </span>
        )}
      </div>

      {/* Complete Length Table */}
      {allEquivalents.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/10">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF8F3] text-xs font-semibold text-[#0A1633]/65 border-b border-[#0A1633]/10">
              <tr>
                <th className="px-4 py-2.5">Length Unit</th>
                <th className="px-4 py-2.5 text-right">Equivalent Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A1633]/8">
              {allEquivalents.map(({ unit, value }) => (
                <tr key={unit.id} className={unit.id === toUnit ? 'bg-[#7C3AED]/6 font-semibold' : 'hover:bg-[#FAF8F3]/70'}>
                  <td className="px-4 py-2.5 text-[#0A1633]">
                    {unit.label} <span className="text-[#0A1633]/55">({unit.symbol})</span>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#0A1633]">
                    {formatSmartNumber(value, 6)} {unit.symbol}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
