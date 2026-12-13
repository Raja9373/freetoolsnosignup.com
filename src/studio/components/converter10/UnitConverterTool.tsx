import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy, RotateCcw } from 'lucide-react';
import {
  UNIT_CATEGORIES,
  convertUnitValue,
  formatSmartNumber,
  getTemperatureFormulaText,
  type UnitCategoryId,
} from '../../engines/converter10Engine';

const CATEGORY_ORDER: UnitCategoryId[] = [
  'weight',
  'length',
  'temperature',
  'volume',
  'area',
  'speed',
  'data',
];

export const UnitConverterTool: React.FC = () => {
  const [category, setCategory] = useState<UnitCategoryId>('weight');
  const [fromUnit, setFromUnit] = useState<string>('kg');
  const [toUnit, setToUnit] = useState<string>('lb');
  const [rawInput, setRawInput] = useState<string>('1');
  const [copied, setCopied] = useState(false);

  const catSpec = UNIT_CATEGORIES[category];
  const numericValue = rawInput.trim() === '' ? NaN : Number(rawInput);

  const handleCategoryChange = (next: UnitCategoryId) => {
    setCategory(next);
    setFromUnit(UNIT_CATEGORIES[next].defaultFrom);
    setToUnit(UNIT_CATEGORIES[next].defaultTo);
    setRawInput('1');
  };

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const convertedValue = useMemo(
    () => convertUnitValue(numericValue, category, fromUnit, toUnit),
    [numericValue, category, fromUnit, toUnit],
  );

  const fromMeta = catSpec.units.find((u) => u.id === fromUnit) || catSpec.units[0];
  const toMeta = catSpec.units.find((u) => u.id === toUnit) || catSpec.units[1];

  const formulaLine = useMemo(() => {
    if (!Number.isFinite(numericValue) || !Number.isFinite(convertedValue)) return 'Enter a valid number above.';
    if (category === 'temperature') {
      return getTemperatureFormulaText(numericValue, fromUnit, toUnit, convertedValue);
    }
    const perOne = convertUnitValue(1, category, fromUnit, toUnit);
    return `1 ${fromMeta.symbol} = ${formatSmartNumber(perOne, 6)} ${toMeta.symbol}`;
  }, [numericValue, convertedValue, category, fromUnit, toUnit, fromMeta, toMeta]);

  const allConversions = useMemo(() => {
    if (!Number.isFinite(numericValue)) return [];
    return catSpec.units.map((u) => ({
      unit: u,
      value: convertUnitValue(numericValue, category, fromUnit, u.id),
    }));
  }, [numericValue, category, fromUnit, catSpec.units]);

  const handleCopy = async () => {
    if (!Number.isFinite(convertedValue)) return;
    await navigator.clipboard.writeText(`${formatSmartNumber(convertedValue, 6)} ${toMeta.symbol}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-7 space-y-6">
      {/* Category Selector Tabs */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#0A1633]/65">Measurement Category</span>
          <button
            type="button"
            onClick={() => handleCategoryChange(category)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A1633]/65 hover:text-[#0A1633] cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
        <div
          role="tablist"
          aria-label="Unit conversion categories"
          className="flex flex-wrap gap-1.5 p-1 bg-[#FAF8F3] rounded-xl border border-[#0A1633]/10"
        >
          {CATEGORY_ORDER.map((catId) => {
            const active = category === catId;
            return (
              <button
                key={catId}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCategoryChange(catId)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0A1633] text-white'
                    : 'text-[#0A1633]/75 hover:text-[#0A1633] hover:bg-white'
                }`}
              >
                {UNIT_CATEGORIES[catId].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Bidirectional Converter Grid */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
        <div className="space-y-2">
          <label htmlFor="unit-from-val" className="block text-xs font-semibold text-[#0A1633]/70">
            From Value
          </label>
          <input
            id="unit-from-val"
            type="number"
            step="any"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-[#0A1633] text-lg font-mono font-bold tabular-nums focus:outline-none focus:border-[#7C3AED] focus:bg-white"
            placeholder="Enter value"
          />
          <select
            aria-label="From unit"
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#7C3AED]"
          >
            {catSpec.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label} ({u.symbol})
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center md:pb-1">
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap units"
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#0A1633] text-[#C9A227] hover:bg-[#13244D] transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeftRight className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#0A1633]/70">Converted Result</span>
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
            data-testid="unit-result-value"
            className="w-full px-4 py-3 rounded-xl border border-[#C9A227]/40 bg-[#0A1633] text-white text-lg font-mono font-bold tabular-nums overflow-x-auto"
          >
            {formatSmartNumber(convertedValue, 6)}{' '}
            <span className="text-[#C9A227] font-semibold text-base">{toMeta.symbol}</span>
          </div>
          <select
            aria-label="To unit"
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#7C3AED]"
          >
            {catSpec.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label} ({u.symbol})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Exact Formula Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#0A1633]/10 text-xs text-[#0A1633]/75">
        <span className="font-mono tabular-nums font-semibold text-[#0A1633]">
          Formula: {formulaLine}
        </span>
        <span className="text-[#0A1633]/55">Exact NIST / SI conversion constants</span>
      </div>

      {/* All Units Comparison Table */}
      {allConversions.length > 0 && (
        <div className="space-y-2.5 pt-2">
          <h3 className="text-sm font-bold text-[#0A1633]">
            All {catSpec.label} Equivalents for {formatSmartNumber(numericValue, 4)} {fromMeta.symbol}
          </h3>
          <div className="overflow-x-auto rounded-xl border border-[#0A1633]/10">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF8F3] text-xs font-semibold text-[#0A1633]/65 border-b border-[#0A1633]/10">
                <tr>
                  <th className="px-4 py-2.5">Unit</th>
                  <th className="px-4 py-2.5 text-right">Converted Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0A1633]/8">
                {allConversions.map(({ unit, value }) => (
                  <tr
                    key={unit.id}
                    className={unit.id === toUnit ? 'bg-[#7C3AED]/6 font-semibold' : 'hover:bg-[#FAF8F3]/70'}
                  >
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
        </div>
      )}
    </div>
  );
};
